"use strict";

import express, { Router } from "express";
import bcrypt from "bcryptjs";
import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import pool from "../config/database.js";
import { exigirAdmin } from "../middleware/adminAuth.js";

const router = Router();
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CATALOGO_PATH = process.env.CATALOGO_PATH
  ? path.resolve(process.env.CATALOGO_PATH)
  : path.join(RAIZ, "data", "produtos.json");
const PRODUTOS_JS_PATH = process.env.PRODUTOS_JS_PATH
  ? path.resolve(process.env.PRODUTOS_JS_PATH)
  : path.join(RAIZ, "public", "js", "produtos.js");
const UPLOAD_DIR = process.env.PRODUTOS_UPLOAD_DIR
  ? path.resolve(process.env.PRODUTOS_UPLOAD_DIR)
  : path.join(RAIZ, "public", "uploads", "produtos");
const LIMITE_PRECO = 100000;
const tentativasLogin = new Map();
let filaDeMutacoes = Promise.resolve();
let espelhosInicializados = false;

function texto(valor, limite = 300) {
  return typeof valor === "string"
    ? valor
        .replace(/[\u0000-\u001f\u007f]/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, limite)
    : "";
}

function categoriaValida(valor) {
  return valor === "importado" || valor === "arabe";
}

function validarImagem(valor) {
  const imagem = texto(valor, 2048);
  if (!imagem) return "";
  if (imagem.startsWith("/") && !imagem.startsWith("//")) return imagem;

  try {
    const url = new URL(imagem);
    if (url.protocol === "https:" || url.protocol === "http:") {
      return url.toString();
    }
  } catch {
    // A mensagem de validação é retornada abaixo.
  }

  throw new Error(
    "A imagem precisa ser uma URL http(s) ou um caminho iniciado por /."
  );
}

function dadosProduto(corpo, { parcial = false } = {}) {
  const origem = corpo ?? {};
  const resultado = {};

  if (!parcial || Object.hasOwn(origem, "nome")) {
    resultado.nome = texto(origem.nome, 255);
    if (!resultado.nome) throw new Error("Informe o nome do produto.");
  }

  if (!parcial || Object.hasOwn(origem, "marca")) {
    resultado.marca = texto(origem.marca, 150);
    if (!resultado.marca) throw new Error("Informe a marca do produto.");
  }

  if (!parcial || Object.hasOwn(origem, "categoria")) {
    resultado.categoria = texto(origem.categoria, 20).toLowerCase();
    if (!categoriaValida(resultado.categoria)) {
      throw new Error("Escolha a categoria Importado ou Árabe.");
    }
  }

  if (!parcial || Object.hasOwn(origem, "preco")) {
    resultado.preco = Number(origem.preco);
    if (
      !Number.isFinite(resultado.preco) ||
      resultado.preco <= 0 ||
      resultado.preco > LIMITE_PRECO
    ) {
      throw new Error("Informe um preço entre R$ 0,01 e R$ 100.000,00.");
    }
    resultado.preco = Math.round(resultado.preco * 100) / 100;
  }

  if (!parcial || Object.hasOwn(origem, "foto")) {
    resultado.imagem = validarImagem(origem.foto);
  }

  if (!parcial || Object.hasOwn(origem, "descricao")) {
    resultado.descricao = texto(origem.descricao, 5000);
  }

  return resultado;
}

function produtoDaLinha(linha) {
  const categoria = linha.categoria === "arabe" ? "arabe" : "importado";
  const nome = String(linha.nome ?? "").trim();
  const marca = String(linha.marca ?? "").trim();
  const descricao = String(linha.descricao ?? "").trim();
  const imagem = String(linha.imagem ?? "").trim();

  return {
    id: String(linha.codigo),
    n: nome,
    m: marca,
    f: "'Montserrat',sans-serif",
    x: "font-size:clamp(1.45rem,4.5vw,2.2rem);line-height:1.15",
    s: categoria === "arabe" ? "Perfume árabe" : "Perfume importado",
    d: descricao || `${nome} da marca ${marca}.`,
    foto: imagem,
    categoria,
    preco: Number(linha.preco)
  };
}

