/**
 * Zero-dependency MCP JSON-RPC 2.0 Server (stdio & Streamable HTTP) for mcpmesh.com.
 */

import http from 'node:http';
import readline from 'node:readline';
import {
  MCPMESH_PROMPTS,
  MCPMESH_RESOURCES,
  MCPMESH_SERVER_VERSION,
  MCPMESH_TOOLS,
  SUPPORTED_PROTOCOL_VERSIONS,
} from './catalog.mjs';
import { createMcpmeshClient } from './client.mjs';

function okRpc(id, result) {
  return { jsonrpc: '2.0', id: id ?? null, result };
}

function errRpc(id, code, message) {
  return { jsonrpc: '2.0', id: id ?? null, error: { code, message } };
}

function negotiateProtocolVersion(requested) {
  if (typeof requested === 'string' && SUPPORTED_PROTOCOL_VERSIONS.includes(requested)) {
    return requested;
  }
  return SUPPORTED_PROTOCOL_VERSIONS[0];
}

function getPromptResult(name, rawArgs) {
  const args = rawArgs && typeof rawArgs === 'object' ? rawArgs : {};
  if (name === 'audit_mcp_stack') {
    const vendors = String(args.vendors || 'notion,resend,linear').trim();
    return {
      description: `Pre-flight MCP stack audit for ${vendors}`,
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: `Run a deterministic MCPMesh pre-flight audit on [${vendors}]: call check_stack_token_tax, evaluate_mcp_policy (enterprise-soc2), and get_server_dossier for any flagged servers. Report 128k context tax (Claude Sonnet 4 @ $3.00/1M uncached, $0.30/1M cached per 1,000 turns), Lethal Trifecta status, Trust Dimensions, and Read-Only Diet savings.`,
          },
        },
      ],
    };
  }
  if (name === 'compare_mcps') {
    const a = String(args.a || 'webflow').trim();
    const b = String(args.b || 'posthog').trim();
    return {
      description: `Head-to-head MCP comparison: ${a} vs ${b}`,
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: `Call compare_mcp_servers with a="${a}" and b="${b}". Compare Agent Readiness Grade, 3-axis Trust Dimensions (Security, Efficiency, Compatibility), 128k token tax delta, USD/1k turns delta, OWASP findings, and combined Toxic Flow.`,
          },
        },
      ],
    };
  }
  return null;
}

/**
 * Handles a single JSON-RPC 2.0 MCP message.
 * Returns `null` for notifications (messages without `id`).
 */
export async function handleJsonRpcMessage(msg, ctx = {}) {
  const client = ctx.client || createMcpmeshClient();

  if (!msg || typeof msg !== 'object' || Array.isArray(msg) || msg.jsonrpc !== '2.0' || typeof msg.method !== 'string') {
    return errRpc(msg?.id, -32600, 'Invalid JSON-RPC 2.0 request');
  }

  const isNotification = msg.id === undefined;
  const id = msg.id;
  const params = msg.params === undefined || msg.params === null ? {} : msg.params;
  if (typeof params !== 'object' || Array.isArray(params)) {
    return isNotification ? null : errRpc(id, -32602, 'params must be an object');
  }

  switch (msg.method) {
    case 'notifications/initialized':
    case 'notifications/cancelled':
      return null;

    case 'ping':
      return isNotification ? null : okRpc(id, {});

    case 'initialize':
      return okRpc(id, {
        protocolVersion: negotiateProtocolVersion(params.protocolVersion),
        capabilities: {
          tools: { listChanged: false },
          resources: { subscribe: false, listChanged: false },
          prompts: { listChanged: false },
        },
        serverInfo: {
          name: 'mcpmesh',
          version: MCPMESH_SERVER_VERSION,
          title: 'MCP Mesh — MCP Pre-Flight DNS, Scanner v5 Grader & Transparency Log',
        },
        instructions:
          'Deterministic (zero-LLM) MCP pre-flight security, 128k token-tax, policy firewall, and transparency-log radar backed by https://mcpmesh.com/v1/*. All 22 tools are strictly read-only.',
      });

    case 'tools/list':
      return okRpc(id, { tools: MCPMESH_TOOLS });

    case 'resources/list':
      return okRpc(id, { resources: MCPMESH_RESOURCES });

    case 'resources/templates/list':
      return okRpc(id, { resourceTemplates: [] });

    case 'resources/read': {
      const uri = typeof params.uri === 'string' ? params.uri.trim() : '';
      if (!uri) return errRpc(id, -32602, 'uri is required');
      try {
        const content = await client.readResource(uri);
        return okRpc(id, { contents: [content] });
      } catch (err) {
        return errRpc(id, -32602, err instanceof Error ? err.message : 'Resource read failed');
      }
    }

    case 'prompts/list':
      return okRpc(id, { prompts: MCPMESH_PROMPTS });

    case 'prompts/get': {
      const name = typeof params.name === 'string' ? params.name.trim() : '';
      const promptRes = getPromptResult(name, params.arguments);
      if (!promptRes) return errRpc(id, -32602, `Unknown prompt: ${name}`);
      return okRpc(id, promptRes);
    }

    case 'tools/call': {
      const name = typeof params.name === 'string' ? params.name.trim() : '';
      if (!name) return errRpc(id, -32602, 'Tool name is required');
      if (!MCPMESH_TOOLS.some((t) => t.name === name)) {
        return errRpc(id, -32602, `Unknown tool: ${name}`);
      }
      try {
        const result = await client.callTool(name, params.arguments);
        return okRpc(id, {
          content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
          structuredContent: result,
        });
      } catch (err) {
        const msgText = err instanceof Error ? err.message : 'Tool call failed';
        return okRpc(id, {
          isError: true,
          content: [{ type: 'text', text: msgText }],
          structuredContent: { ok: false, error: msgText },
        });
      }
    }

    default:
      return isNotification ? null : errRpc(id, -32601, `Method not found: ${msg.method}`);
  }
}

