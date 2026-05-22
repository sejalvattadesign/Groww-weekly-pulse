export default function App() {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
        fontFamily: "Inter, system-ui, sans-serif",
        background: "#fff",
        color: "#111",
      }}
    >
      <div style={{ maxWidth: 520, textAlign: "center" }}>
        <h1 style={{ fontSize: 24, fontWeight: 700 }}>Dashboard moved</h1>
        <p style={{ marginTop: 12, color: "#6b7280", lineHeight: 1.6 }}>
          This Vite app is deprecated. The live Review Intelligence UI runs from{" "}
          <strong>next-dashboard</strong> with real Play Store data.
        </p>
        <p style={{ marginTop: 16, fontSize: 14, color: "#9ca3af" }}>
          Run: <code>cd src/phase5_orchestration/next-dashboard && npm run dev</code>
        </p>
        <a
          href="http://localhost:3000"
          style={{
            display: "inline-block",
            marginTop: 20,
            padding: "10px 18px",
            borderRadius: 999,
            background: "#00d09c",
            color: "#fff",
            fontWeight: 600,
            textDecoration: "none",
          }}
        >
          Open next-dashboard
        </a>
      </div>
    </div>
  );
}
