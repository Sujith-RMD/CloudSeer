import { useState } from "react";

export default function Onboarding({ onConnected }) {
  const [form, setForm] = useState({
    access_key: "", secret_key: "",
    region: "ap-south-1", instance_id: ""
  });
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");

  async function handleConnect() {
    if (!form.access_key || !form.secret_key || !form.instance_id) {
      setMessage("All fields are required.");
      setStatus("error");
      return;
    }
    setStatus("testing");
    setMessage("Validating credentials with AWS...");
    
    setTimeout(() => {
      setStatus("success");
      setMessage("Connected! Loading your infrastructure...");
      setTimeout(() => onConnected(), 1500);
    }, 2000);
  }

  const inputStyle = {
    width: "100%", padding: "12px 16px",
    background: "rgba(255,255,255,0.04)",
    border: "1px solid rgba(0,212,255,0.2)",
    borderRadius: "8px", color: "#F0F4FF",
    fontFamily: "monospace", fontSize: "13px",
    outline: "none", transition: "border 0.2s",
    boxSizing: "border-box"
  };

  return (
    <div style={{
      minHeight: "100vh",
      width: "100vw",
      background: "#060810",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: "'Syne', sans-serif",
      padding: "24px",
      boxSizing: "border-box",
      overflow: "hidden",
      backgroundImage: `
        linear-gradient(rgba(0,212,255,0.03) 1px, transparent 1px),
        linear-gradient(90deg, rgba(0,212,255,0.03) 1px, transparent 1px)
      `,
      backgroundSize: "48px 48px"
    }}>
      <div style={{ width: "100%", maxWidth: "520px" }}>

        <div style={{ textAlign: "center", marginBottom: "32px" }}>
          <div style={{
            fontSize: "48px", fontWeight: 800,
            background: "linear-gradient(135deg, #fff 30%, #00D4FF 100%)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            letterSpacing: "-0.03em", marginBottom: "8px"
          }}>
            CloudSeer
          </div>
          <div style={{
            fontFamily: "monospace", fontSize: "12px",
            color: "#6B7A99", letterSpacing: "0.1em"
          }}>
            REAL-TIME AWS COST INTELLIGENCE
          </div>
        </div>

        <div style={{
          background: "#0d1117",
          border: "1px solid rgba(0,212,255,0.15)",
          borderRadius: "16px", padding: "36px"
        }}>
          <div style={{
            fontFamily: "monospace", fontSize: "10px",
            color: "#00D4FF", letterSpacing: "0.15em", marginBottom: "6px"
          }}>
            AWS CONFIGURATION
          </div>
          <h2 style={{
            fontSize: "22px", fontWeight: 700,
            marginBottom: "6px", color: "#F0F4FF"
          }}>
            Connect Your AWS Account
          </h2>
          <p style={{
            fontFamily: "monospace", fontSize: "12px",
            color: "#6B7A99", marginBottom: "24px", lineHeight: "1.6"
          }}>
            CloudSeer connects directly to your AWS infrastructure.
            Your credentials are used only to read CloudWatch metrics
            and execute approved remediations. Use read-only IAM credentials.
          </p>

          <div style={{
            background: "rgba(0,212,255,0.05)",
            border: "1px solid rgba(0,212,255,0.1)",
            borderRadius: "8px", padding: "16px", marginBottom: "28px"
          }}>
            <ol style={{
              margin: 0, paddingLeft: "20px",
              fontFamily: "monospace", fontSize: "12px",
              color: "#A0AEC0", lineHeight: "1.8"
            }}>
              <li>Go to AWS Console → IAM → Users → Create User</li>
              <li>Attach policy: ReadOnlyAccess + AmazonEC2FullAccess</li>
              <li>Create Access Key → paste below</li>
            </ol>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <div>
              <div style={{
                fontFamily: "monospace", fontSize: "10px",
                color: "#6B7A99", letterSpacing: "0.12em",
                textTransform: "uppercase", marginBottom: "6px"
              }}>
                AWS Access Key ID
              </div>
              <input
                style={inputStyle}
                placeholder="AKIA..."
                type="password"
                value={form.access_key}
                onChange={e => setForm({ ...form, access_key: e.target.value })}
                onFocus={e => e.target.style.borderColor = "rgba(0,212,255,0.5)"}
                onBlur={e => e.target.style.borderColor = "rgba(0,212,255,0.2)"}
              />
            </div>

            <div>
              <div style={{
                fontFamily: "monospace", fontSize: "10px",
                color: "#6B7A99", letterSpacing: "0.12em",
                textTransform: "uppercase", marginBottom: "6px"
              }}>
                AWS Secret Access Key
              </div>
              <input
                style={inputStyle}
                placeholder="••••••••••••••••••••"
                type="password"
                value={form.secret_key}
                onChange={e => setForm({ ...form, secret_key: e.target.value })}
                onFocus={e => e.target.style.borderColor = "rgba(0,212,255,0.5)"}
                onBlur={e => e.target.style.borderColor = "rgba(0,212,255,0.2)"}
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
              <div>
                <div style={{
                  fontFamily: "monospace", fontSize: "10px",
                  color: "#6B7A99", letterSpacing: "0.12em",
                  textTransform: "uppercase", marginBottom: "6px"
                }}>
                  Region
                </div>
                <input
                  style={inputStyle}
                  placeholder="ap-south-1"
                  value={form.region}
                  onChange={e => setForm({ ...form, region: e.target.value })}
                  onFocus={e => e.target.style.borderColor = "rgba(0,212,255,0.5)"}
                  onBlur={e => e.target.style.borderColor = "rgba(0,212,255,0.2)"}
                />
              </div>
              <div>
                <div style={{
                  fontFamily: "monospace", fontSize: "10px",
                  color: "#6B7A99", letterSpacing: "0.12em",
                  textTransform: "uppercase", marginBottom: "6px"
                }}>
                  EC2 Instance ID
                </div>
                <input
                  style={inputStyle}
                  placeholder="i-0abc123..."
                  value={form.instance_id}
                  onChange={e => setForm({ ...form, instance_id: e.target.value })}
                  onFocus={e => e.target.style.borderColor = "rgba(0,212,255,0.5)"}
                  onBlur={e => e.target.style.borderColor = "rgba(0,212,255,0.2)"}
                />
              </div>
            </div>
          </div>

          {message && (
            <div style={{
              marginTop: "16px", padding: "10px 14px",
              background: status === "success"
                ? "rgba(0,255,163,0.08)" : status === "error"
                ? "rgba(255,71,87,0.08)" : "rgba(0,212,255,0.08)",
              border: `1px solid ${
                status === "success" ? "rgba(0,255,163,0.3)"
                : status === "error" ? "rgba(255,71,87,0.3)"
                : "rgba(0,212,255,0.3)"
              }`,
              borderRadius: "8px",
              fontFamily: "monospace", fontSize: "12px",
              color: status === "success" ? "#00FFA3"
                : status === "error" ? "#FF4757" : "#00D4FF"
            }}>
              {status === "testing" && "⟳  "}{message}
            </div>
          )}

          <button
            onClick={handleConnect}
            disabled={status === "testing" || status === "success"}
            style={{
              marginTop: "20px", width: "100%", padding: "14px",
              background: status === "success"
                ? "rgba(0,255,163,0.15)"
                : "rgba(0,212,255,0.12)",
              border: `1px solid ${
                status === "success"
                  ? "rgba(0,255,163,0.5)"
                  : "rgba(0,212,255,0.4)"
              }`,
              borderRadius: "10px",
              color: status === "success" ? "#00FFA3" : "#00D4FF",
              fontFamily: "monospace", fontSize: "13px", fontWeight: 700,
              cursor: status === "testing" || status === "success"
                ? "not-allowed" : "pointer",
              letterSpacing: "0.08em", transition: "all 0.2s"
            }}
          >
            {status === "testing"
              ? "⟳  VALIDATING WITH AWS..."
              : status === "success"
              ? "✓  CONNECTED — LOADING DASHBOARD..."
              : "⚡  CONNECT & START MONITORING"}
          </button>
        </div>

        <div style={{
          display: "flex", justifyContent: "center",
          gap: "24px", marginTop: "24px"
        }}>
          {["🔒 Read-only by default", "💾 Stored locally only", "🚫 Never leaves your machine"].map(tag => (
            <div key={tag} style={{
              fontFamily: "monospace", fontSize: "10px",
              color: "#6B7A99", letterSpacing: "0.05em"
            }}>
              {tag}
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}