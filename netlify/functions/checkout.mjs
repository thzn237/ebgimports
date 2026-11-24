"use strict";

import { randomUUID } from "node:crypto";

/* =========================================================
   EBG IMPORTS — CHECKOUT MERCADO PAGO
   Netlify Function + Checkout Pro (Orders API)

   Variável obrigatória no Netlify:
   MERCADO_PAGO_ACCESS_TOKEN

   Variável opcional:
   SITE_URL=https://seu-site.netlify.app
========================================================= */

const MERCADO_PAGO_ORDERS_URL =
  "https://api.mercadopago.com/v1/orders";

const LIMITE_TIPOS_DE_PRODUTO = 21;
const LIMITE_POR_PRODUTO = 10;
const LIMITE_TOTAL_DE_UNIDADES = 30;
const TIMEOUT_MERCADO_PAGO_MS = 15_000;

/* =========================================================
   CATÁLOGO OFICIAL DO BACKEND

   A chave precisa ser exatamente igual ao produto.id criado
   no script.js: `${produto.m}|${produto.n}`.

   O navegador envia somente a chave e a quantidade. O preço
   é sempre obtido desta tabela, no servidor.
========================================================= */

const CATALOGO = Object.freeze({
  "Carolina Herrera|212 VIP Black": Object.freeze({
    nome: "212 VIP Black",
    marca: "Carolina Herrera",
    preco: 349
  }),
  "Carolina Herrera|Good Girl": Object.freeze({
    nome: "Good Girl",
    marca: "Carolina Herrera",
    preco: 349
  }),
  "Moschino|Toy Boy": Object.freeze({
    nome: "Toy Boy",
    marca: "Moschino",
    preco: 349
  }),
  "Jean Paul Gaultier|Le Male Le Parfum": Object.freeze({
    nome: "Le Male Le Parfum",
    marca: "Jean Paul Gaultier",
    preco: 349
  }),
  "Rabanne|Million Gold For Her": Object.freeze({
    nome: "Million Gold For Her",
    marca: "Rabanne",
    preco: 349
  }),
  "Jean Paul Gaultier|Scandal": Object.freeze({
    nome: "Scandal",
    marca: "Jean Paul Gaultier",
    preco: 349
  }),
  "Jean Paul Gaultier|Scandal Pour Homme": Object.freeze({
    nome: "Scandal Pour Homme",
    marca: "Jean Paul Gaultier",
    preco: 349
  }),
  "Prada|Paradoxe": Object.freeze({
    nome: "Paradoxe",
    marca: "Prada",
    preco: 349
  }),
  "Rabanne|Fame": Object.freeze({
    nome: "Fame",
    marca: "Rabanne",
    preco: 349
  }),
  "Rabanne|Phantom": Object.freeze({
    nome: "Phantom",
    marca: "Rabanne",
    preco: 349
  }),
  "Carolina Herrera|212 VIP Men": Object.freeze({
    nome: "212 VIP Men",
    marca: "Carolina Herrera",
    preco: 349
  }),
  "Carolina Herrera|212 VIP Rosé": Object.freeze({
    nome: "212 VIP Rosé",
    marca: "Carolina Herrera",
    preco: 349
  }),
  "Lattafa|Fakhar Lattafa Black": Object.freeze({
    nome: "Fakhar Lattafa Black",
    marca: "Lattafa",
    preco: 229
  }),
  "Lattafa|Asad (Tradicional)": Object.freeze({
    nome: "Asad (Tradicional)",
    marca: "Lattafa",
    preco: 229
  }),
  "Afnan|9 PM": Object.freeze({
    nome: "9 PM",
    marca: "Afnan",
    preco: 229
  }),
  "Lattafa|Asad Elixir": Object.freeze({
    nome: "Asad Elixir",
    marca: "Lattafa",
    preco: 229
  }),
  "French Avenue|Vulcan Feu": Object.freeze({
    nome: "Vulcan Feu",
    marca: "French Avenue",
    preco: 229
  }),
  "French Avenue|Liquid Brun": Object.freeze({
    nome: "Liquid Brun",
    marca: "French Avenue",
    preco: 229
  }),
  "Armaf|Club de Nuit Intense Man": Object.freeze({
    nome: "Club de Nuit Intense Man",
    marca: "Armaf",
    preco: 229
  }),
  "Armaf|Club de Nuit Iconic": Object.freeze({
    nome: "Club de Nuit Iconic",
    marca: "Armaf",
    preco: 229
  }),
  "Armaf|Club de Nuit Urban Man Elixir": Object.freeze({
    nome: "Club de Nuit Urban Man Elixir",
    marca: "Armaf",
    preco: 229
  })
});

const HEADERS_JSON = Object.freeze({
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff"
});

/* =========================================================
   RESPOSTAS E UTILITÁRIOS
========================================================= */

