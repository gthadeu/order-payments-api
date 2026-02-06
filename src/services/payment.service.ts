import { PaymentResponseDTO, ProcessPaymentDTO } from "../dtos/payment.schema";
import {
  BadRequestError,
  ConflictError,
  NotFoundError,
} from "../errors/app-error";
import { OrderRepository } from "../repositories/order.repository";
import { PaymentRepository } from "../repositories/payment.repository";

export class PaymentService {
  private paymentRepository: PaymentRepository;
  private orderRepository: OrderRepository;

  constructor() {
    this.paymentRepository = new PaymentRepository();
    this.orderRepository = new OrderRepository();
  }

  /**
   * Processa pagamento de um pedido
   */
  async processPayment(
    orderId: string,
    data: ProcessPaymentDTO,
  ): Promise<PaymentResponseDTO> {
    const order = await this.orderRepository.findById(orderId);
    if (!order) {
      throw new NotFoundError("Order");
    }

    const existingPayment = await this.paymentRepository.findByOrderId(orderId);
    if (existingPayment) {
      throw new ConflictError("Order already has a payment");
    }

    if (order.status !== "PENDING") {
      throw new BadRequestError(
        `Cannot process payment for order with status ${order.status}`,
      );
    }

    const orderTotal = Number(order.totalAmount);
    if (data.amount < orderTotal) {
      throw new BadRequestError(
        `Payment amount (${data.amount}) is less than order total (${orderTotal})`,
      );
    }

    const transactionId = await this.simulatePaymentGateway(data);

    const payment = await this.paymentRepository.processPayment(
      orderId,
      data,
      transactionId,
    );

    return {
      id: payment.id,
      orderId: payment.orderId,
      status: payment.status,
      method: payment.method,
      amount: Number(payment.amount),
      transactionId: payment.transactionId,
      paidAt: payment.paidAt,
      createdAt: payment.createdAt,
    };
  }

  /**
   * Busca pagamento por ID
   */
  async getPaymentById(id: string): Promise<PaymentResponseDTO> {
    const payment = await this.paymentRepository.findById(id);

    if (!payment) {
      throw new NotFoundError("Payment");
    }

    return {
      id: payment.id,
      orderId: payment.orderId,
      status: payment.status,
      method: payment.method,
      amount: Number(payment.amount),
      transactionId: payment.transactionId,
      paidAt: payment.paidAt,
      createdAt: payment.createdAt,
    };
  }

  /**
   * Simula integração com gateway de pagamento
   * Na vida real, chamaria API do Stripe, PagSeguro, etc
   */
  private async simulatePaymentGateway(
    data: ProcessPaymentDTO,
  ): Promise<string> {
    await new Promise((resolve) => setTimeout(resolve, 500));

    if (Math.random() < 0.1) {
      throw new BadRequestError("Payment gateway rejected the transaction");
    }

    return `TXN-${Date.now()}-${Math.random().toString(36).substring(7).toUpperCase()}`;
  }
}
