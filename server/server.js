
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const http = require("http");
const { Server } = require("socket.io");

const connectDB = require("./src/config/db");
const authRoutes = require("./src/routes/authRoutes");
const friendRoutes = require("./src/routes/friendRoutes");

dotenv.config();

const app = express();
const server = http.createServer(app);

app.use(cors());
app.use(express.json());

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Test API
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Welcome to LiveTrack API",
    status: "Server Running"
  });
});

// Authentication routes
app.use("/api/auth", authRoutes);
app.use("/api/friends", friendRoutes);

// Socket.IO
io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

// Start server after DB connection
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  server.listen(PORT, () => {
    console.log(`LiveTrack Server running on port ${PORT}`);
  });
};

startServer();
