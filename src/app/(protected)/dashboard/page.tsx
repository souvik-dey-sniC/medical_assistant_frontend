"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  FileText,
  MessageSquare,
  Pill,
} from "lucide-react";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { PageLoader } from "@/components/ui/Spinner";
import { useAuth } from "@/hooks/useAuth";
import { listConversations, listDocuments } from "@/lib/api";
import { formatDate } from "@/lib/utils";

interface DashboardStats {
  conversations: number;
  pinned: number;
  archived: number;
  documents: number;
  prescriptions: number;
  lastActivity: string;
}

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const docs = await listDocuments();
        const conv = await listConversations();
        const pinned = conv.filter((c) => c.is_pinned).length;
        const last =
          conv[0]?.updated_at ||
          conv[0]?.created_at ||
          docs[0]?.created_at ||
          new Date().toISOString();

        setStats({
          conversations: conv.length,
          pinned,
          archived: 0, // archived count is shown on Archive page; backend supports /chat/archived
          documents: docs.length,
          prescriptions: 0, // TODO: GET /api/v1/prescriptions when listing endpoint is used
          lastActivity: last,
        });
      } catch {
        setStats({
          conversations: 0,
          pinned: 0,
          archived: 0,
          documents: 0,
          prescriptions: 0,
          lastActivity: new Date().toISOString(),
        });
      } finally {
        setLoading(false);
      }
    };
    if (!authLoading) void load();
  }, [authLoading]);

  if (authLoading || loading) return <PageLoader />;

  const cards = [
    {
      title: "Total Conversations",
      value: stats?.conversations ?? 0,
      icon: MessageSquare,
      href: "/chat",
      color: "text-primary",
    },
    {
      title: "Pinned Chats",
      value: stats?.pinned ?? 0,
      icon: MessageSquare,
      href: "/chat",
      color: "text-amber-400",
    },
    {
      title: "Documents Uploaded",
      value: stats?.documents ?? 0,
      icon: FileText,
      href: "/documents",
      color: "text-accent",
    },
    {
      title: "Prescriptions Generated",
      value: stats?.prescriptions ?? 0,
      icon: Pill,
      href: "/documents",
      color: "text-amber-400",
    },
    {
      title: "Last Activity",
      value: formatDate(stats?.lastActivity),
      icon: Activity,
      href: "/chat",
      color: "text-muted",
      isText: true,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="animate-fade-in">
        <h1 className="text-3xl font-bold text-foreground">
          Welcome, {user?.full_name?.split(" ")[0] || "Doctor"}
        </h1>
        <p className="mt-2 text-muted">Your clinical workspace overview</p>
      </div>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <Link key={card.title} href={card.href}>
            <Card className="h-full cursor-pointer hover:shadow-glow">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <card.icon className={`h-8 w-8 ${card.color}`} />
                </div>
                <CardTitle className="mt-4 text-sm font-medium text-muted">
                  {card.title}
                </CardTitle>
                <p
                  className={
                    card.isText
                      ? "mt-1 text-lg font-semibold text-foreground"
                      : "mt-1 text-3xl font-bold text-foreground"
                  }
                >
                  {card.value}
                </p>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardTitle>Quick actions</CardTitle>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link
              href="/chat"
              className="rounded-xl bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-hover"
            >
              Start new chat
            </Link>
            <Link
              href="/documents"
              className="rounded-xl border border-border px-4 py-2 text-sm hover:bg-surface-elevated"
            >
              Manage documents
            </Link>
          </div>
        </Card>
        <Card>
          <CardTitle>Account</CardTitle>
          <p className="mt-2 text-sm text-muted">
            Role: <span className="capitalize text-foreground">{user?.role}</span>
          </p>
          <p className="text-sm text-muted">
            Email: <span className="text-foreground">{user?.email}</span>
          </p>
        </Card>
      </div>
    </div>
  );
}
