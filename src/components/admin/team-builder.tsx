"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { Check, Copy, Eraser, GripVertical, Loader2, Plus, Save, Shirt, Shuffle, Trash2, X } from "lucide-react";
import { saveTeams } from "@/app/admin/actions";
import { cn } from "@/lib/format";
import {
  MAX_TEAMS,
  ROLE_LABELS,
  TEAM_SIZE,
  autoBalance,
  averageSkill,
  groupChatText,
  movePlayer,
  newTeam,
  normalizeTeams,
  parseTeamsState,
  playersFrom,
  skillLabel,
  teamLayout,
  type DropTarget,
  type Role,
  type Slot,
  type TeamPlayer,
  type TeamsState,
} from "@/lib/teams";
import { POSITION_LABELS, type PlayerPosition, type Registration } from "@/lib/types";
import { Button } from "../ui/button";

// Full class names (Tailwind only ships classes it can see written out).
const TEAM_COLORS = [
  { dot: "bg-brand-800", head: "bg-brand-50", top: "border-t-brand-800" },
  { dot: "bg-volt-400", head: "bg-volt-300/25", top: "border-t-volt-500" },
  { dot: "bg-flame-500", head: "bg-orange-50", top: "border-t-flame-500" },
  { dot: "bg-emerald-600", head: "bg-emerald-50", top: "border-t-emerald-600" },
  { dot: "bg-violet-600", head: "bg-violet-50", top: "border-t-violet-600" },
  { dot: "bg-rose-500", head: "bg-rose-50", top: "border-t-rose-500" },
  { dot: "bg-sky-500", head: "bg-sky-50", top: "border-t-sky-500" },
  { dot: "bg-slate-500", head: "bg-slate-100", top: "border-t-slate-500" },
] as const;

const ROLE_TONE: Record<Role | "ANY", string> = {
  S: "bg-volt-400 text-brand-950",
  M: "bg-brand-800 text-white",
  LIB: "bg-violet-600 text-white",
  R: "bg-flame-500 text-white",
  L: "bg-emerald-600 text-white",
  ANY: "bg-slate-200 text-slate-700",
};
const POSITION_ROLE: Record<PlayerPosition, Role | "ANY"> = { setter: "S", middle: "M", libero: "LIB", opposite: "R", outside: "L", any: "ANY" };
const SLOT_NAMES: Record<Slot, string> = { S: "Setter", M: "Middle", R: "Right", L: "Left" };
const QUEUE_ORDER: PlayerPosition[] = ["setter", "middle", "libero", "opposite", "outside", "any"];

// Drop zones are marked with data-drop: "queue", "team|<id>" or "slot|<id>|<spot index>".
function parseDrop(id: string): DropTarget | null {
  const [kind, teamId, slot] = id.split("|");
  if (kind === "queue") return { kind: "queue" };
  if (kind === "team" && teamId) return { kind: "team", teamId };
  if (kind === "slot" && teamId) return { kind: "slot", teamId, slot: Number(slot) };
  return null;
}

/** Comparable form of what gets saved (teams + roles), ignoring key order. */
function savedForm(s: TeamsState) {
  return JSON.stringify([s.teams, Object.keys(s.roles).sort().map((k) => [k, s.roles[k]])]);
}

function fromSaved(saved: unknown): TeamsState | null {
  if (!saved) return null;
  const parsed = parseTeamsState(saved);
  return "error" in parsed ? null : parsed;
}

