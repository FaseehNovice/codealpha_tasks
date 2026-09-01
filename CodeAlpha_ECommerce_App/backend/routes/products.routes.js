import express from "express";
import { getProduct, getProducts, getProductsByCategory } from "../controllers/products.controller.js";

const router = express.Router();

router.get("/", protectRoute, getProducts);
router.get("/categories/:id", protectRoute, getProductsByCategory);
router.get("/:id", protectRoute, getProduct);

export default router;