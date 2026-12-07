# limits-server

A tiny local dashboard for checking free-tier usage of the LLM providers in my multi-provider setup
(Groq → Cerebras → Cloudflare Workers AI). When one provider runs out of quota, my agent falls back to
the next. This page shows where each one stands, so I can see which provider is close to its limit.

## What it shows

| Endpoint | Provider | How it works |
|---|---|---|
| `GET /groq` | Groq | Sends a 1-token request to `llama-3.3-70b-versatile` and reads the `x-ratelimit-*` headers: requests and tokens left |
| `GET /cerebras` | Cerebras | Checks that the key works by listing models. Cerebras has no usage API, so it only reports OK or an error |
| `GET /cloudflare` | Cloudflare Workers AI | Reads neurons used from the account usage API |

`GET /` serves a simple page with a button per provider that shows the JSON response.

## Installation

### 1. Requirements

- [Node.js](https://nodejs.org/) 18 or newer (uses the built-in `fetch`)
- API keys for the providers you want to check

### 2. Get the code and install dependencies

```bash
git clone https://github.com/Ukipap/limits-server.git
cd limits-server
npm install
```

### 3. Add your keys

Copy `.env.example` to `.env` and fill it in:

```
GROQ_API_KEY=gsk_...
CEREBRAS_API_KEY=csk-...
CF_ACCOUNT_ID=your-cloudflare-account-id
CF_API_TOKEN=your-cloudflare-api-token
```

`.env` is in `.gitignore`, so keys never get committed. Providers without a key won't show real numbers.

### 4. Run

```bash
npm start
```

Open http://localhost:3131.

## Stack

Node.js, Express 5, cors, dotenv. Plain HTML page, no build step.
