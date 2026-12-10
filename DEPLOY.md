# Phiamora: deploy to Firebase through GitHub

**How it works**
- **Website code** is stored in GitHub. Every push to `main` automatically deploys to Firebase Hosting.
- **Website content** (text, jobs, popups, images) lives in Firestore and is edited in **/admin**.
- **Publishing** content from /admin is live instantly. Pages that are already open refresh themselves within about 20 seconds, and no redeploy is needed.
- **No passwords or keys are stored in the code.** Admins sign in with Google. The deploy key lives only in GitHub's encrypted secrets.

Everything below is done in a web browser. Nothing needs to be installed on your computer.

---

## 1. Create the Firebase project (free Spark plan)
1. Open https://console.firebase.google.com and click **Create a project**. Use the client's Google account.
2. Google Analytics is optional; you can switch it off.

## 2. Register the web app
1. Open **Project settings** (gear icon) → **General** → **Your apps** → click the **</>** (Web) icon.
2. Give it a nickname such as `phiamora-web`. Leave "Also set up Firebase Hosting" unticked.
3. Keep the config values on screen (`apiKey`, `authDomain`, `projectId`, `appId`). You'll need them in step 6.

## 3. Turn on sign-in
1. Go to **Build → Authentication → Get started → Sign-in method**.
2. Enable **Google**, choose a support email, and click **Save**.
3. *(Optional)* Enable **Email/Password** for anyone who can't use Google.
4. Go to **Settings → Authorized domains** and add `phiamora.com` (and `www.phiamora.com`) once you connect the domain.

## 4. Create the database
1. Go to **Build → Firestore Database → Create database**.
2. Choose **Production mode**.
3. For the location, choose **nam5 (United States)**, since most visitors are in the U.S. This can't be changed later.

## 5. Add yourself as the first admin
1. In **Firestore → Data**, click **Start collection** and name it `admins`.
2. Set the **Document ID** to your email in lowercase, for example `swarnakshu.mandawra@phiamora.com`.
3. Add one field: `email` (string), with the same email address. Click **Save**.

Every later admin is added from inside /admin → **Admins**.

## 6. Put the code on GitHub
1. Create a new repository (private is fine), for example `phiamora-website`.
2. Upload **all** files from this folder, including the hidden `.github` folder.
   - If the web upload skips `.github`: in the repo click **Add file → Create new file**, type `.github/workflows/deploy.yml`, paste in that file's contents and commit.
3. Go to **Settings → Secrets and variables → Actions → Variables** and add four repository variables, using the values from step 2:

   | Name | Value |
   |---|---|
   | `FIREBASE_API_KEY` | apiKey |
   | `FIREBASE_AUTH_DOMAIN` | authDomain |
   | `FIREBASE_PROJECT_ID` | projectId |
   | `FIREBASE_APP_ID` | appId |

   These values are public by design (every Firebase website sends them to visitors). Keeping them as variables just keeps them out of the code.

## 7. Create the deploy key (least privilege)
1. Open https://console.cloud.google.com/iam-admin/serviceaccounts and select the same project.
2. Click **Create service account**, name it `github-deploy`, then **Create and continue**.
3. Grant exactly these roles: **Firebase Hosting Admin**, **Firebase Rules Admin**, **API Keys Viewer**, **Service Usage Consumer**. Click **Done**.
   - If a deploy fails with "missing permission … X", add the role named in the error message to this account and re-run.
4. Open the new account → **Keys → Add key → Create new key → JSON**. A file downloads.
5. In GitHub, go to **Settings → Secrets and variables → Actions → Secrets → New repository secret**. Set the name to `FIREBASE_SERVICE_ACCOUNT`, paste the **entire** file contents as the value, and save.
6. **Delete the downloaded file** from your computer. GitHub keeps the only copy, encrypted.

## 8. Deploy
1. In GitHub, go to **Actions → Deploy to Firebase → Run workflow**. Pushing to `main` also triggers it.
2. The site goes live at `https://<project-id>.web.app` in about a minute.

## 9. First sign-in
1. Open `https://<project-id>.web.app/admin` and choose **Continue with Google**.
2. The admin shows that Firebase has no content yet. Click **Publish now** to load the starting content.
3. From then on, edit anything and click **Publish**. It's live straight away.

## 10. Connect phiamora.com and switch off Netlify
1. In Firebase, go to **Hosting → Add custom domain**, enter `phiamora.com`, and follow the DNS instructions at your domain registrar.
2. Add the domain to **Authentication → Settings → Authorized domains** (step 3).
3. When the Firebase site works on your domain, delete the old Netlify site.

---

## Keeping credentials safe (the easy way)
- **Use Google sign-in.** There is no password to store, share or leak. Turn on **2-Step Verification** for every admin's Google account (myaccount.google.com → Security).
- **One login per person.** Never share an account. Add and remove people in /admin → **Admins**; removal takes effect immediately.
- **The deploy key** exists only as a GitHub secret. Delete the downloaded JSON file, and never paste it anywhere else.
- **If someone leaves or a key may have leaked:**
  1. Remove the person in /admin → Admins.
  2. Delete the old key under Google Cloud → Service accounts → `github-deploy` → Keys, create a new one, and update the GitHub secret.
- **Web3Forms:** if your Web3Forms plan offers it, restrict the form key to your domain in its dashboard.

## Day-to-day
| Change | Where | Live in |
|---|---|---|
| Any text, job, popup, image, setting | /admin → Publish | Immediately (open pages within about 20 seconds) |
| Code or design changes | Push to GitHub `main` | About 1 minute |
| Undo a content change | /admin → History & backup → Load this version → Publish | Immediately |

---

## Option B: keep hosting on Netlify
Content, admin sign-in and the database still use Firebase. Only the web pages are served by Netlify.
1. Do steps 1–5 above (Firebase project, web app, Google sign-in, Firestore, first admin).
2. **Security rules:** in Firebase, go to **Firestore → Rules**, paste the whole contents of `firestore.rules`, and click **Publish**. Repeat this whenever `firestore.rules` changes.
3. **Netlify site:** open your site → **Site configuration → Environment variables**. Add `FIREBASE_API_KEY`, `FIREBASE_AUTH_DOMAIN`, `FIREBASE_PROJECT_ID` and `FIREBASE_APP_ID`, using the values from step 2.
4. **Connect the repo:** link the GitHub repo under **Site configuration → Build & deploy**. `netlify.toml` already sets the publish folder (`public`), the build command and the same security headers as Firebase.
5. **Authorized domains:** add the Netlify domain and phiamora.com in Firebase **Authentication → Settings → Authorized domains**.
6. **GitHub workflow:** don't set the GitHub Firebase variables. The Firebase deploy workflow then skips itself.
7. **Ownership:** use a Netlify account the company owns. If the site sits in someone else's account, you're back to the transfer problem.
