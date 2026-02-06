import { Router } from "express";
import { OrderController } from "../controllers/order-controller";
import { CreateOrderSchema } from "../dtos/order.schema";
import { validate } from "../middlewares/validation.middleware";

const router = Router();
const orderController = new OrderController();

router.post(
  "/orders",
  validate(CreateOrderSchema),
  orderController.createOrder,
);
router.get("/orders/:id", orderController.getOrderById);
router.get("/orders/user/:userId", orderController.getOrdersByUserId);

export default router;
