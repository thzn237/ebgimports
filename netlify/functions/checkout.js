// Função do Netlify: cria o pagamento no Mercado Pago com o valor exato do carrinho.
// O Access Token fica só no servidor (variável MP_ACCESS_TOKEN), nunca na página.
const PRECOS = require("./precos.json"); // chave "Marca|Nome" -> preço em reais. Edite os preços SÓ neste arquivo.
const FRETE = 0; // frete fixo em R$ somado ao pedido (0 = não cobrar aqui; combine pelo WhatsApp)

const resp = (code, obj) => ({
  statusCode: code,
  headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  body: JSON.stringify(obj),
});

exports.handler = async (event) => {
  if (event.httpMethod === "GET") return resp(200, { precos: PRECOS });
  if (event.httpMethod !== "POST") return resp(405, { erro: "Método não permitido" });

  const token = process.env.MP_ACCESS_TOKEN;
  if (!token) return resp(500, { erro: "MP_ACCESS_TOKEN não configurado" });

  let b;
  try { b = JSON.parse(event.body || "{}"); } catch (e) { return resp(400, { erro: "Pedido inválido" }); }

  // Os preços são SEMPRE recalculados aqui, nunca confiamos no valor enviado pelo navegador.
  const items = [];
  for (const it of (Array.isArray(b.itens) ? b.itens.slice(0, 30) : [])) {
    const preco = PRECOS[it.k];
    const q = Math.floor(Number(it.q));
    if (!(preco > 0) || !(q >= 1 && q <= 20)) return resp(400, { erro: "Item inválido" });
    items.push({ id: String(it.k), title: String(it.k).replace("|", " - "), quantity: q, unit_price: Number(preco), currency_id: "BRL" });
  }
  if (!items.length) return resp(400, { erro: "Carrinho vazio" });
  if (FRETE > 0) items.push({ title: "Frete", quantity: 1, unit_price: FRETE, currency_id: "BRL" });

  const site = process.env.SITE_URL || event.headers.origin || ("https://" + event.headers.host);
  const preferencia = {
    items,
    back_urls: {
      success: site + "/?pagamento=sucesso",
      pending: site + "/?pagamento=pendente",
      failure: site + "/?pagamento=falha",
    },
    auto_return: "approved",
    statement_descriptor: "EBG IMPORTS",
    external_reference: "EBG-" + Date.now(),
    metadata: {
      nome: String(b.nome || "").slice(0, 80),
      cep: String(b.cep || "").slice(0, 60),
      atendente: String(b.at || "").slice(0, 20),
    },
  };

  try {
    const r = await fetch("https://api.mercadopago.com/checkout/preferences", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
      body: JSON.stringify(preferencia),
    });
    const d = await r.json();
    if (!r.ok || !d.init_point) {
      console.error("Erro Mercado Pago", r.status, JSON.stringify(d));
      return resp(502, { erro: "Não foi possível criar o pagamento" });
    }
    return resp(200, { url: d.init_point });
  } catch (e) {
    console.error(e);
    return resp(502, { erro: "Falha ao falar com o Mercado Pago" });
  }
};