function catalogoParaResposta(linhas) {
  const importados = [];
  const arabes = [];
  const precos = {};

  for (const linha of linhas) {
    const produto = produtoDaLinha(linha);
    const preco = Number.isFinite(produto.preco) ? produto.preco : 0;
    const chaveAntiga = `${produto.m}|${produto.n}`;

    precos[produto.id] = preco;
    precos[chaveAntiga] = preco;

    const destino = produto.categoria === "arabe" ? arabes : importados;
    destino.push(produto);
  }

  return {
    sucesso: true,
    importados,
    arabes,
    precos,
    precoPadrao: 0
  };
}

async function consultarProdutos(executor = pool) {
  const [linhas] = await executor.execute(`
    SELECT codigo, nome, marca, categoria, preco, imagem, descricao
    FROM produtos
    WHERE disponivel = TRUE
    ORDER BY id ASC
  `);
  return linhas;
}

function conteudoDosEspelhos(catalogo) {
  const serializavel = {
    importados: catalogo.importados,
    arabes: catalogo.arabes,
    precos: catalogo.precos,
    precoPadrao: catalogo.precoPadrao
  };
  const json = `${JSON.stringify(serializavel, null, 2)}\n`;
  const javascript = `window.EBG_CATALOGO = ${JSON.stringify(
    serializavel,
    null,
    2
  )};\n`;
  return { json, javascript };
}

function escreverTemporario(destino, conteudo) {
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  const temporario = `${destino}.${process.pid}.${randomUUID()}.tmp`;
  fs.writeFileSync(temporario, conteudo, "utf8");
  return temporario;
}

function publicarTemporario(temporario, destino) {
  const backup = `${destino}.bak`;
  if (fs.existsSync(destino)) fs.copyFileSync(destino, backup);

  try {
    fs.renameSync(temporario, destino);
  } catch (erro) {
    if (process.platform !== "win32") throw erro;
    fs.copyFileSync(temporario, destino);
    fs.unlinkSync(temporario);
  }
}

function prepararEspelhos(catalogo) {
  const { json, javascript } = conteudoDosEspelhos(catalogo);
  return [
    {
      destino: CATALOGO_PATH,
      temporario: escreverTemporario(CATALOGO_PATH, json)
    },
    {
      destino: PRODUTOS_JS_PATH,
      temporario: escreverTemporario(PRODUTOS_JS_PATH, javascript)
    }
  ];
}

function descartarTemporarios(arquivos) {
  for (const arquivo of arquivos) {
    try {
      if (fs.existsSync(arquivo.temporario)) fs.unlinkSync(arquivo.temporario);
    } catch {
      // Limpeza de melhor esforço.
    }
  }
}

function publicarEspelhos(arquivos) {
  for (const arquivo of arquivos) {
    publicarTemporario(arquivo.temporario, arquivo.destino);
  }
  espelhosInicializados = true;
}

async function sincronizarEspelhos(linhas) {
  const catalogo = catalogoParaResposta(linhas);
  const arquivos = prepararEspelhos(catalogo);
  try {
    publicarEspelhos(arquivos);
  } catch (erro) {
    descartarTemporarios(arquivos);
    throw erro;
  }
}

async function garantirEspelhos(linhas) {
  if (espelhosInicializados) return;
  try {
    await sincronizarEspelhos(linhas);
  } catch (erro) {
    console.error("Aviso: não foi possível sincronizar os espelhos do catálogo:", erro);
  }
}

function executarEmFila(operacao) {
  const proxima = filaDeMutacoes.then(operacao, operacao);
  filaDeMutacoes = proxima.catch(() => {});
  return proxima;
}

