import { CreateOrderDTO, OrderResponseDTO } from "../dtos/order.schema";
import { BadRequestError, NotFoundError } from "../errors/app-error";
import { OrderRepository } from "../repositories/order-repository";

export class OrderService {
  private orderRepository: OrderRepository;

  constructor() {
    this.orderRepository = new OrderRepository();
  }

  async createOrder(data: CreateOrderDTO): Promise<OrderResponseDTO> {
    // Validações de negócio (exemplo: verificar se produto existe)
    // Por enquanto, apenas calculamos o total

    const totalAmount = data.items.reduce(
      (sum, item) => sum + item.quantity * item.unitPrice,
      0,
    );

    // Validação de negócio: total mínimo
    if (totalAmount < 1) {
      throw new BadRequestError("Order total must be at least R$ 1.00");
    }

    const order = await this.orderRepository.create(data, totalAmount);

    return {
      id: order.id,
      userId: order.userId,
      status: order.status,
      totalAmount: Number(order.totalAmount),
      items: order.items.map((item) => ({
        id: item.id,
        productName: item.productName,
        quantity: item.quantity,
        unitPrice: Number(item.unitPrice),
        subtotal: Number(item.subtotal),
      })),
      createdAt: order.createdAt,
    };
  }

  async getOrderById(id: string): Promise<OrderResponseDTO> {
    const order = await this.orderRepository.findById(id);

    if (!order) {
      throw new NotFoundError("Order");
    }

    return {
      id: order.id,
      userId: order.userId,
      status: order.status,
      totalAmount: Number(order.totalAmount),
      items: order.items.map((item) => ({
        id: item.id,
        productName: item.productName,
        quantity: item.quantity,
        unitPrice: Number(item.unitPrice),
        subtotal: Number(item.subtotal),
      })),
      createdAt: order.createdAt,
    };
  }

  async getOrdersByUserId(userId: string): Promise<OrderResponseDTO[]> {
    const orders = await this.orderRepository.findByUserId(userId);

    return orders.map((order) => ({
      id: order.id,
      userId: order.userId,
      status: order.status,
      totalAmount: Number(order.totalAmount),
      items: order.items.map((item) => ({
        id: item.id,
        productName: item.productName,
        quantity: item.quantity,
        unitPrice: Number(item.unitPrice),
        subtotal: Number(item.subtotal),
      })),
      createdAt: order.createdAt,
    }));
  }
}
