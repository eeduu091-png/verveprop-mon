"use client";

import { useState, useMemo } from "react";
import { Sidebar } from "@/components/verve/Sidebar";
import { CommandBar } from "@/components/verve/CommandBar";
import { DashboardView } from "@/components/verve/views/DashboardView";
import { AccountsView } from "@/components/verve/views/AccountsView";
import { RulesView } from "@/components/verve/views/RulesView";
import { JournalView } from "@/components/verve/views/JournalView";
import { AnalyticsView } from "@/components/verve/views/AnalyticsView";
import { CoachView } from "@/components/verve/views/CoachView";
import { AdminView } from "@/components/verve/views/AdminView";
import {
  MOCK_ACCOUNTS,
  MOCK_ACTIVITY,
  MOCK_TRADES,
  PROP_RULE_TEMPLATES,
  evaluateRules,
  computeHealthScore,
  overallRiskState,
} from "@/lib/mock-data";
import type { ViewKey } from "@/lib/types";

const VIEW_LABELS: Record<ViewKey, string> = {
  command: "Command Center",
  accounts: "MT5 Accounts",
  rules: "Rule Engine",
  journal: "Trade Journal",
  analytics: "Analytics & DNA",
  coach: "AI Coach",
  admin: "Admin Portal",
};

export default function Home() {
  const [view, setView] = useState<ViewKey>("command");

  // The primary account for the dashboard (first connected account)
  const primaryAccount =
    MOCK_ACCOUNTS.find((a) => a.status === "CONNECTED") ?? MOCK_ACCOUNTS[0];
  const activeRuleSet =
    PROP_RULE_TEMPLATES.find((t) => t.firm === primaryAccount.propFirm) ??
    PROP_RULE_TEMPLATES[0];

  // Evaluate rules in real-time (simulated)
  const ruleEvals = useMemo(
    () =>
      evaluateRules(
        primaryAccount,
        activeRuleSet,
        -2840, // daily P/L (loss)
        8, // trading days completed
        34, // today's profit as % of weekly total
      ),
    [primaryAccount, activeRuleSet]
  );

  const healthScore = computeHealthScore(ruleEvals);
  const overallState = overallRiskState(ruleEvals);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background text-foreground">
      {/* Grid overlay for terminal feel */}
      <div className="pointer-events-none fixed inset-0 grid-overlay" />

      <Sidebar
        active={view}
        onSelect={setView}
        healthScore={healthScore}
        accountCount={MOCK_ACCOUNTS.length}
      />

      <div className="relative flex flex-1 flex-col overflow-hidden">
        <CommandBar
          latencyMs={primaryAccount.latencyMs}
          accountStatus={
            primaryAccount.status.toLowerCase() as "connected" | "syncing" | "delayed" | "disconnected" | "error"
          }
          activeViewLabel={VIEW_LABELS[view]}
        />

        <main className="flex-1 overflow-hidden">
          {view === "command" && (
            <DashboardView
              account={primaryAccount}
              ruleEvals={ruleEvals}
              healthScore={healthScore}
              overallState={overallState}
              activity={MOCK_ACTIVITY}
              tradingDaysCompleted={8}
              passProbability={72}
            />
          )}
          {view === "accounts" && <AccountsView accounts={MOCK_ACCOUNTS} />}
          {view === "rules" && (
            <RulesView ruleEvals={ruleEvals} activeRuleSet={activeRuleSet} />
          )}
          {view === "journal" && <JournalView trades={MOCK_TRADES} />}
          {view === "analytics" && <AnalyticsView />}
          {view === "coach" && <CoachView />}
          {view === "admin" && <AdminView />}
        </main>
      </div>
    </div>
  );
}
