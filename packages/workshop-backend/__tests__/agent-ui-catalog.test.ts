import { describe, expect, it } from "vitest";
import { getGadgetUiCatalogEntry, searchGadgetUiCatalog } from "@gadgets/ui/catalog";

describe("agent Gadget UI catalog", () => {
  it("finds data-table and dashboard vocabulary by intent", () => {
    expect(searchGadgetUiCatalog("admin table").map(entry => entry.id))
      .toEqual(expect.arrayContaining(["DataTable", "admin-shell"]));
  });

  it("describes stable imports without exposing package-manager setup", () => {
    const button = getGadgetUiCatalogEntry("button");
    expect(button?.kind).toBe("primitive");
    expect(button?.source).toBe("shadcn/new-york-v4");
    expect(button?.example).toContain('from "@gadgets/ui"');
    expect(button?.example).not.toContain("npm install");
  });

  it("teaches the agent shadcn's composed Dialog and Select APIs", () => {
    expect(getGadgetUiCatalogEntry("dialog")?.example).toContain("DialogContent");
    expect(getGadgetUiCatalogEntry("select")?.example).toContain("SelectItem");
  });
});
