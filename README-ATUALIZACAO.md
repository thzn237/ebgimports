# EBG_IMPORTS — carrinho mobile e animações

Esta atualização foi criada como uma camada adicional para não alterar a lógica atual do catálogo e do Mercado Pago.

## Arquivos

- `public/index.html` — versão completa com a estrutura do drawer e as referências aos novos assets.
- `public/css/enhancements.css` — carrinho mobile, layout responsivo, transições e microinterações.
- `public/js/enhancements.js` — abertura/fechamento do carrinho, quantidade/total, foco acessível e animações.

## Como aplicar

1. Copie `public/index.html` sobre o `public/index.html` do projeto.
2. Adicione `public/css/enhancements.css`.
3. Adicione `public/js/enhancements.js`.
4. **Não apague** `public/css/style.css` nem `public/js/script.js`. A atualização complementa esses dois arquivos.
5. Teste localmente e envie:

```bash
git add public/index.html public/css/enhancements.css public/js/enhancements.js
git commit -m "Melhorar carrinho mobile e animacoes"
git push origin main
```

## O que muda no celular

- Uma barra fixa aparece na parte inferior quando o cliente está em Compras ou possui itens.
- A barra mostra quantidade, total e os botões **Ver carrinho** e **Finalizar**.
- O carrinho abre em um painel inferior; não é necessário rolar até o final da lista.
- O botão **Finalizar** abre o painel já focando em **Ir para pagamento**.
- O painel fecha pelo `×`, pelo fundo escuro ou pela tecla `Esc`.

## O que muda no desktop

- O carrinho continua na coluna lateral original.
- Ao aumentar a janela do celular para desktop, o JavaScript devolve automaticamente o elemento `#carrinho` ao lugar de origem.

## Animações incluídas

- Entrada suave das seções.
- Revelação progressiva de cards ao rolar.
- Brilho e resposta tátil em botões.
- Profundidade leve em cards no mouse.
- Zoom sutil nas imagens dos produtos.
- Cabeçalho com fundo desfocado após rolar.
- FAQ animado e selo principal flutuante.

Todas as animações respeitam `prefers-reduced-motion` para acessibilidade.

## Verificação realizada

- Sintaxe do JavaScript validada com Node.js.
- HTML analisado e referências obrigatórias conferidas.
- Teste em navegador headless com viewport de `390 × 844`:
  - dock visível;
  - quantidade correta;
  - drawer abre;
  - carrinho é movido para o drawer;
  - botão de pagamento fica visível;
  - `Esc` fecha o drawer.
- Teste em `1280 × 900`:
  - dock mobile oculto;
  - carrinho devolvido à coluna desktop.
