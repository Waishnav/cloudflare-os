import { describe, expect, it } from "vitest";
import {
  DEFAULT_GADGET_THEME,
  gadgetAppearanceCssVariables,
  resolveGadgetTheme,
  validateGadgetThemeDefinition,
  validateGadgetThemePolicy,
} from "@gadgets/workshop-shared/theme";

describe("Gadget semantic themes", () => {
  it("accepts the platform default and rejects executable-looking color values", () => {
    expect(() => validateGadgetThemeDefinition(DEFAULT_GADGET_THEME)).not.toThrow();
    expect(() => validateGadgetThemeDefinition({
      ...DEFAULT_GADGET_THEME,
      light: {...DEFAULT_GADGET_THEME.light, primary: "url(https://example.com/x)"},
    })).toThrow(/primary/);
  });

  it("resolves bounded per-Gadget overrides without mutating the user theme", () => {
    const policy = {
      mode: "inherit-with-overrides" as const,
      overrides: {light: {primary: "#123456"}, radius: 4},
    };
    validateGadgetThemePolicy(policy);
    const resolved = resolveGadgetTheme(DEFAULT_GADGET_THEME, policy);
    expect(resolved.light.primary).toBe("#123456");
    expect(resolved.radius).toBe(4);
    expect(DEFAULT_GADGET_THEME.light.primary).not.toBe("#123456");
  });

  it("maps semantic colors and density to a bounded CSS-variable ABI", () => {
    const variables = gadgetAppearanceCssVariables({mode: "dark", theme: DEFAULT_GADGET_THEME});
    expect(variables["--background"]).toBe(DEFAULT_GADGET_THEME.dark.background);
    expect(variables["--radius"]).toBe("10px");
    expect(variables["--density"]).toBe("1");
  });
});
