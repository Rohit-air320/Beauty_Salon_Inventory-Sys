import React, { useRef, useState } from "react";
import Layout from "../components/Layout";
import Card from "../components/Card";
import Button from "../components/Button";
import { useToast } from "../components/Toast";
import { exportData, restoreData } from "../api/backup";

const Settings = () => {
  const [busy, setBusy] = useState(false);
  const fileInputRef = useRef(null);
  const { showToast } = useToast();

  const handleExport = async () => {
    setBusy(true);
    try {
      const data = await exportData();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `beauty-salon-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      showToast("Backup downloaded");
    } catch (err) {
      showToast("Could not export data", "error");
    } finally {
      setBusy(false);
    }
  };

  const handleRestoreClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!window.confirm("Restoring will replace all current data with the backup file. Continue?")) {
      e.target.value = "";
      return;
    }

    setBusy(true);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      await restoreData(parsed);
      showToast("Data restored successfully");
    } catch (err) {
      showToast("Could not restore backup", "error");
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  };

  return (
    <Layout>
      <h1 className="text-2xl font-serif font-semibold text-ink mb-8">Settings</h1>

      <Card className="max-w-lg">
        <h2 className="font-medium text-ink mb-2">Backup & Restore</h2>
        <p className="text-sm text-ink-faint mb-5">
          Export all your services, inventory and work entries as a JSON file, or restore from a
          previous backup.
        </p>

        <div className="flex gap-3">
          <Button onClick={handleExport} disabled={busy}>
            {busy ? "Working..." : "Export Backup"}
          </Button>
          <Button variant="secondary" onClick={handleRestoreClick} disabled={busy}>
            Restore from File
          </Button>
          <input
            type="file"
            accept="application/json"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
          />
        </div>
      </Card>
    </Layout>
  );
};

export default Settings;
