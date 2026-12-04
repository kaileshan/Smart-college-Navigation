
const express = require("express");
const router = express.Router();

const Building = require("../models/Building");

// Add New Building
router.post("/", async (req, res) => {
  try {
    const { name, code, floors } = req.body;

    const building = await Building.create({
      name,
      code,
      floors,
    });

    res.status(201).json({
      message: "Building added successfully",
      building,
    });
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
});

// Get All Buildings
router.get("/", async (req, res) => {
  try {
    const buildings = await Building.find().sort({ createdAt: -1 });
    res.json(buildings);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// Delete Building
router.delete("/:id", async (req, res) => {
  try {
    const building = await Building.findByIdAndDelete(req.params.id);

    if (!building) {
      return res.status(404).json({
        message: "Building not found",
      });
    }

    res.json({
      message: "Building deleted successfully",
    });
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
});

module.exports = router;
