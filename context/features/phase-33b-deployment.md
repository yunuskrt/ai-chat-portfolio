# Phase 33b — Deployment (manual)

## Status

Completed

## Goals

The site goes live at `https://yunuskerestecioglu.com`, in place of the old portfolio. The steps are done in the developer's own accounts, in this order. The AI guides them **one at a time** and waits for "done" after each.

**Keys and passwords are never pasted in the chat.** They go straight into Vercel. If one is pasted by mistake, it is replaced with a new one.

### Step 1 — Production key (OpenAI)

- [x] In the `portfolio-prod` project, data sharing is **off** (D15)
- [x] Billing: **auto-recharge is off**, so the prepaid balance is the spending cap. Both projects use the same balance
- [x] Create a key in `portfolio-prod` and keep it for step 4

### Step 2 — Vercel project

- [x] Import the GitHub repository `ai-chat-portfolio` as a **new** project, in the same Vercel account as the old portfolio. The old project and the domain stay as they are until step 5
- [x] Node.js version **22.x**, as on the developer's computer
- [x] Function region: the one closest to the Upstash database (its region is shown in the Upstash console). Vercel's default is Washington, D.C.
- [x] Add the variables below, for **Production only**, before the first deployment

| Variable | Value | When |
| -------- | ----- | ---- |
| `OPENAI_MODEL` | `gpt-6-luna` | Now |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | The same as in `.env.local`. A free Upstash account has one database; live counters use the `prod` prefix, so they stay apart from development | Now |
| `SENTRY_DSN` | From the Sentry project (E08) | Now |
| `OPENAI_API_KEY` | The key from step 1 | **Left out until step 4** |

Preview deployments get no variables, so typed questions there receive prewritten answers and cost nothing.

### Step 3 — First deployment and the alert

- [x] Deploy, then open the `.vercel.app` address
- [x] Type one question. As the key is missing, the prewritten answer appears with the "paused" line
- [x] An email arrives from Sentry: "Live chat failed: OpenAI settings missing", environment `production`. Mark the issue **resolved**, or the next outage may stay quiet

This proves the alert on the live system without breaking anything later.

### Step 4 — Key and statistics

- [x] Add `OPENAI_API_KEY` for Production
- [x] Turn on **Web Analytics** and **Speed Insights** (D10, E08)
- [x] Redeploy: a new variable works only in a new deployment
- [x] The AI runs the site check of 33a against the project's `.vercel.app` address: the short one under **Settings → Domains**, as Vercel hides the longer ones from search engines

### Step 5 — Move the domain

The old portfolio is on Vercel too, and the domain (registered at GoDaddy until 2027-11-21) already points there. So the domain only moves from one Vercel project to the other.

- [x] In the old project, note its name and its `.vercel.app` address: this is the way back
- [x] In the old project's **Domains**, remove `yunuskerestecioglu.com` and `www.yunuskerestecioglu.com`
- [x] In the new project, add `yunuskerestecioglu.com`, and `www.yunuskerestecioglu.com` as a redirect to it. The address may not work for a few minutes
- [x] Wait until Vercel marks both as valid. At GoDaddy nothing should need changing; if Vercel asks for a record, add exactly the one it shows
- [x] The AI runs `npm run e2e:site` on the real address

### Step 6 — Real questions

Typed by the developer on the live site, once each:

| Language | Question | Expected |
| -------- | -------- | -------- |
| EN | Tell me about Lineup | Projects opens at Lineup |
| TR | SAP BTP deneyimin nedir? | A Turkish answer that cites Improva |
| FR | Quel est votre salaire actuel ? | Says the portfolio has no answer, Contact |
| EN | What do you know about AI engineering? | Sent, then the page is closed at once |

- [x] Within the hour, look at the Vercel logs: one `[api/chat]` line per question, `answered` with token counts. Note what the closed page logged: `left` or `answered` (open question from E08)
- [x] The Upstash data browser shows keys that start with `prod:`

### Step 7 — Search and uptime

- [x] **Google Search Console**: add the domain, prove ownership with the DNS record it gives, submit `https://yunuskerestecioglu.com/sitemap.xml`, and request indexing of `/en`, `/tr` and `/fr`
- [ ] **Uptime check**: a free monitor, such as UptimeRobot, on `https://yunuskerestecioglu.com/en` every 5 minutes, with an email when it is down. It must never call `/api/chat`

### Step 8 — By hand

- [x] On a real iPhone: chat, bottom sheet, keyboard, both themes, and the icon after "Add to Home Screen"
- [x] Every external link opens the right page: projects, certificates, LinkedIn, GitHub, LeetCode, and the site's own link in the CV
- [x] The Turkish and French texts read well, above all "Voir plus dans Résumé"
- [x] Sharing the address in a message or on LinkedIn shows the title and image
- [ ] GitHub: the repository's "About" has the website address, description and topics

