(() => {
  "use strict";

  const header = document.querySelector(".site-header");
  const menu = document.querySelector(".menu-toggle");
  const navigation = document.getElementById("main-navigation");

  function closeMenu(restoreFocus = false) {
    header.classList.remove("menu-open");
    menu.setAttribute("aria-expanded", "false");
    menu.setAttribute("aria-label", "Abrir menu");
    if (restoreFocus) menu.focus();
  }

  menu.addEventListener("click", () => {
    const open = menu.getAttribute("aria-expanded") !== "true";
    header.classList.toggle("menu-open", open);
    menu.setAttribute("aria-expanded", String(open));
    menu.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
  });
  navigation.addEventListener("click", (event) => {
    if (event.target.closest("a")) closeMenu();
  });
  document.addEventListener("click", (event) => {
    if (!header.contains(event.target)) closeMenu();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && header.classList.contains("menu-open"))
      closeMenu(true);
  });
  const desktop = matchMedia("(min-width: 801px)");
  desktop.addEventListener("change", (event) => {
    if (event.matches) closeMenu();
  });

  const screens = {
    dashboard: {
      image: "/assets/plify-dashboard.webp",
      width: 2048,
      height: 1164,
      alt: "Tela real do dashboard da Plify com clientes, propostas, contratos e gráficos.",
      title: "Uma visão geral de tudo.",
      description:
        "Clientes, contratos, propostas e resultados em uma visão centralizada.",
    },
    propostas: {
      image: "/assets/screens/propostas.webp",
      width: 700,
      height: 398,
      alt: "Tela real de propostas comerciais da Plify.",
      title: "Sua próxima proposta, organizada.",
      description:
        "Encontre suas propostas e acompanhe a apresentação dos seus serviços.",
    },
    contratos: {
      image: "/assets/screens/contratos.webp",
      width: 700,
      height: 398,
      alt: "Tela real de documentos e assinaturas da Plify.",
      title: "Documentos que acompanham o trabalho.",
      description:
        "Visualize contratos finalizados, pendentes de assinatura e seus documentos.",
    },
  };
  const tabs = [...document.querySelectorAll('[role="tab"][data-screen]')];
  const panel = document.getElementById("screen-panel");
  const screenshot = document.getElementById("product-screen");

  function selectScreen(id, focus = false) {
    const screen = screens[id];
    if (!screen) return;
    for (const tab of tabs) {
      const active = tab.dataset.screen === id;
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
      if (active && focus) tab.focus();
    }
    screenshot.src = screen.image;
    document.getElementById("screen-expand").href = screen.image;
    screenshot.alt = screen.alt;
    screenshot.width = screen.width;
    screenshot.height = screen.height;
    document.getElementById("screen-title").textContent = screen.title;
    document.getElementById("screen-description").textContent =
      screen.description;
    panel.setAttribute("aria-labelledby", "tab-" + id);
  }

  for (const [index, tab] of tabs.entries()) {
    tab.addEventListener("click", () => selectScreen(tab.dataset.screen));
    tab.addEventListener("keydown", (event) => {
      let next;
      if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
      if (event.key === "ArrowLeft")
        next = (index - 1 + tabs.length) % tabs.length;
      if (event.key === "Home") next = 0;
      if (event.key === "End") next = tabs.length - 1;
      if (next === undefined) return;
      event.preventDefault();
      selectScreen(tabs[next].dataset.screen, true);
    });
  }
  document.querySelectorAll("[data-screen-link]").forEach((link) => {
    link.addEventListener("click", () => selectScreen(link.dataset.screenLink));
  });

  const dialog = document.getElementById("demo-dialog");
  const video = document.getElementById("demo-video");
  let opener;
  const close = document.querySelector(".dialog-close");
  function openDemo(event) {
    opener = event.currentTarget;
    if (typeof dialog.showModal !== "function") {
      window.open("/assets/plify-tour.mp4", "_blank", "noopener,noreferrer");
      return;
    }
    dialog.showModal();
    document.body.classList.add("dialog-open");
    video.play().catch(() => {});
  }
  document
    .querySelectorAll(".video-open")
    .forEach((button) => button.addEventListener("click", openDemo));
  close.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    const outside =
      event.clientX < bounds.left ||
      event.clientX > bounds.right ||
      event.clientY < bounds.top ||
      event.clientY > bounds.bottom;
    if (outside) dialog.close();
  });
  dialog.addEventListener("close", () => {
    video.pause();
    document.body.classList.remove("dialog-open");
    opener.focus();
  });

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const motionToggle = document.querySelector(".motion-toggle");
  motionToggle.hidden = reducedMotion.matches;
  motionToggle.addEventListener("click", () => {
    const paused = document.body.classList.toggle("motion-paused");
    motionToggle.setAttribute("aria-pressed", String(paused));
    motionToggle.textContent = paused
      ? "Retomar movimento"
      : "Pausar movimento";
  });
  reducedMotion.addEventListener("change", (event) => {
    motionToggle.hidden = event.matches;
  });

  const identities = {
    nimbo: ["nimbo.", "Estúdio de design"],
    norte: ["NORTE", "Criação e estratégia"],
    curva: ["casa curva.", "Arquitetura e interiores"],
    orbita: ["órbita", "Produção audiovisual"],
  };
  const sample = document.querySelector(".identity-demo");
  const choices = [...sample.querySelectorAll("[data-brand-choice]")];
  for (const choice of choices) {
    choice.addEventListener("click", () => {
      const id = choice.dataset.brandChoice;
      sample.dataset.brand = id;
      for (const item of choices)
        item.setAttribute("aria-pressed", String(item === choice));
      document.getElementById("identity-name").textContent = identities[id][0];
      document.getElementById("identity-sub").textContent = identities[id][1];
    });
  }
})();
