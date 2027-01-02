#!/usr/bin/env node
/**
 * CLI entrypoint for @mcpmesh/mcp (zero-dependency Node 20+ ESM).
 *
 * Usage:
 *   mcpmesh-mcp --stdio                  Start MCP server over stdio (default)
 *   mcpmesh-mcp --http [--port 3333]     Start local Streamable HTTP MCP server on 127.0.0.1
 *   mcpmesh-mcp --verify-live            Check 1:1 parity against live https://mcpmesh.com/api/mcp
 *   mcpmesh-mcp --version                Print server version
 */

import { MCPMESH_SERVER_VERSION, MCPMESH_TOOLS } from '../src/catalog.mjs';
import { createMcpmeshClient } from '../src/client.mjs';
import { startHttpServer, startStdioServer } from '../src/server.mjs';
import { verifyEd25519Receipt } from '../src/verify.mjs';

const args = process.argv.slice(2);

function getFlagValue(flag, fallback) {
  const idx = args.indexOf(flag);
  if (idx !== -1 && args[idx + 1]) return args[idx + 1];
  return fallback;
}

if (args.includes('--version') || args.includes('-v')) {
  console.log(MCPMESH_SERVER_VERSION);
  process.exit(0);
}

if (args.includes('--help') || args.includes('-h')) {
  console.log(`mcpmesh-mcp v${MCPMESH_SERVER_VERSION} — Zero-dependency open-source MCP server for mcpmesh.com

Usage:
  mcpmesh-mcp --stdio                     Run MCP server over stdin/stdout (default)
  mcpmesh-mcp --http [--port 3333]        Run local Streamable HTTP server (POST /mcp)
  mcpmesh-mcp --verify-live               Verify 1:1 tool parity + Ed25519 JWKS against live mcpmesh.com
  mcpmesh-mcp --version                   Print server version

Environment variables:
  MCPMESH_API_KEY   Optional free X-Api-Key (https://mcpmesh.com/keys)
  MCPMESH_BASE_URL  Optional base URL override (default: https://mcpmesh.com)
`);
  process.exit(0);
}

if (args.includes('--verify-live')) {
  const baseUrl = (process.env.MCPMESH_BASE_URL || 'https://mcpmesh.com').replace(/\/+$/, '');
  const res = await fetch(`${baseUrl}/api/mcp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'User-Agent': `mcpmesh-mcp/${MCPMESH_SERVER_VERSION}` },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list', params: {} }),
  });
  if (!res.ok) {
    console.error(`FAIL: HTTP ${res.status} from ${baseUrl}/api/mcp`);
    process.exit(1);
  }
  const live = await res.json();
  const liveNames = (live.result?.tools || []).map((t) => t.name).sort();
  const localNames = MCPMESH_TOOLS.map((t) => t.name).sort();
  const parityOk = JSON.stringify(liveNames) === JSON.stringify(localNames);

  const client = createMcpmeshClient({ baseUrl, verifySignatures: true });
  const dossier = await client.callTool('get_server_dossier', { vendor: 'mcpmesh' });
  const jwks = await client.getJwks();
  const sigOk = verifyEd25519Receipt(dossier.signed_verdict, jwks);

  console.log(
    JSON.stringify(
      {
        ok: parityOk && sigOk,
        version: MCPMESH_SERVER_VERSION,
        local_tool_count: localNames.length,
        live_tool_count: liveNames.length,
        tool_parity: parityOk,
        self_audit_verdict: dossier?.vendor?.verdict || null,
        ed25519_jwks_verified: sigOk,
      },
      null,
      2
    )
  );
  process.exit(parityOk && sigOk ? 0 : 1);
}

if (args.includes('--http')) {
  const host = getFlagValue('--host', '127.0.0.1');
  const port = Number(getFlagValue('--port', '3333')) || 3333;
  const server = await startHttpServer({ host, port });
  const addr = server.address();
  console.error(`mcpmesh-mcp v${MCPMESH_SERVER_VERSION} listening on http://${addr.address}:${addr.port}/mcp`);
} else {
  startStdioServer();
}