async function executarMutacao(operacao) {
  return executarEmFila(async () => {
    const conexao = await pool.getConnection();
    let arquivos = [];

    try {
      await conexao.beginTransaction();
      const resultado = await operacao(conexao);
      const linhas = await consultarProdutos(conexao);
      const catalogo = catalogoParaResposta(linhas);
      arquivos = prepararEspelhos(catalogo);
      await conexao.commit();
      publicarEspelhos(arquivos);
      return resultado;
    } catch (erro) {
      try {
        await conexao.rollback();
      } catch {
        // A conexão pode já ter sido encerrada após o commit.
      }
      descartarTemporarios(arquivos);
      throw erro;
    } finally {
      conexao.release();
    }
  });
}

function exigirMesmaOrigem(req, res, next) {
  const origem = req.get("origin");
  if (!origem) return next();

  try {
    const host = req.get("host");
    if (new URL(origem).host === host) return next();
  } catch {
    // Origem inválida.
  }

  return res.status(403).json({ erro: "Origem da requisição não permitida." });
}

function chaveTentativa(req) {
  return req.ip || req.socket?.remoteAddress || "desconhecido";
}

function loginBloqueado(req) {
  const chave = chaveTentativa(req);
  const agora = Date.now();
  const registro = tentativasLogin.get(chave);

  if (!registro || agora > registro.ate) {
    tentativasLogin.delete(chave);
    return false;
  }

  return registro.quantidade >= 5;
}

function registrarFalha(req) {
  const chave = chaveTentativa(req);
  const agora = Date.now();
  const anterior = tentativasLogin.get(chave);
  const registro =
    !anterior || agora > anterior.ate
      ? { quantidade: 0, ate: agora + 15 * 60 * 1000 }
      : anterior;

  registro.quantidade += 1;
  tentativasLogin.set(chave, registro);
}

function erroDeValidacao(erro) {
  const mensagem = erro instanceof Error ? erro.message : "";
  return (
    mensagem.startsWith("Informe") ||
    mensagem.startsWith("Escolha") ||
    mensagem.startsWith("A imagem")
  );
}

router.post("/login", exigirMesmaOrigem, async (req, res) => {
  try {
    if (loginBloqueado(req)) {
      return res.status(429).json({
        erro: "Muitas tentativas. Aguarde 15 minutos e tente novamente."
      });
    }

    const { usuario, senha } = req.body ?? {};
    if (typeof usuario !== "string" || typeof senha !== "string") {
      return res.status(400).json({ erro: "Informe usuário e senha." });
    }

    const usuarioValido = usuario === process.env.ADMIN_USER;
    const senhaValida = await bcrypt.compare(
      senha,
      process.env.ADMIN_PASSWORD_HASH || ""
    );

    if (!usuarioValido || !senhaValida) {
      registrarFalha(req);
      return res.status(401).json({ erro: "Usuário ou senha inválidos." });
    }

    tentativasLogin.delete(chaveTentativa(req));
    req.session.regenerate(erro => {
      if (erro) return res.status(500).json({ erro: "Erro ao iniciar sessão." });
      req.session.admin = true;
      req.session.save(erroSalvar => {
        if (erroSalvar) {
          return res.status(500).json({ erro: "Erro ao salvar sessão." });
        }
        return res.json({ sucesso: true, mensagem: "Login realizado com sucesso." });
      });
    });
  } catch (erro) {
    console.error("Erro no login administrativo:", erro);
    return res.status(500).json({ erro: "Não foi possível realizar o login." });
  }
});

router.post("/logout", exigirAdmin, exigirMesmaOrigem, (req, res) => {
  req.session.destroy(erro => {
    if (erro) return res.status(500).json({ erro: "Erro ao encerrar sessão." });
    res.clearCookie("ebg.admin.sid");
    return res.json({ sucesso: true });
  });
});

router.get("/sessao", exigirAdmin, (req, res) => {
  return res.json({ autenticado: true });
});

// Catálogo público vindo do MySQL. Pode ser usado pela loja sem expor rotas de escrita.
router.get("/catalogo", async (_req, res) => {
  try {
    const linhas = await consultarProdutos();
    await garantirEspelhos(linhas);
    res.set("Cache-Control", "no-store");
    return res.json(catalogoParaResposta(linhas));
  } catch (erro) {
    console.error("Erro ao carregar catálogo público do MySQL:", erro);
    return res.status(500).json({ erro: "Não foi possível carregar o catálogo." });
  }
});

