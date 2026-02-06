import { Prisma } from "../../generated/prisma/client";
import { prisma } from "../config/prisma";
import { ProcessPaymentDTO } from "../dtos/payment.schema";

export class PaymentRepository {
  /**
   * Processa pagamento em transação
   * - Cria Payment
   * - Atualiza Order para PAID
   */
  async processPayment(
    orderId: string,
    data: ProcessPaymentDTO,
    transactionId: string,
  ) {
    return await prisma.$transaction(async (tx) => {
      const payment = await tx.payment.create({
        data: {
          orderId,
          method: data.method,
          amount: new Prisma.Decimal(data.amount),
          status: "COMPLETED",
          transactionId,
          paidAt: new Date(),
        },
      });

      await tx.order.update({
        where: { id: orderId },
        data: {
          status: "PAID",
          updatedAt: new Date(),
        },
      });

      return payment;
    });
  }

  /**
   * Busca pagamento por orderId
   */
  async findByOrderId(orderId: string) {
    return await prisma.payment.findUnique({
      where: { orderId },
      include: {
        order: true,
      },
    });
  }

  /**
   * Busca pagamento por ID
   */
  async findById(id: string) {
    return await prisma.payment.findUnique({
      where: { id },
      include: {
        order: true,
      },
    });
  }
}
