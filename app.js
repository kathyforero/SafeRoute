const DEMO_USER = {
  name: "Katherine Forero",
  email: "kate@email.com",
  password: "hola123456",
  initials: "KF"
};

const SESSION_KEY = "saferoute-demo-session";
const PUBLIC_SCREENS = new Set(["screen-splash", "screen-login"]);

const screens = document.querySelectorAll(".screen");
const routeTitle = document.getElementById("route-title");
const routeSubtitle = document.getElementById("route-subtitle");
const destinationInput = document.getElementById("destination");
const reportSuccess = document.getElementById("report-success");
const sendReportButton = document.getElementById("send-report");
const loginEmail = document.getElementById("login-email");
const loginPassword = document.getElementById("login-password");
const loginFeedback = document.getElementById("login-feedback");
const reportComment = document.getElementById("report-comment");
const homeMapOverlay = document.querySelector("#screen-home .map-overlay");
const homeMapFab = document.querySelector("#screen-home .map-info-fab");
const routeBadge = document.getElementById("route-badge");
const routeDuration = document.getElementById("route-duration");
const routeRisk = document.getElementById("route-risk");
const routeLoad = document.getElementById("route-load");
const routeMapLabel = document.getElementById("route-map-label");
const routeMapBus = document.getElementById("route-map-bus");
const routeMapCard = document.getElementById("route-map-card");
const routeMidNode = document.getElementById("route-mid-node");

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

function goTo(screenId) {
  const nextScreen = PUBLIC_SCREENS.has(screenId) || session ? screenId : "screen-login";

  screens.forEach((screen) => screen.classList.remove("active"));
  const target = document.getElementById(nextScreen);

  if (target) {
    target.classList.add("active");
    target.scrollTop = 0;
    updateBottomNav(nextScreen);
  }
}

function updateRouteDestination(destination) {
  const cleanDestination = destination?.trim();
  if (!cleanDestination) return;

  if (destinationInput) destinationInput.value = cleanDestination;
  if (routeTitle) routeTitle.textContent = cleanDestination;
  if (routeSubtitle) routeSubtitle.textContent = `Ruta evaluada para ${cleanDestination}`;
}

function setActiveRoute(choice = "safe") {
  const variant = ROUTE_VARIANTS[choice];
  if (!variant) return;

  activeRouteChoice = choice;

  if (routeSubtitle) routeSubtitle.textContent = variant.subtitle;
  if (routeBadge) {
    routeBadge.textContent = variant.badge;
    routeBadge.classList.remove("safe", "warning");
    routeBadge.classList.add(variant.badgeClass);
  }

  if (routeDuration) routeDuration.textContent = variant.duration;
  if (routeRisk) routeRisk.textContent = variant.risk;
  if (routeLoad) routeLoad.textContent = variant.load;
  if (routeMapLabel) routeMapLabel.textContent = variant.mapLabel;
  if (routeMapBus) routeMapBus.textContent = variant.bus;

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
    saveSession({
      name: "Invitado",
      email: "modo-demo@saferoute.app",
      initials: "IN",
      greeting: "Hola, Invitado"
    });
    updateUserUI();
    goTo("screen-home");
    return;
  }

  const email = loginEmail?.value.trim().toLowerCase();
  const password = loginPassword?.value.trim();

  if (email !== DEMO_USER.email || password !== DEMO_USER.password) {
    showLoginFeedback("Usa las credenciales demo de Katherine Forero para ingresar.");
    return;
  }

  saveSession({
    name: DEMO_USER.name,
    email: DEMO_USER.email,
    initials: DEMO_USER.initials,
    greeting: "Hola, Katherine"
  });

  updateUserUI();
  goTo("screen-home");
}

function logout() {
  saveSession(null);
  updateUserUI();
  hideLoginFeedback();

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

function setMapInfoExpanded(expanded) {
  if (!homeMapOverlay || !homeMapFab) return;

  homeMapOverlay.classList.toggle("hidden", !expanded);
  homeMapFab.classList.toggle("hidden", expanded);

  document.querySelectorAll('[data-action="toggle-map-info"]').forEach((button) => {
    button.setAttribute("aria-expanded", String(expanded));
  });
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

  const goButton = event.target.closest("[data-go]");
  if (goButton) {
    const destination = goButton.getAttribute("data-destination");
    if (destination) {
      updateRouteDestination(destination);
    } else if (destinationInput?.value.trim()) {
      updateRouteDestination(destinationInput.value);
    }

    goTo(goButton.dataset.go);
    return;
  }

  const routeChoiceButton = event.target.closest("[data-route-choice]");
  if (routeChoiceButton) {
    setActiveRoute(routeChoiceButton.dataset.routeChoice);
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
setActiveRoute(activeRouteChoice);

if (session) {
  goTo("screen-home");
} else {
  goTo("screen-splash");
}
