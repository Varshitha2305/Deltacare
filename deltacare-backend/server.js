const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const axios = require("axios");

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" }
});

let pollution = 300;
let officialAQI = 0;

function generateData() {
  pollution += Math.floor(Math.random() * 40 - 20);

  if (pollution < 100) pollution = 100;
  if (pollution > 900) pollution = 900;

  const carbon = (pollution * 0.002).toFixed(2);
  const score = Math.max(0, 100 - Math.floor(pollution / 10));

  return { pollution, carbon, score };
}

async function fetchOfficialAQI() {
  try {
    const response = await axios.get(
      "https://api.waqi.info/feed/chennai/?token=demo"
    );
    officialAQI = response.data.data.aqi;
    console.log("Official AQI:", officialAQI);
  } catch (error) {
    console.log("Error fetching AQI");
  }
}

setInterval(fetchOfficialAQI, 300000);
fetchOfficialAQI();

io.on("connection", (socket) => {
  console.log("Client connected");
});

setInterval(() => {
  const localData = generateData();

  io.emit("dataUpdate", {
    localPollution: localData.pollution,
    carbon: localData.carbon,
    score: localData.score,
    officialAQI
  });

}, 3000);

server.listen(3000, () => {
  console.log("Server running on port 3000");
});
