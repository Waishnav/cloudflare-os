import type { RpcTarget } from "capnweb";

/** The complete appearance state sent from Workshop to a sandboxed gatekeeper app. */
export interface GatekeeperAppTheme {
  /** The concrete light or dark mode resolved by Workshop. */
  mode: "light" | "dark";
  /** The deployment accent seed, or null to use the app's base palette. */
  accentColor: string | null;
}

/** A sandboxed gatekeeper app capability that receives complete appearance updates. */
export interface GatekeeperAppThemeReceiver extends RpcTarget {
  /** Applies the latest Workshop appearance state. */
  setTheme(theme: GatekeeperAppTheme): void;
}

/** Semantic color slots exposed to generated Gadget UIs. */
export const GADGET_THEME_COLORS = [
  "background", "foreground", "card", "card-foreground", "popover", "popover-foreground",
  "primary", "primary-foreground", "secondary", "secondary-foreground", "muted",
  "muted-foreground", "accent", "accent-foreground", "destructive", "border", "input", "ring",
  "chart-1", "chart-2", "chart-3", "chart-4", "chart-5", "sidebar", "sidebar-foreground",
  "sidebar-primary", "sidebar-primary-foreground", "sidebar-accent", "sidebar-accent-foreground",
  "sidebar-border", "sidebar-ring",
] as const;

/** One semantic color slot in the Gadget theme ABI. */
export type GadgetThemeColor = typeof GADGET_THEME_COLORS[number];

/** Complete semantic palette for one concrete light/dark mode. */
export type GadgetThemePalette = Record<GadgetThemeColor, string>;

/** Density presets supported by platform-owned Gadget UI primitives. */
export type GadgetThemeDensity = "compact" | "normal" | "comfortable";

/** Versioned, non-executable visual theme shared by generated Gadget UIs. */
export interface GadgetThemeDefinition {
  /** Theme schema version. */
  version: 1;
  /** Semantic colors used when the viewer resolves to light mode. */
  light: GadgetThemePalette;
  /** Semantic colors used when the viewer resolves to dark mode. */
  dark: GadgetThemePalette;
  /** Corner radius in pixels, constrained by `validateGadgetThemeDefinition()`. */
  radius: number;
  /** Component spacing density. */
  density: GadgetThemeDensity;
}

/** Bounded subset of a theme that one Gadget may override while still inheriting user appearance. */
export interface GadgetThemeOverrides {
  /** Light-mode semantic color overrides. */
  light?: Partial<GadgetThemePalette>;
  /** Dark-mode semantic color overrides. */
  dark?: Partial<GadgetThemePalette>;
  /** Optional corner-radius override in pixels. */
  radius?: number;
  /** Optional component-density override. */
  density?: GadgetThemeDensity;
}

/** How a Gadget selects its theme relative to the viewer's preferred Gadget theme. */
export type GadgetThemePolicy =
  | { mode: "inherit" }
  | { mode: "inherit-with-overrides"; overrides: GadgetThemeOverrides }
  | { mode: "fixed"; theme: GadgetThemeDefinition };

/** Concrete Gadget appearance sent into a sandbox. */
export interface GadgetAppearance {
  /** Concrete viewer mode after resolving light/dark/system outside the sandbox. */
  mode: "light" | "dark";
  /** Fully resolved semantic theme. */
  theme: GadgetThemeDefinition;
}

const DEFAULT_LIGHT_GADGET_PALETTE: GadgetThemePalette = {
  "background": "#ffffff", "foreground": "#09090b", "card": "#ffffff",
  "card-foreground": "#09090b", "popover": "#ffffff", "popover-foreground": "#09090b",
  "primary": "#ff4801", "primary-foreground": "#ffffff", "secondary": "#f4f4f5",
  "secondary-foreground": "#18181b", "muted": "#f4f4f5", "muted-foreground": "#71717a",
  "accent": "#f4f4f5", "accent-foreground": "#18181b", "destructive": "#dc2626",
  "border": "#e4e4e7", "input": "#e4e4e7", "ring": "#ff4801", "chart-1": "#e76e50",
  "chart-2": "#2a9d90", "chart-3": "#274754", "chart-4": "#e8c468", "chart-5": "#f4a462",
  "sidebar": "#fafafa", "sidebar-foreground": "#09090b", "sidebar-primary": "#ff4801",
  "sidebar-primary-foreground": "#ffffff", "sidebar-accent": "#f4f4f5",
  "sidebar-accent-foreground": "#18181b", "sidebar-border": "#e4e4e7", "sidebar-ring": "#ff4801",
};

