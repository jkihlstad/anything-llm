// IDE Components exports
export { default as IDELayout } from "./IDELayout";
export { default as ActivityBar } from "./ActivityBar";
export { default as FileExplorer } from "./FileExplorer";
export { default as CodeEditor } from "./CodeEditor";
export { default as TerminalPanel } from "./TerminalPanel";
export { default as ExtensionsPanel } from "./ExtensionsPanel";
export { default as StatusBar } from "./StatusBar";
export { default as CommandPalette } from "./CommandPalette";
export { default as IDEKeyboardShortcuts } from "./KeyboardShortcuts";

// Extension system exports
export {
  EXTENSION_CATEGORIES,
  ACTIVATION_EVENTS,
  CONTRIBUTION_POINTS,
  EXTENSION_STATE,
  DEFAULT_MANIFEST,
  SAMPLE_EXTENSIONS,
  FILE_TYPE_RECOMMENDATIONS,
  ExtensionLoader,
  extensionLoader,
} from "./ExtensionsPanel/extensionTypes";
