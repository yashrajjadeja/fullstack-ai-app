// ImageClassifier.jsx – Experiment 8: Upload an image, get a colour-based label
import { useState } from "react";
import api from "../services/api";

function ImageClassifier() {
  const [file, setFile]       = useState(null);       // selected File object
  const [preview, setPreview] = useState("");          // data-URL for <img>
  const [result, setResult]   = useState(null);        // { label, confidence }
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");

  // When the user picks a file, show a preview
  function handleFileChange(e) {
    const chosen = e.target.files[0];
    if (!chosen) return;
    setFile(chosen);
    setResult(null);
    setError("");
    setPreview(URL.createObjectURL(chosen));  // browser-side preview
  }

  // Send the image to Flask
  async function handleUpload() {
    if (!file) {
      setError("Please select a JPEG or PNG image first.");
      return;
    }
    setError("");
    setLoading(true);
    setResult(null);

    const formData = new FormData();
    formData.append("image", file);   // must match Flask field name

    try {
      const res = await api.post("/classify", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setResult(res.data);
    } catch (err) {
      const msg = err.response?.data?.error;
      if (err.response?.status === 413) {
        setError("File is too large (max 5 MB).");
      } else {
        setError(msg || "Upload failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={styles.container}>
      <h2>Image Classifier</h2>
      <p style={styles.hint}>Accepts JPEG / PNG, max 5 MB</p>

      {/* File picker */}
      <input
        type="file"
        accept="image/jpeg,image/png"
        onChange={handleFileChange}
        style={{ display: "block", marginBottom: "1rem" }}
      />

      {/* Image preview */}
      {preview && (
        <img
          src={preview}
          alt="Preview"
          style={styles.preview}
        />
      )}

      {/* Upload button */}
      <button style={styles.btn} onClick={handleUpload} disabled={loading}>
        {loading ? "Classifying…" : "Classify Image"}
      </button>

      {/* Error */}
      {error && <p style={styles.error}>{error}</p>}

      {/* Result */}
      {result && (
        <div style={styles.result}>
          <strong>Label:</strong> {result.label} &nbsp;|&nbsp;
          <strong>Confidence:</strong> {(result.confidence * 100).toFixed(0)}%
        </div>
      )}
    </div>
  );
}

const styles = {
  container: { maxWidth: 600, margin: "2rem auto", padding: "1rem" },
  hint:      { color: "#555", marginBottom: "0.5rem" },
  preview:   { maxWidth: "100%", maxHeight: 300, display: "block", marginBottom: "1rem", borderRadius: 8 },
  btn:       { padding: "0.5rem 1.5rem", cursor: "pointer" },
  error:     { color: "red", marginTop: "0.5rem" },
  result:    { marginTop: "1rem", padding: "1rem", background: "#f0f8f0", borderRadius: 6 },
};

export default ImageClassifier;
