from pathlib import Path
import csv
import json
import tempfile

import baixar_imagens_catalogo as app

SAMPLE = r'''
// ignorar: criarProdutoImportado("FAKE", "FAKE", "1ML", 1)
const importados = [
  criarProdutoImportado("CAROLINA HERRERA", "GOOD GIRL BLUSH EDP", "80ML", 499),
  criarProdutoImportado(
    "CAROLINA HERRERA", "GOOD GIRL BLUSH EDP", "50ML", preco("x")
  ),
];
const arabes = [
  criarProdutoArabe(LINHA, "AFNAN", "9AM DIVE AFNAN", "150 ml", 299),
  criarProdutoArabe(LINHA, "AFNAN", "9AM DIVE AFNAN", "100 ml", valor),
];
'''

def main():
    with tempfile.TemporaryDirectory() as td:
        root = Path(td)
        js = root / "produtos.js"
        js.write_text(SAMPLE, encoding="utf-8")
        products = app.parse_products(js)
        assert len(products) == 4, products
        groups = app.group_products(products)
        assert len(groups) == 2, groups
        assert len(products) - len(groups) == 2

        afnan = next(g for g in groups if g.brand == "AFNAN")
        good = {
            "title": "Afnan 9AM Dive Eau de Parfum bottle and box",
            "image": "https://shop.example/images/afnan-9am-dive.jpg",
            "thumbnail": "https://shop.example/thumb.jpg",
            "url": "https://shop.example/afnan-9am-dive",
            "width": 1000,
            "height": 1000,
        }
        bad = {
            "title": "Perfume planning keyboard calendar",
            "image": "https://pixabay.com/photo.jpg",
            "thumbnail": "https://pixabay.com/thumb.jpg",
            "url": "https://pixabay.com/photos/planner",
        }
        assert app.score_candidate(afnan, good).accepted_by_filter
        assert not app.score_candidate(afnan, bad).accepted_by_filter

        work = root / ".catalogo-imagens-web"
        work.mkdir()
        app.write_manifest(work, products, groups)
        app.generate_review_html(work, groups, {afnan.key: [app.score_candidate(afnan, good)]}, {})
        assert (work / "revisao.html").exists()
        assert (work / "manifest.json").exists()

        # Smoke test do apply sem download real.
        (work / "image-map.json").write_text(json.dumps({afnan.key: "img/arabes/afnan-9am-dive-afnan.webp"}), encoding="utf-8")
        out = root / "produtos-com-imagens.js"
        ns = type("Args", (), {"products_js": str(js), "work_dir": str(work), "output": str(out), "in_place": False})
        assert app.cmd_apply(ns) == 0
        text = out.read_text(encoding="utf-8")
        assert "FOTOS_PRODUTOS" in text and "obterFotoProduto" in text
    print("Smoke tests OK")

if __name__ == "__main__":
    main()
