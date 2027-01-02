# MCP Mesh (`com.mcpmesh/mcp`)

[![MCP Mesh Self-Audit Grade](https://mcpmesh.com/badge/mcpmesh.svg)](https://mcpmesh.com/server/mcpmesh)
[![Official MCP Registry](https://img.shields.io/badge/MCP%20Registry-com.mcpmesh%2Fmcp-c8ff3a?style=flat&labelColor=0d0e13)](https://registry.modelcontextprotocol.io/v0.1/servers/com.mcpmesh%2Fmcp/versions/latest)
[![GitHub Marketplace](https://img.shields.io/badge/GitHub%20Marketplace-mcpmesh%2Fpin--action-ff7a00?style=flat&labelColor=0d0e13&logo=github)](https://github.com/marketplace/actions/mcpmesh-pin-rug-pull-guard)
[![Code License: MIT](https://img.shields.io/badge/Code-MIT-22f1ff?style=flat&labelColor=0d0e13)](./LICENSE)
[![Data License: CC BY-SA 4.0](https://img.shields.io/badge/Data-CC%20BY--SA%204.0-22f1ff?style=flat&labelColor=0d0e13)](https://creativecommons.org/licenses/by-sa/4.0/)

**Deterministic (zero-LLM) MCP Pre-Flight DNS, Scanner v5 Grader, Supply-Chain Dependency Graph & Cryptographic Transparency Log.**

Verify any Model Context Protocol (MCP) server **before** your agent connects:
- **128k Context Token Tax & USD/1k Turns** (default baseline: Claude Sonnet 4 @ \$3.00/1M uncached, \$0.30/1M cached)
- **Independent Trust Dimensions (`trust-v1`)** — separate `0–100` `Security`, `Efficiency`, and `Compatibility` scores alongside Agent Readiness Grades (`A+`–`F`)
- **OWASP MCP03/MCP06** tool-poisoning, cross-tool shadowing, HITL annotation-mismatch, and exfiltration scans
- **Cross-Server Lethal Trifecta** (Untrusted Input + Private Data + Outbound Channel), tool-name collisions & **1-Click Read-Only Diet Profiles** (`allowedTools`)
- **Per-Server Dependency & Blast-Radius Graph** — code-to-endpoint provenance, 1-hop & hidden 2-hop GDPR DPA subprocessors, shared SPOFs, and lockfile → `.mcp.json` + Ed25519 CycloneDX SBOM generation (`/stack`)
- **Declarative Zero-Trust MCP Policy Firewall (`/policy`, `POST /v1/policy/evaluate`, `evaluate_mcp_policy`)** — enforce 4 built-in presets (`startup-lean`, `enterprise-soc2`, `eu-zero-ai-subprocessors`, `zero-trifecta-strict`) or custom JSON rules with atomic `clm:` violation citations, Read-Only Diet auto-remediation simulation, and Ed25519 signed receipts
- **Ed25519 (`EdDSA`) Signed Verdicts (`/.well-known/jwks.json`) & Append-Only RFC 6962 Merkle Transparency Log** anchored daily at `00:30 UTC` to GitHub + Bitcoin OpenTimestamps

![Webflow vs PostHog MCP Comparison](https://mcpmesh.com/og/compare/webflow-vs-posthog.png)

---

## Open-Source MCP Server, Scanner & Verifier Repositories

This repository ships the **zero-dependency MIT-licensed open-source reference & self-hostable MCP server** (`src/server.mjs`, `src/client.mjs`, `src/catalog.mjs`, `src/verify.mjs`, `bin/mcpmesh-mcp.mjs`) supporting both `stdio` and Streamable HTTP transports, backed by the public `https://mcpmesh.com/v1/*` REST APIs with built-in local Ed25519 (`EdDSA`) JWKS verification — alongside the Official MCP Registry manifest (`server.json`) and agent pre-flight skill.

> **Architecture transparency:** The hosted `https://mcpmesh.com/api/mcp` endpoint serves the identical 22-tool / 7-resource / 2-prompt contract directly from the indexed datastore. Every trust-critical layer (MCP server adapter, deterministic Scanner v5 rules, and cryptographic Merkle/Ed25519 verifiers) is open-source and independently auditable across `@mcpmesh`:

| Repository | License | What's Published |
|---|---|---|
| **[mcpmesh/mcpmesh-mcp](https://github.com/mcpmesh/mcpmesh-mcp)** | MIT (code) / CC-BY-SA-4.0 (data) | Zero-dependency Node 20+ open-source MCP server (`stdio` + Streamable HTTP), exact 22-tool catalog (`src/catalog.mjs`), local Ed25519 JWKS verifier (`src/verify.mjs`), live parity checker (`npm run verify:live`), `server.json`, and pre-flight skill |
| **[mcpmesh/scanner-benchmarks](https://github.com/mcpmesh/scanner-benchmarks)** | MIT | Open-source deterministic **Scanner v5 + `trust-v1` engine (`scanner.py`)**, 36-case OWASP/false-positive benchmark corpus, 5 documented static-scanning blind spots, `evaluate.py --strict`, and standalone zero-dependency grade rebuilder (`python3 verify_grade.py --url https://mcpmesh.com/api/mcp --compare-mcpmesh mcpmesh`) |
| **[mcpmesh/transparency-log](https://github.com/mcpmesh/transparency-log)** | CC-BY-SA-4.0 | Daily `00:30 UTC` append-only Merkle roots (`roots-v2/`), hash-chained `chain-v2.jsonl`, Bitcoin OpenTimestamps proof (`chain-v2.jsonl.ots`), errata log (`corrections.jsonl`), and zero-dependency RFC 8032 **Ed25519 + RFC 6962** offline verifier (`python3 verify.py --live --server mcpmesh`) |
| **[mcpmesh/pin-action](https://github.com/mcpmesh/pin-action)** ([GitHub Marketplace](https://github.com/marketplace/actions/mcpmesh-pin-rug-pull-guard)) | MIT | Zero-dependency GitHub Action (`uses: mcpmesh/pin-action@v1`) for CI schema-drift pinning, Declarative Policy Firewall gating, Lethal Trifecta checks, and SARIF 2.1.0 security alerts |

---

## Quick Connect (Zero Auth · Read-Only · Streamable HTTP · v2.3.0)

**Remote Endpoint:** `https://mcpmesh.com/api/mcp`  
**Server Version:** `2.3.0` · **Protocol:** Streamable HTTP (JSON-RPC 2.0, `2025-03-26` / `2025-06-18` / `2025-11-25`) · **Auth:** None required (optional free `X-Api-Key` via `POST https://mcpmesh.com/v1/keys`) · **All 22 tools:** `readOnlyHint: true`, `destructiveHint: false` (`audit_mcp_url` sets `openWorldHint: true`; all other 21 tools set `openWorldHint: false`)

### 1-Click Install (Cursor · VS Code · Claude Code · Preflight Skill)

- **[Install in Cursor (1-click)](cursor://anysphere.cursor-deeplink/mcp/install?name=mcpmesh&config=eyJ1cmwiOiJodHRwczovL21jcG1lc2guY29tL2FwaS9tY3AifQ%3D%3D)**
- **[Install in VS Code (1-click)](vscode:mcp/install?%7B%22name%22%3A%22mcpmesh%22%2C%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Fmcpmesh.com%2Fapi%2Fmcp%22%7D)**
- **Claude Code (1-liner):**
  ```bash
  claude mcp add --transport http mcpmesh https://mcpmesh.com/api/mcp
  ```
- **Agent Pre-Flight Skill (1-liner):**
  ```bash
  npx skills add mcpmesh/mcpmesh-mcp
  ```

### Self-Hosted / Local `stdio` or Streamable HTTP (Zero Dependencies · Node 20+)

Run the audited open-source MCP server locally over `stdio` or Streamable HTTP (with local Ed25519 JWKS verification on returned verdicts & policy receipts):

```bash
git clone https://github.com/mcpmesh/mcpmesh-mcp && cd mcpmesh-mcp

# Run unit tests (zero npm install needed)
npm test

# Verify 1:1 22-tool parity & live Ed25519 JWKS signature against mcpmesh.com
npm run verify:live

# Start over stdio (for local MCP clients)
node bin/mcpmesh-mcp.mjs --stdio

# Or start a local Streamable HTTP server on 127.0.0.1:3333/mcp
node bin/mcpmesh-mcp.mjs --http --port 3333
```

Optional environment variables: `MCPMESH_API_KEY` (free higher-quota key from `https://mcpmesh.com/keys`), `MCPMESH_BASE_URL` (default `https://mcpmesh.com`).

### Cursor / VS Code / Windsurf (`mcp.json`)
```json
{
  "mcpServers": {
    "mcpmesh": {
      "url": "https://mcpmesh.com/api/mcp"
    }
  }
}
```

### Direct CLI Pre-Flight (`curl`)
```bash
# Single vendor pre-flight card
curl -s https://mcpmesh.com/webflow

# Multi-vendor stack token tax + Lethal Trifecta check
curl -s "https://mcpmesh.com/v1/preflight?vendors=notion,resend,linear&format=md"

# Per-server supply-chain, GDPR DPA subprocessors & blast-radius graph
curl -s "https://mcpmesh.com/v1/servers/sentry/dependencies?format=md"

# Verify Ed25519 verdict + RFC 6962 Merkle proof offline (zero dependencies)
git clone https://github.com/mcpmesh/transparency-log && cd transparency-log
python3 verify.py --live --server mcpmesh
```

---

## Available MCP Tools (22 — All Read-Only + `outputSchema`)

| Tool | Purpose |
|---|---|
| `preflight_mcp` | Single-vendor MCP endpoint, 128k token tax, OWASP MCP03 risk, and mount verdict |
| `check_stack_token_tax` | Combined token tax, USD/1k turns, Lethal Trifecta legs, and cross-server tool collisions for a stack |
| `get_server_dossier` | Full Agent Readiness Grade (`A+`–`F`), 3 independent Trust Dimensions (`SEC`/`EFF`/`CMP`), Vendor Fix Report, Read-Only Diet Profiles, and Ed25519 (`EdDSA`) signed verdict |
| `compare_mcp_servers` | Head-to-head comparison of two MCP servers (token delta, USD delta, OWASP, schema risk, combined Toxic Flow) |
| `get_mcp_advisories` | Live `MCPMESH-2026-*` OWASP MCP03, mega-bloat, self-expansion, and schema-drift advisories |
| `get_mcp_events` | CloudEvents 1.0 real-time security & breaking-change stream (`rugpull_owasp_regression`, `capability_escalation`, `auth_posture_downgrade`, `breaking_change`, `token_tax_spike`) |
| `get_methodology` | Exact deterministic 100-point Scanner v5 grading rubric, `/keys` quota tiers, JWKS URL, and privacy guarantees |
| `get_mcp_mutations` | Recent live MCP schema hash mutations (rug-pull radar) and high-risk alerts |
| `get_mcp_leaderboard` | Heaviest connect token-tax servers vs leanest live-verified multi-tool servers |
| `get_mcp_history` | Append-only snapshot timeline and tool-level diffs for any server |
| `get_mcp_claim` | Resolve atomic verifiable claim citations (`clm:<slug>:<hash12>:<type>`) with inline RFC 6962 Merkle proofs |
| `get_mcp_dependencies` | Per-server code-to-endpoint provenance, corporate ownership, 1-hop & hidden 2-hop GDPR DPA subprocessors, downstream blast radius, paired MCPs, and similar MCP peers |
| `discover_repo_mcps` | Analyze repo manifests (`package.json`, `requirements.txt`, `go.mod`, etc.) or `.mcp.json` to generate audited Read-Only Diet configs, transitive subprocessor X-Ray, and Ed25519 CycloneDX SBOM |
| `evaluate_mcp_policy` | Evaluate an MCP stack against a Declarative Zero-Trust Policy preset (`startup-lean`, `enterprise-soc2`, `eu-zero-ai-subprocessors`, `zero-trifecta-strict`) or custom thresholds, returning `ALLOW`/`WARN`/`BLOCK`, atomic `clm:` violation citations, Read-Only Diet auto-remediation, and Ed25519 signed receipt |
| `audit_mcp_url` | Stateless, SSRF-hardened live audit of any public `https://` MCP endpoint or `server.json` manifest |
| `get_protocol_history` | MCP specification evolution timeline (`2024-11-05` → `2025-11-25`, SEP-1865 MCP Apps) and live adoption telemetry |
| `verify_mcp_hash` | Verify whether a `schema_sha256` hash was observed in the Merkle transparency log |
| `search_tools` | Search 21,000+ individual MCP tools by keyword, capability label, token ceiling, or OWASP cleanliness |
| `generate_mcp_pin` | Generate Ed25519 (`EdDSA`) signed `mcp-lock.json` pins (verifiable via `/.well-known/jwks.json`) and a `mcpmesh/pin-action@v1` GitHub Actions workflow |
| `open_mcpmesh_dashboard` | Render the interactive MCP Mesh Token-Tax & Security Radar dashboard view for a stack |
| `search` | OpenAI Deep Research / Custom MCP Connector compatible read-only server & tool search |
| `fetch` | OpenAI Deep Research / Custom MCP Connector compatible document fetch (`server:`, `claim:`, `advisory:`, `methodology`) |

### MCP Resources (Zero Extra Tool Tokens)
- `mcpmesh://methodology` — Full Scanner v5 grading rubric & 128k effective-context rationale
- `mcpmesh://advisories` — Live security & drift advisories feed
- `mcpmesh://self-audit` — Dogfooded live-wire audit of MCP Mesh itself (`Grade A+ · 100/100`)
- `mcpmesh://jwks.json` — Public Ed25519 (`EdDSA`) JSON Web Key Set (`kid: mcpmesh-ed25519-v1`)

### MCP Prompts
- `audit_mcp_stack` — End-to-end pre-flight audit of a comma-separated stack
- `compare_mcps` — Side-by-side comparison of two MCP servers

---

## Agent Skill (`skills/mcp-preflight`)

Install the pre-flight skill so Claude Code, Cursor, Codex, or Antigravity automatically audits token tax, OWASP MCP03 findings, and Lethal Trifecta risk before configuring any third-party MCP server:

```bash
npx skills add mcpmesh/mcpmesh-mcp
```

Or drop [skills/mcp-preflight/SKILL.md](./skills/mcp-preflight/SKILL.md) directly into your agent skills directory.

---

## Links & Security
- **Web App:** https://mcpmesh.com
- **GitHub Marketplace Action:** https://github.com/marketplace/actions/mcpmesh-pin-rug-pull-guard
- **Declarative Policy Firewall:** https://mcpmesh.com/policy
- **Methodology & Grading Spec:** https://mcpmesh.com/methodology
- **Self-Audit (`Grade A+ 100/100`):** https://mcpmesh.com/server/mcpmesh
- **Ed25519 Public Keys (JWKS):** https://mcpmesh.com/.well-known/jwks.json
- **Official Registry Manifest:** https://mcpmesh.com/server.json
- **Discovery Manifest:** https://mcpmesh.com/.well-known/mcp.json
- **Security Policy (RFC 9116):** https://mcpmesh.com/.well-known/security.txt (`security@mcpmesh.com`)
- **Contact:** https://mcpmesh.com/contact (`contact@mcpmesh.com`)
- **LLMs Overview:** https://mcpmesh.com/llms.txt

Operated by **Zilch Labs** (https://zilchlabs.com) · Licensed under **CC-BY-SA-4.0**.
