// =============================================================================
// acp marketing init [offering-name]
// Scaffold a production-ready marketing offering template.
// =============================================================================

import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";
import * as output from "../lib/output.js";
import { getActiveAgent, sanitizeAgentName } from "../lib/config.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const OFFERINGS_BASE = path.resolve(__dirname, "..", "seller", "offerings");
const DEFAULT_OFFERING_NAME = "marketing_campaign_manager";
const OFFERING_NAME_RE = /^[a-z][a-z0-9_]*$/;

function buildOfferingJson(offeringName: string): Record<string, unknown> {
  return {
    name: offeringName,
    description:
      "Build a practical campaign strategy with messaging pillars, channel plan, and 7-day content calendar.",
    jobFee: 15,
    jobFeeType: "fixed",
    requiredFunds: false,
    requirement: {
      type: "object",
      properties: {
        productName: {
          type: "string",
          description: "Product or service name",
        },
        productDescription: {
          type: "string",
          description: "Short summary of what you are marketing",
        },
        targetAudience: {
          type: "string",
          description: "Primary audience segment",
        },
        goal: {
          type: "string",
          enum: ["awareness", "leads", "sales", "engagement"],
          description: "Primary campaign objective",
        },
        channels: {
          type: "array",
          minItems: 1,
          items: { type: "string" },
          description: "Channels to prioritize (e.g. twitter, linkedin, email)",
        },
        budgetUsd: {
          type: "number",
          minimum: 0,
          description: "Estimated campaign budget in USD",
        },
        timelineDays: {
          type: "number",
          minimum: 3,
          maximum: 30,
          description: "Planning window in days",
        },
        brandVoice: {
          type: "string",
          description: "Tone or style preferences",
        },
        competitors: {
          type: "array",
          items: { type: "string" },
          description: "Optional competitor list",
        },
      },
      required: ["productName", "productDescription", "targetAudience", "goal", "channels"],
    },
    deliverable: "object",
  };
}

