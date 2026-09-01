import express from "express";
import { getOrders, placeOrder } from "../controllers/orders.controller.js";

const router = express.Router();

router.get("/", protectRoute, getOrders);
router.post("/", protectRoute, placeOrder)

export default router;