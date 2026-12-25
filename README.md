# MCP Mesh (`com.mcpmesh/mcp`)

[![MCP Mesh Self-Audit Grade](https://mcpmesh.com/badge/mcpmesh.svg)](https://mcpmesh.com/server/mcpmesh)
[![Official MCP Registry](https://img.shields.io/badge/MCP%20Registry-com.mcpmesh%2Fmcp-c8ff3a?style=flat&labelColor=0d0e13)](https://registry.modelcontextprotocol.io/v0.1/servers?search=mcpmesh)
[![License: CC BY-SA 4.0](https://img.shields.io/badge/License-CC%20BY--SA%204.0-22f1ff?style=flat&labelColor=0d0e13)](https://creativecommons.org/licenses/by-sa/4.0/)

**Deterministic (zero-LLM) MCP Pre-Flight DNS, Scanner v5 Grader & Supply-Chain Transparency Log.**

Verify any Model Context Protocol (MCP) server **before** your agent connects:
- **128k Context Token Tax & USD/1k Turns** (e.g. Webflow `180.1k tok / $540` vs PostHog `4.0k tok / $12`)
- **Agent Readiness Grades (`A+`–`F`)** with transparent point-deduction receipts
- **OWASP MCP03** tool-poisoning, cross-tool shadowing, and exfiltration scans
- **Cross-Server Lethal Trifecta** (Untrusted Input + Private Data + Outbound Channel) & tool-name collision detection
- **1-Click Read-Only Diet Profiles** (`allowedTools` allowlists) to shrink bloated servers safely
- **Append-Only Merkle Transparency Log** & `schema_sha256` CI pins to catch silent rug-pulls

![Webflow vs PostHog MCP Comparison](https://mcpmesh.com/og/compare/webflow-vs-posthog.png)

---

## Quick Connect (Zero Auth · Read-Only · Streamable HTTP)

**Remote Endpoint:** `https://mcpmesh.com/api/mcp`  
**Protocol:** Streamable HTTP (JSON-RPC 2.0, `2025-03-26`) · **Auth:** None required · **All 12 tools:** `readOnlyHint: true`

### Claude Code
```bash
claude mcp add --transport http mcpmesh https://mcpmesh.com/api/mcp
```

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

# Head-to-head comparison
curl -s "https://mcpmesh.com/v1/compare?a=webflow&b=posthog&format=md"
```

---

## Available MCP Tools (12 — All Read-Only + `outputSchema`)

| Tool | Purpose |
|---|---|
| `preflight_mcp` | Single-vendor MCP endpoint, 128k token tax, OWASP MCP03 risk, and mount verdict |
| `check_stack_token_tax` | Combined token tax, USD/1k turns, Lethal Trifecta legs, and cross-server tool collisions for a stack |
| `get_server_dossier` | Full Agent Readiness Grade (`A+`–`F`), 2026 Readiness Pack, Vendor Fix Report, Read-Only Diet Profiles, and signed verdict |
| `compare_mcp_servers` | Head-to-head comparison of two MCP servers (token delta, USD delta, OWASP, schema risk, combined Toxic Flow) |
| `get_mcp_advisories` | Live `MCPMESH-2026-*` OWASP MCP03, mega-bloat, self-expansion, and schema-drift advisories |
| `get_methodology` | Exact deterministic 100-point Scanner v5 grading rubric, 128k baseline math, and privacy guarantees |
| `get_mcp_mutations` | Recent live MCP schema hash mutations (rug-pull radar) and high-risk alerts |
| `get_mcp_leaderboard` | Heaviest connect token-tax servers vs leanest live-verified multi-tool servers |
| `get_mcp_history` | Append-only snapshot timeline and tool-level diffs for any server |
| `verify_mcp_hash` | Verify whether a `schema_sha256` hash was observed in the Merkle transparency log |
| `search_tools` | Search 19,600+ individual MCP tools by keyword, capability label, token ceiling, or OWASP cleanliness |
| `generate_mcp_pin` | Generate HMAC-signed `mcp-lock.json` pins and a GitHub Actions drift-check workflow |

### MCP Resources (Zero Extra Tool Tokens)
- `mcpmesh://methodology` — Full Scanner v5 grading rubric & 128k effective-context rationale
- `mcpmesh://advisories` — Live security & drift advisories feed
- `mcpmesh://self-audit` — Dogfooded live-wire audit of MCP Mesh itself (`Grade A+ · 100/100`)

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

## Links
- **Web App:** https://mcpmesh.com
- **Methodology & Grading Spec:** https://mcpmesh.com/methodology
- **Self-Audit (`Grade A+ 100`):** https://mcpmesh.com/server/mcpmesh
- **Official Registry Manifest:** https://mcpmesh.com/server.json
- **Discovery Manifest:** https://mcpmesh.com/.well-known/mcp.json
- **Atom Advisories Feed:** https://mcpmesh.com/advisories.xml
- **LLMs Overview:** https://mcpmesh.com/llms.txt

Operated by **Zilch Labs** · Licensed under **CC-BY-SA-4.0**.
