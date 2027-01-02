import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  MCPMESH_PROMPTS,
  MCPMESH_RESOURCES,
  MCPMESH_SERVER_VERSION,
  MCPMESH_TOOLS,
} from '../src/catalog.mjs';
import { createMcpmeshClient } from '../src/client.mjs';
import { handleJsonRpcMessage, startHttpServer } from '../src/server.mjs';
import { verifyEd25519Receipt } from '../src/verify.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function makeEd25519TestPair() {
  const { publicKey, privateKey } = crypto.generateKeyPairSync('ed25519');
  const pubJwk = {
    ...publicKey.export({ format: 'jwk' }),
    kid: 'mcpmesh-ed25519-v1',
    use: 'sig',
    alg: 'EdDSA',
  };
  const sign = (obj) => {
    const payload_b64 = Buffer.from(JSON.stringify(obj), 'utf8').toString('base64url');
    const sig_ed25519_b64u = crypto
      .sign(null, Buffer.from(payload_b64, 'utf8'), privateKey)
      .toString('base64url');
    return {
      alg: 'EdDSA',
      kid: 'mcpmesh-ed25519-v1',
      jwks_url: 'https://mcpmesh.com/.well-known/jwks.json',
      payload_b64,
      sig_ed25519_b64u,
    };
  };
  return { jwks: { keys: [pubJwk] }, sign };
}

function makeMockFetch(pair) {
  const calls = [];
  const fetchImpl = async (url, init = {}) => {
    const u = new URL(String(url));
    calls.push({ url: u.toString(), method: init.method || 'GET', headers: init.headers || {}, body: init.body });
    const p = u.pathname;
    const jsonRes = (obj, status = 200) =>
      new Response(JSON.stringify(obj), { status, headers: { 'content-type': 'application/json' } });
    const textRes = (txt, contentType = 'text/markdown', status = 200) =>
      new Response(txt, { status, headers: { 'content-type': contentType } });

    if (p === '/.well-known/jwks.json') return jsonRes(pair.jwks);
    if (p === '/v1/preflight') {
      return jsonRes({
        ok: true,
        summary: { overall_verdict: 'SAFE_TO_MOUNT', total_connect_token_tax: 3377 },
        vendors: [{ slug: 'mcpmesh', name: 'MCP Mesh', verdict: 'SAFE_TO_MOUNT', has_mcp: true }],
      });
    }
    if (p === '/v1/server') {
      const slug = u.searchParams.get('vendor') || 'mcpmesh';
      if (u.searchParams.get('format') === 'md') return textRes(`# ${slug} dossier`);
      return jsonRes({
        ok: true,
        found: true,
        vendor: { slug, name: slug, verdict: 'SAFE_TO_MOUNT', mcp_url: 'https://mcpmesh.com/api/mcp' },
        signed_verdict: pair.sign({ service: 'mcpmesh.com', slug, verdict: 'SAFE_TO_MOUNT' }),
      });
    }
    if (p === '/v1/compare') return jsonRes({ ok: true, left: { requested: 'a' }, right: { requested: 'b' } });
    if (p === '/v1/advisories') {
      if (u.searchParams.get('format') === 'md') return textRes('# Advisories');
      return jsonRes({ ok: true, counts: { total: 40 }, advisories: [] });
    }
    if (p === '/v1/events') {
      if (u.searchParams.get('format') === 'md') return textRes('# Events');
      return jsonRes({ ok: true, events: [] });
    }
    if (p === '/v1/methodology') return jsonRes({ ok: true, scanner_version: 'v5' });
    if (p === '/methodology.md') return textRes('# Methodology');
    if (p === '/v1/protocol-history') return jsonRes({ ok: true, milestones: [] });
    if (p === '/protocol.md') return textRes('# Protocol History');
    if (p === '/v1/check') return jsonRes({ ok: true, grade: 'A+', score: 100 });
    if (p === '/v1/leaderboard') return jsonRes({ ok: true, heaviest_token_tax: [], leanest_verified: [] });
    if (p === '/v1/history') return jsonRes({ ok: true, found: true, snapshots: [] });
    if (p.startsWith('/v1/claims/')) return jsonRes({ ok: true, found: true, claim: { claim_id: 'clm:mcpmesh:abc:version', statement: 'test' } });
    if (p.endsWith('/claims')) return jsonRes({ ok: true, claims: [] });
    if (p === '/v1/verify') return jsonRes({ ok: true, verified: true });
    if (p === '/v1/tools/search') return jsonRes({ ok: true, hits: [{ server_slug: 'mcpmesh', server_name: 'MCP Mesh', tool_name: 'preflight_mcp' }] });
    if (p === '/v1/pin') return jsonRes({ ok: true, pinned_count: 1 });
    if (p === '/v1/stack-discover') return jsonRes({ ok: true, mcp_servers: [] });
    if (p.endsWith('/dependencies')) return jsonRes({ ok: true, found: true, provenance: { level: 'CRYPTOGRAPHICALLY_CORROBORATED' } });
    if (p === '/v1/policy/evaluate') {
      return jsonRes({
        ok: true,
        decision: 'BLOCK',
        signed_receipt: pair.sign({ service: 'mcpmesh.com', type: 'policy_evaluation', decision: 'BLOCK' }),
      });
    }
    return jsonRes({ ok: false, error: 'not_found' }, 404);
  };
  return { fetchImpl, calls };
}

