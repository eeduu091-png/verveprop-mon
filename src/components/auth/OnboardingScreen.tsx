"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Zap,
  Link as LinkIcon,
  Server,
  User,
  Lock,
  Shield,
  ArrowRight,
  Loader2,
  CheckCircle2,
  ChevronRight,
} from "lucide-react";
import { useAppStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const PROP_FIRMS = [
  { value: "FTMO", label: "FTMO", broker: "FTMO" },
  { value: "5ERS", label: "The 5ers", broker: "The 5ers" },
  { value: "FUNDING_PIPS", label: "Funding Pips", broker: "Funding Pips" },
  { value: "MYFOREX_FUNDS", label: "MyForexFunds", broker: "MyForexFunds" },
  { value: "CUSTOM", label: "Personal Account", broker: "Personal" },
];

const PHASES = [
  { value: "PHASE_1", label: "Phase 1 (Challenge)" },
  { value: "PHASE_2", label: "Phase 2 (Verification)" },
  { value: "FUNDED", label: "Funded" },
];

export function OnboardingScreen() {
  const setView = useAppStore((s) => s.setView);
  const showToast = useAppStore((s) => s.showToast);

  const [step, setStep] = useState<"intro" | "link" | "done">("intro");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    login: "",
    password: "",
    server: "",
    broker: "FTMO",
    propFirm: "FTMO",
    phase: "PHASE_1",
    startingBalance: "100000",
    leverage: "100",
    currency: "USD",
    ruleSetId: "tpl-ftmo-100k",
  });

  function update(k: keyof typeof form, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
    // Auto-pick ruleSetId based on firm
    if (k === "propFirm") {
      const mapping: Record<string, string> = {
        FTMO: "tpl-ftmo-100k",
        "5ERS": "tpl-5ers-50k",
        FUNDING_PIPS: "tpl-fundingpips-25k",
      };
      if (mapping[v]) setForm((f) => ({ ...f, ruleSetId: mapping[v] }));
    }
    // Auto-fill broker when firm changes
    if (k === "propFirm") {
      const firm = PROP_FIRMS.find((p) => p.value === v);
      if (firm) setForm((f) => ({ ...f, broker: firm.broker }));
    }
  }

  async function handleLink(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          login: form.login,
          password: form.password,
          server: form.server,
          broker: form.broker,
          propFirm: form.propFirm,
          phase: form.phase,
          startingBalance: parseFloat(form.startingBalance),
          leverage: parseInt(form.leverage),
          currency: form.currency,
          ruleSetId: form.ruleSetId,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to link account");
        setLoading(false);
        return;
      }
      setStep("done");
      showToast("success", "MT5 account linked! Sync in progress...");
    } catch (err) {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-y-auto bg-background p-4">
      <div className="pointer-events-none fixed inset-0 grid-overlay" />

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 w-full max-w-2xl"
      >
        <div className="rounded-xl border border-border bg-card p-6 glass-strong">
          {/* Header */}
          <div className="mb-5 flex items-center gap-2.5">
            <div className="relative flex h-9 w-9 items-center justify-center rounded-md border border-primary/40 bg-primary/5">
              <Zap size={18} color="#00e5ff" strokeWidth={2.5} />
            </div>
            <div>
              <h1 className="font-mono text-base font-bold text-foreground">
                Welcome to Verve Trades
              </h1>
              <p className="font-mono text-[10px] text-muted-foreground">
                Let's set up your trading command center
              </p>
            </div>
          </div>

          {/* Stepper */}
          <div className="mb-5 flex items-center gap-2">
            <StepDot active={step === "intro"} done={step !== "intro"} label="1. Welcome" />
            <div className="h-px flex-1 bg-border" />
            <StepDot active={step === "link"} done={step === "done"} label="2. Link MT5" />
            <div className="h-px flex-1 bg-border" />
            <StepDot active={step === "done"} done={false} label="3. Done" />
          </div>

          {/* Step 1: Intro */}
          {step === "intro" && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="py-4"
            >
              <h2 className="font-mono text-sm font-bold text-foreground">
                You're 60 seconds away from your command center
              </h2>
              <p className="mt-2 font-mono text-[11px] leading-relaxed text-muted-foreground">
                To start monitoring your prop firm challenge in real-time, you'll
                connect your first MetaTrader 5 account. Verve Trades uses an
                external persistent worker (per SRS §2.1) to maintain the MT5
                connection and stream live data to this dashboard.
              </p>

              <div className="mt-4 space-y-2">
                <Bullet
                  icon={<Shield size={12} color="#00ff88" />}
                  text="Your MT5 password is AES-256-GCM encrypted at rest"
                />
                <Bullet
                  icon={<Lock size={12} color="#00ff88" />}
                  text="Credentials are never exposed to the client bundle"
                />
                <Bullet
                  icon={<Server size={12} color="#00ff88" />}
                  text="Disconnect anytime — credentials are purged from our workers"
                />
              </div>

              <div className="mt-5 flex items-center gap-2">
                <Button
                  onClick={() => setStep("link")}
                  className="bg-primary text-primary-foreground hover:bg-primary/80 font-mono text-xs font-bold uppercase tracking-wider"
                >
                  Link my first MT5 account
                  <ArrowRight size={13} />
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => setView("command")}
                  className="font-mono text-xs text-muted-foreground"
                >
                  Skip for now
                </Button>
              </div>
            </motion.div>
          )}

          {/* Step 2: Link MT5 */}
          {step === "link" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <form onSubmit={handleLink} className="space-y-4">
                <div className="rounded-md border border-warning/30 bg-warning/5 p-2.5">
                  <div className="flex items-start gap-2">
                    <Shield size={14} color="#ffc107" className="mt-0.5 shrink-0" />
                    <div className="font-mono text-[10px] leading-relaxed text-warning/90">
                      Your MT5 password is encrypted with AES-256-GCM before
                      storage. It is never logged, never returned in API responses,
                      and never transmitted to the client bundle.
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                      MT5 Login
                    </Label>
                    <div className="relative">
                      <User size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        required
                        value={form.login}
                        onChange={(e) => update("login", e.target.value)}
                        placeholder="51248873"
                        className="bg-background pl-8 font-mono text-sm"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                      Password
                    </Label>
                    <div className="relative">
                      <Lock size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        type="password"
                        required
                        value={form.password}
                        onChange={(e) => update("password", e.target.value)}
                        placeholder="••••••••"
                        className="bg-background pl-8 font-mono text-sm"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                      Server Name
                    </Label>
                    <div className="relative">
                      <Server size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        required
                        value={form.server}
                        onChange={(e) => update("server", e.target.value)}
                        placeholder="FTMO-Server2"
                        className="bg-background pl-8 font-mono text-sm"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                      Broker Name
                    </Label>
                    <Input
                      value={form.broker}
                      onChange={(e) => update("broker", e.target.value)}
                      placeholder="FTMO"
                      className="bg-background font-mono text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                      Prop Firm
                    </Label>
                    <Select value={form.propFirm} onValueChange={(v) => update("propFirm", v)}>
                      <SelectTrigger className="bg-background border-border font-mono text-sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-popover border-border font-mono text-sm">
                        {PROP_FIRMS.map((p) => (
                          <SelectItem key={p.value} value={p.value}>
                            {p.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                      Challenge Phase
                    </Label>
                    <Select value={form.phase} onValueChange={(v) => update("phase", v)}>
                      <SelectTrigger className="bg-background border-border font-mono text-sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-popover border-border font-mono text-sm">
                        {PHASES.map((p) => (
                          <SelectItem key={p.value} value={p.value}>
                            {p.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                      Starting Balance
                    </Label>
                    <Input
                      type="number"
                      value={form.startingBalance}
                      onChange={(e) => update("startingBalance", e.target.value)}
                      placeholder="100000"
                      className="bg-background font-mono text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                      Leverage
                    </Label>
                    <Select value={form.leverage} onValueChange={(v) => update("leverage", v)}>
                      <SelectTrigger className="bg-background border-border font-mono text-sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-popover border-border font-mono text-sm">
                        <SelectItem value="30">1:30</SelectItem>
                        <SelectItem value="50">1:50</SelectItem>
                        <SelectItem value="100">1:100</SelectItem>
                        <SelectItem value="200">1:200</SelectItem>
                        <SelectItem value="500">1:500</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {error && (
                  <div className="rounded-md border border-destructive/30 bg-destructive/5 p-2.5 font-mono text-[11px] text-destructive">
                    {error}
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <Button
                    type="submit"
                    disabled={loading}
                    className="bg-primary text-primary-foreground hover:bg-primary/80 font-mono text-xs font-bold uppercase tracking-wider"
                  >
                    {loading ? (
                      <>
                        <Loader2 size={13} className="animate-spin" />
                        Encrypting & connecting...
                      </>
                    ) : (
                      <>
                        <LinkIcon size={13} />
                        Connect & Sync
                      </>
                    )}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setStep("intro")}
                    className="font-mono text-xs text-muted-foreground"
                  >
                    Back
                  </Button>
                </div>
              </form>
            </motion.div>
          )}

          {/* Step 3: Done */}
          {step === "done" && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="py-6 text-center"
            >
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-success/40 bg-success/10">
                <CheckCircle2 size={28} color="#00ff88" />
              </div>
              <h2 className="mt-4 font-mono text-base font-bold text-success">
                Account Linked Successfully
              </h2>
              <p className="mt-1 font-mono text-[11px] text-muted-foreground">
                The external MT5 worker is syncing your historical data. Your
                dashboard will populate within seconds.
              </p>
              <div className="mt-4 rounded-md border border-border bg-background/40 p-3 text-left">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] text-muted-foreground">Account</span>
                  <span className="font-mono text-xs font-bold text-foreground">
                    {form.login} @ {form.server}
                  </span>
                </div>
                <div className="mt-1 flex items-center justify-between">
                  <span className="font-mono text-[10px] text-muted-foreground">Status</span>
                  <span className="flex items-center gap-1 font-mono text-[10px] text-warning">
                    <Loader2 size={9} className="animate-spin" />
                    SYNCING
                  </span>
                </div>
              </div>
              <Button
                onClick={() => setView("command")}
                className="mt-5 w-full bg-primary text-primary-foreground hover:bg-primary/80 font-mono text-xs font-bold uppercase tracking-wider"
              >
                Enter Command Center
                <ChevronRight size={13} />
              </Button>
            </motion.div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

function StepDot({
  active,
  done,
  label,
}: {
  active: boolean;
  done: boolean;
  label: string;
}) {
  return (
    <div className="flex items-center gap-1.5">
      <div
        className={`flex h-5 w-5 items-center justify-center rounded-full border ${
          done
            ? "border-success bg-success/20"
            : active
            ? "border-primary bg-primary/20"
            : "border-border bg-muted"
        }`}
      >
        {done ? (
          <CheckCircle2 size={11} color="#00ff88" />
        ) : active ? (
          <span className="h-1.5 w-1.5 rounded-full bg-primary pulse-dot" />
        ) : null}
      </div>
      <span
        className={`font-mono text-[9px] uppercase tracking-wider ${
          active || done ? "text-foreground" : "text-muted-foreground"
        }`}
      >
        {label}
      </span>
    </div>
  );
}

function Bullet({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="flex items-start gap-2">
      <span className="mt-0.5">{icon}</span>
      <span className="font-mono text-[11px] text-foreground/85">{text}</span>
    </div>
  );
}
