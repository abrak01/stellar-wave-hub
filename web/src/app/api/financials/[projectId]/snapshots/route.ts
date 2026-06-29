import { getSupabase } from "@/lib/firebase";
export const dynamic = "force-dynamic";

export interface SnapshotPoint {
	ts: string;
	balance: number;
}

export async function GET(
	_request: Request,
	{ params }: { params: Promise<{ projectId: string }> },
) {
	const { projectId } = await params;
	const numericId = Number(projectId);

	if (Number.isNaN(numericId)) {
		return Response.json({ error: "Invalid project id" }, { status: 400 });
	}

	try {
		const supabase = getSupabase();
		const { data, error } = await supabase
			.from("financial_snapshots")
			.select("created_at, snapshot_data")
			.eq("project_id", numericId)
			.order("created_at", { ascending: true })
			.limit(30);

		if (error) throw error;

		const points: SnapshotPoint[] = (data ?? []).flatMap((row) => {
			const snap = row.snapshot_data as Record<string, unknown> | null;
			if (!snap) return [];

			// snapshot_data may store balance directly or nested under balances[]
			let balance: number | null = null;

			if (typeof snap.balance === "number") {
				balance = snap.balance;
			} else if (typeof snap.balance === "string") {
				balance = parseFloat(snap.balance);
			} else if (Array.isArray(snap.balances)) {
				// Find native XLM balance
				const native = (snap.balances as Record<string, unknown>[]).find(
					(b) => b.asset_type === "native",
				);
				if (native) {
					balance =
						typeof native.balance === "number"
							? native.balance
							: parseFloat(String(native.balance ?? ""));
				}
			}

			if (balance === null || Number.isNaN(balance)) return [];
			return [{ ts: row.created_at as string, balance }];
		});

		return Response.json({ points });
	} catch (err) {
		console.error("Snapshots error:", err);
		return Response.json(
			{ error: "Failed to fetch snapshots" },
			{ status: 500 },
		);
	}
}
