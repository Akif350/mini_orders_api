const express = require("express");
const router = express.Router();
const { register, login, refresh, me, getAllUsers, getUserById, updateUser, deleteUser } = require("./auth.controller");

router.post("/register", register);
router.post("/login", login);
router.post("/refresh", refresh);
router.post("/me", me);

// User management routes
router.get("/users", getAllUsers);
router.get("/users/:id", getUserById);
router.put("/users/:id", updateUser);
router.delete("/users/:id", deleteUser);

module.exports = router;
