"use strict";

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
      "Content-Type": "application/json",
      "Cache-Control": "no-store"
    },

    body: JSON.stringify(body)
  };

}


function validarItens(itens) {

  if (!Array.isArray(itens) || itens.length === 0) {
    throw new Error("Carrinho vazio.");
  }


  return itens.map(item => {

    const preco = PRECOS[item.k];
    const quantidade = Number(item.q);


    if (preco == null) {
      throw new Error(
        `Produto inválido: ${item.k}`
      );
    }


    if (
      !Number.isInteger(quantidade) ||
      quantidade < 1 ||
      quantidade > 10
    ) {

      throw new Error(
        `Quantidade inválida: ${item.k}`
      );

    }


    return {
      id: item.k,
      preco,
      quantidade
    };

  });

}


export const handler = async event => {

  if (event.httpMethod !== "POST") {

    return resposta(405, {
      erro: "Método não permitido."
    });

  }


  const accessToken =
    process.env.MP_ACCESS_TOKEN;


  if (!accessToken) {

    return resposta(500, {
      erro: "MP_ACCESS_TOKEN não configurado"
    });

  }


  try {

    const dados =
      JSON.parse(event.body || "{}");


    const itens =
      validarItens(dados.itens);


    const total =
      itens.reduce(
        (valor, item) =>
          valor +
          item.preco *
          item.quantidade,

        0
      );


    const externalReference =
      `EBG-PIX-${Date.now()}`;


    const corpo = {

      type: "online",

      processing_mode: "automatic",

      external_reference:
        externalReference,

      total_amount:
        total.toFixed(2),


      payer: {

        /*
         * TESTE:
         * Mercado Pago usa APRO
         * para simular aprovação.
         *
         * Em produção substituiremos
         * pelos dados reais do comprador.
         */

        email:
          dados.email ||
          "test_payer@example.com",

        first_name:
          "APRO"

      },


      transactions: {

        payments: [

          {

            amount:
              total.toFixed(2),

            payment_method: {

              id: "pix",

              type: "bank_transfer"

            }

          }

        ]

      }

    };


    const respostaMP =
      await fetch(
        MERCADO_PAGO_ORDERS_URL,
        {

          method: "POST",

          headers: {

            "Content-Type":
              "application/json",

            Authorization:
              `Bearer ${accessToken}`,

            "X-Idempotency-Key":
              crypto.randomUUID()

          },

          body:
            JSON.stringify(corpo)

        }
      );


    const mp =
      await respostaMP.json();


    if (!respostaMP.ok) {

      console.error(
        "Mercado Pago PIX:",
        mp
      );


      return resposta(502, {

        erro:
          "Mercado Pago recusou a criação do Pix.",

        detalhe:
          mp.message ||
          mp.error ||
          mp

      });

    }


    const pagamento =
      mp.transactions
        ?.payments
        ?.[0];


    const metodo =
      pagamento
        ?.payment_method;


    return resposta(201, {

      orderId:
        mp.id,

      paymentId:
        pagamento?.id,

      status:
        mp.status,

      statusDetail:
        mp.status_detail,

      qrCode:
        metodo?.qr_code,

      qrCodeBase64:
        metodo?.qr_code_base64,

      ticketUrl:
        metodo?.ticket_url,

      total,

      referencia:
        externalReference

    });


  } catch (erro) {

    console.error(
      "Erro PIX:",
      erro
    );


    return resposta(400, {

      erro:
        erro instanceof Error
          ? erro.message
          : "Erro ao gerar Pix."

    });

  }

};