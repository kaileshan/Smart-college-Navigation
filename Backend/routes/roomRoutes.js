
const express = require("express");
const router = express.Router();

const Room = require("../models/Room");

// Add New Room
router.post("/", async (req, res) => {
  try {
    const { building, floor, name, number } = req.body;

    const room = await Room.create({
      building,
      floor,
      name,
      number,
    });

    res.status(201).json({
      message: "Room added successfully",
      room,
    });
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
});

// Get All Rooms
router.get("/", async (req, res) => {
  try {
    const rooms = await Room.find()
      .populate("building", "name code")
      .populate("floor", "name floorNumber")
      .sort({ createdAt: -1 });

    res.json(rooms);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// Delete Room
router.delete("/:id", async (req, res) => {
  try {
    const room = await Room.findByIdAndDelete(req.params.id);

    if (!room) {
      return res.status(404).json({
        message: "Room not found",
      });
    }

    res.json({
      message: "Room deleted successfully",
    });
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
});

module.exports = router;
