// backend/src/cron/dailyStats.cron.js
import cron from "node-cron";
import db from "../config/db.js";
import { fetchStatsFromFlow } from "../services/flow.service.js";

/** 💰 Règle d'affiliation : 5$ si ≤50 conv, 10$ si >50 */
function computeAffiliateEarnings(conversions) {
  return conversions * 10;
}

/** 📅 YYYY-MM-DD en fuseau Europe/Paris (pas UTC) */
function parisISODate(d = new Date()) {
  // On reconstruit une date locale Paris sans décalage UTC
  const fmt = new Intl.DateTimeFormat("fr-FR", {
    timeZone: "Europe/Paris",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const parts = fmt.formatToParts(d).reduce((acc, p) => {
    acc[p.type] = p.value;
    return acc;
  }, {});
  // parts: { day:"dd", month:"mm", year:"yyyy" }
  return `${parts.year}-${parts.month}-${parts.day}`;
}

/** 🏃 Job quotidien : agrège “aujourd’hui” côté Flow et upsert en BDD */
export async function runDailyStatsJob() {
  console.log("🚀 Cron: Mise à jour des stats quotidiennes (Europe/Paris)");

  // 1) Tous les affiliés actifs
  const [users] = await db.query(
    "SELECT id, sub3 FROM users WHERE role = 'affiliate' AND active = 1"
  );

  // 2) Date logique (jour Paris)
  const dateISO = parisISODate();

  // 3) Pour chaque affilié → fetch Flow (today) → upsert
  for (const user of users) {
    try {
      const flow = await fetchStatsFromFlow(user.sub3, "today");
      const affiliateEarn = computeAffiliateEarnings(flow.conversions);

      await db.query(
        `INSERT INTO daily_stats (user_id, date, clicks, conversions, affiliate_earnings, flow_earnings)
         VALUES (?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           clicks = VALUES(clicks),
           conversions = VALUES(conversions),
           affiliate_earnings = VALUES(affiliate_earnings),
           flow_earnings = VALUES(flow_earnings),
           updated_at = NOW()`,
        [
          user.id,
          dateISO,
          flow.clicks,
          flow.conversions,
          affiliateEarn,
          flow.earnings,
        ]
      );

      console.log(`✅ sub3=${user.sub3} → ${dateISO} upsert OK`);
    } catch (err) {
      console.error(`❌ sub3=${user.sub3} erreur upsert`, err?.message || err);
    }
  }

  console.log("🎯 Cron terminé");
}

/** ⏰ Planification : toutes les heures France */
cron.schedule(
  "0 * * * *",
  async () => {
    await runDailyStatsJob();
  },
  { timezone: "Europe/Paris" }
);

console.log("🗓️  Cron dailyStats planifié chaque heure");