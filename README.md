# EBG_IMPORTS

Site de perfumes importados e árabes, com carrinho e pagamento pelo Mercado Pago (Pix ou cartão), hospedado no Netlify.

## Estrutura

```
ebg-imports/
├── public/
│   ├── index.html            # estrutura e textos da página (abas)
│   ├── css/style.css         # visual (cores, fontes, layout, responsivo)
│   ├── js/script.js          # carrossel, carrinho, pagamento, abas, WhatsApp
│   └── img/                  # logo e fotos dos perfumes
├── netlify/functions/
│   ├── checkout.js           # cria o pagamento no Mercado Pago
│   └── precos.json           # PREÇOS (edite aqui)
├── netlify.toml              # configuração do Netlify
├── .env.example              # modelo de variáveis (sem segredos)
└── README.md
```

## O que editar

| O quê | Onde |
|---|---|
| Preços | `netlify/functions/precos.json` (chave `"Marca\|Nome": preço`) |
| Fotos | substitua os arquivos de `public/img/` mantendo o mesmo nome |
| Nomes, descrições e fontes dos perfumes | `public/js/script.js`, listas `IMPORTADOS` e `ARABES` |
| WhatsApp do Gabriel e do Edson | `public/js/script.js`, lista `ATENDENTES` |
| Frete fixo (opcional) | `netlify/functions/checkout.js`, constante `FRETE` |
| Cores e fontes do site | `public/css/style.css` (variáveis no início) |
| Depoimentos, números e textos (exemplos) | `public/index.html` |

## Publicar

1. Envie esta pasta para um repositório no GitHub.
2. No Netlify: **Add new site > Import from Git**, escolha o repositório (as configurações já vêm do `netlify.toml`).
3. No Netlify: **Site configuration > Environment variables**, crie `MP_ACCESS_TOKEN` com o Access Token de **produção** do Mercado Pago (painel de desenvolvedores, aplicação Checkout Pro). Faça um novo deploy.
4. Faça uma compra de teste de valor baixo.

## Segurança

- O Access Token fica **somente** nas variáveis do Netlify. Nunca coloque o token no código nem no GitHub.
- Os preços são recalculados no servidor a cada pedido.

## Testar localmente (opcional)

```
npm i -g netlify-cli
cp .env.example .env   # preencha o token
netlify dev
```