/**
 * Starts the MCP server over newline-delimited JSON-RPC on stdin/stdout.
 */
export function startStdioServer(options = {}) {
  const client = options.client || createMcpmeshClient(options);
  const input = options.input || process.stdin;
  const output = options.output || process.stdout;
  const rl = readline.createInterface({ input, crlfDelay: Infinity });

  rl.on('line', async (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    let parsed;
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      output.write(`${JSON.stringify(errRpc(null, -32700, 'Parse error'))}\n`);
      return;
    }
    const response = await handleJsonRpcMessage(parsed, { client });
    if (response !== null) {
      output.write(`${JSON.stringify(response)}\n`);
    }
  });

  return rl;
}

/**
 * Starts a local Streamable HTTP MCP server (default host: 127.0.0.1, port: 3333).
 */
export function startHttpServer(options = {}) {
  const host = options.host || '127.0.0.1';
  const port = options.port ?? 3333;
  const client = options.client || createMcpmeshClient(options);

  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url || '/', `http://${host}:${port}`);

    if (url.pathname === '/health' && req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(
        JSON.stringify({
          ok: true,
          service: 'mcpmesh-mcp',
          version: MCPMESH_SERVER_VERSION,
          tools: MCPMESH_TOOLS.length,
          upstream: client.baseUrl,
        })
      );
      return;
    }

    if (url.pathname === '/mcp' || url.pathname === '/api/mcp') {
      if (req.method === 'GET') {
        res.writeHead(405, { Allow: 'POST, OPTIONS', 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: false, error: 'Use POST with JSON-RPC 2.0 payload on /mcp' }));
        return;
      }
      if (req.method === 'OPTIONS') {
        res.writeHead(204, { Allow: 'POST, OPTIONS' });
        res.end();
        return;
      }
      if (req.method === 'POST') {
        const chunks = [];
        let size = 0;
        for await (const chunk of req) {
          size += chunk.length;
          if (size > 1_048_576) {
            res.writeHead(413, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(errRpc(null, -32600, 'Payload too large')));
            return;
          }
          chunks.push(chunk);
        }
        let parsed;
        try {
          parsed = JSON.parse(Buffer.concat(chunks).toString('utf8'));
        } catch {
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify(errRpc(null, -32700, 'Parse error')));
          return;
        }
        const out = await handleJsonRpcMessage(parsed, { client });
        if (out === null) {
          res.writeHead(202);
          res.end();
          return;
        }
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(out));
        return;
      }
    }

    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: false, error: 'Not found' }));
  });

  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, host, () => resolve(server));
  });
}
