import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  try {
    await requireAdmin();
    const workers = await db.mT5BridgeWorker.findMany({
      orderBy: { name: "asc" },
    });

    // If no workers exist yet, return mock data (simulating external workers)
    if (workers.length === 0) {
      return NextResponse.json({
        workers: [
          { id: "w1", name: "worker-eu-1", region: "Frankfurt", status: "HEALTHY", connections: 412, maxConnections: 1000, cpuPct: 34, memPct: 48, uptimeHrs: 720 },
          { id: "w2", name: "worker-eu-2", region: "Frankfurt", status: "DEGRADED", connections: 88, maxConnections: 1000, cpuPct: 82, memPct: 91, uptimeHrs: 312 },
          { id: "w3", name: "worker-us-1", region: "Virginia", status: "HEALTHY", connections: 528, maxConnections: 1000, cpuPct: 41, memPct: 52, uptimeHrs: 640 },
          { id: "w4", name: "worker-us-2", region: "Virginia", status: "HEALTHY", connections: 244, maxConnections: 1000, cpuPct: 28, memPct: 39, uptimeHrs: 640 },
          { id: "w5", name: "worker-asia-1", region: "Singapore", status: "HEALTHY", connections: 186, maxConnections: 1000, cpuPct: 22, memPct: 31, uptimeHrs: 480 },
          { id: "w6", name: "worker-asia-2", region: "Singapore", status: "OFFLINE", connections: 0, maxConnections: 1000, cpuPct: 0, memPct: 0, uptimeHrs: 0 },
        ],
      });
    }

    return NextResponse.json({ workers });
  } catch (err) {
    if (err instanceof Response) return err;
    console.error("[admin/workers GET] error:", err);
    return NextResponse.json({ error: "Failed to fetch workers" }, { status: 500 });
  }
}