const DEFAULT_DARK_GADGET_PALETTE: GadgetThemePalette = {
  "background": "#09090b", "foreground": "#fafafa", "card": "#18181b",
  "card-foreground": "#fafafa", "popover": "#18181b", "popover-foreground": "#fafafa",
  "primary": "#ff6a2f", "primary-foreground": "#18181b", "secondary": "#27272a",
  "secondary-foreground": "#fafafa", "muted": "#27272a", "muted-foreground": "#a1a1aa",
  "accent": "#27272a", "accent-foreground": "#fafafa", "destructive": "#ef4444",
  "border": "#3f3f46", "input": "#3f3f46", "ring": "#ff6a2f", "chart-1": "#8ab4f8",
  "chart-2": "#57c7a5", "chart-3": "#f0c674", "chart-4": "#c792ea", "chart-5": "#f78c6c",
  "sidebar": "#18181b", "sidebar-foreground": "#fafafa", "sidebar-primary": "#ff6a2f",
  "sidebar-primary-foreground": "#18181b", "sidebar-accent": "#27272a",
  "sidebar-accent-foreground": "#fafafa", "sidebar-border": "#3f3f46", "sidebar-ring": "#ff6a2f",
};

/** Default semantic theme used when the viewer has not customized generated Gadget appearance. */
export const DEFAULT_GADGET_THEME: GadgetThemeDefinition = {
  version: 1,
  light: DEFAULT_LIGHT_GADGET_PALETTE,
  dark: DEFAULT_DARK_GADGET_PALETTE,
  radius: 10,
  density: "normal",
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isSafeThemeColor(value: unknown): value is string {
  return typeof value === "string" && /^#[0-9a-fA-F]{6}$/.test(value);
}

function validatePalette(value: unknown, partial: boolean): void {
  if (!isRecord(value)) throw new Error("Gadget theme palette must be an object.");
  for (const [key, color] of Object.entries(value)) {
    if (!(GADGET_THEME_COLORS as readonly string[]).includes(key) || !isSafeThemeColor(color)) {
      throw new Error(`Invalid Gadget theme color: ${key}`);
    }
  }
  if (!partial) {
    for (const key of GADGET_THEME_COLORS) {
      if (!isSafeThemeColor(value[key])) throw new Error(`Missing Gadget theme color: ${key}`);
    }
  }
}

/** Validate semantic theme data before it is persisted or interpolated into sandbox CSS. */
export function validateGadgetThemeDefinition(value: unknown): asserts value is GadgetThemeDefinition {
  if (!isRecord(value) || value.version !== 1) throw new Error("Unsupported Gadget theme version.");
  validatePalette(value.light, false);
  validatePalette(value.dark, false);
  if (typeof value.radius !== "number" || !Number.isFinite(value.radius) || value.radius < 0 || value.radius > 32) {
    throw new Error("Gadget theme radius must be between 0 and 32 pixels.");
  }
  if (value.density !== "compact" && value.density !== "normal" && value.density !== "comfortable") {
    throw new Error("Invalid Gadget theme density.");
  }
}

/** Validate a Gadget's manifest-owned theme inheritance/fixed-theme policy. */
export function validateGadgetThemePolicy(value: unknown): asserts value is GadgetThemePolicy {
  if (!isRecord(value) || typeof value.mode !== "string") throw new Error("Invalid Gadget theme policy.");
  if (value.mode === "inherit") return;
  if (value.mode === "fixed") {
    validateGadgetThemeDefinition(value.theme);
    return;
  }
  if (value.mode !== "inherit-with-overrides" || !isRecord(value.overrides)) {
    throw new Error("Invalid Gadget theme policy mode.");
  }
  const overrides = value.overrides;
  if (overrides.light !== undefined) validatePalette(overrides.light, true);
  if (overrides.dark !== undefined) validatePalette(overrides.dark, true);
  if (overrides.radius !== undefined &&
      (typeof overrides.radius !== "number" || !Number.isFinite(overrides.radius) ||
       overrides.radius < 0 || overrides.radius > 32)) {
    throw new Error("Gadget theme override radius must be between 0 and 32 pixels.");
  }
  if (overrides.density !== undefined && overrides.density !== "compact" &&
      overrides.density !== "normal" && overrides.density !== "comfortable") {
    throw new Error("Invalid Gadget theme override density.");
  }
}

/** Resolve a Gadget's theme policy against the viewer's preferred generated-app theme. */
export function resolveGadgetTheme(base: GadgetThemeDefinition, policy: GadgetThemePolicy): GadgetThemeDefinition {
  if (policy.mode === "fixed") return policy.theme;
  if (policy.mode === "inherit") return base;
  return {
    version: 1,
    light: {...base.light, ...policy.overrides.light},
    dark: {...base.dark, ...policy.overrides.dark},
    radius: policy.overrides.radius ?? base.radius,
    density: policy.overrides.density ?? base.density,
  };
}

/** Convert a resolved Gadget appearance into the bounded CSS-variable ABI consumed by UI code. */
export function gadgetAppearanceCssVariables(appearance: GadgetAppearance): Record<string, string> {
  const palette = appearance.mode === "dark" ? appearance.theme.dark : appearance.theme.light;
  const density = appearance.theme.density === "compact" ? "0.875" :
    appearance.theme.density === "comfortable" ? "1.125" : "1";
  return {
    ...Object.fromEntries(Object.entries(palette).map(([key, value]) => [`--${key}`, value])),
    "--radius": `${appearance.theme.radius}px`,
    "--density": density,
  };
}

interface StylePropertyTarget {
  removeProperty(name: string): unknown;
  setProperty(name: string, value: string): unknown;
}

function accentVariables(seed: string): Record<string, string> {
  return {
    "--color-kumo-brand": `light-dark(${seed}, oklch(from ${seed} 0.45 c h))`,
    "--color-kumo-brand-hover": `light-dark(oklch(from ${seed} calc(l - 0.06) c h), oklch(from ${seed} 0.38 c h))`,
    "--color-accent-100": `light-dark(${seed}, oklch(from ${seed} 0.45 c h))`,
    "--color-accent-200": `light-dark(oklch(from ${seed} calc(l + 0.08) c h), oklch(from ${seed} 0.76 c h))`,
    "--text-color-kumo-brand": `light-dark(${seed}, oklch(from ${seed} 0.76 c h))`,
    "--text-color-kumo-link": `light-dark(${seed}, oklch(from ${seed} 0.76 c h))`,
    "--color-selection-bg": `light-dark(oklch(from ${seed} 0.94 calc(c * 0.35) h), oklch(from ${seed} 0.28 calc(c * 0.45) h))`,
    "--color-selection-text": `light-dark(oklch(from ${seed} calc(l - 0.06) c h), oklch(0.97 0.006 285))`,
  };
}

const accentVariableNames = Object.keys(accentVariables("#000"));

function isHexColor(value: unknown): value is string {
  return typeof value === "string" && /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(value);
}

/** Applies an accent seed, or clears the overrides when the seed is invalid or empty. */
export function applyAccentColor(
  target: StylePropertyTarget,
  color: string | null | undefined,
): void {
  if (!color || !isHexColor(color)) {
    for (const name of accentVariableNames) target.removeProperty(name);
    return;
  }

  for (const [name, value] of Object.entries(accentVariables(color))) {
    target.setProperty(name, value);
  }
}
