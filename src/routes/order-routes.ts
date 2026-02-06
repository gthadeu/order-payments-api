import { Router } from "express";
import { OrderController } from "../controllers/order-controller";

const router = Router();
const orderController = new OrderController();

router.post("/orders", orderController.createOrder);
router.get("/orders/:id", orderController.getOrderById);
router.get("/orders/user/:userId", orderController.getOrdersByUserId);

export default router;
