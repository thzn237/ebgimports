"use strict";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";
import session from "express-session";
/* =========================================================
   EBG IMPORTS
   Servidor Node.js para Hostinger
   Rotas disponíveis:
   GET  /api/health
   GET  /api/precos
   GET  /api/checkout
   POST /api/checkout
   Variáveis obrigatórias:
   MP_ACCESS_TOKEN, DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME
   Variáveis recomendadas:
   SITE_URL=https://ebgperfumes.com.br
   Variável opcional:
   PORT=3000
========================================================= */
const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
try {
  if (typeof process.loadEnvFile === "function") {
    process.loadEnvFile(path.join(__dirname, ".env"));
  }
} catch {
  // Em produção, as variáveis podem ser fornecidas diretamente pela hospedagem.
}
/*
 * O servidor precisa começar a escutar antes de abrir conexões externas.
 * Em ambientes com inicialização sob demanda (como a prévia da Hostinger),
 * bloquear a avaliação do módulo com top-level await pode deixar o proxy sem
 * um processo disponível e resultar em 503 antes de o Express responder.
 */
let pool = null;
let adminRoutes = null;
let erroDeInicializacao = null;
const PUBLIC_DIR = path.join(__dirname, "public");
const PORT = Number(process.env.PORT) || 3000;
const MERCADO_PAGO_ORDERS_URL =
  "https://api.mercadopago.com/v1/orders";
const LIMITE_TIPOS_DE_PRODUTO = 21;
const LIMITE_POR_PRODUTO = 10;
const LIMITE_TOTAL_DE_UNIDADES = 30;
const LIMITE_PRECO = 100_000;
const TIMEOUT_MERCADO_PAGO_MS = 15_000;
/* =========================================================
   CATÁLOGO OFICIAL DO BACKEND
   Produtos e preços são lidos diretamente do MySQL.
   Não existe fallback para JSON nem para preços antigos.
========================================================= */
/* =========================================================
   CONFIGURAÇÃO DO EXPRESS
========================================================= */
app.disable("x-powered-by");
/*
 * A Hostinger encaminha as requisições ao Express por proxy.
 * Isto permite que o Express reconheça corretamente HTTPS,
 * domínio e protocolo original.
 */
