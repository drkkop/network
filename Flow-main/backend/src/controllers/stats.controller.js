// backend/src/controllers/stats.controller.js
import db from "../config/db.js";
import { fetchStatsFromFlow, fetchStatsHistoryFromFlow } from "../services/flow.service.js";
/** Utils */
function toISODate(d) {
  const z = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  return z.toISOString().slice(0, 10);
}
function todayISO() {
  const n = new Date();
  return toISODate(n);
}
function yesterdayISO() {
  const n = new Date();
  n.setDate(n.getDate() - 1);
  return toISODate(n);
}
function daysBackISO(nDays) {
  const n = new Date();
  n.setDate(n.getDate() - nDays);
  return toISODate(n);
}
function rangeLast7() {
  const to = todayISO();               // J
  const from = daysBackISO(6);         // J-6
  return { from, to };
}
function computeAffiliateEarnings(conversions) {
  return conversions * 10;
}

/**
 * Flow par date précise (date_from === date_to === dateISO)
 * On garde ici en local pour éviter de toucher flow.service.js
 */
async function fetchOneDayFromFlow(sub3, dateISO) {
  // On réutilise fetchStatsFromFlow si tu préfères, mais ici on force la date exacte
  const API_URL = "https://api-flownetwork.affise.com/3.0/stats/custom";
  const params = {
    "slice[]": "sub3",
    "filter[sub3]": sub3,
    "filter[date_from]": dateISO,
    "filter[date_to]": dateISO,
    "conversionTypes[]": "total",
  };
  const axios = (await import("axios")).default;
  try {
    const res = await axios.get(API_URL, {
      headers: { "API-Key": process.env.FLOW_API_KEY },
      params,
    });
    const stat = res.data?.stats?.[0];
    return {
      clicks: Number(stat?.traffic?.raw ?? 0),
      conversions: Number(stat?.actions?.total?.count ?? 0),
      earnings: Number(stat?.actions?.total?.revenue ?? 0),
    };
  } catch (e) {
    console.error("❌ Flow one-day error:", e?.response?.data || e.message);
    return { clicks: 0, conversions: 0, earnings: 0 };
  }
}

/** Upsert une journée dans daily_stats */
async function upsertDailyRow({ userId, dateISO, clicks, conversions, flowEarnings }) {
  const affiliate = computeAffiliateEarnings(conversions);
  await db.query(
    `INSERT INTO daily_stats (user_id, date, clicks, conversions, affiliate_earnings, flow_earnings)
     VALUES (?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       clicks = VALUES(clicks),
       conversions = VALUES(conversions),
       affiliate_earnings = VALUES(affiliate_earnings),
       flow_earnings = VALUES(flow_earnings),
       updated_at = NOW()`,
    [userId, dateISO, clicks, conversions, affiliate, flowEarnings]
  );
}

/** Récupère une journée depuis la BDD (ou null) */
async function getDailyFromDB(userId, dateISO) {
  const [rows] = await db.query(
    `SELECT clicks, conversions, affiliate_earnings, flow_earnings
     FROM daily_stats
     WHERE user_id = ? AND date = ?`,
    [userId, dateISO]
  );
  return rows[0] || null;
}

/** Somme 7 jours depuis la BDD (retourne {clicks, conversions, affiliate_earnings}) */
async function getWeekSumFromDB(userId, fromISO, toISO) {
  const [rows] = await db.query(
    `SELECT 
        COALESCE(SUM(clicks),0) AS clicks,
        COALESCE(SUM(conversions),0) AS conversions,
        COALESCE(SUM(affiliate_earnings),0) AS affiliate_earnings
     FROM daily_stats
     WHERE user_id = ? AND date BETWEEN ? AND ?`,
    [userId, fromISO, toISO]
  );
  return rows[0];
}

/** Liste des dates manquantes sur la fenêtre 7 jours */
async function getMissingDates(userId, fromISO, toISO) {
  // Construire toutes les dates
  const missing = [];
  const start = new Date(fromISO);
  const end = new Date(toISO);
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    missing.push(toISODate(d));
  }
  // Retirer celles présentes
  const [present] = await db.query(
    `SELECT date FROM daily_stats WHERE user_id = ? AND date BETWEEN ? AND ?`,
    [userId, fromISO, toISO]
  );
  const hasSet = new Set(present.map(r => toISODate(new Date(r.date))));
  return missing.filter(day => !hasSet.has(day));
}

