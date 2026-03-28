import { useState, useEffect } from "react";

export function BudgetAlert({ currentMonthlySpend }) {
  const [budget, setBudget] = useState(50);
  const [editing, setEditing] = useState(false);
  const [input, setInput] = useState("50");

  const numericSpend = Number(currentMonthlySpend) || 0;
  const numericBudget = Number(budget) || 1;
  const pct = Math.max(0, Math.round((numericSpend / numericBudget) * 100)) || 0;
  const isWarning = pct >= 70;
  const isDanger = pct >= 90;

  const color = isDanger ? "#FF4757" : isWarning ? "#FFB700" : "#00FFA3";

  // Load initial budget from API
  useEffect(() => {
    fetch("/api/budget")
      .then(r => r.json())
      .then(d => {
        setBudget(d.amount);
        setInput(d.amount.toString());
      })
      .catch(console.error);
  }, []);

  async function saveBudget() {
    const val = parseFloat(input);
    setBudget(val);
    await fetch("/api/budget", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount: val })
    });
    setEditing(false);
  }

  return (
    <div style={{
      background: isDanger ? "rgba(255,71,87,0.06)" : "rgba(0,212,255,0.04)",
      border: `1px solid ${isDanger ? "rgba(255,71,87,0.3)" : "rgba(0,212,255,0.15)"}`,
      borderRadius: "12px", padding: "16px 20px",
      display: "flex", alignItems: "center", gap: "16px",
      marginBottom: "24px"
    }}>
      {/* Budget progress */}
      <div style={{ flex: 1 }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
          <span style={{ fontFamily: "monospace", fontSize: "11px", color: "#6B7A99" }}>
            MONTHLY BUDGET
          </span>
          <span style={{ fontFamily: "monospace", fontSize: "11px", color }}>
            ${numericSpend.toFixed(2)} / ${budget} ({pct}%)
          </span>
        </div>
        <div style={{ height: "6px", background: "rgba(255,255,255,0.06)", borderRadius: "3px" }}>
          <div style={{
            height: "100%", borderRadius: "3px",
            width: `${Math.min(pct, 100)}%`,
            background: color,
            boxShadow: `0 0 8px ${color}50`,
            transition: "width 1s ease"
          }}/>
        </div>
        {isDanger && (
          <div style={{
            marginTop: "6px", fontFamily: "monospace",
            fontSize: "11px", color: "#FF4757"
          }}>
            ⚠️ Budget threshold exceeded — auto-remediation recommended
          </div>
        )}
      </div>

      {/* Edit budget */}
      {editing ? (
        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          <span style={{ fontFamily: "monospace", fontSize: "13px", color: "#6B7A99" }}>$</span>
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            style={{
              width: "80px", padding: "6px 10px",
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(0,212,255,0.3)",
              borderRadius: "6px", color: "#F0F4FF",
              fontFamily: "monospace", fontSize: "13px", outline: "none"
            }}
          />
          <button onClick={saveBudget} style={{
            padding: "6px 12px",
            background: "rgba(0,212,255,0.15)",
            border: "1px solid rgba(0,212,255,0.4)",
            borderRadius: "6px", color: "#00D4FF",
            fontFamily: "monospace", fontSize: "11px", cursor: "pointer"
          }}>Save</button>
        </div>
      ) : (
        <button onClick={() => setEditing(true)} style={{
          padding: "6px 14px",
          background: "transparent",
          border: "1px solid rgba(255,255,255,0.1)",
          borderRadius: "6px", color: "#6B7A99",
          fontFamily: "monospace", fontSize: "11px", cursor: "pointer"
        }}>
          Set Budget
        </button>
      )}
    </div>
  );
}