router.get("/produtos", exigirAdmin, async (_req, res) => {
  try {
    const linhas = await consultarProdutos();
    await garantirEspelhos(linhas);
    res.set("Cache-Control", "no-store");
    return res.json(catalogoParaResposta(linhas));
  } catch (erro) {
    console.error("Erro ao carregar produtos do MySQL:", erro);
    return res.status(500).json({ erro: "Não foi possível carregar os produtos." });
  }
});

router.post(
  "/imagens",
  exigirAdmin,
  exigirMesmaOrigem,
  express.raw({
    type: ["image/jpeg", "image/png", "image/webp"],
    limit: "5mb"
  }),
  (req, res) => {
    try {
      if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
        return res
          .status(400)
          .json({ erro: "Selecione uma imagem JPG, PNG ou WebP." });
      }

      const tipo = req.get("content-type")?.split(";")[0].toLowerCase();
      const assinaturas = {
        "image/jpeg":
          req.body[0] === 0xff && req.body[1] === 0xd8 && req.body[2] === 0xff,
        "image/png": req.body
          .subarray(0, 8)
          .equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
        "image/webp":
          req.body.subarray(0, 4).toString("ascii") === "RIFF" &&
          req.body.subarray(8, 12).toString("ascii") === "WEBP"
      };

      if (!assinaturas[tipo]) {
        return res.status(400).json({
          erro: "O conteúdo do arquivo não corresponde a uma imagem válida."
        });
      }

      const extensoes = {
        "image/jpeg": "jpg",
        "image/png": "png",
        "image/webp": "webp"
      };
      const nome = `${Date.now()}-${randomUUID()}.${extensoes[tipo]}`;
      fs.mkdirSync(UPLOAD_DIR, { recursive: true });
      fs.writeFileSync(path.join(UPLOAD_DIR, nome), req.body, { flag: "wx" });

      return res.status(201).json({
        sucesso: true,
        url: `/uploads/produtos/${nome}`
      });
    } catch (erro) {
      console.error("Erro ao salvar imagem:", erro);
      return res.status(500).json({ erro: "Não foi possível salvar a imagem." });
    }
  }
);

router.post("/produtos", exigirAdmin, exigirMesmaOrigem, async (req, res) => {
  try {
    const dados = dadosProduto(req.body);
    const codigo = `produto-${randomUUID()}`;

    const produto = await executarMutacao(async conexao => {
      await conexao.execute(
        `
          INSERT INTO produtos
            (codigo, nome, marca, categoria, preco, imagem, descricao, disponivel)
          VALUES (?, ?, ?, ?, ?, ?, ?, TRUE)
        `,
        [
          codigo,
          dados.nome,
          dados.marca,
          dados.categoria,
          dados.preco,
          dados.imagem || null,
          dados.descricao || null
        ]
      );

      const [linhas] = await conexao.execute(
        `
          SELECT codigo, nome, marca, categoria, preco, imagem, descricao
          FROM produtos
          WHERE codigo = ?
          LIMIT 1
        `,
        [codigo]
      );
      return produtoDaLinha(linhas[0]);
    });

    return res.status(201).json({
      sucesso: true,
      mensagem: "Produto cadastrado com sucesso.",
      id: codigo,
      produto,
      preco: produto.preco
    });
  } catch (erro) {
    if (!erroDeValidacao(erro)) {
      console.error("Erro ao cadastrar produto no MySQL:", erro);
    }
    return res.status(erroDeValidacao(erro) ? 400 : 500).json({
      erro: erroDeValidacao(erro)
        ? erro.message
        : "Não foi possível cadastrar o produto."
    });
  }
});

