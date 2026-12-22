/**
 * Minimal remote Model Context Protocol (MCP) server on Cloudflare Workers.
 * Implements Streamable HTTP (POST /mcp) with JSON-RPC 2.0 and two demo tools: ping & echo.
 */

interface JsonRpcRequest {
  jsonrpc: "2.0";
  id?: string | number | null;
  method: string;
  params?: { name?: string; arguments?: Record<string, unknown> };
}

const TOOLS = [
  {
    name: "ping",
    description: "Health-check tool returning pong and the current Cloudflare edge timestamp.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "echo",
    description: "Echoes back a short message.",
    inputSchema: {
      type: "object",
      properties: { message: { type: "string", description: "Message to echo back" } },
      required: ["message"],
      additionalProperties: false,
    },
  },
];

function jsonRpc(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}

export default {
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
        },
      });
    }

    if (url.pathname === "/health" && request.method === "GET") {
      return jsonRpc({ status: "ok", server: "cloudflare-workers-mcp-demo", tools: TOOLS.length });
    }

    if (url.pathname !== "/mcp" || request.method !== "POST") {
      return jsonRpc({ error: "Send JSON-RPC 2.0 POST requests to /mcp" }, 404);
    }

    let req: JsonRpcRequest;
    try {
      req = (await request.json()) as JsonRpcRequest;
    } catch {
      return jsonRpc({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }, 400);
    }

    const id = req.id ?? null;

    if (req.method === "notifications/initialized") {
      return new Response(null, { status: 202 });
    }

    if (req.method === "initialize") {
      return jsonRpc({
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: "2025-03-26",
          capabilities: { tools: { listChanged: false } },
          serverInfo: { name: "cloudflare-workers-mcp-demo", version: "1.0.0" },
        },
      });
    }

    if (req.method === "ping") {
      return jsonRpc({ jsonrpc: "2.0", id, result: {} });
    }

    if (req.method === "tools/list") {
      return jsonRpc({ jsonrpc: "2.0", id, result: { tools: TOOLS } });
    }

    if (req.method === "tools/call") {
      const name = req.params?.name;
      const args = req.params?.arguments ?? {};

      if (name === "ping") {
        return jsonRpc({
          jsonrpc: "2.0",
          id,
          result: {
            content: [{ type: "text", text: JSON.stringify({ pong: true, timestamp: new Date().toISOString() }) }],
          },
        });
      }

      if (name === "echo") {
        const message = typeof args.message === "string" ? args.message : "";
        if (!message) {
          return jsonRpc({ jsonrpc: "2.0", id, error: { code: -32602, message: "Missing required string param: message" } });
        }
        return jsonRpc({
          jsonrpc: "2.0",
          id,
          result: { content: [{ type: "text", text: message }] },
        });
      }

      return jsonRpc({ jsonrpc: "2.0", id, error: { code: -32601, message: `Unknown tool: ${String(name)}` } });
    }

    return jsonRpc({ jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${req.method}` } });
  },
};
