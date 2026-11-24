"use strict";

/* =========================================================
   EBG IMPORTS
   - Catálogo e carrosséis
   - Carrinho persistente
   - Modal de detalhes
   - Checkout e WhatsApp
   - Navegação por abas
========================================================= */

/* =========================================================
   1. CONFIGURAÇÕES
========================================================= */

const CONFIG = {
  instagramUrl:
    "https://www.instagram.com/ebg_imports?utm_source=ig_web_button_share_sheet&xtok=ZDNlZDc0MzIxNw==",

  checkoutEndpoint: "/.netlify/functions/checkout",
  pixEndpoint: "/.netlify/functions/pix",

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

/* =========================================================
   2. CATÁLOGO COMPLETO
   n = nome | m = marca | f = fonte | x = estilo extra
   s = frase | d = descrição | foto = caminho da imagem
========================================================= */

const IMPORTADOS = [
  {
    "n": "212 VIP Black",
    "m": "Carolina Herrera",
    "f": "'Bebas Neue',sans-serif",
    "x": "letter-spacing:.05em;font-size:clamp(2.6rem,8vw,3.8rem)",
    "s": "A noite é sua",
    "d": "Escuro, intenso e feito para a balada. Para quem chega com atitude e quer ser lembrado depois que sai.",
    "foto": "img/importado-01-carolina-herrera-212-vip-black.jpg"
  },
  {
    "n": "Good Girl",
    "m": "Carolina Herrera",
    "f": "'Pinyon Script',cursive",
    "x": "font-size:clamp(3rem,9vw,4.6rem)",
    "s": "Elegante com um toque ousado",
    "d": "O salto alto virou frasco. Feminino, sofisticado e sedutor, para quem equilibra classe e atrevimento.",
    "foto": "img/importado-02-carolina-herrera-good-girl.jpg"
  },
  {
    "n": "Toy Boy",
    "m": "Moschino",
    "f": "'Fredoka',sans-serif",
    "x": "font-weight:600",
    "s": "Divertido e irreverente",
    "d": "Um ursinho de frasco e muita personalidade. Jovem, brincalhão e cheio de estilo, chama atenção antes mesmo de ser borrifado.",
    "foto": "img/importado-03-moschino-toy-boy.jpg"
  },
  {
    "n": "Le Male Le Parfum",
    "m": "Jean Paul Gaultier",
    "f": "'Cinzel',serif",
    "x": "font-weight:700;font-size:clamp(1.8rem,5.5vw,2.7rem)",
    "s": "Sedutor e magnético",
    "d": "O torso marcante e o dourado no topo dizem tudo: um masculino de presença forte, para noites e ocasiões especiais.",
    "foto": "img/importado-04-jean-paul-gaultier-le-male-le-parfum.jpg"
  },
  {
    "n": "Million Gold For Her",
    "m": "Rabanne",
    "f": "'Marcellus',serif",
    "x": "font-size:clamp(1.8rem,5.5vw,2.7rem)",
    "s": "Luxo em cada detalhe",
    "d": "Um frasco que parece joia e um perfume para quem gosta de brilhar. Feminino, sofisticado e feito para ocasiões marcantes.",
    "foto": "img/importado-05-rabanne-million-gold-for-her.jpg"
  },
  {
    "n": "Scandal",
    "m": "Jean Paul Gaultier",
    "f": "'Abril Fatface',serif",
    "x": "",
    "s": "Provocante e glamouroso",
    "d": "As pernas no topo do frasco já avisam: é um perfume ousado e cheio de personalidade, para quem não passa despercebida.",
    "foto": "img/importado-06-jean-paul-gaultier-scandal.jpg"
  },
  {
    "n": "Scandal Pour Homme",
    "m": "Jean Paul Gaultier",
    "f": "'Rozha One',serif",
    "x": "font-size:clamp(1.8rem,5.5vw,2.7rem)",
    "s": "Realeza com atitude",
    "d": "A coroa dourada no frasco combina com um masculino confiante, para quem entra querendo ser notado.",
    "foto": "img/importado-07-jean-paul-gaultier-scandal-pour-homme.jpg"
  },
  {
    "n": "Paradoxe",
    "m": "Prada",
    "f": "'Bodoni Moda',serif",
    "x": "font-weight:700",
    "s": "Moderno e sofisticado",
    "d": "Design triangular e assinatura Prada. Um feminino elegante, atual e refinado, para o dia a dia chique.",
    "foto": "img/importado-08-prada-paradoxe.jpg"
  },
  {
    "n": "Fame",
    "m": "Rabanne",
    "f": "'Michroma',sans-serif",
    "x": "font-size:clamp(2rem,6vw,2.8rem)",
    "s": "Brilho de estrela",
    "d": "Dourado, preto e muito glamour. Um perfume feminino para quem gosta de ser o centro das atenções.",
    "foto": "img/importado-09-rabanne-fame.jpg"
  },
  {
    "n": "Phantom",
    "m": "Rabanne",
    "f": "'Orbitron',sans-serif",
    "x": "font-weight:700;font-size:clamp(1.8rem,5.5vw,2.7rem)",
    "s": "Futurista e marcante",
    "d": "O robô prateado é um dos frascos mais icônicos. Masculino, moderno e cheio de energia para quem vive à frente do tempo.",
    "foto": "img/importado-10-rabanne-phantom.jpg"
  },
  {
    "n": "212 VIP Men",
    "m": "Carolina Herrera",
    "f": "'Archivo Black',sans-serif",
    "x": "font-size:clamp(1.8rem,5.5vw,2.7rem)",
    "s": "Urbano e confiante",
    "d": "Estilo nova-iorquino e energia de festa. Um masculino jovem e descolado, para quem está sempre na lista.",
    "foto": "img/importado-11-carolina-herrera-212-vip-men.jpg"
  },
  {
    "n": "212 VIP Rosé",
    "m": "Carolina Herrera",
    "f": "'Josefin Sans',sans-serif",
    "x": "font-weight:300;letter-spacing:.12em;text-transform:uppercase;font-size:clamp(1.7rem,5vw,2.4rem)",
    "s": "Charme leve e feminino",
    "d": "Rosado, delicado e cheio de charme. Um feminino para quem gosta de uma pegada moderna e confiante.",
    "foto": "img/importado-12-carolina-herrera-212-vip-rose.jpg"
  }
];

const ARABES = [
  {
    "n": "Fakhar Lattafa Black",
    "m": "Lattafa",
    "f": "'Cinzel Decorative',serif",
    "x": "font-weight:700;font-size:clamp(1.8rem,5.5vw,2.7rem)",
    "s": "Orgulho e tradição",
    "d": "O prateado trabalhado na caixa e no frasco passa elegância e tradição. Um perfume de presença refinada, para quem gosta de ser visto com classe.",
    "foto": "img/arabe-01-lattafa-fakhar-lattafa-black.jpg"
  },
  {
    "n": "Asad (Tradicional)",
    "m": "Lattafa",
    "f": "'Forum',serif",
    "x": "font-size:clamp(1.9rem,5.5vw,2.7rem)",
    "s": "Força de leão",
    "d": "O leão dourado domina a embalagem. Um árabe de personalidade forte e marcante, para quem quer chegar mostrando confiança.",
    "foto": "img/arabe-02-lattafa-asad-tradicional.jpg"
  },
  {
    "n": "9 PM",
    "m": "Afnan",
    "f": "'Oswald',sans-serif",
    "x": "font-weight:600;letter-spacing:.06em;font-size:clamp(2.4rem,7vw,3.4rem)",
    "s": "Para a noite começar",
    "d": "Preto, prata e atitude de quem sai à noite. Um perfume masculino para encontros, festas e programas depois do pôr do sol.",
    "foto": "img/arabe-03-afnan-9-pm.jpg"
  },
  {
    "n": "Asad Elixir",
    "m": "Lattafa",
    "f": "'Cinzel Decorative',serif",
    "x": "font-weight:700;font-size:clamp(1.8rem,5.5vw,2.7rem)",
    "s": "Intenso e misterioso",
    "d": "A versão toda preta do leão. Mais sombria e envolvente, para quem prefere um perfume de presença profunda.",
    "foto": "img/arabe-04-lattafa-asad-elixir.jpg"
  },
  {
    "n": "Vulcan Feu",
    "m": "French Avenue",
    "f": "'Metamorphous',serif",
    "x": "font-size:clamp(2rem,6vw,3rem)",
    "s": "Ousado e hipnótico",
    "d": "A serpente dourada envolve o frasco turquesa e mostra que não é um perfume comum. Para quem gosta de se destacar.",
    "foto": "img/arabe-05-french-avenue-vulcan-feu.jpg"
  },
  {
    "n": "Liquid Brun",
    "m": "French Avenue",
    "f": "'DM Serif Display',serif",
    "x": "font-size:clamp(2.2rem,6.5vw,3.2rem)",
    "s": "Quente e sofisticado",
    "d": "Tons de bronze, dourado e cristal. Um perfume de visual luxuoso e clima acolhedor, para ocasiões especiais.",
    "foto": "img/arabe-06-french-avenue-liquid-brun.jpg"
  },
  {
    "n": "Club de Nuit Intense Man",
    "m": "Armaf",
    "f": "'Jost',sans-serif",
    "x": "font-weight:500;letter-spacing:.03em;font-size:clamp(1.7rem,5vw,2.5rem)",
    "s": "Noite, intensidade e estilo",
    "d": "Frasco preto com pingente e cristais. Um dos árabes mais conhecidos, para quem gosta de projeção e personalidade.",
    "foto": "img/arabe-07-armaf-club-de-nuit-intense-man.jpg"
  },
  {
    "n": "Club de Nuit Iconic",
    "m": "Armaf",
    "f": "'Tenor Sans',sans-serif",
    "x": "font-size:clamp(1.8rem,5.5vw,2.7rem)",
    "s": "Azul profundo, estilo marcante",
    "d": "Frasco azul com detalhes prateados e pingente. Um visual que chama atenção e combina com quem gosta de se destacar.",
    "foto": "img/arabe-08-armaf-club-de-nuit-iconic.jpg"
  },
  {
    "n": "Club de Nuit Urban Man Elixir",
    "m": "Armaf",
    "f": "'Saira Stencil One',sans-serif",
    "x": "font-size:clamp(1.5rem,4.5vw,2.2rem)",
    "s": "Urbano e intenso",
    "d": "Estética urbana, preto e camuflado na caixa. Para o homem moderno que gosta de um perfume com presença forte.",
    "foto": "img/arabe-09-armaf-club-de-nuit-urban-man-elixir.jpg"
  }
];

/* =========================================================
   3. PREÇOS LOCAIS DE RESERVA
   Os valores do servidor substituem estes quando disponíveis.
========================================================= */

const PRECOS = {
  "212 VIP Black": 349,
  "Good Girl": 349,
  "Toy Boy": 349,
  "Le Male Le Parfum": 349,
  "Million Gold For Her": 349,
  "Scandal": 349,
  "Scandal Pour Homme": 349,
  "Paradoxe": 349,
  "Fame": 349,
  "Phantom": 349,
  "212 VIP Men": 349,
  "212 VIP Rosé": 349,
  "Fakhar Lattafa Black": 229,
  "Asad (Tradicional)": 229,
  "9 PM": 229,
  "Asad Elixir": 229,
  "Vulcan Feu": 229,
  "Liquid Brun": 229,
  "Club de Nuit Intense Man": 229,
  "Club de Nuit Iconic": 229,
  "Club de Nuit Urban Man Elixir": 229
};

const PRECO_PADRAO = 0;

/* =========================================================
   4. PREPARAÇÃO DOS PRODUTOS
========================================================= */

const TODOS = [
  ...IMPORTADOS.map(produto => ({
    ...produto,
    categoria: "importado"
  })),
  ...ARABES.map(produto => ({
    ...produto,
    categoria: "arabe"
  }))
];

const PRODUTOS_POR_ID = Object.create(null);

TODOS.forEach(produto => {
  produto.id = `${produto.m}|${produto.n}`;
  produto.preco = PRECOS[produto.n] ?? PRECO_PADRAO;
  PRODUTOS_POR_ID[produto.id] = produto;
});

/* =========================================================
   5. ESTADO DA APLICAÇÃO
========================================================= */

let carrinho = carregarCarrinho();
let filtroAtual = "todos";
let pedidoFinalizado = null;
let toastTimer = null;
let produtoAbertoId = null;
let elementoFocoAnterior = null;
let overflowAnterior = "";
let interfaceIniciada = false;

const dadosCliente = {
  nome: "",
  cep: "",
  atendente:
    ATENDENTES[Math.floor(Math.random() * ATENDENTES.length)].id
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

/* =========================================================
   6. UTILITÁRIOS
========================================================= */

function moeda(valor) {
  const numero = Number(valor);

  return (Number.isFinite(numero) ? numero : 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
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
    const salvo = JSON.parse(localStorage.getItem(CONFIG.storageCart) || "{}");

    if (!salvo || typeof salvo !== "object" || Array.isArray(salvo)) {
      return {};
    }

    return Object.fromEntries(
      Object.entries(salvo)
        .map(([id, quantidade]) => [id, Math.floor(Number(quantidade))])
        .filter(([id, quantidade]) =>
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
  return Object.keys(carrinho).filter(id =>
    Boolean(PRODUTOS_POR_ID[id]) && carrinho[id] > 0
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
  return id ? PRODUTOS_POR_ID[id] : null;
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

/* =========================================================
   7. MODAL DE DETALHES
   Criado pelo JavaScript para funcionar com o HTML atual.
========================================================= */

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
  elementos.produtoModalMarca = document.getElementById("produto-modal-marca");
  elementos.produtoModalNome = document.getElementById("produto-modal-nome");
  elementos.produtoModalSub = document.getElementById("produto-modal-sub");
  elementos.produtoModalDesc = document.getElementById("produto-modal-desc");
  elementos.produtoModalPreco = document.getElementById("produto-modal-preco");
  elementos.produtoModalAdd = document.getElementById("produto-modal-add");
  elementos.produtoModalFechar = document.getElementById("produto-modal-fechar");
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

/* =========================================================
   8. PRODUTOS
========================================================= */

function produtosFiltrados() {
  if (filtroAtual === "todos") return TODOS;
  return TODOS.filter(produto => produto.categoria === filtroAtual);
}

function renderizarProdutos() {
  if (!elementos.produtos) return;

  elementos.produtos.innerHTML = produtosFiltrados()
    .map(produto => `
      <article class="prod">
        <img
          src="${produto.foto}"
          alt="Frasco e caixa do perfume ${produto.n}, ${produto.m}"
          loading="lazy"
        >
        <div>
          <small>${produto.m}</small>
          <b>${produto.n}</b>
          <span class="pr">${moeda(produto.preco)}</span>
          <button
            type="button"
            class="btn vazado"
            data-detalhes="${produto.id}"
          >Ver detalhes</button>
          <button
            type="button"
            class="btn js-add"
            data-produto="${produto.id}"
          >Adicionar</button>
        </div>
      </article>
    `)
    .join("");
}

/* =========================================================
   9. CARRINHO
========================================================= */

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

      return `
        <div class="item">
          <div>
            <b>${produto.n}</b><br>
            <small class="mut">${produto.m} · ${moeda(produto.preco)}</small>
          </div>
          <div class="qtd">
            <button
              type="button"
              data-quantidade="-1"
              data-produto="${id}"
              aria-label="Diminuir ${produto.n}"
            >−</button>
            <span>${carrinho[id]}</span>
            <button
              type="button"
              data-quantidade="1"
              data-produto="${id}"
              aria-label="Aumentar ${produto.n}"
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
          <input type="radio" name="at" value="${atendente.id}">
          ${atendente.nome}
        </label>
      `).join("")}
    </div>

    <div
  style="
    display:grid;
    gap:10px;
    margin-top:18px;
  "
>
  <button
    type="button"
    class="btn"
    id="pagar-pix"
    style="width:100%"
  >
    Pagar com Pix
  </button>

  <button
    type="button"
    class="btn vazado"
    id="finalizar-pedido"
    style="width:100%"
  >
    Pagar com cartão
  </button>
</div>

    <p class="aviso">
  Escolha Pix para gerar o pagamento diretamente ou cartão
  para continuar pelo checkout do Mercado Pago.
</p>
  `;

  restaurarDadosCliente();
}

function renderizarContador() {
  if (!elementos.contadorCarrinho) return;

  const quantidade = quantidadeTotal();
  elementos.contadorCarrinho.textContent = quantidade ? ` (${quantidade})` : "";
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

/* =========================================================
   10. CARROSSÉIS
========================================================= */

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

  lista.forEach((produtoOriginal, indice) => {
    const produto = PRODUTOS_POR_ID[`${produtoOriginal.m}|${produtoOriginal.n}`];
    if (!produto) return;

    const slide = document.createElement("article");
    slide.className = "slide";
    slide.setAttribute("aria-label", produto.n);
    slide.innerHTML = `
      <div class="foto${classeExtra ? ` ${classeExtra}` : ""}">
        <img
          src="${produto.foto}"
          alt="Frasco e caixa do perfume ${produto.n}, ${produto.m}"
          loading="lazy"
        >
      </div>
      <div>
        <p class="mrc">${produto.m}</p>
        <h3
          class="nome"
          style="font-family:${produto.f};${produto.x}"
        >${produto.n}</h3>
        <p class="sub">${produto.s}</p>
        <p>${produto.d}</p>
        <div class="cta-linha">
          <button
            type="button"
            class="btn js-add"
            data-produto="${produto.id}"
          >Adicionar ao carrinho</button>
          <button
            type="button"
            class="btn vazado"
            data-detalhes="${produto.id}"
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

/* =========================================================
   11. CHECKOUT
========================================================= */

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

async function gerarPagamentoPix() {
  const ids = idsCarrinho();

  if (!ids.length) {
    mostrarToast("Seu carrinho está vazio");
    return;
  }

  const inputNome = document.getElementById("cnome");
  const inputCep = document.getElementById("ccep");

  const nome = (inputNome?.value || "").trim();
  const cep = (inputCep?.value || "").trim();

  if (!nome) {
    mostrarToast("Informe seu nome para continuar");
    inputNome?.focus();
    return;
  }

  const atendente = obterAtendenteSelecionado();
  const linhas = gerarLinhasPedido();

  dadosCliente.nome = nome;
  dadosCliente.cep = cep;
  dadosCliente.atendente = atendente.id;

  const pedido = {
    linhas,
    total: valorTotal(),
    nome,
    atendente: atendente.id
  };

  try {
    localStorage.setItem(
      CONFIG.storageOrder,
      JSON.stringify(pedido)
    );
  } catch {
    // O pagamento continua normalmente sem salvar localmente.
  }

  elementos.carrinho.innerHTML = `
    <h3>Gerando seu Pix…</h3>

    <p class="mut">
      Aguarde enquanto o Mercado Pago prepara o QR Code.
    </p>
  `;

  try {
    const resposta = await fetch(CONFIG.pixEndpoint, {
      method: "POST",

      headers: {
        "Content-Type": "application/json"
      },

      /*
       * Durante o teste, não enviamos o nome para o pix.mjs.
       * Assim, o backend mantém first_name como "APRO",
       * conforme o cenário de teste do Mercado Pago.
       */
      body: JSON.stringify({
        itens: ids.map(id => ({
          k: id,
          q: carrinho[id]
        })),

        email: "test_payer@example.com"
      })
    });

    const dados = await resposta.json();

    console.log("Resposta completa do Pix:", dados);

    if (!resposta.ok) {
      const detalhe =
        typeof dados?.detalhe === "string"
          ? dados.detalhe
          : JSON.stringify(dados?.detalhe || dados);

      throw new Error(
        dados?.erro
          ? `${dados.erro} ${detalhe}`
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
  const valor = moeda(dados.total);
  const codigoPix = dados.qrCode || "";
  const qrCodeBase64 = dados.qrCodeBase64 || "";
  const ticketUrl = dados.ticketUrl || "";

  const imagemQrCode = qrCodeBase64
    ? `
      <img
        src="data:image/png;base64,${qrCodeBase64}"
        alt="QR Code para pagamento Pix"
        style="
          display:block;
          width:min(260px, 100%);
          margin:18px auto;
          padding:10px;
          background:#fff;
          border-radius:8px;
        "
      >
    `
    : "";

  const linkPagamento = ticketUrl
    ? `
      <a
        class="btn"
        href="${ticketUrl}"
        target="_blank"
        rel="noopener"
        style="
          display:block;
          width:100%;
          margin-top:12px;
          text-align:center;
        "
      >
        Abrir pagamento Pix
      </a>
    `
    : "";

  pedidoFinalizado = `
    <h3>Pix gerado</h3>

    <p class="mut">
      Valor do pagamento:
    </p>

    <p
      style="
        color:var(--ouro, #f2c230);
        font-size:1.8rem;
        font-weight:700;
        margin:8px 0 16px;
      "
    >
      ${valor}
    </p>

    ${imagemQrCode}

    ${
      codigoPix
        ? `
          <label class="t" for="codigo-pix">
            Pix Copia e Cola
          </label>

          <textarea
            id="codigo-pix"
            readonly
            rows="5"
            style="
              width:100%;
              resize:none;
              word-break:break-all;
            "
          >${codigoPix}</textarea>

          <button
            type="button"
            class="btn"
            id="copiar-pix"
            style="width:100%;margin-top:10px"
          >
            Copiar código Pix
          </button>
        `
        : ""
    }

    ${linkPagamento}

    <p class="aviso">
      Status: ${dados.status || "aguardando pagamento"}
    </p>

    <p class="mut">
      Referência: ${dados.referencia || "não informada"}
    </p>

    <button
      type="button"
      class="btn vazado"
      id="voltar-carrinho"
      style="width:100%;margin-top:12px"
    >
      Voltar ao carrinho
    </button>
  `;

  renderizarCarrinho();
}


async function finalizarPedido() {
  if (!idsCarrinho().length) {
    mostrarToast("Seu carrinho está vazio");
    return;
  }

  const inputNome = document.getElementById("cnome");
  const inputCep = document.getElementById("ccep");
  const nome = (inputNome?.value || "").trim();

  if (!nome) {
    mostrarToast("Informe seu nome para continuar");
    inputNome?.focus();
    return;
  }

  const cep = (inputCep?.value || "").trim();
  const atendente = obterAtendenteSelecionado();
  const linhas = gerarLinhasPedido();

  dadosCliente.nome = nome;
  dadosCliente.cep = cep;
  dadosCliente.atendente = atendente.id;

  const pedido = {
    linhas,
    total: valorTotal(),
    nome,
    atendente: atendente.id
  };

  try {
    localStorage.setItem(CONFIG.storageOrder, JSON.stringify(pedido));
  } catch {
    // O checkout ainda pode continuar sem salvar o resumo local.
  }

  elementos.carrinho.innerHTML = `
    <h3>Gerando seu pagamento…</h3>
    <p class="mut">
      Você será levado ao Mercado Pago para pagar com Pix ou cartão.
    </p>
  `;

  try {
    const resposta = await fetch(CONFIG.checkoutEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        itens: idsCarrinho().map(id => ({ k: id, q: carrinho[id] })),
        nome,
        cep,
        at: atendente.id
      })
    });

    if (!resposta.ok) {
      throw new Error(`Checkout indisponível (${resposta.status})`);
    }

    const respostaCheckout = await resposta.json();

    if (!respostaCheckout?.url) {
      throw new Error("Checkout sem URL de pagamento");
    }

    window.location.assign(respostaCheckout.url);
  } catch (erro) {

  console.error("ERRO CHECKOUT MERCADO PAGO:", erro);

  pedidoFinalizado = null;

  renderizarCarrinho();

  mostrarToast(
    "Erro ao iniciar pagamento. Veja o console."
  );

}
}

/* =========================================================
   12. WHATSAPP
========================================================= */

function finalizarPeloWhatsApp() {
  const inputNome = document.getElementById("cnome");
  const nome = (inputNome?.value || dadosCliente.nome || "").trim();

  if (!nome) {
    mostrarToast("Informe seu nome para continuar");
    inputNome?.focus();
    return;
  }

  const cep = (
    document.getElementById("ccep")?.value || dadosCliente.cep || ""
  ).trim();
  const atendente = obterAtendenteSelecionado();
  const linhas = gerarLinhasPedido();

  const mensagem = [
    `Olá, ${atendente.nome}! Quero fazer este pedido na EBG_IMPORTS:`,
    "",
    ...linhas,
    "",
    `Total: ${moeda(valorTotal())}`,
    `Nome: ${nome}`,
    cep ? `CEP/cidade: ${cep}` : "",
    "",
    "Pode me enviar o link de pagamento do Mercado Pago?"
  ].filter((linha, indice, lista) =>
    linha !== "" || lista[indice - 1] !== ""
  ).join("\n").trim();

  const url =
    `https://wa.me/${atendente.num}?text=${encodeURIComponent(mensagem)}`;
  const novaJanela = window.open(url, "_blank", "noopener");

  pedidoFinalizado = `
    <h3>Pedido pronto</h3>
    <p>
      ${novaJanela ? "Abrimos" : "Use o link abaixo para abrir"} o WhatsApp do
      ${atendente.nome} com o resumo do pedido.
      <a
        href="${url}"
        target="_blank"
        rel="noopener"
        style="color:var(--ouro)"
      >Abrir WhatsApp</a>.
    </p>
    <ol class="como">
      <li>Envie a mensagem para ${atendente.nome}.</li>
      <li>Receba o link do Mercado Pago e escolha Pix ou cartão.</li>
      <li>Pague e envie o comprovante. Depois enviamos o código de rastreio.</li>
    </ol>
    ${CONFIG.paymentLink ? `
      <a
        class="btn"
        href="${CONFIG.paymentLink}"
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
    .map(atendente => `
      <a
        class="btn"
        href="https://wa.me/${atendente.num}?text=${encodeURIComponent(atendente.mensagem)}"
        target="_blank"
        rel="noopener"
      >Falar com o ${atendente.nome}</a>
    `)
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

/* =========================================================
   13. NAVEGAÇÃO
========================================================= */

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

/* =========================================================
   14. RETORNO DO MERCADO PAGO
========================================================= */

function tratarRetornoPagamento() {
  const status = new URLSearchParams(location.search).get("pagamento");
  if (!status) return;

  let pedido = null;

  try {
    pedido = JSON.parse(localStorage.getItem(CONFIG.storageOrder) || "null");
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
  ].filter(Boolean).join("\n");

  carrinho = {};
  salvarCarrinho();

  pedidoFinalizado = `
    <h3>${aprovado ? "Pagamento recebido!" : "Pagamento em análise"}</h3>
    <p>
      ${aprovado
        ? "Obrigado pela compra!"
        : "Assim que o Mercado Pago confirmar, seu pedido segue."}
      Avise o ${atendente.nome} no WhatsApp para combinarmos a entrega.
    </p>
    <a
      class="btn"
      href="https://wa.me/${atendente.num}?text=${encodeURIComponent(mensagem)}"
      target="_blank"
      rel="noopener"
      style="width:100%"
    >Avisar o ${atendente.nome}</a>
    <button
      type="button"
      class="btn vazado"
      id="novo-pedido"
      style="width:100%;margin-top:12px"
    >Fazer novo pedido</button>
  `;
}

/* =========================================================
   15. PREÇOS DO SERVIDOR
========================================================= */

async function carregarPrecosServidor() {
  try {
    const resposta = await fetch(CONFIG.checkoutEndpoint, {
      headers: { Accept: "application/json" }
    });

    if (!resposta.ok) return;

    const dados = await resposta.json();
    if (!dados?.precos || typeof dados.precos !== "object") return;

    TODOS.forEach(produto => {
      const preco = Number(dados.precos[produto.id]);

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
    // Mantém os preços locais de reserva.
  }
}

/* =========================================================
   16. EVENTOS
========================================================= */

function tratarClique(evento) {
  const botaoPix = evento.target.closest("#pagar-pix");

  if (botaoPix) {
    evento.preventDefault();
    console.log("BOTÃO PIX ACIONADO");
    gerarPagamentoPix();
    return;
  }

  const fecharProdutoBotao =
    evento.target.closest("#produto-modal-fechar");

  if (
    fecharProdutoBotao ||
    evento.target === elementos.produtoModal
  ) {
    fecharProduto();
    return;
  }
}
  const fecharProdutoBotao =
    evento.target.closest("#produto-modal-fechar");

{
  const fecharProdutoBotao = evento.target.closest("#produto-modal-fechar");

  if (fecharProdutoBotao || evento.target === elementos.produtoModal) {
    fecharProduto();
    return;
  }

  if (evento.target.closest("#produto-modal-carrinho")) {
    fecharProduto({ restaurarFoco: false });
    return;
  }

  const adicionar = evento.target.closest(".js-add");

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

  const detalhes = evento.target.closest("[data-detalhes]");

  if (detalhes) {
    abrirProduto(detalhes.dataset.detalhes, detalhes);
    return;
  }

  const quantidade = evento.target.closest("[data-quantidade]");

  if (quantidade) {
    alterarQuantidade(
      quantidade.dataset.produto,
      Number(quantidade.dataset.quantidade)
    );
    return;
  }

  const filtro = evento.target.closest("[data-f]");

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

  const whatsapp = evento.target.closest(".js-wa");

  if (whatsapp) {
    evento.preventDefault();
    abrirModalAtendente(whatsapp);
    return;
  }


if (evento.target.closest("#copiar-pix")) {
  const campoCodigo = document.getElementById("codigo-pix");
  const codigo = campoCodigo?.value || "";

  if (!codigo) {
    mostrarToast("Código Pix indisponível");
    return;
  }

  navigator.clipboard
    .writeText(codigo)
    .then(() => {
      mostrarToast("Código Pix copiado");
    })
    .catch(() => {
      campoCodigo?.select();
      document.execCommand("copy");
      mostrarToast("Código Pix copiado");
    });

  return;
}

if (evento.target.closest("#voltar-carrinho")) {
  pedidoFinalizado = null;
  renderizarCarrinho();
  return;
}

  if (
    evento.target === elementos.modalAtendente ||
    evento.target.closest("#fx")
  ) {
    fecharModalAtendente();
    return;
  }

  if (evento.target.closest("#finalizar-pedido")) {
    finalizarPedido();
    return;
  }

  if (evento.target.closest("#novo-pedido")) {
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

/* =========================================================
   17. INICIALIZAÇÃO
========================================================= */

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
