import Link from "next/link";
import {
  ArrowRight,
  Brain,
  FileSearch,
  Shield,
  Stethoscope,
  Pill,
  Activity,
  HeartPulse,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export default function HomePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <section className="animate-fade-in text-center">
        <span className="inline-flex rounded-full border border-primary/30 bg-primary/10 px-4 py-1 text-xs font-medium text-primary">
          Enterprise-grade security • JWT • MongoDB audit trail
        </span>
        <h1 className="mt-6 text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
          🤖 AI Medical Assistant Pro
          <span className="mt-2 block text-xl font-semibold text-muted sm:text-2xl">
            Clinical Intelligence Platform powered by AI
          </span>
        </h1>
        <p className="mx-auto mt-6 max-w-3xl text-base text-muted sm:text-lg">
          Analyze symptoms, review documents, generate clinical insights, and maintain
          patient consultation history — in a premium ChatGPT-style workspace built
          for healthcare teams.
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Link href="/register">
            <Button size="lg">
              Start free
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="/login">
            <Button variant="outline" size="lg">
              Sign in
            </Button>
          </Link>
        </div>
      </section>

      <section className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[
          {
            icon: Stethoscope,
            title: "🩺 Symptom Analysis",
            desc: "Structured triage with severity scoring and emergency detection.",
            href: "/chat",
          },
          {
            icon: FileSearch,
            title: "📄 Medical Document Review",
            desc: "OCR + RAG over PDFs and images to cite patient context.",
            href: "/documents",
          },
          {
            icon: Pill,
            title: "💊 Prescription Assistance",
            desc: "Draft medication guidance and follow-up questions (clinician-led).",
            href: "/dashboard",
          },
          {
            icon: Brain,
            title: "🧠 Clinical Decision Support",
            desc: "Differentials, red flags, and next-step recommendations.",
            href: "/chat",
          },
          {
            icon: Activity,
            title: "📊 Health Risk Assessment",
            desc: "Summaries, trends, and risk factors from consultation history.",
            href: "/dashboard",
          },
          {
            icon: HeartPulse,
            title: "Secure AI Workspace",
            desc: "Authentication, protected routes, and stored conversation history.",
            href: "/dashboard",
          },
        ].map(({ icon: Icon, title, desc, href }) => (
          <Link key={title} href={href} className="group">
            <Card className="h-full cursor-pointer p-6 hover:border-primary/50 hover:shadow-glow">
              <Icon className="h-8 w-8 text-primary" />
              <h3 className="mt-4 font-semibold text-foreground">{title}</h3>
              <p className="mt-2 text-sm text-muted">{desc}</p>
              <p className="mt-4 text-sm font-medium text-primary opacity-0 transition group-hover:opacity-100">
                Open →
              </p>
            </Card>
          </Link>
        ))}
      </section>

      <section className="mt-12 grid gap-6 sm:grid-cols-3">
        {[
          {
            icon: Shield,
            title: "Compliance-minded",
            desc: "Designed for clinical workflows with clear guardrails and auditability.",
          },
          {
            icon: Brain,
            title: "Agentic UX",
            desc: "ChatGPT-style conversations, pinned chats, archive, and share links.",
          },
          {
            icon: FileSearch,
            title: "Knowledge-aware",
            desc: "Contextual answers grounded in uploaded medical documents.",
          },
        ].map(({ icon: Icon, title, desc }) => (
          <div key={title} className="glass-panel p-6 transition hover:border-primary/40">
            <Icon className="h-8 w-8 text-primary" />
            <h3 className="mt-4 font-semibold text-foreground">{title}</h3>
            <p className="mt-2 text-sm text-muted">{desc}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
