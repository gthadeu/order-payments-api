import { z } from "zod";

/**
 * Schema de validação para item do pedido
 */
export const CreateOrderItemSchema = z.object({
  productName: z
    .string()
    .min(1, "Product name is required")
    .max(200, "Product name too long"),

  quantity: z
    .number()
    .int("Quantity must be an integer")
    .positive("Quantity must be positive")
    .max(1000, "Quantity too large"),

  unitPrice: z
    .number()
    .positive("Unit price must be positive")
    .max(1000000, "Unit price too large"),
});

/**
 * Schema de validação para criar pedido
 */
export const CreateOrderSchema = z.object({
  userId: z
    .string()
    .uuid("Invalid user ID format")
    .or(z.string().min(1, "User ID is required")),

  items: z
    .array(CreateOrderItemSchema)
    .min(1, "Order must have at least one item")
    .max(100, "Too many items in order"),
});

export type CreateOrderItemDTO = z.infer<typeof CreateOrderItemSchema>;
export type CreateOrderDTO = z.infer<typeof CreateOrderSchema>;

/**
 * Schema de resposta (para documentação)
 */

export const orderIdParamSchema = z.object({
  id: z.string().min(1, "Order id is required"),
});

export const OrderItemResponseSchema = z.object({
  id: z.string().uuid(),
  productName: z.string(),
  quantity: z.number(),
  unitPrice: z.number(),
  subtotal: z.number(),
});

export const OrderResponseSchema = z.object({
  id: z.string().uuid(),
  userId: z.string(),
  status: z.enum(["PENDING", "PAID", "COMPLETED", "CANCELLED"]),
  totalAmount: z.number(),
  items: z.array(OrderItemResponseSchema),
  createdAt: z.date(),
});

export type OrderResponseDTO = z.infer<typeof OrderResponseSchema>;
