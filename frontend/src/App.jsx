// App.jsx – Main app with React Router navigation
// Experiments 10 (all pages wired together)
import { BrowserRouter, Routes, Route, NavLink } from "react-router-dom";
import Sentiment      from "./pages/Sentiment";
import ImageClassifier from "./pages/ImageClassifier";
import Dashboard      from "./pages/Dashboard";
import History        from "./pages/History";

function App() {
  return (
    <BrowserRouter>
      {/* ── Top navigation bar ── */}
      <nav style={styles.nav}>
        <span style={styles.brand}>🧠 AI Dashboard</span>

        <div style={styles.links}>
          <NavLink to="/"         style={navStyle} end>Sentiment</NavLink>
          <NavLink to="/image"    style={navStyle}>Image</NavLink>
          <NavLink to="/dashboard" style={navStyle}>Dashboard</NavLink>
          <NavLink to="/history"  style={navStyle}>History</NavLink>
        </div>
      </nav>

      {/* ── Page content ── */}
      <main style={styles.main}>
        <Routes>
          <Route path="/"          element={<Sentiment />} />
          <Route path="/image"     element={<ImageClassifier />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/history"   element={<History />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}

// Active link highlight
const navStyle = ({ isActive }) => ({
  color:          isActive ? "#fff" : "#bbb",
  fontWeight:     isActive ? "bold" : "normal",
  textDecoration: "none",
  padding:        "0.3rem 0.8rem",
  borderRadius:   4,
  background:     isActive ? "#555" : "transparent",
});

const styles = {
  nav:   {
    display:        "flex",
    flexWrap:       "wrap",          // wraps on narrow screens
    alignItems:     "center",
    gap:            "0.5rem",
    padding:        "0.75rem 1.5rem",
    background:     "#1a1a2e",
  },
  brand: { color: "#fff", fontWeight: "bold", fontSize: "1.1rem", marginRight: "auto" },
  links: { display: "flex", flexWrap: "wrap", gap: "0.3rem" },
  main:  { padding: "0 1rem" },
};

export default App;
