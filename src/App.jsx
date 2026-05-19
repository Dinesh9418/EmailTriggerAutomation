import { useState, useRef } from "react";
import * as XLSX from "xlsx";
import emailjs from "@emailjs/browser";
import constants from "./components/const/Const";

const YOUR_NAME = "Dinesh Jadhav";
const YOUR_EMAIL = "jadhav.dinesh.dsj@gmail.com";
const YOUR_PHONE = "+91 7774957853";
const YOUR_ROLE = "React Developer";
const YOUR_SKILLS =
  "HTML, CSS, JavaScript, ReactJS, BootStrap, Tailwind CSS, Git, MySQL";
const YOUR_EXPERIENCE = "3 years";
const YOUR_RESUME_LINK =
  "https://docs.google.com/document/d/1w2CC2PQyRMOTfyRtI-iFz12qR2c__h2r/edit?usp=sharing&ouid=109033097116910972088&rtpof=true&sd=true"; // Google Drive public link

// ─── EMAILJS CREDENTIALS ──────────────────────────────────────────────────────
const SERVICE_ID = "service_l4ddh3j";
const TEMPLATE_ID = "template_1k1ojmk";
const PUBLIC_KEY = "NVqRTBEkGVk8f72gc";
// ─────────────────────────────────────────────────────────────────────────────

const EMAIL_SUBJECT = `Application for ${YOUR_ROLE} Position – ${YOUR_NAME}`;
const EMAIL_BODY = `Hi,

I hope you're doing well! I'm reaching out to express my interest in ${YOUR_ROLE} opportunities at your organization.

I have ${YOUR_EXPERIENCE} of experience in ${YOUR_SKILLS}. I'm confident I can bring real value to your team and would love the opportunity to contribute.

📎 Resume: ${YOUR_RESUME_LINK}d

I'd love to connect and discuss how my background aligns with your requirements. Please feel free to reach me at ${YOUR_EMAIL} or ${YOUR_PHONE}.

Thank you for your time!

Best regards,
${YOUR_NAME}
${YOUR_EMAIL} | ${YOUR_PHONE}`;