/** Contrôleur principal */
export async function getStats(req, res) {
  try {
    // req.user doit contenir { id, sub3 }
    const userId = req.user?.id;
    const sub3   = req.user?.sub3;
    if (!userId || !sub3) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    let period = (req.query.period || "today").toLowerCase();
    if (period === "week") period = "last_7_days";

    // TODAY → Flow live, upsert aujourd'hui, retour direct
    if (period === "today") {
      const live = await fetchStatsFromFlow(sub3, "today");
      // Upsert aujourd’hui (utile pour le calcul de demain)
      await upsertDailyRow({
        userId,
        dateISO: todayISO(),
        clicks: live.clicks,
        conversions: live.conversions,
        flowEarnings: live.earnings,
      });
      return res.json({
        source: "api",
        data: {
          clicks: live.clicks,
          conversions: live.conversions,
          earnings: computeAffiliateEarnings(live.conversions), // ce qu’on affiche à l’affilié
        },
      });
    }
    if (period === "full_week") {
  const { from, to } = rangeLast7();

  // Récupère toutes les dates du range
  let days = [];
  for (let i = 6; i >= 0; i--) {
    const d = daysBackISO(i);
    days.push(d);
  }

  // Construire dataset final
  const results = [];

  for (const dateISO of days) {
    // Vérifier si présent BDD
    const row = await getDailyFromDB(userId, dateISO);

    if (row) {
      results.push({
        date: dateISO,
        clicks: Number(row.clicks),
        conversions: Number(row.conversions),
        earnings: Number(row.affiliate_earnings)
      });
    } else {
      // Sinon on fetch Flow
      const f = await fetchOneDayFromFlow(sub3, dateISO);

      // Save DB
      await upsertDailyRow({
        userId,
        dateISO,
        clicks: f.clicks,
        conversions: f.conversions,
        flowEarnings: f.earnings
      });

      results.push({
        date: dateISO,
        clicks: f.clicks,
        conversions: f.conversions,
        earnings: computeAffiliateEarnings(f.conversions)
      });
    }
  }

  return res.json({
    source: "api+db",
    weekData: results,
    data: {
      clicks: results.reduce((a,b) => a + b.clicks, 0),
      conversions: results.reduce((a,b) => a + b.conversions, 0),
      earnings: results.reduce((a,b) => a + b.earnings, 0)
    }
  });
}
    // YESTERDAY → BDD sinon Flow (une journée)
    if (period === "yesterday") {
      const yISO = yesterdayISO();
      const row = await getDailyFromDB(userId, yISO);
      if (row) {
        return res.json({
          source: "db",
          data: {
            clicks: Number(row.clicks),
            conversions: Number(row.conversions),
            earnings: Number(row.affiliate_earnings),
          },
        });
      }
      // Pas en BDD → on fetch une seule journée depuis Flow
      const f = await fetchOneDayFromFlow(sub3, yISO);
      await upsertDailyRow({
        userId,
        dateISO: yISO,
        clicks: f.clicks,
        conversions: f.conversions,
        flowEarnings: f.earnings,
      });
      return res.json({
        source: "api",
        data: {
          clicks: f.clicks,
          conversions: f.conversions,
          earnings: computeAffiliateEarnings(f.conversions),
        },
      });
    }

    // LAST 7 DAYS → somme BDD si complet, sinon remplir jours manquants via Flow, re-somme
    if (period === "last_7_days") {
      const { from, to } = rangeLast7();

      // Compléter les jours manquants
      const missingDates = await getMissingDates(userId, from, to);
      if (missingDates.length > 0) {
        // On récupère jour par jour (simple, clair)
        for (const dateISO of missingDates) {
          const f = await fetchOneDayFromFlow(sub3, dateISO);
          await upsertDailyRow({
            userId,
            dateISO,
            clicks: f.clicks,
            conversions: f.conversions,
            flowEarnings: f.earnings,
          });
        }
      }

      // Somme finale BDD
      const sum = await getWeekSumFromDB(userId, from, to);
      return res.json({
        source: missingDates.length > 0 ? "api+db" : "db",
        data: {
          clicks: Number(sum.clicks),
          conversions: Number(sum.conversions),
          earnings: Number(sum.affiliate_earnings), // affichage affilié
        },
      });
    }

    // Période non supportée
    return res.status(400).json({ message: "Invalid period" });

  } catch (err) {
    console.error("❌ Stats Error:", err);
    return res.status(500).json({ message: "Server error", error: err });
  }
}