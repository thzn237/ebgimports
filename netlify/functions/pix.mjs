"use strict";

import { randomUUID } from "node:crypto";

const MERCADO_PAGO_ORDERS_URL =
  "https://api.mercadopago.com/v1/orders";

const PRECOS = Object.freeze({
  "Carolina Herrera|212 VIP Black": 349,
  "Carolina Herrera|Good Girl": 349,
  "Moschino|Toy Boy": 349,
  "Jean Paul Gaultier|Le Male Le Parfum": 349,
  "Rabanne|Million Gold For Her": 349,
  "Jean Paul Gaultier|Scandal": 349,
  "Jean Paul Gaultier|Scandal Pour Homme": 349,
  "Prada|Paradoxe": 349,
  "Rabanne|Fame": 349,
  "Rabanne|Phantom": 349,
  "Carolina Herrera|212 VIP Men": 349,
  "Carolina Herrera|212 VIP Rosé": 349,

  "Lattafa|Fakhar Lattafa Black": 229,
  "Lattafa|Asad (Tradicional)": 229,
  "Afnan|9 PM": 229,
  "Lattafa|Asad Elixir": 229,
  "French Avenue|Vulcan Feu": 229,
  "French Avenue|Liquid Brun": 229,
  "Armaf|Club de Nuit Intense Man": 229,
  "Armaf|Club de Nuit Iconic": 229,
  "Armaf|Club de Nuit Urban Man Elixir": 229
});

function resposta(statusCode, body) {
  return {
    statusCode,

    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store"
    },

    body: JSON.stringify(body)
  };
}

function validarItens(itens) {
  if (!Array.isArray(itens) || itens.length === 0) {
    throw new Error("Carrinho vazio.");
  }

  return itens.map((item) => {
    const chaveProduto = String(item?.k || "").trim();
    const preco = PRECOS[chaveProduto];
    const quantidade = Number(item?.q);

    if (preco == null) {
      throw new Error(`Produto inválido: ${chaveProduto}`);
    }

    if (
      !Number.isInteger(quantidade) ||
      quantidade < 1 ||
      quantidade > 10
    ) {
      throw new Error(
        `Quantidade inválida para o produto: ${chaveProduto}`
      );
    }

    return {
      id: chaveProduto,
      preco,
      quantidade
    };
  });
}

function obterMensagemErroMercadoPago(mp) {
  if (typeof mp?.message === "string") {
    return mp.message;
  }

  if (typeof mp?.error === "string") {
    return mp.error;
  }

  if (Array.isArray(mp?.errors) && mp.errors.length > 0) {
    return mp.errors;
  }

  return mp;
}

export const handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return resposta(405, {
      erro: "Método não permitido."
    });
  }

  const accessToken = process.env.MP_ACCESS_TOKEN;

  if (!accessToken) {
    console.error("MP_ACCESS_TOKEN não configurado no Netlify.");

    return resposta(500, {
      erro: "Configuração de pagamento indisponível."
    });
  }

  try {
    let dados;

    try {
      dados = JSON.parse(event.body || "{}");
    } catch {
      return resposta(400, {
        erro: "Os dados enviados não possuem um JSON válido."
      });
    }

    const itens = validarItens(dados.itens);

    const total = itens.reduce(
      (valor, item) =>
        valor + item.preco * item.quantidade,
      0
    );

    if (!Number.isFinite(total) || total <= 0) {
      throw new Error("O valor total do pedido é inválido.");
    }

    const valorTotal = total.toFixed(2);
    const externalReference = `EBG-PIX-${Date.now()}`;

    /*
     * Para o teste oficial do Mercado Pago:
     * first_name deve ser "APRO".
     *
     * Quando for usar credenciais de produção,
     * substitua pelo nome real do comprador.
     */
    const nomePagador =
      String(dados.nome || "APRO").trim() || "APRO";

    const emailPagador =
      String(
        dados.email || "test_payer@example.com"
      ).trim();

    const corpo = {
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
      quantidadeDeItens: itens.length
    });

    const respostaMP = await fetch(
      MERCADO_PAGO_ORDERS_URL,
      {
        method: "POST",

        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
          "X-Idempotency-Key": randomUUID()
        },

        body: JSON.stringify(corpo)
      }
    );

    const textoResposta = await respostaMP.text();

    let mp;

    try {
      mp = textoResposta
        ? JSON.parse(textoResposta)
        : {};
    } catch {
      mp = {
        respostaOriginal: textoResposta
      };
    }

    if (!respostaMP.ok) {
      console.error("Mercado Pago recusou o Pix:", {
        statusHTTP: respostaMP.status,
        resposta: mp
      });

      return resposta(502, {
        erro: "Mercado Pago recusou a criação do Pix.",
        statusHTTP: respostaMP.status,
        detalhe: obterMensagemErroMercadoPago(mp)
      });
    }

    const pagamento =
      mp?.transactions?.payments?.[0];

    const metodoPagamento =
      pagamento?.payment_method;

    return resposta(201, {
      sucesso: true,
      orderId: mp?.id || null,
      paymentId: pagamento?.id || null,
      status: mp?.status || null,
      statusDetail: mp?.status_detail || null,
      qrCode: metodoPagamento?.qr_code || null,
      qrCodeBase64:
        metodoPagamento?.qr_code_base64 || null,
      ticketUrl:
        metodoPagamento?.ticket_url || null,
      total: valorTotal,
      referencia: externalReference
    });
  } catch (erro) {
    console.error("Erro ao gerar Pix:", erro);

    return resposta(400, {
      erro:
        erro instanceof Error
          ? erro.message
          : "Erro ao gerar Pix."
    });
  }
};