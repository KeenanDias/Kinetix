import { SKILL_LABELS, guestList, type PlayerPosition, type Registration, type SkillLevel } from "./types";

/**
 * Team builder for the host portal. Pure functions only (used by the client builder and the save action).
 *
 * A team of 6 has spots for: 1 setter, 2 middles (a libero can take one), 1 right side, 2 left side.
 * The host can put anyone in any spot; the spot decides the role they play that session.
 */
export const TEAM_SIZE = 6;
export const MAX_TEAMS = 20;
export const MAX_TEAM_NAME = 40;

/** Role a player has on a team this session. LIB plays in a middle spot. */
export type Role = "S" | "M" | "R" | "L" | "LIB";
export const ROLES: Role[] = ["S", "M", "R", "L", "LIB"];
export const ROLE_LABELS: Record<Role, string> = { S: "Setter", M: "Middle", R: "Right side", L: "Left side", LIB: "Libero" };

/** The 6 spots on a team, in the order they're shown. */
export type Slot = "S" | "M" | "R" | "L";
export const SLOTS: Slot[] = ["S", "M", "M", "R", "L", "L"];

/** Short codes for the position a player asked for when registering. */
export const POSITION_CODES: Record<PlayerPosition, string> = {
  setter: "S",
  middle: "M",
  outside: "L",
  opposite: "R",
  libero: "LIB",
  any: "ANY",
};

const PREFERRED_ROLE: Record<PlayerPosition, Role | null> = {
  setter: "S",
  middle: "M",
  outside: "L",
  opposite: "R",
  libero: "LIB",
  any: null,
};

export const SKILL_POINTS: Record<SkillLevel, number> = {
  beginner: 1,
  intermediate: 2,
  intermediate_plus: 3,
  advanced: 4,
};

/** One person on the court. Guests take their registrant's skill level. */
export type TeamPlayer = {
  /** "<registration id>:<n>", n = 0 for the registrant, 1.. for guests. */
  key: string;
  registrationId: string;
  name: string;
  position: PlayerPosition;
  skill: SkillLevel;
  /** The registrant's name, for guests ("with Jordan Lee"). */
  withName: string | null;
  /** Registrant asked for their whole group to play together. */
  sameTeam: boolean;
};

export type Team = { id: string; name: string; players: string[] };

/**
 * Saved on sessions.teams (migration 0007). Anyone not on a team is in the queue.
 * `roles` = the role each player on a team plays (set by the spot the host put them in).
 * `seen` = every player who existed when it was saved, so a group the host moved back to the
 * queue on purpose isn't put on a team again; only newly approved groups are.
 */
export type TeamsState = { v: 1; teams: Team[]; roles: Record<string, Role>; seen?: string[] };

export const PLAYER_KEY = /^[0-9a-f-]{36}:\d{1,2}$/i;

/** Every approved player, registrant first, then their guests. */
export function playersFrom(regs: Registration[]): TeamPlayer[] {
  return regs
    .filter((r) => r.status === "approved")
    .flatMap((r) => {
      const guests = guestList(r);
      const sameTeam = guests.length > 0 && Boolean(r.same_team);
      return [
        { key: `${r.id}:0`, registrationId: r.id, name: r.full_name, position: r.position, skill: r.skill_level, withName: null, sameTeam },
        ...guests.map((g, i) => ({
          key: `${r.id}:${i + 1}`,
          registrationId: r.id,
          name: g.name,
          position: g.position,
          skill: r.skill_level,
          withName: r.full_name,
          sameTeam,
        })),
      ];
    });
}

/**
 * A new empty team, named "Team <n>" with the first number not already used. The id is predictable
 * (not random) so the server and the browser build the same page before anything is saved.
 */
export function newTeam(index: number, existing: Team[] = []): Team {
  const names = new Set(existing.map((t) => t.name));
  const ids = new Set(existing.map((t) => t.id));
  let n = index + 1;
  while (names.has(`Team ${n}`)) n++;
  let i = index + 1;
  while (ids.has(`t${i}`)) i++;
  return { id: `t${i}`, name: `Team ${n}`, players: [] };
}

export function teamsNeeded(playerCount: number) {
  return Math.max(1, Math.ceil(playerCount / TEAM_SIZE));
}

export function averageSkill(players: TeamPlayer[]) {
  if (players.length === 0) return 0;
  return players.reduce((n, p) => n + SKILL_POINTS[p.skill], 0) / players.length;
}

// ---------------------------------------------------------------------------
// Spots and roles
// ---------------------------------------------------------------------------
const slotTakes = (slot: Slot, role: Role) => (slot === "M" ? role === "M" || role === "LIB" : role === slot);

