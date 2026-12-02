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
      title: "Clientes e faturamento",
      description:
        "Acompanhe a receita do mês, a receita recorrente, a evolução do faturamento e a distribuição de clientes.",
    },
    propostas: {
      image: "/assets/screens/propostas.webp",
      width: 700,
      height: 398,
      alt: "Tela real de propostas comerciais da Plify.",
      title: "Propostas comerciais",
      description:
        "Reúna suas propostas e apresente os serviços ao cliente por link.",
    },
    contratos: {
      image: "/assets/screens/contratos.webp",
      width: 700,
      height: 398,
      alt: "Tela real de documentos e assinaturas da Plify.",
      title: "Contratos e assinaturas",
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
    if (
      screenshot.getAttribute("src") !== screen.image &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches &&
      !document.body.classList.contains("motion-paused")
    ) {
      screenshot.classList.remove("screen-switched");
      void screenshot.offsetWidth;
      screenshot.classList.add("screen-switched");
    }
    screenshot.src = screen.image;
    const expand = document.getElementById("screen-expand");
    expand.href = screen.image;
    expand.setAttribute(
      "aria-label",
      "Ampliar " + screen.title + " em nova aba",
    );
    screenshot.alt = screen.alt;
    screenshot.width = screen.width;
    screenshot.height = screen.height;
    document.getElementById("screen-title").textContent = screen.title;
    document.getElementById("screen-description").textContent =
      screen.description;
    panel.setAttribute("aria-labelledby", "tab-" + id);
  }

  const horizontalTabs = matchMedia("(max-width: 700px)");
  const tablist = document.querySelector(".screen-tabs");
  function updateOrientation() {
    tablist.setAttribute(
      "aria-orientation",
      horizontalTabs.matches ? "horizontal" : "vertical",
    );
  }
  updateOrientation();
  horizontalTabs.addEventListener("change", updateOrientation);
  for (const [index, tab] of tabs.entries()) {
    tab.addEventListener("click", () => selectScreen(tab.dataset.screen));
    tab.addEventListener("keydown", (event) => {
      let next;
      if (
        event.key === "ArrowRight" ||
        (!horizontalTabs.matches && event.key === "ArrowDown")
      )
        next = (index + 1) % tabs.length;
      if (
        event.key === "ArrowLeft" ||
        (!horizontalTabs.matches && event.key === "ArrowUp")
      )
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

  const example = document.getElementById("proposta-exemplo");
  const exampleLink = document.querySelector("[data-example]");
  const exampleHash = "#" + example.id;
  function syncExample() {
    if (location.hash === exampleHash && !example.open) {
      example.showModal();
      document.body.classList.add("dialog-open");
      example.querySelector(".sample-close").focus({ preventScroll: true });
    } else if (location.hash !== exampleHash && example.open) {
      example.close();
    }
  }
  exampleLink.addEventListener("click", (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    event.preventDefault();
    if (location.hash !== exampleHash) history.pushState(null, "", exampleHash);
    syncExample();
  });
  example
    .querySelector(".sample-close")
    .addEventListener("click", () => example.close());
  example.addEventListener("click", (event) => {
    if (event.target !== example) return;
    const box = example.getBoundingClientRect();
    if (
      event.clientX < box.left ||
      event.clientX > box.right ||
      event.clientY < box.top ||
      event.clientY > box.bottom
    )
      example.close();
  });
  example.addEventListener("close", () => {
    if (location.hash === exampleHash)
      history.replaceState(null, "", location.pathname + location.search);
    document.body.classList.remove("dialog-open");
    exampleLink.focus({ preventScroll: true });
  });
  window.addEventListener("hashchange", syncExample);
  window.addEventListener("popstate", syncExample);
  syncExample();

  for (const button of document.querySelectorAll("[data-copy]")) {
    const label = button.textContent;
    let timer;
    button.addEventListener("click", async () => {
      const shareUrl = new URL(location.pathname, location.origin);
      shareUrl.hash = exampleHash;
      const host = button.parentElement;
      try {
        await navigator.clipboard.writeText(shareUrl.href);
        host.querySelector(".copy-fallback")?.remove();
        button.textContent = "Link copiado";
        document.querySelector(".copy-feedback").textContent =
          "Link do exemplo copiado.";
        clearTimeout(timer);
        timer = setTimeout(() => {
          button.textContent = label;
          document.querySelector(".copy-feedback").textContent = "";
        }, 2300);
      } catch {
        let field = host.querySelector(".copy-fallback");
        if (!field) {
          field = document.createElement("input");
          field.className = "copy-fallback";
          field.readOnly = true;
          field.setAttribute("aria-label", "Link do exemplo para copiar");
          host.append(field);
        }
        field.value = shareUrl.href;
        field.focus();
        field.select();
      }
    });
  }

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const motionToggle = document.querySelector(".motion-toggle");
  const cinema = document.querySelector(".cinema");
  const film = cinema.querySelector(".model-film");
  const art = cinema.querySelector(".scene-art");
  const poster = art.querySelector("img");
  const chapterButtons = [...cinema.querySelectorAll("[data-chapter-choice]")];
  const chapters = {
    propostas: [
      "01",
      "Propostas",
      "por link.",
      "Seu cliente abre a proposta em um link que você pode compartilhar.",
    ],
    contratos: [
      "02",
      "Contratos",
      "em dia.",
      "Veja quais documentos já foram finalizados e quais aguardam assinatura.",
    ],
    faturamento: [
      "03",
      "Receita",
      "à vista.",
      "Consulte a evolução do faturamento e acompanhe a receita dos seus clientes.",
    ],
  };
  const visibleEffects = new Set();
  let stageVisible = false;
  let paused = false;
  let scrollFrame = 0;
  let selected = "propostas";
  const stageTitle = cinema.querySelector(".scene-title");
  const sceneExplore = cinema.querySelector(".scene-explore");
  const manualCopy = cinema.querySelector("[data-copy]");
  const finePointer = matchMedia("(pointer:fine)");
  const dataSaver = navigator.connection?.saveData === true;
  function canMove() {
    return !paused && !reducedMotion.matches;
  }
  function updateFilm() {
    if (!canMove() || !stageVisible || document.hidden || dataSaver) {
      film.pause();
      return;
    }
    if (film.dataset.chapter !== selected) {
      film.dataset.chapter = selected;
      film.src = "/assets/cenas/" + selected + ".mp4";
    }
    film.play().catch(() => {});
  }
  film.addEventListener("playing", () => {
    if (film.dataset.chapter === selected) art.classList.add("playing");
  });
  film.addEventListener("error", () => art.classList.remove("playing"));
  function showChapter(id) {
    if (id === selected || !chapters[id]) return;
    selected = id;
    const [number, main, accent, detail] = chapters[id];
    cinema.dataset.chapter = id;
    cinema.querySelector(".scene-count span").textContent = number;
    stageTitle.firstChild.textContent = main + " ";
    stageTitle.querySelector("em").textContent = accent;
    cinema.querySelector(".scene-detail").textContent = detail;
    for (const choice of chapterButtons)
      choice.setAttribute(
        "aria-pressed",
        String(choice.dataset.chapterChoice === id),
      );
    art.classList.remove("playing");
    film.pause();
    poster.src = "/assets/cenas/" + id + ".webp";
    exampleLink.hidden = manualCopy.hidden = id !== "propostas";
    cinema.querySelector(".copy-fallback")?.remove();
    sceneExplore.hidden = id === "propostas";
    sceneExplore.dataset.screenLink =
      id === "faturamento" ? "dashboard" : "contratos";
    sceneExplore.textContent =
      id === "faturamento" ? "Explorar dashboard" : "Explorar contratos";
    if (canMove()) {
      cinema.classList.remove("changed");
      void cinema.offsetWidth;
      cinema.classList.add("changed");
    }
    updateFilm();
  }
  for (const [index, button] of chapterButtons.entries()) {
    button.addEventListener("click", () =>
      showChapter(button.dataset.chapterChoice),
    );
    button.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      const next =
        chapterButtons[(index + (e.key === "ArrowLeft" ? 2 : 1)) % 3];
      next.focus();
      next.click();
    });
  }
  function setMotion() {
    motionToggle.hidden = reducedMotion.matches;
    document.body.classList.toggle("motion-paused", paused);
    motionToggle.setAttribute("aria-pressed", String(paused));
    const label = paused ? "Retomar animações" : "Pausar animações";
    motionToggle.setAttribute("aria-label", label);
    motionToggle.title = label;
    if (!canMove()) {
      art.style.removeProperty("--look-x");
      art.style.removeProperty("--look-y");
      art.style.removeProperty("--lift");
    }
    visibleEffects.forEach((el) => el.classList.toggle("on-stage", canMove()));
    updateFilm();
  }
  motionToggle.addEventListener("click", () => {
    paused = !paused;
    setMotion();
  });
  reducedMotion.addEventListener("change", setMotion);
  document.addEventListener("visibilitychange", updateFilm);
  function positionArt() {
    scrollFrame = 0;
    if (!canMove() || !stageVisible) return;
    const top = cinema.getBoundingClientRect().top;
    const delta = Math.max(-1, Math.min(1, -top / window.innerHeight));
    art.style.setProperty("--lift", (delta * 12).toFixed(1) + "px");
  }
  window.addEventListener(
    "scroll",
    () => {
      if (!scrollFrame && stageVisible && canMove())
        scrollFrame = requestAnimationFrame(positionArt);
    },
    { passive: true },
  );
  cinema.addEventListener("pointermove", (event) => {
    if (!finePointer.matches || !canMove()) return;
    const bounds = cinema.getBoundingClientRect();
    const dx = (event.clientX - bounds.left) / bounds.width - 0.5;
    art.style.setProperty("--look-x", (dx * 16).toFixed(1) + "px");
    art.style.setProperty("--look-y", (dx * 7).toFixed(1) + "deg");
  });
  cinema.addEventListener("pointerleave", () => {
    art.style.removeProperty("--look-x");
    art.style.removeProperty("--look-y");
  });
  const revealTargets = [
    ...document.querySelectorAll(
      ".explorer-copy,.screen-panel,.featured-resource,.resource-list article,.identity-demo,.price-card",
    ),
  ];
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const el = entry.target;
          if (el === cinema) {
            stageVisible = entry.isIntersecting;
            positionArt();
            updateFilm();
            continue;
          }
          if (entry.isIntersecting) {
            visibleEffects.add(el);
            if (canMove() && !el.dataset.revealed)
              el.classList.add("reveal-now");
            el.dataset.revealed = "true";
          } else visibleEffects.delete(el);
          el.classList.toggle("on-stage", entry.isIntersecting && canMove());
        }
      },
      { threshold: 0.07 },
    );
    [cinema, ...revealTargets].forEach((el) => observer.observe(el));
  } else {
    stageVisible = true;
  }
  setMotion();

  const stage = cinema.querySelector(".cinema-stage");
  let touchStart;
  stage.addEventListener("pointerdown", (event) => {
    if (
      event.pointerType === "touch" &&
      event.isPrimary &&
      !event.target.closest("a,button,input")
    ) {
      touchStart = { x: event.clientX, y: event.clientY };
    }
  });
  stage.addEventListener("pointercancel", () => {
    touchStart = null;
  });
  stage.addEventListener("pointerup", (event) => {
    if (!touchStart || event.pointerType !== "touch") return;
    const dx = event.clientX - touchStart.x;
    const dy = event.clientY - touchStart.y;
    touchStart = null;
    if (Math.abs(dx) < 42 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
    const index = chapterButtons.findIndex(
      (button) => button.dataset.chapterChoice === selected,
    );
    showChapter(
      chapterButtons[(index + (dx < 0 ? 1 : 2)) % 3].dataset.chapterChoice,
    );
  });

  const revenueExamples = {
    pontual: [1150, 1900, 1500, 2800, 2000, 3250],
    recorrente: [900, 1200, 1500, 1850, 2150, 2400],
  };
  const money = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
    minimumFractionDigits: 0,
  });
  const revenueButtons = [...document.querySelectorAll("[data-revenue]")];
  const bars = [...document.querySelectorAll(".micro-chart i")];
  revenueButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const months = revenueExamples[button.dataset.revenue];
      revenueButtons.forEach((option) =>
        option.setAttribute("aria-pressed", String(option === button)),
      );
      bars.forEach((bar, index) =>
        bar.style.setProperty("--bar", (months[index] / 3500) * 100 + "%"),
      );
      document.querySelector(".chart-total").textContent = money.format(
        months.reduce((sum, value) => sum + value, 0),
      );
    });
  });
  const identities = {
    nimbo: ["nimbo.", "Consultoria de negócios"],
    norte: ["NORTE", "Criação e estratégia"],
    curva: ["casa curva.", "Arquitetura e interiores"],
    traco: ["traço.", "Serviços de arquitetura"],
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
