// Dashboard.jsx – Experiment 8/10: Charts using Chart.js
import { useEffect, useState } from "react";
import { Bar, Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import api from "../services/api";

// Register Chart.js components we use
ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, Title, Tooltip, Legend);

function Dashboard() {
  const [stats, setStats]   = useState(null);  // { Positive: n, Negative: n, Neutral: n }
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState("");

  useEffect(() => {
    api.get("/stats")
      .then((res) => setStats(res.data))
      .catch(() => setError("Could not load stats. Is the backend running?"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p style={styles.msg}>Loading charts…</p>;
  if (error)   return <p style={styles.error}>{error}</p>;

  const labels = ["Positive", "Negative", "Neutral"];
  const values = labels.map((l) => stats[l] || 0);

  const barData = {
    labels,
    datasets: [{ label: "Sentiment Count", data: values, backgroundColor: ["#4caf50", "#f44336", "#2196f3"] }],
  };

  const lineData = {
    labels,
    datasets: [{ label: "Sentiment Trend", data: values, borderColor: "#9c27b0", tension: 0.3, fill: false }],
  };

  return (
    <div style={styles.container}>
      <h2>Dashboard</h2>

      <div style={styles.chartWrapper}>
        <h3>Bar Chart – Sentiment Counts</h3>
        <Bar data={barData} />
      </div>

      <div style={styles.chartWrapper}>
        <h3>Line Chart – Sentiment Trend</h3>
        <Line data={lineData} />
      </div>
    </div>
  );
}

const styles = {
  container:    { maxWidth: 700, margin: "2rem auto", padding: "1rem" },
  chartWrapper: { marginBottom: "2rem" },
  msg:          { textAlign: "center", marginTop: "2rem" },
  error:        { color: "red", textAlign: "center", marginTop: "2rem" },
};

export default Dashboard;
