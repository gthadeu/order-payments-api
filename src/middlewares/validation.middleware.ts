import { NextFunction, Request, Response } from "express";
import { z, ZodError } from "zod";
import { fromZodError } from "zod-validation-error";

/**
 * Middleware genérico para validar request body com Zod
 *
 * Uso:
 * router.post('/orders', validate(CreateOrderSchema), controller.create)
 */
export const validate = (schema: z.ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (error) {
      // Validar se é realmente um ZodError
      if (error instanceof ZodError) {
        const validationError = fromZodError(error);

        res.status(400).json({
          error: "Validation failed",
          message: validationError.message,
          details: error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message,
          })),
        });
        return;
      }

      // Erro genérico (não é ZodError)
      console.error("Unexpected validation error:", error);
      res.status(500).json({
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  };
};
