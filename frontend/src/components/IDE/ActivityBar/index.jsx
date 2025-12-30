import React from "react";
import {
  Files,
  MagnifyingGlass,
  Plug,
  Terminal,
  Gear,
} from "@phosphor-icons/react";
import { useIDE } from "@/IDEContext";
import { Tooltip } from "react-tooltip";

const ACTIVITY_ITEMS = [
  { id: "explorer", icon: Files, label: "Explorer", shortcut: "Ctrl+Shift+E" },
  { id: "search", icon: MagnifyingGlass, label: "Search", shortcut: "Ctrl+Shift+F" },
  { id: "extensions", icon: Plug, label: "Extensions", shortcut: "Ctrl+Shift+X" },
];

export default function ActivityBar() {
  const {
    activePanel,
    setActivePanel,
    showTerminal,
    setShowTerminal,
    setShowFileExplorer,
    setShowExtensions,
  } = useIDE();

  const handlePanelClick = (panelId) => {
    if (activePanel === panelId) {
      // Toggle panel visibility if clicking the active panel
      if (panelId === "explorer") {
        setShowFileExplorer((prev) => !prev);
      } else if (panelId === "extensions") {
        setShowExtensions((prev) => !prev);
      }
    } else {
      // Switch to the new panel
      setActivePanel(panelId);
      if (panelId === "explorer") {
        setShowFileExplorer(true);
        setShowExtensions(false);
      } else if (panelId === "extensions") {
        setShowExtensions(true);
        setShowFileExplorer(false);
      }
    }
  };

  return (
    <div className="w-12 bg-theme-bg-primary border-r border-theme-sidebar-border flex flex-col items-center py-2">
      {/* Top activity items */}
      <div className="flex flex-col items-center gap-1">
        {ACTIVITY_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activePanel === item.id;

          return (
            <button
              key={item.id}
              onClick={() => handlePanelClick(item.id)}
              data-tooltip-id="activity-tooltip"
              data-tooltip-content={`${item.label} (${item.shortcut})`}
              className={`
                w-10 h-10 flex items-center justify-center rounded-md
                transition-all duration-200
                ${isActive
                  ? "bg-theme-bg-secondary text-theme-text-primary border-l-2 border-blue-500"
                  : "text-theme-text-secondary hover:text-theme-text-primary hover:bg-theme-bg-secondary/50"
                }
              `}
            >
              <Icon size={22} weight={isActive ? "fill" : "regular"} />
            </button>
          );
        })}
      </div>

      {/* Spacer */}
      <div className="flex-grow" />

      {/* Bottom items */}
      <div className="flex flex-col items-center gap-1">
        <button
          onClick={() => setShowTerminal((prev) => !prev)}
          data-tooltip-id="activity-tooltip"
          data-tooltip-content={`Terminal (Ctrl+\`)`}
          className={`
            w-10 h-10 flex items-center justify-center rounded-md
            transition-all duration-200
            ${showTerminal
              ? "bg-theme-bg-secondary text-theme-text-primary"
              : "text-theme-text-secondary hover:text-theme-text-primary hover:bg-theme-bg-secondary/50"
            }
          `}
        >
          <Terminal size={22} weight={showTerminal ? "fill" : "regular"} />
        </button>

        <button
          data-tooltip-id="activity-tooltip"
          data-tooltip-content="Settings"
          className="w-10 h-10 flex items-center justify-center rounded-md text-theme-text-secondary hover:text-theme-text-primary hover:bg-theme-bg-secondary/50 transition-all duration-200"
        >
          <Gear size={22} />
        </button>
      </div>

      <Tooltip id="activity-tooltip" place="right" className="z-50" />
    </div>
  );
}
