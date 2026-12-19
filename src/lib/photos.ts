/**
 * Photos from Kinetix drop-ins, served from public/photos (made by scripts/process-photos.mjs).
 * `focus` is the CSS object-position that keeps the action in frame when a photo is cropped.
 */
export type PhotoName = "spike-nation" | "block-pakmen" | "jump-serve" | "spike-pakmen" | "attack-21" | "hit-court";

export const PHOTOS: Record<PhotoName, { alt: string; width: number; height: number; focus: string }> = {
  "spike-nation": { alt: "A player leaps high to spike the ball at the net during a Kinetix drop-in", width: 638, height: 956, focus: "62% 45%" },
  "block-pakmen": { alt: "A hitter attacks over the net as two players go up to block", width: 638, height: 956, focus: "50% 40%" },
  "jump-serve": { alt: "A player in mid-air hitting a jump serve", width: 638, height: 956, focus: "55% 40%" },
  "spike-pakmen": { alt: "A player swings at the ball in front of the Pakmen wall as the other team reads the play", width: 638, height: 956, focus: "45% 45%" },
  "attack-21": { alt: "Number 21 jumps to attack the ball on a wooden court", width: 638, height: 956, focus: "50% 35%" },
  "hit-court": { alt: "A player swings at the ball while teammates watch on the court", width: 638, height: 956, focus: "50% 40%" },
};

/** Order used by the "From the court" strip. */
export const GALLERY: PhotoName[] = ["spike-pakmen", "jump-serve", "block-pakmen", "attack-21", "hit-court", "spike-nation"];
