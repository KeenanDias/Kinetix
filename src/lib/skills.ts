import type { SkillLevel } from "./types";

/**
 * What each skill level means at Kinetix. One source for the /rules page and the rules box on
 * every register page, so they never disagree. Edit the wording here.
 */
export type SkillGuide = {
  /** One line, shown on the register page. */
  summary: string;
  /** Who it's for. */
  who: string;
  /** Things every player at this level must be able to do. */
  must: string[];
  /** The team system played at this level. */
  system: string;
};

export const SKILL_GUIDE: Record<SkillLevel, SkillGuide> = {
  beginner: {
    summary: "New to the game or rusty. Focus is on learning, keeping rallies going and having fun.",
    who: "New players, returning players and anyone still learning the basics.",
    must: [
      "Know the basic rules: rally scoring, three touches per side, no touching the net",
      "Get most serves over, underhand is fine",
      "Try to pass (bump) and set the ball instead of hitting it straight back over",
      "Rotate clockwise when your team wins the serve back",
    ],
    system: "No set system needed. Everyone rotates through every position, and the host will help you learn where to stand.",
  },
  intermediate: {
    summary: "Consistent serving and passing, plays bump-set-hit, and a 5-1 rotation is mandatory.",
    who: "Players who have played regularly (rec leagues, school, lots of drop-ins) and can keep a rally organized.",
    must: [
      "Serve in consistently (most of your serves, overhand preferred)",
      "Receive serve and pass to the setter's area consistently",
      "Play three touches: pass, set, attack",
      "Know the 5-1 rotation and where to stand in serve receive and defense (mandatory)",
      "Call the ball and talk to your teammates",
    ],
    system: "5-1 is mandatory: one setter, five hitters. Teams set up a 5-1 before the first serve.",
  },
  intermediate_plus: {
    summary: "Controlled overhand serve, can pass a hard-driven ball, comfortable running a 5-1 with transitions.",
    who: "Strong rec and competitive league players who want faster, more organized games.",
    must: [
      "Overhand serve with control (float or topspin), rarely missing",
      "Pass hard-driven serves and attacks to target",
      "Run a 5-1 smoothly, including transition from defense to attack",
      "Approach and attack with purpose, and block with proper footwork",
      "Know your base positions and cover your hitters",
    ],
    system: "5-1 is mandatory, with switching to front-row and back-row positions after the serve.",
  },
  advanced: {
    summary: "Competitive club or varsity level. Fast-paced play, specialized positions, strong reads and attacks.",
    who: "Current or former club, college or varsity players.",
    must: [
      "Aggressive serving (jump float or jump topspin) with a low error rate",
      "Consistent serve receive and dig against hard attacks",
      "Play a specialized position (setter, outside, opposite, middle, libero)",
      "Run quick sets and combination plays, read the opposing setter and block",
      "Know the overlap rules and the libero rules",
    ],
    system: "5-1 at game speed, with full position specialization and a libero where available.",
  },
};

export const SKILL_ORDER: SkillLevel[] = ["beginner", "intermediate", "intermediate_plus", "advanced"];