router.patch("/produtos", exigirAdmin, exigirMesmaOrigem, async (req, res) => {
  try {
    const codigo = texto(req.body?.id, 150);
    if (!codigo) {
      return res.status(400).json({ erro: "Identificador do produto não informado." });
    }

    const dados = dadosProduto(req.body, { parcial: true });
    const campos = [];
    const valores = [];

    for (const [campo, valor] of Object.entries(dados)) {
      campos.push(`${campo} = ?`);
      valores.push(valor === "" && (campo === "imagem" || campo === "descricao") ? null : valor);
    }

    if (campos.length === 0) {
      return res.status(400).json({ erro: "Nenhuma alteração foi informada." });
    }

    const produto = await executarMutacao(async conexao => {
      const [resultado] = await conexao.execute(
        `UPDATE produtos SET ${campos.join(", ")} WHERE codigo = ? AND disponivel = TRUE`,
        [...valores, codigo]
      );

      if (resultado.affectedRows === 0) return null;

      const [linhas] = await conexao.execute(
        `
          SELECT codigo, nome, marca, categoria, preco, imagem, descricao
          FROM produtos
          WHERE codigo = ?
          LIMIT 1
        `,
        [codigo]
      );
      return produtoDaLinha(linhas[0]);
    });

    if (!produto) {
      return res.status(404).json({ erro: "Produto não encontrado." });
    }

    return res.json({
      sucesso: true,
      mensagem: "Produto atualizado com sucesso.",
      produto,
      preco: produto.preco
    });
  } catch (erro) {
    if (!erroDeValidacao(erro)) {
      console.error("Erro ao atualizar produto no MySQL:", erro);
    }
    return res.status(erroDeValidacao(erro) ? 400 : 500).json({
      erro: erroDeValidacao(erro)
        ? erro.message
        : "Não foi possível atualizar o produto."
    });
  }
});

router.delete("/produtos", exigirAdmin, exigirMesmaOrigem, async (req, res) => {
  try {
    const codigo = texto(req.body?.id, 150);
    if (!codigo) {
      return res.status(400).json({ erro: "Identificador do produto não informado." });
    }

    const removido = await executarMutacao(async conexao => {
      const [resultado] = await conexao.execute(
        "DELETE FROM produtos WHERE codigo = ? LIMIT 1",
        [codigo]
      );
      return resultado.affectedRows > 0;
    });

    if (!removido) {
      return res.status(404).json({ erro: "Produto não encontrado." });
    }

    return res.json({ sucesso: true, mensagem: "Produto excluído com sucesso." });
  } catch (erro) {
    console.error("Erro ao excluir produto do MySQL:", erro);
    return res.status(500).json({ erro: "Não foi possível excluir o produto." });
  }
});

// Compatibilidade com a primeira versão do painel.
router.patch(
  "/produtos/preco",
  exigirAdmin,
  exigirMesmaOrigem,
  async (req, res) => {
    try {
      const marca = texto(req.body?.marca, 150);
      const nome = texto(req.body?.nome, 255);
      const preco = Number(req.body?.preco);

      if (
        !marca ||
        !nome ||
        !Number.isFinite(preco) ||
        preco <= 0 ||
        preco > LIMITE_PRECO
      ) {
        return res.status(400).json({ erro: "Informe um preço válido." });
      }

      const novoPreco = Math.round(preco * 100) / 100;
      const atualizado = await executarMutacao(async conexao => {
        const [linhas] = await conexao.execute(
          `
            SELECT codigo
            FROM produtos
            WHERE marca = ? AND nome = ? AND disponivel = TRUE
            ORDER BY id ASC
            LIMIT 1
          `,
          [marca, nome]
        );

        if (!linhas[0]) return false;

        await conexao.execute(
          "UPDATE produtos SET preco = ? WHERE codigo = ?",
          [novoPreco, linhas[0].codigo]
        );
        return true;
      });

      if (!atualizado) {
        return res.status(404).json({ erro: "Produto não encontrado." });
      }

      return res.json({
        sucesso: true,
        mensagem: "Preço atualizado com sucesso."
      });
    } catch (erro) {
      console.error("Erro ao atualizar preço no MySQL:", erro);
      return res.status(500).json({ erro: "Não foi possível atualizar o preço." });
    }
  }
);

export default router;
