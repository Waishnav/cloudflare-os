import { validateGadgetThemePolicy, type GadgetThemePolicy } from "./theme.js";

/** Maximum number of source files a manifest-based Gadget UI may expose to the browser compiler. */
export const MAX_GADGET_UI_SOURCE_FILES = 128;

/** Maximum aggregate UTF-8 source size for one manifest-based Gadget UI. */
export const MAX_GADGET_UI_SOURCE_BYTES = 1_000_000;

/** The first versioned browser runtime understood by manifest-based Gadget UIs. */
export type GadgetUiRuntime = "react-v1";

/** One source file supplied to the browser-side Gadget UI compiler. */
export interface GadgetUiSourceFile {
  /** Workspace-relative path. UI source is restricted to the `client/` subtree. */
  path: string;
  /** UTF-8 source text. */
  content: string;
}

/** Version-one manifest for a source-based Gadget UI. */
export interface GadgetUiManifestV1 {
  /** Manifest schema version. */
  version: 1;
  /** Browser UI configuration. */
  ui: {
    /** Versioned platform runtime used to compile and render this UI. */
    runtime: GadgetUiRuntime;
    /** Entry module under `client/`. */
    entry: string;
    /** Appearance policy. Omitted means `inherit`. */
    theme?: GadgetThemePolicy;
  };
}

/** A Gadget UI manifest understood by this deployment. */
export type GadgetUiManifest = GadgetUiManifestV1;

/** Legacy UI payload: raw JavaScript executed with the historical Gadget sandbox bootstrap. */
export interface LegacyUiBundle {
  /** Discriminator for the original `client.js` contract. */
  kind: "javascript-v1";
  /** Raw JavaScript to execute in the Gadget iframe. */
  jsCode: string;
}

/** Source payload compiled in the browser before it is executed in the Gadget sandbox. */
export interface SourceUiBundle {
  /** Discriminator for the first source-based UI contract. */
  kind: "source-v1";
  /** Versioned platform runtime selected by the manifest. */
  runtime: GadgetUiRuntime;
  /** Entry module path, guaranteed to be present in `files`. */
  entrypoint: string;
  /** Validated source files under `client/`, sorted by path. */
  files: GadgetUiSourceFile[];
  /** Manifest-owned appearance policy resolved against the viewer's Gadget theme by the host. */
  themePolicy: GadgetThemePolicy;
  /** SHA-256 of the canonical manifest/runtime/entry/source payload. */
  sourceHash: string;
}

/** Everything the Workshop needs to prepare a Gadget's sandboxed browser UI. */
export type UiBundle = LegacyUiBundle | SourceUiBundle;

/** Error thrown when a source-based Gadget UI manifest or source tree is invalid. */
export class GadgetUiManifestError extends Error {
  /** Create a validation error suitable for surfacing as a Gadget build failure. */
  constructor(message: string) {
    super(message);
    this.name = "GadgetUiManifestError";
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Return whether a path is a valid source module under the Gadget `client/` subtree. */
export function isGadgetUiSourcePath(path: string): boolean {
  if (!path.startsWith("client/") || path.endsWith("/") || path.includes("\\")) return false;
  const segments = path.split("/");
  return segments.every(segment => segment.length > 0 && segment !== "." && segment !== "..");
}

/** Parse and validate the JSON text stored in a Gadget's `gadget.json`. */
export function parseGadgetUiManifest(text: string): GadgetUiManifest {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch (error) {
    throw new GadgetUiManifestError(
      `gadget.json is not valid JSON: ${error instanceof Error ? error.message : String(error)}`,
    );
  }

  if (!isRecord(value) || value.version !== 1 || !isRecord(value.ui)) {
    throw new GadgetUiManifestError("gadget.json must contain version: 1 and a ui object.");
  }
  if (value.ui.runtime !== "react-v1") {
    throw new GadgetUiManifestError("gadget.json ui.runtime must be \"react-v1\".");
  }
  if (typeof value.ui.entry !== "string" || !isGadgetUiSourcePath(value.ui.entry)) {
    throw new GadgetUiManifestError("gadget.json ui.entry must name a file under client/.");
  }
  if (value.ui.theme !== undefined) {
    try {
      validateGadgetThemePolicy(value.ui.theme);
    } catch (error) {
      throw new GadgetUiManifestError(
        `Invalid gadget.json ui.theme: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  return {
    version: 1,
    ui: {
      runtime: "react-v1",
      entry: value.ui.entry,
      ...(value.ui.theme === undefined ? {} : {theme: value.ui.theme}),
    },
  };
}

/**
 * Validate and canonicalize the `client/` files supplied by a source-based Gadget UI.
 *
 * The returned list is sorted so the server and browser can use it as stable build input.
 */
export function collectGadgetUiSourceFiles(files: ReadonlyMap<string, string>): GadgetUiSourceFile[] {
  const result = [...files]
    .filter(([path]) => path.startsWith("client/"))
    .map(([path, content]) => {
      if (!isGadgetUiSourcePath(path)) {
        throw new GadgetUiManifestError(`Invalid Gadget UI source path: ${path}`);
      }
      return {path, content};
    })
    .sort((a, b) => a.path.localeCompare(b.path));

  if (result.length > MAX_GADGET_UI_SOURCE_FILES) {
    throw new GadgetUiManifestError(
      `Gadget UI has ${result.length} source files; maximum is ${MAX_GADGET_UI_SOURCE_FILES}.`,
    );
  }

  const encoder = new TextEncoder();
  const totalBytes = result.reduce((total, file) => total + encoder.encode(file.content).byteLength, 0);
  if (totalBytes > MAX_GADGET_UI_SOURCE_BYTES) {
    throw new GadgetUiManifestError(
      `Gadget UI source is ${totalBytes} bytes; maximum is ${MAX_GADGET_UI_SOURCE_BYTES}.`,
    );
  }

  return result;
}

/** Return canonical bytes used to derive `SourceUiBundle.sourceHash`. */
export function canonicalGadgetUiSourceBytes(
  manifest: GadgetUiManifest,
  files: readonly GadgetUiSourceFile[],
): Uint8Array {
  return new TextEncoder().encode(JSON.stringify({
    version: manifest.version,
    runtime: manifest.ui.runtime,
    entrypoint: manifest.ui.entry,
    themePolicy: manifest.ui.theme ?? {mode: "inherit"},
    files: files.map(file => [file.path, file.content]),
  }));
}
