
const express = require("express");
const router = express.Router();

const Floor = require("../models/Floor");

// Add New Floor
router.post("/", async (req, res) => {
  try {
    const { building, name, floorNumber } = req.body;

    const floor = await Floor.create({
      building,
      name,
      floorNumber,
    });

    res.status(201).json({
      message: "Floor added successfully",
      floor,
    });
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
});

// Get All Floors
router.get("/", async (req, res) => {
  try {
    const floors = await Floor.find()
      .populate("building", "name code")
      .sort({ createdAt: -1 });

    res.json(floors);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// Delete Floor
router.delete("/:id", async (req, res) => {
  try {
    const floor = await Floor.findByIdAndDelete(req.params.id);

    if (!floor) {
      return res.status(404).json({
        message: "Floor not found",
      });
    }

    res.json({
      message: "Floor deleted successfully",
    });
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
});

module.exports = router;
