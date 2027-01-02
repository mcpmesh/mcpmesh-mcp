/**
 * Auditable REST client for https://mcpmesh.com/v1/* public read-only endpoints.
 *
 * Security guarantees:
 * - Only sends requests to the configured `baseUrl` (default: https://mcpmesh.com).
 * - Never reads local filesystem secrets or environment variables beyond optional `apiKey`.
 * - Optionally verifies Ed25519 (EdDSA) signatures locally against `/.well-known/jwks.json`.
 */

import { MCPMESH_SERVER_VERSION } from './catalog.mjs';
import { createJwksLoader, verifyEd25519Receipt } from './verify.mjs';

const DEFAULT_BASE_URL = 'https://mcpmesh.com';

function normalizeBaseUrl(raw) {
  const u = new URL(raw || DEFAULT_BASE_URL);
  if (u.protocol !== 'https:' && u.protocol !== 'http:') {
    throw new Error(`Unsupported MCPMESH_BASE_URL protocol: ${u.protocol}`);
  }
  return u.origin + u.pathname.replace(/\/+$/, '');
}

function buildQuery(params) {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params || {})) {
    if (v === undefined || v === null || v === '') continue;
    sp.set(k, String(v));
  }
  const qs = sp.toString();
  return qs ? `?${qs}` : '';
}

function buildTrustEnvelope(baseUrl) {
  return {
    source: `${baseUrl}/v1`,
    scanner_version: 'v5',
    uses_llms: false,
    deterministic: true,
    adapter_version: MCPMESH_SERVER_VERSION,
  };
}

