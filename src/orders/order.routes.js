const express = require("express");
const router = express.Router();
const { 
  getAllOrders, 
  getOrderById, 
  createOrder, 
  updateOrderStatus, 
  deleteOrder,
  getOrdersByUser
} = require("./order.controller");

// Order routes
router.get("/", getAllOrders);
router.get("/:id", getOrderById);
router.post("/", createOrder);
router.put("/:id/status", updateOrderStatus);
router.delete("/:id", deleteOrder);

// User-specific orders
router.get("/user/:userId", getOrdersByUser);

module.exports = router;