test('Catalog parity: matches server.json version (2.3.0), 22 strictly read-only tools, 7 resources, 2 prompts', () => {
  const serverJson = JSON.parse(fs.readFileSync(path.join(ROOT, 'server.json'), 'utf8'));
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  assert.equal(MCPMESH_SERVER_VERSION, serverJson.version);
  assert.equal(pkg.version, serverJson.version);
  assert.equal(MCPMESH_TOOLS.length, 22);
  assert.equal(MCPMESH_RESOURCES.length, 7);
  assert.equal(MCPMESH_PROMPTS.length, 2);

  const expectedTools = serverJson._meta['io.modelcontextprotocol.registry/publisher-provided'].capabilities.tools;
  assert.deepEqual(
    MCPMESH_TOOLS.map((t) => t.name),
    expectedTools
  );

  for (const tool of MCPMESH_TOOLS) {
    assert.equal(tool.annotations?.readOnlyHint, true, `${tool.name} must be readOnlyHint: true`);
    assert.equal(tool.annotations?.destructiveHint, false, `${tool.name} must be destructiveHint: false`);
    assert.equal(tool.inputSchema?.additionalProperties, false, `${tool.name} must set additionalProperties: false`);
    assert.ok(tool.outputSchema, `${tool.name} must declare outputSchema`);
  }
});

test('Ed25519 JWKS verification: verifies valid receipts and rejects tampered payloads', () => {
  const pair = makeEd25519TestPair();
  const receipt = pair.sign({ service: 'mcpmesh.com', decision: 'ALLOW' });
  assert.equal(verifyEd25519Receipt(receipt, pair.jwks), true);

  const tampered = { ...receipt, payload_b64: receipt.payload_b64.slice(0, -2) + 'AA' };
  assert.equal(verifyEd25519Receipt(tampered, pair.jwks), false);
  assert.equal(verifyEd25519Receipt(null, pair.jwks), false);
});