export function createMcpmeshClient(options = {}) {
  const baseUrl = normalizeBaseUrl(options.baseUrl || process.env.MCPMESH_BASE_URL || DEFAULT_BASE_URL);
  const apiKey = (options.apiKey ?? process.env.MCPMESH_API_KEY ?? '').trim() || null;
  const fetchImpl = options.fetchImpl || globalThis.fetch;
  const verifySignatures = options.verifySignatures !== false;
  const timeoutMs = Number(options.timeoutMs) || 20_000;
  const getJwks = createJwksLoader({ baseUrl, fetchImpl });

  function buildHeaders(accept = 'application/json', extra = {}) {
    const h = {
      Accept: accept,
      'User-Agent': `mcpmesh-mcp/${MCPMESH_SERVER_VERSION}`,
      ...extra,
    };
    if (apiKey) h['X-Api-Key'] = apiKey;
    return h;
  }

  async function requestJson(pathWithQuery, { method = 'GET', body } = {}) {
    const init = {
      method,
      headers: buildHeaders('application/json', body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      signal: AbortSignal.timeout(timeoutMs),
    };
    if (body !== undefined) init.body = JSON.stringify(body);
    const res = await fetchImpl(`${baseUrl}${pathWithQuery}`, init);
    const text = await res.text();
    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = { ok: res.ok, status: res.status, text };
    }
    if (!res.ok) {
      const msg = parsed?.error?.message || parsed?.message || `HTTP ${res.status} from ${pathWithQuery}`;
      const err = new Error(msg);
      err.status = res.status;
      err.payload = parsed;
      throw err;
    }
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      if (typeof parsed.ok !== 'boolean') parsed.ok = true;
      if (!parsed._trust) parsed._trust = buildTrustEnvelope(baseUrl);
    }
    return parsed;
  }

  async function requestText(pathWithQuery, accept = 'text/markdown') {
    const res = await fetchImpl(`${baseUrl}${pathWithQuery}`, {
      method: 'GET',
      headers: buildHeaders(accept),
      signal: AbortSignal.timeout(timeoutMs),
    });
    const text = await res.text();
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} reading ${pathWithQuery}`);
    }
    return text;
  }

  async function attachLocalJwksVerification(payload, fieldName) {
    if (!verifySignatures || !payload || !payload[fieldName]) return payload;
    const jwks = await getJwks();
    payload._local_jwks_verified = verifyEd25519Receipt(payload[fieldName], jwks);
    return payload;
  }

  async function callTool(name, rawArgs) {
    const args = rawArgs && typeof rawArgs === 'object' && !Array.isArray(rawArgs) ? rawArgs : {};

    switch (name) {
      case 'preflight_mcp': {
        const vendor = String(args.vendor || '').trim();
        if (!vendor) throw new Error('vendor is required');
        return requestJson(`/v1/preflight${buildQuery({ vendors: vendor })}`);
      }
      case 'check_stack_token_tax': {
        const vendors = Array.isArray(args.vendors) ? args.vendors.map((v) => String(v).trim()).filter(Boolean) : [];
        if (vendors.length === 0) throw new Error('vendors array is required');
        return requestJson('/v1/preflight', { method: 'POST', body: { vendors } });
      }
      case 'get_server_dossier': {
        const vendor = String(args.vendor || '').trim();
        if (!vendor) throw new Error('vendor is required');
        const data = await requestJson(`/v1/server${buildQuery({ vendor })}`);
        return attachLocalJwksVerification(data, 'signed_verdict');
      }
      case 'compare_mcp_servers': {
        const a = String(args.a || '').trim();
        const b = String(args.b || '').trim();
        if (!a || !b) throw new Error('a and b vendor slugs are required');
        return requestJson(`/v1/compare${buildQuery({ a, b })}`);
      }
      case 'get_mcp_advisories': {
        return requestJson(`/v1/advisories${buildQuery({ limit: args.limit ?? 20 })}`);
      }
      case 'get_mcp_events': {
        return requestJson(
          `/v1/events${buildQuery({
            vendor: args.vendor,
            severity: args.severity,
            since: args.since,
            limit: args.limit ?? 20,
          })}`
        );
      }
      case 'get_methodology': {
        return requestJson('/v1/methodology');
      }
      case 'get_protocol_history': {
        return requestJson(
          `/v1/protocol-history${buildQuery({
            category: args.category,
            version: args.version,
            since: args.since,
            breaking_only: args.breaking_only ? '1' : undefined,
          })}`
        );
      }
      case 'audit_mcp_url': {
        if (!args.url && !args.server_json) {
          throw new Error('Provide url or server_json');
        }
        return requestJson('/v1/check', {
          method: 'POST',
          body: {
            ...(args.url ? { url: String(args.url) } : {}),
            ...(args.server_json ? { server_json: String(args.server_json) } : {}),
          },
        });
      }
      case 'get_mcp_mutations': {
        const limit = args.limit ?? 20;
        const ev = await requestJson(`/v1/events${buildQuery({ limit })}`);
        return {
          ok: true,
          _trust: buildTrustEnvelope(baseUrl),
          alerts: ev.events || [],
          ...ev,
        };
      }
      case 'get_mcp_leaderboard': {
        return requestJson(`/v1/leaderboard${buildQuery({ limit: args.limit ?? 15 })}`);
      }
      case 'get_mcp_history': {
        const vendor = String(args.vendor || '').trim();
        if (!vendor) throw new Error('vendor is required');
        return requestJson(`/v1/history${buildQuery({ vendor, limit: args.limit ?? 10 })}`);
      }
      case 'get_mcp_claim': {
        if (args.claim_id) {
          const cid = String(args.claim_id).trim();
          return requestJson(`/v1/claims/${encodeURIComponent(cid)}`);
        }
        const vendor = String(args.vendor || '').trim();
        if (!vendor) throw new Error('Provide claim_id or vendor');
        return requestJson(
          `/v1/servers/${encodeURIComponent(vendor)}/claims${buildQuery({
            type: args.type,
            date: args.date,
            tool: args.tool,
            limit: args.limit ?? 25,
          })}`
        );
      }
      case 'verify_mcp_hash': {
        const hash = String(args.hash || '').trim();
        if (!hash) throw new Error('hash is required');
        return requestJson(`/v1/verify${buildQuery({ hash, format: 'proof' })}`);
      }
      case 'search_tools': {
        return requestJson(
          `/v1/tools/search${buildQuery({
            q: args.q,
            label: args.label,
            max_tokens: args.max_tokens,
            clean_only: args.clean_only ? '1' : undefined,
            limit: args.limit ?? 20,
          })}`
        );
      }
      case 'generate_mcp_pin': {
        const vendors = Array.isArray(args.vendors) ? args.vendors.map((v) => String(v).trim()).filter(Boolean) : [];
        if (vendors.length === 0) throw new Error('vendors array is required');
        return requestJson(`/v1/pin${buildQuery({ vendors: vendors.join(',') })}`);
      }
      case 'discover_repo_mcps': {
        if (!args.raw_text && (!Array.isArray(args.vendors) || args.vendors.length === 0)) {
          throw new Error('Provide raw_text or vendors');
        }
        return requestJson('/v1/stack-discover', {
          method: 'POST',
          body: {
            ...(args.raw_text ? { raw_text: String(args.raw_text) } : {}),
            ...(Array.isArray(args.vendors) ? { vendors: args.vendors } : {}),
          },
        });
      }
      case 'get_mcp_dependencies': {
        const vendor = String(args.vendor || '').trim();
        if (!vendor) throw new Error('vendor is required');
        return requestJson(
          `/v1/servers/${encodeURIComponent(vendor)}/dependencies${buildQuery({
            max_items: args.max_items,
          })}`
        );
      }
      case 'evaluate_mcp_policy': {
        const vendors = Array.isArray(args.vendors) ? args.vendors.map((v) => String(v).trim()).filter(Boolean) : [];
        if (vendors.length === 0) throw new Error('vendors array is required');
        const policyOverrides = {};
        if (args.max_stack_tokens !== undefined) policyOverrides.max_stack_tokens = args.max_stack_tokens;
        if (args.min_security_score !== undefined) policyOverrides.min_security_score = args.min_security_score;
        if (args.require_trust_center !== undefined) policyOverrides.require_trust_center = args.require_trust_center;
        if (args.block_subprocessors !== undefined) policyOverrides.block_subprocessors = args.block_subprocessors;
        if (args.block_ai_subprocessors !== undefined) policyOverrides.block_ai_subprocessors = args.block_ai_subprocessors;
        const data = await requestJson('/v1/policy/evaluate', {
          method: 'POST',
          body: {
            vendors,
            ...(args.preset ? { preset: args.preset } : {}),
            ...(Object.keys(policyOverrides).length > 0 ? { policy: policyOverrides } : {}),
          },
        });
        return attachLocalJwksVerification(data, 'signed_receipt');
      }
      case 'open_mcpmesh_dashboard': {
        const vendors =
          Array.isArray(args.vendors) && args.vendors.length > 0
            ? args.vendors.slice(0, 5)
            : ['vercel', 'webflow', 'zapier', 'resend', 'docsumo'];
        const [preflight, events] = await Promise.all([
          requestJson('/v1/preflight', { method: 'POST', body: { vendors } }),
          requestJson(`/v1/events${buildQuery({ severity: args.severity, limit: 15 })}`),
        ]);
        return {
          ok: true,
          _trust: buildTrustEnvelope(baseUrl),
          vendors,
          preflight,
          events,
        };
      }
      case 'search': {
        const query = String(args.query || '').trim();
        if (!query) throw new Error('query is required');
        const limit = Math.min(25, Math.max(1, Number(args.limit) || 10));
        const [pf, tools] = await Promise.all([
          requestJson(`/v1/preflight${buildQuery({ vendors: query })}`).catch(() => ({ vendors: [] })),
          requestJson(`/v1/tools/search${buildQuery({ q: query, limit })}`).catch(() => ({ hits: [] })),
        ]);
        const seen = new Set();
        const results = [];
        for (const v of pf.vendors || []) {
          if (v?.slug && !seen.has(`server:${v.slug}`)) {
            seen.add(`server:${v.slug}`);
            results.push({
              id: `server:${v.slug}`,
              title: `${v.name || v.slug} — MCP Dossier (${v.verdict || 'INDEXED'})`,
              url: `${baseUrl}/server/${v.slug}`,
            });
          }
        }
        for (const h of tools.hits || []) {
          if (results.length >= limit) break;
          const id = `server:${h.server_slug}`;
          if (h.server_slug && !seen.has(id)) {
            seen.add(id);
            results.push({
              id,
              title: `${h.server_name || h.server_slug} — tool ${h.tool_name}`,
              url: `${baseUrl}/server/${h.server_slug}`,
            });
          }
        }
        return { ok: true, results: results.slice(0, limit) };
      }
      case 'fetch': {
        const rawId = String(args.id || '').trim();
        if (!rawId) throw new Error('id is required');
        if (rawId.startsWith('claim:') || rawId.startsWith('clm:')) {
          const cid = rawId.replace(/^claim:/, '');
          const data = await requestJson(`/v1/claims/${encodeURIComponent(cid)}`);
          return {
            ok: true,
            id: `claim:${cid}`,
            title: `MCPMesh Claim ${cid}`,
            text: JSON.stringify(data, null, 2),
            url: `${baseUrl}/v1/claims/${cid}`,
            metadata: data,
          };
        }
        if (rawId === 'methodology') {
          const text = await requestText('/methodology.md');
          return { ok: true, id: 'methodology', title: 'MCPMesh Methodology', text, url: `${baseUrl}/methodology`, metadata: {} };
        }
        if (rawId === 'advisories') {
          const text = await requestText('/v1/advisories?format=md');
          return { ok: true, id: 'advisories', title: 'MCPMesh Advisories', text, url: `${baseUrl}/advisories`, metadata: {} };
        }
        const slug = rawId.replace(/^server:/, '');
        const [json, md] = await Promise.all([
          requestJson(`/v1/server${buildQuery({ vendor: slug })}`),
          requestText(`/v1/server${buildQuery({ vendor: slug, format: 'md' })}`).catch(() => ''),
        ]);
        return {
          ok: true,
          id: `server:${slug}`,
          title: `${json?.vendor?.name || slug} — MCP Dossier`,
          text: md || JSON.stringify(json, null, 2),
          url: `${baseUrl}/server/${slug}`,
          metadata: json,
        };
      }
      default:
        throw new Error(`Unknown MCPMesh tool: ${name}`);
    }
  }

  async function readResource(uri) {
    switch (uri) {
      case 'mcpmesh://methodology':
        return { uri, mimeType: 'text/markdown', text: await requestText('/methodology.md') };
      case 'mcpmesh://advisories':
        return { uri, mimeType: 'text/markdown', text: await requestText('/v1/advisories?format=md') };
      case 'mcpmesh://events':
        return { uri, mimeType: 'text/markdown', text: await requestText('/v1/events?format=md') };
      case 'mcpmesh://protocol-history':
        return { uri, mimeType: 'text/markdown', text: await requestText('/protocol.md') };
      case 'mcpmesh://self-audit':
        return { uri, mimeType: 'text/markdown', text: await requestText('/v1/server?vendor=mcpmesh&format=md') };
      case 'mcpmesh://jwks.json': {
        const jwks = await getJwks();
        return { uri, mimeType: 'application/jwk-set+json', text: JSON.stringify(jwks || { keys: [] }, null, 2) };
      }
      case 'ui://mcpmesh/dashboard.html':
        return {
          uri,
          mimeType: 'text/html;profile=mcp-app',
          text: `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>MCP Mesh Radar</title></head><body><h1>MCP Mesh Radar</h1><p>Connected to <a href="${baseUrl}">${baseUrl}</a>. Use <code>open_mcpmesh_dashboard</code> or visit <a href="${baseUrl}/stack">${baseUrl}/stack</a>.</p></body></html>`,
        };
      default:
        throw new Error(`Unknown resource URI: ${uri}`);
    }
  }

  return { baseUrl, callTool, readResource, getJwks };
}
