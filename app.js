const DEMO_USER = {
  name: "Katherine Forero",
  email: "kate@email.com",
  password: "hola123456",
  initials: "KF"
};

const SESSION_KEY = "saferoute-demo-session";
const PUBLIC_SCREENS = new Set(["screen-splash", "screen-login"]);
const ROUTE_REQUIRED_MESSAGE = "Primero escoge un destino antes de continuar.";

const screens = document.querySelectorAll(".screen");
const routeTitle = document.getElementById("route-title");
const routeSubtitle = document.getElementById("route-subtitle");
const routeBadge = document.getElementById("route-badge");
const routeDuration = document.getElementById("route-duration");
const routeRisk = document.getElementById("route-risk");
const routeLoad = document.getElementById("route-load");
const routeMapLabel = document.getElementById("route-map-label");
const routeMapBus = document.getElementById("route-map-bus");
const routeMapCard = document.getElementById("route-map-card");
const routeMidNode = document.getElementById("route-mid-node");
const destinationInput = document.getElementById("destination");
const homeDestinationDisplay = document.getElementById("home-destination-display");
const changeDestinationButton = document.getElementById("change-destination-btn");
const journeyKicker = document.getElementById("journey-kicker");
const journeyTitle = document.getElementById("journey-title");
const journeyDescription = document.getElementById("journey-description");
const journeyCta = document.getElementById("journey-cta");
const searchRouteButton = document.getElementById("search-route-button");
const reportSuccess = document.getElementById("report-success");
const sendReportButton = document.getElementById("send-report");
const loginEmail = document.getElementById("login-email");
const loginPassword = document.getElementById("login-password");
const loginFeedback = document.getElementById("login-feedback");
const reportComment = document.getElementById("report-comment");
const homeMapOverlay = document.querySelector("#screen-home .map-overlay");
const homeMapFab = document.querySelector("#screen-home .map-info-fab");
const homeRouteOverlay = document.getElementById("home-route-overlay");
const homeMapChipPrimary = document.getElementById("home-map-chip-primary");
const homeMapChipSecondary = document.getElementById("home-map-chip-secondary");
const homeMapInfoTitle = document.getElementById("home-map-info-title");
const homeMapInfoDescription = document.getElementById("home-map-info-description");
const appTooltip = document.getElementById("app-tooltip");

const ROUTE_VARIANTS = {
  safe: {
    badge: "Segura",
    badgeClass: "safe",
    subtitle: "Balance entre seguridad y tiempo",
    duration: "32 min",
    risk: "Bajo",
    load: "Medio",
    mapLabel: "Ruta segura",
    bus: "B12",
    mapMode: "safe",
    midColorClass: "route-mid"
  },
  fast: {
    badge: "Rapida",
    badgeClass: "warning",
    subtitle: "Menor tiempo, con mas exposicion",
    duration: "25 min",
    risk: "Alto",
    load: "Alto",
    mapLabel: "Ruta rapida",
    bus: "C7",
    mapMode: "fast",
    midColorClass: "route-mid-fast"
  }
};

let session = loadSession();
let activeRouteChoice = "safe";
let selectedDestination = session?.destination?.trim() ?? "";
let tooltipTimer = null;

function loadSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    return null;
  }
}

function saveSession(nextSession) {
  session = nextSession;

  if (!nextSession) {
    localStorage.removeItem(SESSION_KEY);
    return;
  }

  localStorage.setItem(SESSION_KEY, JSON.stringify(nextSession));
}

function hasSelectedDestination() {
  return Boolean(selectedDestination.trim());
}

function setText(selector, value) {
  document.querySelectorAll(selector).forEach((node) => {
    node.textContent = value;
  });
}