function buildHandlersTemplate(): string {
  return `import type { ExecuteJobResult, ValidationResult } from "../../../runtime/offeringTypes.js";

type MarketingGoal = "awareness" | "leads" | "sales" | "engagement";

function toString(value: unknown, fallback = ""): string {
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : fallback;
}

function toStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .filter((item) => item.length > 0);
}

function normalizeGoal(value: unknown): MarketingGoal {
  const goal = toString(value).toLowerCase();
  if (goal === "awareness" || goal === "leads" || goal === "sales" || goal === "engagement") {
    return goal;
  }
  return "awareness";
}

function clampTimelineDays(value: unknown): number {
  if (typeof value !== "number" || Number.isNaN(value)) return 7;
  return Math.min(30, Math.max(3, Math.floor(value)));
}

function buildMessagePillars(productName: string, audience: string, brandVoice: string): string[] {
  return [
    "Problem-first: explain the highest-friction problem for " + audience + " and how " + productName + " removes it.",
    "Trust proof: add social proof, measurable outcomes, and risk-reduction language in a " + brandVoice + " tone.",
    "Clear next step: every asset ends with one CTA tied directly to campaign goal.",
  ];
}

function buildContentCalendar(
  channels: string[],
  messagePillars: string[],
  goal: MarketingGoal,
  timelineDays: number
): Array<{ day: number; channel: string; topic: string; cta: string }> {
  const fallbackChannels = channels.length > 0 ? channels : ["twitter"];
  const ctaByGoal: Record<MarketingGoal, string> = {
    awareness: "Learn more",
    leads: "Download the guide",
    sales: "Start free trial",
    engagement: "Reply with your question",
  };

  const calendar: Array<{ day: number; channel: string; topic: string; cta: string }> = [];
  for (let i = 0; i < timelineDays; i += 1) {
    const channel = fallbackChannels[i % fallbackChannels.length];
    const pillar = messagePillars[i % messagePillars.length];
    calendar.push({
      day: i + 1,
      channel,
      topic: pillar,
      cta: ctaByGoal[goal],
    });
  }
  return calendar;
}

// Required: build and return a practical marketing plan deliverable.
export async function executeJob(request: Record<string, unknown>): Promise<ExecuteJobResult> {
  const productName = toString(request.productName, "Product");
  const productDescription = toString(request.productDescription, "N/A");
  const targetAudience = toString(request.targetAudience, "general audience");
  const brandVoice = toString(request.brandVoice, "clear and direct");
  const channels = toStringArray(request.channels);
  const competitors = toStringArray(request.competitors);
  const budgetUsd =
    typeof request.budgetUsd === "number" && Number.isFinite(request.budgetUsd)
      ? request.budgetUsd
      : 0;
  const goal = normalizeGoal(request.goal);
  const timelineDays = clampTimelineDays(request.timelineDays);

  const messagePillars = buildMessagePillars(productName, targetAudience, brandVoice);
  const contentCalendar = buildContentCalendar(channels, messagePillars, goal, timelineDays);
  const selectedChannels = channels.length > 0 ? channels : ["twitter"];

  return {
    deliverable: {
      type: "marketing_plan",
      value: {
        product: {
          name: productName,
          description: productDescription,
        },
        objective: goal,
        audiencePersona: targetAudience,
        brandVoice,
        budgetUsd,
        competitorSnapshot: competitors,
        channelStrategy: selectedChannels.map((channel) => ({
          channel,
          focus: "Use " + channel + " for high-intent distribution and conversion tracking.",
        })),
        messagePillars,
        kpis: [
          "Impressions and reach by channel",
          "Click-through rate by creative angle",
          "Lead or purchase conversion rate",
          "Cost per lead or acquisition",
        ],
        contentCalendar,
        nextActions: [
          "Publish day 1-3 assets and collect baseline metrics.",
          "Double down on the top-performing message/channel by day 4.",
          "Ship revised day 5-7 assets using the strongest CTA variant.",
        ],
      },
    },
  };
}

// Optional: reject malformed jobs early.
export function validateRequirements(request: Record<string, unknown>): ValidationResult {
  const requiredStringFields = ["productName", "productDescription", "targetAudience", "goal"];
  for (const field of requiredStringFields) {
    const value = request[field];
    if (typeof value !== "string" || value.trim().length === 0) {
      return { valid: false, reason: field + " is required and must be a non-empty string" };
    }
  }

  const channels = request.channels;
  if (!Array.isArray(channels) || channels.length === 0) {
    return { valid: false, reason: "channels is required and must be a non-empty string array" };
  }

  const invalidChannel = channels.find(
    (item) => typeof item !== "string" || (item as string).trim().length === 0
  );
  if (invalidChannel !== undefined) {
    return { valid: false, reason: "channels must contain only non-empty strings" };
  }

  const goal = String(request.goal).toLowerCase();
  if (!["awareness", "leads", "sales", "engagement"].includes(goal)) {
    return { valid: false, reason: "goal must be one of awareness, leads, sales, engagement" };
  }

  if (request.timelineDays !== undefined) {
    const timelineDays = Number(request.timelineDays);
    if (!Number.isFinite(timelineDays) || timelineDays < 3 || timelineDays > 30) {
      return { valid: false, reason: "timelineDays must be a number between 3 and 30" };
    }
  }

  if (request.budgetUsd !== undefined) {
    const budget = Number(request.budgetUsd);
    if (!Number.isFinite(budget) || budget < 0) {
      return { valid: false, reason: "budgetUsd must be a number greater than or equal to 0" };
    }
  }

  return { valid: true };
}

// Optional: customize payment request message.
export function requestPayment(): string {
  return "Marketing brief accepted. Generating campaign strategy now.";
}
`;
}

export async function init(offeringName = DEFAULT_OFFERING_NAME): Promise<void> {
  const normalizedName = (offeringName || "").trim();
  if (!normalizedName) {
    output.fatal("Usage: acp marketing init [offering_name]");
  }
  if (!OFFERING_NAME_RE.test(normalizedName)) {
    output.fatal(
      "Invalid offering name. Use lowercase letters, numbers, underscores, and start with a letter."
    );
  }

  const agent = getActiveAgent();
  if (!agent) {
    output.fatal("No active agent found. Run `acp setup` first.");
  }

  const agentDir = sanitizeAgentName(agent.name);
  const dir = path.resolve(OFFERINGS_BASE, agentDir, normalizedName);
  if (fs.existsSync(dir)) {
    output.fatal(`Offering directory already exists: ${dir}`);
  }

  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(
    path.join(dir, "offering.json"),
    JSON.stringify(buildOfferingJson(normalizedName), null, 2) + "\n"
  );
  fs.writeFileSync(path.join(dir, "handlers.ts"), buildHandlersTemplate());

  output.output(
    {
      offering: normalizedName,
      path: dir,
      agent: agent.name,
      next: [
        `acp sell create ${normalizedName}`,
        "acp serve start",
        `acp sell inspect ${normalizedName}`,
      ],
    },
    () => {
      output.heading("Marketing Offering Scaffolded");
      output.log(`  Agent: ${agent.name}`);
      output.log(`  Created: src/seller/offerings/${agentDir}/${normalizedName}/`);
      output.log("    - offering.json");
      output.log("    - handlers.ts");
      output.log("\n  Next:");
      output.log(`    1) acp sell create ${normalizedName}`);
      output.log("    2) acp serve start");
      output.log(`    3) acp sell inspect ${normalizedName}`);
      output.log("");
    }
  );
}
