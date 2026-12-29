
const express = require("express");
const cors = require("cors");
const path = require("path");

require("dotenv").config();

console.log(
  "Gemini key available:",
  Boolean(process.env.GEMINI_API_KEY)
);

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const projectRoutes = require("./routes/projectRoutes");
const noteRoutes = require("./routes/noteRoutes");
const geminiRoutes = require("./routes/geminiRoutes");
const aiChatRoutes = require("./routes/aiChatRoutes");
const fileRoutes = require("./routes/fileRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");
const shareRoutes = require("./routes/shareRoutes");
const activityRoutes = require("./routes/activityRoutes");

const app = express();

const corsOptions = {
  origin: [
    "https://collab-sphere-iota.vercel.app",
    "http://localhost:5173",
    "http://localhost:5174",
  ],
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

app.use(cors(corsOptions));
app.use(express.json());

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/notes", noteRoutes);
app.use("/api/gemini", geminiRoutes);
app.use("/api/ai-chat", aiChatRoutes);
app.use("/api/files", fileRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/share", shareRoutes);
app.use("/api/activities", activityRoutes);

app.get("/", (req, res) => {
  res.send("Welcome to CollabSphere Backend!");
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
  }
};

startServer();
