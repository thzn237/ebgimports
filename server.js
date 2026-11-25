"use strict";

import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";

/* =========================================================
   EBG IMPORTS
   Servidor Node.js para Hostinger

   Rotas disponíveis:
   GET  /api/precos
   GET  /api/checkout
   POST /api/checkout
   POST /api/pix
   GET  /api/health

   Variáveis obrigatórias:
   MP_ACCESS_TOKEN

   Variáveis recomendadas:
   SITE_URL=https://ebgperfumes.com.br

   Variável opcional:
   PORT=3000
========================================================= */

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PUBLIC_DIR = path.join(__dirname, "public");

const PORT = Number(process.env.PORT) || 3000;

const MERCADO_PAGO_ORDERS_URL =
  "https://api.mercadopago.com/v1/orders";

const LIMITE_TIPOS_DE_PRODUTO = 21;
const LIMITE_POR_PRODUTO = 10;
const LIMITE_TOTAL_DE_UNIDADES = 30;
const TIMEOUT_MERCADO_PAGO_MS = 15_000;

/* =========================================================
   CATÁLOGO OFICIAL DO BACKEND

   O preço sempre é obtido no servidor.
   O navegador envia apenas:
   {
     "k": "Marca|Produto",
     "q": 1
   }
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

/* =========================================================
   CONFIGURAÇÃO DO EXPRESS
========================================================= */

app.disable("x-powered-by");

app.use(
  express.json({
    limit: "30kb",
    type: "application/json"
  })
);

app.use((request, response, next) => {
  response.setHeader("X-Content-Type-Options", "nosniff");
  response.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");

  if (request.path.startsWith("/api/")) {
    response.setHeader("Cache-Control", "no-store");
  }

  next();
});

/* =========================================================
   FUNÇÕES AUXILIARES
========================================================= */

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

function precosParaFrontend() {
  return Object.fromEntries(
    Object.entries(CATALOGO).map(([id, produto]) => [
      id,
      produto.preco
    ])
  );
}

function validarEmail(email) {
  const emailNormalizado = textoSeguro(email, 254).toLowerCase();

  if (!emailNormalizado) {
    return "";
  }

  const formatoValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!formatoValido.test(emailNormalizado)) {
    throw new Error("Informe um e-mail válido.");
  }

  return emailNormalizado;
}