export function TeamBuilder({ sessionId, title, registrations, saved }: { sessionId: string; title: string; registrations: Registration[]; saved: unknown }) {
  const players = useMemo(() => playersFrom(registrations), [registrations]);
  const byKey = useMemo(() => new Map(players.map((p) => [p.key, p])), [players]);
  const signature = players.map((p) => p.key).join(",");

  const [state, setState] = useState<TeamsState>(() => normalizeTeams(fromSaved(saved), players));
  const savedRef = useRef<string | null>(saved ? savedForm(normalizeTeams(fromSaved(saved), players)) : null);
  const [selected, setSelected] = useState<string | null>(null);
  const [dragging, setDragging] = useState<string | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const [flash, setFlash] = useState<{ tone: "ok" | "err"; text: string } | null>(null);
  const [saving, startSaving] = useTransition();

  // Approvals change while the host works (live updates): drop anyone no longer approved and
  // place newly approved groups, without touching the rest of the host's edits.
  const lastSignature = useRef(signature);
  useEffect(() => {
    if (lastSignature.current === signature) return;
    lastSignature.current = signature;
    setState((s) => normalizeTeams(s, players));
    setSelected((k) => (k && !players.some((p) => p.key === k) ? null : k));
  }, [signature, players]);

  function apply(key: string, target: DropTarget) {
    setState((s) => movePlayer(s, key, target, byKey));
    setSelected(null);
    setFlash(null);
  }

  // ---- Dragging with a finger or a mouse (pointer events work on phones; HTML5 drag doesn't) ----
  const pointer = useRef<{ key: string; x0: number; y0: number; x: number; y: number; active: boolean } | null>(null);
  const ghost = useRef<HTMLDivElement>(null);
  const overRef = useRef<string | null>(null);
  const suppressClick = useRef(false);
  const applyRef = useRef(apply);
  applyRef.current = apply;

  useEffect(() => {
    let frame = 0;
    const hit = (x: number, y: number) => {
      const zone = document.elementFromPoint(x, y)?.closest<HTMLElement>("[data-drop]");
      const id = zone?.dataset.drop ?? null;
      if (id !== overRef.current) {
        overRef.current = id;
        setOver(id);
      }
    };
    const placeGhost = () => {
      const p = pointer.current;
      if (p && ghost.current) ghost.current.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) translate(-50%, -130%)`;
    };
    // Scroll the page while a player is held near the top or bottom of the screen.
    const tick = () => {
      const p = pointer.current;
      if (!p?.active) return void (frame = 0);
      const edge = 90;
      const h = window.innerHeight;
      const speed = p.y < edge ? -Math.ceil((edge - p.y) / 5) : p.y > h - edge ? Math.ceil((p.y - (h - edge)) / 5) : 0;
      if (speed) {
        window.scrollBy(0, speed);
        hit(p.x, p.y);
      }
      frame = requestAnimationFrame(tick);
    };
    const onMove = (e: PointerEvent) => {
      const p = pointer.current;
      if (!p) return;
      p.x = e.clientX;
      p.y = e.clientY;
      if (!p.active) {
        if (Math.hypot(p.x - p.x0, p.y - p.y0) < 6) return;
        p.active = true;
        setDragging(p.key);
        setSelected(null);
        frame ||= requestAnimationFrame(tick);
      }
      e.preventDefault();
      placeGhost();
      hit(p.x, p.y);
    };
    const finish = (drop: boolean) => {
      const p = pointer.current;
      pointer.current = null;
      if (!p?.active) return;
      suppressClick.current = true;
      setTimeout(() => (suppressClick.current = false), 0);
      const id = overRef.current;
      overRef.current = null;
      setOver(null);
      setDragging(null);
      const target = drop && id ? parseDrop(id) : null;
      if (target) applyRef.current(p.key, target);
    };
    const onUp = () => finish(true);
    const onCancel = () => finish(false);
    window.addEventListener("pointermove", onMove, { passive: false });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
      cancelAnimationFrame(frame);
    };
  }, []);

  function startDrag(e: React.PointerEvent, key: string) {
    if (e.button !== 0) return;
    pointer.current = { key, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, active: false };
  }

  // Tap a player, then tap a spot, a team or the queue.
  const zone = (id: string) => ({
    "data-drop": id,
    onClick: () => {
      const target = parseDrop(id);
      if (selected && target) apply(selected, target);
    },
  });

  const dirty = savedForm(state) !== savedRef.current;
  const placed = new Set(state.teams.flatMap((t) => t.players));
  const queue = players
    .filter((p) => !placed.has(p.key))
    .sort((a, b) => QUEUE_ORDER.indexOf(a.position) - QUEUE_ORDER.indexOf(b.position) || a.name.localeCompare(b.name));

  function save() {
    startSaving(async () => {
      const res = await saveTeams(sessionId, state);
      if (res.error) return setFlash({ tone: "err", text: res.error });
      savedRef.current = savedForm(state);
      setFlash({ tone: "ok", text: res.success ?? "Teams saved." });
    });
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(groupChatText(title, state, players));
      setFlash({ tone: "ok", text: "Teams copied. Paste them into the group chat." });
    } catch {
      setFlash({ tone: "err", text: "Couldn't copy. Your browser blocked the clipboard." });
    }
  }

  /** A player card. `target` = where the card sits, so tapping it while another player is selected swaps them in. */
  const card = (p: TeamPlayer, role: Role | null, target: DropTarget) => {
    const chip = role ?? POSITION_ROLE[p.position];
    return (
      <div
        onPointerDown={(e) => e.pointerType === "mouse" && startDrag(e, p.key)}
        onClick={(e) => {
          e.stopPropagation();
          if (suppressClick.current) return;
          if (selected && selected !== p.key) return apply(selected, target);
          setSelected((k) => (k === p.key ? null : p.key));
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            if (selected && selected !== p.key) apply(selected, target);
            else setSelected((k) => (k === p.key ? null : p.key));
          }
        }}
        role="button"
        tabIndex={0}
        aria-pressed={selected === p.key}
        aria-label={`${p.name}, ${role ? ROLE_LABELS[role] : POSITION_LABELS[p.position]}`}
        className={cn(
          "flex min-h-13 min-w-0 flex-1 items-center gap-1.5 rounded-md border bg-white py-1 pr-1.5 transition md:cursor-grab",
          selected === p.key ? "border-brand-500 ring-2 ring-brand-500/30" : "border-slate-200 hover:border-brand-300",
          dragging === p.key && "opacity-40",
        )}
      >
        {/* The handle is the touch drag area; the rest of the card still scrolls the page. */}
        <span
          onPointerDown={(e) => {
            e.stopPropagation();
            startDrag(e, p.key);
          }}
          className="grid h-11 w-9 shrink-0 cursor-grab touch-none place-items-center text-slate-400 active:cursor-grabbing"
          aria-hidden
        >
          <GripVertical className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-slate-900">{p.name}</p>
          <p className="truncate text-xs text-slate-500">{skillLabel(p)}</p>
        </div>
        <span title={role ? ROLE_LABELS[role] : POSITION_LABELS[p.position]} className={cn("rounded-sm px-1.5 py-0.5 text-[11px] font-bold", ROLE_TONE[chip])}>
          {chip}
        </span>
        {role && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              apply(p.key, { kind: "queue" });
            }}
            aria-label={`Take ${p.name} off the team`}
            className="grid size-9 shrink-0 place-items-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="size-4" />
          </button>
        )}
      </div>
    );
  };

  const draggedPlayer = dragging ? byKey.get(dragging) : undefined;
  const selectedPlayer = selected ? byKey.get(selected) : undefined;

  return (
    <section className={cn("rounded-md border border-slate-200 bg-white p-3 sm:p-4", dragging && "select-none", selected && "pb-28")}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="flex items-center gap-2 font-display text-xl font-bold text-brand-900">
            <Shirt className="size-5" aria-hidden /> Teams
          </p>
          <p className="text-sm text-slate-600">Drag a player by the handle onto a spot, or tap a player then tap a spot. Approved players only.</p>
        </div>
        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap">
          <Button size="sm" variant="outline" onClick={() => (setState((s) => autoBalance(s, players)), setFlash(null))} disabled={players.length === 0}>
            <Shuffle className="size-4" /> Auto-balance
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => (setState((s) => ({ ...s, teams: s.teams.map((t) => ({ ...t, players: [] })), roles: {} })), setFlash(null))}
            disabled={placed.size === 0}
          >
            <Eraser className="size-4" /> Clear
          </Button>
          <Button size="sm" variant="outline" onClick={copy} disabled={placed.size === 0}>
            <Copy className="size-4" /> Copy for chat
          </Button>
          <Button size="sm" variant={dirty ? "primary" : "outline"} onClick={save} disabled={!dirty || saving}>
            {saving ? <Loader2 className="size-4 animate-spin" /> : dirty ? <Save className="size-4" /> : <Check className="size-4" />}
            {dirty ? "Save teams" : "Saved"}
          </Button>
        </div>
      </div>

      <p className="mt-2 text-xs text-slate-500">
        Spots: <b>S</b> setter · <b>M</b> middle (or <b>LIB</b> libero) · <b>R</b> right side · <b>L</b> left side. Putting a player in a spot sets what they
        play this session. Groups who asked to play together start on the same team.
      </p>

      {flash && (
        <p role="status" className={cn("mt-3 rounded-md px-3 py-2 text-sm font-medium", flash.tone === "ok" ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-800")}>
          {flash.text}
        </p>
      )}

      {players.length === 0 ? (
        <p className="mt-4 rounded-md border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">Approve players to start building teams.</p>
      ) : (
        <>
          {/* Queue */}
          <div
            {...zone("queue")}
            className={cn(
              "mt-4 rounded-md border-2 border-dashed p-2 transition sm:p-3",
              over === "queue" ? "border-brand-400 bg-brand-50" : selected || dragging ? "border-brand-300 bg-slate-50" : "border-slate-200 bg-slate-50",
            )}
          >
            <div className="flex items-center justify-between px-1">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Not on a team</p>
              <span className="rounded-sm bg-slate-200 px-1.5 text-xs font-semibold text-slate-700">{queue.length}</span>
            </div>
            {queue.length === 0 ? (
              <p className="py-3 text-center text-sm text-slate-500">Everyone has a team.</p>
            ) : (
              <ul className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {queue.map((p) => (
                  <li key={p.key} className="flex">{card(p, null, { kind: "queue" })}</li>
                ))}
              </ul>
            )}
          </div>

          {/* Teams */}
          <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {state.teams.map((t, i) => {
              const color = TEAM_COLORS[i % TEAM_COLORS.length];
              const keys = t.players.filter((k) => byKey.has(k));
              const members = keys.map((k) => byKey.get(k)!);
              const { slots, extras } = teamLayout(keys, state.roles);
              const teamZone = `team|${t.id}`;
              return (
                <div
                  key={t.id}
                  {...zone(teamZone)}
                  className={cn("rounded-md border border-t-4 border-slate-200 transition", color.top, over === teamZone && "ring-2 ring-brand-400")}
                >
                  <div className={cn("flex items-center justify-between gap-2 rounded-t-sm px-3 py-2", color.head)}>
                    <div>
                      <p className="flex items-center gap-2 font-bold text-slate-900">
                        <span className={cn("size-3 rounded-full", color.dot)} aria-hidden /> {t.name}
                      </p>
                      <p className="text-xs text-slate-600">Avg skill: {members.length ? averageSkill(members).toFixed(1) : "–"} / 4</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="rounded-sm bg-white px-1.5 text-xs font-semibold text-slate-700">
                        {members.length}/{TEAM_SIZE}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setState((s) => ({ ...s, teams: s.teams.filter((x) => x.id !== t.id) }));
                        }}
                        aria-label={`Remove ${t.name}${members.length ? " (its players go back to the queue)" : ""}`}
                        className="grid size-9 place-items-center rounded-md text-slate-400 hover:bg-white hover:text-red-600"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </div>

                  <ul className="space-y-1.5 p-2">
                    {slots.map((s, j) => {
                      const id = `slot|${t.id}|${j}`;
                      const p = s.key ? byKey.get(s.key) : undefined;
                      return (
                        <li
                          key={j}
                          {...zone(id)}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (selected) apply(selected, { kind: "slot", teamId: t.id, slot: j });
                          }}
                          className={cn("flex items-center gap-1.5 rounded-md", over === id && "ring-2 ring-brand-500")}
                        >
                          <span title={SLOT_NAMES[s.slot]} className="grid w-7 shrink-0 place-items-center text-xs font-bold text-slate-400">
                            {s.slot}
                          </span>
                          {p ? (
                            card(p, state.roles[p.key] ?? s.slot, { kind: "slot", teamId: t.id, slot: j })
                          ) : (
                            <div
                              className={cn(
                                "flex min-h-13 flex-1 items-center rounded-md border border-dashed px-3 text-xs",
                                selected || dragging ? "border-brand-300 bg-brand-50/50 text-brand-700" : "border-slate-300 text-slate-400",
                              )}
                            >
                              Open · {SLOT_NAMES[s.slot]}
                            </div>
                          )}
                        </li>
                      );
                    })}
                    {extras.length > 0 && (
                      <>
                        <li className="px-1 pt-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">Extra</li>
                        {extras.map((k) => (
                          <li key={k} className="flex pl-8.5">{card(byKey.get(k)!, state.roles[k] ?? null, { kind: "team", teamId: t.id })}</li>
                        ))}
                      </>
                    )}
                  </ul>
                </div>
              );
            })}

            {state.teams.length < MAX_TEAMS && (
              <button
                type="button"
                onClick={() => setState((s) => ({ ...s, teams: [...s.teams, newTeam(s.teams.length, s.teams)] }))}
                className="flex min-h-24 items-center justify-center gap-2 rounded-md border-2 border-dashed border-slate-300 text-sm font-semibold text-slate-500 hover:border-brand-300 hover:text-brand-700"
              >
                <Plus className="size-4" /> Add team
              </button>
            )}
          </div>
        </>
      )}

      {/* Follows the finger while dragging. */}
      {draggedPlayer && (
        <div
          ref={ghost}
          className="pointer-events-none fixed left-0 top-0 z-50 rounded-md border border-brand-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 shadow-xl"
          style={{ transform: pointer.current ? `translate3d(${pointer.current.x}px, ${pointer.current.y}px, 0) translate(-50%, -130%)` : undefined }}
        >
          {draggedPlayer.name}
        </div>
      )}

      {/* Tap-to-move helper, mainly for phones. */}
      {selectedPlayer && !dragging && (
        <div className="fixed inset-x-3 bottom-3 z-40 mx-auto flex max-w-md items-center gap-3 rounded-md bg-brand-900 px-4 py-3 text-sm text-white shadow-2xl">
          <p className="min-w-0 flex-1">
            Moving <b>{selectedPlayer.name}</b>. Tap a spot, a team or the queue.
          </p>
          <Button size="sm" variant="volt" onClick={() => setSelected(null)}>
            Cancel
          </Button>
        </div>
      )}
    </section>
  );
}
