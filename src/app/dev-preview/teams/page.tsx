// TEMPORARY local preview of the team builder with sample players. Not for commit.
import { notFound } from "next/navigation";
import { TeamBuilder } from "@/components/admin/team-builder";
import type { Registration } from "@/lib/types";

export const dynamic = "force-dynamic";

let n = 0;
const id = () => `00000000-0000-4000-8000-${String(++n).padStart(12, "0")}`;
function reg(full_name: string, position: string, skill: string, guests: [string, string][] = [], same_team = false): Registration {
  return {
    id: id(), session_id: "s", full_name, email: "x@y.z", phone: "", skill_level: skill, position, sender_name: "", amount_cents: 0, receipt_path: "",
    guest_names: guests.map((g) => g[0]), guest_positions: guests.map((g) => g[1]), same_team, status: "approved", admin_note: null, reviewed_at: null, created_at: "",
  } as Registration;
}

export default async function Preview({ searchParams }: { searchParams: Promise<{ case?: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const { case: c = "default" } = await searchParams;
  n = 0;
  const regs = [
    reg("Jordan Lee", "setter", "advanced", [["Sam Patel", "outside"], ["Alex Chen", "middle"], ["Rin Ito", "opposite"]], true),
    reg("Hannah Kim", "any", "beginner", [["Ivy Kim", "outside"]], false),
    reg("Priya Nair", "libero", "intermediate_plus"), reg("Marcus Brown", "outside", "intermediate"), reg("Tasha Gill", "opposite", "intermediate_plus"),
    reg("Leo Martins", "middle", "advanced"), reg("Ana Ruiz", "setter", "intermediate"), reg("Ben Ode", "setter", "intermediate_plus"),
    reg("Cam Diaz", "middle", "intermediate"), reg("Dev Shah", "middle", "beginner"), reg("Eli Moss", "outside", "advanced"),
    reg("Fay Wu", "outside", "intermediate"), reg("Gus Hart", "opposite", "beginner"), reg("Ian Cole", "outside", "intermediate"),
  ];
  const list = c === "empty" ? [] : regs;
  // "saved": as if Harsh saved earlier with Marcus (a left side) playing middle on Team 2.
  const k = (i: number, g = 0) => `${regs[i].id}:${g}`;
  const saved =
    c === "saved"
      ? {
          v: 1,
          teams: [
            { id: "a1", name: "Team 1", players: [k(0), k(0, 1), k(0, 2), k(0, 3)] },
            { id: "a2", name: "Team 2", players: [k(7), k(3), k(5), k(4), k(10), k(11)] },
            { id: "a3", name: "Team 3", players: [] },
          ],
          roles: { [k(0)]: "S", [k(0, 1)]: "L", [k(0, 2)]: "M", [k(0, 3)]: "R", [k(7)]: "S", [k(3)]: "M", [k(5)]: "M", [k(4)]: "R", [k(10)]: "L", [k(11)]: "L" },
          seen: list.flatMap((r) => [0, ...(r.guest_names ?? []).map((_, i) => i + 1)].map((g) => `${r.id}:${g}`)),
        }
      : null;
  return (
    <main className="mx-auto max-w-6xl bg-slate-100 p-3 sm:p-6">
      <TeamBuilder sessionId="00000000-0000-4000-8000-000000000999" title="Kinetix Mon, Dec 14 · 7:00 – 9:00 p.m. · Preview Gym" registrations={list} saved={saved} />
    </main>
  );
}
