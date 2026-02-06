import { PrismaPg } from "@prisma/adapter-pg";
import { Prisma, PrismaClient } from "../../generated/prisma/client";
import { ProcessPaymentDTO } from "../dtos/payment.schema";

const connectionString = `${process.env.DATABASE_URL}`;
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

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
