
const express = require("express");
const router = express.Router();

const User = require("../models/User");

// Add New User
router.post("/", async (req, res) => {
  try {
    const { name, email, phone, role } = req.body;

    const user = await User.create({
      name,
      email,
      phone,
      role,
    });

    res.status(201).json({
      message: "User added successfully",
      user,
    });
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
});

// Get All Users
router.get("/", async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// Delete User
router.delete("/:id", async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.json({
      message: "User deleted successfully",
    });
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
});

module.exports = router;
