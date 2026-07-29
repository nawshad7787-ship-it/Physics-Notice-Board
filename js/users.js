/**
 * User management (CR-only UI)
 * - allowedEmails: who may use the site after Google login
 * - crEmails: who gets CR role
 * Stored in localStorage so you manage from the web, not Cloud Console.
 *
 * Note: While Google OAuth app is in "Testing", users must ALSO be
 * Test users in Google Cloud once. After that, this list controls access.
 */

const USERS_KEY = "phys_users_config";

/** These CR emails can never be removed from the CR list */
const PERMANENT_CRS = ["nawshad7787@gmail.com"];

function defaultUsersConfig() {
  const cr = (typeof CR_EMAILS !== "undefined" ? CR_EMAILS : []).map(e => e.toLowerCase());
  const permanent = (typeof PERMANENT_CRS !== "undefined" ? PERMANENT_CRS : ["nawshad7787@gmail.com"]).map(e => e.toLowerCase());
  const crEmails = [...new Set([...permanent, ...cr])];
  return {
    // empty allowlist = allow any signed-in Google user
    allowlistEnabled: false,
    allowedEmails: [],
    crEmails
  };
}

function loadUsersConfig() {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (raw) {
      const cfg = JSON.parse(raw);
      // merge defaults
      const d = defaultUsersConfig();
      const permanent = (typeof PERMANENT_CRS !== "undefined" ? PERMANENT_CRS : ["nawshad7787@gmail.com"]).map(e => e.toLowerCase());
      let crEmails = Array.isArray(cfg.crEmails) && cfg.crEmails.length
        ? cfg.crEmails.map(e => e.toLowerCase().trim()).filter(Boolean)
        : d.crEmails;
      crEmails = [...new Set([...permanent, ...crEmails])];
      return {
        allowlistEnabled: !!cfg.allowlistEnabled,
        allowedEmails: Array.isArray(cfg.allowedEmails)
          ? cfg.allowedEmails.map(e => e.toLowerCase().trim()).filter(Boolean)
          : d.allowedEmails,
        crEmails
      };
    }
  } catch (_) {}
  return defaultUsersConfig();
}

function saveUsersConfig(cfg) {
  localStorage.setItem(USERS_KEY, JSON.stringify(cfg));
}

function normalizeEmail(email) {
  return (email || "").toLowerCase().trim();
}

function isEmailAllowed(email) {
  const cfg = loadUsersConfig();
  const e = normalizeEmail(email);
  if (!e) return false;
  if (!cfg.allowlistEnabled) return true;
  return cfg.allowedEmails.includes(e);
}

function isEmailCR(email) {
  const cfg = loadUsersConfig();
  return cfg.crEmails.includes(normalizeEmail(email));
}

function addAllowedEmail(email) {
  const cfg = loadUsersConfig();
  const e = normalizeEmail(email);
  if (!e || !e.includes("@")) throw new Error("Invalid email");
  if (!cfg.allowedEmails.includes(e)) cfg.allowedEmails.push(e);
  saveUsersConfig(cfg);
  return cfg;
}

function removeAllowedEmail(email) {
  const cfg = loadUsersConfig();
  const e = normalizeEmail(email);
  cfg.allowedEmails = cfg.allowedEmails.filter(x => x !== e);
  saveUsersConfig(cfg);
  return cfg;
}

function addCREmail(email) {
  const cfg = loadUsersConfig();
  const e = normalizeEmail(email);
  if (!e || !e.includes("@")) throw new Error("Invalid email");
  if (!cfg.crEmails.includes(e)) cfg.crEmails.push(e);
  // CRs should also be allowed
  if (!cfg.allowedEmails.includes(e)) cfg.allowedEmails.push(e);
  saveUsersConfig(cfg);
  return cfg;
}

function removeCREmail(email) {
  const cfg = loadUsersConfig();
  const e = normalizeEmail(email);
  const permanent = (typeof PERMANENT_CRS !== "undefined" ? PERMANENT_CRS : ["nawshad7787@gmail.com"]).map(x => x.toLowerCase());
  if (permanent.includes(e)) {
    throw new Error("This is the permanent primary CR and cannot be removed.");
  }
  // keep at least one CR
  if (cfg.crEmails.length <= 1 && cfg.crEmails.includes(e)) {
    throw new Error("You must keep at least one CR");
  }
  cfg.crEmails = cfg.crEmails.filter(x => x !== e);
  saveUsersConfig(cfg);
  return cfg;
}

function isPermanentCR(email) {
  const permanent = (typeof PERMANENT_CRS !== "undefined" ? PERMANENT_CRS : ["nawshad7787@gmail.com"]).map(x => x.toLowerCase());
  return permanent.includes(normalizeEmail(email));
}

function setAllowlistEnabled(on) {
  const cfg = loadUsersConfig();
  cfg.allowlistEnabled = !!on;
  saveUsersConfig(cfg);
  return cfg;
}
