"use client";

import { useState } from "react";
import {
  Plus,
  RefreshCw,
  Power,
  Trash2,
  Settings2,
  Link as LinkIcon,
  Shield,
  Activity,
  Server,
  Zap,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { StatusDot } from "../StatusDot";
import { Sparkline } from "../Sparkline";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import type { MT5Account } from "@/lib/types";

interface AccountsViewProps {
  accounts: MT5Account[];
}

export function AccountsView({ accounts }: AccountsViewProps) {
  const [showLinkDialog, setShowLinkDialog] = useState(false);

  return (
    <div className="flex h-full flex-col gap-3 overflow-y-auto p-4 scroll-technical">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-mono text-lg font-bold text-foreground">
            MT5 Accounts
          </h2>
          <p className="font-mono text-[11px] text-muted-foreground">
            Multi-account synchronization · {accounts.length} accounts ·{" "}
            {accounts.filter((a) => a.status === "CONNECTED").length} live
          </p>
        </div>
        <Button
          onClick={() => setShowLinkDialog(true)}
          className="border-primary/40 bg-primary/10 text-primary hover:bg-primary/20"
          variant="outline"
        >
          <Plus size={14} />
          Link MT5 Account
        </Button>
      </div>

      {/* Sync Health Summary */}
      <div className="grid grid-cols-4 gap-3">
        <SummaryStat
          label="Total Equity"
          value={`$${accounts
            .reduce((s, a) => s + a.equity, 0)
            .toLocaleString("en-US", { maximumFractionDigits: 0 })}`}
          icon={<Zap size={14} color="#00e5ff" />}
        />
        <SummaryStat
          label="Open Positions"
          value={accounts.reduce((s, a) => s + a.openPositions, 0).toString()}
          icon={<Activity size={14} color="#00ff88" />}
        />
        <SummaryStat
          label="Floating P/L"
          value={`$${accounts
            .reduce((s, a) => s + a.floatingPL, 0)
            .toLocaleString("en-US", { maximumFractionDigits: 0 })}`}
          icon={<Shield size={14} color="#ffc107" />}
        />
        <SummaryStat
          label="Avg Latency"
          value={`${Math.round(
            accounts.filter((a) => a.status !== "DISCONNECTED")
              .reduce((s, a, _, arr) => s + a.latencyMs / arr.length, 0)
          )}ms`}
          icon={<Server size={14} color="#a78bfa" />}
        />
      </div>

      {/* Account cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {accounts.map((acc, idx) => (
          <AccountCard key={acc.id} account={acc} index={idx} />
        ))}
      </div>

      <LinkAccountDialog open={showLinkDialog} onOpenChange={setShowLinkDialog} />
    </div>
  );
}

function SummaryStat({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border border-border bg-card p-3">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
          {label}
        </span>
        {icon}
      </div>
      <div className="mt-1 font-mono text-lg font-bold text-foreground">
        {value}
      </div>
    </div>
  );
}

function AccountCard({
  account,
  index,
}: {
  account: MT5Account;
  index: number;
}) {
  const statusKey = account.status.toLowerCase() as Parameters<
    typeof StatusDot
  >[0]["status"];
  const sparkData = Array.from({ length: 30 }, (_, i) => {
    const seed = (account.login.charCodeAt(0) + i) % 100;
    return account.balance + (seed - 50) * 80;
  });
  const plColor = account.floatingPL >= 0 ? "#00ff88" : "#ff3b30";

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="rounded-lg border border-border bg-card p-4 glow-border"
    >
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-3">
          <div
            className={`flex h-9 w-9 items-center justify-center rounded-md border ${
              account.status === "CONNECTED"
                ? "border-success/40 bg-success/5"
                : account.status === "DELAYED"
                ? "border-warning/40 bg-warning/5"
                : "border-border bg-muted"
            }`}
          >
            <span className="font-mono text-xs font-bold text-foreground">
              {account.broker.slice(0, 2).toUpperCase()}
            </span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm font-bold text-foreground">
                {account.login}
              </span>
              <span className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
                {account.phase.replace("_", " ")}
              </span>
            </div>
            <div className="mt-0.5 font-mono text-[10px] text-muted-foreground">
              {account.broker} · {account.server}
            </div>
          </div>
        </div>
        <StatusDot status={statusKey} label={account.status} />
      </div>

      {/* Balance / Equity / P/L */}
      <div className="mt-3 grid grid-cols-3 gap-2">
        <div>
          <div className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
            Balance
          </div>
          <div className="font-mono text-sm font-bold text-foreground">
            ${account.balance.toLocaleString("en-US", { maximumFractionDigits: 0 })}
          </div>
        </div>
        <div>
          <div className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
            Equity
          </div>
          <div className="font-mono text-sm font-bold text-foreground">
            ${account.equity.toLocaleString("en-US", { maximumFractionDigits: 0 })}
          </div>
        </div>
        <div>
          <div className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
            Floating P/L
          </div>
          <div
            className="font-mono text-sm font-bold"
            style={{ color: plColor }}
          >
            {account.floatingPL >= 0 ? "+" : ""}
            {account.floatingPL.toLocaleString("en-US", { maximumFractionDigits: 0 })}
          </div>
        </div>
      </div>

      {/* Sparkline */}
      <div className="mt-3 flex items-center justify-between">
        <Sparkline data={sparkData} width={180} height={36} color="#00e5ff" />
        <div className="text-right">
          <div className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
            Latency
          </div>
          <div
            className="font-mono text-xs font-bold"
            style={{
              color:
                account.latencyMs < 100
                  ? "#00ff88"
                  : account.latencyMs < 300
                  ? "#ffc107"
                  : account.latencyMs === 0
                  ? "#6b7280"
                  : "#ff3b30",
            }}
          >
            {account.latencyMs > 0 ? `${account.latencyMs}ms` : "—"}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
        <div className="flex items-center gap-3 font-mono text-[10px] text-muted-foreground">
          <span>
            {account.openPositions} positions
          </span>
          <span>·</span>
          <span>Leverage 1:{account.leverage}</span>
          <span>·</span>
          <span>{account.propFirm}</span>
        </div>
        <div className="flex items-center gap-1">
          <Button size="icon" variant="ghost" className="h-7 w-7 text-muted-foreground hover:text-primary">
            <RefreshCw size={12} />
          </Button>
          <Button size="icon" variant="ghost" className="h-7 w-7 text-muted-foreground hover:text-warning">
            <Power size={12} />
          </Button>
          <Button size="icon" variant="ghost" className="h-7 w-7 text-muted-foreground hover:text-foreground">
            <Settings2 size={12} />
          </Button>
          <Button size="icon" variant="ghost" className="h-7 w-7 text-muted-foreground hover:text-destructive">
            <Trash2 size={12} />
          </Button>
        </div>
      </div>
    </motion.div>
  );
}

function LinkAccountDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card border-border text-foreground">
        <DialogHeader>
          <DialogTitle className="font-mono text-base">
            Link MT5 Account
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-3 py-2">
          <div className="rounded-md border border-warning/30 bg-warning/5 p-2.5">
            <div className="flex items-start gap-2">
              <Shield size={14} color="#ffc107" className="mt-0.5" />
              <div className="font-mono text-[10px] text-warning/90">
                Credentials are AES-256 encrypted at rest. Passwords are never
                logged, never transmitted to the client, and never exposed in
                API responses.
              </div>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="font-mono text-[11px] uppercase tracking-wider">
              MT5 Login
            </Label>
            <Input
              placeholder="51248873"
              className="bg-background border-border font-mono text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="font-mono text-[11px] uppercase tracking-wider">
              Password
            </Label>
            <Input
              type="password"
              placeholder="••••••••••"
              className="bg-background border-border font-mono text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="font-mono text-[11px] uppercase tracking-wider">
              Server Name
            </Label>
            <Input
              placeholder="FTMO-Server2"
              className="bg-background border-border font-mono text-sm"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            className="bg-primary text-primary-foreground hover:bg-primary/80"
            onClick={() => onOpenChange(false)}
          >
            <LinkIcon size={14} />
            Connect & Sync
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