/** The role someone plays when put in a spot. A libero in a middle spot stays a libero. */
export function roleForSlot(slot: Slot, player: TeamPlayer | undefined): Role {
  return slot === "M" && player?.position === "libero" ? "LIB" : slot;
}

/** Who is in each of the 6 spots, in team order. Anyone who doesn't fit a spot is an extra. */
export function teamLayout(keys: string[], roles: Record<string, Role>) {
  const slots = SLOTS.map((slot) => ({ slot, key: null as string | null }));
  const extras: string[] = [];
  for (const key of keys) {
    const role = roles[key];
    const spot = role ? slots.find((s) => !s.key && slotTakes(s.slot, role)) : undefined;
    if (spot) spot.key = key;
    else extras.push(key);
  }
  return { slots, extras };
}

/**
 * Gives a role to everyone on a team who doesn't have one yet. People get the spot they asked for
 * when it's free, then any open spot, and only become extras when all 6 spots are taken.
 */
function assignRoles(keys: string[], byKey: Map<string, TeamPlayer>, roles: Record<string, Role>) {
  const open = teamLayout(keys.filter((k) => roles[k]), roles).slots.filter((s) => !s.key).map((s) => s.slot);
  const take = (slot: Slot) => open.splice(open.indexOf(slot), 1);
  const order: PlayerPosition[] = ["setter", "opposite", "middle", "outside", "libero", "any"];
  const pending = keys.filter((k) => !roles[k]).sort((a, b) => order.indexOf(byKey.get(a)!.position) - order.indexOf(byKey.get(b)!.position));
  const left: string[] = [];
  for (const key of pending) {
    const pref = PREFERRED_ROLE[byKey.get(key)!.position];
    const slot = pref ? open.find((s) => slotTakes(s, pref)) : undefined;
    if (pref && slot) {
      take(slot);
      roles[key] = pref;
    } else left.push(key);
  }
  for (const key of left) {
    const p = byKey.get(key)!;
    const slot = open[0];
    if (slot) {
      take(slot);
      roles[key] = roleForSlot(slot, p);
    } else roles[key] = PREFERRED_ROLE[p.position] ?? "L";
  }
}

/** Spots a set of players would leave empty if everyone played where they asked (for auto-balance). */
function missingSpots(players: TeamPlayer[]) {
  const open = [...SLOTS];
  let flex = 0;
  for (const p of players) {
    const pref = PREFERRED_ROLE[p.position];
    const i = pref ? open.findIndex((s) => slotTakes(s, pref)) : -1;
    if (i >= 0) open.splice(i, 1);
    else if (!pref) flex++;
  }
  return Math.max(0, open.length - flex);
}

// ---------------------------------------------------------------------------
// Moving players
// ---------------------------------------------------------------------------
export type DropTarget = { kind: "queue" } | { kind: "team"; teamId: string } | { kind: "slot"; teamId: string; slot: number };

/**
 * Moves a player. Onto a spot: they play that spot's role, and whoever was there swaps into the
 * mover's old place (or the queue). Onto a team: they take a free spot. Onto the queue: off the team.
 */
export function movePlayer(state: TeamsState, key: string, target: DropTarget, byKey: Map<string, TeamPlayer>): TeamsState {
  const teams = state.teams.map((t) => ({ ...t, players: [...t.players] }));
  const roles = { ...state.roles };
  const from = teams.find((t) => t.players.includes(key));
  const fromSpot = from ? teamLayout(from.players, roles).slots.find((s) => s.key === key)?.slot : undefined;
  const leave = (t: Team, k: string) => (t.players = t.players.filter((x) => x !== k));

  if (target.kind === "queue") {
    if (!from) return state;
    leave(from, key);
    delete roles[key];
    return { ...state, teams, roles };
  }

  const to = teams.find((t) => t.id === target.teamId);
  if (!to) return state;

  if (target.kind === "team") {
    if (from === to) return state;
    if (from) leave(from, key);
    delete roles[key];
    to.players.push(key);
    assignRoles(to.players, byKey, roles);
    return { ...state, teams, roles };
  }

  const spot = teamLayout(to.players, roles).slots[target.slot];
  if (!spot || spot.key === key) return state;
  const occupant = spot.key;
  if (from) leave(from, key);
  if (occupant) {
    const other = byKey.get(occupant);
    if (from && from === to) {
      // Same team: the two swap roles.
      roles[occupant] = fromSpot ? roleForSlot(fromSpot, other) : (PREFERRED_ROLE[other?.position ?? "any"] ?? "L");
    } else if (from) {
      // Different teams: the occupant takes the mover's old spot.
      leave(to, occupant);
      from.players.push(occupant);
      if (fromSpot) roles[occupant] = roleForSlot(fromSpot, other);
      else {
        delete roles[occupant];
        assignRoles(from.players, byKey, roles);
      }
    } else {
      // Mover came from the queue: the occupant goes to the queue.
      leave(to, occupant);
      delete roles[occupant];
    }
  }
  to.players.push(key);
  roles[key] = roleForSlot(spot.slot, byKey.get(key));
  return { ...state, teams, roles };
}

