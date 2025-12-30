import { useEffect } from "react";
import { useIDE } from "@/IDEContext";

// IDE Keyboard Shortcuts
export default function IDEKeyboardShortcuts() {
  const {
    setShowFileExplorer,
    setShowTerminal,
    setShowExtensions,
    setActivePanel,
  } = useIDE();

  useEffect(() => {
    const handleKeyDown = (e) => {
      // Check for Ctrl/Cmd key
      const isMod = e.metaKey || e.ctrlKey;

      if (!isMod) return;

      // Ctrl+Shift+E - Toggle File Explorer
      if (e.shiftKey && e.key === "E") {
        e.preventDefault();
        setActivePanel("explorer");
        setShowFileExplorer((prev) => !prev);
      }

      // Ctrl+Shift+X - Toggle Extensions
      if (e.shiftKey && e.key === "X") {
        e.preventDefault();
        setActivePanel("extensions");
        setShowExtensions((prev) => !prev);
      }

      // Ctrl+Shift+F - Toggle Search
      if (e.shiftKey && e.key === "F") {
        e.preventDefault();
        setActivePanel("search");
      }

      // Ctrl+` - Toggle Terminal
      if (e.key === "`") {
        e.preventDefault();
        setShowTerminal((prev) => !prev);
      }

      // Ctrl+B - Toggle Sidebar
      if (e.key === "b") {
        e.preventDefault();
        setShowFileExplorer((prev) => !prev);
      }

      // Ctrl+P - Quick Open (placeholder)
      if (e.key === "p" && !e.shiftKey) {
        e.preventDefault();
        console.log("Quick Open - Coming soon");
      }

      // Ctrl+Shift+P - Command Palette (placeholder)
      if (e.shiftKey && e.key === "P") {
        e.preventDefault();
        console.log("Command Palette - Coming soon");
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [setShowFileExplorer, setShowTerminal, setShowExtensions, setActivePanel]);

  return null;
}
