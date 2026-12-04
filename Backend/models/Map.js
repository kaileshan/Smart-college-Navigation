
const mongoose = require("mongoose");

const mapSchema = new mongoose.Schema(
  {
    building: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Building",
      required: true,
    },

    floor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Floor",
      required: true,
      unique: true,
    },

    width: {
      type: Number,
      default: 1000,
    },

    height: {
      type: Number,
      default: 700,
    },

    rooms: [
      {
        room: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Room",
          required: true,
        },
        x: {
          type: Number,
          required: true,
        },
        y: {
          type: Number,
          required: true,
        },
        width: {
          type: Number,
          default: 120,
        },
        height: {
          type: Number,
          default: 80,
        },
      },
    ],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Map", mapSchema);