function json(dados, status = 200, headersExtras = {}) {
  return new Response(JSON.stringify(dados), {
    status,
    headers: {
      ...HEADERS_JSON,
      ...headersExtras
    }
  });
}

function precosParaFrontend() {
  return Object.fromEntries(
    Object.entries(CATALOGO).map(([id, produto]) => [
      id,
      produto.preco
    ])
  );
}

function valorEmReais(valor) {
  return Number(valor).toFixed(2);
}

function textoSeguro(valor, limite = 120) {
  if (typeof valor !== "string") return "";

  return valor
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, limite);
}

function obterSiteUrl(request) {
  const configurada = textoSeguro(process.env.SITE_URL, 500);
  const candidata = configurada || new URL(request.url).origin;
  const url = new URL(candidata);

  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new Error("SITE_URL precisa usar http ou https.");
  }

  // Remove caminho, parâmetros e fragmento caso SITE_URL tenha sido
  // preenchida com algo além da origem do site.
  return url.origin;
}

function urlRetorno(siteUrl, status) {
  const url = new URL("/", siteUrl);
  url.searchParams.set("pagamento", status);
  return url.toString();
}

function normalizarItens(itensRecebidos) {
  if (!Array.isArray(itensRecebidos) || itensRecebidos.length === 0) {
    throw new Error("O carrinho está vazio.");
  }

  if (itensRecebidos.length > LIMITE_TIPOS_DE_PRODUTO) {
    throw new Error("O carrinho contém produtos demais.");
  }

  const quantidadesPorId = new Map();

  for (const item of itensRecebidos) {
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      throw new Error("Há um item inválido no carrinho.");
    }

    const id = textoSeguro(item.k, 180);
    const quantidade = Number(item.q);

    if (!Object.hasOwn(CATALOGO, id)) {
      throw new Error(`Produto não encontrado no catálogo: ${id || "sem código"}.`);
    }

    if (
      !Number.isSafeInteger(quantidade) ||
      quantidade < 1 ||
      quantidade > LIMITE_POR_PRODUTO
    ) {
      throw new Error(
        `Quantidade inválida para ${CATALOGO[id].nome}. ` +
        `Use de 1 a ${LIMITE_POR_PRODUTO}.`
      );
    }

    const acumulada = (quantidadesPorId.get(id) || 0) + quantidade;

    if (acumulada > LIMITE_POR_PRODUTO) {
      throw new Error(
        `A quantidade total de ${CATALOGO[id].nome} excede ` +
        `o limite de ${LIMITE_POR_PRODUTO}.`
      );
    }

    quantidadesPorId.set(id, acumulada);
  }

  const totalUnidades = [...quantidadesPorId.values()].reduce(
    (total, quantidade) => total + quantidade,
    0
  );

  if (totalUnidades > LIMITE_TOTAL_DE_UNIDADES) {
    throw new Error(
      `O carrinho excede o limite de ${LIMITE_TOTAL_DE_UNIDADES} unidades.`
    );
  }

  return [...quantidadesPorId.entries()].map(([id, quantidade]) => {
    const produto = CATALOGO[id];

    return {
      id,
      nome: produto.nome,
      marca: produto.marca,
      quantidade,
      preco: produto.preco
    };
  });
}

function montarItensMercadoPago(itens) {
  return itens.map(item => ({
    title: `${item.marca} ${item.nome}`.slice(0, 256),
    unit_price: valorEmReais(item.preco),
    quantity: item.quantidade
  }));
}

function calcularTotal(itens) {
  return itens.reduce(
    (total, item) => total + item.preco * item.quantidade,
    0
  );
}

async function lerJson(request) {
  const tipo = request.headers.get("content-type") || "";

  if (!tipo.toLowerCase().includes("application/json")) {
    throw new Error("Envie o pedido como application/json.");
  }

  const tamanhoDeclarado = Number(request.headers.get("content-length"));

  if (Number.isFinite(tamanhoDeclarado) && tamanhoDeclarado > 30_000) {
    throw new Error("O pedido enviado é grande demais.");
  }

  try {
    return await request.json();
  } catch {
    throw new Error("O JSON do pedido é inválido.");
  }
}

function resumirErroMercadoPago(dados, status) {
  const causas = Array.isArray(dados?.cause)
    ? dados.cause
        .slice(0, 3)
        .map(causa =>
          textoSeguro(
            causa?.description || causa?.message || causa?.code,
            180
          )
        )
        .filter(Boolean)
    : [];

  return {
    status,
    codigo: textoSeguro(dados?.error || dados?.code, 100) || undefined,
    mensagem:
      textoSeguro(dados?.message || dados?.status_detail, 240) ||
      "O Mercado Pago recusou a criação do checkout.",
    causas: causas.length ? causas : undefined
  };
}

