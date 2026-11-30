# AI-Playground

<div align="center">

**A modern, browser-based command center to build, evaluate, and orchestrate autonomous AI agents, isolated tool sandboxes, and multi-model workflows.**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![React](https://img.shields.io/badge/React-19.0-61DAFB?logo=react&logoColor=black)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-8.3-646CFF?logo=vite&logoColor=white)](https://vitejs.dev)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-v4-38B2AC?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-7.0-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Vercel AI SDK](https://img.shields.io/badge/Vercel%20AI%20SDK-v7-black?logo=vercel&logoColor=white)](https://sdk.vercel.ai)

</div>

---

## 🌐 The Agent Playground Ecosystem

AI-Playground is the web client within the **Agent Playground** distributed architecture:

| Component | Repository | Role |
| :--- | :--- | :--- |
| **Agent-Playground-api** | [`BubbleIndexOne/Agent-Playground-api`](https://github.com/BubbleIndexOne/Agent-Playground-api) | Unified Cloudflare Workers backend, Postgres models, AES-256 vault, SSE streaming & tool execution runtime. |
| **AI-Playground** *(this repo)* | [`BubbleIndexOne/AI-Playground`](https://github.com/BubbleIndexOne/AI-Playground) | Web workspace for desktop agent orchestration, sandbox testing, marketplace browsing, and streaming chat. |
| **PebbleAI** | [`BubbleIndexOne/PebbleAI`](https://github.com/BubbleIndexOne/PebbleAI) | Cross-platform mobile companion app (Expo / React Native) for managing agents, BYOK keys, and conversations on the go. |

---

## ✨ Key Features

- 🛠️ **Isolated Tool Sandbox**: Author, test, and debug custom JavaScript/TypeScript tools within a secure, sandboxed execution environment with strict timeout enforcement.
- 🤖 **Agent Studio**: Compose autonomous agents with distinct system instructions, assigned tools, parameter configurations, and model bindings.
- 💬 **Multi-Model Streaming Chat**: Converse with agents via real-time streaming (SSE) powered by the Vercel AI SDK, with full markdown and LaTeX math (KaTeX) rendering.
- 🏪 **Tool & Agent Marketplace**: Discover, publish, install, fork, and review community-contributed tools and pre-packaged agent configurations.
- 🔑 **Bring Your Own Key (BYOK)**: Manage provider credentials (OpenAI, Anthropic, Google Gemini, Groq) encrypted and proxied securely through the backend vault.
- ⚡ **Cloudflare Workers Ready**: Optimized for ultra-fast edge deployment via Wrangler and Cloudflare Pages/Workers.

---

## 🏛️ Architecture & Clean Design

AI-Playground strictly separates declarative views from computational logic:

- **Headless Presenters (`src/features/*/presenters`)**: View controllers manage UI state, mutations, and side effects.
- **Strict Decoupling**: Visual components remain pure and declarative, consuming presenter hooks.
- **Domain & Storage Repositories**: Abstracted data access with remote sync and optimistic client updates.
- **Provider Proxy Architecture**: Unified LLM proxy layer allowing seamless switching between OpenAI, Anthropic, and Gemini models.

---

## 📁 Directory Structure

```text
AI-Playground/
├── src/
│   ├── api/                   # HTTP client & API route definitions
│   ├── app/                   # Root layout, routing, and navigation
│   ├── config/                # Environment and runtime configurations
│   ├── domain/                # Core domain entities and validation
│   ├── features/              # Feature modules
│   │   ├── admin/             # MCP and admin controls
│   │   ├── agents/            # Agent management and studio
│   │   ├── auth/              # Authentication & user sessions
│   │   ├── chat/              # Streaming chat UI & thread sidebar
│   │   ├── connectors/        # External service connectors
│   │   ├── credentials/       # Model provider credentials
│   │   ├── marketplace/       # Tool & agent marketplace
│   │   ├── presets/           # Model presets configuration
│   │   ├── profile/           # User profile & account settings
│   │   └── tools/             # Tool sandbox, editor & testing suite
│   ├── runtime/               # Vercel AI SDK integration & LLM proxies
│   ├── sandbox/               # Isolated tool execution sandbox
│   ├── shared/                # UI components, layout primitives, utilities
│   └── storage/               # Remote repositories & local cache
├── wrangler.toml              # Cloudflare Workers deployment config
├── vite.config.ts             # Vite build configuration
└── package.json               # Dependencies and scripts
```

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v20+ recommended)
- [Agent-Playground-api](https://github.com/BubbleIndexOne/Agent-Playground-api) running locally or hosted

### Setup & Local Development

1. Clone the repository:
   ```bash
   git clone https://github.com/BubbleIndexOne/AI-Playground.git
   cd AI-Playground
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment:
   ```bash
   cp .env.example .env
   ```
   Set `VITE_API_BASE_URL` to your backend endpoint (e.g. `http://localhost:8787`).

4. Start development server:
   ```bash
   npm run dev
   ```

---

## 🧪 Testing & Validation

Run the test suite with Vitest:

```bash
npm test
```

Type checking:

```bash
npm run lint
```

Build for production:

```bash
npm run build
```

---

## 📄 License

This project is licensed under the MIT License.
