# Cloud sync setup (Firebase) for Kwibo Pals

This turns on **Family sync**: a grown-up makes a family account (email + password), and the kids' players, pictures, ages, PIN locks, scorecards and best puzzle times follow the kids to other phones and iPads.

Until you finish these steps the app behaves exactly as before: local only, no cloud screens, no Firebase code loaded. You can merge the code first and set this up whenever you like.

You do **not** need to install anything. About 20 minutes in two browser tabs: the Firebase console and GitHub.

---

## Part A. Firebase console

Use a **new** Firebase project, separate from your finance app (Kwillit) project, so kids' data and finance data never share a project, billing line or permissions.

1. Go to https://console.firebase.google.com and sign in with your Google account.
2. Click **Create a project** (or **Add project**). Name it **kwibo-pals**. Accept the terms.
3. When asked about Google Analytics, switch it **off**. This app has no analytics, and the privacy page says so. Click **Create project** and wait, then **Continue**.
4. **Turn on sign-in.** Left menu: **Build > Authentication > Get started**. Under **Sign-in method** choose **Email/Password**, switch **Enable** on (leave "Email link (passwordless)" off), **Save**.
5. **Create the database.** Left menu: **Build > Firestore Database > Create database**.
   - Choose **Production mode** (locked down; our rules in step 8 open exactly what is needed).
   - **Location:** pick the region closest to your family and keep it. For a US family `nam5 (United States)` (multi-region) or `us-east1`/`us-central1` (single region) is fine.
   - Multi-region (e.g. `nam5`, `eur3`) keeps copies in several places: more resilient, slightly dearer. A single region is cheaper and plenty for a family app. **You cannot change the location later.** Kids' data stays in the region you pick; if you expect European users, `eur3` or a single EU region is the safer choice.
   - Click **Enable**.
