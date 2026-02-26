#!/usr/bin/env node

import fs from "fs";
import path from "path";

const DEFAULT_CSV_PATH = "templates/score-template.csv";
const csvPathArg = process.argv[2] || DEFAULT_CSV_PATH;
const csvPath = path.resolve(process.cwd(), csvPathArg);

const REQUIRED_COLUMNS = [
  "impressions",
  "likes",
  "replies",
  "reposts",
  "profile_clicks",
  "followers_gained",
  "reply_depth",
  "engagement_rate",
  "profile_click_rate",
  "score",
];

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    const next = text[i + 1];

    if (char === '"') {
      if (inQuotes && next === '"') {
        cell += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (char === "," && !inQuotes) {
      row.push(cell);
      cell = "";
      continue;
    }

    if ((char === "\n" || char === "\r") && !inQuotes) {
      if (char === "\r" && next === "\n") i += 1;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
      continue;
    }

    cell += char;
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }

  return rows.filter((r) => r.length > 0 && !(r.length === 1 && r[0] === ""));
}

function serializeCsv(rows) {
  return (
    rows
      .map((row) =>
        row
          .map((value) => {
            const safe = value == null ? "" : String(value);
            if (/[",\n\r]/.test(safe)) {
              return `"${safe.replaceAll('"', '""')}"`;
            }
            return safe;
          })
          .join(",")
      )
      .join("\n") + "\n"
  );
}

function toNum(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

function round(value, digits = 6) {
  const p = 10 ** digits;
  return Math.round(value * p) / p;
}

function main() {
  if (!fs.existsSync(csvPath)) {
    console.error(`CSV file not found: ${csvPath}`);
    process.exit(1);
  }

  const raw = fs.readFileSync(csvPath, "utf-8");
  const rows = parseCsv(raw);
  if (rows.length < 2) {
    console.error("CSV must include a header row and at least one data row.");
    process.exit(1);
  }

  const header = rows[0];
  const indexOf = Object.fromEntries(header.map((h, i) => [h, i]));

  for (const col of REQUIRED_COLUMNS) {
    if (indexOf[col] === undefined) {
      console.error(`Missing required column: ${col}`);
      process.exit(1);
    }
  }

  for (let r = 1; r < rows.length; r += 1) {
    const row = rows[r];
    while (row.length < header.length) row.push("");

    const impressions = toNum(row[indexOf.impressions]);
    const likes = toNum(row[indexOf.likes]);
    const replies = toNum(row[indexOf.replies]);
    const reposts = toNum(row[indexOf.reposts]);
    const profileClicks = toNum(row[indexOf.profile_clicks]);
    const followersGained = toNum(row[indexOf.followers_gained]);
    const replyDepth = Math.max(0, Math.min(1, toNum(row[indexOf.reply_depth])));

    const engagementRate = impressions > 0 ? (likes + replies + reposts) / impressions : 0;
    const profileClickRate = impressions > 0 ? profileClicks / impressions : 0;
    const score =
      followersGained * 0.4 + profileClickRate * 0.2 + engagementRate * 0.2 + replyDepth * 0.2;

    row[indexOf.engagement_rate] = String(round(engagementRate));
    row[indexOf.profile_click_rate] = String(round(profileClickRate));
    row[indexOf.score] = String(round(score));
  }

  fs.writeFileSync(csvPath, serializeCsv(rows), "utf-8");
  console.log(`Updated score columns in: ${csvPath}`);
}

main();
