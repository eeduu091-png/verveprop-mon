"use client";

import { useState } from "react";
import {
  Users,
  Server,
  ShieldCheck,
  ScrollText,
  CreditCard,
  Activity,
  Cpu,
  HardDrive,
  Clock,
  Plus,
  MoreHorizontal,
  Ban,
  KeyRound,
  Eye,
} from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StatusDot } from "../StatusDot";
import {
  ADMIN_USERS,
  AUDIT_LOGS,
  MT5_WORKERS,
  PROP_RULE_TEMPLATES,
} from "@/lib/mock-data";

type AdminTab = "users" | "workers" | "templates" | "billing" | "audit";

export function AdminView() {
  const [tab, setTab] = useState<AdminTab>("users");

  return (
    <div className="flex h-full flex-col gap-3 overflow-hidden p-4">
      {/* Header */}
      <div>
        <h2 className="font-mono text-lg font-bold text-foreground">
          Admin & Operations Portal
        </h2>
        <p className="font-mono text-[11px] text-muted-foreground">
          System administration · MT5 bridge monitoring · Billing · Audit logs
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 border-b border-border">
        <TabButton active={tab === "users"} onClick={() => setTab("users")} icon={<Users size={12} />}>
          Users
        </TabButton>
        <TabButton active={tab === "workers"} onClick={() => setTab("workers")} icon={<Server size={12} />}>
          MT5 Bridge
        </TabButton>
        <TabButton active={tab === "templates"} onClick={() => setTab("templates")} icon={<ShieldCheck size={12} />}>
          Rule Templates
        </TabButton>
        <TabButton active={tab === "billing"} onClick={() => setTab("billing")} icon={<CreditCard size={12} />}>
          Billing
        </TabButton>
        <TabButton active={tab === "audit"} onClick={() => setTab("audit")} icon={<ScrollText size={12} />}>
          Audit Logs
        </TabButton>
      </div>

      <div className="flex-1 overflow-y-auto scroll-technical">
        {tab === "users" && <UsersPanel />}
        {tab === "workers" && <WorkersPanel />}
        {tab === "templates" && <TemplatesPanel />}
        {tab === "billing" && <BillingPanel />}
        {tab === "audit" && <AuditPanel />}
      </div>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  icon,
  children,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1.5 border-b-2 px-3 py-2 font-mono text-[11px] font-medium uppercase tracking-wider transition-colors ${
        active
          ? "border-primary text-primary"
          : "border-transparent text-muted-foreground hover:text-foreground"
      }`}
    >
      {icon}
      {children}
    </button>
  );
}

// =============================================================
// USERS PANEL
// =============================================================
function UsersPanel() {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-4 gap-2">
        <StatTile label="Total Users" value="1,284" icon={<Users size={12} />} color="#00e5ff" />
        <StatTile label="Active (24h)" value="612" icon={<Activity size={12} />} color="#00ff88" />
        <StatTile label="Paying" value="348" icon={<CreditCard size={12} />} color="#a78bfa" />
        <StatTile label="Suspended" value="14" icon={<Ban size={12} />} color="#ff3b30" />
      </div>

      <div className="rounded-lg border border-border bg-card">
        <table className="w-full font-mono text-[11px]">
          <thead>
            <tr className="border-b border-border text-left text-[10px] uppercase tracking-wider text-muted-foreground">
              <th className="px-3 py-2 font-medium">User</th>
              <th className="px-3 py-2 font-medium">Plan</th>
              <th className="px-3 py-2 font-medium">Status</th>
              <th className="px-3 py-2 font-medium text-right">Accounts</th>
              <th className="px-3 py-2 font-medium">Last Login</th>
              <th className="px-3 py-2 font-medium">IP</th>
              <th className="px-3 py-2 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {ADMIN_USERS.map((u) => (
              <tr key={u.id} className="border-b border-border/50 row-hover">
                <td className="px-3 py-2">
                  <div className="font-bold text-foreground">{u.name}</div>
                  <div className="text-[10px] text-muted-foreground">{u.email}</div>
                </td>
                <td className="px-3 py-2">
                  <span
                    className={`rounded border px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                      u.plan === "ENTERPRISE"
                        ? "border-primary/30 bg-primary/10 text-primary"
                        : u.plan === "PRO"
                        ? "border-success/30 bg-success/10 text-success"
                        : "border-border bg-muted text-muted-foreground"
                    }`}
                  >
                    {u.plan}
                  </span>
                </td>
                <td className="px-3 py-2">
                  <StatusDot
                    status={
                      u.status === "ACTIVE"
                        ? "connected"
                        : u.status === "TRIALING"
                        ? "syncing"
                        : "error"
                    }
                    label={u.status}
                  />
                </td>
                <td className="px-3 py-2 text-right text-foreground">{u.accountsLinked}</td>
                <td className="px-3 py-2 text-muted-foreground">
                  {new Date(u.lastLogin).toLocaleDateString("en-GB")}{" "}
                  {new Date(u.lastLogin).toLocaleTimeString("en-GB", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </td>
                <td className="px-3 py-2 text-muted-foreground">{u.ip}</td>
                <td className="px-3 py-2">
                  <div className="flex items-center gap-1">
                    <Button size="icon" variant="ghost" className="h-6 w-6 text-muted-foreground hover:text-primary">
                      <Eye size={11} />
                    </Button>
                    <Button size="icon" variant="ghost" className="h-6 w-6 text-muted-foreground hover:text-warning">
                      <KeyRound size={11} />
                    </Button>
                    <Button size="icon" variant="ghost" className="h-6 w-6 text-muted-foreground hover:text-destructive">
                      <Ban size={11} />
                    </Button>
                    <Button size="icon" variant="ghost" className="h-6 w-6 text-muted-foreground">
                      <MoreHorizontal size={11} />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// =============================================================
// MT5 BRIDGE WORKERS
// =============================================================
function WorkersPanel() {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-4 gap-2">
        <StatTile label="Total Workers" value={MT5_WORKERS.length.toString()} icon={<Server size={12} />} color="#00e5ff" />
        <StatTile label="Healthy" value={MT5_WORKERS.filter(w => w.status === "HEALTHY").length.toString()} icon={<Activity size={12} />} color="#00ff88" />
        <StatTile label="Active Connections" value={MT5_WORKERS.reduce((s, w) => s + w.connections, 0).toString()} icon={<Users size={12} />} color="#a78bfa" />
        <StatTile label="Avg CPU" value={`${Math.round(MT5_WORKERS.reduce((s, w) => s + w.cpuPct, 0) / MT5_WORKERS.length)}%`} icon={<Cpu size={12} />} color="#ffc107" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {MT5_WORKERS.map((w, idx) => (
          <motion.div
            key={w.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.04 }}
            className="rounded-lg border border-border bg-card p-3 glow-border"
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="font-mono text-xs font-bold text-foreground">{w.id}</div>
                <div className="font-mono text-[10px] text-muted-foreground">{w.region}</div>
              </div>
              <StatusDot
                status={
                  w.status === "HEALTHY"
                    ? "connected"
                    : w.status === "DEGRADED"
                    ? "delayed"
                    : "disconnected"
                }
                label={w.status}
              />
            </div>

            <div className="mt-3 space-y-2">
              <UsageBar label="Connections" current={w.connections} max={w.maxConnections} color="#00e5ff" icon={<Users size={10} />} />
              <UsageBar label="CPU" current={w.cpuPct} max={100} color={w.cpuPct > 75 ? "#ff3b30" : w.cpuPct > 50 ? "#ffc107" : "#00ff88"} icon={<Cpu size={10} />} />
              <UsageBar label="Memory" current={w.memPct} max={100} color={w.memPct > 75 ? "#ff3b30" : w.memPct > 50 ? "#ffc107" : "#00ff88"} icon={<HardDrive size={10} />} />
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-border pt-2 font-mono text-[10px] text-muted-foreground">
              <span className="flex items-center gap-1">
                <Clock size={10} />
                Uptime: {Math.floor(w.uptimeHrs / 24)}d {Math.floor(w.uptimeHrs % 24)}h
              </span>
              <Button size="sm" variant="ghost" className="h-6 font-mono text-[10px] text-muted-foreground hover:text-primary">
                Drain
              </Button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function UsageBar({
  label,
  current,
  max,
  color,
  icon,
}: {
  label: string;
  current: number;
  max: number;
  color: string;
  icon: React.ReactNode;
}) {
  const pct = (current / max) * 100;
  return (
    <div>
      <div className="mb-0.5 flex items-center justify-between font-mono text-[10px]">
        <span className="flex items-center gap-1 text-muted-foreground">
          {icon}
          {label}
        </span>
        <span className="font-bold" style={{ color }}>
          {current}
          {label === "CPU" || label === "Memory" ? "%" : ` / ${max}`}
        </span>
      </div>
      <div className="h-1 w-full overflow-hidden rounded-full bg-border">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{
            width: `${pct}%`,
            backgroundColor: color,
            boxShadow: `0 0 4px ${color}88`,
          }}
        />
      </div>
    </div>
  );
}

// =============================================================
// RULE TEMPLATES PANEL
// =============================================================
function TemplatesPanel() {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="font-mono text-[11px] text-muted-foreground">
          Global prop firm rule templates · {PROP_RULE_TEMPLATES.length} active
        </div>
        <Button variant="outline" className="border-primary/40 text-primary font-mono text-[11px]">
          <Plus size={12} />
          New Template
        </Button>
      </div>
      <div className="rounded-lg border border-border bg-card">
        <table className="w-full font-mono text-[11px]">
          <thead>
            <tr className="border-b border-border text-left text-[10px] uppercase tracking-wider text-muted-foreground">
              <th className="px-3 py-2 font-medium">Firm</th>
              <th className="px-3 py-2 font-medium">Template Name</th>
              <th className="px-3 py-2 font-medium">Daily Loss</th>
              <th className="px-3 py-2 font-medium">Max Loss</th>
              <th className="px-3 py-2 font-medium">Target</th>
              <th className="px-3 py-2 font-medium">Min Days</th>
              <th className="px-3 py-2 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {PROP_RULE_TEMPLATES.map((t) => (
              <tr key={t.id} className="border-b border-border/50 row-hover">
                <td className="px-3 py-2">
                  <span className="rounded border border-border bg-muted px-1.5 py-0.5 text-[9px] font-bold uppercase text-foreground">
                    {t.firm.replace(/_/g, " ")}
                  </span>
                </td>
                <td className="px-3 py-2 text-foreground">{t.name}</td>
                <td className="px-3 py-2 text-destructive">
                  {t.drawdownRules[0]?.limit}
                  {t.drawdownRules[0]?.unit}
                </td>
                <td className="px-3 py-2 text-destructive">
                  {t.drawdownRules[1]?.limit}
                  {t.drawdownRules[1]?.unit}
                </td>
                <td className="px-3 py-2 text-primary">
                  {t.targetRules.profitTargetPct}%
                </td>
                <td className="px-3 py-2 text-foreground">
                  {t.targetRules.minTradingDays}
                </td>
                <td className="px-3 py-2">
                  <div className="flex items-center gap-1">
                    <Button size="sm" variant="ghost" className="h-6 font-mono text-[10px] text-muted-foreground hover:text-primary">
                      Edit
                    </Button>
                    <Button size="sm" variant="ghost" className="h-6 font-mono text-[10px] text-muted-foreground hover:text-destructive">
                      Delete
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// =============================================================
// BILLING PANEL
// =============================================================
function BillingPanel() {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-4 gap-2">
        <StatTile label="MRR" value="$12,840" icon={<CreditCard size={12} />} color="#00ff88" />
        <StatTile label="Active Subscriptions" value="348" icon={<Users size={12} />} color="#00e5ff" />
        <StatTile label="Trialing" value="42" icon={<Clock size={12} />} color="#ffc107" />
        <StatTile label="Churn (30d)" value="3.2%" icon={<Ban size={12} />} color="#ff3b30" />
      </div>

      <div className="grid grid-cols-3 gap-3">
        <PlanCard
          name="FREE"
          price="$0"
          users="936"
          features={["1 MT5 account", "Basic journal", "Standard templates"]}
        />
        <PlanCard
          name="PRO"
          price="$29/mo"
          users="284"
          features={["10 MT5 accounts", "AI Coach", "Trading DNA", "Custom rules"]}
          highlighted
        />
        <PlanCard
          name="ENTERPRISE"
          price="$299/mo"
          users="64"
          features={["Unlimited accounts", "Priority workers", "SSO + audit", "Dedicated support"]}
        />
      </div>

      <div className="rounded-lg border border-border bg-card p-3">
        <div className="mb-2 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
          Recent Stripe Webhooks
        </div>
        <div className="space-y-1">
          {AUDIT_LOGS.filter((l) => l.action === "BILLING_WEBHOOK").map((l) => (
            <div key={l.id} className="flex items-center justify-between rounded border border-border bg-background/40 px-2 py-1.5 font-mono text-[10px]">
              <span className="text-foreground">{l.details}</span>
              <span className="text-muted-foreground">
                {new Date(l.timestamp).toLocaleString("en-GB")}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function PlanCard({
  name,
  price,
  users,
  features,
  highlighted,
}: {
  name: string;
  price: string;
  users: string;
  features: string[];
  highlighted?: boolean;
}) {
  return (
    <div
      className={`rounded-lg border p-3 ${
        highlighted
          ? "border-primary/40 bg-primary/5"
          : "border-border bg-card"
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="font-mono text-sm font-bold text-foreground">{name}</span>
        <span className="font-mono text-[10px] text-muted-foreground">{users} users</span>
      </div>
      <div className="mt-1 font-mono text-2xl font-bold text-primary">{price}</div>
      <ul className="mt-2 space-y-1">
        {features.map((f, i) => (
          <li key={i} className="font-mono text-[10px] text-foreground/80">
            · {f}
          </li>
        ))}
      </ul>
    </div>
  );
}