app.set("trust proxy", 1);
if (!process.env.SESSION_SECRET) {
  throw new Error("Configure SESSION_SECRET antes de iniciar o servidor.");
}
app.use(
  session({
    name: "ebg.admin.sid",
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 1000 * 60 * 60 * 2
    }
  })
);
app.use(
  express.json({
    limit: "30kb",
    type: "application/json"
  })
);
app.use((request, response, next) => {
  response.setHeader(
    "X-Content-Type-Options",
    "nosniff"
  );
  response.setHeader(
    "Referrer-Policy",
    "strict-origin-when-cross-origin"
  );
  if (request.path.startsWith("/api/")) {
    response.setHeader(
      "Cache-Control",
      "no-store"
    );
  }
  next();
});
/* =========================================================
   FUNÇÕES AUXILIARES
========================================================= */
function erroDeCatalogo(mensagem, codigo = "CATALOGO_INVALIDO") {
  const erro = new Error(mensagem);
  erro.codigoInterno = codigo;
  return erro;
}
function numeroPositivo(valor) {
  const numero = Number(valor);
  return Number.isFinite(numero) && numero > 0 && numero <= LIMITE_PRECO
    ? Math.round(numero * 100) / 100
    : null;
}
function produtoDoBanco(registro) {
  const id = textoSeguro(String(registro?.codigo ?? ""), 180);
  const nome = textoSeguro(String(registro?.nome ?? ""), 180);
  const marca = textoSeguro(String(registro?.marca ?? ""), 100);
  const categoria = textoSeguro(String(registro?.categoria ?? ""), 20).toLowerCase();
  const preco = numeroPositivo(registro?.preco);
  if (!id || !nome || !marca) {
    throw erroDeCatalogo(
      "Há um produto sem código, nome ou marca no banco de dados."
    );
  }
  if (categoria !== "importado" && categoria !== "arabe") {
    throw erroDeCatalogo(
      `O produto ${id} possui uma categoria inválida.`
    );
  }
  if (preco === null) {
    throw erroDeCatalogo(
      `O produto ${id} possui um preço inválido.`
    );
  }
  return {
    id,
    n: nome,
    m: marca,
    f: "inherit",
    x: "",
    s: categoria === "arabe" ? "Perfume árabe" : "Perfume importado",
    d: typeof registro?.descricao === "string"
      ? registro.descricao.trim().slice(0, 1200)
      : "",
    foto: typeof registro?.imagem === "string"
      ? registro.imagem.trim().slice(0, 500000)
      : "",
    preco,
    categoria
  };
}
async function carregarProdutosDoBanco({ incluirDetalhes = false } = {}) {
  let registros;
  try {
    const campos = incluirDetalhes
      ? "codigo, nome, marca, categoria, preco, imagem, descricao"
      : "codigo, nome, marca, categoria, preco";
    [registros] = await pool.query(
      `SELECT ${campos}
         FROM produtos
        ORDER BY categoria, marca, nome, codigo`
    );
  } catch (causa) {
    const erro = erroDeCatalogo(
      "Não foi possível consultar o catálogo no banco de dados.",
      "BANCO_INDISPONIVEL"
    );
    erro.cause = causa;
    throw erro;
  }
  if (!Array.isArray(registros) || registros.length === 0) {
    throw erroDeCatalogo(
      "O catálogo do banco de dados está vazio."
    );
  }
  const produtos = registros.map(produtoDoBanco);
  const codigos = new Set();
  for (const produto of produtos) {
    if (codigos.has(produto.id)) {
      throw erroDeCatalogo(
        `O código de produto ${produto.id} está duplicado no banco de dados.`
      );
    }
    codigos.add(produto.id);
  }
  return produtos;
}
function criarAliasesLegados(produtos) {
  const contagem = new Map();
  for (const produto of produtos) {
    const alias = `${produto.m}|${produto.n}`;
    contagem.set(alias, (contagem.get(alias) || 0) + 1);
  }
  return contagem;
}
function catalogoPublicoAPartirDosProdutos(produtos) {
  const precos = {};
  const aliases = criarAliasesLegados(produtos);
  const importados = [];
  const arabes = [];
  for (const produto of produtos) {
    const alias = `${produto.m}|${produto.n}`;
    precos[produto.id] = produto.preco;
    if (aliases.get(alias) === 1) {
      precos[alias] = produto.preco;
    }
    const publico = {
      id: produto.id,
      n: produto.n,
      m: produto.m,
      f: produto.f,
      x: produto.x,
      s: produto.s,
      d: produto.d,
      foto: produto.foto,
      preco: produto.preco,
      precoPlanilha: produto.preco
    };
    (produto.categoria === "arabe" ? arabes : importados).push(publico);
  }
  return {
    importados,
    arabes,
    precos,
    precoPadrao: 0
  };
}
async function catalogoPublico() {
  const produtos = await carregarProdutosDoBanco({ incluirDetalhes: true });
  return catalogoPublicoAPartirDosProdutos(produtos);
}
function indiceCheckout(produtos) {
  const aliases = criarAliasesLegados(produtos);
  const indice = Object.create(null);
  for (const produto of produtos) {
    const item = {
      id: produto.id,
      nome: produto.n,
      marca: produto.m,
      preco: produto.preco
    };
    indice[produto.id] = item;
    const alias = `${produto.m}|${produto.n}`;
    if (aliases.get(alias) === 1) {
      indice[alias] = item;
    }
  }
  return indice;
}
async function catalogoCheckout() {
  const produtos = await carregarProdutosDoBanco();
  return indiceCheckout(produtos);
}
function textoSeguro(valor, limite = 120) {
  if (typeof valor !== "string") {
    return "";
  }
  return valor
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, limite);
}
function valorEmReais(valor) {
  return Number(valor).toFixed(2);
}
async function precosParaFrontend() {
  const catalogo = await catalogoCheckout();
  return Object.fromEntries(
    Object.entries(catalogo).map(([id, produto]) => [id, produto.preco])
  );
}
function obterAccessToken() {
  return textoSeguro(
    process.env.MP_ACCESS_TOKEN,
    1000
  );
}
function obterSiteUrl(request) {
  const siteConfigurado = textoSeguro(
    process.env.SITE_URL,
    500
  );
  if (siteConfigurado) {
    const url = new URL(siteConfigurado);
    if (
      url.protocol !== "https:" &&
      url.protocol !== "http:"
    ) {
      throw new Error(
        "SITE_URL precisa usar http ou https."
      );
    }
    return url.origin;
  }
  const protocoloEncaminhado = textoSeguro(
    request.headers["x-forwarded-proto"],
    20
  );
  const hostEncaminhado = textoSeguro(
    request.headers["x-forwarded-host"],
    300
  );
  const protocolo =
    protocoloEncaminhado.split(",")[0].trim() ||
    request.protocol ||
    "https";
  const host =
    hostEncaminhado.split(",")[0].trim() ||
    textoSeguro(request.get("host"), 300);
  if (!host) {
    throw new Error(
      "Não foi possível determinar o endereço do site."
    );
  }
  const url = new URL(
    `${protocolo}://${host}`
  );
  if (
    url.protocol !== "https:" &&
    url.protocol !== "http:"
  ) {
    throw new Error(
      "O endereço do site possui protocolo inválido."
    );
  }
  return url.origin;
}
function urlRetorno(siteUrl, status) {
  const url = new URL("/", siteUrl);
  url.searchParams.set(
    "pagamento",
    status
  );
  return url.toString();
}
async function normalizarItens(itensRecebidos) {
  if (
    !Array.isArray(itensRecebidos) ||
    itensRecebidos.length === 0
  ) {
    throw new Error(
      "O carrinho está vazio."
    );
  }
  if (
    itensRecebidos.length >
    LIMITE_TIPOS_DE_PRODUTO
  ) {
    throw new Error(
      "O carrinho contém produtos demais."
    );
  }
  const catalogoAtual = await catalogoCheckout();
  const quantidadesPorId = new Map();
  for (const item of itensRecebidos) {
    if (
      !item ||
      typeof item !== "object" ||
      Array.isArray(item)
    ) {
      throw new Error(
        "Há um item inválido no carrinho."
      );
    }
    const chaveRecebida = textoSeguro(item.k, 180);
    const quantidade = Number(item.q);
    if (!Object.hasOwn(catalogoAtual, chaveRecebida)) {
      throw new Error(
        `Produto não encontrado no catálogo: ${
          chaveRecebida || "sem código"
        }.`
      );
    }
    const produto = catalogoAtual[chaveRecebida];
    const id = produto.id;
    if (
      !Number.isSafeInteger(quantidade) ||
      quantidade < 1 ||
      quantidade > LIMITE_POR_PRODUTO
    ) {
      throw new Error(
        `Quantidade inválida para ${produto.nome}. ` +
        `Use de 1 a ${LIMITE_POR_PRODUTO}.`
      );
    }
    const quantidadeAcumulada =
      (quantidadesPorId.get(id) || 0) +
      quantidade;
    if (
      quantidadeAcumulada >
      LIMITE_POR_PRODUTO
    ) {
      throw new Error(
        `A quantidade total de ${produto.nome} excede ` +
        `o limite de ${LIMITE_POR_PRODUTO}.`
      );
    }
    quantidadesPorId.set(
      id,
      quantidadeAcumulada
    );
  }
  const totalUnidades =
    [...quantidadesPorId.values()].reduce(
      (total, quantidade) =>
        total + quantidade,
      0
    );
  if (
    totalUnidades >
    LIMITE_TOTAL_DE_UNIDADES
  ) {
    throw new Error(
      `O carrinho excede o limite de ` +
      `${LIMITE_TOTAL_DE_UNIDADES} unidades.`
    );
  }
  return [...quantidadesPorId.entries()].map(
    ([id, quantidade]) => {
      const produto = catalogoAtual[id];
      return {
        id,
        nome: produto.nome,
        marca: produto.marca,
        quantidade,
        preco: produto.preco
      };
    }
  );
}
function calcularTotal(itens) {
  const total = itens.reduce(
    (soma, item) =>
      soma +
      item.preco * item.quantidade,
    0
  );
  if (
    !Number.isFinite(total) ||
    total <= 0
  ) {
    throw new Error(
      "O valor total do pedido é inválido."
    );
  }
  return Math.round(total * 100) / 100;
}
function montarItensMercadoPago(itens) {
  return itens.map((item) => ({
    title:
      `${item.marca} ${item.nome}`.slice(
        0,
        256
      ),
    unit_price: valorEmReais(
      item.preco
    ),
    quantity: item.quantidade
  }));
}
function resumirErroMercadoPago(
  dados,
  status
) {
  const causas = Array.isArray(dados?.cause)
    ? dados.cause
        .slice(0, 3)
        .map((causa) =>
          textoSeguro(
            causa?.description ||
            causa?.message ||
            causa?.code,
            180
          )
        )
        .filter(Boolean)
    : [];
  const erros = Array.isArray(dados?.errors)
    ? dados.errors
        .slice(0, 3)
        .map((erro) =>
          textoSeguro(
            erro?.message ||
            erro?.description ||
            erro?.code,
            180
          )
        )
        .filter(Boolean)
    : [];
  const detalhes = [
    ...causas,
    ...erros
  ].slice(0, 3);
  return {
    status,
    codigo:
      textoSeguro(
        dados?.error || dados?.code,
        100
      ) || undefined,
    mensagem:
      textoSeguro(
        dados?.message ||
        dados?.status_detail,
        240
      ) ||
      "O Mercado Pago recusou a criação do pagamento.",
    causas:
      detalhes.length
        ? detalhes
        : undefined
  };
}
function erroFoiCausadoPeloCliente(
  mensagem
) {
  const inicios = [
    "O carrinho",
    "Carrinho",
    "Há um item",
    "Produto não encontrado",
    "Produto inválido",
    "Quantidade inválida",
    "A quantidade total",
    "O valor total"
  ];
  return inicios.some((inicio) =>
    mensagem.startsWith(inicio)
  );
}
async function enviarParaMercadoPago(
  corpo
) {
  const accessToken =
    obterAccessToken();
  if (!accessToken) {
    const erro = new Error(
      "A variável MP_ACCESS_TOKEN não foi configurada."
    );
    erro.codigoInterno =
      "MP_ACCESS_TOKEN_AUSENTE";
    throw erro;
  }
  const controller =
    new AbortController();
  const timeout = setTimeout(() => {
    controller.abort();
  }, TIMEOUT_MERCADO_PAGO_MS);
  try {
    const resposta = await fetch(
      MERCADO_PAGO_ORDERS_URL,
      {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type":
            "application/json",
          Authorization:
            `Bearer ${accessToken}`,
          "X-Idempotency-Key":
            randomUUID()
        },
        body: JSON.stringify(corpo),
        signal: controller.signal
      }
    );
    const textoResposta =
      await resposta.text();
    let dados = {};
    if (textoResposta) {
      try {
        dados =
          JSON.parse(textoResposta);
      } catch {
        dados = {
          message:
            textoResposta.slice(
              0,
              500
            )
        };
      }
    }
    if (!resposta.ok) {
      const erro = new Error(
        "O Mercado Pago recusou a criação do pagamento."
      );
      erro.mercadoPago =
        resumirErroMercadoPago(
          dados,
          resposta.status
        );
      throw erro;
    }
    return {
      dados,
      statusHTTP: resposta.status
    };
  } finally {
    clearTimeout(timeout);
  }
}
/* =========================================================
   HEALTH CHECK
========================================================= */
app.get(
  "/api/live",
  (request, response) => {
    return response.status(200).json({
      sucesso: true,
      servico: "EBG Imports",
      processo: "disponivel",
      dependenciasCarregadas: Boolean(pool && adminRoutes),
      data: new Date().toISOString()
    });
  }
);
app.get(
  "/api/health",
  async (request, response) => {
    try {
      const produtos = await carregarProdutosDoBanco();
      const importados = produtos.filter(
        (produto) => produto.categoria === "importado"
      ).length;
      const arabes = produtos.length - importados;
      return response.status(200).json({
        sucesso: true,
        servico: "EBG Imports",
        ambiente: process.env.NODE_ENV || "production",
        bancoDeDados: "disponivel",
        mercadoPagoConfigurado: Boolean(obterAccessToken()),
        produtosNoCatalogo: produtos.length,
        produtosImportados: importados,
        produtosArabes: arabes,
        data: new Date().toISOString()
      });
    } catch (erro) {
      console.error("Falha no health check do MySQL:", erro.cause || erro);
      return response.status(503).json({
        sucesso: false,
        servico: "EBG Imports",
        bancoDeDados: "indisponivel",
        erro: "Não foi possível consultar o catálogo no banco de dados.",
        data: new Date().toISOString()
      });
    }
  }
);
/* =========================================================
   CATÁLOGO PÚBLICO DA LOJA
========================================================= */
app.get("/api/catalogo", async (request, response) => {
  try {
    return response.status(200).json(await catalogoPublico());
  } catch (erro) {
    console.error("Erro ao carregar catálogo público:", erro.cause || erro);
    return response.status(503).json({
      erro: "Não foi possível carregar o catálogo no banco de dados."
    });
  }
});
/* =========================================================
   PREÇOS
========================================================= */
app.get(
  "/api/precos",
  async (request, response) => {
    try {
      return response.status(200).json({
        precos: await precosParaFrontend()
      });
    } catch (erro) {
      console.error("Erro ao carregar preços do MySQL:", erro.cause || erro);
      return response.status(503).json({
        erro: "Não foi possível carregar os preços no banco de dados."
      });
    }
  }
);
/*
 * Mantém compatibilidade com o script.js atual,
 * que também pode consultar os preços usando
 * GET /api/checkout.
 */