function updateUserUI() {
  const activeUser = session ?? {
    name: DEMO_USER.name,
    email: DEMO_USER.email,
    initials: DEMO_USER.initials,
    greeting: `Hola, ${DEMO_USER.name.split(" ")[0]}`
  };

  setText("[data-user-name]", activeUser.name);
  setText("[data-user-email]", activeUser.email);
  setText("[data-user-initials]", activeUser.initials);
  setText("[data-user-greeting]", activeUser.greeting);
}

function updateBottomNav(screenId) {
  const activeScreen = document.getElementById(screenId);
  const activeNav = activeScreen?.dataset.nav;

  document.querySelectorAll(".bottom-nav button").forEach((button) => {
    const target = button.dataset.go;
    const targetScreen = document.getElementById(target);
    const matches = targetScreen?.dataset.nav === activeNav;
    button.classList.toggle("active", matches && target === screenId);
  });
}

function hideTooltip() {
  if (!appTooltip) return;
  appTooltip.classList.add("hidden");
}

function showTooltipFor(element, message) {
  if (!appTooltip || !element) return;

  const rect = element.getBoundingClientRect();
  const width = 220;
  const left = Math.min(
    Math.max(rect.left + rect.width / 2 - width / 2, 12),
    window.innerWidth - width - 12
  );
  const top = Math.max(rect.top - 48, 12);

  appTooltip.textContent = message;
  appTooltip.style.left = `${left}px`;
  appTooltip.style.top = `${top}px`;
  appTooltip.classList.remove("hidden");

  window.clearTimeout(tooltipTimer);
  tooltipTimer = window.setTimeout(() => {
    hideTooltip();
  }, 2200);
}

function goTo(screenId) {
  const nextScreen = PUBLIC_SCREENS.has(screenId) || session ? screenId : "screen-login";

  screens.forEach((screen) => screen.classList.remove("active"));
  const target = document.getElementById(nextScreen);

  if (target) {
    target.classList.add("active");
    target.scrollTop = 0;
    updateBottomNav(nextScreen);
    hideTooltip();
  }
}

function setMapInfoExpanded(expanded) {
  if (!homeMapOverlay || !homeMapFab) return;

  homeMapOverlay.classList.toggle("hidden", !expanded);
  homeMapFab.classList.toggle("hidden", expanded);

  document.querySelectorAll('[data-action="toggle-map-info"]').forEach((button) => {
    button.setAttribute("aria-expanded", String(expanded));
  });
}

function setActiveRoute(choice = "safe") {
  const variant = ROUTE_VARIANTS[choice];
  if (!variant) return;

  activeRouteChoice = choice;

  if (routeBadge) {
    routeBadge.textContent = variant.badge;
    routeBadge.classList.remove("safe", "warning", "pending");
    routeBadge.classList.add(variant.badgeClass);
  }

  if (routeDuration) routeDuration.textContent = variant.duration;
  if (routeRisk) routeRisk.textContent = variant.risk;
  if (routeLoad) routeLoad.textContent = variant.load;
  if (routeMapLabel) routeMapLabel.textContent = variant.mapLabel;
  if (routeMapBus) routeMapBus.textContent = variant.bus;
  if (routeSubtitle) routeSubtitle.textContent = variant.subtitle;

  if (routeMapCard) {
    routeMapCard.classList.toggle("route-mode-fast", variant.mapMode === "fast");
  }

  if (routeMidNode) {
    routeMidNode.classList.remove("route-mid", "route-mid-fast");
    routeMidNode.classList.add(variant.midColorClass);
  }

  document.querySelectorAll("[data-route-choice]").forEach((button) => {
    button.classList.toggle("selected", button.dataset.routeChoice === choice);
  });
}

function setPendingRouteUI() {
  if (routeTitle) routeTitle.textContent = "Destino pendiente";
  if (routeSubtitle) routeSubtitle.textContent = "Selecciona un destino para generar una ruta.";
  if (routeBadge) {
    routeBadge.textContent = "Pendiente";
    routeBadge.classList.remove("safe", "warning");
    routeBadge.classList.add("pending");
  }
  if (routeDuration) routeDuration.textContent = "--";
  if (routeRisk) routeRisk.textContent = "--";
  if (routeLoad) routeLoad.textContent = "--";
  if (routeMapLabel) routeMapLabel.textContent = "Sin destino";
  if (routeMapBus) routeMapBus.textContent = "--";
  if (routeMapCard) routeMapCard.classList.remove("route-mode-fast");
}

