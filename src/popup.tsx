import React, { useEffect, useState } from "react";
import ReactDOM from "react-dom/client";
import "./styles.css";

type SessionsMap = Record<string, string[]>;

const Popup: React.FC = () => {
  const [sessions, setSessions] = useState<SessionsMap>({});
  const [notes, setNotes] = useState("");
  const [loadingSessions, setLoadingSessions] = useState(true);
  const [savingNotes, setSavingNotes] = useState(false);

  useEffect(() => {
    chrome.runtime.sendMessage({ type: "GET_SESSIONS" }, (response) => {
      if (response && response.sessions) {
        setSessions(response.sessions);
      }
      setLoadingSessions(false);
    });

    chrome.runtime.sendMessage({ type: "GET_NOTES" }, (response) => {
      if (response && typeof response.notes === "string") {
        setNotes(response.notes);
      }
    });
  }, []);

  const handleSaveSession = () => {
    const name = prompt("Enter a name for this session:");
    if (!name) return;
    chrome.runtime.sendMessage(
      { type: "SAVE_SESSION", payload: { name } },
      (response) => {
        if (response && response.ok) {
          chrome.runtime.sendMessage({ type: "GET_SESSIONS" }, (res2) => {
            setSessions(res2.sessions || {});
          });
        } else {
          alert("Failed to save session");
        }
      }
    );
  };

  const handleRestoreSession = (name: string) => {
    chrome.runtime.sendMessage(
      { type: "RESTORE_SESSION", payload: { name } },
      (response) => {
        if (!response || !response.ok) {
          alert(response?.error || "Failed to restore session");
        }
      }
    );
  };

  const handleSaveNotes = () => {
    setSavingNotes(true);
    chrome.runtime.sendMessage(
      { type: "SET_NOTES", payload: { notes } },
      (response) => {
        setSavingNotes(false);
        if (!response || !response.ok) {
          alert("Failed to save notes");
        }
      }
    );
  };

  const openOptions = () => {
    if (chrome.runtime.openOptionsPage) {
      chrome.runtime.openOptionsPage();
    } else {
      window.open(chrome.runtime.getURL("options.html"));
    }
  };

  return (
    <div className="container">
      <h1>Productivity Suite</h1>

      <section>
        <h2>Tab Sessions</h2>
        <button
          data-testid="save-session-btn"
          onClick={handleSaveSession}
        >
          Save Current Window as Session
        </button>
        <div data-testid="sessions-list">
          {loadingSessions && <p>Loading sessions...</p>}
          {!loadingSessions && Object.keys(sessions).length === 0 && (
            <p>No saved sessions yet.</p>
          )}
          {!loadingSessions &&
            Object.entries(sessions).map(([name]) => (
              <div key={name} className="session-item">
                <span>{name}</span>
                <button
                  data-testid={`restore-session-${name}`}
                  onClick={() => handleRestoreSession(name)}
                >
                  Restore
                </button>
              </div>
            ))}
        </div>
      </section>

      <section>
        <h2>Notes</h2>
        <textarea
          data-testid="notes-textarea"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Write your notes here (markdown supported)..."
        />
        <button
          data-testid="save-notes-btn"
          onClick={handleSaveNotes}
          disabled={savingNotes}
        >
          {savingNotes ? "Saving..." : "Save Notes"}
        </button>
      </section>

      <section>
        <button
          data-testid="open-options-btn"
          onClick={openOptions}
        >
          Open Options
        </button>
      </section>
    </div>
  );
};

const root = ReactDOM.createRoot(document.getElementById("root") as HTMLElement);
root.render(<Popup />);