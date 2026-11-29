/* GoPlan: Microsoft sign-in settings.
   Fill in clientId (and tenantId if you have it) after registering the app in Microsoft Entra ID.
   See SETUP-MICROSOFT-LOGIN.md. While clientId is empty, only the demo account works. */
window.GP_AUTH_CONFIG = {
  // Application (client) ID from the Entra app registration, e.g. "1a2b3c4d-...."
  clientId: "",
  // "common" = work/school AND personal Microsoft accounts (matches the registration choice in the setup guide).
  // Use the university's Directory (tenant) ID instead if the app is registered as single-tenant in AUI's directory.
  tenantId: "common",
  // Only these email domains may sign in. Leave empty [] to allow any organization account.
  allowedDomains: [], // set to ["aui.ma"] to allow university accounts only
  // Must match a Redirect URI registered for the app (Single-page application platform).
  // Default: the address this page is served from, e.g. http://localhost:5500/ or https://goplan.vercel.app/
  redirectUri: window.location.origin + window.location.pathname.replace(/index\.html$/, ""),
  scopes: ["openid", "profile", "email", "User.Read"]
};

/* GoPlan feature flags.
   flowchart: shows the "List view / Flowchart view" switch on the Planner page. Set to false to roll back.
   flowchartUsers: test with a few students first: list their university emails, e.g. ["a.student@aui.ma"].
     Leave empty [] to give the flowchart to everyone. flowchartDemo: the demo account always sees it unless false.
   For testing on one browser: add ?flowchart=1 (force on) or ?flowchart=0 (force off) to the address. */
window.GP_FEATURES = {
  flowchart: true,
  flowchartUsers: [],
  flowchartDemo: true
};

/* Who can open the University view (course demand, semester-off and exchange rates). Nobody else sees it:
   students only get their own dashboard and planner. These accounts sign in with their university email
   (test sign-in, no password) or, once config.js has a client ID, with Microsoft. Emails are compared in
   lower case. role: "faculty" or "admin" (same access today); name: shown in the profile (optional).
   Note: this is a static site, so the check runs in the browser; a real deployment must enforce it on a server. */
window.GP_STAFF = [
  { email: "h.chakiri@aui.ma", role: "faculty" },
  { email: "r.akkaoui@aui.ma", role: "faculty" },
  { email: "n.sheikh@aui.ma", role: "faculty" },
  { email: "ah.mohammed@aui.ma", role: "faculty" },
  { email: "admin@aui.ma", role: "admin", name: "GoPlan Admin" }
];
