// backend/src/services/flow.service.js
import axios from "axios";

// ✅ Formater UTC
function formatUTC(date) {
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .split("T")[0];
}

/**
 * ✅ Stats LIVE (today / yesterday / last_7_days)
 */
async function fetchStatsFromFlow(sub3, period = "today") {
  try {
    const API_URL = "https://api-flownetwork.affise.com/3.0/stats/custom";

    const now = new Date();
    const today = formatUTC(now);
    const yesterday = formatUTC(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1));
    const week = formatUTC(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6));

    let date_from = today;
    let date_to = today;

    if (period === "yesterday") {
      date_from = yesterday;
      date_to = yesterday;
    }
    if (period === "last_7_days") {
      date_from = week;
      date_to = today;
    }

    const params = {
      "slice[]": "sub3",
      "filter[sub3]": sub3,
      "filter[date_from]": date_from,
      "filter[date_to]": date_to,
      "conversionTypes[]": "total",
    };

    const res = await axios.get(API_URL, {
      headers: { "API-Key": process.env.FLOW_API_KEY },
      params,
    });

    const stat = res.data?.stats?.[0] || {};

    return {
      clicks: Number(stat?.traffic?.raw ?? 0),
      conversions: Number(stat?.actions?.total?.count ?? 0),
      earnings: Number(stat?.actions?.total?.revenue ?? 0),
    };

  } catch (err) {
    console.error("❌ Flow API Error", err?.response?.data || err);
    return { clicks: 0, conversions: 0, earnings: 0 };
  }
}

/**
 * ✅ Historique journalier (pour daily_stats)
 */
async function fetchStatsHistoryFromFlow(sub3, days = 7) {
  try {
    const API_URL = "https://api-flownetwork.affise.com/3.0/stats/custom";

    const now = new Date();
    const date_to = formatUTC(now);
    const date_from = formatUTC(new Date(now.getFullYear(), now.getMonth(), now.getDate() - (days - 1)));

    const params = {
      "slice[]": "date",
      "filter[sub3]": sub3,
      "filter[date_from]": date_from,
      "filter[date_to]": date_to,
      "conversionTypes[]": "total",
    };

    const res = await axios.get(API_URL, {
      headers: { "API-Key": process.env.FLOW_API_KEY },
      params,
    });

    const stats = res.data?.stats ?? [];

    return stats.map((item) => ({
      date: item.slice?.date,
      clicks: Number(item.traffic?.raw ?? 0),
      conversions: Number(item.actions?.total?.count ?? 0),
      earnings: Number(item.actions?.total?.revenue ?? 0),
    }));

  } catch (err) {
    console.error("❌ Flow History Fetch Error", err?.response?.data || err);
    return [];
  }
}

// ✅ Export propre
export {
  fetchStatsFromFlow,
  fetchStatsHistoryFromFlow
};