// =============================================================
// AUDIT LOGS PANEL
// =============================================================
function AuditPanel() {
  return (
    <div className="space-y-3">
      <div className="rounded-lg border border-warning/30 bg-warning/5 p-2.5">
        <div className="flex items-start gap-2">
          <ScrollText size={14} color="#ffc107" className="mt-0.5 shrink-0" />
          <div className="font-mono text-[10px] text-warning/90">
            Audit logs are immutable and append-only. All administrative actions are
            recorded with actor, target, IP, and timestamp. Logs are retained for 7 years
            per compliance requirements.
          </div>
        </div>
      </div>

      <div className="rounded-lg border border-border bg-card">
        <table className="w-full font-mono text-[11px]">
          <thead>
            <tr className="border-b border-border text-left text-[10px] uppercase tracking-wider text-muted-foreground">
              <th className="px-3 py-2 font-medium">Timestamp</th>
              <th className="px-3 py-2 font-medium">Actor</th>
              <th className="px-3 py-2 font-medium">Action</th>
              <th className="px-3 py-2 font-medium">Target</th>
              <th className="px-3 py-2 font-medium">IP</th>
              <th className="px-3 py-2 font-medium">Details</th>
            </tr>
          </thead>
          <tbody>
            {AUDIT_LOGS.map((log) => (
              <tr key={log.id} className="border-b border-border/50 row-hover">
                <td className="px-3 py-2 text-muted-foreground">
                  {new Date(log.timestamp).toLocaleString("en-GB")}
                </td>
                <td className="px-3 py-2">
                  <span className={log.actor === "system" ? "text-muted-foreground" : "text-foreground"}>
                    {log.actor}
                  </span>
                </td>
                <td className="px-3 py-2">
                  <span
                    className={`rounded border px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                      log.action.includes("SUSPEND") || log.action.includes("DELETE")
                        ? "border-destructive/30 bg-destructive/10 text-destructive"
                        : log.action.includes("UPDATE") || log.action.includes("RESET")
                        ? "border-warning/30 bg-warning/10 text-warning"
                        : "border-primary/30 bg-primary/10 text-primary"
                    }`}
                  >
                    {log.action.replace(/_/g, " ")}
                  </span>
                </td>
                <td className="px-3 py-2 text-foreground">{log.target}</td>
                <td className="px-3 py-2 text-muted-foreground">{log.ip}</td>
                <td className="px-3 py-2 text-foreground/80">{log.details}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StatTile({
  label,
  value,
  icon,
  color,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  color: string;
}) {
  return (
    <div className="rounded-lg border border-border bg-card p-3">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
          {label}
        </span>
        <span style={{ color }}>{icon}</span>
      </div>
      <div className="mt-1 font-mono text-lg font-bold" style={{ color }}>
        {value}
      </div>
    </div>
  );
}
