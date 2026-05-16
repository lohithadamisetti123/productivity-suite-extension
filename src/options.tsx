import React, { useEffect, useState } from "react";
import ReactDOM from "react-dom/client";
import "./styles.css";

const BLOCKED_SITES_KEY = "blockedSites";

const Options: React.FC = () => {
  const [blockedSites, setBlockedSites] = useState<string[]>([]);
  const [hostname, setHostname] = useState("");
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    chrome.runtime.sendMessage({ type: "GET_BLOCKED_SITES" }, (response) => {
      if (response && Array.isArray(response.blockedSites)) {
        setBlockedSites(response.blockedSites);
      }
    });
  }, []);

  const saveBlockedSites = (sites: string[]) => {
    chrome.runtime.sendMessage(
      { type: "SET_BLOCKED_SITES", payload: { blockedSites: sites } },
      (response) => {
        if (!response || !response.ok) {
          alert("Failed to save blocked sites");
        }
      }
    );
  };

  const handleAddBlock = () => {
    const trimmed = hostname.trim();
    if (!trimmed) return;
    if (blockedSites.includes(trimmed)) {
      alert("Hostname already in blocklist");
      return;
    }
    const updated = [...blockedSites, trimmed];
    setBlockedSites(updated);
    saveBlockedSites(updated);
    setHostname("");
  };

  const handleExport = () => {
    setExporting(true);
    chrome.runtime.sendMessage({ type: "EXPORT_DATA" }, (response) => {
      setExporting(false);
      if (!response || !response.ok) {
        alert(response?.error || "Failed to export data");
      }
    });
  };

  return (
    <div className="container">
      <h1>Productivity Suite - Options</h1>

      <section>
        <h2>Website Blocker</h2>
        <p>Enter hostnames to block (e.g., "facebook.com").</p>
        <input
          type="text"
          data-testid="block-hostname-input"
          value={hostname}
          onChange={(e) => setHostname(e.target.value)}
          placeholder="example.com"
        />
        <button
          data-testid="add-block-btn"
          onClick={handleAddBlock}
        >
          Add to Blocklist
        </button>

        <h3>Blocked Sites</h3>
        <div data-testid="blocked-sites-list">
          {blockedSites.length === 0 && <p>No blocked sites yet.</p>}
          {blockedSites.map((site) => (
            <div key={site} className="session-item">
              <span>{site}</span>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2>Data Export</h2>
        <p>
          Export all sessions, notes, and blocked sites as a JSON file
          named <code>productivity_suite_export.json</code>.
        </p>
        <button
          data-testid="export-data-btn"
          onClick={handleExport}
          disabled={exporting}
        >
          {exporting ? "Exporting..." : "Export Data"}
        </button>
      </section>
    </div>
  );
};

const root = ReactDOM.createRoot(document.getElementById("root") as HTMLElement);
root.render(<Options />);