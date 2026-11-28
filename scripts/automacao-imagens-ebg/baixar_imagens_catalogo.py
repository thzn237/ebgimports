#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Automação de imagens do catálogo EBG usando resultados de pesquisa na web.

Fluxo seguro:
  scan     -> lê produtos.js, agrupa volumes, busca candidatos e gera revisao.html
  download -> baixa somente URLs aprovadas no CSV e converte para WebP quadrado
  apply    -> injeta um mapa de fotos em uma cópia do catálogo

A pesquisa web usa a biblioteca DDGS. Ela não exige chave, mas é uma integração
não oficial com mecanismos públicos e pode sofrer bloqueios ou mudanças. Por isso,
o script usa um worker, atraso, cache e nunca aprova imagens automaticamente.
"""

from __future__ import annotations

import argparse
import csv
import hashlib
import html
import io
import json
import os
import random
import re
import shutil
import sys
import time
import unicodedata
from dataclasses import asdict, dataclass, field
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Iterable
from urllib.parse import quote_plus, urlparse

VERSION = "2.0.0-web-ebg"
USER_AGENT = "EBG-Catalog-Image-Reviewer/2.0"
CACHE_HOURS = 24


@dataclass
class Product:
    category: str
    brand: str
    name: str
    volume: str
    source: str = "factory"


@dataclass
class ProductGroup:
    key: str
    category: str
    brand: str
    base_name: str
    products: list[Product] = field(default_factory=list)


@dataclass
class Candidate:
    image_url: str
    thumbnail_url: str
    source_url: str
    title: str
    provider: str
    width: int = 0
    height: int = 0
    score: int = 0
    token_coverage: float = 0.0
    accepted_by_filter: bool = False
    reason: str = ""


STOPWORDS = {
    "a", "o", "as", "os", "de", "da", "do", "das", "dos", "e", "em",
    "for", "the", "and", "pour", "edp", "edt", "parfum", "perfume",
    "masculino", "feminino", "unissex", "importado", "arabe", "árabe",
    "spray", "ml", "tester", "original",
}
GENERIC_MODEL_WORDS = {"black", "blue", "red", "gold", "rose", "pink", "night", "day", "man", "woman"}
BAD_DOMAINS = {"pinterest.com", "pinimg.com", "tiktok.com", "youtube.com", "facebook.com", "instagram.com"}
STOCK_DOMAINS = {"pixabay.com", "pexels.com", "unsplash.com", "freepik.com", "shutterstock.com"}
PREFERRED_HINTS = ("fragrantica", "sephora", "amazon", "mercadolivre", "mercado-livre", "notino", "parfumo", "brand", "perfume")


def eprint(*args: Any) -> None:
    print(*args, file=sys.stderr)


def normalize(text: str) -> str:
    text = unicodedata.normalize("NFKD", text or "")
    text = "".join(ch for ch in text if not unicodedata.combining(ch))
    text = text.lower().replace("&", " and ")
    return re.sub(r"[^a-z0-9]+", " ", text).strip()


def slugify(text: str, max_len: int = 90) -> str:
    slug = normalize(text).replace(" ", "-").strip("-")
    slug = re.sub(r"-+", "-", slug)[:max_len].strip("-")
    return slug or "produto"


def js_unquote(value: str) -> str | None:
    value = value.strip()
    if len(value) < 2 or value[0] not in "'\"`" or value[-1] != value[0]:
        return None
    if value[0] == "`" and "${" in value:
        return None
    try:
        if value[0] == '"':
            return json.loads(value)
    except json.JSONDecodeError:
        pass
    body = value[1:-1]
    body = body.replace("\\'", "'").replace('\\"', '"').replace("\\n", " ")
    return body.replace("\\\\", "\\").strip()


def strip_js_comments(text: str) -> str:
    """Remove comentários preservando conteúdo e posições aproximadas de strings."""
    out: list[str] = []
    i = 0
    state = "code"
    quote = ""
    while i < len(text):
        ch = text[i]
        nxt = text[i + 1] if i + 1 < len(text) else ""
        if state == "code":
            if ch in "'\"`":
                state, quote = "string", ch
                out.append(ch)
            elif ch == "/" and nxt == "/":
                state = "line"
                out.extend("  ")
                i += 1
            elif ch == "/" and nxt == "*":
                state = "block"
                out.extend("  ")
                i += 1
            else:
                out.append(ch)
        elif state == "string":
            out.append(ch)
            if ch == "\\" and i + 1 < len(text):
                i += 1
                out.append(text[i])
            elif ch == quote:
                state = "code"
        elif state == "line":
            if ch == "\n":
                out.append(ch)
                state = "code"
            else:
                out.append(" ")
        else:
            if ch == "*" and nxt == "/":
                out.extend("  ")
                i += 1
                state = "code"
            else:
                out.append("\n" if ch == "\n" else " ")
        i += 1
    return "".join(out)


def find_calls(text: str, function_name: str) -> Iterable[str]:
    pattern = re.compile(rf"\b{re.escape(function_name)}\s*\(")
    for match in pattern.finditer(text):
        start = match.end()
        depth = 1
        i = start
        quote = ""
        while i < len(text) and depth:
            ch = text[i]
            if quote:
                if ch == "\\":
                    i += 2
                    continue
                if ch == quote:
                    quote = ""
            else:
                if ch in "'\"`":
                    quote = ch
                elif ch == "(":
                    depth += 1
                elif ch == ")":
                    depth -= 1
                    if depth == 0:
                        yield text[start:i]
                        break
            i += 1


def split_args(body: str) -> list[str]:
    args: list[str] = []
    start = 0
    depth = 0
    quote = ""
    pairs = {"(": ")", "[": "]", "{": "}"}
    opens = set(pairs)
    closes = set(pairs.values())
    i = 0
    while i < len(body):
        ch = body[i]
        if quote:
            if ch == "\\":
                i += 2
                continue
            if ch == quote:
                quote = ""
        else:
            if ch in "'\"`":
                quote = ch
            elif ch in opens:
                depth += 1
            elif ch in closes:
                depth = max(0, depth - 1)
            elif ch == "," and depth == 0:
                args.append(body[start:i].strip())
                start = i + 1
        i += 1
    args.append(body[start:].strip())
    return args


def parse_products(path: Path) -> list[Product]:
    raw = path.read_text(encoding="utf-8-sig")
    text = strip_js_comments(raw)
    products: list[Product] = []

    for call in find_calls(text, "criarProdutoImportado"):
        args = split_args(call)
        if len(args) >= 3:
            brand, name, volume = map(js_unquote, args[:3])
            if brand and name and volume:
                products.append(Product("importados", brand, name, volume))

    for call in find_calls(text, "criarProdutoArabe"):
        args = split_args(call)
        if len(args) >= 4:
            brand, name, volume = map(js_unquote, args[1:4])
            if brand and name and volume:
                products.append(Product("arabes", brand, name, volume))

    # Compatibilidade com catálogos antigos em objetos literais.
    object_pattern = re.compile(r"\{(?=[^{}]{0,1200}\b(?:marca|brand)\s*:)([^{}]{1,1800})\}", re.S | re.I)
    for match in object_pattern.finditer(text):
        block = match.group(1)
        def field_value(*names: str) -> str | None:
            for name in names:
                m = re.search(rf"\b{re.escape(name)}\s*:\s*((?:\"(?:\\.|[^\"])*\")|(?:'(?:\\.|[^'])*'))", block, re.I)
                if m:
                    return js_unquote(m.group(1))
            return None
        brand = field_value("marca", "brand")
        name = field_value("nome", "name")
        volume = field_value("volume", "tamanho", "size")
        if brand and name and volume:
            category = field_value("categoria", "category") or "importados"
            category = "arabes" if "arab" in normalize(category) else "importados"
            candidate = Product(category, brand, name, volume, "object")
            if not any((normalize(p.brand), normalize(p.name), normalize(p.volume)) == (normalize(brand), normalize(name), normalize(volume)) for p in products):
                products.append(candidate)

    return products


def base_product_name(name: str, volume: str) -> str:
    result = name
    if volume:
        result = re.sub(re.escape(volume), " ", result, flags=re.I)
    result = re.sub(r"\b\d+(?:[.,]\d+)?\s*(?:ml|m[lL]|litro|litros|oz|g)\b", " ", result, flags=re.I)
    return re.sub(r"\s+", " ", result).strip(" -–—/") or name.strip()


def group_products(products: list[Product]) -> list[ProductGroup]:
    grouped: dict[str, ProductGroup] = {}
    for product in products:
        base = base_product_name(product.name, product.volume)
        key = "|".join((normalize(product.category), normalize(product.brand), normalize(base)))
        if key not in grouped:
            grouped[key] = ProductGroup(key, product.category, product.brand, base)
        grouped[key].products.append(product)
    return sorted(grouped.values(), key=lambda g: (g.category, normalize(g.brand), normalize(g.base_name)))


def model_tokens(group: ProductGroup) -> list[str]:
    brand_tokens = set(normalize(group.brand).split())
    tokens = []
    for token in normalize(group.base_name).split():
        if token not in STOPWORDS and token not in brand_tokens and len(token) > 1 and not token.isdigit():
            tokens.append(token)
    return list(dict.fromkeys(tokens))


def search_query(group: ProductGroup) -> str:
    return f'"{group.brand} {group.base_name}" perfume frasco caixa'


def domain_of(url: str) -> str:
    try:
        return (urlparse(url).hostname or "").lower().removeprefix("www.")
    except Exception:
        return ""


def domain_matches(domain: str, options: set[str]) -> bool:
    return any(domain == item or domain.endswith("." + item) for item in options)


def score_candidate(group: ProductGroup, raw: dict[str, Any]) -> Candidate:
    image_url = str(raw.get("image") or raw.get("image_url") or raw.get("url") or "")
    thumb = str(raw.get("thumbnail") or raw.get("thumbnail_url") or image_url)
    source_url = str(raw.get("url") or raw.get("source_url") or raw.get("source") or "")
    if source_url == image_url:
        source_url = str(raw.get("source_url") or raw.get("page_url") or "")
    title = str(raw.get("title") or "")
    width = int(raw.get("width") or 0)
    height = int(raw.get("height") or 0)
    haystack = normalize(" ".join((title, source_url, image_url)))
    brand_tokens = [t for t in normalize(group.brand).split() if t not in STOPWORDS]
    models = model_tokens(group)
    brand_hit = bool(brand_tokens) and all(t in haystack.split() or t in haystack for t in brand_tokens)
    hits = sum(1 for t in models if t in haystack.split() or t in haystack)
    coverage = hits / len(models) if models else 1.0
    phrase = normalize(f"{group.brand} {group.base_name}")
    exactish = phrase and phrase in haystack
    domain = domain_of(source_url)

    score = 0
    score += 45 if brand_hit else -55
    score += int(coverage * 45)
    score += 22 if exactish else 0
    score += 8 if any(h in domain for h in PREFERRED_HINTS) else 0
    score -= 35 if domain_matches(domain, BAD_DOMAINS) else 0
    score -= 25 if domain_matches(domain, STOCK_DOMAINS) else 0
    if width and height:
        score += 5 if min(width, height) >= 500 else -5

    distinctive = [t for t in models if t not in GENERIC_MODEL_WORDS]
    min_coverage = 0.6 if len(models) >= 2 else 1.0
    accepted = bool(image_url.startswith(("http://", "https://"))) and brand_hit and coverage >= min_coverage
    if distinctive:
        accepted = accepted and any(t in haystack for t in distinctive)
    if domain_matches(domain, STOCK_DOMAINS):
        accepted = False
    reason = f"marca={'sim' if brand_hit else 'não'}; modelo={hits}/{len(models)}; domínio={domain or 'desconhecido'}"
    return Candidate(image_url, thumb, source_url, title, "web-ddgs", width, height, score, round(coverage, 3), accepted, reason)


def import_ddgs():
    try:
        from ddgs import DDGS  # type: ignore
        return DDGS
    except ImportError as exc:
        raise RuntimeError("Dependência ausente: instale com 'python -m pip install -r requirements.txt'.") from exc


def web_search(group: ProductGroup, count: int, safe_search: str, region: str) -> tuple[list[Candidate], str | None]:
    DDGS = import_ddgs()
    query = search_query(group)
    try:
        raw_results = DDGS(timeout=20).images(
            query=query,
            region=region,
            safesearch=safe_search,
            max_results=max(count * 4, 20),
            backend="auto",
        )
    except TypeError:
        # Compatibilidade com versões que usam keywords ou assinatura ligeiramente diferente.
        raw_results = DDGS(timeout=20).images(query, region=region, safesearch=safe_search, max_results=max(count * 4, 20))
    except Exception as exc:
        return [], f"{type(exc).__name__}: {exc}"

    candidates = [score_candidate(group, item) for item in (raw_results or [])]
    candidates.sort(key=lambda c: (c.accepted_by_filter, c.score), reverse=True)
    unique: list[Candidate] = []
    seen: set[str] = set()
    for candidate in candidates:
        fingerprint = normalize(candidate.image_url.split("?")[0])
        if not candidate.image_url or fingerprint in seen:
            continue
        seen.add(fingerprint)
        unique.append(candidate)
        if len(unique) >= count:
            break
    return unique, None


def cache_path(cache_dir: Path, group: ProductGroup) -> Path:
    digest = hashlib.sha1(group.key.encode("utf-8")).hexdigest()[:16]
    return cache_dir / f"{digest}.json"


def read_cache(path: Path, max_age_hours: int = CACHE_HOURS) -> list[Candidate] | None:
    if not path.exists():
        return None
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
        created = datetime.fromisoformat(data["created_at"])
        if datetime.now(timezone.utc) - created > timedelta(hours=max_age_hours):
            return None
        return [Candidate(**item) for item in data.get("candidates", [])]
    except Exception:
        return None


def write_cache(path: Path, group: ProductGroup, candidates: list[Candidate], error: str | None) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    payload = {
        "created_at": datetime.now(timezone.utc).isoformat(),
        "group_key": group.key,
        "query": search_query(group),
        "error": error,
        "candidates": [asdict(c) for c in candidates],
    }
    path.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")


def json_script(value: Any) -> str:
    return json.dumps(value, ensure_ascii=False).replace("</", "<\\/")


def generate_review_html(work_dir: Path, groups: list[ProductGroup], results: dict[str, list[Candidate]], errors: dict[str, str]) -> None:
    data = []
    for group in groups:
        data.append({
            "key": group.key,
            "category": group.category,
            "brand": group.brand,
            "name": group.base_name,
            "volumes": sorted({p.volume for p in group.products}),
            "products_count": len(group.products),
            "query": search_query(group),
            "error": errors.get(group.key, ""),
            "candidates": [asdict(c) for c in results.get(group.key, [])],
        })
    page = r'''<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Revisão de imagens EBG — pesquisa web</title>
<style>
:root{font-family:Inter,Segoe UI,Arial,sans-serif;color:#172033;background:#f5f7fb}*{box-sizing:border-box}body{margin:0}.top{position:sticky;top:0;z-index:5;background:#fff;border-bottom:1px solid #dce2ec;padding:14px 20px}.top h1{margin:0 0 8px;font-size:20px}.bar{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.bar input,.bar select,.bar button{padding:9px 11px;border:1px solid #bec8d8;border-radius:8px;background:#fff}.bar button{cursor:pointer;background:#0f62fe;color:#fff;border-color:#0f62fe;font-weight:650}.stats{font-size:13px;color:#4d5d76}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(360px,1fr));gap:14px;padding:18px}.card{background:#fff;border:1px solid #dce2ec;border-radius:12px;padding:14px;box-shadow:0 2px 7px #15223b0d}.card h2{font-size:17px;margin:0 0 5px}.meta{font-size:12px;color:#61708a;margin-bottom:9px}.warn{background:#fff3cd;color:#725b00;padding:8px;border-radius:7px;font-size:12px}.candidate{display:grid;grid-template-columns:112px 1fr;gap:10px;border:1px solid #dce2ec;border-radius:9px;padding:8px;margin:8px 0}.candidate.bad{opacity:.64}.candidate img{width:112px;height:112px;object-fit:contain;background:#f3f5f8}.title{font-size:12px;font-weight:700;overflow-wrap:anywhere}.small{font-size:11px;color:#586883;overflow-wrap:anywhere}.score{font-size:11px;font-weight:700}.manual{width:100%;padding:8px;border:1px solid #bec8d8;border-radius:7px}.links a{font-size:12px;margin-right:8px}.empty{font-size:12px;color:#8b2e2e}.selected{outline:3px solid #0f62fe}.pill{display:inline-block;padding:2px 6px;border-radius:10px;background:#e7eefc;font-size:10px}.ok{background:#dff5e6;color:#176b38}.no{background:#fde5e5;color:#8b2222}
</style></head><body>
<div class="top"><h1>Revisão de imagens EBG — resultados da web</h1><div class="bar">
<input id="filter" placeholder="Filtrar marca ou produto"><select id="status"><option value="all">Todos</option><option value="with">Com candidatos</option><option value="without">Sem candidatos</option><option value="selected">Selecionados</option></select>
<button onclick="exportCSV()">Exportar revisao-aprovada.csv</button><span class="stats" id="stats"></span></div></div><main class="grid" id="grid"></main>
<script>
const DATA=__DATA__; const choices=new Map();
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function searchLinks(g){const q=encodeURIComponent(g.brand+' '+g.name+' perfume');return `<div class="links"><a target="_blank" rel="noopener" href="https://www.google.com/search?tbm=isch&q=${q}">Google Imagens</a><a target="_blank" rel="noopener" href="https://www.bing.com/images/search?q=${q}">Bing Imagens</a><a target="_blank" rel="noopener" href="https://duckduckgo.com/?iax=images&ia=images&q=${q}">DuckDuckGo</a></div>`}
function pick(key,url,source,provider,title,node){choices.set(key,{url,source,provider,title});node.closest('.card').querySelectorAll('.candidate').forEach(x=>x.classList.remove('selected'));node.closest('.candidate').classList.add('selected');renderStats()}
function useManual(key,node){const url=node.value.trim();if(url)choices.set(key,{url,source:'',provider:'manual',title:'URL manual'});else choices.delete(key);renderStats()}
function card(g){let candidates=g.candidates.map((c,i)=>`<div class="candidate ${c.accepted_by_filter?'':'bad'}"><img loading="lazy" referrerpolicy="no-referrer" src="${esc(c.thumbnail_url||c.image_url)}" onerror="this.style.visibility='hidden'"><div><label><input type="radio" name="${esc(g.key)}" onclick='pick(${JSON.stringify(g.key)},${JSON.stringify(c.image_url)},${JSON.stringify(c.source_url)},${JSON.stringify(c.provider)},${JSON.stringify(c.title)},this)'> selecionar</label> <span class="pill ${c.accepted_by_filter?'ok':'no'}">${c.accepted_by_filter?'filtro OK':'revisar'}</span><div class="title">${esc(c.title||'(sem título)')}</div><div class="score">Pontuação ${c.score} · ${esc(c.reason)}</div><div class="small"><a target="_blank" rel="noopener" href="${esc(c.source_url)}">abrir página de origem</a></div></div></div>`).join('');
return `<section class="card" data-search="${esc((g.brand+' '+g.name).toLowerCase())}" data-has="${g.candidates.length?'1':'0'}"><h2>${esc(g.brand)} — ${esc(g.name)}</h2><div class="meta">${esc(g.category)} · ${g.products_count} produto(s) · ${esc(g.volumes.join(', '))}</div>${g.error?`<div class="warn">Busca falhou: ${esc(g.error)}</div>`:''}${candidates||'<div class="empty">Nenhum candidato retornado. Use os links de pesquisa ou cole uma URL manual.</div>'}${searchLinks(g)}<input class="manual" placeholder="Ou cole a URL direta da imagem" onchange='useManual(${JSON.stringify(g.key)},this)'></section>`}
function render(){const f=document.getElementById('filter').value.toLowerCase(),s=document.getElementById('status').value;document.getElementById('grid').innerHTML=DATA.filter(g=>{if(!(g.brand+' '+g.name).toLowerCase().includes(f))return false;if(s==='with'&&!g.candidates.length)return false;if(s==='without'&&g.candidates.length)return false;if(s==='selected'&&!choices.has(g.key))return false;return true}).map(card).join('');renderStats()}
function renderStats(){document.getElementById('stats').textContent=`${DATA.length} grupos · ${choices.size} selecionados`}
function csvCell(v){return '"'+String(v??'').replaceAll('"','""')+'"'}
function exportCSV(){const rows=[['group_key','approved_url','source_url','provider','title','brand','name','category']];for(const g of DATA){const c=choices.get(g.key);if(c)rows.push([g.key,c.url,c.source,c.provider,c.title,g.brand,g.name,g.category])}const csv='\ufeff'+rows.map(r=>r.map(csvCell).join(',')).join('\r\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.download='revisao-aprovada.csv';a.click();URL.revokeObjectURL(a.href)}
document.getElementById('filter').addEventListener('input',render);document.getElementById('status').addEventListener('change',render);render();
</script></body></html>'''.replace("__DATA__", json_script(data))
    (work_dir / "revisao.html").write_text(page, encoding="utf-8")


def write_manifest(work_dir: Path, products: list[Product], groups: list[ProductGroup]) -> None:
    payload = {
        "version": VERSION,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "products": [asdict(p) for p in products],
        "groups": [asdict(g) for g in groups],
    }
    (work_dir / "manifest.json").write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")


def cmd_scan(args: argparse.Namespace) -> int:
    products_path = Path(args.products_js).resolve()
    work_dir = Path(args.work_dir).resolve()
    work_dir.mkdir(parents=True, exist_ok=True)
    products = parse_products(products_path)
    if not products:
        eprint("ERRO: nenhum produto reconhecido. Confira o caminho e o formato do catálogo.")
        return 2
    if args.category != "all":
        products = [p for p in products if p.category == args.category]
    groups = group_products(products)
    write_manifest(work_dir, products, groups)

    start = max(0, args.offset)
    stop = len(groups) if args.limit <= 0 else min(len(groups), start + args.limit)
    selected = groups[start:stop]
    results: dict[str, list[Candidate]] = {g.key: [] for g in groups}
    errors: dict[str, str] = {}
    cache_dir = work_dir / "cache" / args.provider

    print(f"Versão: {VERSION}")
    print(f"Produtos reconhecidos: {len(products)}")
    print(f"Grupos únicos a revisar: {len(groups)}")
    print(f"Produtos que reutilizarão imagem de outro volume: {len(products) - len(groups)}")
    print(f"Lote: {start + 1 if selected else 0}–{stop} de {len(groups)}")
    print(f"Provedor: {args.provider}")

    if args.provider in {"web", "ddgs", "auto"} and args.workers != 1:
        print("Aviso: pesquisa web limitada a 1 worker para reduzir bloqueios.")

    found = 0
    for index, group in enumerate(selected, 1):
        cp = cache_path(cache_dir, group)
        cached = None if args.refresh else read_cache(cp)
        if cached is not None:
            candidates = cached
            error = None
            origin = "cache"
        elif args.provider == "none":
            candidates, error, origin = [], None, "none"
        else:
            candidates, error = web_search(group, args.candidates, args.safe_search, args.region)
            origin = "web"
            write_cache(cp, group, candidates, error)
            if index < len(selected):
                time.sleep(max(0.5, args.delay) + random.uniform(0.0, 0.6))
        results[group.key] = candidates
        if error:
            errors[group.key] = error
        if candidates:
            found += 1
        print(f"[{index:>3}/{len(selected)}] {group.brand} — {group.base_name}: {len(candidates)} candidato(s) ({origin})")

    # Também reaproveita caches válidos de grupos fora do lote para a página completa.
    for group in groups:
        if group.key in {g.key for g in selected}:
            continue
        cached = read_cache(cache_path(cache_dir, group))
        if cached is not None:
            results[group.key] = cached

    generate_review_html(work_dir, groups, results, errors)
    print(f"Candidatos encontrados para {found}/{len(selected)} grupos processados.")
    print(f"Revisão: {work_dir / 'revisao.html'}")
    return 0


def load_approved_csv(path: Path) -> list[dict[str, str]]:
    with path.open("r", encoding="utf-8-sig", newline="") as fh:
        rows = list(csv.DictReader(fh))
    required = {"group_key", "approved_url"}
    if not rows or not required.issubset(rows[0]):
        raise ValueError("CSV inválido: exporte-o pela página revisao.html.")
    return [r for r in rows if (r.get("approved_url") or "").strip()]


def load_manifest(work_dir: Path) -> dict[str, Any]:
    path = work_dir / "manifest.json"
    if not path.exists():
        raise FileNotFoundError(f"Manifesto não encontrado: {path}. Rode scan primeiro.")
    return json.loads(path.read_text(encoding="utf-8"))


def download_image(url: str, timeout: int = 30) -> bytes:
    try:
        import requests
    except ImportError as exc:
        raise RuntimeError("Dependência requests ausente.") from exc
    response = requests.get(url, timeout=timeout, headers={"User-Agent": USER_AGENT}, stream=True)
    response.raise_for_status()
    content_type = response.headers.get("content-type", "").lower()
    if "text/html" in content_type:
        raise ValueError("A URL retornou HTML, não uma imagem.")
    data = response.content
    if len(data) > 25 * 1024 * 1024:
        raise ValueError("Imagem maior que 25 MB.")
    return data


def convert_webp(data: bytes, output: Path, size: int, background: str) -> None:
    try:
        from PIL import Image, ImageColor, ImageOps
    except ImportError as exc:
        raise RuntimeError("Dependência Pillow ausente.") from exc
    with Image.open(io.BytesIO(data)) as src:
        src.load()
        if src.width < 150 or src.height < 150:
            raise ValueError(f"Imagem muito pequena: {src.width}x{src.height}")
        src = ImageOps.exif_transpose(src).convert("RGBA")
        src.thumbnail((size, size), Image.Resampling.LANCZOS)
        if background == "transparent":
            canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        else:
            canvas = Image.new("RGBA", (size, size), ImageColor.getcolor(background, "RGBA"))
        canvas.alpha_composite(src, ((size - src.width) // 2, (size - src.height) // 2))
        output.parent.mkdir(parents=True, exist_ok=True)
        canvas.save(output, "WEBP", quality=88, method=6)


def cmd_download(args: argparse.Namespace) -> int:
    review_csv = Path(args.review_csv).resolve()
    work_dir = Path(args.work_dir).resolve()
    project_root = Path(args.project_root).resolve()
    manifest = load_manifest(work_dir)
    groups = {g["key"]: g for g in manifest["groups"]}
    rows = load_approved_csv(review_csv)
    image_map: dict[str, str] = {}
    credit_rows: list[dict[str, str]] = []
    ok = failed = 0

    for row in rows:
        group = groups.get(row["group_key"])
        if not group:
            print(f"IGNORADO: grupo desconhecido {row['group_key']}")
            continue
        filename = slugify(f"{group['brand']}-{group['base_name']}") + ".webp"
        relative = Path("img") / group["category"] / filename
        output = project_root / "public" / relative
        try:
            data = download_image(row["approved_url"].strip())
            convert_webp(data, output, args.size, args.background)
            image_map[group["key"]] = relative.as_posix()
            credit_rows.append({
                "group_key": group["key"], "brand": group["brand"], "name": group["base_name"],
                "image_file": relative.as_posix(), "image_url": row["approved_url"],
                "source_url": row.get("source_url", ""), "provider": row.get("provider", ""),
                "title": row.get("title", ""),
            })
            ok += 1
            print(f"OK: {group['brand']} — {group['base_name']} -> {relative.as_posix()}")
        except Exception as exc:
            failed += 1
            print(f"FALHA: {group['brand']} — {group['base_name']}: {exc}")

    map_path = work_dir / "image-map.json"
    map_path.write_text(json.dumps(image_map, ensure_ascii=False, indent=2), encoding="utf-8")
    credits_path = project_root / "public" / "img" / "CREDITOS-IMAGENS.csv"
    credits_path.parent.mkdir(parents=True, exist_ok=True)
    with credits_path.open("w", encoding="utf-8-sig", newline="") as fh:
        fields = ["group_key", "brand", "name", "image_file", "image_url", "source_url", "provider", "title"]
        writer = csv.DictWriter(fh, fieldnames=fields)
        writer.writeheader(); writer.writerows(credit_rows)
    print(f"Concluído: {ok} imagem(ns); {failed} falha(s).")
    print(f"Mapa: {map_path}")
    print(f"Créditos/origens: {credits_path}")
    return 1 if failed else 0


def js_map_from_downloads(manifest: dict[str, Any], image_map: dict[str, str]) -> dict[str, str]:
    result: dict[str, str] = {}
    groups = {g["key"]: g for g in manifest["groups"]}
    for group_key, image_path in image_map.items():
        group = groups.get(group_key)
        if not group:
            continue
        for product in group["products"]:
            result[f"{normalize(product['brand'])}|{normalize(product['name'])}"] = image_path
    return result


def cmd_apply(args: argparse.Namespace) -> int:
    products_js = Path(args.products_js).resolve()
    work_dir = Path(args.work_dir).resolve()
    output = products_js if args.in_place else Path(args.output).resolve()
    manifest = load_manifest(work_dir)
    image_map_path = work_dir / "image-map.json"
    if not image_map_path.exists():
        eprint("ERRO: image-map.json não encontrado. Rode download primeiro.")
        return 2
    group_map = json.loads(image_map_path.read_text(encoding="utf-8"))
    product_map = js_map_from_downloads(manifest, group_map)
    source = products_js.read_text(encoding="utf-8-sig")
    marker_start = "/* EBG_IMAGE_MAP_BEGIN */"
    marker_end = "/* EBG_IMAGE_MAP_END */"
    mapping = json.dumps(product_map, ensure_ascii=False, indent=2)
    block = f'''{marker_start}\nconst FOTOS_PRODUTOS = Object.freeze({mapping});\nfunction obterFotoProduto(marca, nome) {{\n  const normalizarFoto = (valor) => String(valor ?? "").normalize("NFD").replace(/[\\u0300-\\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();\n  return FOTOS_PRODUTOS[`${{normalizarFoto(marca)}}|${{normalizarFoto(nome)}}`] || null;\n}}\n{marker_end}\n'''
    if marker_start in source and marker_end in source:
        source = re.sub(re.escape(marker_start) + r".*?" + re.escape(marker_end) + r"\n?", block, source, flags=re.S)
    else:
        source = block + "\n" + source

    wire_patterns = [
        (r"imagem\s*:\s*criarPlaceholder\(\s*marca\s*,\s*nome\s*\)", "imagem: obterFotoProduto(marca, nome) || criarPlaceholder(marca, nome)"),
        (r"foto\s*:\s*criarPlaceholder\(\s*marca\s*,\s*nome\s*\)", "foto: obterFotoProduto(marca, nome) || criarPlaceholder(marca, nome)"),
    ]
    wired = 0
    for pattern, replacement in wire_patterns:
        source, count = re.subn(pattern, replacement, source)
        wired += count

    if args.in_place:
        backup = products_js.with_suffix(products_js.suffix + ".bak")
        shutil.copy2(products_js, backup)
        print(f"Backup: {backup}")
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(source, encoding="utf-8")
    print(f"Catálogo gerado: {output}")
    print(f"Entradas no mapa: {len(product_map)}")
    if wired:
        print(f"Fallback conectado automaticamente em {wired} ponto(s).")
    else:
        print("AVISO: o mapa foi inserido, mas o padrão exato do placeholder não foi localizado.")
        print("Use obterFotoProduto(marca, nome) || criarPlaceholder(marca, nome) no factory do produto.")
    return 0


def make_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="Busca, revisa, baixa e aplica imagens ao catálogo EBG usando pesquisa web.")
    parser.add_argument("--version", action="version", version=VERSION)
    sub = parser.add_subparsers(dest="command", required=True)

    scan = sub.add_parser("scan", help="Lê o catálogo e pesquisa candidatos.")
    scan.add_argument("--products-js", required=True, help="Caminho de produtos.js")
    scan.add_argument("--work-dir", default=".catalogo-imagens-web")
    scan.add_argument("--provider", choices=["auto", "web", "ddgs", "none"], default="web")
    scan.add_argument("--candidates", type=int, choices=range(1, 9), default=5, metavar="1-8")
    scan.add_argument("--workers", type=int, default=1)
    scan.add_argument("--delay", type=float, default=2.0, help="Intervalo mínimo entre buscas, em segundos")
    scan.add_argument("--safe-search", choices=["off", "moderate", "on"], default="moderate")
    scan.add_argument("--region", default="br-pt", help="Região da pesquisa, padrão br-pt")
    scan.add_argument("--category", choices=["all", "importados", "arabes"], default="all")
    scan.add_argument("--limit", type=int, default=0, help="Máximo de grupos no lote; 0 = todos")
    scan.add_argument("--offset", type=int, default=0, help="Pula os N primeiros grupos")
    scan.add_argument("--refresh", action="store_true", help="Ignora cache válido e refaz as buscas")
    scan.set_defaults(func=cmd_scan)

    download = sub.add_parser("download", help="Baixa escolhas aprovadas e converte para WebP.")
    download.add_argument("--review-csv", required=True)
    download.add_argument("--work-dir", default=".catalogo-imagens-web")
    download.add_argument("--project-root", default=".")
    download.add_argument("--size", type=int, default=800)
    download.add_argument("--background", default="white", help="Cor CSS/hex ou transparent")
    download.set_defaults(func=cmd_download)

    apply_cmd = sub.add_parser("apply", help="Injeta o mapa de fotos numa cópia do catálogo.")
    apply_cmd.add_argument("--products-js", required=True)
    apply_cmd.add_argument("--work-dir", default=".catalogo-imagens-web")
    apply_cmd.add_argument("--output", default="produtos-com-imagens.js")
    apply_cmd.add_argument("--in-place", action="store_true", help="Altera o original após criar .bak")
    apply_cmd.set_defaults(func=cmd_apply)
    return parser


def main(argv: list[str] | None = None) -> int:
    try:
        args = make_parser().parse_args(argv)
        return int(args.func(args))
    except KeyboardInterrupt:
        eprint("Interrompido pelo usuário.")
        return 130
    except Exception as exc:
        eprint(f"ERRO: {exc}")
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