export default function App() {
  const [emails, setEmails] = useState([]);
  const [selected, setSelected] = useState(new Set());
  const [log, setLog] = useState([]);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [screen, setScreen] = useState("upload"); // upload | preview | sending | done
  const fileRef = useRef();

  // ── Parse Excel ─────────────────────────────────────────────────────────────
  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setError("");
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const wb = XLSX.read(ev.target.result, { type: "binary" });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(ws, { defval: "" });

        const parsed = rows
          .map((r, i) => {
            const emailKey = Object.keys(r).find(
              (k) =>
                k.toLowerCase().includes("email") ||
                k.toLowerCase().includes("mail"),
            );
            const nameKey = Object.keys(r).find((k) =>
              k.toLowerCase().includes("name"),
            );
            return {
              id: i,
              email: emailKey ? String(r[emailKey]).trim() : "",
              name: nameKey ? String(r[nameKey]).trim() : "",
            };
          })
          .filter((r) => r.email && r.email.includes("@"));

        if (!parsed.length) {
          setError(
            "No valid email addresses found. Make sure your sheet has an 'Email' column.",
          );
          return;
        }
        setEmails(parsed);
        setSelected(new Set(parsed.map((r) => r.id)));
        setScreen("preview");
      } catch {
        setError(
          "Could not read the file. Please upload a valid .xlsx or .csv file.",
        );
      }
    };
    reader.readAsBinaryString(file);
  };

  const toggleAll = () =>
    setSelected((prev) =>
      prev.size === emails.length
        ? new Set()
        : new Set(emails.map((r) => r.id)),
    );

  const toggleOne = (id) =>
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  // ── Send emails ──────────────────────────────────────────────────────────────
  const handleSend = async () => {
    const toSend = emails.filter((r) => selected.has(r.id));
    setSending(true);
    setDone(false);
    setLog([]);
    setScreen("sending");

    for (const recruiter of toSend) {
      try {
        await emailjs.send(
          SERVICE_ID,
          TEMPLATE_ID,
          {
            to_email: recruiter.email,
            to_name: recruiter.name || "Hiring Team",
            from_name: YOUR_NAME,
            subject: EMAIL_SUBJECT,
            message: EMAIL_BODY,
          },
          PUBLIC_KEY,
        );
        setLog((prev) => [...prev, { ...recruiter, status: "sent" }]);
      } catch (err) {
        setLog((prev) => [
          ...prev,
          {
            ...recruiter,
            status: "failed",
            reason: err?.text || "Unknown error",
          },
        ]);
      }
      await new Promise((r) => setTimeout(r, 600));
    }

    setSending(false);
    setDone(true);
    setScreen("done");
  };

  const reset = () => {
    setEmails([]);
    setSelected(new Set());
    setLog([]);
    setSending(false);
    setDone(false);
    setError("");
    setScreen("upload");
  };

  const sentCount = log.filter((l) => l.status === "sent").length;
  const failedCount = log.filter((l) => l.status === "failed").length;

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#0f0f0f",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px 16px",
        fontFamily: "'DM Sans', sans-serif",
      }}
    >
      <link
        href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=Playfair+Display:wght@600&display=swap"
        rel="stylesheet"
      />

      <div style={{ width: "100%", maxWidth: 520 }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              background: "#1a1a1a",
              border: "1px solid #2a2a2a",
              borderRadius: 20,
              padding: "6px 14px",
              marginBottom: 16,
            }}
          >
            <div
              style={{
                width: 7,
                height: 7,
                borderRadius: "50%",
                background: "#4ade80",
                boxShadow: "0 0 8px #4ade80",
              }}
            />
            <span
              style={{ fontSize: 12, color: "#666", letterSpacing: "0.08em" }}
            >
              JOB HUNT AUTOMATION
            </span>
          </div>
          <h1
            style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: 32,
              fontWeight: 600,
              color: "#fff",
              margin: "0 0 8px",
              lineHeight: 1.2,
            }}
          >
            Send to all recruiters
          </h1>
          <p style={{ fontSize: 14, color: "#555", margin: 0 }}>
            Upload Excel → review → send your application to everyone
          </p>
        </div>

        {/* Card */}
        <div
          style={{
            background: "#141414",
            border: "1px solid #222",
            borderRadius: 16,
            overflow: "hidden",
          }}
        >
          {/* ── SCREEN 1: Upload ── */}
          {screen === "upload" && (
            <div style={{ padding: 28 }}>
              {/* Your info preview */}
              <div
                style={{
                  background: "#1a1a1a",
                  border: "1px solid #2a2a2a",
                  borderRadius: 10,
                  padding: "14px 16px",
                  marginBottom: 20,
                }}
              >
                <div
                  style={{
                    fontSize: 11,
                    color: "#444",
                    letterSpacing: "0.08em",
                    marginBottom: 10,
                    textTransform: "uppercase",
                  }}
                >
                  Sending as
                </div>
                <div
                  style={{ display: "flex", flexDirection: "column", gap: 5 }}
                >
                  {[
                    ["Name", YOUR_NAME],
                    ["Email", YOUR_EMAIL],
                    ["Role", YOUR_ROLE],
                    ["Experience", YOUR_EXPERIENCE],
                  ].map(([k, v]) => (
                    <div
                      key={k}
                      style={{ display: "flex", gap: 10, fontSize: 13 }}
                    >
                      <span style={{ color: "#444", width: 70, flexShrink: 0 }}>
                        {k}
                      </span>
                      <span style={{ color: "#aaa" }}>{v}</span>
                    </div>
                  ))}
                </div>
                <div
                  style={{
                    marginTop: 10,
                    paddingTop: 10,
                    borderTop: "1px solid #222",
                    fontSize: 11,
                    color: "#444",
                  }}
                >
                  ✏️ Edit YOUR_NAME, YOUR_EMAIL etc. at the top of App.jsx to
                  update
                </div>
              </div>

              {/* Drop zone */}
              <div
                onClick={() => fileRef.current.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  handleFile({ target: { files: e.dataTransfer.files } });
                }}
                style={{
                  border: "1.5px dashed #2a2a2a",
                  borderRadius: 12,
                  padding: "36px 20px",
                  textAlign: "center",
                  cursor: "pointer",
                  transition: "border-color 0.2s",
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.borderColor = "#3a3a3a")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.borderColor = "#2a2a2a")
                }
              >
                <div style={{ fontSize: 36, marginBottom: 10 }}>📊</div>
                <p
                  style={{
                    fontSize: 15,
                    color: "#aaa",
                    margin: "0 0 4px",
                    fontWeight: 500,
                  }}
                >
                  Drop your Excel file here
                </p>
                <p style={{ fontSize: 12, color: "#444", margin: 0 }}>
                  .xlsx or .csv · must have an{" "}
                  <strong style={{ color: "#555" }}>Email</strong> column
                </p>
                <input
                  ref={fileRef}
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  onChange={handleFile}
                  style={{ display: "none" }}
                />
              </div>

              {error && (
                <div
                  style={{
                    marginTop: 12,
                    padding: "10px 14px",
                    background: "#1a0a0a",
                    border: "1px solid #3a1a1a",
                    borderRadius: 8,
                    fontSize: 13,
                    color: "#f87171",
                  }}
                >
                  {error}
                </div>
              )}

              {/* Sample format */}
              <div
                style={{
                  marginTop: 16,
                  padding: "12px 14px",
                  background: "#1a1a1a",
                  border: "1px solid #2a2a2a",
                  borderRadius: 8,
                }}
              >
                <div
                  style={{
                    fontSize: 11,
                    color: "#444",
                    marginBottom: 8,
                    textTransform: "uppercase",
                    letterSpacing: "0.08em",
                  }}
                >
                  Excel format example
                </div>
                <table
                  style={{
                    width: "100%",
                    borderCollapse: "collapse",
                    fontSize: 12,
                  }}
                >
                  <thead>
                    <tr>
                      {["Email", "Name (optional)"].map((h) => (
                        <th
                          key={h}
                          style={{
                            padding: "4px 8px",
                            textAlign: "left",
                            color: "#555",
                            borderBottom: "1px solid #2a2a2a",
                            fontWeight: 500,
                          }}
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ["hr@infosys.com", "Priya Mehta"],
                      ["careers@tcs.com", "Anil Kumar"],
                      ["talent@wipro.com", ""],
                    ].map((row, i) => (
                      <tr key={i}>
                        {row.map((c, j) => (
                          <td
                            key={j}
                            style={{
                              padding: "4px 8px",
                              color: "#666",
                              borderBottom: "1px solid #1e1e1e",
                            }}
                          >
                            {c || <span style={{ color: "#333" }}>—</span>}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── SCREEN 2: Preview & select ── */}
          {screen === "preview" && (
            <div>
              <div style={{ padding: "20px 24px 0" }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginBottom: 4,
                  }}
                >
                  <h2
                    style={{
                      fontSize: 16,
                      fontWeight: 600,
                      color: "#fff",
                      margin: 0,
                    }}
                  >
                    {emails.length} recruiters found
                  </h2>
                  <button
                    onClick={toggleAll}
                    style={{
                      fontSize: 12,
                      color: "#555",
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      fontFamily: "inherit",
                      padding: 0,
                    }}
                  >
                    {selected.size === emails.length
                      ? "Deselect all"
                      : "Select all"}
                  </button>
                </div>
                <p style={{ fontSize: 13, color: "#444", margin: "0 0 14px" }}>
                  {selected.size} selected · uncheck any you want to skip
                </p>
              </div>

              {/* Email list */}
              <div
                style={{
                  maxHeight: 220,
                  overflowY: "auto",
                  borderTop: "1px solid #1e1e1e",
                  borderBottom: "1px solid #1e1e1e",
                }}
              >
                {emails.map((r, i) => (
                  <div
                    key={r.id}
                    onClick={() => toggleOne(r.id)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                      padding: "10px 24px",
                      cursor: "pointer",
                      background: selected.has(r.id)
                        ? "#181818"
                        : "transparent",
                      borderBottom: "1px solid #1a1a1a",
                      transition: "background 0.1s",
                    }}
                  >
                    <div
                      style={{
                        width: 16,
                        height: 16,
                        borderRadius: 4,
                        flexShrink: 0,
                        border: `1.5px solid ${selected.has(r.id) ? "#4ade80" : "#333"}`,
                        background: selected.has(r.id)
                          ? "#4ade80"
                          : "transparent",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {selected.has(r.id) && (
                        <span
                          style={{
                            fontSize: 10,
                            color: "#000",
                            fontWeight: 700,
                          }}
                        >
                          ✓
                        </span>
                      )}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        style={{
                          fontSize: 13,
                          color: "#ccc",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {r.email}
                      </div>
                      {r.name && (
                        <div style={{ fontSize: 11, color: "#444" }}>
                          {r.name}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Email preview */}
              <div style={{ padding: "16px 24px 0" }}>
                <div
                  style={{
                    fontSize: 11,
                    color: "#444",
                    textTransform: "uppercase",
                    letterSpacing: "0.08em",
                    marginBottom: 8,
                  }}
                >
                  Email preview
                </div>
                <div
                  style={{
                    background: "#1a1a1a",
                    border: "1px solid #2a2a2a",
                    borderRadius: 8,
                    padding: "12px 14px",
                  }}
                >
                  <div
                    style={{
                      marginBottom: 8,
                      paddingBottom: 8,
                      borderBottom: "1px solid #222",
                    }}
                  >
                    <span style={{ fontSize: 11, color: "#444" }}>
                      Subject:{" "}
                    </span>
                    <span
                      style={{ fontSize: 13, color: "#bbb", fontWeight: 500 }}
                    >
                      {EMAIL_SUBJECT}
                    </span>
                  </div>
                  <div
                    style={{
                      fontSize: 12,
                      color: "#555",
                      whiteSpace: "pre-line",
                      lineHeight: 1.7,
                      maxHeight: 120,
                      overflowY: "auto",
                    }}
                  >
                    {EMAIL_BODY}
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div
                style={{ padding: "16px 24px 24px", display: "flex", gap: 10 }}
              >
                <button
                  onClick={reset}
                  style={{
                    padding: "10px 16px",
                    background: "transparent",
                    border: "1px solid #2a2a2a",
                    borderRadius: 8,
                    fontSize: 13,
                    color: "#555",
                    cursor: "pointer",
                    fontFamily: "inherit",
                  }}
                >
                  ← Back
                </button>
                <button
                  onClick={handleSend}
                  disabled={!selected.size}
                  style={{
                    flex: 1,
                    padding: "10px 16px",
                    background: selected.size ? "#4ade80" : "#1a2a1a",
                    border: "none",
                    borderRadius: 8,
                    fontSize: 14,
                    fontWeight: 600,
                    color: selected.size ? "#000" : "#2a4a2a",
                    cursor: selected.size ? "pointer" : "not-allowed",
                    fontFamily: "inherit",
                    transition: "all 0.2s",
                  }}
                >
                  🚀 Send to {selected.size} recruiter
                  {selected.size !== 1 ? "s" : ""}
                </button>
              </div>
            </div>
          )}

          {/* ── SCREEN 3: Sending ── */}
          {screen === "sending" && (
            <div style={{ padding: 28 }}>
              <div style={{ textAlign: "center", marginBottom: 24 }}>
                <div style={{ fontSize: 32, marginBottom: 8 }}>📨</div>
                <h2
                  style={{
                    fontSize: 16,
                    color: "#fff",
                    fontWeight: 500,
                    margin: "0 0 4px",
                  }}
                >
                  Sending emails...
                </h2>
                <p style={{ fontSize: 13, color: "#444", margin: 0 }}>
                  {log.length} of{" "}
                  {emails.filter((r) => selected.has(r.id)).length} sent
                </p>
              </div>

              {/* Progress bar */}
              <div
                style={{
                  height: 4,
                  background: "#1e1e1e",
                  borderRadius: 99,
                  marginBottom: 20,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    height: "100%",
                    borderRadius: 99,
                    background: "#4ade80",
                    width: `${(log.length / emails.filter((r) => selected.has(r.id)).length) * 100}%`,
                    transition: "width 0.4s ease",
                  }}
                />
              </div>

              {/* Live log */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 6,
                  maxHeight: 200,
                  overflowY: "auto",
                }}
              >
                {log.map((l, i) => (
                  <div
                    key={i}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      fontSize: 13,
                    }}
                  >
                    <span>{l.status === "sent" ? "✅" : "❌"}</span>
                    <span
                      style={{
                        color: "#666",
                        flex: 1,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {l.email}
                    </span>
                    <span
                      style={{
                        fontSize: 11,
                        color: l.status === "sent" ? "#4ade80" : "#f87171",
                      }}
                    >
                      {l.status}
                    </span>
                  </div>
                ))}
                {sending && (
                  <div
                    style={{
                      fontSize: 13,
                      color: "#333",
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <span
                      style={{
                        animation: "spin 1s linear infinite",
                        display: "inline-block",
                      }}
                    >
                      ⏳
                    </span>{" "}
                    sending next…
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── SCREEN 4: Done ── */}
          {screen === "done" && (
            <div style={{ padding: 28, textAlign: "center" }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>🎉</div>
              <h2
                style={{
                  fontSize: 20,
                  color: "#fff",
                  fontWeight: 600,
                  margin: "0 0 6px",
                }}
              >
                All done!
              </h2>
              <p style={{ fontSize: 14, color: "#555", margin: "0 0 24px" }}>
                Your applications have been sent
              </p>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr 1fr",
                  gap: 10,
                  marginBottom: 24,
                }}
              >
                {[
                  { label: "Total", value: log.length, color: "#aaa" },
                  { label: "Sent", value: sentCount, color: "#4ade80" },
                  { label: "Failed", value: failedCount, color: "#f87171" },
                ].map((s) => (
                  <div
                    key={s.label}
                    style={{
                      background: "#1a1a1a",
                      border: "1px solid #2a2a2a",
                      borderRadius: 10,
                      padding: "14px 10px",
                    }}
                  >
                    <div
                      style={{ fontSize: 26, fontWeight: 600, color: s.color }}
                    >
                      {s.value}
                    </div>
                    <div style={{ fontSize: 11, color: "#444", marginTop: 2 }}>
                      {s.label}
                    </div>
                  </div>
                ))}
              </div>

              {/* Failed list */}
              {failedCount > 0 && (
                <div
                  style={{
                    textAlign: "left",
                    marginBottom: 20,
                    background: "#1a0a0a",
                    border: "1px solid #2a1a1a",
                    borderRadius: 8,
                    padding: "12px 14px",
                  }}
                >
                  <div
                    style={{
                      fontSize: 11,
                      color: "#f87171",
                      marginBottom: 8,
                      textTransform: "uppercase",
                      letterSpacing: "0.08em",
                    }}
                  >
                    Failed emails
                  </div>
                  {log
                    .filter((l) => l.status === "failed")
                    .map((l, i) => (
                      <div
                        key={i}
                        style={{ fontSize: 12, color: "#666", marginBottom: 4 }}
                      >
                        ❌ {l.email} — {l.reason}
                      </div>
                    ))}
                </div>
              )}

              <button
                onClick={reset}
                style={{
                  width: "100%",
                  padding: "12px",
                  background: "#4ade80",
                  border: "none",
                  borderRadius: 8,
                  fontSize: 14,
                  fontWeight: 600,
                  color: "#000",
                  cursor: "pointer",
                  fontFamily: "inherit",
                }}
              >
                Send another batch →
              </button>
            </div>
          )}
        </div>

        <p
          style={{
            textAlign: "center",
            fontSize: 11,
            color: "#2a2a2a",
            marginTop: 16,
          }}
        >
          Free plan: 200 emails/month via EmailJS
        </p>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
