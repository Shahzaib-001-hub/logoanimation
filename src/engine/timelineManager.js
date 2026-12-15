// Deterministic easing & timeline math for 60fps preview and frame-exact export

export const EASINGS = {
  linear: (t) => t,
  power2Out: (t) => 1 - Math.pow(1 - t, 2),
  power2InOut: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
  power3Out: (t) => 1 - Math.pow(1 - t, 3),
  power4Out: (t) => 1 - Math.pow(1 - t, 4),
  sineInOut: (t) => -(Math.cos(Math.PI * t) - 1) / 2,
  backOut: (t) => {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  },
  elasticOut: (t) => {
    if (t === 0 || t === 1) return t;
    const c4 = (2 * Math.PI) / 3;
    return Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * c4) + 1;
  },
  bounceOut: (t) => {
    const n1 = 7.5625;
    const d1 = 2.75;
    if (t < 1 / d1) {
      return n1 * t * t;
    } else if (t < 2 / d1) {
      return n1 * (t -= 1.5 / d1) * t + 0.75;
    } else if (t < 2.5 / d1) {
      return n1 * (t -= 2.25 / d1) * t + 0.9375;
    } else {
      return n1 * (t -= 2.625 / d1) * t + 0.984375;
    }
  },
};

export function applyDirection(rawProgress, direction = "normal") {
  const p = Math.min(Math.max(rawProgress, 0), 1);
  if (direction === "reverse") {
    return 1 - p;
  }
  if (direction === "alternate") {
    return p < 0.5 ? p * 2 : (1 - p) * 2;
  }
  return p;
}

// Deterministic pseudo-random generator for reproducible particle/glitch/shatter frames
export function seededRandom(seed) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}
