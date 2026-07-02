import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { encrypt } from "@/lib/crypto";
import { requireUser } from "@/lib/auth";

// GET /api/accounts — list current user's MT5 accounts
export async function GET() {
  try {
    const user = await requireUser();
    const accounts = await db.mT5Account.findMany({
      where: { userId: user.userId },
      orderBy: { createdAt: "desc" },
    });

    // Never expose passwordCipher to the client
    const safe = accounts.map((a) => ({
      id: a.id,
      login: a.login,
      server: a.server,
      broker: a.broker,
      status: a.status,
      balance: a.balance,
      equity: a.equity,
      margin: a.margin,
      freeMargin: a.freeMargin,
      marginLevel: a.marginLevel,
      floatingPL: a.floatingPL,
      currency: a.currency,
      leverage: a.leverage,
      phase: a.phase,
      propFirm: a.propFirm,
      startingBalance: a.startingBalance,
      ruleSetId: a.ruleSetId,
      connectedAt: a.connectedAt,
      lastTickAt: a.lastTickAt,
      createdAt: a.createdAt,
    }));

    return NextResponse.json({ accounts: safe });
  } catch (err) {
    if (err instanceof Response) return err;
    console.error("[accounts GET] error:", err);
    return NextResponse.json({ error: "Failed to fetch accounts" }, { status: 500 });
  }
}

// POST /api/accounts — link a new MT5 account
export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const body = await req.json();
    const { login, password, server, broker, propFirm, phase, startingBalance, leverage, currency, ruleSetId } = body as {
      login?: string;
      password?: string;
      server?: string;
      broker?: string;
      propFirm?: string;
      phase?: string;
      startingBalance?: number;
      leverage?: number;
      currency?: string;
      ruleSetId?: string;
    };

    if (!login || !password || !server) {
      return NextResponse.json(
        { error: "Login, password, and server are required" },
        { status: 400 }
      );
    }

    // Encrypt password at rest with AES-256-GCM
    const passwordCipher = encrypt(password);

    const account = await db.mT5Account.create({
      data: {
        userId: user.userId,
        login: login.trim(),
        server: server.trim(),
        broker: (broker ?? "Unknown").trim(),
        passwordCipher,
        status: "SYNCING",
        balance: startingBalance ?? 10000,
        equity: startingBalance ?? 10000,
        margin: 0,
        freeMargin: startingBalance ?? 10000,
        marginLevel: 0,
        floatingPL: 0,
        currency: currency ?? "USD",
        leverage: leverage ?? 100,
        phase: phase ?? "PHASE_1",
        propFirm: propFirm ?? "CUSTOM",
        startingBalance: startingBalance ?? 10000,
        ruleSetId: ruleSetId ?? null,
        connectedAt: new Date(),
        lastTickAt: new Date(),
      },
    });

    // Audit
    await db.auditLog.create({
      data: {
        actorId: user.userId,
        actorEmail: user.email,
        action: "MT5_ACCOUNT_LINKED",
        target: `${login}@${server}`,
        ip: req.headers.get("x-forwarded-for") ?? "unknown",
        details: `Linked MT5 account ${login} on ${server}`,
      },
    });

    // Simulate the sync process: after a delay, mark CONNECTED
    // (In production, the external MT5 worker would emit this status change.)
    setTimeout(async () => {
      try {
        await db.mT5Account.update({
          where: { id: account.id },
          data: { status: "CONNECTED", lastTickAt: new Date() },
        });
      } catch (e) {
        console.error("[accounts POST] sync simulation error:", e);
      }
    }, 2500);

    // Return safe representation (no cipher)
    return NextResponse.json({
      ok: true,
      account: {
        id: account.id,
        login: account.login,
        server: account.server,
        broker: account.broker,
        status: account.status,
        balance: account.balance,
        equity: account.equity,
        currency: account.currency,
        leverage: account.leverage,
        phase: account.phase,
        propFirm: account.propFirm,
        startingBalance: account.startingBalance,
      },
    });
  } catch (err) {
    if (err instanceof Response) return err;
    console.error("[accounts POST] error:", err);
    return NextResponse.json({ error: "Failed to link account" }, { status: 500 });
  }
}