6. **Register the web app.** Project **Overview** (home icon, top left) > click the **`</>`** (Web) icon > App nickname **Kwibo Pals web** > leave "Firebase Hosting" **unticked** > **Register app**.
7. Firebase now shows a block of code with `const firebaseConfig = { apiKey: "...", authDomain: "...", projectId: "...", ... }`. **Copy those six values** into `js/cloud-config.js` in the repo (see Part B). This config is public by design (it only says *which* project to talk to; the rules and sign-in protect the data), so it is fine to commit. Do **not** paste anything from "Service accounts" or any private key anywhere.
8. **Publish the security rules.** Firestore Database > **Rules** tab. Delete what is there, paste the entire contents of `firestore.rules` from the repo root, click **Publish**. (Or with the Firebase CLI: `firebase deploy --only firestore:rules`.) Do the test plan below at least once.
9. **Allow your website to sign in.** Authentication > **Settings** > **Authorized domains** > **Add domain**: add `kwibo.kwillit.com`. `localhost` is normally listed already; if not, add it too. Without this, sign-in fails with "unauthorized domain".
10. *(Optional but recommended later)* **App Check**: Build > App Check > register the web app with **reCAPTCHA Enterprise** (or v3), then enforce for Firestore and Authentication once it works. It makes it harder for other sites to use your project quota. It needs a small code change to send the App Check token, so treat it as a follow-up task.
11. **Budget alert.** Google Cloud console (https://console.cloud.google.com, same project) > **Billing > Budgets & alerts > Create budget**, e.g. $5 a month with alerts at 50% and 100%. The free Spark plan needs no card; this app should stay well inside the free quota for a family. A budget alert is still wise if you ever upgrade the project to Blaze.
12. In **Authentication > Templates** you may edit the password reset email text and sender name (to say "Kwibo Pals"). The note in `PROJECT_NOTES.md` about Firebase email template editing being unavailable on your other project may apply here too; the default email works fine.

## Part B. Switch it on in the code

1. Open `js/cloud-config.js`.
2. Paste the values from step 7 into `firebaseConfig` and change `export const enabled = false;` to `true`.
3. Commit and push. (While testing, do this on the `cloud-sync` branch. GitHub Pages only deploys `main`, so the live site is untouched until you merge.)
4. After the deploy (about a minute) open https://kwibo.kwillit.com, hard refresh, and you should see a small **Family sync** button on the "Who's playing?" screen and at the bottom of the home screen.

## Part C. Test with two browsers

1. Browser 1 (e.g. Chrome): open the site, make a player (say "Test1", PIN 123) and a grown-up code. Tap **Family sync**, enter the grown-up code, **Create a family account**, tick both boxes, use your email and a password, then tick the player and **Upload**. The little dot shows **Synced**.
2. Browser 2 (a different browser, or a private window, or your phone): open the site. Tap **Family sync > Sign in to my family**. "Test1" appears on the picker with the same picture. Tap it and enter the PIN.
3. In browser 1 change Test1's age or picture. In browser 2 switch tabs or tap **Family sync > Sync now**: the change appears.
4. Turn on airplane mode in browser 2, make a change (the dot says **Offline**), turn it off: it uploads by itself.
5. Cleanup: **Family sync > Delete family account and all data**. In the Firebase console, **Authentication > Users** and **Firestore > Data** should now be empty.

Handy: the Firebase console shows `families/{uid}` with a `kids` and `scores` collection. If something fails, open the browser's developer console: "permission-denied" means the rules were not published or the data shape was rejected.

## Rules test plan (not yet run)

`firestore.rules` was written carefully but **has not been run against the Firebase emulator** (not available where it was written). The app's own test (`tests/cloud.test.js`) uses a fake backend that mirrors the field checks, but that is **not** a rules test. Before launch, run these, either in the console's **Rules playground** or with `firebase emulators:start --only firestore` and `@firebase/rules-unit-testing`:

| # | As | Action | Expect |
|---|---|---|---|
| 1 | no auth | read/write `families/u1` | denied |
| 2 | uid `u2` | read/write `families/u1`, `families/u1/kids/x`, `families/u1/scores/x` | denied |
| 3 | uid `u1` | create `families/u1` with `createdAt`, `consent{at,version,adult:true}`, `kidIds:[]` | allowed |
| 4 | uid `u1` | same but `consent.adult:false`, or missing `consent`, or an extra field | denied |
| 5 | uid `u1` | batch: set `kids/a1` (valid) + update family `kidIds:[a1]` | allowed |
| 6 | uid `u1` | set `kids/a1` alone without `a1` in `kidIds` | denied |
| 7 | uid `u1` | kid with name 13 chars, age 3 or 13, pinLen 5, unknown field `email`, `id` different from the doc id | each denied |
| 8 | uid `u1` | family update making `kidIds` 9 long | denied |
| 9 | uid `u1` | update family changing `createdAt` or `consent` | denied |
| 10 | uid `u1` | `scores/a1~robo` with a1 in kidIds; `scores/zz~robo` with zz not in kidIds; key with `/` or capitals | allowed; denied; denied |
| 11 | uid `u1` | delete own kid, own score, own family | allowed |
| 12 | uid `u1` | read/write `families/u1/other/x` or any path outside `families/` | denied |

If a rule is too strict for real data (for example a theme name we add later), edit `firestore.rules` and the matching fake-backend check in `tests/cloud.test.js` together.

## What the app stores

```
families/{uid}                {createdAt, consent:{at, version, adult:true}, kidIds:[...], parent:{salt, hash, u}}
families/{uid}/kids/{kidId}   {id, name, av, age, salt, pinHash, pinLen, q?, aHash?, theme?, wins, played, best:{"slide_easy":42,...}, created, updatedAt}
families/{uid}/scores/{pair}  {since, games:{tictactoe:{w:{kidA:2,kidB:1}, d:0}}, u}      pair = "kidA~kidB" or "kidA~robo"
```

`{uid}` is the grown-up's Firebase user id. `kidIds` is a list kept next to the kids so the rules can cap a family at **8 kids** and check score keys.

Sync rules of thumb: each document is **last write wins** by `updatedAt`; best times keep the **lowest**; win and game counts keep the **highest**. The phone or iPad always plays from its own saved copy, so a bad connection never blocks a game.

## Security and privacy notes (read before launch)

- **PINs are a convenience lock for kids, not strong security.** A 3 or 4 number PIN has only 1,000 to 10,000 possibilities. The salted hashes live in the family's own document, readable only by the signed-in grown-up, but anyone who gets into the grown-up's account could read the hashes and guess the PINs offline. The account password (with Firebase's own protections) is the real lock. Do not reuse a kid's PIN anywhere important.
- The **grown-up code** gates the Family sync screens on a shared device. It is a speed bump for children, not protection against a determined person.
- The cloud holds: grown-up email, kid nickname, avatar choice, age, hashes, counts, scores, best times, consent time. No photos, no real names (the screen asks for nicknames), no location, no free-text chat.
- **Children's privacy law.** This app is aimed at children under 13, so laws such as **COPPA (US)** and **GDPR-K / GDPR Article 8 (EU/UK)** apply once any personal data leaves the device. The design tries to fit: cloud is optional, only a parent or guardian can create the account (adult tick-box with a recorded consent time and version), data is minimal, nicknames not names, no ads or analytics, no third-party sharing, easy delete and export. A tick-box is *not* always "verifiable parental consent" under COPPA; collecting a parent's email and using it for an account that the parent creates themselves is the lightest route, but that is a legal judgment.
- **Ask a lawyer to review before launch:** (1) `privacy.html` wording, (2) whether the consent step is enough for the countries you will serve, (3) whether you need a data-processing agreement with Google (Firebase has standard terms; check "Data Processing and Security Terms"), (4) data location (single region versus multi-region), (5) retention (accounts that are never used: decide whether to delete after N months), (6) an app-store "kids category" review if you ever publish this as a store app, (7) a named contact and address for privacy requests (`support@kwillit.com` is a placeholder).
- The Firebase web config is not a secret. The protections are `firestore.rules`, Authentication, authorized domains and (optionally) App Check.
- Cost: reads happen on app start, on tab focus (not more than every 4 seconds) and after sign-in; writes happen when something changes (debounced). A family is a few dozen documents, so usage should be a tiny fraction of the free quota.
