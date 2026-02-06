import { Router } from "express";
import { PaymentController } from "../controllers/payment.controller";
import { ProcessPaymentSchema } from "../dtos/payment.schema";
import { validate } from "../middlewares/validation.middleware";

const router = Router();
const paymentController = new PaymentController();

// Processar pagamento de um pedido
router.post(
  "/orders/:orderId/payment",
  validate(ProcessPaymentSchema),
  paymentController.processPayment,
);

// Buscar pagamento por ID
router.get("/payments/:id", paymentController.getPaymentById);

export default router;
