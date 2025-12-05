// backend/src/middleware/admin.js
import jwt from "jsonwebtoken";

export function adminAuth(req, res, next) {
  try {
    const token =
      req.cookies?.admin_token ||
      req.headers.authorization?.replace("Bearer ", "");

    if (!token) {
      return res.status(401).json({ message: "No admin token" });
    }

    const payload = jwt.verify(token, process.env.JWT_SECRET);

    if (payload?.role !== "admin") {
      return res.status(403).json({ message: "Admin only" });
    }

    req.user = payload;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}

// alias pour compatibilité (admin = adminAuth)
export default adminAuth;