async function criarOrderNoMercadoPago({
  accessToken,
  itens,
  siteUrl,
  referencia
}) {
  const itensMercadoPago = montarItensMercadoPago(itens);
  const total = calcularTotal(itens);

  const order = {
    type: "online",
    processing_mode: "manual",
    total_amount: valorEmReais(total),
    external_reference: referencia,
    description: `Pedido EBG Imports — ${itens.length} produto(s)`,
    expiration_time: "P1D",
    items: itensMercadoPago,
    config: {
      online: {
        success_url: urlRetorno(siteUrl, "sucesso"),
        failure_url: urlRetorno(siteUrl, "falha"),
        pending_url: urlRetorno(siteUrl, "pendente"),
        auto_return: "all"
      }
    }
  };

  const controller = new AbortController();
  const timeout = setTimeout(
    () => controller.abort(),
    TIMEOUT_MERCADO_PAGO_MS
  );

  try {
    const resposta = await fetch(MERCADO_PAGO_ORDERS_URL, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
        "X-Idempotency-Key": randomUUID()
      },
      body: JSON.stringify(order),
      signal: controller.signal
    });

    const texto = await resposta.text();
    let dados = {};

    if (texto) {
      try {
        dados = JSON.parse(texto);
      } catch {
        dados = { message: texto.slice(0, 500) };
      }
    }

    if (!resposta.ok) {
      const erro = new Error("Mercado Pago recusou a criação da order.");
      erro.mercadoPago = resumirErroMercadoPago(dados, resposta.status);
      throw erro;
    }

    if (typeof dados.checkout_url !== "string" || !dados.checkout_url) {
      const erro = new Error(
        "O Mercado Pago criou a order, mas não devolveu checkout_url."
      );
      erro.mercadoPago = {
        status: resposta.status,
        orderId: textoSeguro(dados.id, 100) || undefined
      };
      throw erro;
    }

    const checkoutUrl = new URL(dados.checkout_url);

    if (checkoutUrl.protocol !== "https:") {
      throw new Error("O Mercado Pago devolveu uma URL de checkout inválida.");
    }

    return {
      url: checkoutUrl.toString(),
      orderId: textoSeguro(dados.id, 100),
      total
    };
  } finally {
    clearTimeout(timeout);
  }
}

/* =========================================================
   HANDLER DA NETLIFY FUNCTION
========================================================= */

export default async function handler(request) {
  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        Allow: "GET, POST, OPTIONS",
        "Cache-Control": "no-store"
      }
    });
  }

  if (request.method === "GET") {
    return json({
      precos: precosParaFrontend()
    });
  }

  if (request.method !== "POST") {
    return json(
      { erro: "Método não permitido." },
      405,
      { Allow: "GET, POST, OPTIONS" }
    );
  }

  const accessToken = textoSeguro(
    process.env.MERCADO_PAGO_ACCESS_TOKEN,
    500
  );

  if (!accessToken) {
    console.error(
      "Variável MERCADO_PAGO_ACCESS_TOKEN não configurada no Netlify."
    );

    return json(
      { erro: "O checkout ainda não foi configurado no servidor." },
      503
    );
  }

  try {
    const corpo = await lerJson(request);
    const itens = normalizarItens(corpo?.itens);
    const siteUrl = obterSiteUrl(request);
    const referencia = `EBG-${Date.now()}-${randomUUID().slice(0, 8)}`;

    // Os campos abaixo são validados para impedir payloads abusivos.
    // Não são enviados ao Mercado Pago porque o frontend atual não coleta
    // e-mail do comprador, e o campo payer.email seria obrigatório caso
    // incluíssemos o objeto payer.
    textoSeguro(corpo?.nome, 120);
    textoSeguro(corpo?.cep, 40);
    textoSeguro(corpo?.at, 40);

    const resultado = await criarOrderNoMercadoPago({
      accessToken,
      itens,
      siteUrl,
      referencia
    });

    return json({
      url: resultado.url,
      orderId: resultado.orderId,
      referencia,
      total: resultado.total
    });
  } catch (erro) {
    if (erro?.name === "AbortError") {
      console.error("Timeout ao criar order no Mercado Pago.");

      return json(
        { erro: "O Mercado Pago demorou para responder. Tente novamente." },
        504
      );
    }

    if (erro?.mercadoPago) {
      console.error(
        "Erro da Orders API do Mercado Pago:",
        JSON.stringify(erro.mercadoPago)
      );

      return json(
        {
          erro: "Não foi possível criar o pagamento no Mercado Pago.",
          detalhes: erro.mercadoPago
        },
        502
      );
    }

    const mensagem = textoSeguro(erro?.message, 300) ||
      "Não foi possível iniciar o checkout.";

    console.error("Erro no checkout:", mensagem);

    const erroDoCliente = [
      "O carrinho",
      "Há um item",
      "Produto não encontrado",
      "Quantidade inválida",
      "A quantidade total",
      "Envie o pedido",
      "O JSON"
    ].some(inicio => mensagem.startsWith(inicio));

    return json(
      { erro: mensagem },
      erroDoCliente ? 400 : 500
    );
  }
}
