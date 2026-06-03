"use client";

import { FormEvent, useEffect, useState } from "react";
import { toast } from "sonner";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { PageLoader } from "@/components/ui/Spinner";
import { useAuth } from "@/hooks/useAuth";
import { formatDate } from "@/lib/utils";
import { setStoredUser } from "@/lib/auth/token";

export default function ProfilePage() {
  const { user, loading, setUser, refreshUser } = useAuth();
  const [fullName, setFullName] = useState("");
  const [savingName, setSavingName] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  useEffect(() => {
    if (user?.full_name) setFullName(user.full_name);
  }, [user?.full_name]);

  if (loading || !user) return <PageLoader />;

  const handleNameUpdate = async (e: FormEvent) => {
    e.preventDefault();
    setSavingName(true);
    // TODO: PATCH /api/v1/users/me { full_name } when backend supports profile updates
    const updated = { ...user, full_name: fullName.trim() };
    setStoredUser(updated);
    setUser(updated);
    toast.success("Name updated locally", {
      description: "Will sync when PATCH /users/me is implemented.",
    });
    setSavingName(false);
  };

  const handlePasswordUpdate = async (e: FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    setSavingPassword(true);
    // TODO: POST /api/v1/auth/change-password
    toast.info("Password change pending", {
      description: "Connect backend change-password endpoint.",
    });
    setNewPassword("");
    setConfirmPassword("");
    setSavingPassword(false);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8" id="settings">
      <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
        <Avatar name={user.full_name} size="lg" />
        <div className="text-center sm:text-left">
          <h1 className="text-2xl font-bold text-foreground">{user.full_name}</h1>
          <p className="text-muted">{user.email}</p>
          <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
            <Badge variant="success">{user.is_active ? "Active" : "Inactive"}</Badge>
            <Badge>{user.role}</Badge>
          </div>
          <p className="mt-2 text-sm text-muted">
            Joined {formatDate(user.created_at)}
          </p>
        </div>
      </div>

      <div className="mt-10 space-y-6">
        <Card>
          <CardTitle>Update name</CardTitle>
          <form onSubmit={handleNameUpdate} className="mt-4 space-y-4">
            <Input
              label="Full Name"
              value={fullName || user.full_name}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
            <Button type="submit" loading={savingName}>
              Save changes
            </Button>
          </form>
        </Card>

        <Card id="password">
          <CardTitle>Update password</CardTitle>
          <form onSubmit={handlePasswordUpdate} className="mt-4 space-y-4">
            <PasswordInput
              label="New Password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              minLength={8}
            />
            <PasswordInput
              label="Confirm Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
            <Button type="submit" loading={savingPassword}>
              Update password
            </Button>
          </form>
        </Card>

        <Button variant="ghost" onClick={() => void refreshUser()}>
          Refresh profile from server
        </Button>
      </div>
    </div>
  );
}
