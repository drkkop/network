// backend/src/controllers/auth.controller.js
import db from "../config/db.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

// ======================= REGISTER =======================
export const register = async (req, res) => {
  try {
    const { email, password, sub3 } = req.body;

    if (!email || !password || !sub3) {
      return res.status(400).json({ message: "Missing fields" });
    }

    const [exists] = await db.query("SELECT id FROM users WHERE email = ?", [email]);
    if (exists.length > 0) {
      return res.status(400).json({ message: "Email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await db.query(
      "INSERT INTO users (email, password_hash, sub3) VALUES (?, ?, ?)",
      [email, hashedPassword, sub3]
    );

    res.json({ message: "User registered ✅" });

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const me = async (req, res) => {
  try {
    if (!req.user?.id) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const [rows] = await db.query(
      "SELECT id, email, sub3 FROM users WHERE id = ?",
      [req.user.id]
    );

    if (!rows.length) {
      return res.status(401).json({ message: "User not found" });
    }

    return res.json({ user: rows[0] });
  } catch (err) {
    return res.status(500).json({ message: "Server error" });
  }
};
export const logout = async (req, res) => {
  try {
    res.cookie("token", "", {
      httpOnly: true,
      secure: true,
      sameSite: "none",
      domain: ".flow-dashboard.app",
      path: "/",
      expires: new Date(0),
      maxAge: 0 // ✅ obligatoire pour Chrome
    });

    return res.json({ message: "Logged out ✅" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
};
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const [users] = await db.query("SELECT * FROM users WHERE email = ?", [email]);
    if (users.length === 0) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const user = users[0];

    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { id: user.id, sub3: user.sub3 },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    // ✅ Set cookie sécurisé
 // ✅ Set cookie sécurisé
  res.cookie("token", token, {
    httpOnly: true,
    secure: true,         // ❗ HTTPS obligatoire
    sameSite: "none",     // pour domaine différent (Vercel + backend)
    domain: ".flow-dashboard.app",
    path: "/",
    maxAge: 7 * 24 * 60 * 60 * 1000
  });

    return res.json({ message: "Login successful ✅"}); // compat front
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};