const express = require("express");
const router = express.Router();
const { 
  getAllUsers, 
  getUserById, 
  updateUser, 
  deleteUser,
  getUserOrders
} = require("./user.controller");

// User routes
router.get("/", getAllUsers);
router.get("/:id", getUserById);
router.put("/:id", updateUser);
router.delete("/:id", deleteUser);

// User-specific routes
router.get("/:id/orders", getUserOrders);

module.exports = router;