// ---------------------------------------------------------------------------
// Keeping saved teams in step with who's approved
// ---------------------------------------------------------------------------

/** Players who asked to play together and aren't placed yet go onto the emptiest team with room. */
function placeGroups(teams: Team[], players: TeamPlayer[], seen: Set<string>) {
  const placed = new Set(teams.flatMap((t) => t.players));
  const groups = new Map<string, string[]>();
  for (const p of players) {
    if (!p.sameTeam || placed.has(p.key) || seen.has(p.key)) continue;
    groups.set(p.registrationId, [...(groups.get(p.registrationId) ?? []), p.key]);
  }
  // A group whose other members are already on a team joins them there.
  const teamOf = new Map<string, Team>();
  for (const t of teams) for (const k of t.players) teamOf.set(k.split(":")[0], t);
  const ordered = [...groups.entries()].sort((a, b) => b[1].length - a[1].length);
  for (const [regId, keys] of ordered) {
    const existing = teamOf.get(regId);
    const target = existing ?? [...teams].sort((a, b) => a.players.length - b.players.length).find((t) => t.players.length + keys.length <= TEAM_SIZE);
    if (target) target.players.push(...keys);
  }
}

/**
 * Drops players who are no longer approved, places new same-team groups and gives everyone on a
 * team a role. Everyone else stays in the queue. With nothing saved yet, it makes enough empty teams.
 */
export function normalizeTeams(saved: TeamsState | null | undefined, players: TeamPlayer[]): TeamsState {
  const byKey = new Map(players.map((p) => [p.key, p]));
  const seen = new Set<string>();
  let teams: Team[];
  if (saved?.teams?.length) {
    teams = saved.teams.map((t) => ({
      ...t,
      players: t.players.filter((k) => byKey.has(k) && !seen.has(k) && (seen.add(k), true)),
    }));
  } else {
    teams = Array.from({ length: teamsNeeded(players.length) }, (_, i) => newTeam(i));
  }
  placeGroups(teams, players, new Set(saved?.seen ?? []));
  const roles: Record<string, Role> = {};
  for (const t of teams) {
    for (const k of t.players) if (saved?.roles?.[k]) roles[k] = saved.roles[k];
    assignRoles(t.players, byKey, roles);
  }
  return { v: 1, teams, roles, seen: players.map((p) => p.key) };
}

// ---------------------------------------------------------------------------
// Auto-balance
// ---------------------------------------------------------------------------
const SCARCITY: PlayerPosition[] = ["setter", "opposite", "middle", "libero", "outside", "any"];

/**
 * Rebuilds the teams from scratch: groups that asked to play together stay together, every team
 * gets as close to S / M M / R / L L as the players allow, and average skill is evened out.
 */
