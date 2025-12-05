// backend/src/app.js
import express from "express";
import cors from "cors";
import helmet from "helmet"; 
import cookieParser from "cookie-parser";
import hpp from "hpp";
import rateLimit from "express-rate-limit";

import authRoutes from "./routes/auth.routes.js";
import statsRoutes from "./routes/stats.routes.js";
import adminRoutes from "./routes/admin.routes.js";

const app = express();

// ✅ Helmet
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
    contentSecurityPolicy: false,
    frameguard: { action: "deny" },
    referrerPolicy: { policy: "no-referrer" },
    hsts: { maxAge: 31536000, includeSubDomains: true }
  })
);

// ✅ Parse JSON + cookies
app.use(express.json());
app.use(cookieParser());
app.use(hpp());

const allowedOrigins = [
  "https://www.flow-dashboard.app",
  "https://flow-dashboard.app",
  "https://flow-lyart-pi.vercel.app",
  "http://localhost:3000"
];

app.use(
  cors({
    origin: function (origin, callback) {
      // allow server-to-server / curl / Postman / no-origin requests
      if (!origin) return callback(null, true);

      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      console.log("❌ Origin Bloquée:", origin);
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
    allowedHeaders: ["Authorization", "Content-Type"],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  })
);

// ✅ Rate limit login
const authLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 30,
  message: { message: "Trop de tentatives, réessayez plus tard." },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use("/api/auth/login", authLimiter);
app.use("/api/admin/login", authLimiter);

// ✅ Sanitize inputs
function sanitizeInput(input) {
  if (typeof input !== "string") return input;
  return input.replace(/</g, "").replace(/>/g, "").replace(/script/gi, "");
}

app.use((req, res, next) => {
  if (req.body && typeof req.body === "object") {
    for (const key in req.body) req.body[key] = sanitizeInput(req.body[key]);
  }
  next();
});

// ✅ Routes
app.use("/api/auth", authRoutes);
app.use("/api/stats", statsRoutes);
app.use("/api/admin", adminRoutes);

// ✅ Health check
app.get("/health", (req, res) => res.json({ status: "ok" }));
app.get("/", (req, res) => res.json({ message: "API running ✅" }));

export default app;