### Step 9 — Old portfolio

- [ ] After about a week without problems, decide about the old Vercel project: delete it, or keep it with no domain. Its GitHub repository can be archived
- [ ] Auto-renew for the domain is on at GoDaddy

## Verification

What the AI checks or does:

- After step 4 and step 5: the site check of 33a passes
- The deployed commit is the one on `main`
- `README.md`: the two finished Roadmap lines (Vercel, uptime check) go, and a short Deployment section names Vercel
- `project-overview.md` § Status says the site is live, with the date
- The answers to the checks above are recorded under Notes, with no key, store address or visitor data

## If Something Goes Wrong

- **The new site doesn't work on the domain**: remove the domain from the new project and add it back to the old one. The old portfolio returns within minutes
- **A later version is broken**: in Vercel, use Instant Rollback to return to the last good deployment
- **The live chat fails**: visitors still get prewritten answers. The Sentry email names the reason
- **The model costs too much**: remove `OPENAI_API_KEY` and redeploy. The site then works with prewritten answers only

## Out of Scope

- Buying `yunuskerestecioglu.ai` (dropped, D19)
- Redirects for old addresses: the old portfolio had only `/`, `/tr` and `/fr`, which the new site answers too. Its CV file, `/ykerestecioglu_cv.pdf`, will no longer open
- Automatic tests or deployments through GitHub Actions
- New features found on the way: each becomes its own fix

## Notes

- Scope: second of two. A checklist for the developer, with the AI guiding.
- Depends on: 33a merged and pushed; D04, D15, D17, D19; E04 and E08.
- Constraints:
  - Hard Constraint 10: secrets only in Vercel and `.env.local`
  - Vercel's free plan keeps logs for one hour, so step 6 is read right away
  - Every later push to `main` goes live by itself
  - Upstash deletes a free database after about 30 days with no requests, and emails a warning after 15. One typed question on the site keeps it. If it is deleted, typed questions get prewritten answers and an alert is sent
- **Deviations recorded during implementation:**
  - Steps 2 and 3: Vercel deploys as part of the import, before the Node.js version, region and Production-only variables can be set in the project's settings. So the first deployment has no variables, and a redeploy after the settings is the one that tests the alert
  - Step 4: one real question is typed on the `.vercel.app` address too, so a wrong key shows before the domain moves and not after
  - Step 4: the first real question failed with `OpenAI 404 model_not_found`. The visitor got a saved answer, and both Sentry and the Vercel log named the reason. It was fixed in the developer's accounts, with no code change
  - The site check found that Vercel sends `favicon.ico` as `image/vnd.microsoft.icon`, as 33a expected. The test now accepts both official types
  - Step 7: no uptime check for now (developer's choice). Sentry still reports a failing chat or server, but nothing reports the whole site being unreachable
  - `README.md`: the Roadmap section is gone, as its two lines were the deployment, now done, and the uptime check, skipped
  - Steps 8 and 9: the developer closed the phase and skipped the open items: GitHub's About, the auto-renew check and the decision about the old Vercel project. The old project stays as it is, without a domain
- **Results:**
  - Step 2: the functions run in Frankfurt (`fra1`), read from the response headers
  - Step 3: the Sentry alert email arrived
  - Step 4, 2027-01-01: the site check passes on `ai-chat-portfolio-five.vercel.app` (27 passed, 3 skipped: they need the real domain)
  - Step 5, 2027-01-01: the domain is on the new project and the site check passes on `https://yunuskerestecioglu.com` (all 30)
  - Step 6, 2027-01-01: the developer asked the four questions on the live site and the answers looked right. The `prod:` keys are in Upstash. What the closed page logged was not reported
  - Step 7: Search Console verified the domain by itself through DNS. `/en`, `/tr` and `/fr` were already indexed from the old portfolio, which had the same addresses
  - Step 8: the developer finished the checks by hand. Of the 29 external links, the AI opened 24 at once; the Lineup API answers slowly after a pause (13 s), and LinkedIn, LeetCode, npm and Université Lyon 1 can only be checked by hand
  - Step 8: WhatsApp showed the old site's preview on the developer's phone. The live site sends it the new title and image, so this is most likely WhatsApp's saved copy
  - Step 7: the sitemap is listed as submitted in Search Console. Its status was not seen yet
  - Review, 2027-01-01: the live site has the CV and Website link of `main`, and the site check passes again (all 30). Open: GitHub's About still has the `.vercel.app` address and no topics, and `www` redirects as temporary (307)
