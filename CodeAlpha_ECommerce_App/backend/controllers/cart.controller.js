import crypto from "crypto";
import db from "../config/db.js";

const getCartItemsStmt = db.prepare(`
  SELECT 
    c.id AS cartItemId,
    c.productId,
    c.quantity,
    p.name,
    p.price,
    p.image,
    (p.price * c.quantity) AS itemTotal
  FROM cart_items c
  JOIN products p ON c.productId = p.id
  WHERE c.userId = ?
`);

const findCartItemStmt = db.prepare(`
  SELECT id, quantity FROM cart_items 
  WHERE userId = ? AND productId = ?
`);

const addCartItemStmt = db.prepare(`
  INSERT INTO cart_items (id, userId, productId, quantity)
  VALUES (?, ?, ?, ?)
`);

const updateQuantityStmt = db.prepare(`
  UPDATE cart_items 
  SET quantity = ? 
  WHERE id = ? AND userId = ?
`);

const deleteCartItemStmt = db.prepare(`
  DELETE FROM cart_items 
  WHERE id = ? AND userId = ?
`);

const clearCartStmt = db.prepare(`
  DELETE FROM cart_items 
  WHERE userId = ?
`);

const findProductStmt = db.prepare(`
  SELECT id FROM products WHERE id = ?
`);

export const getCart = (req, res) => {
  try {
    const userId = req.userId; // Provided by protectRoute middleware

    const cartItems = getCartItemsStmt.all(userId);

    const cartTotal = cartItems.reduce((sum, item) => sum + item.itemTotal, 0);

    return res.status(200).json({
      success: true,
      data: {
        items: cartItems,
        cartTotal,
      },
    });
  } catch (error) {
    console.error("Error in getCart controller:", error.message);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const addCartProduct = (req, res) => {
  try {
    const userId = req.userId;
    const { productId, quantity = 1 } = req.body;

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: "Product ID is required",
      });
    }

    if (quantity <= 0) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be greater than 0",
      });
    }

    const productExists = findProductStmt.get(productId);
    if (!productExists) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const existingItem = findCartItemStmt.get(userId, productId);

    if (existingItem) {
      const newQuantity = existingItem.quantity + quantity;
      updateQuantityStmt.run(newQuantity, existingItem.id, userId);
    } else {
      const cartItemId = crypto.randomUUID();
      addCartItemStmt.run(cartItemId, userId, productId, quantity);
    }

    return res.status(200).json({
      success: true,
      message: "Product added to cart successfully",
    });
  } catch (error) {
    console.error("Error in addCartProduct controller:", error.message);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const updateCartProduct = (req, res) => {
  try {
    const userId = req.userId;
    const { cartItemId, quantity } = req.body;

    if (!cartItemId || quantity === undefined) {
      return res.status(400).json({
        success: false,
        message: "Cart item ID and quantity are required",
      });
    }

    if (quantity <= 0) {
      deleteCartItemStmt.run(cartItemId, userId);
      return res.status(200).json({
        success: true,
        message: "Item removed from cart",
      });
    }

    const result = updateQuantityStmt.run(quantity, cartItemId, userId);

    if (result.changes === 0) {
      return res.status(404).json({
        success: false,
        message: "Cart item not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Cart updated successfully",
    });
  } catch (error) {
    console.error("Error in updateCartProduct controller:", error.message);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const deleteCartProduct = (req, res) => {
  try {
    const userId = req.userId;
    const { cartItemId } = req.params;

    if (!cartItemId) {
      return res.status(400).json({
        success: false,
        message: "Cart item ID is required",
      });
    }

    const result = deleteCartItemStmt.run(cartItemId, userId);

    if (result.changes === 0) {
      return res.status(404).json({
        success: false,
        message: "Cart item not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Item removed from cart successfully",
    });
  } catch (error) {
    console.error("Error in deleteCartProduct controller:", error.message);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const deleteCart = (req, res) => {
  try {
    const userId = req.userId;

    clearCartStmt.run(userId);

    return res.status(200).json({
      success: true,
      message: "Cart cleared successfully",
    });
  } catch (error) {
    console.error("Error in deleteCart controller:", error.message);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};