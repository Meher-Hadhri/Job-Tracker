const API_BASE = "XXXXX";

const state = {
  lang: localStorage.getItem("lang") || "en",
  theme: localStorage.getItem("theme") || "light",
};

document.documentElement.dataset.theme = state.theme;

const dict = {
  en: {
    loginTitle: "Welcome back",
    loginSubtitle: "Login to manage your job applications.",
    loginBtn: "Login",
    registerTitle: "Create your account",
    registerSubtitle: "Secure login, private data, simple tracking.",
    registerBtn: "Register",
    haveAccount: "Already have an account?",
    noAccount: "No account?",
    goLogin: "Login",
    goRegister: "Register",
    appTitle: "Job Tracker",
    secureSession: "Secure Session",
    logout: "Logout",
    welcome: "Welcome",
    addApplication: "Add Application",
    myApplications: "My Applications",
    company: "Company",
    role: "Role",
    status: "Status",
    date: "Date",
    link: "Link",
    notes: "Notes",
    add: "Add",
    save: "Save",
    delete: "Delete",
    open: "Open",
    none: "—",
    loading: "Loading…",
    noApps: "No applications yet. Add your first one above 👆",
    adding: "Adding…",
    added: "Added ✅",
    saved: "Saved ✅",
    deleted: "Deleted ✅",
    confirmDelete: "Delete this application?",
    loggingIn: "Logging in…",
    creatingAccount: "Creating account…",
  },
  fr: {
    loginTitle: "Bon retour",
    loginSubtitle: "Connecte-toi pour gérer tes candidatures.",
    loginBtn: "Connexion",
    registerTitle: "Créer un compte",
    registerSubtitle: "Connexion sécurisée, données privées, suivi simple.",
    registerBtn: "Créer",
    haveAccount: "Déjà un compte ?",
    noAccount: "Pas de compte ?",
    goLogin: "Connexion",
    goRegister: "Créer un compte",
    appTitle: "Suivi Candidatures",
    secureSession: "Session sécurisée",
    logout: "Déconnexion",
    welcome: "Bienvenue",
    addApplication: "Ajouter une candidature",
    myApplications: "Mes candidatures",
    company: "Entreprise",
    role: "Poste",
    status: "Statut",
    date: "Date",
    link: "Lien",
    notes: "Notes",
    add: "Ajouter",
    save: "Enregistrer",
    delete: "Supprimer",
    open: "Ouvrir",
    none: "—",
    loading: "Chargement…",
    noApps: "Aucune candidature. Ajoute la première ci-dessus 👆",
    adding: "Ajout…",
    added: "Ajouté ✅",
    saved: "Enregistré ✅",
    deleted: "Supprimé ✅",
    confirmDelete: "Supprimer cette candidature ?",
    loggingIn: "Connexion…",
    creatingAccount: "Création du compte…",
  },
};

function t(key) {
  return (dict[state.lang] && dict[state.lang][key]) || dict.en[key] || key;
}

function toggleTheme() {
  state.theme = state.theme === "light" ? "dark" : "light";
  localStorage.setItem("theme", state.theme);
  document.documentElement.dataset.theme = state.theme;
}

function toggleLang() {
  state.lang = state.lang === "en" ? "fr" : "en";
  localStorage.setItem("lang", state.lang);
  location.reload();
}

async function api(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

async function requireLoggedInOrRedirect() {
  try {
    await api("/api/auth/me");
    return true;
  } catch {
    window.location.href = "login.html";
    return false;
  }
}

function esc(s) {
  return String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function badgeClass(status) {
  const s = (status || "").toLowerCase();
  if (s === "interview") return "badge interview";
  if (s === "rejected") return "badge rejected";
  if (s === "offer") return "badge offer";
  return "badge applied";
}

function isClickableUrl(text) {
  const s = (text || "").trim().toLowerCase();
  return s.startsWith("http://") || s.startsWith("https://");
}

window.t = t;
window.toggleTheme = toggleTheme;
window.toggleLang = toggleLang;
window.api = api;
window.requireLoggedInOrRedirect = requireLoggedInOrRedirect;
window.esc = esc;
window.badgeClass = badgeClass;
window.isClickableUrl = isClickableUrl;
