/**
 * MCP Mesh Open-Source MCP Server Catalog (v2.3.0)
 *
 * Exact 1:1 mirror of the 22 read-only tools, 7 resources, and 2 prompts
 * served by https://mcpmesh.com/api/mcp.
 */

export const MCPMESH_SERVER_VERSION = '2.3.0';

export const SUPPORTED_PROTOCOL_VERSIONS = [
  '2025-11-25',
  '2025-06-18',
  '2025-03-26',
  '2024-11-05',
];

const READ_ONLY_ANNOTATIONS = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
};

const BASE_OUTPUT_SCHEMA = {
  type: 'object',
  properties: {
    ok: { type: 'boolean' },
    _trust: {
      type: 'object',
      properties: {
        source: { type: 'string' },
        scanner_version: { type: 'string' },
        uses_llms: { type: 'boolean' },
        deterministic: { type: 'boolean' },
      },
    },
  },
  required: ['ok'],
};

export const MCPMESH_RESOURCES = [
  {
    uri: 'mcpmesh://methodology',
    name: 'Scanner v5 Grading & Methodology Specification',
    description:
      'Exact deterministic 100-point rubric (zero LLMs), why 128k effective context matters, USD/1k cost baseline, OWASP MCP03 rules, Lethal Trifecta model, Scanner v5 2026 Readiness Pack, and privacy guarantees.',
    mimeType: 'text/markdown',
  },
  {
    uri: 'mcpmesh://advisories',
    name: 'Live MCP Security & Supply-Chain Advisories Feed',
    description:
      'Active OWASP MCP03 alerts, context-window mega-bloat, unguarded self-expansion tools, and live schema mutations.',
    mimeType: 'text/markdown',
  },
  {
    uri: 'mcpmesh://events',
    name: 'Live CloudEvents 1.0 Security & Breaking-Change Stream',
    description:
      'Real-time rugpull OWASP regressions, capability escalations, auth posture downgrades, SemVer MAJOR breaking changes, and token-tax spikes.',
    mimeType: 'text/markdown',
  },
  {
    uri: 'mcpmesh://protocol-history',
    name: 'MCP Protocol History & Live Ecosystem Adoption',
    description:
      'Citation-backed timeline of Model Context Protocol specifications (2024-11-05 to 2025-11-25), SEPs (SEP-1865), deprecations, and live production adoption metrics.',
    mimeType: 'text/markdown',
  },
  {
    uri: 'mcpmesh://self-audit',
    name: 'MCPMesh Live Self-Audit Dossier',
    description:
      'Live dogfooded Scanner v5 nutrition profile and Grade A+ (100/100) verification for mcpmesh.com/api/mcp itself.',
    mimeType: 'text/markdown',
  },
  {
    uri: 'mcpmesh://jwks.json',
    name: 'MCPMesh Ed25519 Public JWKS',
    description:
      'Public Ed25519 JSON Web Key Set (mirrors https://mcpmesh.com/.well-known/jwks.json) for offline EdDSA signed verdict verification.',
    mimeType: 'application/jwk-set+json',
  },
  {
    uri: 'ui://mcpmesh/dashboard.html',
    name: 'MCP Mesh Live Radar Dashboard',
    description:
      'Interactive MCP App UI showing live health grades, 128k context token tax, toxic flow status, and polling CloudEvents 1.0 security alerts.',
    mimeType: 'text/html;profile=mcp-app',
    _meta: { ui: { prefersBorder: false } },
  },
];

