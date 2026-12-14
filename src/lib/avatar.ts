// Avatar configuration shared by client and server. Every option list has exactly 5 choices.

export interface AvatarConfig {
  skin: number;
  eyeColor: number;
  expression: number;
  hairColor: number;
  hairStyle: number;
  glasses: number;
  facialHair: number;
  headwear: number;
}

export const SKIN_TONES = ["#FDE3CF", "#F2C29A", "#D59A6C", "#A86B3F", "#6B4227"] as const;
export const SKIN_NAMES = ["Porcelain", "Peach", "Honey", "Caramel", "Cocoa"] as const;

export const EYE_COLORS = ["#5D4037", "#1E88E5", "#2E7D32", "#9E7B45", "#546E7A"] as const;
export const EYE_COLOR_NAMES = ["Brown", "Blue", "Green", "Hazel", "Gray"] as const;

export const EXPRESSIONS = ["Happy smile", "Wink", "Cheeky grin", "Surprised", "Cozy"] as const;

export const HAIR_COLORS = ["#2B1B12", "#6D4C41", "#E3B651", "#B9532B", "#D9D9D9"] as const;
export const HAIR_COLOR_NAMES = ["Black", "Brown", "Blonde", "Ginger", "Silver"] as const;

export const HAIR_STYLES = ["Short", "Wavy bob", "Curly", "Spiky", "Bun & long"] as const;
export const GLASSES = ["None", "Round", "Square", "Sunglasses", "Festive star"] as const;
export const FACIAL_HAIR = ["None", "Mustache", "Goatee", "Full beard", "Stubble"] as const;
export const HEADWEAR = ["None", "Santa hat", "Reindeer antlers", "Elf hat", "Cozy beanie"] as const;

export const AVATAR_KEYS: (keyof AvatarConfig)[] = [
  "skin",
  "eyeColor",
  "expression",
  "hairColor",
  "hairStyle",
  "glasses",
  "facialHair",
  "headwear",
];

export const OPTION_COUNT = 5;

export const DEFAULT_AVATAR: AvatarConfig = {
  skin: 1,
  eyeColor: 0,
  expression: 0,
  hairColor: 1,
  hairStyle: 0,
  glasses: 0,
  facialHair: 0,
  headwear: 1,
};

const pick = () => Math.floor(Math.random() * OPTION_COUNT);

export function randomAvatar(): AvatarConfig {
  return {
    skin: pick(),
    eyeColor: pick(),
    expression: pick(),
    hairColor: pick(),
    hairStyle: pick(),
    // Bias toward fewer accessories so random avatars look cozy, not cluttered.
    glasses: Math.random() < 0.55 ? 0 : pick(),
    facialHair: Math.random() < 0.65 ? 0 : pick(),
    headwear: pick(),
  };
}

/** Coerce untrusted input into a valid AvatarConfig (each field an integer 0..4). */
export function sanitizeAvatar(input: unknown): AvatarConfig {
  const src = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const out = { ...DEFAULT_AVATAR };
  for (const key of AVATAR_KEYS) {
    const v = Number(src[key]);
    if (Number.isInteger(v) && v >= 0 && v < OPTION_COUNT) out[key] = v;
  }
  return out;
}
