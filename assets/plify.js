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
        "Veja o total de clientes e contratos finalizados ao lado da receita do mês. Os gráficos mostram como o faturamento evoluiu e quanto vem de clientes pontuais ou recorrentes.",
    },
    propostas: {
      image: "/assets/screens/propostas.webp",
      width: 700,
      height: 398,
      alt: "Tela real de propostas comerciais da Plify.",
      title: "Propostas comerciais",
      description:
        "Consulte as propostas salvas, encontre a versão de cada cliente e recupere o link para enviar novamente.",
    },
    contratos: {
      image: "/assets/screens/contratos.webp",
      width: 700,
      height: 398,
      alt: "Tela real de documentos e assinaturas da Plify.",
      title: "Contratos e assinaturas",
      description:
        "Confira quais documentos aguardam assinatura e quais já foram finalizados. Abra o contrato para retomar os prazos e o valor combinado com o cliente.",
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
  const introVideo = document.getElementById("intro-video");
  const filmCover = document.querySelector(".film-cover");
  const fallback = document.querySelector(".film-fallback");
  introVideo.controls = false;
  filmCover.hidden = false;
  filmCover.addEventListener("click", () => {
    introVideo.controls = true;
    introVideo.muted = false;
    introVideo.play().then(() => {
      introVideo.focus({ preventScroll: true });
    }).catch(() => {
      filmCover.hidden = true;
      fallback.hidden = false;
    });
  });
  introVideo.addEventListener("playing", () => {
    filmCover.hidden = true;
    fallback.hidden = true;
  });
  introVideo.addEventListener("ended", () => {
    introVideo.controls = false;
    filmCover.hidden = false;
    filmCover.focus({ preventScroll: true });
  });
  introVideo.addEventListener("error", () => {
    filmCover.hidden = true;
    fallback.hidden = false;
  });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting && !document.fullscreenElement &&
          !introVideo.webkitDisplayingFullscreen && document.pictureInPictureElement !== introVideo)
        introVideo.pause();
    }).observe(introVideo);
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && document.pictureInPictureElement !== introVideo) introVideo.pause();
  });
  let opener;
  const close = document.querySelector(".dialog-close");
  function openDemo(event) {
    introVideo.pause();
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

  const steps = [
    {
      module: "Clientes",
      title: "O primeiro contato já tem lugar.",
      description:
        "Casa Brava pediu um orçamento de identidade visual. Guarde o contato, o que a cliente pediu e qual será o próximo passo no seu pipeline de vendas.",
      action: "Montar a proposta",
      model: "propostas",
      sheet: [
        "Ficha do cliente",
        "Contato comercial",
        "Casa Brava",
        "Projeto de identidade visual",
        "Contato registrado",
        "Hoje",
        "Próxima ação",
        "Preparar proposta",
        "Em negociação",
        "Briefing recebido",
      ],
    },
    {
      module: "Propostas",
      title: "O combinado cabe em um link.",
      description:
        "Liste as entregas, o investimento e as rodadas de revisão. A proposta fica salva com a cliente e o mesmo link pode ser enviado de novo quando ela precisar.",
      action: "Simular aprovação",
      model: "propostas",
      sheet: [
        "Proposta comercial",
        "Proposta para Casa Brava",
        "Identidade visual",
        "Briefing, marca e aplicações",
        "Investimento",
        "R$ 4.800",
        "Revisões incluídas",
        "2 rodadas",
        "Aguardando aprovação",
        "Link pronto para enviar",
      ],
    },
    {
      module: "Contratos",
      title: "Da aprovação à assinatura.",
      description:
        "Com a proposta aprovada, prepare o contrato com os prazos e o valor acordado. Acompanhe quem ainda precisa assinar e consulte o documento finalizado na plataforma.",
      action: "Simular assinatura",
      model: "contratos",
      sheet: [
        "Documentos e assinaturas",
        "Contrato de prestação de serviços",
        "Casa Brava",
        "Identidade visual e aplicações",
        "Valor contratado",
        "R$ 4.800",
        "Prazo do projeto",
        "30 dias",
        "Aguardando assinatura",
        "Proposta aprovada",
      ],
    },
    {
      module: "Faturamento",
      title: "O resultado aparece no painel.",
      description:
        "Neste exemplo, você fechou um projeto pontual de R$ 4.800. No dashboard, acompanhe contratos finalizados, clientes e receitas pontuais ou recorrentes ao longo dos meses.",
      action: "Recomeçar exemplo",
      model: "faturamento",
      sheet: [
        "Dashboard de clientes",
        "Valor contratado no exemplo",
        "R$ 4.800",
        "Projeto pontual de Casa Brava",
        "Contratos finalizados",
        "1",
        "Tipo de cliente",
        "Pontual",
        "Contrato assinado",
        "Projeto confirmado",
      ],
    },
  ];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const stage = document.querySelector(".workbench");
  const art = stage.querySelector(".flow-art");
  const film = stage.querySelector(".model-film");
  const sculpture = stage.querySelector(".flow-object");
  const flowButtons = [...stage.querySelectorAll("[data-step]")];
  const stageFields = [
    "sheet-module",
    "sheet-kicker",
    "sheet-title",
    "sheet-desc",
    "sheet-row-1",
    "sheet-value-1",
    "sheet-row-2",
    "sheet-value-2",
    "sheet-status",
    "signal-text",
  ].map((id) => document.getElementById(id));
  const pauseButton = stage.querySelector(".motion-toggle");
  let current = 0,
    stageVisible = false,
    manualPause = false;
  const canMove = () => !reduced.matches && !manualPause;
  function replayClass(element, name) {
    if (!canMove()) return;
    element.classList.remove(name);
    void element.offsetWidth;
    element.classList.add(name);
  }
  function syncFilm() {
    if (
      !canMove() ||
      !stageVisible ||
      !introVideo.paused ||
      document.hidden ||
      document.body.classList.contains("dialog-open") ||
      navigator.connection?.saveData
    ) {
      film.pause();
      return;
    }
    const model = steps[current].model;
    if (film.dataset.model !== model) {
      film.dataset.model = model;
      film.src = "/assets/cenas/" + model + ".mp4";
    }
    film.play().catch(() => {});
  }
  film.addEventListener("playing", () => {
    if (film.dataset.model === steps[current].model)
      sculpture.classList.add("playing");
  });
  film.addEventListener("error", () => sculpture.classList.remove("playing"));
  function selectStep(index) {
    if (index === current) return;
    const step = steps[index],
      previousModel = steps[current].model;
    current = index;
    stage.dataset.currentStep = String(index);
    document.getElementById("flow-index").textContent =
      "Etapa " + (index + 1) + " de 4 · " + step.module;
    document.getElementById("demo-flow-title").textContent = step.title;
    document.getElementById("flow-description").textContent = step.description;
    document.getElementById("flow-next").firstChild.textContent =
      step.action + " ";
    stageFields.forEach((field, i) => (field.textContent = step.sheet[i]));
    stage.querySelector(".flow-tabs").style.setProperty("--flow-progress", (index + 1) / steps.length);
    flowButtons.forEach((button, i) => {
      button.setAttribute("aria-pressed", String(i === index));
      button.classList.toggle("is-complete", i < index);
    });
    document.getElementById("step-live").textContent =
      "Etapa " + (index + 1) + " de 4. " + step.title;
    if (previousModel !== step.model) {
      film.pause();
      sculpture.classList.remove("playing");
      stage.querySelector(".scene-poster").src =
        "/assets/cenas/" + step.model + ".webp";
    }
    replayClass(stage, "changed");
    syncFilm();
  }
  flowButtons.forEach((b, i) => {
    b.addEventListener("click", () => selectStep(i));
    b.addEventListener("keydown", (e) => {
      if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) return;
      e.preventDefault();
      const next =
        e.key === "Home"
          ? 0
          : e.key === "End"
            ? steps.length - 1
            : (i + (e.key === "ArrowRight" ? 1 : steps.length - 1)) %
              steps.length;
      flowButtons[next].focus();
      selectStep(next);
    });
  });
  document
    .getElementById("flow-next")
    .addEventListener("click", () => selectStep((current + 1) % steps.length));
  let touchOrigin;
  art.addEventListener("pointerdown", (e) => {
    if (e.isPrimary && e.pointerType === "touch")
      touchOrigin = { x: e.clientX, y: e.clientY };
  });
  art.addEventListener("pointercancel", () => {
    touchOrigin = null;
  });
  art.addEventListener("pointerup", (e) => {
    if (!touchOrigin || e.pointerType !== "touch") return;
    const dx = e.clientX - touchOrigin.x,
      dy = e.clientY - touchOrigin.y;
    touchOrigin = null;
    if (Math.abs(dx) > 44 && Math.abs(dx) > 1.5 * Math.abs(dy))
      selectStep((current + (dx < 0 ? 1 : steps.length - 1)) % steps.length);
  });
  art.addEventListener("pointermove", (e) => {
    if (!canMove() || e.pointerType !== "mouse") return;
    const box = art.getBoundingClientRect();
    art.style.setProperty(
      "--tilt-x",
      (((e.clientX - box.left) / box.width) * 12 - 6).toFixed(1) + "px",
    );
    art.style.setProperty(
      "--rise",
      (((e.clientY - box.top) / box.height) * 6 - 3).toFixed(1) + "px",
    );
  });
  art.addEventListener("pointerleave", () => {
    art.style.removeProperty("--tilt-x");
    art.style.removeProperty("--rise");
  });
  const canvas = document.querySelector(".mesh"),
    ctx = canvas.getContext("2d");
  let width = 0,
    height = 0,
    frame = 0,
    last = 0,
    clock = 0,
    heroVisible = true;
  function drawWaves() {
    if (!ctx || !width) return;
    ctx.clearRect(0, 0, width, height);
    const mobile = width < 600,
      mid = height * (mobile ? 0.34 : 0.47),
      amp = height * (mobile ? 0.18 : 0.23);
    const lines = mobile ? 32 : 52,
      segments = mobile ? 76 : 136;
    const band = ctx.createLinearGradient(0, 0, width, 0);
    band.addColorStop(0, "#ff5656");
    band.addColorStop(0.2, "#dc2625");
    band.addColorStop(0.4, "#681118");
    band.addColorStop(0.51, "#4b1014");
    band.addColorStop(0.72, "#ac1a21");
    band.addColorStop(1, "#ff4545");
    ctx.strokeStyle = band;
    for (let r = 0; r < lines; r++) {
      const v = r / (lines - 1),
        s = v - 0.5;
      ctx.beginPath();
      for (let k = 0; k <= segments; k++) {
        const u = k / segments,
          x = u * width,
          edge = Math.pow(Math.abs(u - 0.5) * 2, 0.8);
        const ridge =
          0.57 * Math.sin(u * 6.5 + clock * 0.42 + s * 1.06) +
          0.43 * Math.sin(u * 10.2 - clock * 0.34 + s * 1.7);
        const profile =
          mid + amp * (ridge * (0.32 + edge) + 0.79 * (1 - edge) + 0.4 * edge);
        const twist =
          s *
          amp *
          (0.18 + edge * 0.85) *
          Math.sin(1.3 + u * 10 + clock * 0.22);
        const y = profile + twist + s * s * amp * (0.4 + edge);
        if (k === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.globalAlpha = 0.2 + 0.66 * Math.pow(Math.abs(v - 0.5) * 2, 2.5);
      ctx.lineWidth = r % 12 === 0 ? 1.5 : 0.74;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  function tick(now) {
    frame = 0;
    if (!canMove() || document.hidden || !heroVisible || !ctx) {
      last = 0;
      return;
    }
    if (!last || now - last >= 45) {
      clock += last ? Math.min((now - last) / 1000, 0.12) : 0;
      last = now;
      drawWaves();
    }
    frame = requestAnimationFrame(tick);
  }
  function syncCanvas() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    last = 0;
    drawWaves();
    if (canMove() && !document.hidden && introVideo.paused && heroVisible && ctx)
      frame = requestAnimationFrame(tick);
  }
  function sizeCanvas() {
    if (!ctx) return;
    const box = canvas.getBoundingClientRect();
    width = Math.round(box.width);
    height = Math.round(box.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawWaves();
  }
  sizeCanvas();
  if (window.ResizeObserver) new ResizeObserver(sizeCanvas).observe(canvas);
  else window.addEventListener("resize", sizeCanvas);
  function syncMotion() {
    pauseButton.hidden = reduced.matches;
    document.body.classList.toggle("motion-paused", manualPause);
    pauseButton.setAttribute("aria-pressed", String(manualPause));
    pauseButton.title = manualPause ? "Retomar animações" : "Pausar animações";
    pauseButton.setAttribute("aria-label", pauseButton.title);
    syncCanvas();
    syncFilm();
  }
  pauseButton.addEventListener("click", () => {
    manualPause = !manualPause;
    syncMotion();
  });
  reduced.addEventListener("change", syncMotion);
  document.addEventListener("visibilitychange", syncMotion);
  new MutationObserver(syncFilm).observe(document.body, {
    attributes: true,
    attributeFilter: ["class"],
  });
  const blocks = [
    ...document.querySelectorAll(
      ".tool-card,.section-head,.price-card,.identity-demo,.screen-panel,.toolkit",
    ),
  ];
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.target === stage) {
            stageVisible = entry.isIntersecting;
            syncFilm();
            return;
          }
          if (entry.target === canvas) {
            heroVisible = entry.isIntersecting;
            syncCanvas();
            return;
          }
          if (entry.isIntersecting) {
            if (canMove()) entry.target.classList.add("revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.04 },
    );
    [stage, canvas, ...blocks].forEach((el) => observer.observe(el));
  } else stageVisible = true;
  syncMotion();
  for (const event of ["play", "pause"]) {
    introVideo.addEventListener(event, () => {
      syncCanvas();
      syncFilm();
    });
  }
  const profileButtons = [...document.querySelectorAll("[data-profile]")];
  const profileStage = document.querySelector(".profile-stage");
  const profileNav = document.querySelector(".profile-nav");
  let profileIndex = 0;
  function showProfile(index, direction) {
    if (index === profileIndex) return;
    profileIndex = index;
    profileStage.style.setProperty("--card-offset", (direction * 26) + "px");
    profileStage.style.setProperty("--card-turn", (direction * 24) + "deg");
    profileButtons.forEach((button, i) => {
      const active = i === index;
      const panel = document.getElementById(button.getAttribute("aria-controls"));
      button.setAttribute("aria-pressed", String(active));
      panel.hidden = !active;
      if (active) replayClass(panel, "switched");
    });
    profileNav.querySelector(".profile-count").textContent =
      profileButtons[index].textContent.trim() + " · " + (index + 1) + " de " + profileButtons.length;
  }
  function shiftProfile(direction) {
    showProfile((profileIndex + direction + profileButtons.length) % profileButtons.length, direction);
  }
  profileNav.hidden = false;
  profileButtons.forEach((button, i) => button.addEventListener("click", () =>
    showProfile(i, Math.sign(i - profileIndex))));
  profileNav.querySelectorAll("[data-profile-shift]").forEach((button) =>
    button.addEventListener("click", () => shiftProfile(Number(button.dataset.profileShift))));
  let profileTouch;
  let suppressPosterClick = false;
  profileStage.addEventListener("pointerdown", (event) => {
    suppressPosterClick = false;
    if (event.pointerType === "touch" && event.isPrimary)
      profileTouch = { x: event.clientX, y: event.clientY };
  });
  profileStage.addEventListener("pointercancel", () => { profileTouch = null; });
  profileStage.addEventListener("pointerup", (event) => {
    if (!profileTouch) return;
    const dx = event.clientX - profileTouch.x, dy = event.clientY - profileTouch.y;
    profileTouch = null;
    if (Math.abs(dx) > 44 && Math.abs(dx) > 1.5 * Math.abs(dy)) {
      suppressPosterClick = true;
      shiftProfile(dx < 0 ? 1 : -1);
    }
  });
  profileStage.addEventListener("click", (event) => {
    if (suppressPosterClick && event.detail) {
      event.stopPropagation();
      suppressPosterClick = false;
    }
  }, true);
  const board = document.querySelector(".kanban"),
    advance = document.getElementById("advance-task");
  const boardLabels = [
      "Mover para revisão",
      "Marcar como entregue",
      "Recomeçar exemplo",
    ],
    stages = ["A fazer", "Em revisão", "Entregue"];
  let column = 0;
  advance.addEventListener("click", () => {
    column = (column + 1) % 3;
    board.dataset.column = column;
    advance.textContent = boardLabels[column];
    document.getElementById("board-live").textContent =
      "Carrossel de Natal. Etapa: " + stages[column] + ".";
  });
  const amounts = {
    pontual: [1150, 1900, 1500, 2800, 2000, 3250],
    recorrente: [900, 1200, 1500, 1850, 2150, 2400],
  };
  const currency = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
  const revenueButtons = [...document.querySelectorAll("[data-revenue]")];
  revenueButtons.forEach((b) =>
    b.addEventListener("click", () => {
      const key = b.dataset.revenue,
        values = amounts[key],
        total = currency.format(values.reduce((a, n) => a + n, 0));
      revenueButtons.forEach((x) =>
        x.setAttribute("aria-pressed", String(x === b)),
      );
      document
        .querySelectorAll(".bars i")
        .forEach((el, i) =>
          el.style.setProperty("--h", (values[i] / 3500) * 100 + "%"),
        );
      document.getElementById("money").textContent = total;
      document.getElementById("money-live").textContent =
        "Receita " + key + " de exemplo: " + total + ".";
    }),
  );
  const posterDialog = document.getElementById("post-ampliado");
  let posterOpener;
  for (const button of document.querySelectorAll(".poster-open")) {
    const panel = button.closest(".profile-panel");
    button.setAttribute(
      "aria-label",
      "Ampliar post de " + panel.getAttribute("aria-label"),
    );
    button.addEventListener("click", () => {
      posterOpener = button;
      const original = button.querySelector("img"),
        large = document.getElementById("poster-image");
      large.src = original.src;
      large.alt = original.alt;
      document.getElementById("poster-title").textContent =
        "Plify para " + panel.getAttribute("aria-label");
      posterDialog.showModal();
      document.body.classList.add("dialog-open");
    });
  }
  posterDialog
    .querySelector(".poster-close")
    .addEventListener("click", () => posterDialog.close());
  posterDialog.addEventListener("click", (event) => {
    if (event.target !== posterDialog) return;
    const rect = posterDialog.getBoundingClientRect();
    if (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    )
      posterDialog.close();
  });
  posterDialog.addEventListener("close", () => {
    document.body.classList.remove("dialog-open");
    posterOpener?.focus({ preventScroll: true });
  });
  const conversations = [
    {
      question: "“Pode me mandar o orçamento de novo?”",
      answer: "Recupere a proposta pelo cliente.",
      help: "Abra as propostas salvas de Casa Brava e compartilhe o mesmo link com as entregas e o investimento.",
      screen: "propostas",
      link: "Ver tela de propostas",
    },
    {
      question: "“Mais uma alteração está incluída?”",
      answer: "Consulte o escopo que os dois assinaram.",
      help: "Na lista de contratos finalizados, abra o documento da cliente. Nesse projeto, a proposta prevê duas rodadas de revisão.",
      screen: "contratos",
      link: "Ver tela de contratos",
    },
    {
      question: "“Qual foi a mensalidade combinada?”",
      answer: "Confira o valor e acompanhe a recorrência.",
      help: "Consulte o valor no contrato do cliente. No dashboard, acompanhe a receita recorrente da carteira separada dos projetos pontuais.",
      screen: "dashboard",
      link: "Ver tela do dashboard",
    },
  ];
  const conversationButtons = [
    ...document.querySelectorAll("[data-conversation]"),
  ];
  for (const button of conversationButtons)
    button.addEventListener("click", () => {
      const item = conversations[Number(button.dataset.conversation)];
      conversationButtons.forEach((choice) =>
        choice.setAttribute("aria-pressed", String(choice === button)),
      );
      document.getElementById("client-question").textContent = item.question;
      document.getElementById("client-answer").textContent = item.answer;
      document.getElementById("client-help").textContent = item.help;
      const link = document.getElementById("client-screen");
      link.dataset.screenLink = item.screen;
      link.textContent = item.link;
      replayClass(document.querySelector(".inbox-demo"), "show-answer");
      document.getElementById("conversation-live").textContent =
        item.question + " " + item.answer;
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
      replayClass(sample, "brand-flip");
      for (const item of choices)
        item.setAttribute("aria-pressed", String(item === choice));
      document.getElementById("identity-name").textContent = identities[id][0];
      document.getElementById("identity-sub").textContent = identities[id][1];
    });
  }
})();
