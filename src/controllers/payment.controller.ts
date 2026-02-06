import { NextFunction, Request, Response } from "express";
import { PaymentService } from "../services/payment.service";

export class PaymentController {
  private paymentService: PaymentService;

  constructor() {
    this.paymentService = new PaymentService();
  }

  /**
   * POST /orders/:orderId/payment
   * Processa pagamento de um pedido
   */
  processPayment = async (
    req: Request<{ orderId: string }>,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { orderId } = req.params;
      const payment = await this.paymentService.processPayment(
        orderId,
        req.body,
      );

      res.status(201).json({
        message: "Payment processed successfully",
        payment,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /payments/:id
   * Busca pagamento por ID
   */
  getPaymentById = async (
    req: Request<{ id: string }>,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { id } = req.params;
      const payment = await this.paymentService.getPaymentById(id);
      res.json(payment);
    } catch (error) {
      next(error);
    }
  };
}
