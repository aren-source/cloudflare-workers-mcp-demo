# Cloudflare Workers Remote MCP Server (Minimal Demo)

A minimal, zero-dependency **remote Model Context Protocol (MCP) server** running on **Cloudflare Workers** using **Streamable HTTP** (`POST /mcp`, JSON-RPC 2.0, MCP `2025-03-26`) and TypeScript.

Includes two working tools (`ping` and `echo`) so you can test and deploy a remote MCP server to Cloudflare's free tier in under 2 minutes.

## Quickstart

```bash
npm install
npx wrangler dev
```

Deploy to Cloudflare Workers:

```bash
npx wrangler deploy
```

## Test with `curl`

### 1. List tools (`tools/list`)

```bash
curl -X POST http://localhost:8787/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

### 2. Call the `echo` tool (`tools/call`)

```bash
curl -X POST http://localhost:8787/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"echo","arguments":{"message":"Hello from Cloudflare Workers!"}}}'
```

---

## Need OAuth 2.1 + PKCE, Stripe Billing, D1 Metering, Admin UI & Tests?

This repo is the free minimal hello-world demo. If you want to ship a **monetizable production MCP SaaS** without spending weeks on boilerplate, check out the full 27-file TypeScript kit:

**[Monetizable Remote MCP Server SaaS Kit ($12, MIT License) →](https://mcp-worker-kit.aren-farkhehpur.workers.dev)**

Includes a **live interactive `/demo-mcp` playground** on the page, plus:
- **OAuth 2.1 + PKCE (S256)** (`/.well-known/oauth-authorization-server`, `/.well-known/oauth-protected-resource`, `/oauth/register` DCR, `/oauth/authorize`, `/oauth/token`)
- **Stripe Billing + Per-Tool Usage Metering** (D1 `schema.sql`, HMAC-SHA256 webhook verification, monthly Free/Pro/Enterprise quotas, sliding-window rate limiter)
- **Built-in `/admin` Dashboard** to create/revoke scoped API keys and monitor tool latency
- **Production Zod-Validated Tool Modules** (tenant-scoped D1 CRUD + KV-cached external API fetcher with SSRF guard & retry)
- **12/12 Passing Vitest Tests** (offline D1/KV mocks) + **GitHub Actions CI/CD**

## License

MIT
