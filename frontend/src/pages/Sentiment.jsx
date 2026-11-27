// Sentiment.jsx – Experiment 9: Sentiment analysis + Web Speech API microphone
import { useState, useRef } from "react";
import api from "../services/api";

function Sentiment() {
  const [text, setText] = useState("");
  const [result, setResult] = useState(null);   // { label, score }
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [listening, setListening] = useState(false);
  const [speechSupported] = useState(
    () => "SpeechRecognition" in window || "webkitSpeechRecognition" in window
  );
  const recognitionRef = useRef(null);

  // ── Web Speech API – start microphone ──────────────────
  function startListening() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SR();
    recognition.lang = "en-IN";
    recognition.interimResults = true;   // show words as you speak
    recognition.continuous = false;

    recognition.onstart = () => setListening(true);
    recognition.onend   = () => setListening(false);

    // Update the text box in real time
    recognition.onresult = (event) => {
      let transcript = "";
      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      setText(transcript);
    };

    recognition.onerror = () => setListening(false);

    recognitionRef.current = recognition;
    recognition.start();
  }

  function stopListening() {
    recognitionRef.current?.stop();
    setListening(false);
  }

  // ── Analyse text via Flask ─────────────────────────────
  async function handleAnalyse() {
    if (!text.trim()) {
      setError("Please enter some text first.");
      return;
    }
    setError("");
    setLoading(true);
    setResult(null);

    try {
      const res = await api.post("/sentiment", { text });
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.error || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={styles.container}>
      <h2>Sentiment Analysis</h2>

      {/* Text box */}
      <textarea
        style={styles.textarea}
        rows={4}
        value={text}
        placeholder="Type or speak something…"
        onChange={(e) => setText(e.target.value)}
      />

      {/* Microphone button or not-supported message */}
      {speechSupported ? (
        <button
          style={styles.micBtn}
          onClick={listening ? stopListening : startListening}
        >
          {listening ? "⏹ Stop Listening" : "🎤 Speak"}
        </button>
      ) : (
        <p style={styles.warning}>
          ⚠️ Your browser does not support speech input. Please use Chrome or Edge.
        </p>
      )}

      {/* Analyse button */}
      <button style={styles.btn} onClick={handleAnalyse} disabled={loading}>
        {loading ? "Analysing…" : "Analyse"}
      </button>

      {/* Error */}
      {error && <p style={styles.error}>{error}</p>}

      {/* Result */}
      {result && (
        <div style={styles.result}>
          <strong>Label:</strong> {result.label} &nbsp;|&nbsp;
          <strong>Score:</strong> {result.score?.toFixed(3)}
        </div>
      )}
    </div>
  );
}

const styles = {
  container: { maxWidth: 600, margin: "2rem auto", padding: "1rem" },
  textarea:  { width: "100%", padding: "0.5rem", fontSize: "1rem" },
  btn:       { margin: "0.5rem 0.5rem 0 0", padding: "0.5rem 1.5rem", cursor: "pointer" },
  micBtn:    { margin: "0.5rem 0.5rem 0 0", padding: "0.5rem 1.5rem", cursor: "pointer", background: "#e0f0ff" },
  error:     { color: "red" },
  warning:   { color: "orange" },
  result:    { marginTop: "1rem", padding: "1rem", background: "#f0f8f0", borderRadius: 6 },
};

export default Sentiment;
