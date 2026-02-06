import { z } from "zod";

/**
 * Métodos de pagamento aceitos
 */
export const PaymentMethodEnum = z.enum([
  "CREDIT_CARD",
  "DEBIT_CARD",
  "PIX",
  "BOLETO",
]);

/**
 * Schema de validação para processar pagamento
 */
export const ProcessPaymentSchema = z
  .object({
    method: PaymentMethodEnum,
    amount: z
      .number()
      .positive("Payment amount must be positive")
      .max(1000000, "Payment amount too large"),

    cardNumber: z
      .string()
      .regex(/^\d{16}$/, "Card number must have 16 digits")
      .optional(),

    cardHolderName: z.string().min(3, "Card holder name too short").optional(),

    cardExpiryDate: z
      .string()
      .regex(/^\d{2}\/\d{2}$/, "Expiry date must be MM/YY")
      .optional(),

    cardCvv: z
      .string()
      .regex(/^\d{3,4}$/, "CVV must have 3 or 4 digits")
      .optional(),
  })
  .refine(
    (data) => {
      if (data.method === "CREDIT_CARD" || data.method === "DEBIT_CARD") {
        return (
          data.cardNumber &&
          data.cardHolderName &&
          data.cardExpiryDate &&
          data.cardCvv
        );
      }
      return true;
    },
    {
      message: "Card details are required for card payments",
      path: ["cardNumber"],
    },
  );

export type ProcessPaymentDTO = z.infer<typeof ProcessPaymentSchema>;

/**
 * Schema de resposta do pagamento
 */
export const PaymentResponseSchema = z.object({
  id: z.string().uuid(),
  orderId: z.string().uuid(),
  status: z.enum(["PENDING", "COMPLETED", "FAILED", "REFUNDED"]),
  method: PaymentMethodEnum,
  amount: z.number(),
  transactionId: z.string().nullable(),
  paidAt: z.date().nullable(),
  createdAt: z.date(),
});

export type PaymentResponseDTO = z.infer<typeof PaymentResponseSchema>;
