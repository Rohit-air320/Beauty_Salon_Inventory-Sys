
import React, { useEffect, useRef, useState } from "react";
import Layout from "../components/Layout";
import Card from "../components/Card";
import Button from "../components/Button";
import Input from "../components/Input";
import { useToast } from "../components/Toast";
import { exportData, restoreData } from "../api/backup";
import { changePassword } from "../api/auth";
import { getProfile, updateProfile } from "../api/profile";
import { useAuth } from "../context/AuthContext";

const Settings = () => {
  const [busy, setBusy] = useState(false);
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [profileBusy, setProfileBusy] = useState(false);

  const [displayName, setDisplayName] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const fileInputRef = useRef(null);
  const { showToast } = useToast();
  const { updateDisplayName } = useAuth();

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const profile = await getProfile();
        setDisplayName(profile.displayName || "");
      } catch (err) {
        showToast("Could not load profile", "error");
      }
    };

    loadProfile();
  }, []);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();

    if (!displayName.trim()) {
      showToast("Display name cannot be empty", "error");
      return;
    }

    setProfileBusy(true);

    try {
      const profile = await updateProfile(displayName.trim());

      setDisplayName(profile.displayName);
      updateDisplayName(profile.displayName);

      showToast("Profile name updated successfully");
    } catch (err) {
      showToast(
        err.response?.data?.message || "Could not update profile name",
        "error"
      );
    } finally {
      setProfileBusy(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();

    if (newPassword.length < 8) {
      showToast("New password must contain at least 8 characters", "error");
      return;
    }

    if (newPassword !== confirmPassword) {
      showToast("New passwords do not match", "error");
      return;
    }

    if (currentPassword === newPassword) {
      showToast("New password must be different", "error");
      return;
    }

    setPasswordBusy(true);

    try {
      await changePassword(currentPassword, newPassword);

      showToast("Password changed successfully");

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      showToast(
        err.response?.data?.message || "Could not change password",
        "error"
      );
    } finally {
      setPasswordBusy(false);
    }
  };

  const handleExport = async () => {
    setBusy(true);

    try {
      const data = await exportData();
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: "application/json",
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `beauty-salon-backup-${new Date()
        .toISOString()
        .slice(0, 10)}.json`;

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

    if (
      !window.confirm(
        "Restoring will replace all current data with the backup file. Continue?"
      )
    ) {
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
      <div className="mb-8">
        <h1 className="text-2xl font-serif font-semibold text-ink">
          Settings
        </h1>
        <p className="text-sm text-ink-faint mt-1">
          Manage your account and application preferences.
        </p>
      </div>

      {/* Profile Settings */}
      <Card className="max-w-2xl mb-6">
        <div className="mb-5">
          <h2 className="font-semibold text-ink text-lg">
            Profile Settings
          </h2>
          <p className="text-sm text-ink-faint mt-1">
            Update the name displayed in your application.
          </p>
        </div>

        <form onSubmit={handleUpdateProfile} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-ink mb-2">
              Display Name
            </label>
            <Input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Enter your display name"
              required
            />
          </div>

          <div className="pt-2">
            <Button type="submit" disabled={profileBusy}>
              {profileBusy ? "Saving..." : "Save Profile"}
            </Button>
          </div>
        </form>
      </Card>

      {/* Change Password */}
      <Card className="max-w-2xl mb-6">
        <div className="mb-5">
          <h2 className="font-semibold text-ink text-lg">
            Change Password
          </h2>
          <p className="text-sm text-ink-faint mt-1">
            Update your account password to keep your account secure.
          </p>
        </div>

        <form onSubmit={handleChangePassword} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-ink mb-2">
              Current Password
            </label>
            <Input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Enter current password"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-ink mb-2">
              New Password
            </label>
            <Input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Enter new password"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-ink mb-2">
              Confirm New Password
            </label>
            <Input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
              required
            />
          </div>

          <div className="pt-2">
            <Button type="submit" disabled={passwordBusy}>
              {passwordBusy ? "Updating..." : "Update Password"}
            </Button>
          </div>
        </form>
      </Card>

      {/* Backup & Restore */}
      <Card className="max-w-2xl">
        <h2 className="font-semibold text-ink text-lg mb-2">
          Backup & Restore
        </h2>

        <p className="text-sm text-ink-faint mb-5">
          Export all your services, inventory and work entries as a JSON file,
          or restore from a previous backup.
        </p>

        <div className="flex flex-wrap gap-3">
          <Button onClick={handleExport} disabled={busy}>
            {busy ? "Working..." : "Export Backup"}
          </Button>

          <Button
            variant="secondary"
            onClick={handleRestoreClick}
            disabled={busy}
          >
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