app.get(
  "/api/checkout",
  async (request, response) => {
    try {
      return response.status(200).json({
        precos: await precosParaFrontend()
      });
    } catch (erro) {
      console.error("Erro ao carregar preços do checkout:", erro.cause || erro);
      return response.status(503).json({
        erro: "Não foi possível carregar os preços no banco de dados."
      });
    }
  }
);
/* =========================================================
   CHECKOUT PRO
========================================================= */
app.post(
  "/api/checkout",
  async (request, response) => {
    if (!obterAccessToken()) {
      console.error(
        "MP_ACCESS_TOKEN não configurado no servidor."
      );
      return response.status(503).json({
        erro:
          "O checkout ainda não foi configurado no servidor."
      });
    }
    try {
      const corpo =
        request.body || {};
      const itens =
        await normalizarItens(corpo.itens);
      const total =
        calcularTotal(itens);
      const siteUrl =
        obterSiteUrl(request);
      const referencia =
        `EBG-${Date.now()}-` +
        randomUUID().slice(0, 8);
      /*
       * O Checkout Pro será responsável por
       * apresentar as formas de pagamento:
       * Pix, cartão e demais meios disponíveis
       * na conta Mercado Pago.
       */
      const order = {
        type: "online",
        processing_mode: "manual",
        total_amount:
          valorEmReais(total),
        external_reference:
          referencia,
        description:
          `Pedido EBG Imports - ` +
          `${itens.length} produto(s)`,
        expiration_time: "P1D",
        items:
          montarItensMercadoPago(itens),
        config: {
          online: {
            success_url:
              urlRetorno(
                siteUrl,
                "sucesso"
              ),
            failure_url:
              urlRetorno(
                siteUrl,
                "falha"
              ),
            pending_url:
              urlRetorno(
                siteUrl,
                "pendente"
              ),
            auto_return: "all"
          }
        }
      };
      console.log(
        "Criando Checkout Pro:",
        {
          referencia,
          total:
            valorEmReais(total),
          tiposDeProduto:
            itens.length,
          totalDeUnidades:
            itens.reduce(
              (
                quantidadeTotal,
                item
              ) =>
                quantidadeTotal +
                item.quantidade,
              0
            )
        }
      );
      const resultado =
        await enviarParaMercadoPago(
          order
        );
      const dados =
        resultado.dados;
      if (
        typeof dados.checkout_url !==
          "string" ||
        !dados.checkout_url
      ) {
        const erro = new Error(
          "O Mercado Pago criou a order, mas não devolveu checkout_url."
        );
        erro.mercadoPago = {
          status:
            resultado.statusHTTP,
          orderId:
            textoSeguro(
              dados.id,
              100
            ) || undefined
        };
        throw erro;
      }
      const checkoutUrl =
        new URL(
          dados.checkout_url
        );
      if (
        checkoutUrl.protocol !==
        "https:"
      ) {
        throw new Error(
          "O Mercado Pago devolveu uma URL de checkout inválida."
        );
      }
      console.log(
        "Checkout Pro criado:",
        {
          referencia,
          orderId:
            textoSeguro(
              dados.id,
              100
            ) || null,
          total:
            valorEmReais(total)
        }
      );
      return response
        .status(201)
        .json({
          sucesso: true,
          url:
            checkoutUrl.toString(),
          orderId:
            textoSeguro(
              dados.id,
              100
            ) || null,
          referencia,
          total
        });
    } catch (erro) {
      if (
        erro?.name ===
        "AbortError"
      ) {
        console.error(
          "Timeout ao criar order no Mercado Pago."
        );
        return response
          .status(504)
          .json({
            erro:
              "O Mercado Pago demorou para responder. Tente novamente."
          });
      }
      if (erro?.codigoInterno === "BANCO_INDISPONIVEL") {
        console.error("MySQL indisponível durante o checkout:", erro.cause || erro);
        return response.status(503).json({
          erro: "O catálogo está temporariamente indisponível. Tente novamente."
        });
      }
      if (erro?.codigoInterno === "CATALOGO_INVALIDO") {
        console.error("Catálogo inválido durante o checkout:", erro);
        return response.status(503).json({
          erro: "O catálogo está temporariamente indisponível. Tente novamente."
        });
      }
      if (erro?.mercadoPago) {
        console.error(
          "Erro da Orders API no checkout:",
          JSON.stringify(
            erro.mercadoPago
          )
        );
        return response
          .status(502)
          .json({
            erro:
              "Não foi possível criar o pagamento no Mercado Pago.",
            detalhes:
              erro.mercadoPago
          });
      }
      const mensagem =
        textoSeguro(
          erro?.message,
          300
        ) ||
        "Não foi possível iniciar o checkout.";
      console.error(
        "Erro no checkout:",
        mensagem
      );
      const status =
        erroFoiCausadoPeloCliente(
          mensagem
        )
          ? 400
          : 500;
      return response
        .status(status)
        .json({
          erro: mensagem
        });
    }
  }
);
/* =========================================================
   ROTA PIX REMOVIDA
   Não existe mais:
   POST /api/pix
   Pix e cartão serão apresentados dentro do
   Checkout Pro do Mercado Pago.
========================================================= */
/* =========================================================
   PAINEL ADMINISTRATIVO
========================================================= */
app.use("/api/admin", (request, response, next) => {
  if (adminRoutes) {
    return adminRoutes(request, response, next);
  }
  return response.status(503).json({
    erro: erroDeInicializacao
      ? "O painel não conseguiu carregar as dependências."
      : "O painel está iniciando. Tente novamente em alguns segundos."
  });
});
/* =========================================================
   ARQUIVOS ESTÁTICOS
========================================================= */
app.use(
  express.static(PUBLIC_DIR, {
    index: "index.html",
    extensions: [
      "html"
    ],
    maxAge:
      process.env.NODE_ENV ===
      "production"
        ? "1h"
        : 0
  })
);
/*
 * Fallback para o site principal.
 * Não interfere nas rotas /api.
 */
