// History.jsx – Experiment 10: Table of all saved predictions
import { useEffect, useState } from "react";
import api from "../services/api";

function History() {
  const [rows, setRows]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState("");

  useEffect(() => {
    api.get("/predictions")
      .then((res) => setRows(res.data))
      .catch(() => setError("Could not load history. Is the backend running?"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p style={styles.msg}>Loading history…</p>;
  if (error)   return <p style={styles.error}>{error}</p>;
  if (rows.length === 0) return <p style={styles.msg}>No predictions yet. Try the Sentiment page first!</p>;

  return (
    <div style={styles.container}>
      <h2>Prediction History</h2>

      <table style={styles.table}>
        <thead>
          <tr style={styles.headerRow}>
            <th style={styles.th}>Time</th>
            <th style={styles.th}>Text</th>
            <th style={styles.th}>Label</th>
            <th style={styles.th}>Score</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} style={i % 2 === 0 ? styles.evenRow : {}}>
              <td style={styles.td}>{row.timestamp}</td>
              <td style={styles.td}>{row.text}</td>
              <td style={styles.td}>{row.label}</td>
              <td style={styles.td}>{row.score?.toFixed(3)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const styles = {
  container: { maxWidth: 800, margin: "2rem auto", padding: "1rem", overflowX: "auto" },
  table:     { width: "100%", borderCollapse: "collapse" },
  headerRow: { background: "#333", color: "#fff" },
  th:        { padding: "0.5rem 1rem", textAlign: "left" },
  td:        { padding: "0.5rem 1rem", borderBottom: "1px solid #ddd" },
  evenRow:   { background: "#f9f9f9" },
  msg:       { textAlign: "center", marginTop: "2rem" },
  error:     { color: "red", textAlign: "center", marginTop: "2rem" },
};

export default History;