export function autoBalance(current: TeamsState, players: TeamPlayer[]): TeamsState {
  if (players.length === 0) return current;
  const count = Math.max(teamsNeeded(players.length), current.teams.length);
  const teams: Team[] = Array.from({ length: count }, (_, i) => ({ ...(current.teams[i] ?? newTeam(i, current.teams)), players: [] }));
  const byKey = new Map(players.map((p) => [p.key, p]));
  const target = Math.ceil(players.length / count);
  const globalAvg = averageSkill(players);

  // Units: a same-team group moves as one; everyone else is on their own.
  const units: TeamPlayer[][] = [];
  const groups = new Map<string, TeamPlayer[]>();
  for (const p of players) {
    if (p.sameTeam) groups.set(p.registrationId, [...(groups.get(p.registrationId) ?? []), p]);
    else units.push([p]);
  }
  units.push(...groups.values());
  units.sort(
    (a, b) =>
      b.length - a.length ||
      SCARCITY.indexOf(a[0].position) - SCARCITY.indexOf(b[0].position) ||
      SKILL_POINTS[b[0].skill] - SKILL_POINTS[a[0].skill],
  );

  const members = (t: Team) => t.players.map((k) => byKey.get(k)!);
  const cost = (t: Team, add: TeamPlayer[]) => {
    const after = [...members(t), ...add];
    const overflow = Math.max(0, after.length - target);
    const fitGain = missingSpots(members(t)) - missingSpots(after);
    const skillPull = Math.abs(averageSkill(after) - globalAvg) * (after.length / target);
    return overflow * 1000 + after.length * 8 - fitGain * 40 + skillPull * 25;
  };
  for (const unit of units) {
    const best = teams.reduce((a, b) => (cost(b, unit) < cost(a, unit) ? b : a));
    best.players.push(...unit.map((p) => p.key));
  }

  // Polish: swap solo players between teams while it improves positions and skill spread.
  const score = () =>
    teams.reduce((n, t) => {
      const m = members(t);
      return n + missingSpots(m) * 100 + (m.length ? (averageSkill(m) - globalAvg) ** 2 * 60 : 0);
    }, 0);
  const movable = (k: string) => !byKey.get(k)!.sameTeam;
  let best = score();
  for (let round = 0; round < 4; round++) {
    let improved = false;
    for (let a = 0; a < teams.length; a++)
      for (let b = a + 1; b < teams.length; b++)
        for (let i = 0; i < teams[a].players.length; i++)
          for (let j = 0; j < teams[b].players.length; j++) {
            const ka = teams[a].players[i];
            const kb = teams[b].players[j];
            if (!movable(ka) || !movable(kb)) continue;
            teams[a].players[i] = kb;
            teams[b].players[j] = ka;
            const s = score();
            if (s < best - 1e-9) {
              best = s;
              improved = true;
            } else {
              teams[a].players[i] = ka;
              teams[b].players[j] = kb;
            }
          }
    if (!improved) break;
  }

  const roles: Record<string, Role> = {};
  for (const t of teams) assignRoles(t.players, byKey, roles);
  return { v: 1, teams, roles, seen: players.map((p) => p.key) };
}

// ---------------------------------------------------------------------------
// Sharing
// ---------------------------------------------------------------------------
export function groupChatText(title: string, state: TeamsState, players: TeamPlayer[]) {
  const byKey = new Map(players.map((p) => [p.key, p]));
  const lines = [title, ""];
  for (const t of state.teams) {
    const { slots, extras } = teamLayout(t.players.filter((k) => byKey.has(k)), state.roles);
    const ordered = [...slots.flatMap((s) => (s.key ? [s.key] : [])), ...extras];
    if (ordered.length === 0) continue;
    lines.push(`${t.name} (${ordered.length})`);
    for (const k of ordered) lines.push(`- ${byKey.get(k)!.name} (${state.roles[k] ?? "?"})`);
    lines.push("");
  }
  const placed = new Set(state.teams.flatMap((t) => t.players));
  const waiting = players.filter((p) => !placed.has(p.key));
  if (waiting.length) lines.push(`Not on a team yet: ${waiting.map((p) => p.name).join(", ")}`);
  lines.push("S setter · M middle · L left side · R right side · LIB libero");
  return lines.join("\n").trim();
}

export function skillLabel(p: TeamPlayer) {
  return `${SKILL_LABELS[p.skill]}${p.withName ? ` · with ${p.withName}` : ""}`;
}

/** Validates a TeamsState sent from the browser or loaded from the database. Returns a clean copy or an error. */
export function parseTeamsState(input: unknown): TeamsState | { error: string } {
  const raw = input as Partial<TeamsState> | null;
  if (!raw || raw.v !== 1 || !Array.isArray(raw.teams)) return { error: "Invalid teams." };
  if (raw.teams.length > MAX_TEAMS) return { error: `You can have up to ${MAX_TEAMS} teams.` };
  const seen = new Set<string>();
  const teams: Team[] = [];
  for (const t of raw.teams) {
    if (!t || typeof t.id !== "string" || !/^[a-z0-9]{1,40}$/i.test(t.id)) return { error: "Invalid team." };
    const name = String(t.name ?? "").trim().slice(0, MAX_TEAM_NAME) || `Team ${teams.length + 1}`;
    if (!Array.isArray(t.players) || t.players.length > 60) return { error: "Invalid team." };
    for (const k of t.players) {
      if (typeof k !== "string" || !PLAYER_KEY.test(k) || seen.has(k)) return { error: "Invalid player on a team." };
      seen.add(k);
    }
    teams.push({ id: t.id, name, players: [...t.players] });
  }
  const roles: Record<string, Role> = {};
  if (raw.roles && typeof raw.roles === "object")
    for (const [k, r] of Object.entries(raw.roles)) if (seen.has(k) && ROLES.includes(r as Role)) roles[k] = r as Role;
  const known = Array.isArray(raw.seen) ? raw.seen.filter((k): k is string => typeof k === "string" && PLAYER_KEY.test(k)).slice(0, 500) : [];
  return { v: 1, teams, roles, seen: known };
}
