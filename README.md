# AI Chat Portfolio

An AI agent that answers questions about my work, built with Next.js, TypeScript and the OpenAI API for recruiters and curious visitors.

![Next.js 16](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs)
![React 19](https://img.shields.io/badge/React-19-20232A?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-0F172A?logo=tailwindcss)

## Overview

A scrolling portfolio makes visitors hunt for what they need, and a plain chatbot can make things up. This full-stack app puts a **Large Language Model (LLM)** agent in front of my portfolio: it uses **tool calling** to read validated content, streams a short answer and opens the matching section beside the chat. When the model fails or a usage limit is reached, prewritten answers take over.

## Demo

Website: [yunuskerestecioglu.com](https://yunuskerestecioglu.com)

![The chat answers a question about AI projects while the Projects section is open beside it](context/docs/demo.png)

## Features

- **Runs an AI agent** with **tool calling** on the OpenAI Responses API, with a cap on steps, output tokens and time per answer.
- **Grounds every model answer** in the portfolio content to reduce **hallucinations**. The server checks each citation before it is shown.
- **Streams responses** and the agent's real steps to the browser as newline-delimited JSON (NDJSON).
- **Controls cost and abuse** with **rate limiting** per visitor and for the whole site, counted in **Upstash Redis**.
- **Falls back** to a prewritten intent matcher, so visitors still get a reply when the model is unavailable.
- **Reports each outcome** with latency and token usage in structured logs, and sends error alerts to Sentry without visitor text or IP addresses.
- **Serves static pages** in English, Turkish and French, with a **responsive**, **accessible** interface in light and dark.

## Tech Stack

| Layer         | Technologies                                                                      |
| ------------- | --------------------------------------------------------------------------------- |
| Frontend      | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Base UI, next-intl |
| Backend       | Next.js Route Handler, Node.js, Zod validation, streaming HTTP API                |
| AI / LLM      | OpenAI API (Responses API), AI agent, tool calling, prompt engineering            |
| Data          | Upstash Redis (rate limit counters), JSON content validated at build time         |
| Observability | Structured logs, Sentry alerts, Vercel Web Analytics, Vercel Speed Insights       |
| Testing       | Vitest, Playwright, axe-core                                                      |
| Code quality  | ESLint, Prettier                                                                  |

## Architecture

```mermaid
flowchart LR
  UI["Chat UI"] -->|typed question| API["POST /api/chat"]
  API --> Limits[("Upstash Redis<br/>rate limits")]
  API --> Agent["Agent loop"]
  Agent <-->|tool calls| LLM["OpenAI API"]
  Agent --> Content["Portfolio content<br/>JSON + Zod"]
  API -->|NDJSON stream| UI
  UI -->|chips, commands, errors| Matcher["Prewritten answers"]
```

- The model gets two tools: `read_section` returns facts, and `show_artifact` opens a section with its citations.
- The endpoint is the only runtime backend. The portfolio pages use Static Site Generation (SSG).

## Getting Started

**Prerequisites:** Node.js 22 (22.12 or later) or 24, npm, and an OpenAI API key for live answers.

```bash
git clone https://github.com/yunuskrt/ai-chat-portfolio.git
cd ai-chat-portfolio
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. Without an API key the site still runs and gives prewritten answers.

| Variable                   | Purpose                                                   |
| -------------------------- | --------------------------------------------------------- |
| `OPENAI_API_KEY`           | Calls the model                                           |
| `OPENAI_MODEL`             | Model name                                                |
| `UPSTASH_REDIS_REST_URL`   | Rate limit store; required for live answers in production |
| `UPSTASH_REDIS_REST_TOKEN` | Token for the rate limit store                            |
| `SENTRY_DSN`               | Error alerts through Sentry (optional)                    |

All variables are server-only. In development, the counters stay in memory when Upstash is not set.

For a production build, run `npm run build`, then `npm run start`.

## Usage

- Type a question, such as "What do you know about AI engineering?".
- Type `/` to list the commands, such as `/projects`, `/experience` and `/cv`.
- Choose "Show everything" to read the whole portfolio without chatting.

## Project Structure

```text
messages/          UI text in English, Turkish and French
e2e/               Playwright tests
context/           Project spec, feature specs and coding standards
src/
  app/             Pages and the POST /api/chat endpoint
  components/      Chat, workspace and portfolio sections
  content/         Portfolio facts and prewritten answers (JSON)
  hooks/           React hooks that drive the chat
  lib/agent/       Agent loop, tools, prompt, rate limits, alerts
  lib/chat/        Chat state reducer and intent matcher
  lib/content/     Zod schemas and content loader
```

## Testing

| Check               | Command            | Covers                                                               |
| ------------------- | ------------------ | -------------------------------------------------------------------- |
| Unit tests          | `npm test`         | Agent, chat logic, rate limits and content with Vitest               |
| End-to-end tests    | `npm run e2e`      | Desktop, mobile and accessibility with Playwright and a mocked model |
| Live LLM evaluation | `npm run e2e:live` | Views and citations chosen by the real model (uses paid tokens)      |
| Deployed site check | `npm run e2e:site` | Domain, page tags, files and endpoint of the live site               |
| Lint                | `npm run lint`     | ESLint rules                                                         |

Install the test browsers once with `npx playwright install chromium webkit`.

## Deployment

The site runs on Vercel, and every push to `main` goes live. Production has its own OpenAI key, and the variables above are set for production only, so preview deployments give prewritten answers. After a release, `npm run e2e:site` checks the live site.

## License and Author

© Yunus Kerestecioglu. All rights reserved. The code and content may not be reused without permission.

[GitHub](https://github.com/yunuskrt) · [LinkedIn](https://www.linkedin.com/in/yunuskerestecioglu) · [Portfolio](https://yunuskerestecioglu.com)
