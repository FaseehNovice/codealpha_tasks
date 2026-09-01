import crypto from "crypto";
import db from "../config/db.js";

const getOrdersByUserIdStmt = db.prepare(`
  SELECT id, totalAmount, shippingAddress, status, createdAt
  FROM orders
  WHERE userId = ?
  ORDER BY createdAt DESC
`);

const getCartItemsStmt = db.prepare(`
  SELECT c.productId, c.quantity, p.price
  FROM cart_items c
  JOIN products p ON c.productId = p.id
  WHERE c.userId = ?
`);

const insertOrderStmt = db.prepare(`
  INSERT INTO orders (id, userId, totalAmount, shippingAddress)
  VALUES (?, ?, ?, ?)
`);

const insertOrderItemStmt = db.prepare(`
  INSERT INTO order_items (id, orderId, productId, quantity, price)
  VALUES (?, ?, ?, ?, ?)
`);

const clearCartStmt = db.prepare(`
  DELETE FROM cart_items WHERE userId = ?
`);

export const getOrders = (req, res) => {
  try {
    const userId = req.userId;

    const orders = getOrdersByUserIdStmt.all(userId);

    return res.status(200).json({
      success: true,
      data: orders,
    });
  } catch (error) {
    console.error("Error in getOrders controller:", error.message);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const placeOrder = (req, res) => {
  try {
    const userId = req.userId;
    const { shippingAddress } = req.body;

    if (!shippingAddress) {
      return res.status(400).json({
        success: false,
        message: "Shipping address is required",
      });
    }

    const cartItems = getCartItemsStmt.all(userId);

    if (cartItems.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Your cart is empty",
      });
    }

    const totalAmount = cartItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    const orderId = crypto.randomUUID();

    const executeOrderTransaction = db.transaction(() => {

      insertOrderStmt.run(orderId, userId, totalAmount, shippingAddress);

      for (const item of cartItems) {
        insertOrderItemStmt.run(
          crypto.randomUUID(),
          orderId,
          item.productId,
          item.quantity,
          item.price
        );
      }

      clearCartStmt.run(userId);
    });

    executeOrderTransaction();

    return res.status(201).json({
      success: true,
      message: "Order placed successfully",
      data: {
        orderId,
        totalAmount,
      },
    });
  } catch (error) {
    console.error("Error in placeOrder controller:", error.message);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};