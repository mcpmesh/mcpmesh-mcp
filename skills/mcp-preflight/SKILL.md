---
name: mcp-preflight
description: Pre-flight audit any MCP server or multi-server stack using MCP Mesh (mcpmesh.com) before installing, configuring, or recommending it. Checks 128k context token tax, USD/1k turns cost, Agent Readiness Grade (A+-F), OWASP MCP03 tool poisoning, cross-server Lethal Trifecta exfiltration chains, tool-name collisions, Read-Only Diet Profiles, and cryptographic schema_sha256 pins. Activate whenever the user asks to add, compare, troubleshoot, secure, or audit an MCP server or mcp.json config.
---

# MCP Pre-Flight Security & Token-Tax Skill

Before installing, enabling, or recommending any third-party MCP server (in `.cursor/mcp.json`, `claude_desktop_config.json`, VS Code `mcp.json`, or an agent framework), run a deterministic zero-LLM pre-flight check via **MCP Mesh**.

## Connection
- **MCP Server (Streamable HTTP, zero auth):** `https://mcpmesh.com/api/mcp`
- **HTTP/Markdown Fallback (no MCP client needed):**
  - Single vendor: `GET https://mcpmesh.com/{slug}?format=md`
  - Stack check: `GET https://mcpmesh.com/v1/preflight?vendors=a,b,c&format=md`
  - Full dossier: `GET https://mcpmesh.com/server/{slug}?format=md`
  - Compare two servers: `GET https://mcpmesh.com/v1/compare?a={slugA}&b={slugB}&format=md`

## Workflow

### 1. Single MCP Server Requested
- Call `preflight_mcp(vendor="<slug>")` (or fetch `https://mcpmesh.com/{slug}?format=md`).
- If the verdict is `BLOCK_INJECTION_RISK`, `CAUTION_HIGH_TOKEN_TAX`, or connect token tax `>= 25,000` tok:
  1. Immediately call `get_server_dossier(vendor="<slug>")` to retrieve the **Vendor Fix Report** and **Read-Only Diet Profile** (`allowedTools` allowlist).
  2. Warn the user with concrete numbers: **Grade**, **connect token tax (% of 128k)**, **USD/1k uncached turns**, and **OWASP MCP03 findings**.
  3. Offer the **Read-Only Diet Profile** allowlist instead of mounting the entire catalog blindly.

### 2. Multiple MCP Servers / Existing `mcp.json`
- Call `check_stack_token_tax(vendors=[...])`.
- Report:
  - Total **128k context utilization %** and **\$/1,000 turns**
  - Any **Lethal Trifecta** (`UNTRUSTED_INPUT` + `PRIVATE_DATA` + `OUTBOUND_CHANNEL`) exfiltration chain and which single tool/server to restrict to break the chain
  - Any **cross-server tool-name collisions** (e.g. duplicate `create_project` or `list_domains`)
- Offer `generate_mcp_pin(vendors=[...])` to produce an Ed25519 (`EdDSA`) signed `mcp-lock.json` (verifiable via `https://mcpmesh.com/.well-known/jwks.json`) and a `mcpmesh/pin-action@v1` GitHub Actions workflow for CI rug-pull protection.
- For supply-chain provenance, 1-hop & hidden 2-hop GDPR DPA subprocessors, or blast radius, call `get_mcp_dependencies(vendor="<slug>")` or `discover_repo_mcps(...)`.
- To cite an individual verifiable fact with an inline RFC 6962 Merkle proof, call `get_mcp_claim(claim_id="clm:...")`.

### 3. Comparing Alternatives
- Call `compare_mcp_servers(a="<slugA>", b="<slugB>")` and summarize the winner across Grade, token delta, USD/1k turns saved, OWASP risk, and combined Toxic Flow.

### 4. Explaining Grades
- Cite `mcpmesh://methodology` (https://mcpmesh.com/methodology) whenever explaining point deductions or why the 128k effective-context ceiling matters even on 1M-window models.
