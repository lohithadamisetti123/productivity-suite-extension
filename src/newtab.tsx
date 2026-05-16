import React, { useEffect, useState } from "react";
import ReactDOM from "react-dom/client";
import "./styles.css";

type SessionsMap = Record<string, string[]>;

const NewTab: React.FC = () => {
  const [notes, setNotes] = useState("");
  const [sessions, setSessions] = useState<SessionsMap>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    chrome.runtime.sendMessage({ type: "GET_NOTES" }, (resNotes) => {
      if (resNotes && typeof resNotes.notes === "string") {
        setNotes(resNotes.notes);
      }
    });

    chrome.runtime.sendMessage({ type: "GET_SESSIONS" }, (resSessions) => {
      if (resSessions && resSessions.sessions) {
        setSessions(resSessions.sessions);
      }
      setLoading(false);
    });
  }, []);

  return (
    <div className="container">
      <h1>Productivity Suite</h1>
      <p>Welcome back! Here is a quick overview of your data.</p>

      <div
        className="widget"
        data-testid="widget-notes"
      >
        <h2>Your Notes</h2>
        {notes ? (
          <pre style={{ whiteSpace: "pre-wrap" }}>{notes}</pre>
        ) : (
          <p>No notes saved yet.</p>
        )}
      </div>

      <div
        className="widget"
        data-testid="widget-sessions"
      >
        <h2>Saved Sessions</h2>
        {loading && <p>Loading sessions...</p>}
        {!loading && Object.keys(sessions).length === 0 && (
          <p>No saved sessions yet.</p>
        )}
        {!loading &&
          Object.entries(sessions).map(([name, urls]) => (
            <div key={name} className="session-item">
              <div>
                <strong>{name}</strong>
                <div style={{ fontSize: "12px", color: "#555" }}>
                  {urls.length} tabs
                </div>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
};

const root = ReactDOM.createRoot(document.getElementById("root") as HTMLElement);
root.render(<NewTab />);