// backend/src/controllers/admin.controller.js
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import db from "../config/db.js";

// ✅ Login Admin
export async function adminLogin(req, res) {
  try {
    const { email, password } = req.body;

    const [rows] = await db.query("SELECT * FROM users WHERE email = ?", [email]);
    const user = rows[0];

    if (!user || user.role !== "admin") {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: "admin" },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    // ✅ Cookie admin
    res.cookie("admin_token", token, {
      httpOnly: true,
      secure: true,               // HTTPS requis
      sameSite: "none",           // autoriser Vercel ↔️ API
      domain: ".flow-dashboard.app",
      path: "/",
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    return res.json({ token });
  } catch (err) {
    console.error("❌ Admin login error:", err);
    res.status(500).json({ message: "Server error" });
  }
}
// ✅ Logout Admin
export const adminLogout = async (req, res) => {
  try {
    res.cookie("admin_token", "", {
      httpOnly: true,
      secure: true,
      sameSite: "none",
      domain: ".flow-dashboard.app",
      path: "/",
      expires: new Date(0),
      maxAge: 0 // ❗ important pour Chrome
    });

    return res.json({ message: "Admin logged out ✅" });
  } catch (err) {
    console.error("❌ Admin logout error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};
export const adminMe = async (req, res) => {
  try {
    if (!req.user?.id || req.user?.role !== "admin") {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const [rows] = await db.query(
      "SELECT id, email, role FROM users WHERE id = ?",
      [req.user.id]
    );

    return res.json({ user: rows[0] });
  } catch (err) {
    return res.status(500).json({ message: "Server error" });
  }
};
export const adminAuth = async (req, res, next) => {
  try {
    if (!req.user || req.user.role !== "admin") {
      return res.status(401).json({ message: "Not authenticated" });
    }
    next();
  } catch (err) {
    console.error("❌ adminAuth error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};
// ✅ Créer un affilié
export async function createAffiliate(req, res) {
  try {
    const { email, password, sub_id } = req.body;

    if (!email || !password || !sub_id) {
      return res.status(400).json({ message: "Missing fields" });
    }

    const hash = await bcrypt.hash(password, 10);

    await db.query(
      "INSERT INTO users (email, password_hash, sub3, role, active) VALUES (?, ?, ?, 'affiliate', 1)",
      [email, hash, sub_id]
    );

    res.json({ message: "Affiliate created ✅" });

  } catch (err) {
    console.error("❌ Create affiliate error:", err);
    res.status(500).json({ message: "Server error" });
  }
}
// ======================= ADMIN ANALYTICS =======================
export async function adminAnalytics(req, res) {
  try {
    // sécurité : seulement admin (middleware fait déjà le job)
    // Période
    const period = String(req.query.period || "last_7_days").toLowerCase();

    function toISO(d) {
      const z = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
      return z.toISOString().slice(0, 10);
    }
    function range(period) {
      const now = new Date();
      const today = toISO(now);
      const y = new Date(now); y.setDate(now.getDate() - 1);
      const yesterday = toISO(y);

      if (period === "today") {
        return { from: today, to: today, days: 1 };
      }
      if (period === "yesterday") {
        return { from: yesterday, to: yesterday, days: 1 };
      }
      if (period === "last_30_days") {
        const d = new Date(now); d.setDate(now.getDate() - 29);
        return { from: toISO(d), to: today, days: 30 };
      }
      // default last_7_days
      const d = new Date(now); d.setDate(now.getDate() - 6);
      return { from: toISO(d), to: today, days: 7 };
    }

    const { from, to } = range(period);

    // 1) Global: somme par jour sur l’intervalle
    const [perDay] = await db.query(
      `
      SELECT date, 
             COALESCE(SUM(clicks),0)            AS clicks,
             COALESCE(SUM(conversions),0)       AS conversions,
             COALESCE(SUM(affiliate_earnings),0) AS earnings
      FROM daily_stats
      WHERE date BETWEEN ? AND ?
      GROUP BY date
      ORDER BY date ASC
      `,
      [from, to]
    );

    // 1.b) compléter les jours manquants à zéro
    const labels = [];
    const dayMap = new Map(perDay.map(r => [r.date.toISOString().slice(0,10), r]));
    const series = { clicks: [], conversions: [], earnings: [] };

    const start = new Date(from);
    const end = new Date(to);
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const iso = toISO(d);
      labels.push(iso);
      const row = dayMap.get(iso) || { clicks: 0, conversions: 0, earnings: 0 };
      // Number() au cas où
      series.clicks.push(Number(row.clicks || 0));
      series.conversions.push(Number(row.conversions || 0));
      series.earnings.push(Number(row.earnings || 0));
    }

    // 2) Affiliés: agrégat sur la même fenêtre
    const [affRows] = await db.query(
      `
      SELECT 
        u.id,
        u.email,
        u.sub3,
        COALESCE(SUM(d.clicks),0)              AS clicks,
        COALESCE(SUM(d.conversions),0)         AS conversions,
        COALESCE(SUM(d.affiliate_earnings),0)  AS earnings
      FROM users u
      LEFT JOIN daily_stats d 
        ON d.user_id = u.id 
       AND d.date BETWEEN ? AND ?
      WHERE u.role = 'affiliate'
      GROUP BY u.id
      ORDER BY conversions DESC, clicks DESC
      `,
      [from, to]
    );

    const affiliates = affRows.map(r => {
      const clicks = Number(r.clicks || 0);
      const conv   = Number(r.conversions || 0);
      const cvr    = clicks > 0 ? (conv / clicks) * 100 : 0;
      return {
        id: r.id,
        email: r.email,
        sub3: r.sub3,
        clicks,
        conversions: conv,
        earnings: Number(r.earnings || 0),
        conversion_rate: Number(cvr.toFixed(2))
      };
    });

    return res.json({
      range: { from, to, period },
      global: {
        labels,
        clicks: series.clicks,
        conversions: series.conversions,
        earnings: series.earnings,
      },
      affiliates
    });

  } catch (err) {
    console.error("❌ adminAnalytics error:", err);
    return res.status(500).json({ message: "Server error" });
  }
}
// ✅ Récupère tous les users
export async function listUsers(req, res) {
  try {
    const [rows] = await db.query(
      "SELECT id, email, sub3, role, active, created_at FROM users ORDER BY created_at DESC"
    );

    res.json({ users: rows });

  } catch (err) {
    console.error("❌ List users error:", err);
    res.status(500).json({ message: "Server error" });
  }
}

// ✅ Stats Admin Dashboard
export async function adminStats(req, res) {
  try {
    const [[{ totalUsers }]] = await db.query(
      "SELECT COUNT(*) as totalUsers FROM users"
    );

    const [[{ activeAffiliates }]] = await db.query(
      "SELECT COUNT(*) as activeAffiliates FROM users WHERE role='affiliate' AND active=1"
    );

    const [[{ flowConversions }]] = await db.query(
      `SELECT COALESCE(SUM(conversions), 0) AS flowConversions
      FROM daily_stats
      WHERE date >= CURDATE() - INTERVAL 6 DAY`
    );

    res.json({
      totalUsers,
      activeAffiliates,
      conversions_last_7_days: flowConversions,
    });

  } catch (err) {
    console.error("❌ Admin stats error:", err);
    res.status(500).json({ message: "Server error" });
  }
}