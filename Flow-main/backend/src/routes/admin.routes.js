// backend/src/routes/admin.routes.js
import dayjs from "dayjs";
import express from "express";
import admin from "../middleware/admin.js"; // ✅ middleware admin
import db from "../config/db.js";
import {
  adminLogin,
  createAffiliate,
  listUsers,
  adminMe,
  adminStats,
  adminAnalytics,
  adminLogout
} from "../controllers/admin.controller.js";

const router = express.Router();

// ✅ Route login admin (pas de protection)
router.post("/login", adminLogin);
router.post("/logout", adminLogout);
// ✅ Me (protégé admin)
router.get("/me", admin, adminMe);
router.get("/analytics", admin, adminAnalytics);
// ✅ Routes protégées admin
router.post("/users", admin, createAffiliate);
router.get("/users", admin, listUsers);
router.get("/stats", admin, adminStats);

router.get("/simple-stats", admin, async (req, res) => {
  try {
    const [[stats]] = await db.query(`
      SELECT
        (SELECT COUNT(*) FROM users WHERE role='affiliate') AS totalAffiliates,
        (SELECT COUNT(*) FROM users WHERE role='affiliate' AND active = 1) AS activeAffiliates,
        COALESCE(SUM(d.conversions), 0) AS totalConversions,
        COALESCE(SUM(d.affiliate_earnings), 0) AS totalAffiliateEarnings,
        COALESCE(SUM(d.flow_earnings), 0) AS totalFlowEarnings
      FROM daily_stats d
    `);

    const [top] = await db.query(`
      SELECT u.email, SUM(d.conversions) AS conv
      FROM daily_stats d
      JOIN users u ON u.id = d.user_id
      GROUP BY u.id
      ORDER BY conv DESC
      LIMIT 1
    `);

    stats.topAffiliate = top?.[0] ?? null;
    res.json(stats);
  } catch (err) {
    console.error("simple-stats error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;