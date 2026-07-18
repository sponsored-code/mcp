#!/usr/bin/env node
// MCP server for the Sponsored Code brand API: campaigns + analytics from Claude or any MCP client, authed
// by an API key (SCODE_API_KEY). Read tools need a read key; create/status need a write key.
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { ListToolsRequestSchema, CallToolRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import { pathToFileURL } from "node:url";
import { SponsoredCode, type CreateCampaignInput, type CampaignStatus } from "@sponsored-code/sdk";
import { MCP_VERSION } from "./version.js";

const TOOLS = [
  { name: "whoami", description: "The team and scopes this API key resolves to — verify the key works.", inputSchema: { type: "object", properties: {} } },
  { name: "analytics", description: "Aggregate analytics for the team: impressions, spend, reach, clicks, geography, per-campaign.", inputSchema: { type: "object", properties: {} } },
  { name: "recent_impressions", description: "The team's most recent impressions (newest first).", inputSchema: { type: "object", properties: { limit: { type: "number", description: "1–100, default 20" } } } },
  { name: "list_campaigns", description: "Every campaign in the key's team and its status.", inputSchema: { type: "object", properties: {} } },
  {
    name: "create_campaign",
    description: "Launch a campaign (needs a write-scoped key).",
    inputSchema: {
      type: "object",
      required: ["brand", "tagline", "url"],
      properties: {
        brand: { type: "string" }, tagline: { type: "string" }, url: { type: "string" },
        bidUsdCpm: { type: "number", description: "Max CPM in USD (default 20)" },
        budgetUsd: { type: "number", description: "USDC budget (default 500)" },
        color: { type: "string", description: "Hex color (default #2563eb)" },
        targetCountries: { type: "array", items: { type: "string" }, description: "Restrict serving to these ISO 3166 alpha-2 countries (e.g. [\"US\",\"DE\"]). Omit = everywhere." },
      },
    },
  },
  {
    name: "set_campaign_status",
    description: "Pause or resume one of your team's campaigns (needs a write-scoped key).",
    inputSchema: {
      type: "object",
      required: ["campaignId", "status"],
      properties: {
        campaignId: { type: "string", description: "The campaign id (from list_campaigns)." },
        status: { type: "string", enum: ["active", "paused"] },
      },
    },
  },
];

export async function runMcpServer(): Promise<void> {
  process.env.SCODE_NO_UPDATE_CHECK ??= "1"; // an MCP server shouldn't ping the npm registry on startup
  const scode = new SponsoredCode();
  const server = new Server({ name: "sponsored-code", version: MCP_VERSION }, { capabilities: { tools: {} } });

  server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: TOOLS }));

  server.setRequestHandler(CallToolRequestSchema, async (req) => {
    const args = (req.params.arguments ?? {}) as Record<string, unknown>;
    const ok = (data: unknown) => ({ content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }] });
    try {
      switch (req.params.name) {
        case "whoami": return ok(await scode.whoami());
        case "analytics": return ok(await scode.analytics());
        case "recent_impressions": return ok(await scode.impressions({ limit: Number(args.limit) || undefined }));
        case "list_campaigns": return ok(await scode.campaigns.list());
        case "create_campaign": return ok(await scode.campaigns.create(args as unknown as CreateCampaignInput));
        case "set_campaign_status": return ok(await scode.campaigns.setStatus(String(args.campaignId ?? ""), String(args.status ?? "") as CampaignStatus));
        default: throw new Error(`Unknown tool: ${req.params.name}`);
      }
    } catch (e) {
      return { isError: true, content: [{ type: "text" as const, text: e instanceof Error ? e.message : String(e) }] };
    }
  });

  await server.connect(new StdioServerTransport());
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  runMcpServer().catch((e) => { console.error(e instanceof Error ? e.message : String(e)); process.exit(1); });
}
