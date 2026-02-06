import { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { fromZodError } from "zod-validation-error";
import { AppError } from "../errors/app-error";

/**
 * Middleware global de tratamento de erros
 *
 * IMPORTANTE: Deve ser registrado por último no Express
 *
 * Uso no server.ts:
 * app.use(errorHandler);
 */
export const errorHandler = (
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  if (error instanceof AppError) {
    res.status(error.statusCode).json({
      status: "error",
      message: error.message,
    });
    return;
  }

  if (error instanceof ZodError) {
    const validationError = fromZodError(error);
    res.status(400).json({
      status: "error",
      message: "Validation failed",
      details: validationError.message,
    });
    return;
  }

  if (error.constructor.name.includes("Prisma")) {
    console.error("Database error:", error);
    res.status(500).json({
      status: "error",
      message: "Database error occurred",
    });
    return;
  }

  console.error("💥 Unexpected error:", error);
  res.status(500).json({
    status: "error",
    message:
      process.env.NODE_ENV === "production"
        ? "Internal server error"
        : error.message,
  });
};

/**
 * Middleware para capturar endpoints não encontrados (404)
 *
 * Uso no server.ts (ANTES do errorHandler):
 * app.use(notFoundHandler);
 */
export const notFoundHandler = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  res.status(404).json({
    status: "error",
    message: `Route ${req.method} ${req.path} not found`,
  });
};
