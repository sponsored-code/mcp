<p align="center">
  <a href="https://sponsoredcode.com"><img src="https://sponsoredcode.com/mascot/mcp.webp" alt="Sponsored Code — brand MCP server" width="300" /></a>
</p>

# [<img src="https://sponsoredcode.com/sponsored-code-mark.svg" alt="Sponsored Code" />](https://sponsoredcode.com)

[![npm](https://img.shields.io/npm/v/sponsored-code-mcp?color=cb3837&logo=npm)](https://www.npmjs.com/package/sponsored-code-mcp)
[![license](https://img.shields.io/badge/license-source--available-blue)](./LICENSE)
[![sponsoredcode.com](https://img.shields.io/badge/web-sponsoredcode.com-111)](https://sponsoredcode.com)

## Brand MCP server

Manage your [Sponsored Code](https://sponsoredcode.com) campaigns from Claude — or any Model Context Protocol
client — right inside the chat. Ask *"how are my ads doing?"* or *"launch a campaign for X"*. It's the brand
[SDK](https://www.npmjs.com/package/@sponsored-code/sdk) wrapped as an MCP server, and it signs in with an **API key**.

Runs over stdio via `npx` — no install, no wallet, no browser.

## Get an API key

In the [dashboard](https://sponsoredcode.com/dashboard), open **Settings → API keys** and create a key. You'll
see the secret (`scode_live_…`) **once** — store it safely. A key is scoped to one team and to **read** and/or
**write**:

- **read** — analytics, impressions, list campaigns
- **write** — create, pause, and resume campaigns

A key can't move funds or change a payout wallet. Revoke it any time from the same screen.

## Configure your client

**Any MCP-capable CLI** — Claude Code, Codex, Gemini, and friends all share the same `mcp add` subcommand, so swap the binary for your tool:

```bash
claude mcp add sponsored-code \
  --env SCODE_API_KEY=scode_live_your_key \
  -- npx -y sponsored-code-mcp
```

**Claude Desktop** (`claude_desktop_config.json`) or **Cursor** (`~/.cursor/mcp.json`):

```json
{
  "mcpServers": {
    "sponsored-code": {
      "command": "npx",
      "args": ["-y", "sponsored-code-mcp"],
      "env": { "SCODE_API_KEY": "scode_live_your_key" }
    }
  }
}
```

## Tools

| tool | scope | what it does |
|---|---|---|
| `whoami` | read | The team and scopes your key resolves to. |
| `analytics` | read | Impressions, spend, reach, clicks, geography, per-campaign. |
| `recent_impressions` | read | Your team's most recent impressions. |
| `list_campaigns` | read | Every campaign in the team and its status. |
| `create_campaign` | write | Launch a campaign into the live auction. |
| `set_campaign_status` | write | Pause or resume a campaign. |

Analytics are aggregate — the API never exposes an individual developer's wallet or IP.

## Learn more

- [Docs → MCP for brands](https://sponsoredcode.com/docs/mcp/brands)
- [Docs → SDK & API](https://sponsoredcode.com/docs/sdk) — the same actions from your own code.

## License

[PolyForm Shield 1.0.0](./LICENSE) — source-available. See [sponsoredcode.com](https://sponsoredcode.com).