app.get(
  /^(?!\/api\/).*/,
  (request, response) => {
    response.sendFile(
      path.join(
        PUBLIC_DIR,
        "index.html"
      )
    );
  }
);
/* =========================================================
   ROTA 404 DA API
========================================================= */
app.use(
  "/api",
  (request, response) => {
    response.status(404).json({
      erro:
        "Rota da API não encontrada."
    });
  }
);
/* =========================================================
   TRATAMENTO DE ERROS
========================================================= */
app.use(
  (
    erro,
    request,
    response,
    next
  ) => {
    if (
      erro?.type ===
      "entity.too.large"
    ) {
      return response
        .status(413)
        .json({
          erro:
            "O pedido enviado é grande demais."
        });
    }
    if (
      erro instanceof SyntaxError &&
      "body" in erro
    ) {
      return response
        .status(400)
        .json({
          erro:
            "O JSON enviado é inválido."
        });
    }
    console.error(
      "Erro não tratado no servidor:",
      erro
    );
    return response
      .status(500)
      .json({
        erro:
          "Erro interno do servidor."
      });
  }
);
/* =========================================================
   INICIALIZAÇÃO
========================================================= */
async function carregarDependencias() {
  try {
    const moduloBanco = await import("./config/database.js");
    pool = moduloBanco.default;
    console.log("Módulo do MySQL carregado.");
  } catch (erro) {
    erroDeInicializacao = erro;
    console.error("Não foi possível carregar o módulo do MySQL:", erro);
    return;
  }

  try {
    const moduloAdmin = await import("./routes/adminRoutes.js");
    adminRoutes = moduloAdmin.default;
    console.log("Rotas administrativas carregadas.");
  } catch (erro) {
    erroDeInicializacao = erro;
    console.error("Não foi possível carregar as rotas administrativas:", erro);
  }

  try {
    await pool.query("SELECT 1");
    console.log("Conexão com o MySQL verificada.");
  } catch (erro) {
    console.error(
      "Não foi possível conectar ao MySQL:",
      erro?.code || erro?.message || erro
    );
  }
}

const servidor = app.listen(
  PORT,
  "0.0.0.0",
  () => {
    console.log(
      `EBG Imports iniciada na porta ${PORT}.`
    );
    console.log(
      `Pasta pública: ${PUBLIC_DIR}`
    );
    console.log(
      "Checkout disponível em POST /api/checkout."
    );
    if (!obterAccessToken()) {
      console.warn(
        "ATENÇÃO: MP_ACCESS_TOKEN não foi configurado."
      );
    }
    if (!process.env.SITE_URL) {
      console.warn(
        "ATENÇÃO: SITE_URL não foi configurada. " +
        "O servidor tentará detectar o domínio automaticamente."
      );
    }
    void carregarDependencias();
  }
);

servidor.on("error", (erro) => {
  console.error("Falha ao iniciar o servidor HTTP:", erro);
  process.exitCode = 1;
});
