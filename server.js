const express = require("express");
const http = require("http");
const socketIo = require("socket.io");
const path = require("path");
require("dotenv").config();

const PORT = process.env.PORT || 3000;

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
  },
});

// Serve frontend static files
app.use(express.static(path.join(__dirname, "public")));

io.on("connection", (socket) => {
  console.log(`New client connected: ${socket.id}`);

  // From Mobile App -> broadcasting to Dashboard
  socket.on("locationUpdate", (data) => {
    console.log(
      `[Location] from ${socket.id}: Lat ${data.latitude}, Lng ${data.longitude}`,
    );
    // Broadcast location to all clients (including dashboard)
    socket.broadcast.emit("dashboard:locationUpdate", data);
  });

  socket.on("audioStream", (data) => {
    // data.audio is expected to be a Base64 string of PCM data
    // Broadcast the audio chunk to the dashboard clients
    socket.broadcast.emit("dashboard:audioStream", data);
  });

  socket.on("disconnect", () => {
    console.log(`Client disconnected: ${socket.id}`);
    socket.broadcast.emit("dashboard:status", {
      id: socket.id,
      status: "disconnected",
    });
  });
});


server.listen(PORT, () => {
  console.log(`Backend server listening on port ${PORT}...`);
});
