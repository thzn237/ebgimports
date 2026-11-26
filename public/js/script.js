"use strict";

/* =========================================================
   EBG IMPORTS
   - Catálogo externo (produtos.js)
   - Abas e carrosséis
   - Carrinho persistente
   - Modal de detalhes
   - Checkout, Pix e WhatsApp
========================================================= */

(() => {
  /* =======================================================
     1. CONFIGURAÇÕES
  ======================================================= */

  const CONFIG = {
    instagramUrl:
      "https://www.instagram.com/ebg_imports?utm_source=ig_web_button_share_sheet&xtok=ZDNlZDc0MzIxNw==",
    checkoutEndpoint: "/api/checkout",
    pixEndpoint: "/api/pix",
    storageCart: "ebg_cart",
    storageOrder: "ebg_pedido",
    paymentLink: ""
  };

  const ATENDENTES = [
    {
      id: "gabriel",
      nome: "Gabriel",
      num: "5511993054705",
      mensagem:
        "Olá, Gabriel! Vim pelo link e gostaria de saber mais informações sobre os perfumes."
    },
    {
      id: "edson",
      nome: "Edson",
      num: "5511946839851",
      mensagem:
        "Olá, Edson! Vim pelo link e gostaria de saber mais informações sobre os perfumes."
    }
  ];

  /* =======================================================
     2. CATÁLOGO EXTERNO

     No index.html, carregue os arquivos nesta ordem:
       <script src="js/produtos.js"></script>
       <script src="js/script.js"></script>

     O produtos.js deve definir:
       window.EBG_CATALOGO = {
         importados: [...],
         arabes: [...],
         precos: { "Nome do produto": 349 },
         precoPadrao: 0
       };
  ======================================================= */

  const CATALOGO = window.EBG_CATALOGO;

  if (!CATALOGO || typeof CATALOGO !== "object") {
    throw new Error(
      "O catálogo não foi carregado. Verifique se produtos.js está antes de script.js no index.html."
    );
  }

  const PRECOS =
    CATALOGO.precos && typeof CATALOGO.precos === "object"
      ? CATALOGO.precos
      : {};

  const precoPadraoCatalogo = Number(CATALOGO.precoPadrao);
  const PRECO_PADRAO = Number.isFinite(precoPadraoCatalogo)
    ? precoPadraoCatalogo
    : 0;

  function prepararProduto(produtoOriginal, categoria) {
    if (!produtoOriginal || typeof produtoOriginal !== "object") return null;

    const nome = String(produtoOriginal.n ?? "").trim();
    const marca = String(produtoOriginal.m ?? "").trim();

    if (!nome || !marca) return null;

    const id = `${marca}|${nome}`;
    const precoInformado = Number(
      PRECOS[id] ??
        PRECOS[nome] ??
        produtoOriginal.precoPlanilha ??
        produtoOriginal.preco ??
        PRECO_PADRAO
    );

    return {
      ...produtoOriginal,
      n: nome,
      m: marca,
      f: String(produtoOriginal.f ?? "inherit"),
      x: String(produtoOriginal.x ?? ""),
      s: String(produtoOriginal.s ?? ""),
      d: String(produtoOriginal.d ?? ""),
      foto: String(produtoOriginal.foto ?? ""),
      categoria,
      id,
      preco: Number.isFinite(precoInformado)
        ? precoInformado
        : PRECO_PADRAO
    };
  }

  function prepararLista(lista, categoria) {
    if (!Array.isArray(lista)) return [];
    return lista
      .map(produto => prepararProduto(produto, categoria))
      .filter(Boolean);
  }

  const IMPORTADOS = prepararLista(CATALOGO.importados, "importado");
  const ARABES = prepararLista(CATALOGO.arabes, "arabe");
  const TODOS = [...IMPORTADOS, ...ARABES];
  const PRODUTOS_POR_ID = Object.create(null);

  TODOS.forEach(produto => {
    PRODUTOS_POR_ID[produto.id] = produto;
  });

  /* =======================================================
     3. ESTADO DA APLICAÇÃO
  ======================================================= */

  let carrinho = carregarCarrinho();
  let filtroAtual = "todos";
  let pedidoFinalizado = null;
  let toastTimer = null;
  let produtoAbertoId = null;
  let elementoFocoAnterior = null;
  let overflowAnterior = "";
  let interfaceIniciada = false;

  const atendenteInicial =
    ATENDENTES[Math.floor(Math.random() * ATENDENTES.length)]?.id || "";

  const dadosCliente = {
    nome: "",
    cep: "",
    atendente: atendenteInicial
  };

  const elementos = {
    produtos: null,
    carrinho: null,
    carrinhoFlutuante: null,
    contadorCarrinho: null,
    toast: null,
    modalAtendente: null,
    atendentes: null,
    produtoModal: null,
    produtoModalImg: null,
    produtoModalMarca: null,
    produtoModalNome: null,
    produtoModalSub: null,
    produtoModalDesc: null,
    produtoModalPreco: null,
    produtoModalAdd: null,
    produtoModalFechar: null
  };

  /* =======================================================
     4. UTILITÁRIOS
  ======================================================= */

  function moeda(valor) {
    const numero = Number(valor);
    return (Number.isFinite(numero) ? numero : 0).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL"
    });
  }

  function escaparHTML(valor) {
    return String(valor ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function mostrarToast(mensagem) {
    if (!elementos.toast) return;

    elementos.toast.textContent = mensagem;
    elementos.toast.classList.add("on");
    clearTimeout(toastTimer);

    toastTimer = window.setTimeout(() => {
      elementos.toast?.classList.remove("on");
    }, 1700);
  }

  function carregarCarrinho() {
    try {
      const salvo = JSON.parse(
        localStorage.getItem(CONFIG.storageCart) || "{}"
      );

      if (!salvo || typeof salvo !== "object" || Array.isArray(salvo)) {
        return {};
      }

      return Object.fromEntries(
        Object.entries(salvo)
          .map(([id, quantidade]) => [id, Math.floor(Number(quantidade))])
          .filter(
            ([id, quantidade]) =>
              Boolean(id) && Number.isFinite(quantidade) && quantidade > 0
          )
      );
    } catch {
      return {};
    }
  }

  function salvarCarrinho() {
    try {
      localStorage.setItem(CONFIG.storageCart, JSON.stringify(carrinho));
    } catch {
      // O site continua funcionando mesmo sem localStorage.
    }
  }

  function idsCarrinho() {
    return Object.keys(carrinho).filter(
      id => Boolean(PRODUTOS_POR_ID[id]) && carrinho[id] > 0
    );
  }

  function quantidadeTotal() {
    return idsCarrinho().reduce(
      (total, id) => total + carrinho[id],
      0
    );
  }

  function valorTotal() {
    return idsCarrinho().reduce((total, id) => {
      const produto = PRODUTOS_POR_ID[id];
      return total + produto.preco * carrinho[id];
    }, 0);
  }

  function produtoPorId(id) {
    return id ? PRODUTOS_POR_ID[id] || null : null;
  }

  function bloquearRolagem() {
    const algumModalAberto =
      (elementos.produtoModal && !elementos.produtoModal.hidden) ||
      (elementos.modalAtendente && !elementos.modalAtendente.hidden);

    if (!algumModalAberto) return;

    if (document.body.style.overflow !== "hidden") {
      overflowAnterior = document.body.style.overflow;
    }

    document.body.style.overflow = "hidden";
  }

  function restaurarRolagem() {
    const algumModalAberto =
      (elementos.produtoModal && !elementos.produtoModal.hidden) ||
      (elementos.modalAtendente && !elementos.modalAtendente.hidden);

    if (!algumModalAberto) {
      document.body.style.overflow = overflowAnterior;
    }
  }

  /* =======================================================
     5. MODAL DE DETALHES
  ======================================================= */

  function criarModalProduto() {
    if (!document.getElementById("produto-modal-estilos")) {
      const estilos = document.createElement("style");
      estilos.id = "produto-modal-estilos";
      estilos.textContent = `
        .produto-modal { overflow-y: auto; }
        .produto-modal-box {
          position: relative;
          width: min(900px, 95vw);
          max-height: 90vh;
          overflow-y: auto;
          background: var(--marinho, #14243a);
          border: 2px solid var(--ouro, #f2c230);
          padding: 34px 26px 26px;
          text-align: left;
        }
        .produto-modal-fechar {
          position: absolute;
          top: 8px;
          right: 12px;
          z-index: 2;
          background: none;
          border: 0;
          color: var(--neblina, #c3d0e0);
          font-size: 1.8rem;
          line-height: 1;
          cursor: pointer;
        }
        .produto-modal-grid {
          display: grid;
          grid-template-columns: minmax(240px, .9fr) 1.1fr;
          gap: 32px;
          align-items: center;
        }
        .produto-modal-foto {
          aspect-ratio: 1;
          overflow: hidden;
          background: #fff;
          border: 1px solid rgba(242, 194, 48, .35);
        }
        .produto-modal-foto img {
          width: 100%;
          height: 100%;
          display: block;
          object-fit: cover;
        }
        .produto-modal-info h2 { margin: 4px 0 10px; }
        .produto-modal-preco {
          margin: 18px 0;
          color: var(--ouro, #f2c230);
          font-size: clamp(1.45rem, 4vw, 2rem);
          font-weight: 700;
        }
        .produto-modal-acoes {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
        }
        @media (max-width: 720px) {
          .produto-modal-box { padding: 42px 18px 22px; }
          .produto-modal-grid { grid-template-columns: 1fr; gap: 20px; }
          .produto-modal-acoes .btn { width: 100%; text-align: center; }
        }
      `;
      document.head.appendChild(estilos);
    }

    let modal = document.getElementById("produto-modal");

    if (!modal) {
      modal = document.createElement("div");
      modal.className = "modal produto-modal";
      modal.id = "produto-modal";
      modal.hidden = true;
      modal.setAttribute("role", "dialog");
      modal.setAttribute("aria-modal", "true");
      modal.setAttribute("aria-labelledby", "produto-modal-nome");
      modal.innerHTML = `
        <div class="produto-modal-box" role="document">
          <button
            type="button"
            class="produto-modal-fechar"
            id="produto-modal-fechar"
            aria-label="Fechar detalhes do produto"
          >×</button>

          <div class="produto-modal-grid">
            <div class="produto-modal-foto">
              <img id="produto-modal-img" src="" alt="">
            </div>

            <div class="produto-modal-info">
              <p class="mrc" id="produto-modal-marca"></p>
              <h2 id="produto-modal-nome"></h2>
              <p class="sub" id="produto-modal-sub"></p>
              <p id="produto-modal-desc"></p>
              <div class="produto-modal-preco" id="produto-modal-preco"></div>

              <div class="produto-modal-acoes">
                <button
                  type="button"
                  class="btn js-add"
                  id="produto-modal-add"
                >Adicionar ao carrinho</button>

                <a
                  class="btn vazado"
                  href="#compras"
                  id="produto-modal-carrinho"
                >Ver carrinho</a>
              </div>
            </div>
          </div>
        </div>
      `;
      document.body.appendChild(modal);
    }

    elementos.produtoModal = modal;
    elementos.produtoModalImg = document.getElementById("produto-modal-img");
    elementos.produtoModalMarca = document.getElementById(
      "produto-modal-marca"
    );
    elementos.produtoModalNome = document.getElementById("produto-modal-nome");
    elementos.produtoModalSub = document.getElementById("produto-modal-sub");
    elementos.produtoModalDesc = document.getElementById("produto-modal-desc");
    elementos.produtoModalPreco = document.getElementById(
      "produto-modal-preco"
    );
    elementos.produtoModalAdd = document.getElementById("produto-modal-add");
    elementos.produtoModalFechar = document.getElementById(
      "produto-modal-fechar"
    );
  }

  function abrirProduto(id, acionador = null) {
    const produto = produtoPorId(id);
    if (!produto || !elementos.produtoModal) return;

    produtoAbertoId = id;
    elementoFocoAnterior = acionador || document.activeElement;

    elementos.produtoModalImg.src = produto.foto;
    elementos.produtoModalImg.alt =
      `Frasco e caixa do perfume ${produto.n}, ${produto.m}`;
    elementos.produtoModalMarca.textContent = produto.m;
    elementos.produtoModalNome.textContent = produto.n;
    elementos.produtoModalSub.textContent = produto.s;
    elementos.produtoModalDesc.textContent = produto.d;
    elementos.produtoModalPreco.textContent = moeda(produto.preco);
    elementos.produtoModalAdd.dataset.produto = produto.id;
    elementos.produtoModalAdd.textContent = "Adicionar ao carrinho";

    elementos.produtoModal.hidden = false;
    bloquearRolagem();
    elementos.produtoModalFechar?.focus();
  }

  function fecharProduto({ restaurarFoco = true } = {}) {
    if (!elementos.produtoModal || elementos.produtoModal.hidden) return;

    elementos.produtoModal.hidden = true;
    produtoAbertoId = null;
    restaurarRolagem();

    if (restaurarFoco && elementoFocoAnterior?.focus) {
      elementoFocoAnterior.focus();
    }
  }

  /* =======================================================
     6. PRODUTOS
  ======================================================= */

  function produtosFiltrados() {
    if (filtroAtual === "todos") return TODOS;
    return TODOS.filter(produto => produto.categoria === filtroAtual);
  }

  function renderizarProdutos() {
    if (!elementos.produtos) return;

    elementos.produtos.innerHTML = produtosFiltrados()
      .map(produto => {
        const nome = escaparHTML(produto.n);
        const marca = escaparHTML(produto.m);
        const id = escaparHTML(produto.id);
        const foto = escaparHTML(produto.foto);

        return `
          <article class="prod">
            <img
              src="${foto}"
              alt="Frasco e caixa do perfume ${nome}, ${marca}"
              loading="lazy"
            >
            <div>
              <small>${marca}</small>
              <b>${nome}</b>
              <span class="pr">${moeda(produto.preco)}</span>
              <button
                type="button"
                class="btn vazado"
                data-detalhes="${id}"
              >Ver detalhes</button>
              <button
                type="button"
                class="btn js-add"
                data-produto="${id}"
              >Adicionar</button>
            </div>
          </article>
        `;
      })
      .join("");
  }

  /* =======================================================
     7. CARRINHO
  ======================================================= */

  function adicionarAoCarrinho(id) {
    const produto = produtoPorId(id);
    if (!produto) return;

    carrinho[id] = (carrinho[id] || 0) + 1;
    pedidoFinalizado = null;
    salvarCarrinho();
    atualizarInterface();
    mostrarToast(`Adicionado: ${produto.n}`);
  }

  function alterarQuantidade(id, diferenca) {
    if (!produtoPorId(id) || !Number.isFinite(diferenca)) return;

    carrinho[id] = (carrinho[id] || 0) + diferenca;

    if (carrinho[id] <= 0) {
      delete carrinho[id];
    }

    pedidoFinalizado = null;
    salvarCarrinho();
    atualizarInterface();
  }

  function limparCarrinho() {
    carrinho = {};
    pedidoFinalizado = null;
    salvarCarrinho();
    atualizarInterface();
  }

  function salvarDadosDigitados() {
    const nome = document.getElementById("cnome");
    const cep = document.getElementById("ccep");
    const atendente = document.querySelector('input[name="at"]:checked');

    if (nome) dadosCliente.nome = nome.value;
    if (cep) dadosCliente.cep = cep.value;
    if (atendente) dadosCliente.atendente = atendente.value;
  }

  function restaurarDadosCliente() {
    const nome = document.getElementById("cnome");
    const cep = document.getElementById("ccep");

    if (nome) nome.value = dadosCliente.nome;
    if (cep) cep.value = dadosCliente.cep;

    document.querySelectorAll('input[name="at"]').forEach(input => {
      input.checked = input.value === dadosCliente.atendente;
    });
  }

  function renderizarCarrinho() {
    if (!elementos.carrinho) return;

    salvarDadosDigitados();

    if (pedidoFinalizado) {
      elementos.carrinho.innerHTML = pedidoFinalizado;
      return;
    }

    const ids = idsCarrinho();

    if (!ids.length) {
      elementos.carrinho.innerHTML = `
        <h3>Seu carrinho</h3>
        <p class="mut">Ainda vazio. Adicione perfumes para começar.</p>
      `;
      return;
    }

    const produtosHTML = ids
      .map(id => {
        const produto = PRODUTOS_POR_ID[id];
        const nome = escaparHTML(produto.n);
        const marca = escaparHTML(produto.m);
        const idSeguro = escaparHTML(id);

        return `
          <div class="item">
            <div>
              <b>${nome}</b><br>
              <small class="mut">${marca} · ${moeda(produto.preco)}</small>
            </div>
            <div class="qtd">
              <button
                type="button"
                data-quantidade="-1"
                data-produto="${idSeguro}"
                aria-label="Diminuir ${nome}"
              >−</button>
              <span>${carrinho[id]}</span>
              <button
                type="button"
                data-quantidade="1"
                data-produto="${idSeguro}"
                aria-label="Aumentar ${nome}"
              >+</button>
            </div>
          </div>
        `;
      })
      .join("");

    elementos.carrinho.innerHTML = `
      <h3>Seu carrinho</h3>
      ${produtosHTML}

      <div class="total">
        <span>Total</span>
        <span>${moeda(valorTotal())}</span>
      </div>

      <label class="t" for="cnome">Seu nome</label>
      <input type="text" id="cnome" autocomplete="name">

      <label class="t" for="ccep">CEP ou cidade de entrega</label>
      <input type="text" id="ccep" autocomplete="postal-code">

      <label class="t">Quem vai te atender?</label>
      <div class="pg">
        ${ATENDENTES.map(atendente => `
          <label>
            <input type="radio" name="at" value="${escaparHTML(atendente.id)}">
            ${escaparHTML(atendente.nome)}
          </label>
        `).join("")}
      </div>

      <div style="display:grid;gap:10px;margin-top:18px;">
        <button
          type="button"
          class="btn"
          id="pagar-pix"
          style="width:100%"
        >Pagar com Pix</button>

        <button
          type="button"
          class="btn vazado"
          id="finalizar-pedido"
          style="width:100%"
        >Pagar com cartão</button>

        <button
          type="button"
          class="btn vazado"
          id="finalizar-whatsapp"
          style="width:100%"
        >Finalizar pelo WhatsApp</button>
      </div>

      <p class="aviso">
        Escolha Pix para gerar o pagamento diretamente, cartão para continuar
        pelo checkout do Mercado Pago ou WhatsApp para falar com um atendente.
      </p>
    `;

    restaurarDadosCliente();
  }

  function renderizarContador() {
    if (!elementos.contadorCarrinho) return;

    const quantidade = quantidadeTotal();
    elementos.contadorCarrinho.textContent = quantidade
      ? ` (${quantidade})`
      : "";
  }

  function atualizarCarrinhoFlutuante() {
    if (!elementos.carrinhoFlutuante) return;

    const quantidade = quantidadeTotal();
    const paginaAtual = location.hash || "#inicio";

    if (quantidade > 0 && paginaAtual !== "#compras") {
      elementos.carrinhoFlutuante.hidden = false;
      elementos.carrinhoFlutuante.textContent =
        `Carrinho (${quantidade}) · ${moeda(valorTotal())}`;
    } else {
      elementos.carrinhoFlutuante.hidden = true;
    }
  }

  function atualizarInterface() {
    renderizarCarrinho();
    renderizarContador();
    atualizarCarrinhoFlutuante();
  }

  /* =======================================================
     8. CARROSSÉIS
  ======================================================= */

  function criarCarrossel(id, lista, classeExtra = "") {
    const container = document.getElementById(id);
    if (!container) return;

    container.innerHTML = `
      <div class="trilho" tabindex="0" aria-label="Carrossel de perfumes"></div>
      <div class="ctrl">
        <button type="button" class="seta" aria-label="Perfume anterior">‹</button>
        <div class="pontos"></div>
        <button type="button" class="seta" aria-label="Próximo perfume">›</button>
      </div>
    `;

    const trilho = container.querySelector(".trilho");
    const pontos = container.querySelector(".pontos");
    const setas = container.querySelectorAll(".seta");

    lista.forEach((produto, indice) => {
      const nome = escaparHTML(produto.n);
      const marca = escaparHTML(produto.m);
      const idProduto = escaparHTML(produto.id);
      const foto = escaparHTML(produto.foto);
      const fonte = escaparHTML(produto.f);
      const estilo = escaparHTML(produto.x);
      const subtitulo = escaparHTML(produto.s);
      const descricao = escaparHTML(produto.d);
      const classeFoto = classeExtra
        ? `foto ${escaparHTML(classeExtra)}`
        : "foto";

      const slide = document.createElement("article");
      slide.className = "slide";
      slide.setAttribute("aria-label", produto.n);
      slide.innerHTML = `
        <div class="${classeFoto}">
          <img
            src="${foto}"
            alt="Frasco e caixa do perfume ${nome}, ${marca}"
            loading="lazy"
          >
        </div>
        <div>
          <p class="mrc">${marca}</p>
          <h3
            class="nome"
            style="font-family:${fonte};${estilo}"
          >${nome}</h3>
          <p class="sub">${subtitulo}</p>
          <p>${descricao}</p>
          <div class="cta-linha">
            <button
              type="button"
              class="btn js-add"
              data-produto="${idProduto}"
            >Adicionar ao carrinho</button>
            <button
              type="button"
              class="btn vazado"
              data-detalhes="${idProduto}"
            >Ver detalhes</button>
          </div>
        </div>
      `;
      trilho.appendChild(slide);

      const ponto = document.createElement("button");
      ponto.type = "button";
      ponto.setAttribute("aria-label", `Ir para ${produto.n}`);
      ponto.addEventListener("click", () => {
        trilho.scrollTo({
          left: indice * trilho.clientWidth,
          behavior: "smooth"
        });
      });
      pontos.appendChild(ponto);
    });

    function atualizarPontoAtual() {
      const indice = Math.round(
        trilho.scrollLeft / (trilho.clientWidth || 1)
      );

      [...pontos.children].forEach((ponto, index) => {
        ponto.setAttribute("aria-current", String(index === indice));
      });
    }

    trilho.addEventListener("scroll", atualizarPontoAtual, { passive: true });

    setas[0]?.addEventListener("click", () => {
      trilho.scrollBy({ left: -trilho.clientWidth, behavior: "smooth" });
    });

    setas[1]?.addEventListener("click", () => {
      trilho.scrollBy({ left: trilho.clientWidth, behavior: "smooth" });
    });

    trilho.addEventListener("keydown", evento => {
      if (evento.key === "ArrowRight") {
        evento.preventDefault();
        trilho.scrollBy({ left: trilho.clientWidth, behavior: "smooth" });
      }

      if (evento.key === "ArrowLeft") {
        evento.preventDefault();
        trilho.scrollBy({ left: -trilho.clientWidth, behavior: "smooth" });
      }
    });

    atualizarPontoAtual();
  }

  /* =======================================================
     9. CHECKOUT E PIX
  ======================================================= */

  function obterAtendenteSelecionado() {
    const selecionado = document.querySelector('input[name="at"]:checked');
    return (
      ATENDENTES.find(atendente => atendente.id === selecionado?.value) ||
      ATENDENTES[0]
    );
  }

  function gerarLinhasPedido() {
    return idsCarrinho().map(id => {
      const produto = PRODUTOS_POR_ID[id];
      return (
        `• ${carrinho[id]}x ${produto.m} ${produto.n} – ` +
        moeda(produto.preco * carrinho[id])
      );
    });
  }

  function obterDadosCheckout() {
    const inputNome = document.getElementById("cnome");
    const inputCep = document.getElementById("ccep");
    const nome = (inputNome?.value || "").trim();
    const cep = (inputCep?.value || "").trim();

    if (!nome) {
      mostrarToast("Informe seu nome para continuar");
      inputNome?.focus();
      return null;
    }

    const atendente = obterAtendenteSelecionado();
    dadosCliente.nome = nome;
    dadosCliente.cep = cep;
    dadosCliente.atendente = atendente.id;

    return { nome, cep, atendente };
  }

  function salvarResumoPedido({ nome, atendente }) {
    const pedido = {
      linhas: gerarLinhasPedido(),
      total: valorTotal(),
      nome,
      atendente: atendente.id
    };

    try {
      localStorage.setItem(CONFIG.storageOrder, JSON.stringify(pedido));
    } catch {
      // O pagamento continua normalmente sem salvar localmente.
    }

    return pedido;
  }

  async function lerRespostaJson(resposta) {
    const texto = await resposta.text();
    if (!texto) return {};

    try {
      return JSON.parse(texto);
    } catch {
      return { detalhe: texto };
    }
  }

  async function gerarPagamentoPix() {
    const ids = idsCarrinho();

    if (!ids.length) {
      mostrarToast("Seu carrinho está vazio");
      return;
    }

    const cliente = obterDadosCheckout();
    if (!cliente) return;

    salvarResumoPedido(cliente);

    elementos.carrinho.innerHTML = `
      <h3>Gerando seu Pix…</h3>
      <p class="mut">Aguarde enquanto o Mercado Pago prepara o QR Code.</p>
    `;

    try {
      const resposta = await fetch(CONFIG.pixEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          itens: ids.map(id => ({ k: id, q: carrinho[id] })),
          email: "test_payer@example.com"
        })
      });

      const dados = await lerRespostaJson(resposta);

      if (!resposta.ok) {
        const detalhe =
          typeof dados?.detalhe === "string"
            ? dados.detalhe
            : JSON.stringify(dados?.detalhe || dados);

        throw new Error(
          dados?.erro
            ? `${dados.erro} ${detalhe}`.trim()
            : `Erro ao gerar Pix (${resposta.status})`
        );
      }

      if (!dados?.qrCode && !dados?.ticketUrl) {
        throw new Error(
          "O Mercado Pago criou o pedido, mas não retornou o QR Code."
        );
      }

      exibirPagamentoPix(dados);
    } catch (erro) {
      console.error("ERRO AO GERAR PIX:", erro);
      pedidoFinalizado = null;
      renderizarCarrinho();
      mostrarToast("Não foi possível gerar o Pix.");

      window.setTimeout(() => {
        alert(
          erro instanceof Error
            ? erro.message
            : "Erro desconhecido ao gerar Pix."
        );
      }, 100);
    }
  }

  function exibirPagamentoPix(dados) {
    const valor = moeda(dados.total ?? valorTotal());
    const codigoPix = String(dados.qrCode || "");
    const qrCodeBase64 = String(dados.qrCodeBase64 || "");
    const ticketUrl = String(dados.ticketUrl || "");

    const imagemQrCode = qrCodeBase64
      ? `
        <img
          src="data:image/png;base64,${escaparHTML(qrCodeBase64)}"
          alt="QR Code para pagamento Pix"
          style="display:block;width:min(260px,100%);margin:18px auto;padding:10px;background:#fff;border-radius:8px;"
        >
      `
      : "";

    const linkPagamento = ticketUrl
      ? `
        <a
          class="btn"
          href="${escaparHTML(ticketUrl)}"
          target="_blank"
          rel="noopener"
          style="display:block;width:100%;margin-top:12px;text-align:center;"
        >Abrir pagamento Pix</a>
      `
      : "";

    const campoCopiaECola = codigoPix
      ? `
        <label class="t" for="codigo-pix">Pix Copia e Cola</label>
        <textarea
          id="codigo-pix"
          readonly
          rows="5"
          style="width:100%;resize:none;word-break:break-all;"
        >${escaparHTML(codigoPix)}</textarea>
        <button
          type="button"
          class="btn"
          id="copiar-pix"
          style="width:100%;margin-top:10px"
        >Copiar código Pix</button>
      `
      : "";

    pedidoFinalizado = `
      <h3>Pix gerado</h3>
      <p class="mut">Valor do pagamento:</p>
      <p style="color:var(--ouro,#f2c230);font-size:1.8rem;font-weight:700;margin:8px 0 16px;">
        ${valor}
      </p>
      ${imagemQrCode}
      ${campoCopiaECola}
      ${linkPagamento}
      <p class="aviso">Status: ${escaparHTML(dados.status || "aguardando pagamento")}</p>
      <p class="mut">Referência: ${escaparHTML(dados.referencia || "não informada")}</p>
      <button
        type="button"
        class="btn vazado"
        id="voltar-carrinho"
        style="width:100%;margin-top:12px"
      >Voltar ao carrinho</button>
    `;

    renderizarCarrinho();
  }

  async function finalizarPedido() {
    const ids = idsCarrinho();

    if (!ids.length) {
      mostrarToast("Seu carrinho está vazio");
      return;
    }

    const cliente = obterDadosCheckout();
    if (!cliente) return;

    salvarResumoPedido(cliente);

    elementos.carrinho.innerHTML = `
      <h3>Gerando seu pagamento…</h3>
      <p class="mut">
        Você será levado ao Mercado Pago para pagar com cartão.
      </p>
    `;

    try {
      const resposta = await fetch(CONFIG.checkoutEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          itens: ids.map(id => ({ k: id, q: carrinho[id] })),
          nome: cliente.nome,
          cep: cliente.cep,
          at: cliente.atendente.id
        })
      });

      const respostaCheckout = await lerRespostaJson(resposta);

      if (!resposta.ok) {
        throw new Error(`Checkout indisponível (${resposta.status})`);
      }

      if (!respostaCheckout?.url) {
        throw new Error("Checkout sem URL de pagamento");
      }

      window.location.assign(respostaCheckout.url);
    } catch (erro) {
      console.error("ERRO CHECKOUT MERCADO PAGO:", erro);
      pedidoFinalizado = null;
      renderizarCarrinho();
      mostrarToast("Erro ao iniciar pagamento. Tente novamente.");
    }
  }

  /* =======================================================
     10. WHATSAPP
  ======================================================= */

  function finalizarPeloWhatsApp() {
    if (!idsCarrinho().length) {
      mostrarToast("Seu carrinho está vazio");
      return;
    }

    const cliente = obterDadosCheckout();
    if (!cliente) return;

    salvarResumoPedido(cliente);

    const linhas = gerarLinhasPedido();
    const mensagem = [
      `Olá, ${cliente.atendente.nome}! Quero fazer este pedido na EBG_IMPORTS:`,
      "",
      ...linhas,
      "",
      `Total: ${moeda(valorTotal())}`,
      `Nome: ${cliente.nome}`,
      cliente.cep ? `CEP/cidade: ${cliente.cep}` : "",
      "",
      "Pode me enviar o link de pagamento do Mercado Pago?"
    ]
      .filter((linha, indice, lista) =>
        linha !== "" || lista[indice - 1] !== ""
      )
      .join("\n")
      .trim();

    const url =
      `https://wa.me/${cliente.atendente.num}` +
      `?text=${encodeURIComponent(mensagem)}`;
    const novaJanela = window.open(url, "_blank", "noopener");
    const nomeAtendente = escaparHTML(cliente.atendente.nome);

    pedidoFinalizado = `
      <h3>Pedido pronto</h3>
      <p>
        ${novaJanela ? "Abrimos" : "Use o link abaixo para abrir"} o WhatsApp do
        ${nomeAtendente} com o resumo do pedido.
        <a
          href="${escaparHTML(url)}"
          target="_blank"
          rel="noopener"
          style="color:var(--ouro)"
        >Abrir WhatsApp</a>.
      </p>
      <ol class="como">
        <li>Envie a mensagem para ${nomeAtendente}.</li>
        <li>Receba o link do Mercado Pago e escolha Pix ou cartão.</li>
        <li>Pague e envie o comprovante. Depois enviamos o código de rastreio.</li>
      </ol>
      ${CONFIG.paymentLink ? `
        <a
          class="btn"
          href="${escaparHTML(CONFIG.paymentLink)}"
          target="_blank"
          rel="noopener"
          style="width:100%"
        >Ir para o pagamento</a>
      ` : ""}
      <button
        type="button"
        class="btn vazado"
        id="novo-pedido"
        style="width:100%;margin-top:12px"
      >Fazer novo pedido</button>
    `;

    renderizarCarrinho();
  }

  function configurarAtendentes() {
    if (!elementos.atendentes) return;

    elementos.atendentes.innerHTML = ATENDENTES
      .map(atendente => {
        const url =
          `https://wa.me/${atendente.num}` +
          `?text=${encodeURIComponent(atendente.mensagem)}`;

        return `
          <a
            class="btn"
            href="${escaparHTML(url)}"
            target="_blank"
            rel="noopener"
          >Falar com o ${escaparHTML(atendente.nome)}</a>
        `;
      })
      .join("");
  }

  function abrirModalAtendente(acionador = null) {
    if (!elementos.modalAtendente) return;

    elementoFocoAnterior = acionador || document.activeElement;
    elementos.modalAtendente.hidden = false;
    bloquearRolagem();
    elementos.modalAtendente.querySelector(".btn")?.focus();
  }

  function fecharModalAtendente({ restaurarFoco = true } = {}) {
    if (!elementos.modalAtendente || elementos.modalAtendente.hidden) return;

    elementos.modalAtendente.hidden = true;
    restaurarRolagem();

    if (restaurarFoco && elementoFocoAnterior?.focus) {
      elementoFocoAnterior.focus();
    }
  }

  /* =======================================================
     11. NAVEGAÇÃO POR ABAS
  ======================================================= */

  function atualizarPagina() {
    const abas = [...document.querySelectorAll(".aba")];
    const links = document.querySelectorAll("nav a");
    let pagina = (location.hash || "#inicio").slice(1);

    if (!abas.some(aba => aba.id === pagina)) {
      pagina = "inicio";
    }

    abas.forEach(aba => {
      aba.hidden = aba.id !== pagina;
    });

    links.forEach(link => {
      if (link.getAttribute("href") === `#${pagina}`) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });

    window.scrollTo(0, 0);
    atualizarCarrinhoFlutuante();
  }

  /* =======================================================
     12. RETORNO DO MERCADO PAGO
  ======================================================= */

  function tratarRetornoPagamento() {
    const status = new URLSearchParams(location.search).get("pagamento");
    if (!status) return;

    let pedido = null;

    try {
      pedido = JSON.parse(
        localStorage.getItem(CONFIG.storageOrder) || "null"
      );
    } catch {
      pedido = null;
    }

    const atendente =
      ATENDENTES.find(item => item.id === pedido?.atendente) || ATENDENTES[0];

    history.replaceState(null, "", `${location.pathname}#compras`);

    if (status !== "sucesso" && status !== "pendente") {
      mostrarToast("Pagamento não concluído. Seu carrinho continua salvo.");
      return;
    }

    const aprovado = status === "sucesso";
    const mensagem = [
      `Olá, ${atendente.nome}!`,
      aprovado
        ? "Acabei de pagar meu pedido pelo Mercado Pago:"
        : "Iniciei o pagamento do meu pedido pelo Mercado Pago:",
      pedido?.linhas?.join("\n") || "",
      pedido ? `Total: ${moeda(pedido.total)}` : "",
      pedido?.nome ? `Nome: ${pedido.nome}` : "",
      "",
      "Podemos combinar a entrega?"
    ]
      .filter(Boolean)
      .join("\n");

    carrinho = {};
    salvarCarrinho();

    pedidoFinalizado = `
      <h3>${aprovado ? "Pagamento recebido!" : "Pagamento em análise"}</h3>
      <p>
        ${aprovado
          ? "Obrigado pela compra!"
          : "Assim que o Mercado Pago confirmar, seu pedido segue."}
        Avise o ${escaparHTML(atendente.nome)} no WhatsApp para combinarmos a entrega.
      </p>
      <a
        class="btn"
        href="https://wa.me/${atendente.num}?text=${encodeURIComponent(mensagem)}"
        target="_blank"
        rel="noopener"
        style="width:100%"
      >Avisar o ${escaparHTML(atendente.nome)}</a>
      <button
        type="button"
        class="btn vazado"
        id="novo-pedido"
        style="width:100%;margin-top:12px"
      >Fazer novo pedido</button>
    `;
  }

  /* =======================================================
     13. PREÇOS DO SERVIDOR
  ======================================================= */

  async function carregarPrecosServidor() {
    try {
      const resposta = await fetch(CONFIG.checkoutEndpoint, {
        headers: { Accept: "application/json" }
      });

      if (!resposta.ok) return;

      const dados = await lerRespostaJson(resposta);
      if (!dados?.precos || typeof dados.precos !== "object") return;

      TODOS.forEach(produto => {
        const preco = Number(
          dados.precos[produto.id] ?? dados.precos[produto.n]
        );

        if (Number.isFinite(preco) && preco >= 0) {
          produto.preco = preco;
        }
      });

      renderizarProdutos();
      atualizarInterface();

      if (produtoAbertoId) {
        const produto = produtoPorId(produtoAbertoId);
        if (produto && elementos.produtoModalPreco) {
          elementos.produtoModalPreco.textContent = moeda(produto.preco);
        }
      }
    } catch {
      // Mantém os preços fornecidos pelo produtos.js.
    }
  }

  /* =======================================================
     14. EVENTOS
  ======================================================= */

  async function copiarCodigoPix() {
    const campoCodigo = document.getElementById("codigo-pix");
    const codigo = campoCodigo?.value || "";

    if (!codigo) {
      mostrarToast("Código Pix indisponível");
      return;
    }

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(codigo);
      } else {
        campoCodigo.focus();
        campoCodigo.select();
        document.execCommand("copy");
      }
      mostrarToast("Código Pix copiado");
    } catch {
      campoCodigo?.focus();
      campoCodigo?.select();
      document.execCommand("copy");
      mostrarToast("Código Pix copiado");
    }
  }

  function tratarClique(evento) {
    const alvo = evento.target instanceof Element ? evento.target : null;
    if (!alvo) return;

    if (alvo.closest("#pagar-pix")) {
      evento.preventDefault();
      gerarPagamentoPix();
      return;
    }

    const fecharProdutoBotao = alvo.closest("#produto-modal-fechar");
    if (
      fecharProdutoBotao ||
      evento.target === elementos.produtoModal
    ) {
      fecharProduto();
      return;
    }

    if (alvo.closest("#produto-modal-carrinho")) {
      fecharProduto({ restaurarFoco: false });
      return;
    }

    const adicionar = alvo.closest(".js-add");
    if (adicionar) {
      const id = adicionar.dataset.produto || adicionar.dataset.k;
      adicionarAoCarrinho(id);

      if (adicionar.id === "produto-modal-add") {
        adicionar.textContent = "✓ Adicionado";
        window.setTimeout(() => {
          if (adicionar.isConnected) {
            adicionar.textContent = "Adicionar ao carrinho";
          }
        }, 1200);
      }
      return;
    }

    const detalhes = alvo.closest("[data-detalhes]");
    if (detalhes) {
      abrirProduto(detalhes.dataset.detalhes, detalhes);
      return;
    }

    const quantidade = alvo.closest("[data-quantidade]");
    if (quantidade) {
      alterarQuantidade(
        quantidade.dataset.produto,
        Number(quantidade.dataset.quantidade)
      );
      return;
    }

    const filtro = alvo.closest("[data-f]");
    if (filtro) {
      filtroAtual =
        filtro.dataset.f === "i"
          ? "importado"
          : filtro.dataset.f === "a"
            ? "arabe"
            : "todos";

      document.querySelectorAll("[data-f]").forEach(botao => {
        botao.setAttribute("aria-pressed", String(botao === filtro));
      });

      renderizarProdutos();
      return;
    }

    const whatsapp = alvo.closest(".js-wa");
    if (whatsapp) {
      evento.preventDefault();
      abrirModalAtendente(whatsapp);
      return;
    }

    if (
      evento.target === elementos.modalAtendente ||
      alvo.closest("#fx")
    ) {
      fecharModalAtendente();
      return;
    }

    if (alvo.closest("#copiar-pix")) {
      copiarCodigoPix();
      return;
    }

    if (alvo.closest("#voltar-carrinho")) {
      pedidoFinalizado = null;
      renderizarCarrinho();
      return;
    }

    if (alvo.closest("#finalizar-pedido")) {
      finalizarPedido();
      return;
    }

    if (alvo.closest("#finalizar-whatsapp")) {
      finalizarPeloWhatsApp();
      return;
    }

    if (alvo.closest("#novo-pedido")) {
      limparCarrinho();
    }
  }

  function tratarTecla(evento) {
    if (evento.key !== "Escape") return;

    if (elementos.produtoModal && !elementos.produtoModal.hidden) {
      fecharProduto();
      return;
    }

    if (elementos.modalAtendente && !elementos.modalAtendente.hidden) {
      fecharModalAtendente();
    }
  }

  /* =======================================================
     15. INICIALIZAÇÃO
  ======================================================= */

  function mapearElementos() {
    elementos.produtos = document.getElementById("prods");
    elementos.carrinho = document.getElementById("carrinho");
    elementos.carrinhoFlutuante = document.getElementById("fab");
    elementos.contadorCarrinho = document.getElementById("nb");
    elementos.toast = document.getElementById("toast");
    elementos.modalAtendente = document.getElementById("atend");
    elementos.atendentes = document.getElementById("atops");
  }

  function configurarLinksInstagram() {
    document.querySelectorAll(".js-ig").forEach(link => {
      link.href = CONFIG.instagramUrl;
      link.target = "_blank";
      link.rel = "noopener";
    });
  }

  function iniciar() {
    if (interfaceIniciada) return;
    interfaceIniciada = true;

    mapearElementos();
    criarModalProduto();
    configurarLinksInstagram();
    configurarAtendentes();

    criarCarrossel("car-importados", IMPORTADOS);
    criarCarrossel("car-arabes", ARABES, "ar");

    document.addEventListener("click", tratarClique);
    document.addEventListener("keydown", tratarTecla);
    window.addEventListener("hashchange", atualizarPagina);

    tratarRetornoPagamento();
    renderizarProdutos();
    atualizarInterface();
    atualizarPagina();
    carregarPrecosServidor();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciar, { once: true });
  } else {
    iniciar();
  }
})();
