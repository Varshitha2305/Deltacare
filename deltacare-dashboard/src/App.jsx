import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement
} from "chart.js";

ChartJS.register(LineElement, CategoryScale, LinearScale, PointElement);

const socket = io("http://localhost:3000");

function App() {
  const [pollution, setPollution] = useState(0);
  const [carbon, setCarbon] = useState(0);
  const [score, setScore] = useState(0);
  const [history, setHistory] = useState([]);
  const [officialAQI, setOfficialAQI] = useState(0);

  useEffect(() => {
   socket.on("dataUpdate", (data) => {
  setPollution(data.localPollution);
  setCarbon(data.carbon);
  setScore(data.score);
  setOfficialAQI(data.officialAQI);

  setHistory((prev) => [...prev.slice(-9), data.localPollution]);
});

  }, []);

  const riskLevel =
    pollution < 300 ? "Good" :
    pollution < 600 ? "Moderate" :
    "Hazardous";

  const chartData = {
    labels: history.map((_, i) => i + 1),
    datasets: [
      {
        label: "Pollution Level",
        data: history,
        borderColor: "#2563eb",
        fill: false
      }
    ]
  };

  return (
    <div style={{ padding: "30px", fontFamily: "Arial" }}>
      <h1>DeltaCare Environmental Dashboard</h1>

      <div style={{ display: "flex", gap: "20px", marginTop: "20px" }}>
        <div style={cardStyle}>
          <h3>Pollution</h3>
          <h2>{pollution}</h2>
          <p>{riskLevel}</p>
        </div>

        <div style={cardStyle}>
          <h3>Carbon Emission (kg)</h3>
          <h2>{carbon}</h2>
        </div>

        <div style={cardStyle}>
          <h3>Sustainability Score</h3>
          <h2>{score}/100</h2>
        </div>

        <div style={cardStyle}>
          <h3>Official AQI</h3>
          <h2>{officialAQI}</h2>
          <p>Thanjavur</p>
        </div>

      </div>

      <div style={{ marginTop: "40px" }}>
        <Line data={chartData} />
      </div>
    </div>
  );
}

const cardStyle = {
  padding: "20px",
  background: "#f4f4f4",
  borderRadius: "10px",
  width: "200px"
};

export default App;
