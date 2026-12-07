# Integrating a Custom AI Agent into a Next.js Portfolio

**Gemini · OpenAI (ChatGPT) · Anthropic (Claude), with Next.js App Router + TypeScript**

Prepared: 5 December 2026. SDK usage checked against current docs (Context7) and the providers' pricing pages on that date. Model ids and prices change often, so check them again before you deploy (links in [Appendix A](#appendix-a-sources)).

All TypeScript in this guide type-checks (strict mode) against `@google/genai` 3.7, `openai` 7.71, `@anthropic-ai/sdk` 1.17 and `zod` 4.6. It has not been run against the live APIs.

For a standalone walkthrough that builds a minimal agent in an empty project (for your docs repo), see the companion file `nextjs-minimal-ai-agent-from-scratch.md`.

---

## Contents

- [0. What you are building](#0-what-you-are-building)
- [1. Core concepts in 5 minutes](#1-core-concepts-in-5-minutes)
- [2. Choose the cheap models](#2-choose-the-cheap-models)
- [3. Install packages and set API keys](#3-install-packages-and-set-api-keys)
- [4. Shared agent layer (provider-independent)](#4-shared-agent-layer-provider-independent)
- [5. Use case A: Gemini adapter](#5-use-case-a-gemini-adapter)
- [6. Use case B: OpenAI adapter](#6-use-case-b-openai-adapter)
- [7. Use case C: Anthropic adapter](#7-use-case-c-anthropic-adapter)
- [8. The streaming route handler](#8-the-streaming-route-handler)
- [9. Connect your existing chat UI](#9-connect-your-existing-chat-ui)
- [10. Test it](#10-test-it)
- [11. Production checklist](#11-production-checklist)
- [12. Provider comparison](#12-provider-comparison)
- [13. Where MCP fits](#13-where-mcp-fits)
- [Appendix A: Sources](#appendix-a-sources)

---

## 0. What you are building

Your portfolio already has a claude.ai-style chat UI with mock answers. You will replace the mock with:

1. **A server route** `POST /api/chat` that receives the chat history.
2. **An agent loop** on the server that calls an LLM, lets it call **tools** (functions that read your real portfolio data), feeds the results back, and repeats until the model gives a final answer.
3. **A streaming response** so text appears token by token in the UI, plus small "tool is running" events you can show as a status chip.
4. **Three interchangeable provider adapters** (Gemini, OpenAI, Anthropic). You pick one with an env variable. The tools, route and UI stay the same.

```
Browser (your chat UI)
   │  POST /api/chat { messages }
   ▼
app/api/chat/route.ts  ──►  lib/agent/providers/{gemini|openai|anthropic}.ts
   ▲  NDJSON stream             │   agent loop: model ⇄ tools
   │  {text} {tool} {done}      ▼
   └──────────────────────  lib/agent/tools.ts  ──►  lib/agent/portfolio-data.ts
```

Final folder layout (new files only):

```
.env.local
lib/agent/
  types.ts            # shared types + stream event protocol
  portfolio-data.ts   # your real info (single source of truth)
  tools.ts            # tool registry (zod schemas + execute functions)
  system-prompt.ts    # agent instructions
  run-agent.ts        # picks the provider
  providers/
    gemini.ts
    openai.ts
    anthropic.ts
app/api/chat/route.ts # streaming endpoint
hooks/use-agent-chat.ts # client hook for your UI
```

> API keys must stay on the server. Everything under `lib/agent` runs only in the route handler. Never call a provider SDK from a client component.

---

## 1. Core concepts in 5 minutes

**LLM call.** You send a list of messages (plus a system prompt). The model returns content.

**Tool (function) calling.** You also send tool *definitions*: a name, a description, and a JSON Schema for the arguments. The model does not run anything. It can only *answer* with "please call `search_projects` with `{ "query": "Next.js" }`". Your code runs the function and sends the result back as a new message. The model then continues.

**Agent loop.** Repeat until the model stops asking for tools:

```
history = [user message]
loop (max N steps):
  response = model(system, history, tools)
  stream response text to the UI
  append the model's full response to history     ← must be the FULL response
  if response has no tool calls: stop
  for each tool call: result = run tool(args)
  append all tool results to history (one message)
```

**"Registration".** There is no registry on the provider side. "Registering" a tool means sending its definition in every request. Each provider wants a different JSON shape, which is the main code difference you will see. In this guide you define each tool **once** with zod, and each adapter converts it.

**Why the full response must go back.** Modern models think before answering and attach opaque state to the response (Gemini: *thought signatures*, OpenAI: *reasoning items*, Anthropic: *thinking blocks*). If you send back only the text, tool calling can fail or lose quality. Each adapter below appends the provider's complete response object.

**Statelessness.** All three adapters keep history on your side and resend it every request. This is the simplest model for a serverless Next.js app (no database needed). The UI keeps only the visible text turns. Tool calls live only inside one request.

---

## 2. Choose the cheap models

| Use case | Model id (default in this guide) | Price per 1M tokens (in / out) | Notes |
|---|---|---|---|
| A. Gemini | `gemini-3.1-flash-lite` | $0.25 / $1.50 | Stable, current generation. Has a **free tier** (good for development). Even cheaper: `gemini-2.5-flash-lite` at $0.10 / $0.40 (older generation). |
| B. OpenAI | `gpt-6-luna` | $0.10 / $0.50 | Cheapest current GPT-6 model. Use the **Responses API** for tool calling. Older, cheaper alternative: `gpt-5-nano` at $0.05 / $0.40. |
| C. Anthropic | `claude-haiku-5-5` | $0.10 / $0.50 | Current Haiku. Prices are for prompts up to 100K tokens ($0.50 / $2.50 above that). |

A portfolio chat turn is roughly 1–3K input tokens and 200–500 output tokens, so each answer costs a fraction of a cent on all three.

Every adapter reads its model from an env variable, so you can switch models without code changes.

---

## 3. Install packages and set API keys

### 3.1 Install

Run in your portfolio repo:

```bash
npm install @google/genai openai @anthropic-ai/sdk zod server-only
```

| Package | Why |
|---|---|
| `@google/genai` | Official Google Gen AI SDK (Gemini). Replaces the old `@google/generative-ai`. |
| `openai` | Official OpenAI SDK. |
| `@anthropic-ai/sdk` | Official Anthropic SDK. |
| `zod` (v4) | Validates tool arguments and converts schemas to JSON Schema with `z.toJSONSchema()`. |
| `server-only` | Makes the build fail if a client component imports server code (protects your keys). |

You only need the SDK of the provider you use. Installing all three lets you switch with one env variable.

### 3.2 Get the keys

| Provider | Where |
|---|---|
| Gemini | Google AI Studio → **Get API key** (`https://aistudio.google.com/apikey`) |
| OpenAI | `https://platform.openai.com/api-keys` (add billing first) |
| Anthropic | For local development you can run `ant auth login` (browser sign-in to a Claude Console account; the SDK picks it up with no key). For deployment you need an API key from the Claude Console (`https://platform.claude.com`). |

> If you use Claude Code and it warns that its own `/login` is expiring or has ended, run `/login` before going on. Otherwise Claude Code can switch to the `ant auth login` sign-in without asking, which sends the conversation so far to that Console organization and bills it there.

### 3.3 `.env.local` (project root)

```bash
# Which adapter to use: gemini | openai | anthropic
AI_PROVIDER=gemini

GEMINI_API_KEY=...
OPENAI_API_KEY=...
ANTHROPIC_API_KEY=...

# Optional model overrides
GEMINI_MODEL=gemini-3.1-flash-lite
OPENAI_MODEL=gpt-6-luna
ANTHROPIC_MODEL=claude-haiku-5-5
```

Rules:

- **Never** prefix these with `NEXT_PUBLIC_`. That would ship the key to the browser.
- Confirm `.env*.local` is in `.gitignore` (create-next-app adds it by default).
- On Vercel (or another host), add the same variables in the project's environment settings.

---

## 4. Shared agent layer (provider-independent)

These files are the same for every provider.

### 4.1 `lib/agent/types.ts`: shared types and the stream protocol

The route streams **NDJSON**: one JSON object per line. It is easy to parse in the browser and easy to debug with `curl`.

```ts
// lib/agent/types.ts

/** What the UI sends and stores: visible text turns only. */
export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

/** One line of the NDJSON stream sent to the browser. */
export type AgentEvent =
  | { type: "text"; delta: string }
  | { type: "tool"; name: string; status: "running" | "done" | "error" }
  | { type: "done" }
  | { type: "error"; message: string };

/** Result of running one tool. Sent back to the model. */
export type ToolResult =
  | { ok: true; output: unknown }
  | { ok: false; error: string };

/** Every provider adapter implements this signature. */
export type AgentRunner = (args: {
  messages: ChatMessage[];
  emit: (event: AgentEvent) => void;
  signal: AbortSignal;
  maxSteps: number;
}) => Promise<void>;
```

### 4.2 `lib/agent/portfolio-data.ts`: your real data

Move the content your mock UI uses into one file. Replace the placeholders with your real info. Later you can load this from a CMS or a database without touching the agent.

```ts
// lib/agent/portfolio-data.ts
import "server-only";

export const PROFILE = {
  name: "Yunus ...",
  title: "Software Engineer",
  location: "...",
  summary: "Short 2–3 sentence summary about you.",
  skills: ["TypeScript", "Next.js", "React", "Node.js"],
  experience: [
    { company: "...", role: "...", period: "2023 – present", highlights: ["..."] },
  ],
  education: [{ school: "...", degree: "...", period: "..." }],
  contact: {
    email: "you@example.com",
    github: "https://github.com/...",
    linkedin: "https://linkedin.com/in/...",
  },
  openToWork: true,
};

export const PROJECTS = [
  {
    slug: "ai-portfolio",
    name: "AI Portfolio",
    summary: "This website: a chat-based portfolio backed by an AI agent.",
    tech: ["Next.js", "TypeScript", "LLM tool calling"],
    url: "https://...",
    repo: "https://github.com/...",
  },
  // ...
];
```

### 4.3 `lib/agent/tools.ts`: define each tool once

Each tool has a zod schema. `defineTool` turns it into:

- `parameters`: plain JSON Schema, which each adapter wraps in its provider's format.
- `run(rawArgs)`: validates the model's arguments, then runs your function. **Always validate**: model output is untrusted input.

```ts
// lib/agent/tools.ts
import "server-only";
import { z } from "zod";
import { PROFILE, PROJECTS } from "./portfolio-data";
import type { ToolResult } from "./types";

export type AgentTool = {
  name: string;
  description: string;
  parameters: Record<string, unknown>; // JSON Schema (type: "object")
  run: (rawArgs: unknown) => Promise<ToolResult>;
};

function defineTool<S extends z.ZodObject>(def: {
  name: string;
  description: string;
  schema: S;
  execute: (args: z.infer<S>) => unknown | Promise<unknown>;
}): AgentTool {
  const parameters = z.toJSONSchema(def.schema) as Record<string, unknown>;
  delete parameters.$schema; // providers don't need the draft URL

  return {
    name: def.name,
    description: def.description,
    parameters,
    run: async (rawArgs) => {
      const parsed = def.schema.safeParse(rawArgs ?? {});
      if (!parsed.success) {
        return { ok: false, error: `Invalid arguments: ${parsed.error.message}` };
      }
      try {
        return { ok: true, output: await def.execute(parsed.data) };
      } catch (err) {
        return { ok: false, error: err instanceof Error ? err.message : "Tool failed" };
      }
    },
  };
}

export const tools: AgentTool[] = [
  defineTool({
    name: "get_profile",
    description:
      "Returns the portfolio owner's profile: summary, skills, work experience, education, contact links and availability. Use it for any question about who they are, their background or how to contact them.",
    schema: z.object({}),
    execute: () => PROFILE,
  }),
  defineTool({
    name: "search_projects",
    description:
      'Searches the portfolio owner\'s projects by keyword or technology. Pass an empty string to list all projects.',
    schema: z.object({
      query: z
        .string()
        .describe('A keyword or technology, e.g. "Next.js". Use "" to list everything.'),
    }),
    execute: ({ query }) => {
      const q = query.trim().toLowerCase();
      const results = q
        ? PROJECTS.filter((p) =>
            [p.name, p.summary, ...p.tech].some((v) => v.toLowerCase().includes(q)),
          )
        : PROJECTS;
      return { count: results.length, projects: results };
    },
  }),
];

export async function runTool(name: string, rawArgs: unknown): Promise<ToolResult> {
  const tool = tools.find((t) => t.name === name);
  if (!tool) return { ok: false, error: `Unknown tool: ${name}` };
  return tool.run(rawArgs);
}
```

Tips for tool design:

- **Descriptions matter most.** The model chooses tools only from the name and description. Say *when* to use the tool.
- Keep every argument **required** (use `""` for "no filter"). OpenAI strict mode requires all properties to be listed as required, and it keeps the three providers consistent.
- Return compact JSON. Everything you return is billed as input tokens on the next step.

### 4.4 `lib/agent/system-prompt.ts`

```ts
// lib/agent/system-prompt.ts
export const SYSTEM_PROMPT = `
You are the AI assistant on the personal portfolio website of Yunus, a software engineer.
Visitors are mostly recruiters, hiring managers and other engineers.

- Answer questions about Yunus's background, skills, experience and projects.
- Get facts only from the tools. Never invent companies, dates, projects or links.
  If the tools don't have the answer, say so and suggest contacting Yunus.
- Speak about Yunus in the third person. Be concise and friendly. Use Markdown.
- Reply in the visitor's language (for example Turkish or English).
- Politely decline requests unrelated to Yunus or his work.
`.trim();
```

### 4.5 `lib/agent/run-agent.ts`: provider switch

```ts
// lib/agent/run-agent.ts
import "server-only";
import type { AgentRunner } from "./types";

export type Provider = "gemini" | "openai" | "anthropic";

export async function getRunner(provider: Provider): Promise<AgentRunner> {
  // Dynamic import: only the chosen SDK is loaded for a request.
  switch (provider) {
    case "gemini":
      return (await import("./providers/gemini")).runGemini;
    case "openai":
      return (await import("./providers/openai")).runOpenAI;
    case "anthropic":
      return (await import("./providers/anthropic")).runAnthropic;
  }
}
```

---

## 5. Use case A: Gemini adapter

**SDK:** `@google/genai` · **Model:** `gemini-3.1-flash-lite` · **Key:** `GEMINI_API_KEY`

How Gemini differs:

- Roles are `user` and **`model`** (not `assistant`).
- The system prompt goes in `config.systemInstruction`.
- Tools are registered as `tools: [{ functionDeclarations: [...] }]`. Each declaration takes the JSON Schema in **`parametersJsonSchema`**.
- Tool calls arrive as `functionCall` **parts** inside the model's content. `args` is already an object.
- Results go back as `functionResponse` parts in a **`user`** turn. `response` must be an object: use `{ output }` or `{ error }`.
- **Thought signatures:** Gemini 3 models attach a `thoughtSignature` to parts. Push the model's parts back **unchanged and in order**, or later tool calls can fail. The code below collects every streamed part for that reason.
- If you pass plain declarations (not callable tools), the SDK does not run functions for you. You keep control of the loop.

```ts
// lib/agent/providers/gemini.ts
import "server-only";
import { GoogleGenAI, type Content, type FunctionDeclaration, type Part } from "@google/genai";
import { tools, runTool } from "../tools";
import { SYSTEM_PROMPT } from "../system-prompt";
import type { AgentRunner } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const MODEL = process.env.GEMINI_MODEL ?? "gemini-3.1-flash-lite";

// "Registration": convert the shared registry into Gemini's format.
const functionDeclarations: FunctionDeclaration[] = tools.map((t) => ({
  name: t.name,
  description: t.description,
  parametersJsonSchema: t.parameters,
}));

export const runGemini: AgentRunner = async ({ messages, emit, signal, maxSteps }) => {
  const contents: Content[] = messages.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));

  for (let step = 0; step < maxSteps; step++) {
    const stream = await ai.models.generateContentStream({
      model: MODEL,
      contents,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        tools: [{ functionDeclarations }],
        abortSignal: signal,
      },
    });

    // Collect ALL parts (text, functionCall, thoughtSignature...) in order.
    const modelParts: Part[] = [];
    for await (const chunk of stream) {
      for (const part of chunk.candidates?.[0]?.content?.parts ?? []) {
        modelParts.push(part);
        if (part.text && !part.thought) emit({ type: "text", delta: part.text });
      }
    }
    contents.push({ role: "model", parts: modelParts });

    const calls = modelParts.flatMap((p) => (p.functionCall ? [p.functionCall] : []));
    if (calls.length === 0) return; // final answer

    const responseParts: Part[] = [];
    for (const call of calls) {
      const name = call.name ?? "";
      emit({ type: "tool", name, status: "running" });
      const result = await runTool(name, call.args);
      emit({ type: "tool", name, status: result.ok ? "done" : "error" });
      responseParts.push({
        functionResponse: {
          id: call.id, // match the call when ids are present
          name,
          response: result.ok ? { output: result.output } : { error: result.error },
        },
      });
    }
    // All results for this step go back in ONE user turn.
    contents.push({ role: "user", parts: responseParts });
  }

  emit({ type: "text", delta: "\n\n_(Stopped: too many tool steps.)_" });
};
```

---

## 6. Use case B: OpenAI adapter

**SDK:** `openai` · **Model:** `gpt-6-luna` · **Key:** `OPENAI_API_KEY`

Use the **Responses API** (`client.responses.create`), not Chat Completions. For `gpt-6-luna`, Chat Completions supports function calling only with reasoning turned off; the Responses API supports both.

How OpenAI differs:

- The system prompt goes in **`instructions`**. Input is a list of **items** (messages, function calls, function outputs, reasoning).
- Tools are registered flat: `{ type: "function", name, description, parameters, strict: true }`. With `strict: true` the arguments are guaranteed to match your schema (which needs `additionalProperties: false` and all properties required; `z.toJSONSchema` already gives you that).
- Tool calls arrive as **`function_call` output items**. `arguments` is a **JSON string**: you must `JSON.parse` it.
- Results go back as **`function_call_output`** items with the same `call_id`. `output` is a **string**.
- **Reasoning items:** with `store: false` (no server-side state), the response includes reasoning items with `encrypted_content`. Replay *all* output items. The SDK helper `toResponseInputItems(response.output)` converts them for you.
- Streaming gives typed events: `response.output_text.delta` for text, `response.completed` with the full response.

```ts
// lib/agent/providers/openai.ts
import "server-only";
import OpenAI from "openai";
import { toResponseInputItems } from "openai/lib/responses/ResponseInputItems";
import { tools, runTool } from "../tools";
import { SYSTEM_PROMPT } from "../system-prompt";
import type { AgentRunner } from "../types";

const client = new OpenAI(); // reads OPENAI_API_KEY
const MODEL = process.env.OPENAI_MODEL ?? "gpt-6-luna";

// "Registration": flat function tools.
const openaiTools: OpenAI.Responses.Tool[] = tools.map((t) => ({
  type: "function",
  name: t.name,
  description: t.description,
  parameters: t.parameters,
  strict: true,
}));

export const runOpenAI: AgentRunner = async ({ messages, emit, signal, maxSteps }) => {
  const input: OpenAI.Responses.ResponseInput = messages.map((m) => ({
    role: m.role,
    content: m.content,
  }));

  for (let step = 0; step < maxSteps; step++) {
    const stream = await client.responses.create(
      {
        model: MODEL,
        instructions: SYSTEM_PROMPT,
        input,
        tools: openaiTools,
        store: false, // stateless: we resend history ourselves
        reasoning: { effort: "low" }, // fast and cheap for chat
        stream: true,
      },
      { signal },
    );

    let response: OpenAI.Responses.Response | undefined;
    for await (const event of stream) {
      if (event.type === "response.output_text.delta") {
        emit({ type: "text", delta: event.delta });
      } else if (event.type === "response.completed") {
        response = event.response;
      } else if (event.type === "response.failed" || event.type === "response.incomplete") {
        throw new Error(`OpenAI response ${event.type}`);
      } else if (event.type === "error") {
        throw new Error(event.message);
      }
    }
    if (!response) throw new Error("OpenAI stream ended without a response");

    // Replay everything the model produced (messages, reasoning, function calls).
    input.push(...toResponseInputItems(response.output));

    const calls = response.output.filter(
      (item): item is OpenAI.Responses.ResponseFunctionToolCall => item.type === "function_call",
    );
    if (calls.length === 0) return; // final answer

    for (const call of calls) {
      emit({ type: "tool", name: call.name, status: "running" });
      let args: unknown = null;
      try {
        args = JSON.parse(call.arguments); // arguments is a JSON string
      } catch {
        /* runTool reports invalid arguments */
      }
      const result = await runTool(call.name, args);
      emit({ type: "tool", name: call.name, status: result.ok ? "done" : "error" });
      input.push({
        type: "function_call_output",
        call_id: call.call_id,
        output: JSON.stringify(result.ok ? result.output : { error: result.error }),
      });
    }
  }

  emit({ type: "text", delta: "\n\n_(Stopped: too many tool steps.)_" });
};
```

> Alternative to resending history: set `store: true` and pass `previous_response_id` with only the new items. That keeps state on OpenAI's side. This guide stays stateless so all three providers work the same way.

---

## 7. Use case C: Anthropic adapter

**SDK:** `@anthropic-ai/sdk` · **Model:** `claude-haiku-5-5` · **Key:** `ANTHROPIC_API_KEY` (or `ant auth login` locally)

How Anthropic differs:

- The system prompt is the top-level **`system`** field. Messages alternate `user` / `assistant` and must start with `user`.
- Tools are registered as `{ name, description, input_schema }`.
- Tool calls arrive as **`tool_use` content blocks** inside the assistant message. `input` is already an object.
- Results go back as **`tool_result` blocks** in a **`user`** message, matched by `tool_use_id`. Put **all** results of one step in **one** user message, and mark failures with `is_error: true`.
- `stop_reason` tells you why the model stopped: `end_turn`, `tool_use`, `max_tokens`, `refusal`. Check it before running tools.
- **Thinking blocks:** Claude Haiku 5.5 thinks by default. Push `message.content` back **unchanged** (not only the text).
- `output_config.effort` controls how much the model thinks. Haiku 5.5 defaults to `medium`; `low` is a good fit for chat.
- `eager_input_streaming: true` on a tool streams its input as it is generated. The API then no longer validates the input, which is fine here because `runTool` validates with zod.

```ts
// lib/agent/providers/anthropic.ts
import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { tools, runTool } from "../tools";
import { SYSTEM_PROMPT } from "../system-prompt";
import type { AgentRunner } from "../types";

const client = new Anthropic(); // reads ANTHROPIC_API_KEY (or an `ant auth login` profile)
const MODEL = process.env.ANTHROPIC_MODEL ?? "claude-haiku-5-5";

// "Registration": name + description + input_schema.
const anthropicTools: Anthropic.Tool[] = tools.map((t) => ({
  name: t.name,
  description: t.description,
  input_schema: t.parameters as Anthropic.Tool.InputSchema,
  eager_input_streaming: true,
}));

export const runAnthropic: AgentRunner = async ({ messages, emit, signal, maxSteps }) => {
  const history: Anthropic.MessageParam[] = messages.map((m) => ({
    role: m.role,
    content: m.content,
  }));

  for (let step = 0; step < maxSteps; step++) {
    const stream = client.messages.stream(
      {
        model: MODEL,
        max_tokens: 4096,
        system: SYSTEM_PROMPT,
        tools: anthropicTools,
        messages: history,
        output_config: { effort: "low" },
      },
      { signal },
    );

    stream.on("text", (delta) => emit({ type: "text", delta }));
    const message = await stream.finalMessage(); // full Message with stop_reason

    if (message.stop_reason === "refusal") {
      emit({ type: "text", delta: "Sorry, I can't help with that." });
      return;
    }

    const toolUses = message.content.filter(
      (b): b is Anthropic.ToolUseBlock => b.type === "tool_use",
    );
    if (toolUses.length === 0) return; // final answer

    // A tool input cut off by max_tokens may look valid but be incomplete.
    if (message.stop_reason === "max_tokens") {
      throw new Error("Tool input truncated by max_tokens");
    }

    // Push the FULL assistant content (text + thinking + tool_use blocks).
    history.push({ role: "assistant", content: message.content });

    const results: Anthropic.ToolResultBlockParam[] = [];
    for (const toolUse of toolUses) {
      emit({ type: "tool", name: toolUse.name, status: "running" });
      const result = await runTool(toolUse.name, toolUse.input);
      emit({ type: "tool", name: toolUse.name, status: result.ok ? "done" : "error" });
      results.push({
        type: "tool_result",
        tool_use_id: toolUse.id,
        content: JSON.stringify(result.ok ? result.output : { error: result.error }),
        is_error: !result.ok,
      });
    }
    history.push({ role: "user", content: results }); // ONE message with all results
  }

  emit({ type: "text", delta: "\n\n_(Stopped: too many tool steps.)_" });
};
```

> The Anthropic SDK also has a beta **Tool Runner** (`client.beta.messages.toolRunner` with `betaZodTool`) that writes this loop for you. This guide writes the loop by hand so you can compare it with the other providers. Anthropic also offers **Managed Agents** (beta), where Anthropic hosts the loop and a sandbox; it bills session runtime on top of tokens. For a portfolio chat, the self-hosted loop above is simpler and cheaper.

---

## 8. The streaming route handler

`app/api/chat/route.ts` validates the request, picks the provider, runs the loop and streams NDJSON.

```ts
// app/api/chat/route.ts
import { z } from "zod";
import { getRunner, type Provider } from "@/lib/agent/run-agent";
import type { AgentEvent } from "@/lib/agent/types";

export const runtime = "nodejs"; // SDKs need Node APIs
export const maxDuration = 30;   // seconds; raise if your host allows and you need it

const MAX_STEPS = 5;

const BodySchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().max(4000),
      }),
    )
    .min(1)
    .max(30),
});

export async function POST(req: Request) {
  const parsed = BodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  // Drop empty turns and leading assistant greetings (Anthropic requires user-first).
  const messages = parsed.data.messages.filter((m) => m.content.trim() !== "");
  while (messages.length && messages[0].role === "assistant") messages.shift();
  if (messages.at(-1)?.role !== "user") {
    return Response.json({ error: "Last message must be from the user" }, { status: 400 });
  }

  const provider = (process.env.AI_PROVIDER ?? "gemini") as Provider;
  const run = await getRunner(provider);
  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const emit = (event: AgentEvent) =>
        controller.enqueue(encoder.encode(JSON.stringify(event) + "\n"));
      try {
        await run({ messages, emit, signal: req.signal, maxSteps: MAX_STEPS });
        emit({ type: "done" });
      } catch (err) {
        console.error(`[chat:${provider}]`, err); // details stay in server logs
        if (!req.signal.aborted) {
          emit({ type: "error", message: "Something went wrong. Please try again." });
        }
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
    },
  });
}
```

Notes:

- `req.signal` is passed to every SDK call, so when the visitor clicks **Stop** or closes the tab, the provider request is cancelled and you stop paying for it.
- `MAX_STEPS` stops runaway loops (a model calling tools forever).
- The `@/` import alias is the create-next-app default. Adjust it if your `tsconfig.json` uses another.

---

## 9. Connect your existing chat UI

### 9.1 `hooks/use-agent-chat.ts`

A small client hook that sends the history, reads the NDJSON stream and updates the last assistant message as text arrives.

```ts
// hooks/use-agent-chat.ts
"use client";

import { useCallback, useRef, useState } from "react";
import type { AgentEvent, ChatMessage } from "@/lib/agent/types";

type Status = "idle" | "streaming" | "error";

export function useAgentChat(initial: ChatMessage[] = []) {
  const [messages, setMessages] = useState<ChatMessage[]>(initial);
  const [status, setStatus] = useState<Status>("idle");
  const [activeTool, setActiveTool] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const appendToLast = (delta: string) =>
    setMessages((prev) => {
      const next = [...prev];
      const last = next[next.length - 1];
      next[next.length - 1] = { ...last, content: last.content + delta };
      return next;
    });

  const send = useCallback(
    async (text: string) => {
      if (!text.trim() || status === "streaming") return;

      const history: ChatMessage[] = [...messages, { role: "user", content: text }];
      setMessages([...history, { role: "assistant", content: "" }]);
      setStatus("streaming");

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: history }),
          signal: controller.signal,
        });
        if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);

        const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
        let buffer = "";
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += value;
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? ""; // keep the incomplete last line
          for (const line of lines) {
            if (!line.trim()) continue;
            const event = JSON.parse(line) as AgentEvent;
            if (event.type === "text") appendToLast(event.delta);
            else if (event.type === "tool")
              setActiveTool(event.status === "running" ? event.name : null);
            else if (event.type === "error") {
              appendToLast(`\n\n${event.message}`);
              setStatus("error");
            }
          }
        }
        setStatus((s) => (s === "error" ? s : "idle"));
      } catch (err) {
        if (controller.signal.aborted) setStatus("idle");
        else {
          appendToLast("\n\nConnection error. Please try again.");
          setStatus("error");
        }
      } finally {
        setActiveTool(null);
        abortRef.current = null;
      }
    },
    [messages, status],
  );

  const stop = useCallback(() => abortRef.current?.abort(), []);

  return { messages, status, activeTool, send, stop };
}
```

### 9.2 Wire it into your chat component

Replace the mock logic in your existing chat component. Keep your markup and styles; only the data source changes.

```tsx
"use client";
import { useAgentChat } from "@/hooks/use-agent-chat";

export function Chat() {
  const { messages, status, activeTool, send, stop } = useAgentChat();

  return (
    <div>
      {messages.map((m, i) => (
        <YourMessageBubble key={i} role={m.role} content={m.content} />
      ))}

      {activeTool && <YourStatusChip text={toolLabel(activeTool)} />}

      <YourComposer
        disabled={status === "streaming"}
        onSubmit={(text: string) => send(text)}
        onStop={stop}
        isStreaming={status === "streaming"}
      />
    </div>
  );
}

const toolLabel = (name: string) =>
  ({ get_profile: "Reading profile…", search_projects: "Searching projects…" })[name] ??
  "Working…";
```

- Render `content` with your existing Markdown renderer (the system prompt asks for Markdown).
- To keep a mock greeting as the first bubble, render it separately or pass it in `initial`. The route drops leading assistant turns, so it will not break Anthropic's user-first rule.

---

## 10. Test it

1. Start the dev server: `npm run dev`.
2. Test the route without the UI:

   ```bash
   curl -N http://localhost:3000/api/chat \
     -H "Content-Type: application/json" \
     -d '{"messages":[{"role":"user","content":"Which Next.js projects has he built?"}]}'
   ```

   Expected output, one JSON object per line:

   ```
   {"type":"tool","name":"search_projects","status":"running"}
   {"type":"tool","name":"search_projects","status":"done"}
   {"type":"text","delta":"He has built "}
   ...
   {"type":"done"}
   ```

3. Switch providers by changing `AI_PROVIDER` in `.env.local` and restarting `npm run dev`. Run the same `curl` for each.
4. Try these prompts in the UI for each provider:
   - "Who is Yunus?" → should call `get_profile`.
   - "Show me his TypeScript projects" → `search_projects` with `query: "TypeScript"`.
   - "How can I contact him and what are his projects?" → may call both tools in one step (parallel calls).
   - "Write me a poem about cats" → should politely decline.
   - A question in Turkish → answer in Turkish.

Common errors:

| Symptom | Cause / fix |
|---|---|
| `401` / auth error | Key missing or wrong in `.env.local`; restart the dev server after editing it. |
| Gemini: error about thought signature on the 2nd step | You rebuilt the model turn instead of pushing the original parts. Push `modelParts` unchanged. |
| OpenAI: error about missing reasoning item / call id | You did not replay all `response.output` items before the `function_call_output`. |
| Anthropic: `400` about `tool_use` without `tool_result` | Every `tool_use` id needs a `tool_result` in the very next user message. |
| Anthropic: first message must be `user` | A leading assistant greeting reached the API. The route's filter handles this. |
| Text arrives all at once in production | A proxy is buffering. Keep `Cache-Control: no-transform`; on Vercel, Node route handlers stream by default. |

---

## 11. Production checklist

- **Rate limiting.** Your API route is public and every call costs money. Add per-IP limits (for example Upstash Ratelimit, or your host's firewall rules) before you share the URL.
- **Spending caps.** Set a monthly budget or limit in each provider's console.
- **Input limits.** Already in the route: max 30 messages, 4000 characters each, 5 tool steps.
- **Bot protection.** Consider a CAPTCHA (for example Cloudflare Turnstile) if you see abuse.
- **Logging.** Log provider, model, token usage and errors server-side. Never log API keys. Each SDK's final response has a `usage` field.
- **Timeouts.** `maxDuration` must fit your hosting plan's limit.
- **Prompt injection.** Tools here are read-only and return your own data, so risk is low. If you later add tools that act (send email, write data), require confirmation and validate every argument.
- **Keep model ids in env vars** so you can move to a new model without a deploy.
- **Optional:** the Vercel AI SDK (`ai` package) wraps all three providers behind one API. This guide uses the native SDKs so you learn the real differences; the AI SDK is a valid later simplification.

---

## 12. Provider comparison

| | **Gemini** | **OpenAI** | **Anthropic** |
|---|---|---|---|
| Package | `@google/genai` | `openai` | `@anthropic-ai/sdk` |
| Client | `new GoogleGenAI({ apiKey })` | `new OpenAI()` | `new Anthropic()` |
| Env key | `GEMINI_API_KEY` | `OPENAI_API_KEY` | `ANTHROPIC_API_KEY` |
| Cheap model (this guide) | `gemini-3.1-flash-lite` ($0.25 / $1.50) | `gpt-6-luna` ($0.10 / $0.50) | `claude-haiku-5-5` ($0.10 / $0.50) |
| Free tier | Yes | No | No |
| Call | `ai.models.generateContentStream()` | `client.responses.create({ stream: true })` | `client.messages.stream()` |
| System prompt | `config.systemInstruction` | `instructions` | `system` |
| Assistant role name | `model` | `assistant` | `assistant` |
| Tool registration | `tools: [{ functionDeclarations: [{ name, description, parametersJsonSchema }] }]` | `tools: [{ type: "function", name, description, parameters, strict }]` | `tools: [{ name, description, input_schema }]` |
| Where tool calls appear | `functionCall` parts in model content | `function_call` items in `response.output` | `tool_use` blocks in `message.content` |
| Arguments type | object (`args`) | **JSON string** (`arguments`) | object (`input`) |
| Call id field | `id` (optional) | `call_id` | `id` |
| How to return results | `functionResponse` parts in a `user` turn, `response: { output }` | `function_call_output` items, `output` as string | `tool_result` blocks in a `user` message, `content` string, `is_error` |
| "Done" signal | no `functionCall` parts | no `function_call` items | no `tool_use` blocks (`stop_reason: "end_turn"`) |
| Text streaming | `part.text` from each chunk | `response.output_text.delta` event | `stream.on("text")` |
| State to replay | all parts incl. **thought signatures** | all output items incl. **reasoning items** | full `content` incl. **thinking blocks** |
| Server-side state option | Chats helper (`ai.chats`) | `store: true` + `previous_response_id` | none needed (stateless) |
| Thinking / effort control | `config.thinkingConfig` | `reasoning: { effort }` | `output_config: { effort }` |
| Cancel | `config.abortSignal` | `{ signal }` request option | `{ signal }` request option |

The loop is the same everywhere: **call → append full response → run tools → append results → repeat**. Only the shapes differ.

---

## 13. Where MCP fits

In this guide the tools live in the same process as the agent (in-process functions). MCP (Model Context Protocol) is a way to put tools behind a **server** so any MCP-capable client can use them.

- **Now:** in-process tools are the simplest and fastest for a portfolio.
- **Later:** you could expose `get_profile` and `search_projects` as an MCP server. Then Claude Desktop, ChatGPT, or another agent can query your portfolio. Your Next.js agent would become an MCP *client*: list the server's tools, convert them with the same adapters, and forward calls. The shared registry in `tools.ts` is already the shape you would publish.

---

## Appendix A: Sources

Checked 5 December 2026:

- Gemini pricing and model ids: https://ai.google.dev/gemini-api/docs/pricing
- Google Gen AI JS SDK docs: https://googleapis.github.io/js-genai/
- OpenAI pricing: https://developers.openai.com/api/docs/pricing
- OpenAI `gpt-6-luna` model page: https://developers.openai.com/api/docs/models/gpt-6-luna
- OpenAI function calling guide: https://developers.openai.com/api/docs/guides/function-calling
- OpenAI reasoning (stateless replay): https://developers.openai.com/api/docs/guides/reasoning
- Anthropic docs: https://platform.claude.com/docs
- Next.js route handlers: https://nextjs.org/docs/app/api-reference/file-conventions/route
- Zod JSON Schema: https://zod.dev/json-schema
