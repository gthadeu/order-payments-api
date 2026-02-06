import { CreateOrderDTO, OrderResponseDTO } from "../dtos/order-dto";
import { OrderRepository } from "../repositories/order-repository";

export class OrderService {
  private orderRepository: OrderRepository;

  constructor() {
    this.orderRepository = new OrderRepository();
  }

  /**
   * Cria um novo pedido
   * Regras de negócio:
   * - Validar que items não está vazio
   * - Calcular total automaticamente
   * - Validar valores positivos
   */
  async createOrder(data: CreateOrderDTO): Promise<OrderResponseDTO> {
    if (!data.items || data.items.length === 0) {
      throw new Error("Order must have at least one item");
    }

    for (const item of data.items) {
      if (item.quantity <= 0) {
        throw new Error(`Invalid quantity for ${item.productName}`);
      }
      if (item.unitPrice <= 0) {
        throw new Error(`Invalid price for ${item.productName}`);
      }
    }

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

  /**
   * Busca pedido por ID
   */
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

  /**
   * Lista pedidos de um usuário
   */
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
