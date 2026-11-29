# Turning on "Sign in with Microsoft" for GoPlan

The code is ready (`auth.js` uses Microsoft's MSAL.js library). It only needs an app registration in Microsoft Entra ID (Azure), and then you paste one ID into `config.js`. Until then, the button shows a short message and the demo account keeps working.

## 1. Register the app (about 5 minutes)

1. Go to https://entra.microsoft.com and sign in.
   - **Best:** ask AUI's IT department to register it in the university's tenant, or to give one of you permission to do so. Students usually can't create app registrations in the university directory.
   - **Hackathon fallback:** use a free personal Azure account (sign up at https://azure.microsoft.com/free with any Microsoft account). This creates your own directory, where you can register apps.
2. Open **Identity > Applications > App registrations > New registration**.
3. Name: `GoPlan`.
4. Supported account types:
   - In AUI's tenant: **Accounts in this organizational directory only**.
   - In your own tenant: **Accounts in any organizational directory (multitenant)**, so @aui.ma accounts can sign in.
5. Redirect URI: choose the platform **Single-page application (SPA)**. For the URL, enter where the site will run, for example `http://localhost:5500/`.
6. Click **Register**.
7. Under **Authentication > Single-page application**, add every other address you'll use, such as your Vercel URL (`https://goplan.vercel.app/`). Each one must match the page address exactly, including the trailing `/`.
8. **API permissions:** `Microsoft Graph > User.Read` is there by default. That is all GoPlan needs. No client secret is needed.

## 2. Put the IDs in `config.js`

From the app's **Overview** page, copy:

| In config.js | Copy from Overview |
|---|---|
| `clientId` | Application (client) ID |
| `tenantId` | Directory (tenant) ID, but **only** if you registered in AUI's tenant. Otherwise leave it as `"organizations"`. |

`allowedDomains: ["aui.ma"]` means that only university accounts get in. Other accounts see "Please sign in with your university account".

## 3. Run it from a real web address

Microsoft sign-in needs a normal web page. It won't work inside a preview frame or from a file you double-click.

- **Locally:** in the `website` folder, run `npx serve -l 5500 .` or `python -m http.server 5500`, then open http://localhost:5500/
- **Online:** deploy the folder to Vercel (or another static host) and add that URL as a redirect URI (step 1.7).

## If something goes wrong

- **"Need admin approval":** AUI's tenant blocks students from consenting to new apps. Ask IT to grant admin consent for GoPlan (it only asks for `User.Read`). Use the demo account for the presentation in the meantime.
- **AADSTS50011 (redirect URI mismatch):** the page address doesn't exactly match a registered redirect URI. Add it under Authentication.
- **Pop-up blocked:** allow pop-ups for the site. GoPlan also tries a full-page redirect instead.