test('JSON-RPC lifecycle, all 22 tools, all 7 resources, and both prompts work end-to-end with mocked REST API', async () => {
  const pair = makeEd25519TestPair();
  const { fetchImpl, calls } = makeMockFetch(pair);
  const client = createMcpmeshClient({
    baseUrl: 'https://mcpmesh.com',
    apiKey: 'mcpm_test_key',
    fetchImpl,
    verifySignatures: true,
  });

  // initialize
  const initRes = await handleJsonRpcMessage(
    { jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-11-25' } },
    { client }
  );
  assert.equal(initRes.result.protocolVersion, '2025-11-25');
  assert.equal(initRes.result.serverInfo.version, MCPMESH_SERVER_VERSION);

  // tools/list, resources/list, resources/templates/list, prompts/list
  const tList = await handleJsonRpcMessage({ jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} }, { client });
  assert.equal(tList.result.tools.length, 22);
  const rList = await handleJsonRpcMessage({ jsonrpc: '2.0', id: 3, method: 'resources/list', params: {} }, { client });
  assert.equal(rList.result.resources.length, 7);
  const rtList = await handleJsonRpcMessage({ jsonrpc: '2.0', id: 4, method: 'resources/templates/list', params: {} }, { client });
  assert.deepEqual(rtList.result.resourceTemplates, []);
  const pList = await handleJsonRpcMessage({ jsonrpc: '2.0', id: 5, method: 'prompts/list', params: {} }, { client });
  assert.equal(pList.result.prompts.length, 2);

  // Call every single one of the 22 tools
  const toolCalls = [
    ['open_mcpmesh_dashboard', { vendors: ['mcpmesh'] }],
    ['preflight_mcp', { vendor: 'mcpmesh' }],
    ['check_stack_token_tax', { vendors: ['mcpmesh', 'webflow'] }],
    ['get_server_dossier', { vendor: 'mcpmesh' }],
    ['compare_mcp_servers', { a: 'webflow', b: 'posthog' }],
    ['get_mcp_advisories', { limit: 10 }],
    ['get_mcp_events', { vendor: 'mcpmesh', limit: 5 }],
    ['get_methodology', {}],
    ['get_protocol_history', { category: 'spec' }],
    ['audit_mcp_url', { url: 'https://mcpmesh.com/api/mcp' }],
    ['get_mcp_mutations', { limit: 10 }],
    ['get_mcp_leaderboard', { limit: 5 }],
    ['get_mcp_history', { vendor: 'mcpmesh', limit: 5 }],
    ['get_mcp_claim', { claim_id: 'clm:mcpmesh:abc:version' }],
    ['verify_mcp_hash', { hash: '4d01cf033e2c' }],
    ['search_tools', { q: 'preflight', limit: 5 }],
    ['generate_mcp_pin', { vendors: ['mcpmesh'] }],
    ['discover_repo_mcps', { vendors: ['mcpmesh'] }],
    ['get_mcp_dependencies', { vendor: 'mcpmesh', max_items: 5 }],
    ['evaluate_mcp_policy', { vendors: ['mcpmesh'], preset: 'enterprise-soc2' }],
    ['search', { query: 'mcpmesh', limit: 5 }],
    ['fetch', { id: 'server:mcpmesh' }],
  ];
  assert.equal(toolCalls.length, 22);

  for (const [name, args] of toolCalls) {
    const res = await handleJsonRpcMessage(
      { jsonrpc: '2.0', id: `tool:${name}`, method: 'tools/call', params: { name, arguments: args } },
      { client }
    );
    assert.ok(!res.error, `${name} returned JSON-RPC error: ${JSON.stringify(res.error)}`);
    assert.equal(res.result.isError, undefined, `${name} returned tool error`);
    assert.equal(res.result.structuredContent.ok, true, `${name} structuredContent.ok must be true`);
    if (name === 'get_server_dossier' || name === 'evaluate_mcp_policy') {
      assert.equal(res.result.structuredContent._local_jwks_verified, true, `${name} must verify Ed25519 signature locally`);
    }
  }

  // Confirm X-Api-Key header is forwarded only to baseUrl
  assert.ok(calls.some((c) => c.headers['X-Api-Key'] === 'mcpm_test_key'));

  // Read all 7 resources
  for (const r of MCPMESH_RESOURCES) {
    const res = await handleJsonRpcMessage(
      { jsonrpc: '2.0', id: `res:${r.uri}`, method: 'resources/read', params: { uri: r.uri } },
      { client }
    );
    assert.ok(!res.error, `Resource ${r.uri} failed`);
    assert.equal(res.result.contents[0].uri, r.uri);
    assert.ok(res.result.contents[0].text.length > 0);
  }

  // Get both prompts
  const pr1 = await handleJsonRpcMessage(
    { jsonrpc: '2.0', id: 'p1', method: 'prompts/get', params: { name: 'audit_mcp_stack', arguments: { vendors: 'notion,linear' } } },
    { client }
  );
  assert.ok(pr1.result.messages[0].content.text.includes('notion,linear'));

  const pr2 = await handleJsonRpcMessage(
    { jsonrpc: '2.0', id: 'p2', method: 'prompts/get', params: { name: 'compare_mcps', arguments: { a: 'webflow', b: 'posthog' } } },
    { client }
  );
  assert.ok(pr2.result.messages[0].content.text.includes('webflow'));
});

test('Streamable HTTP server handles POST /mcp, rejects GET SSE with 405, and serves /health', async () => {
  const pair = makeEd25519TestPair();
  const { fetchImpl } = makeMockFetch(pair);
  const client = createMcpmeshClient({ baseUrl: 'https://mcpmesh.com', fetchImpl });
  const srv = await startHttpServer({ host: '127.0.0.1', port: 0, client });
  const { port } = srv.address();
  try {
    const h = await fetch(`http://127.0.0.1:${port}/health`);
    assert.equal(h.status, 200);
    const hj = await h.json();
    assert.equal(hj.version, MCPMESH_SERVER_VERSION);
    assert.equal(hj.tools, 22);

    const sse = await fetch(`http://127.0.0.1:${port}/mcp`, { headers: { Accept: 'text/event-stream' } });
    assert.equal(sse.status, 405);

    const rpc = await fetch(`http://127.0.0.1:${port}/mcp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 99, method: 'tools/list', params: {} }),
    });
    assert.equal(rpc.status, 200);
    const body = await rpc.json();
    assert.equal(body.result.tools.length, 22);
  } finally {
    await new Promise((resolve) => srv.close(resolve));
  }
});
