import { PrismaPg } from "@prisma/adapter-pg";
import { Prisma, PrismaClient } from "../../generated/prisma/client";
import { CreateOrderDTO } from "../dtos/order.schema";

const connectionString = `${process.env.DATABASE_URL}`;
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

export class OrderRepository {
  async create(data: CreateOrderDTO, totalAmount: number) {
    return await prisma.$transaction(async (tx) => {
      // 1. Criar o pedido
      const order = await tx.order.create({
        data: {
          userId: data.userId,
          totalAmount: new Prisma.Decimal(totalAmount),
          status: "PENDING",
        },
      });

      const items = await Promise.all(
        data.items.map((item) =>
          tx.orderItem.create({
            data: {
              orderId: order.id,
              productName: item.productName,
              quantity: item.quantity,
              unitPrice: new Prisma.Decimal(item.unitPrice),
              subtotal: new Prisma.Decimal(item.quantity * item.unitPrice),
            },
          }),
        ),
      );

      return {
        ...order,
        items,
      };
    });
  }

  async findById(id: string) {
    return await prisma.order.findUnique({
      where: { id },
      include: {
        items: true,
        payment: true,
      },
    });
  }

  async findByUserId(userId: string) {
    return await prisma.order.findMany({
      where: { userId },
      include: {
        items: true,
        payment: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });
  }
}