function updateDestinationUI() {
  const hasDestination = hasSelectedDestination();

  if (destinationInput) destinationInput.value = selectedDestination;
  if (homeDestinationDisplay) homeDestinationDisplay.value = selectedDestination;
  if (changeDestinationButton) changeDestinationButton.classList.toggle("hidden", !hasDestination);
  if (homeRouteOverlay) homeRouteOverlay.classList.toggle("hidden", !hasDestination);

  if (homeMapChipPrimary) {
    homeMapChipPrimary.textContent = hasDestination ? "Ruta segura activa" : "Sin ruta activa";
  }

  if (homeMapChipSecondary) {
    homeMapChipSecondary.textContent = hasDestination ? selectedDestination : "5 buses en tiempo real";
  }

  if (homeMapInfoTitle) {
    homeMapInfoTitle.textContent = hasDestination ? "Vista general" : "Destino requerido";
  }

  if (homeMapInfoDescription) {
    homeMapInfoDescription.textContent = hasDestination
      ? "Explora rutas, paraderos y zonas de riesgo"
      : "Primero escoge un destino antes de continuar.";
  }

  if (journeyKicker) {
    journeyKicker.textContent = hasDestination ? "Destino seleccionado" : "Destino pendiente";
  }

  if (journeyTitle) {
    journeyTitle.textContent = hasDestination
      ? selectedDestination
      : "Aun no has elegido a donde vas";
  }

  if (journeyDescription) {
    journeyDescription.textContent = hasDestination
      ? "Ya puedes comparar una ruta segura con una ruta rapida y revisar el detalle."
      : "Selecciona un destino para comparar una ruta segura con una ruta rapida.";
  }

  if (journeyCta) {
    journeyCta.textContent = hasDestination ? "Ver detalle" : "Elegir destino";
    journeyCta.dataset.go = hasDestination ? "screen-route" : "screen-search";
  }

  document.querySelectorAll("[data-route-required]").forEach((button) => {
    button.classList.toggle("route-locked", !hasDestination);
  });

  if (!hasDestination) {
    setPendingRouteUI();
    return;
  }

  if (routeTitle) routeTitle.textContent = selectedDestination;
  setActiveRoute(activeRouteChoice);
}

function setSelectedDestination(destination) {
  selectedDestination = destination.trim();

  if (session) {
    saveSession({ ...session, destination: selectedDestination });
  }

  updateDestinationUI();
}

function showLoginFeedback(message) {
  if (!loginFeedback) return;
  loginFeedback.textContent = message;
  loginFeedback.classList.remove("hidden");
}

function hideLoginFeedback() {
  if (!loginFeedback) return;
  loginFeedback.textContent = "";
  loginFeedback.classList.add("hidden");
}

function handleLogin(mode = "user") {
  hideLoginFeedback();

  if (mode === "guest") {
    selectedDestination = "";
    saveSession({
      name: "Invitado",
      email: "modo-demo@saferoute.app",
      initials: "IN",
      greeting: "Hola, Invitado",
      destination: ""
    });
    updateUserUI();
    updateDestinationUI();
    goTo("screen-home");
    return;
  }

  const email = loginEmail?.value.trim().toLowerCase();
  const password = loginPassword?.value.trim();

  if (email !== DEMO_USER.email || password !== DEMO_USER.password) {
    showLoginFeedback("Usa las credenciales demo de Katherine Forero para ingresar.");
    return;
  }

  selectedDestination = "";
  saveSession({
    name: DEMO_USER.name,
    email: DEMO_USER.email,
    initials: DEMO_USER.initials,
    greeting: "Hola, Katherine",
    destination: ""
  });

  updateUserUI();
  updateDestinationUI();
  goTo("screen-home");
}