export const MCPMESH_PROMPTS = [
  {
    name: 'audit_mcp_stack',
    description:
      'Pre-flight audit a list of MCP servers for 128k token tax, USD cost, Lethal Trifecta toxic flows, OWASP MCP03 risks, and Diet Profile allowlists.',
    arguments: [
      {
        name: 'vendors',
        description: 'Comma-separated vendor slugs (e.g. notion,resend,linear)',
        required: true,
      },
    ],
  },
  {
    name: 'compare_mcps',
    description:
      'Compare two competing MCP servers head-to-head on Grade, token tax, USD/1k turns, OWASP safety, schema hallucination risk, and combined Toxic Flow.',
    arguments: [
      { name: 'a', description: 'First vendor slug (e.g. webflow)', required: true },
      { name: 'b', description: 'Second vendor slug (e.g. posthog)', required: true },
    ],
  },
];

export const MCPMESH_TOOLS = [
  {
    name: 'open_mcpmesh_dashboard',
    description:
      'Open the live interactive MCP Mesh Radar UI (side pane, global sidebar, or inline) showing health grades, 128k token tax, toxic flow status, and live CloudEvents 1.0 alerts.',
    annotations: { ...READ_ONLY_ANNOTATIONS, title: 'Open Live MCP Radar' },
    _meta: {
      ui: { resourceUri: 'ui://mcpmesh/dashboard.html' },
      'com.google.antigravity/ui': {
        entrypoints: [
          { type: 'aux_pane', title: 'MCP Mesh' },
          { type: 'global', title: 'MCP Mesh' },
        ],
      },
    },
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        vendors: {
          type: 'array',
          items: { type: 'string' },
          description:
            'Optional vendor slugs to monitor (up to 5 keyless; defaults to vercel, webflow, zapier, resend, docsumo).',
        },
        severity: {
          type: 'string',
          enum: ['critical', 'high', 'medium', 'low'],
          description: 'Optional initial event severity filter.',
        },
      },
    },
    outputSchema: BASE_OUTPUT_SCHEMA,
  },
  {
    name: 'preflight_mcp',
    description:
      'Pre-flight check one vendor MCP server: returns official mcp_url, transport, auth, connect_token_tax, Grade, OWASP risk, schema_sha256, and 30d mutations.',
    annotations: { ...READ_ONLY_ANNOTATIONS, title: 'Pre-Flight MCP Vendor' },
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        vendor: { type: 'string', description: 'Vendor slug or domain (e.g. stripe, linear.app, webflow)' },
      },
      required: ['vendor'],
    },
    outputSchema: BASE_OUTPUT_SCHEMA,
  },
  {
    name: 'check_stack_token_tax',
    description:
      'Simulate mounting up to 15 MCP servers together: total 128k context tax, USD/1k turns, cross-server Lethal Trifecta toxic flow chain, tool collisions, and mount verdict.',
    annotations: { ...READ_ONLY_ANNOTATIONS, title: 'Check Stack Tax & Toxic Flow' },
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        vendors: {
          type: 'array',
          items: { type: 'string' },
          description: 'List of vendor slugs or domains (e.g. ["notion","resend","linear"])',
        },
      },
      required: ['vendors'],
    },
    outputSchema: BASE_OUTPUT_SCHEMA,
  },
  {
    name: 'get_server_dossier',
    description:
      'Fetch full Scanner v5 Agent Readiness Scorecard (Grade A+-F), Vendor Fix Report, 2026 X-Ray, 1-click Diet Profile allowedTools presets, and Ed25519 (EdDSA) signed verdict.',
    annotations: { ...READ_ONLY_ANNOTATIONS, title: 'Get Server Readiness Dossier' },
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        vendor: { type: 'string', description: 'Vendor slug or domain (e.g. zapier, webflow, mcpmesh)' },
      },
      required: ['vendor'],
    },
    outputSchema: BASE_OUTPUT_SCHEMA,
  },
  {
    name: 'compare_mcp_servers',
    description:
      'Head-to-head comparison of two MCP servers on Grade, token tax delta, USD/1k turns, OWASP safety, schema hallucination risk, and combined Lethal Trifecta.',
    annotations: { ...READ_ONLY_ANNOTATIONS, title: 'Compare Two MCP Servers' },
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        a: { type: 'string', description: 'First vendor slug (e.g. webflow)' },
        b: { type: 'string', description: 'Second vendor slug (e.g. posthog)' },
      },
      required: ['a', 'b'],
    },
    outputSchema: BASE_OUTPUT_SCHEMA,
  },
  {
    name: 'get_mcp_advisories',
    description:
      'Fetch active MCPMESH-2026 security & supply-chain advisories (OWASP MCP03 alerts, context mega-bloat, unguarded self-expansion tools, and live schema drift).',
    annotations: { ...READ_ONLY_ANNOTATIONS, title: 'Get MCP Security Advisories' },
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        limit: { type: 'number', minimum: 5, maximum: 50, description: 'Max advisories to return (5-50, default 20)' },
      },
    },
    outputSchema: BASE_OUTPUT_SCHEMA,
  },
  {
    name: 'get_mcp_events',
    description:
      'Fetch live CloudEvents 1.0 security & breaking-change events (rugpull_owasp_regression, capability_escalation, auth_posture_downgrade, breaking_change, token_tax_spike, schema_updated) for Cursor/Claude/local harnesses.',
    annotations: { ...READ_ONLY_ANNOTATIONS, title: 'Get MCP CloudEvents Stream' },
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        vendor: { type: 'string', description: 'Optional vendor slug filter (e.g. vercel, docsumo)' },
        severity: { type: 'string', enum: ['critical', 'high', 'medium', 'low'], description: 'Optional severity filter' },
        since: { type: 'string', description: 'Optional ISO-8601 timestamp to return only newer events' },
        limit: { type: 'number', minimum: 1, maximum: 50, description: 'Max events to return (1-50, default 20)' },
      },
    },
    outputSchema: BASE_OUTPUT_SCHEMA,
  },
  {
    name: 'get_methodology',
    description:
      'Return the exact deterministic Scanner v5 grading rubric (zero LLMs), why 128k effective context matters, USD/1k cost math, and privacy guarantees.',
    annotations: { ...READ_ONLY_ANNOTATIONS, title: 'Get Grading Methodology' },
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {},
    },
    outputSchema: BASE_OUTPUT_SCHEMA,
  },
  {
    name: 'get_protocol_history',
    description:
      'Fetch the citation-backed Model Context Protocol (MCP) specification timeline (2024-11-05 to 2025-11-25), SEPs (SEP-1865), deprecations, and live production adoption metrics across scanned servers.',
    annotations: { ...READ_ONLY_ANNOTATIONS, title: 'Get MCP Protocol History' },
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        category: {
          type: 'string',
          enum: ['spec', 'sep', 'deprecation', 'sdk', 'registry'],
          description: 'Optional milestone category filter',
        },
        version: {
          type: 'string',
          description: 'Optional spec version or SEP filter (e.g. 2025-03-26, 2025-06-18, SEP-1865)',
        },
        since: {
          type: 'string',
          description: 'Optional strict YYYY-MM-DD start date filter',
        },
        breaking_only: {
          type: 'boolean',
          description: 'If true, return only breaking protocol changes/deprecations',
        },
      },
    },
    outputSchema: BASE_OUTPUT_SCHEMA,
  },
  {
    name: 'audit_mcp_url',
    description:
      'Run a live, SSRF-hardened Scanner v5 audit against any public https:// Streamable HTTP MCP endpoint URL and/or validate an Official Registry server.json (2025-12-11) manifest, returning Grade A+-F, 128k context tax, USD/1k turns, OWASP MCP03/06 findings, Read-Only Diet Profile, and fix checklist.',
    annotations: { ...READ_ONLY_ANNOTATIONS, openWorldHint: true, title: 'Live Audit MCP URL or server.json' },
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        url: {
          type: 'string',
          description: 'Public https:// Streamable HTTP MCP endpoint URL to probe live (e.g. https://mcpmesh.com/api/mcp)',
        },
        server_json: {
          type: 'string',
          description: 'Optional raw JSON string of an Official MCP Registry server.json (2025-12-11) manifest to validate',
        },
      },
    },
    outputSchema: BASE_OUTPUT_SCHEMA,
  },
  {
    name: 'get_mcp_mutations',
    description:
      'Fetch recent MCP schema hash mutations (rugpull alerts) and high prompt-injection / high token-tax MCP servers.',
    annotations: { ...READ_ONLY_ANNOTATIONS, title: 'Get MCP Mutations' },
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        limit: { type: 'number', minimum: 1, maximum: 50, description: 'Max alerts to return (1-50, default 20)' },
      },
    },
    outputSchema: BASE_OUTPUT_SCHEMA,
  },
  {
    name: 'get_mcp_leaderboard',
    description:
      'Fetch Top heaviest context-token-tax MCP servers, leanest verified MCP servers, and most-mutated MCPs in the last 30 days.',
    annotations: { ...READ_ONLY_ANNOTATIONS, title: 'Get MCP Leaderboard' },
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        limit: { type: 'number', minimum: 5, maximum: 25, description: 'Rows per section (5-25, default 15)' },
      },
    },
    outputSchema: BASE_OUTPUT_SCHEMA,
  },
  {
    name: 'get_mcp_history',
    description:
      'Fetch the append-only schema snapshot timeline, per-tool diffs, OWASP MCP03 findings, and compact latest tool summary for a vendor MCP server.',
    annotations: { ...READ_ONLY_ANNOTATIONS, title: 'Get MCP History' },
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        vendor: { type: 'string', description: 'Vendor slug or domain (e.g. stripe, linear, supabase)' },
        limit: { type: 'number', minimum: 1, maximum: 20, description: 'Max snapshots to return (1-20, default 10)' },
      },
      required: ['vendor'],
    },
    outputSchema: BASE_OUTPUT_SCHEMA,
  },
  {
    name: 'get_mcp_claim',
    description:
      'Cite or verify individual atomic MCP claims (tool presence/hash, schema diff, OWASP finding, server version, OAuth metadata, availability transition) by claim_id or server slug, with endpoint, timestamps, source, structured snapshot policy, and RFC 6962 Merkle proof.',
    annotations: { ...READ_ONLY_ANNOTATIONS, title: 'Get Atomic MCP Claim' },
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        claim_id: {
          type: 'string',
          description: 'Optional exact claim_id to resolve with inline RFC 6962 Merkle proof (e.g. clm:notion:<sha12>:tool:notion-search)',
        },
        vendor: {
          type: 'string',
          description: 'Vendor slug or domain when listing atomic claims (e.g. notion, stripe, mcpmesh)',
        },
        type: {
          type: 'string',
          enum: ['tool', 'diff', 'owasp', 'version', 'auth', 'availability'],
          description: 'Optional claim type filter when listing claims for a vendor',
        },
        date: {
          type: 'string',
          pattern: '^\\d{4}-\\d{2}-\\d{2}$',
          description: 'Optional UTC YYYY-MM-DD date to list claims from the snapshot observed on or before that date',
        },
        tool: {
          type: 'string',
          description: 'Optional tool name substring filter when listing claims',
        },
        limit: {
          type: 'number',
          minimum: 1,
          maximum: 100,
          description: 'Max claims to return when listing (1-100, default 25)',
        },
      },
    },
    outputSchema: BASE_OUTPUT_SCHEMA,
  },
  {
    name: 'verify_mcp_hash',
    description:
      'Cryptographically verify whether mcpmesh observed a specific MCP schema_sha256 hash, returning timestamp, server slug, OWASP risk, and daily Merkle root.',
    annotations: { ...READ_ONLY_ANNOTATIONS, title: 'Verify MCP Schema Hash' },
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        hash: {
          type: 'string',
          pattern: '^[a-fA-F0-9]{12,64}$',
          description: '12-64 hex character SHA-256 hash of canonical tools/list schema',
        },
      },
      required: ['hash'],
    },
    outputSchema: BASE_OUTPUT_SCHEMA,
  },
  {
    name: 'search_tools',
    description:
      'Search individual MCP tools across all snapshotted servers by query, capability category, max token cost, and OWASP clean-only filter.',
    annotations: { ...READ_ONLY_ANNOTATIONS, title: 'Search MCP Tools' },
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        q: { type: 'string', description: 'Search query (tool name, excerpt, or server slug)' },
        label: {
          type: 'string',
          enum: ['read', 'write', 'delete', 'billing', 'messaging', 'admin'],
          description: 'Optional capability filter',
        },
        max_tokens: { type: 'number', minimum: 1, description: 'Optional maximum token cost per tool' },
        clean_only: { type: 'boolean', description: 'If true, exclude tools/servers with OWASP findings' },
        limit: { type: 'number', minimum: 1, maximum: 50, description: 'Max hits (1-50, default 20)' },
      },
    },
    outputSchema: BASE_OUTPUT_SCHEMA,
  },
  {
    name: 'generate_mcp_pin',
    description:
      'Read-only: generate an Ed25519 (EdDSA) signed mcp-lock.json, Lethal Trifecta check, tool collisions, and GitHub Action workflow to fail CI on silent rugpull mutations.',
    annotations: { ...READ_ONLY_ANNOTATIONS, title: 'Generate MCP CI Pin' },
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        vendors: {
          type: 'array',
          items: { type: 'string' },
          description: 'List of vendor slugs or domains to pin',
        },
      },
      required: ['vendors'],
    },
    outputSchema: BASE_OUTPUT_SCHEMA,
  },
  {
    name: 'discover_repo_mcps',
    description:
      'Audit a repo manifest (package.json, requirements.txt, pyproject.toml, go.mod, Cargo.toml, Gemfile, composer.json, pom.xml, .mcp.json) or vendor list to get Before/After Diet .mcp.json, SEC/EFF/CMP stack scores, freshness & 30d drift, transitive GDPR DPA subprocessors & SPOFs, mcp-lock.json, and Ed25519 CycloneDX SBOM.',
    annotations: { ...READ_ONLY_ANNOTATIONS, title: 'Discover Repo MCPs & Subprocessor X-Ray' },
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        raw_text: {
          type: 'string',
          description:
            'Raw manifest contents (package.json, requirements.txt, go.mod, Cargo.toml, .mcp.json) or comma-separated vendor list (secrets stripped)',
        },
        vendors: {
          type: 'array',
          items: { type: 'string' },
          description: 'Optional array of vendor slugs or domains (e.g. ["vercel","stripe","posthog"])',
        },
      },
    },
    outputSchema: BASE_OUTPUT_SCHEMA,
  },
  {
    name: 'get_mcp_dependencies',
    description:
      'Inspect the supply-chain provenance, publisher ownership, 1-hop & hidden 2-hop GDPR DPA subprocessors, downstream MCP/company blast radius, paired-MCP Trifecta risks, and similar MCP peers for one vendor.',
    annotations: { ...READ_ONLY_ANNOTATIONS, title: 'Inspect MCP Dependency Graph' },
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        vendor: {
          type: 'string',
          description: 'Vendor slug or domain (e.g. sentry, cloudflare, notion, stripe)',
        },
        max_items: {
          type: 'integer',
          minimum: 1,
          maximum: 25,
          description: 'Max items per graph list (keyless capped at 5; API key up to 25).',
        },
      },
      required: ['vendor'],
    },
    outputSchema: BASE_OUTPUT_SCHEMA,
  },
  {
    name: 'evaluate_mcp_policy',
    description:
      'Read-only: Evaluate an MCP server stack against a declarative zero-trust policy preset (startup-lean, enterprise-soc2, eu-zero-ai-subprocessors, zero-trifecta-strict) or custom JSON rules (max_stack_tokens, min_security_score, block_owasp_findings, block_lethal_trifecta, require_trust_center, block_subprocessors, block_ai_subprocessors). Returns ALLOW|WARN|BLOCK, verifiable clm: citations, Read-Only Diet auto-remediation, and an Ed25519 signed receipt.',
    annotations: { ...READ_ONLY_ANNOTATIONS, title: 'Evaluate MCP Policy Firewall' },
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        vendors: {
          type: 'array',
          items: { type: 'string' },
          minItems: 1,
          maxItems: 15,
          description: 'Vendor slugs to evaluate against the policy (e.g. ["notion", "linear", "vercel", "zapier"]).',
        },
        preset: {
          type: 'string',
          enum: ['startup-lean', 'enterprise-soc2', 'eu-zero-ai-subprocessors', 'zero-trifecta-strict'],
          description: 'Built-in policy preset (default: startup-lean).',
        },
        max_stack_tokens: {
          type: 'integer',
          minimum: 0,
          maximum: 500000,
          description: 'Optional override for combined upfront 128k context token budget (0 disables).',
        },
        min_security_score: {
          type: 'integer',
          minimum: 0,
          maximum: 100,
          description: 'Optional override for minimum per-server Security trust dimension (0-100).',
        },
        require_trust_center: {
          type: 'boolean',
          description: 'Optional override requiring every mounted server to have a verified Trust Center.',
        },
        block_subprocessors: {
          type: 'array',
          items: { type: 'string' },
          maxItems: 20,
          description: 'Optional list of blocked 4th-party GDPR DPA subprocessor slugs (e.g. ["openai", "anthropic"]).',
        },
        block_ai_subprocessors: {
          type: 'boolean',
          description: 'Optional override blocking any 4th-party AI subprocessor in vendor GDPR DPAs.',
        },
      },
      required: ['vendors'],
    },
    outputSchema: BASE_OUTPUT_SCHEMA,
  },
  {
    name: 'search',
    description:
      'Search indexed MCP servers and tools on mcpmesh.com by vendor name, domain, or capability keyword. Returns canonical document IDs, titles, and URLs for follow-up fetch calls (OpenAI Deep Research & ChatGPT connector compatible).',
    annotations: { ...READ_ONLY_ANNOTATIONS, title: 'Search MCP Servers & Tools' },
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        query: {
          type: 'string',
          description: 'Vendor slug, company name, or tool capability keyword (e.g. "notion", "stripe", "calendar").',
        },
        limit: {
          type: 'integer',
          minimum: 1,
          maximum: 25,
          description: 'Maximum results to return (1-25, default 10).',
        },
      },
      required: ['query'],
    },
    outputSchema: {
      type: 'object',
      properties: {
        ok: { type: 'boolean' },
        results: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              title: { type: 'string' },
              url: { type: 'string' },
            },
            required: ['id', 'title', 'url'],
          },
        },
      },
      required: ['ok', 'results'],
    },
  },
  {
    name: 'fetch',
    description:
      'Fetch the full deterministic MCPMesh security dossier, 128k context token tax, OWASP MCP03 findings, or atomic claim record for a document ID returned by search (e.g. "server:notion" or "claim:..."). OpenAI Deep Research & ChatGPT connector compatible.',
    annotations: { ...READ_ONLY_ANNOTATIONS, title: 'Fetch MCPMesh Document' },
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        id: {
          type: 'string',
          description: 'Canonical document ID returned by search (e.g. "server:notion", bare vendor slug "notion", or "claim:clm:...").',
        },
      },
      required: ['id'],
    },
    outputSchema: {
      type: 'object',
      properties: {
        ok: { type: 'boolean' },
        id: { type: 'string' },
        title: { type: 'string' },
        text: { type: 'string' },
        url: { type: 'string' },
        metadata: { type: 'object' },
      },
      required: ['ok', 'id', 'title', 'text', 'url'],
    },
  },
];
