"use strict";

/* =========================================================
   EBG_IMPORTS — MELHORIAS DE EXPERIÊNCIA
   - Carrinho em drawer no celular
   - Dock fixo com quantidade e total
   - Revelação ao rolar e microinterações
   - Acessibilidade: foco, Escape e redução de movimento
========================================================= */

(() => {
  const MOBILE_BREAKPOINT = 900;
  const CART_STORAGE_KEY = "ebg_cart";
  const REDUCED_MOTION = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );

  const root = document.documentElement;
  const body = document.body;
  const cart = document.getElementById("carrinho");
  const dock = document.getElementById("mobile-cart-dock");
  const trigger = document.getElementById("mobile-cart-trigger");
  const checkoutShortcut = document.getElementById("mobile-cart-checkout");
  const countLabel = document.getElementById("mobile-cart-count");
  const totalLabel = document.getElementById("mobile-cart-total");
  const drawer = document.getElementById("mobile-cart-drawer");
  const drawerContent = document.getElementById("mobile-cart-content");
  const closeButton = document.getElementById("mobile-cart-close");
  const overlay = document.getElementById("mobile-cart-overlay");
  const originalFab = document.getElementById("fab");

  if (
    !cart ||
    !dock ||
    !trigger ||
    !drawer ||
    !drawerContent ||
    !closeButton ||
    !overlay
  ) {
    return;
  }

  const placeholder = document.createElement("div");
  placeholder.id = "carrinho-placeholder";
  placeholder.setAttribute("aria-hidden", "true");
  cart.insertAdjacentElement("afterend", placeholder);

  let drawerOpen = false;
  let lastFocusedElement = null;
  let previousQuantity = 0;
  let revealObserver = null;
  let resizeTimer = null;

  root.classList.add("enhancements-ready");

  function isMobile() {
    return window.innerWidth <= MOBILE_BREAKPOINT;
  }

  function parseStoredCart() {
    try {
      const stored = JSON.parse(
        window.localStorage.getItem(CART_STORAGE_KEY) || "{}"
      );

      if (!stored || typeof stored !== "object" || Array.isArray(stored)) {
        return 0;
      }

      return Object.values(stored).reduce((sum, value) => {
        const quantity = Number(value);
        return sum + (
          Number.isFinite(quantity) && quantity > 0
            ? Math.floor(quantity)
            : 0
        );
      }, 0);
    } catch {
      return 0;
    }
  }

  function parseQuantityFromPage() {
    const navCount = document.getElementById("nb")?.textContent || "";
    const match = navCount.match(/\d+/);

    if (match) {
      return Number(match[0]);
    }

    return parseStoredCart();
  }

  function findCartTotal() {
    const sources = [
      originalFab?.textContent || "",
      cart.textContent || ""
    ];

    for (const source of sources) {
      const matches = source.match(/R\$\s*[\d.]+,\d{2}/g);
      if (matches?.length) {
        return matches.at(-1).replace(/\s+/g, " ");
      }
    }

    return "Seu pedido";
  }

  function cartSectionIsActive() {
   const section = document.getElementById("carrinho-pagina");
   return Boolean(section && !section.hidden);
  }

  function pulseDock() {
    dock.classList.remove("cart-added-pulse");
    void dock.offsetWidth;
    dock.classList.add("cart-added-pulse");
  }

  function updateDock() {
    const quantity = parseQuantityFromPage();
    const total = findCartTotal();

    countLabel.textContent = String(quantity);
    totalLabel.textContent = quantity > 0 ? total : "Carrinho vazio";

    const shouldShow = isMobile() && (
      quantity > 0 ||
      cartSectionIsActive() ||
      location.hash === "#carrinho-pagina"
    );

    dock.hidden = !shouldShow;
    checkoutShortcut.disabled = quantity === 0;
    checkoutShortcut.setAttribute(
      "aria-label",
      quantity > 0
        ? `Finalizar pedido com ${quantity} ${quantity === 1 ? "item" : "itens"}`
        : "Adicione um produto para finalizar"
    );

    if (quantity > previousQuantity && previousQuantity >= 0) {
      pulseDock();
    }

    previousQuantity = quantity;
  }

  function moveCartToCorrectPlace() {
    if (isMobile()) {
      if (cart.parentElement !== drawerContent) {
        drawerContent.appendChild(cart);
      }
      return;
    }

    if (cart.parentElement === drawerContent) {
      placeholder.parentElement?.insertBefore(cart, placeholder);
    }

    if (drawerOpen) {
      closeDrawer(false);
    }
  }

  function getFocusableElements() {
    return [...drawer.querySelectorAll(
      'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )].filter((element) => !element.hidden && element.offsetParent !== null);
  }

  function openDrawer(focusCheckout = false) {
    if (!isMobile()) {
      location.hash = "#compras";
      cart.scrollIntoView({
        behavior: REDUCED_MOTION.matches ? "auto" : "smooth",
        block: "start"
      });
      return;
    }

    moveCartToCorrectPlace();
    lastFocusedElement = document.activeElement;
    drawerOpen = true;

    body.classList.add("drawer-open");
    drawer.classList.add("is-open");
    overlay.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
    overlay.setAttribute("aria-hidden", "false");
    trigger.setAttribute("aria-expanded", "true");

    window.setTimeout(() => {
      const checkout = document.getElementById("finalizar-pedido");
      const target = focusCheckout && checkout ? checkout : closeButton;

      target.focus({ preventScroll: true });

      if (focusCheckout && checkout) {
        checkout.scrollIntoView({
          behavior: REDUCED_MOTION.matches ? "auto" : "smooth",
          block: "center"
        });
      }
    }, REDUCED_MOTION.matches ? 0 : 260);
  }

  function closeDrawer(restoreFocus = true) {
    drawerOpen = false;

    body.classList.remove("drawer-open");
    drawer.classList.remove("is-open");
    overlay.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    overlay.setAttribute("aria-hidden", "true");
    trigger.setAttribute("aria-expanded", "false");

    if (restoreFocus && lastFocusedElement instanceof HTMLElement) {
      lastFocusedElement.focus({ preventScroll: true });
    }
  }

  function trapDrawerFocus(event) {
    if (!drawerOpen || event.key !== "Tab") {
      return;
    }

    const focusable = getFocusableElements();
    if (!focusable.length) {
      event.preventDefault();
      closeButton.focus();
      return;
    }

    const first = focusable[0];
    const last = focusable.at(-1);

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function addRipple(event) {
    const target = event.target.closest(".btn, .filtros button");

    if (!target || REDUCED_MOTION.matches) {
      return;
    }

    const rect = target.getBoundingClientRect();
    const ripple = document.createElement("span");
    ripple.className = "ebg-ripple";
    ripple.style.left = `${event.clientX - rect.left}px`;
    ripple.style.top = `${event.clientY - rect.top}px`;
    target.appendChild(ripple);
    ripple.addEventListener("animationend", () => ripple.remove(), { once: true });
  }

  function revealSelector() {
    return [
      ".cartao",
      ".prods > *",
      ".car > *",
      ".passo",
      ".dep",
      "details",
      ".caixa",
      ".garantia",
      ".duas > *"
    ].join(",");
  }

  function prepareRevealAnimations(scope = document) {
    const items = scope.matches?.(revealSelector())
      ? [scope]
      : [...scope.querySelectorAll?.(revealSelector()) || []];

    items.forEach((item, index) => {
      if (item.dataset.revealReady === "true") {
        return;
      }

      item.dataset.revealReady = "true";
      item.classList.add("reveal-on-scroll");
      item.style.setProperty("--reveal-delay", `${Math.min(index % 6, 5) * 55}ms`);

      if (REDUCED_MOTION.matches || !revealObserver) {
        item.classList.add("is-visible");
      } else {
        revealObserver.observe(item);
      }
    });
  }

  function setupRevealObserver() {
    if (REDUCED_MOTION.matches || !("IntersectionObserver" in window)) {
      prepareRevealAnimations();
      return;
    }

    revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }

        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, {
      threshold: 0.12,
      rootMargin: "0px 0px -7% 0px"
    });

    prepareRevealAnimations();
  }

  function setupTiltEffects() {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      return;
    }

    document.addEventListener("pointermove", (event) => {
      const card = event.target.closest(".cartao, .prods > *, .car > *, .dep");
      if (!card) return;

      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - .5;
      const y = (event.clientY - rect.top) / rect.height - .5;

      card.style.setProperty("--tilt-x", `${(-y * 4).toFixed(2)}deg`);
      card.style.setProperty("--tilt-y", `${(x * 5).toFixed(2)}deg`);
    }, { passive: true });

    document.addEventListener("pointerout", (event) => {
      const card = event.target.closest(".cartao, .prods > *, .car > *, .dep");
      if (!card || card.contains(event.relatedTarget)) return;

      card.style.removeProperty("--tilt-x");
      card.style.removeProperty("--tilt-y");
    }, { passive: true });
  }

  function updateHeader() {
    document.querySelector("header")?.classList.toggle(
      "is-scrolled",
      window.scrollY > 18
    );
  }

  trigger.addEventListener("click", () => openDrawer(false));
  checkoutShortcut.addEventListener("click", () => openDrawer(true));
  closeButton.addEventListener("click", () => closeDrawer());
  overlay.addEventListener("click", () => closeDrawer());

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && drawerOpen) {
      closeDrawer();
      return;
    }

    trapDrawerFocus(event);
  });

  document.addEventListener("pointerdown", addRipple, { passive: true });

  window.addEventListener("scroll", updateHeader, { passive: true });
  window.addEventListener("hashchange", () => {
    window.setTimeout(updateDock, 0);
  });

  window.addEventListener("storage", (event) => {
    if (event.key === CART_STORAGE_KEY) {
      updateDock();
    }
  });

  window.addEventListener("resize", () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      moveCartToCorrectPlace();
      updateDock();
    }, 100);
  }, { passive: true });

  const cartObserver = new MutationObserver(() => {
    updateDock();
    prepareRevealAnimations(cart);
  });

  cartObserver.observe(cart, {
    childList: true,
    subtree: true,
    characterData: true
  });

  const dynamicContentObserver = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      mutation.addedNodes.forEach((node) => {
        if (node instanceof HTMLElement) {
          prepareRevealAnimations(node);
        }
      });
    });

    updateDock();
  });

  [
    document.getElementById("prods"),
    document.getElementById("car-importados"),
    document.getElementById("car-arabes")
  ].filter(Boolean).forEach((container) => {
    dynamicContentObserver.observe(container, {
      childList: true,
      subtree: true
    });
  });

  const sectionObserver = new MutationObserver(() => updateDock());
  document.querySelectorAll("section.aba").forEach((section) => {
    sectionObserver.observe(section, {
      attributes: true,
      attributeFilter: ["hidden"]
    });
  });

  setupRevealObserver();
  setupTiltEffects();
  moveCartToCorrectPlace();
  updateHeader();
  updateDock();

  /* O script principal pode popular o carrinho logo após esta execução. */
  window.setTimeout(updateDock, 120);
  window.setTimeout(updateDock, 600);
})();
