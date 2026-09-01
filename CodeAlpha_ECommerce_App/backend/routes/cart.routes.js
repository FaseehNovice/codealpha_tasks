import express from "express";
import { addCartProduct, deleteCart, deleteCartProduct, getCart, updateCartProduct } from "../controllers/cart.controller.js";
import { protectRoute } from "../middleware/protectRoute.js";

const router = express.Router();

router.get("/", protectRoute, getCart);
router.delete("/", protectRoute, deleteCart);
router.post("/", protectRoute, addCartProduct);
router.put("/:id", protectRoute, updateCartProduct);
router.delete("/:id", protectRoute, deleteCartProduct);

export default router;