import dotenv from "dotenv";
dotenv.config();

import { PrismaPg } from "@prisma/adapter-pg";
import express from "express";
import pg from "pg";
import { PrismaClient } from "../generated/prisma/client";
import {
  errorHandler,
  notFoundHandler,
} from "./middlewares/error-handler.middleware";
import orderRoutes from "./routes/order.routes";
import paymentRoutes from "./routes/payment.routes";

const app = express();
const PORT = process.env.PORT || 3000;

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});

const adapter = new PrismaPg(pool);
export const prisma = new PrismaClient({ adapter });

app.use(express.json());

// Health check
app.get("/health", async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({
      status: "ok",
      timestamp: new Date().toISOString(),
      database: "connected ✅",
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      database: "disconnected ❌",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
});

// Rotas
app.use("/api", orderRoutes);
app.use("/api", paymentRoutes);

// notFoundHandler (404) - captura rotas não encontradas
app.use(notFoundHandler);

// errorHandler (500, 400, etc) - captura todos os erros
app.use(errorHandler);

process.on("SIGINT", async () => {
  await prisma.$disconnect();
  await pool.end();
  process.exit(0);
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || "development"}`);
});
