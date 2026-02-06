import { NextFunction, Request, Response } from "express";
import { OrderService } from "../services/order.service";

export class OrderController {
  private orderService: OrderService;

  constructor() {
    this.orderService = new OrderService();
  }

  /**
   * POST /orders
   * Cria um novo pedido
   */
  createOrder = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const order = await this.orderService.createOrder(req.body);
      res.status(201).json(order);
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /orders/:id
   * Busca pedido por ID
   */
  getOrderById = async (
    req: Request<{ id: string }>,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { id } = req.params;
      const order = await this.orderService.getOrderById(id);
      res.json(order);
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /orders/user/:userId
   * Lista pedidos de um usuário
   */
  getOrdersByUserId = async (
    req: Request<{ userId: string }>,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { userId } = req.params;
      const orders = await this.orderService.getOrdersByUserId(userId);
      res.json(orders);
    } catch (error) {
      next(error);
    }
  };
}
