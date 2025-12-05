// backend/server.js
import dotenv from "dotenv";
dotenv.config();

import "./src/cron/dailyStats.cron.js"; // ✅ active le cron

import http from "http";
import app from "./src/app.js";

// ✅ Autorise Express à faire confiance au proxy (HTTPS / Nginx)
app.set("trust proxy", 1);

const PORT = process.env.PORT || 3001;

const server = http.createServer(app);

server.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});

