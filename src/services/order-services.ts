import { CreateOrderDTO, OrderResponseDTO } from "../dtos/order.schema";
import { OrderRepository } from "../repositories/order-repository";

export class OrderService {
  private orderRepository: OrderRepository;

  constructor() {
    this.orderRepository = new OrderRepository();
  }

  /**
   * Cria um novo pedido
   *
   * Validações básicas já foram feitas pelo Zod middleware
   * Aqui ficam apenas regras de negócio mais complexas
   */
  async createOrder(data: CreateOrderDTO): Promise<OrderResponseDTO> {
    const totalAmount = data.items.reduce(
      (sum, item) => sum + item.quantity * item.unitPrice,
      0,
    );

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

  async getOrderById(id: string): Promise<OrderResponseDTO | null> {
    const order = await this.orderRepository.findById(id);

    if (!order) {
      return null;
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
