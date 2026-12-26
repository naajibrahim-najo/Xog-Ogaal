import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { electricityChat, electricityStatus } from "./server/electricity.mjs";
import { collectionHandler } from "./server/database.mjs";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  for (const key of ["DATABASE_URL", "OPENAI_API_KEY", "OPENAI_MODEL"]) {
    if (!process.env[key] && env[key]) process.env[key] = env[key];
  }
  function install(server) {
    server.middlewares.use((req, res, next) => {
      const path = req.url?.split("?")[0];
      if (!["/api/status", "/api/electricity-chat", "/api/appliances", "/api/meter-readings"].includes(path)) return next();
      res.status = code => { res.statusCode = code; return res; };
      res.json = body => {
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify(body));
      };
      if (path === "/api/status") return electricityStatus(req, res);
      if (path === "/api/electricity-chat") return electricityChat(req, res);
      return collectionHandler(req, res, path === "/api/appliances" ? "appliances" : "meter-readings");
    });
  }
  return { plugins: [react(), { name: "xog-api", configureServer: install, configurePreviewServer: install }] };
});