function logout() {
  saveSession(null);
  selectedDestination = "";
  updateUserUI();
  updateDestinationUI();
  hideLoginFeedback();
  hideTooltip();

  if (loginEmail) loginEmail.value = DEMO_USER.email;
  if (loginPassword) loginPassword.value = DEMO_USER.password;
  if (reportComment) reportComment.value = "";
  if (reportSuccess) reportSuccess.classList.add("hidden");

  document.querySelectorAll("[data-report].selected").forEach((button) => {
    button.classList.remove("selected");
  });

  if (sendReportButton) sendReportButton.textContent = "Enviar reporte";
  setMapInfoExpanded(true);

  goTo("screen-splash");
}

document.addEventListener("click", (event) => {
  const actionButton = event.target.closest("[data-action]");
  if (actionButton) {
    const action = actionButton.dataset.action;

    if (action === "login") handleLogin("user");
    if (action === "guest") handleLogin("guest");
    if (action === "logout") logout();
    if (action === "toggle-map-info") {
      const isExpanded = homeMapOverlay && !homeMapOverlay.classList.contains("hidden");
      setMapInfoExpanded(!isExpanded);
    }
    return;
  }

  const routeChoiceButton = event.target.closest("[data-route-choice]");
  if (routeChoiceButton) {
    setActiveRoute(routeChoiceButton.dataset.routeChoice);
    return;
  }

  const goButton = event.target.closest("[data-go]");
  if (goButton) {
    const destination = goButton.getAttribute("data-destination");

    if (goButton.dataset.routeRequired !== undefined && !hasSelectedDestination()) {
      showTooltipFor(goButton, ROUTE_REQUIRED_MESSAGE);
      return;
    }

    if (destination) {
      setSelectedDestination(destination);
    }

    goTo(goButton.dataset.go);
    return;
  }

  const reportButton = event.target.closest("[data-report]");
  if (reportButton) {
    document.querySelectorAll("[data-report]").forEach((button) => {
      button.classList.remove("selected");
    });

    reportButton.classList.add("selected");
    if (reportSuccess) reportSuccess.classList.add("hidden");
  }
});

if (searchRouteButton) {
  searchRouteButton.addEventListener("click", () => {
    const nextDestination = destinationInput?.value.trim() ?? "";

    if (!nextDestination) {
      showTooltipFor(searchRouteButton, ROUTE_REQUIRED_MESSAGE);
      return;
    }

    setSelectedDestination(nextDestination);
    goTo("screen-route");
  });
}

if (loginPassword) {
  loginPassword.addEventListener("keydown", (event) => {
    if (event.key === "Enter") handleLogin("user");
  });
}

if (loginEmail) {
  loginEmail.addEventListener("input", hideLoginFeedback);
}

if (loginPassword) {
  loginPassword.addEventListener("input", hideLoginFeedback);
}

if (sendReportButton) {
  sendReportButton.addEventListener("click", () => {
    const selected = document.querySelector("[data-report].selected");

    if (!selected) {
      sendReportButton.textContent = "Selecciona un tipo de reporte";
      setTimeout(() => {
        sendReportButton.textContent = "Enviar reporte";
      }, 1600);
      return;
    }

    const reportType = selected.dataset.report;
    if (reportSuccess) {
      reportSuccess.textContent = `Reporte "${reportType}" enviado en modo demo.`;
      reportSuccess.classList.remove("hidden");
    }

    sendReportButton.textContent = "Reporte enviado";
    setTimeout(() => {
      sendReportButton.textContent = "Enviar reporte";
    }, 1800);
  });
}

updateUserUI();
updateDestinationUI();

if (session) {
  goTo("screen-home");
} else {
  goTo("screen-splash");
}
