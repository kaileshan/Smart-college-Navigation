
const express = require("express");
const router = express.Router();

const Map = require("../models/Map");

// Get All Maps
router.get("/", async (req, res) => {
  try {
    const maps = await Map.find()
      .populate("building", "name code")
      .populate("floor", "name floorNumber")
      .populate("rooms.room");

    res.json(maps);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get Map by Floor
router.get("/floor/:floorId", async (req, res) => {
  try {
    const map = await Map.findOne({
      floor: req.params.floorId,
    })
      .populate("building", "name code")
      .populate("floor", "name floorNumber")
      .populate("rooms.room");

    res.json(map);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create or Update Floor Map
router.post("/", async (req, res) => {
  try {
    const { building, floor, width, height, rooms } = req.body;

    const map = await Map.findOneAndUpdate(
      { floor },
      { building, floor, width, height, rooms },
      { new: true, upsert: true, runValidators: true }
    );

    res.status(200).json({
      message: "Floor map saved successfully",
      map,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;
