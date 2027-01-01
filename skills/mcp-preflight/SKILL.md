---
name: mcp-preflight
description: Pre-flight audit any MCP server or multi-server stack using MCP Mesh (mcpmesh.com) before installing, configuring, or recommending it. Checks 128k context token tax, USD/1k turns cost, 3 Independent Trust Dimensions (Security, Efficiency, Compatibility), OWASP MCP03/06 poisoning, cross-server Lethal Trifecta chains, declarative Zero-Trust Policy presets, transitive GDPR/AI subprocessors, Read-Only Diet Profiles, and Ed25519 + RFC 6962 cryptographic citation receipts. Activate whenever the user asks to add, compare, troubleshoot, secure, or audit an MCP server or mcp.json config.
---

# MCP Pre-Flight Security, Token-Tax & Policy Skill (v2.3.0)

Before installing, enabling, or recommending any third-party MCP server (in `.cursor/mcp.json`, `claude_desktop_config.json`, VS Code `mcp.json`, or an agent framework), run a deterministic zero-LLM pre-flight check via **MCP Mesh**.

## Connection (Zero Auth · 22 Read-Only Tools)
- **MCP Server (Streamable HTTP):** `https://mcpmesh.com/api/mcp`
- **1-Line Install:**
  - Claude Code: `claude mcp add --transport http mcpmesh https://mcpmesh.com/api/mcp`
  - Agent Skill: `npx skills add mcpmesh/mcpmesh-mcp`
- **HTTP/Markdown Fallbacks (no MCP client needed):**
  - Single vendor: `GET https://mcpmesh.com/{slug}?format=md`
  - Stack check: `GET https://mcpmesh.com/v1/preflight?vendors=a,b,c&format=md`
  - Full dossier: `GET https://mcpmesh.com/server/{slug}?format=md`
  - Policy Firewall: `POST https://mcpmesh.com/v1/policy/evaluate` (`startup-lean`, `enterprise-soc2`, `eu-zero-ai-subprocessors`, `zero-trifecta-strict`)
  - Compare two servers: `GET https://mcpmesh.com/v1/compare?a={slugA}&b={slugB}&format=md`

## Workflow

### 1. Single MCP Server Requested
- Call `preflight_mcp(vendor="<slug>")` (or fetch `https://mcpmesh.com/{slug}?format=md`).
- Always cite the returned inline `receipt` (`claim_id`, `schema_sha256`, `observed_at`, `confidence`, `proof_url`) when reporting metrics.
- Report the 3 Independent Trust Dimensions (`trust-v1`: **Security**, **Efficiency**, **Compatibility** `0–100`) alongside the legacy Grade, **128k context token tax**, and **USD/1,000 turns** (state baseline: *Claude Sonnet 4 @ \$3.00/1M uncached, \$0.30/1M cached*).
- If verdict is `BLOCK_INJECTION_RISK`, `CAUTION_HIGH_TOKEN_TAX`, or connect token tax `>= 25,000` tok:
  1. Call `get_server_dossier(vendor="<slug>")` to retrieve the **Vendor Fix Report** and **Read-Only Diet Profile** (`allowedTools` allowlist).
  2. Offer the **Read-Only Diet Profile** allowlist instead of mounting the entire catalog blindly.

### 2. Multiple MCP Servers / Existing `mcp.json` / CI Governance
- Call `check_stack_token_tax(vendors=[...])` or `evaluate_mcp_policy(vendors=[...], preset="enterprise-soc2")` (or `startup-lean`, `eu-zero-ai-subprocessors`, `zero-trifecta-strict`).
- Report:
  - Total **128k context utilization %** and **\$/1,000 turns**
  - Any **Lethal Trifecta** (`UNTRUSTED_INPUT` + `PRIVATE_DATA` + `OUTBOUND_CHANNEL`) exfiltration chain and whether Read-Only Diet mitigates it
  - Any **cross-server tool-name collisions** and **blocking policy violations** with atomic `clm:` citations
- Offer `generate_mcp_pin(vendors=[...])` to produce an **Ed25519 (`EdDSA`)** signed `mcp-lock.json` (`https://mcpmesh.com/.well-known/jwks.json`) and a `mcpmesh/pin-action@v1` GitHub Actions workflow (`policy-preset` / `policy-file` + SARIF 2.1.0).
- For code-to-endpoint provenance, 1-hop & hidden 2-hop GDPR DPA subprocessors, or blast radius, call `get_mcp_dependencies(vendor="<slug>")` or `discover_repo_mcps(...)`.
- To inspect a single atomic claim with an inline RFC 6962 Merkle proof, call `get_mcp_claim(claim_id="clm:...")`.

### 3. Comparing Alternatives & Independent Verification
- Call `compare_mcp_servers(a="<slugA>", b="<slugB>")` and cite the returned `citations[]` receipts.
- Cite `mcpmesh://methodology` (https://mcpmesh.com/methodology) whenever explaining point deductions — grades are static `tools/list` schema snapshots, not runtime pentests, and can be rebuilt offline via `python3 verify_grade.py --url <mcp-url>` in `github.com/mcpmesh/scanner-benchmarks`.
