
const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["explain", "docs", "readme"],
      required: true
    },
    input: {
      type: String,
      required: true
    },
    response: {
      type: String,
      required: true
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  {
    timestamps: true
  }
);

const aiChatSchema = new mongoose.Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      unique: true
    },
    messages: [messageSchema]
  },
  {
    timestamps: true
  }
);

const AIChat = mongoose.model("AIChat", aiChatSchema);

module.exports = AIChat;
