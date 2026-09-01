import express from "express";
import {getNotification, deleteNotification} from "../controllers/notification.controller.js";
import { protectRoute } from "../middlewares/protectRoute.js";

const router = express.Router();

router.get("/", protectRoute , getNotification);
router.delete("/", protectRoute, deleteNotification)

export default router;