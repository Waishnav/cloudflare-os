import { describe, expect, it } from "vitest";
import {
  GadgetUiManifestError,
  canonicalGadgetUiSourceBytes,
  collectGadgetUiSourceFiles,
  parseGadgetUiManifest,
} from "@gadgets/workshop-shared/gadget-ui";

describe("Gadget UI source contract", () => {
  it("parses the initial React manifest", () => {
    expect(parseGadgetUiManifest(JSON.stringify({
      version: 1,
      ui: {runtime: "react-v1", entry: "client/App.tsx"},
    }))).toEqual({
      version: 1,
      ui: {runtime: "react-v1", entry: "client/App.tsx"},
    });
  });

  it("rejects source paths that can escape the client tree", () => {
    expect(() => parseGadgetUiManifest(JSON.stringify({
      version: 1,
      ui: {runtime: "react-v1", entry: "client/../server.js"},
    }))).toThrow(GadgetUiManifestError);
  });

  it("accepts bounded Gadget theme overrides in the manifest", () => {
    expect(parseGadgetUiManifest(JSON.stringify({
      version: 1,
      ui: {
        runtime: "react-v1",
        entry: "client/App.tsx",
        theme: {
          mode: "inherit-with-overrides",
          overrides: {light: {primary: "#123456"}, radius: 6},
        },
      },
    })).ui.theme).toEqual({
      mode: "inherit-with-overrides",
      overrides: {light: {primary: "#123456"}, radius: 6},
    });
  });

  it("sorts source files and excludes non-client files", () => {
    expect(collectGadgetUiSourceFiles(new Map([
      ["client/z.ts", "z"],
      ["server.js", "server"],
      ["client/a.tsx", "a"],
    ]))).toEqual([
      {path: "client/a.tsx", content: "a"},
      {path: "client/z.ts", content: "z"},
    ]);
  });

  it("produces canonical source bytes independent of input map order", () => {
    const manifest = parseGadgetUiManifest(JSON.stringify({
      version: 1,
      ui: {runtime: "react-v1", entry: "client/App.tsx"},
    }));
    const left = collectGadgetUiSourceFiles(new Map([
      ["client/App.tsx", "app"],
      ["client/b.ts", "b"],
    ]));
    const right = collectGadgetUiSourceFiles(new Map([
      ["client/b.ts", "b"],
      ["client/App.tsx", "app"],
    ]));

    expect(canonicalGadgetUiSourceBytes(manifest, left))
      .toEqual(canonicalGadgetUiSourceBytes(manifest, right));
  });
});