function obterSiteUrl(request) {
  const siteConfigurado = textoSeguro(process.env.SITE_URL, 500);

  if (siteConfigurado) {
    const url = new URL(siteConfigurado);

    if (url.protocol !== "https:" && url.protocol !== "http:") {
      throw new Error("SITE_URL precisa usar http ou https.");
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
    throw new Error("Não foi possível determinar o endereço do site.");
  }

  const url = new URL(`${protocolo}://${host}`);

  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new Error("O endereço do site possui protocolo inválido.");
  }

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
      throw new Error(
        `Produto não encontrado no catálogo: ${id || "sem código"}.`
      );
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

    const quantidadeAcumulada =
      (quantidadesPorId.get(id) || 0) + quantidade;

    if (quantidadeAcumulada > LIMITE_POR_PRODUTO) {
      throw new Error(
        `A quantidade total de ${CATALOGO[id].nome} excede ` +
        `o limite de ${LIMITE_POR_PRODUTO}.`
      );
    }

    quantidadesPorId.set(id, quantidadeAcumulada);
  }

  const totalUnidades = [...quantidadesPorId.values()].reduce(
    (total, quantidade) => total + quantidade,
    0
  );

  if (totalUnidades > LIMITE_TOTAL_DE_UNIDADES) {
    throw new Error(
      `O carrinho excede o limite de ` +
      `${LIMITE_TOTAL_DE_UNIDADES} unidades.`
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

function calcularTotal(itens) {
  const total = itens.reduce(
    (soma, item) => soma + item.preco * item.quantidade,
    0
  );

  if (!Number.isFinite(total) || total <= 0) {
    throw new Error("O valor total do pedido é inválido.");
  }

  return total;
}

function montarItensMercadoPago(itens) {
  return itens.map((item) => ({
    title: `${item.marca} ${item.nome}`.slice(0, 256),
    unit_price: valorEmReais(item.preco),
    quantity: item.quantidade
  }));
}

function resumirErroMercadoPago(dados, status) {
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

  const detalhes = [...causas, ...erros].slice(0, 3);

  return {
    status,
    codigo:
      textoSeguro(dados?.error || dados?.code, 100) ||
      undefined,
    mensagem:
      textoSeguro(
        dados?.message || dados?.status_detail,
        240
      ) || "O Mercado Pago recusou a criação do pagamento.",
    causas: detalhes.length ? detalhes : undefined
  };
}

function obterAccessToken() {
  return textoSeguro(process.env.MP_ACCESS_TOKEN, 1000);
}

async function enviarParaMercadoPago(corpo) {
  const accessToken = obterAccessToken();

  if (!accessToken) {
    const erro = new Error(
      "A variável MP_ACCESS_TOKEN não foi configurada."
    );

    erro.codigoInterno = "MP_ACCESS_TOKEN_AUSENTE";

    throw erro;
  }

  const controller = new AbortController();

  const timeout = setTimeout(() => {
    controller.abort();
  }, TIMEOUT_MERCADO_PAGO_MS);

  try {
    const resposta = await fetch(MERCADO_PAGO_ORDERS_URL, {
      method: "POST",

      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
        "X-Idempotency-Key": randomUUID()
      },

      body: JSON.stringify(corpo),
      signal: controller.signal
    });

    const textoResposta = await resposta.text();

    let dados = {};

    if (textoResposta) {
      try {
        dados = JSON.parse(textoResposta);
      } catch {
        dados = {
          message: textoResposta.slice(0, 500)
        };
      }
    }

    if (!resposta.ok) {
      const erro = new Error(
        "O Mercado Pago recusou a criação do pagamento."
      );

      erro.mercadoPago = resumirErroMercadoPago(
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

function erroFoiCausadoPeloCliente(mensagem) {
  const inicios = [
    "O carrinho",
    "Carrinho",
    "Há um item",
    "Produto não encontrado",
    "Produto inválido",
    "Quantidade inválida",
    "A quantidade total",
    "Informe um e-mail",
    "O valor total"
  ];

  return inicios.some((inicio) => mensagem.startsWith(inicio));
}

/* =========================================================
   HEALTH CHECK
========================================================= */

app.get("/api/health", (request, response) => {
  response.status(200).json({
    sucesso: true,
    servico: "EBG Imports",
    ambiente: process.env.NODE_ENV || "production",
    mercadoPagoConfigurado: Boolean(obterAccessToken()),
    data: new Date().toISOString()
  });
});

/* =========================================================
   PREÇOS
========================================================= */

app.get("/api/precos", (request, response) => {
  response.status(200).json({
    precos: precosParaFrontend()
  });
});

/*
 * Mantém compatibilidade caso o script.js faça GET no mesmo
 * endpoint usado para criar o Checkout Pro.
 */
app.get("/api/checkout", (request, response) => {
  response.status(200).json({
    precos: precosParaFrontend()
  });
});

/* =========================================================
   CHECKOUT PRO
========================================================= */

app.post("/api/checkout", async (request, response) => {
  if (!obterAccessToken()) {
    console.error(
      "MP_ACCESS_TOKEN não configurado no servidor."
    );

    return response.status(503).json({
      erro: "O checkout ainda não foi configurado no servidor."
    });
  }

  try {
    const corpo = request.body || {};
    const itens = normalizarItens(corpo.itens);
    const total = calcularTotal(itens);
    const siteUrl = obterSiteUrl(request);

    const referencia =
      `EBG-${Date.now()}-${randomUUID().slice(0, 8)}`;

    const order = {
      type: "online",
      processing_mode: "manual",
      total_amount: valorEmReais(total),
      external_reference: referencia,
      description:
        `Pedido EBG Imports - ${itens.length} produto(s)`,
      expiration_time: "P1D",

      items: montarItensMercadoPago(itens),

      config: {
        online: {
          success_url: urlRetorno(siteUrl, "sucesso"),
          failure_url: urlRetorno(siteUrl, "falha"),
          pending_url: urlRetorno(siteUrl, "pendente"),
          auto_return: "all"
        }
      }
    };

    const resultado = await enviarParaMercadoPago(order);
    const dados = resultado.dados;

    if (
      typeof dados.checkout_url !== "string" ||
      !dados.checkout_url
    ) {
      const erro = new Error(
        "O Mercado Pago criou a order, mas não devolveu checkout_url."
      );

      erro.mercadoPago = {
        status: resultado.statusHTTP,
        orderId: textoSeguro(dados.id, 100) || undefined
      };

      throw erro;
    }

    const checkoutUrl = new URL(dados.checkout_url);

    if (checkoutUrl.protocol !== "https:") {
      throw new Error(
        "O Mercado Pago devolveu uma URL de checkout inválida."
      );
    }

    return response.status(201).json({
      sucesso: true,
      url: checkoutUrl.toString(),
      orderId: textoSeguro(dados.id, 100) || null,
      referencia,
      total
    });
  } catch (erro) {
    if (erro?.name === "AbortError") {
      console.error(
        "Timeout ao criar order no Mercado Pago."
      );

      return response.status(504).json({
        erro:
          "O Mercado Pago demorou para responder. " +
          "Tente novamente."
      });
    }

    if (erro?.mercadoPago) {
      console.error(
        "Erro da Orders API no checkout:",
        JSON.stringify(erro.mercadoPago)
      );

      return response.status(502).json({
        erro:
          "Não foi possível criar o pagamento no Mercado Pago.",
        detalhes: erro.mercadoPago
      });
    }

    const mensagem =
      textoSeguro(erro?.message, 300) ||
      "Não foi possível iniciar o checkout.";

    console.error("Erro no checkout:", mensagem);

    const status = erroFoiCausadoPeloCliente(mensagem)
      ? 400
      : 500;

    return response.status(status).json({
      erro: mensagem
    });
  }
});

/* =========================================================
   PIX
========================================================= */

app.post("/api/pix", async (request, response) => {
  if (!obterAccessToken()) {
    console.error(
      "MP_ACCESS_TOKEN não configurado no servidor."
    );

    return response.status(503).json({
      erro: "Configuração de pagamento indisponível."
    });
  }

  try {
    const corpoRecebido = request.body || {};
    const itens = normalizarItens(corpoRecebido.itens);
    const total = calcularTotal(itens);

    const valorTotal = valorEmReais(total);

    const externalReference =
      `EBG-PIX-${Date.now()}-${randomUUID().slice(0, 8)}`;

    /*
     * Em produção não usamos APRO nem test_payer.
     * O nome e o e-mail precisam vir do formulário real.
     */
    const nomePagador = textoSeguro(
      corpoRecebido.nome,
      120
    );

    const emailPagador = validarEmail(
      corpoRecebido.email
    );

    if (!nomePagador) {
      throw new Error(
        "Informe o nome do comprador para gerar o Pix."
      );
    }

    if (!emailPagador) {
      throw new Error(
        "Informe um e-mail válido para gerar o Pix."
      );
    }

    const corpoMercadoPago = {
      type: "online",
      processing_mode: "automatic",
      external_reference: externalReference,
      total_amount: valorTotal,

      payer: {
        email: emailPagador,
        first_name: nomePagador
      },

      transactions: {
        payments: [
          {
            amount: valorTotal,

            payment_method: {
              id: "pix",
              type: "bank_transfer"
            }
          }
        ]
      }
    };

    console.log("Criando pedido Pix:", {
      externalReference,
      valorTotal,
      quantidadeDeItens: itens.reduce(
        (totalItens, item) =>
          totalItens + item.quantidade,
        0
      )
    });

    const resultado = await enviarParaMercadoPago(
      corpoMercadoPago
    );

    const dados = resultado.dados;

    const pagamento =
      dados?.transactions?.payments?.[0] || null;

    const metodoPagamento =
      pagamento?.payment_method || null;

    const qrCode =
      metodoPagamento?.qr_code ||
      pagamento?.point_of_interaction
        ?.transaction_data?.qr_code ||
      null;

    const qrCodeBase64 =
      metodoPagamento?.qr_code_base64 ||
      pagamento?.point_of_interaction
        ?.transaction_data?.qr_code_base64 ||
      null;

    const ticketUrl =
      metodoPagamento?.ticket_url ||
      pagamento?.point_of_interaction
        ?.transaction_data?.ticket_url ||
      null;

    if (!qrCode && !qrCodeBase64 && !ticketUrl) {
      console.warn(
        "Pix criado, mas os dados de pagamento não foram encontrados:",
        {
          orderId: dados?.id || null,
          paymentId: pagamento?.id || null,
          status: dados?.status || pagamento?.status || null
        }
      );
    }

    return response.status(201).json({
      sucesso: true,
      orderId: dados?.id || null,
      paymentId: pagamento?.id || null,
      status:
        dados?.status ||
        pagamento?.status ||
        null,
      statusDetail:
        dados?.status_detail ||
        pagamento?.status_detail ||
        null,
      qrCode,
      qrCodeBase64,
      ticketUrl,
      total: valorTotal,
      referencia: externalReference
    });
  } catch (erro) {
    if (erro?.name === "AbortError") {
      console.error(
        "Timeout ao gerar Pix no Mercado Pago."
      );

      return response.status(504).json({
        erro:
          "O Mercado Pago demorou para gerar o Pix. " +
          "Tente novamente."
      });
    }

    if (erro?.mercadoPago) {
      console.error(
        "Mercado Pago recusou o Pix:",
        JSON.stringify(erro.mercadoPago)
      );

      return response.status(502).json({
        erro: "Mercado Pago recusou a criação do Pix.",
        detalhes: erro.mercadoPago
      });
    }

    const mensagem =
      textoSeguro(erro?.message, 300) ||
      "Erro ao gerar Pix.";

    console.error("Erro ao gerar Pix:", mensagem);

    const status = erroFoiCausadoPeloCliente(mensagem)
      ? 400
      : 500;

    return response.status(status).json({
      erro: mensagem
    });
  }
});

/* =========================================================
   ARQUIVOS ESTÁTICOS
========================================================= */

app.use(
  express.static(PUBLIC_DIR, {
    index: "index.html",
    extensions: ["html"],
    maxAge: process.env.NODE_ENV === "production"
      ? "1h"
      : 0
  })
);

/*
 * Fallback para o site principal.
 * Não interfere nas rotas /api.
 */
app.get(/^(?!\/api\/).*/, (request, response) => {
  response.sendFile(path.join(PUBLIC_DIR, "index.html"));
});

/* =========================================================
   TRATAMENTO DE ERROS
========================================================= */

app.use((erro, request, response, next) => {
  if (erro?.type === "entity.too.large") {
    return response.status(413).json({
      erro: "O pedido enviado é grande demais."
    });
  }

  if (erro instanceof SyntaxError && "body" in erro) {
    return response.status(400).json({
      erro: "O JSON enviado é inválido."
    });
  }

  console.error("Erro não tratado no servidor:", erro);

  return response.status(500).json({
    erro: "Erro interno do servidor."
  });
});

/* =========================================================
   INICIALIZAÇÃO
========================================================= */

app.listen(PORT, "0.0.0.0", () => {
  console.log(`EBG Imports iniciada na porta ${PORT}.`);
  console.log(`Pasta pública: ${PUBLIC_DIR}`);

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
});