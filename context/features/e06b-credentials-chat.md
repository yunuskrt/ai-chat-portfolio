# E06b — Credentials in Chat

## Status

Completed

## Goals

The chat, the labels and the AI follow whatever certificates and badges exist. Each comes back with no code change when its first entry is added.

- **Credentials states** (`src/lib/content/derived.ts`):
  - `CredentialsState` grows to `'education' | 'certificates' | 'badges' | 'all'`; `getCredentialsState` takes `{ certificates, badges }`
  - `credentialsLabelKey(id, state)` maps each state to its message key: `credentialsEducation`, `credentials`, `credentialsBadges` or `credentialsAll`
  - `useArtifactTitle`, the `Workspace` prop, `PageNav` and `Everything` keep their shape and pass the badges along
- **Conditions** (`schemas.ts` `CONTENT_CONDITIONS`, `chat-derive.ts` `meetsCondition`): `'badges'` is true when a badge exists
- **Badges intent** (`src/content/chat.json`, right after `credentials`):
  - `id: "badges"`, `artifact: "credentials"`, `when: "badges"`, `slash: "/badges"`, `chipLabel` (copy below), `chipOrder: 5`; `contact` moves to 6
  - keywords: EN `badge`, `badges`; TR `rozet`, `rozetler`, `rozetlerin`, `badge`; FR `badge`, `badges`
  - steps: `search_knowledge("badges")`, `read("badges.json")`, `render("credentials.tsx")`
  - citations: `credentials#badges`; follow-ups: credentials, projects, contact
  - follows from it, with no extra code:
    - the chip, `/badges` in the slash menu and `/help`, and the matcher all hide while no badge exists
    - typing `/badges` meanwhile gets the fallback
- **Credentials intent:** the chip and the reply keep following certificates only (Education / Certificates and education); badges have their own chip. Its `certificates` variant is unchanged
- **AI** (`src/lib/agent/`):
  - `knowledge.ts`: `SECTION_IDS` gains `badges` after `certificates`. `readSection` leaves out `image` and `pdf` paths for both, and an empty list leaves the section out, as today
  - `prompt.ts`: `TOPICS` gains `['badges', 'badges']`
  - `show_artifact` already takes the anchors from `getArtifactAnchors`, so the model can cite one certificate or badge by its id (from E06a)
- **Docs:**
  - `context/project-overview.md`:
    - § C: `/badges` in the command list, shown only while a badge exists
    - § Data Models: the `'badges'` `Condition`
    - § F: the Credentials title follows the four states
  - `context/theme.md` § Empty content: the title states, and `/badges` with its chip
- **Tests:**
  - **`getCredentialsState`:** all four states; `credentialsLabelKey` for each state; every key exists in EN, TR and FR, in both namespaces
  - **`meetsCondition('badges')`:** false with none, true with one
  - **The real `chat.json`:**
    - the badges intent and `/badges` resolve only with a badge, both in `listCommands` and in `listChips`
    - `matchInput('/badges')` gives the fallback without a badge
    - the "names no portfolio fact" guard still passes
  - **Knowledge:** a `badges` section only with a badge; no `image` or `pdf` in what `readSection` returns; the system prompt names badges only with one

## Content

UI copy added to `messages/{en,tr,fr}.json` (TR and FR are drafts to review):

| Key                                          | EN                                  | TR                                | FR                                   |
| -------------------------------------------- | ----------------------------------- | --------------------------------- | ------------------------------------ |
| `workspace.artifacts.credentialsBadges`      | Badges and education                | Rozetler ve eğitim                | Badges et formation                  |
| `workspace.artifacts.credentialsAll`         | Certificates, badges and education  | Sertifikalar, rozetler ve eğitim  | Certificats, badges et formation     |
| `artifacts.everything.nav.credentialsBadges` | Credentials                         | Belgeler                          | Diplômes                             |
| `artifacts.everything.nav.credentialsAll`    | Credentials                         | Belgeler                          | Diplômes                             |

`chat.json`, the badges intent:

| Field     | EN                                                                  | TR                                                              | FR                                                                     |
| --------- | ------------------------------------------------------------------- | --------------------------------------------------------------- | ---------------------------------------------------------------------- |
| chipLabel | Badges                                                              | Rozetler                                                        | Badges                                                                 |
| reply     | Here are my badges, with what each one proves and the skills behind it. | İşte rozetlerim; her birinin neyi kanıtladığı ve arkasındaki yetenekler. | Voici mes badges, avec ce que chacun atteste et les compétences associées. |

## Notes

- Scope: the labels, the chat and the AI for badges. E05 (topic answers that cite across sections) is not built here; it can cite certificates and badges by id once it exists
- Depends on: E06a
- Decisions:
  - asked before writing: the order certificates → badges → education (E06a), and badges have their own chip and `/badges` (from the brief)
  - settled here: the credentials chip stays about certificates and education, so two chips never name badges
- Constraints:
  - `chat.json` names no fact: no issuer or badge name in keywords or replies (31a)
  - every text in EN, TR and FR
  - chips wrap or scroll, never overflow (7 chips once a badge exists)
- Out of scope: the credentials chip mentioning badges, and combined-condition variants
- Verification:
  - `npm test`, `npm run lint`, `npm run build`
  - with no badge: no Badges chip, `/badges` absent from the menu and `/help`, and the titles unchanged
  - add one temporary badge, then one certificate, locally (not committed). Each time check the canvas header, sheet, card, chat-only preview, slash menu, `/help`, Show everything nav, the Badges chip and its answer, and a typed question to the model about badges
  - EN, TR and FR, light and dark, at 375px and 1280px

**Deviations recorded during implementation:**

- `CredentialsStateContext` defaults to `'all'` instead of `'certificates'`: dev previews keep the full title, which now names badges too
- The test that rejected an unknown condition used `badges`, which is now valid; it uses `skills` instead
- In the `all` state, `/certs` and `/badges` share one description in the slash menu and `/help` ("Certificates, badges and education"), because a command shows its artifact's title. The spec keeps `useArtifactTitle` as it is, so this stays
- Verified with a temporary badge (made from the profile photo with `cwebp`), then a temporary certificate (made with `npm run credential-image` from `public/cv.pdf`), both removed afterwards. A typed French question to the model read `badges.json` and cited the badge by its id
