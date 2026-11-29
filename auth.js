/* GoPlan: university Microsoft sign-in with MSAL.js (Microsoft Entra ID).
   Exposes window.GoPlanAuth = { init, signIn, signOut, configured }.
   Each call resolves to { ok, user?, error? } where error is a key from i18n.js. */
{
const CFG = window.GP_AUTH_CONFIG || {};
const MSAL_URLS = [
  "https://cdn.jsdelivr.net/npm/@azure/msal-browser@3.27.0/lib/msal-browser.min.js",
  "https://unpkg.com/@azure/msal-browser@3.27.0/lib/msal-browser.min.js"
];
const configured = () => !!(CFG.clientId && CFG.clientId.trim());
let app = null, loading = null;

function loadScript(src) {
  return new Promise((res, rej) => {
    const s = document.createElement("script");
    s.src = src; s.async = true; s.onload = res; s.onerror = rej;
    document.head.appendChild(s);
  });
}
async function loadMsal() {
  if (window.msal) return;
  for (const u of MSAL_URLS) { try { await loadScript(u); if (window.msal) return; } catch (e) {} }
  throw new Error("msal_load");
}
function toUser(acc) {
  const c = acc.idTokenClaims || {};
  const email = (c.preferred_username || c.email || acc.username || "").toLowerCase();
  return { name: c.name || acc.name || email, email, via: "microsoft", tenant: c.tid || acc.tenantId || "" };
}
function domainOk(email) {
  const d = (CFG.allowedDomains || []).map(x => x.toLowerCase());
  return !d.length || d.some(x => email.endsWith("@" + x));
}
async function getApp() {
  if (app) return app;
  if (!loading) loading = (async () => {
    await loadMsal();
    const pca = new window.msal.PublicClientApplication({
      auth: {
        clientId: CFG.clientId.trim(),
        authority: "https://login.microsoftonline.com/" + (CFG.tenantId || "organizations"),
        redirectUri: CFG.redirectUri,
        postLogoutRedirectUri: CFG.redirectUri
      },
      cache: { cacheLocation: "sessionStorage" }
    });
    await pca.initialize();
    app = pca;
    return pca;
  })();
  return loading;
}
async function accept(acc, pca) {
  const user = toUser(acc);
  if (!domainOk(user.email)) {
    try { await pca.clearCache({ account: acc }); } catch (e) {}
    return { ok: false, error: "msWrongDomain" };
  }
  pca.setActiveAccount(acc);
  return { ok: true, user };
}

/* On page load: finish a redirect sign-in, or restore an existing session */
async function init() {
  if (!configured()) return { ok: false };
  try {
    const pca = await getApp();
    const res = await pca.handleRedirectPromise();
    const acc = (res && res.account) || pca.getActiveAccount() || pca.getAllAccounts()[0];
    return acc ? accept(acc, pca) : { ok: false };
  } catch (e) { console.warn("GoPlan sign-in init:", e); return { ok: false, error: e.message === "msal_load" ? "msLoadFailed" : "msFailed" }; }
}

async function signIn() {
  if (!configured()) return { ok: false, error: "msNotConfigured" };
  let pca;
  try { pca = await getApp(); } catch (e) { return { ok: false, error: "msLoadFailed" }; }
  const req = { scopes: CFG.scopes || ["openid", "profile", "User.Read"], prompt: "select_account" };
  try {
    const res = await pca.loginPopup(req);
    return accept(res.account, pca);
  } catch (e) {
    const code = e && e.errorCode;
    if (code === "user_cancelled") return { ok: false, error: "msCancelled" };
    if (code === "popup_window_error" || code === "empty_window_error" || code === "block_iframe_reload") {
      // Popups blocked: fall back to a full-page redirect (does not work inside sandboxed previews)
      try { await pca.loginRedirect(req); return { ok: false, pending: true }; } catch (e2) { return { ok: false, error: "msBlocked" }; }
    }
    console.warn("GoPlan sign-in:", e);
    return { ok: false, error: "msFailed" };
  }
}

async function signOut() {
  if (!app) return;
  const acc = app.getActiveAccount();
  if (!acc) return;
  try { await app.logoutPopup({ account: acc }); }
  catch (e) { try { await app.clearCache({ account: acc }); } catch (e2) {} }
}

window.GoPlanAuth = { init, signIn, signOut, configured };
}
