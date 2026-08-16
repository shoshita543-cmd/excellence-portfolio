import "dotenv/config";
import compression from "compression";
import cors, { type CorsOptions } from "cors";
import express from "express";
import { createServer } from "http";
import helmet from "helmet";
import net from "net";
import rateLimit from "express-rate-limit";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { appRouter } from "../routers";
import { checkDatabaseConnection } from "../db";
import { registerStorageRoutes } from "../storage";
import { getRuntimeConfig } from "./config";
import { createContext } from "./context";
import { serveStatic } from "./vite";

function isPortAvailable(port: number): Promise<boolean> {
  return new Promise(resolve => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}

async function findAvailablePort(startPort: number = 3000): Promise<number> {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  throw new Error(`No available port found starting from ${startPort}`);
}

async function startServer() {
  const config = getRuntimeConfig();
  const app = express();
  const server = createServer(app);
  app.set("trust proxy", 1);
  app.disable("x-powered-by");

  app.use(
    helmet({
      contentSecurityPolicy:
        config.NODE_ENV === "production"
          ? {
              directives: {
                defaultSrc: ["'self'"],
                scriptSrc: ["'self'"],
                styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
                fontSrc: ["'self'", "https://fonts.gstatic.com", "data:"],
                imgSrc: ["'self'", "data:", "blob:", "https:"],
                connectSrc: ["'self'"],
                objectSrc: ["'none'"],
                frameAncestors: ["'none'"],
                baseUri: ["'self'"],
                formAction: ["'self'"],
              },
            }
          : false,
      crossOriginResourcePolicy: { policy: "same-site" },
    })
  );
  app.use(compression());

  const corsOptions: CorsOptions = {
    credentials: true,
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type"],
    maxAge: 86400,
  };
  app.use(
    cors((req, callback) => {
      const origin = req.header("origin")?.replace(/\/$/, "");
      const forwardedHost = req.header("x-forwarded-host")?.split(",")[0]?.trim();
      const requestHost = forwardedHost || req.header("host") || "";
      let sameOrigin = !origin;
      if (origin) {
        try {
          sameOrigin = new URL(origin).host === requestHost;
        } catch {
          sameOrigin = false;
        }
      }
      const allowed = sameOrigin || (origin ? config.allowedOrigins.has(origin) : true);
      callback(null, { ...corsOptions, origin: allowed ? origin || true : false });
    })
  );

  app.use((req, res, next) => {
    const origin = req.header("origin")?.replace(/\/$/, "");
    if (!origin || ["GET", "HEAD", "OPTIONS"].includes(req.method)) {
      next();
      return;
    }
    const forwardedHost = req.header("x-forwarded-host")?.split(",")[0]?.trim();
    const requestHost = forwardedHost || req.header("host") || "";
    let sameOrigin = false;
    try {
      sameOrigin = new URL(origin).host === requestHost;
    } catch {
      sameOrigin = false;
    }
    if (!sameOrigin && !config.allowedOrigins.has(origin)) {
      res.status(403).json({ error: "Origin is not allowed" });
      return;
    }
    next();
  });

  app.use(express.json({ limit: "15mb" }));
  app.use(express.urlencoded({ limit: "15mb", extended: true }));
  registerStorageRoutes(app);
  app.get("/api/health", async (_req, res) => {
    const database = await checkDatabaseConnection();
    res.status(database ? 200 : 503).json({
      ok: database,
      service: "excellence-portfolio",
      database: database ? "ready" : "unavailable",
    });
  });
  const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    skipSuccessfulRequests: true,
    message: { error: "Too many login attempts. Please try again later." },
  });
  app.use("/api/trpc", (req, res, next) => {
    if (req.path.includes("auth.login")) {
      loginLimiter(req, res, next);
      return;
    }
    next();
  });
  app.use(
    "/api/trpc",
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: 300,
      standardHeaders: "draft-7",
      legacyHeaders: false,
    })
  );
  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );
  // development mode uses Vite, production mode uses static files
  if (process.env.NODE_ENV === "development") {
    const { setupVite } = await import("./vite-dev");
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const preferredPort = config.PORT;
  const port = config.NODE_ENV === "production"
    ? config.PORT
    : await findAvailablePort(preferredPort);

  if (port !== preferredPort) {
    console.log(`Port ${preferredPort} is busy, using port ${port} instead`);
  }

  server.listen(port, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${port}/`);
  });

  const shutdown = (signal: string) => {
    console.log(`${signal} received, shutting down gracefully`);
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(1), 10_000).unref();
  };
  process.once("SIGTERM", () => shutdown("SIGTERM"));
  process.once("SIGINT", () => shutdown("SIGINT"));
}

startServer().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Unknown startup error";
  console.error(`Fatal startup error: ${message}`);
  process.exit(1);
});
