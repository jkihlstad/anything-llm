import React, { useState, useEffect, useCallback } from "react";
import {
  GitBranch,
  Warning,
  Info,
  CheckCircle,
  XCircle,
  Bell,
  BellRinging,
  Cpu,
  Broadcast,
  ArrowsClockwise,
  CircleNotch,
  Check,
  X,
  CaretUp,
  Code,
  FileCode,
  Keyboard,
} from "@phosphor-icons/react";
import { useIDE } from "@/IDEContext";
import { Tooltip } from "react-tooltip";

// File extension to language mapping
const FILE_LANGUAGES = {
  js: "JavaScript",
  jsx: "JavaScript React",
  ts: "TypeScript",
  tsx: "TypeScript React",
  json: "JSON",
  md: "Markdown",
  css: "CSS",
  scss: "SCSS",
  html: "HTML",
  py: "Python",
  rb: "Ruby",
  go: "Go",
  rs: "Rust",
  java: "Java",
  cpp: "C++",
  c: "C",
  h: "C Header",
  hpp: "C++ Header",
  php: "PHP",
  sql: "SQL",
  yaml: "YAML",
  yml: "YAML",
  xml: "XML",
  sh: "Shell",
  bash: "Bash",
  zsh: "Zsh",
  dockerfile: "Dockerfile",
  txt: "Plain Text",
};

// Get language from file name
function getLanguage(fileName) {
  if (!fileName) return "Plain Text";
  const ext = fileName.split(".").pop()?.toLowerCase();
  return FILE_LANGUAGES[ext] || "Plain Text";
}

// Line ending types
const LINE_ENDINGS = {
  lf: "LF",
  crlf: "CRLF",
  cr: "CR",
};

// Encoding types
const ENCODINGS = ["UTF-8", "UTF-16", "ASCII", "ISO-8859-1"];

// Status Item Component
function StatusItem({ children, onClick, tooltip, className = "", active = false }) {
  return (
    <button
      onClick={onClick}
      data-tooltip-id="status-tooltip"
      data-tooltip-content={tooltip}
      className={`
        flex items-center gap-1.5 px-2 py-0.5 text-xs
        hover:bg-white/10 rounded transition-colors
        ${active ? "bg-white/10" : ""}
        ${className}
      `}
    >
      {children}
    </button>
  );
}

// Notification Popup
function NotificationsPopup({ notifications, onDismiss, onDismissAll, onClose }) {
  if (notifications.length === 0) {
    return (
      <div className="absolute bottom-full right-0 mb-1 w-80 bg-theme-bg-sidebar border border-theme-sidebar-border rounded-lg shadow-xl overflow-hidden">
        <div className="px-3 py-2 border-b border-theme-sidebar-border flex items-center justify-between">
          <span className="text-sm font-medium text-theme-text-primary">Notifications</span>
          <button onClick={onClose} className="text-theme-text-secondary hover:text-theme-text-primary">
            <X size={14} />
          </button>
        </div>
        <div className="p-6 text-center text-theme-text-secondary text-sm">
          No notifications
        </div>
      </div>
    );
  }

  return (
    <div className="absolute bottom-full right-0 mb-1 w-80 bg-theme-bg-sidebar border border-theme-sidebar-border rounded-lg shadow-xl overflow-hidden">
      <div className="px-3 py-2 border-b border-theme-sidebar-border flex items-center justify-between">
        <span className="text-sm font-medium text-theme-text-primary">
          Notifications ({notifications.length})
        </span>
        <div className="flex items-center gap-2">
          <button
            onClick={onDismissAll}
            className="text-xs text-theme-text-secondary hover:text-theme-text-primary"
          >
            Clear all
          </button>
          <button onClick={onClose} className="text-theme-text-secondary hover:text-theme-text-primary">
            <X size={14} />
          </button>
        </div>
      </div>
      <div className="max-h-64 overflow-auto">
        {notifications.map((notif) => (
          <div
            key={notif.id}
            className="px-3 py-2 border-b border-theme-sidebar-border last:border-b-0 hover:bg-theme-bg-secondary/50"
          >
            <div className="flex items-start gap-2">
              {notif.type === "error" && <XCircle size={16} className="text-red-500 mt-0.5" weight="fill" />}
              {notif.type === "warning" && <Warning size={16} className="text-yellow-500 mt-0.5" weight="fill" />}
              {notif.type === "info" && <Info size={16} className="text-blue-500 mt-0.5" weight="fill" />}
              {notif.type === "success" && <CheckCircle size={16} className="text-green-500 mt-0.5" weight="fill" />}
              <div className="flex-1 min-w-0">
                <p className="text-sm text-theme-text-primary">{notif.message}</p>
                {notif.detail && (
                  <p className="text-xs text-theme-text-secondary mt-0.5">{notif.detail}</p>
                )}
                <span className="text-xs text-theme-text-secondary opacity-60">
                  {new Date(notif.timestamp).toLocaleTimeString()}
                </span>
              </div>
              <button
                onClick={() => onDismiss(notif.id)}
                className="text-theme-text-secondary hover:text-theme-text-primary"
              >
                <X size={12} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Language Selector Popup
function LanguageSelectorPopup({ currentLanguage, onSelect, onClose }) {
  const [search, setSearch] = useState("");
  const languages = Object.values(FILE_LANGUAGES).filter(
    (lang, index, self) => self.indexOf(lang) === index
  );
  const filtered = languages.filter((lang) =>
    lang.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="absolute bottom-full right-0 mb-1 w-56 bg-theme-bg-sidebar border border-theme-sidebar-border rounded-lg shadow-xl overflow-hidden">
      <div className="px-3 py-2 border-b border-theme-sidebar-border flex items-center justify-between">
        <span className="text-sm font-medium text-theme-text-primary">Select Language</span>
        <button onClick={onClose} className="text-theme-text-secondary hover:text-theme-text-primary">
          <X size={14} />
        </button>
      </div>
      <div className="p-2 border-b border-theme-sidebar-border">
        <input
          type="text"
          placeholder="Search language..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full px-2 py-1 text-sm bg-theme-bg-secondary rounded border border-theme-sidebar-border focus:border-blue-500 focus:outline-none text-theme-text-primary"
          autoFocus
        />
      </div>
      <div className="max-h-48 overflow-auto">
        {filtered.map((lang) => (
          <button
            key={lang}
            onClick={() => {
              onSelect(lang);
              onClose();
            }}
            className={`w-full px-3 py-1.5 text-left text-sm hover:bg-theme-bg-secondary transition-colors flex items-center justify-between ${
              lang === currentLanguage ? "text-blue-500" : "text-theme-text-primary"
            }`}
          >
            {lang}
            {lang === currentLanguage && <Check size={14} />}
          </button>
        ))}
      </div>
    </div>
  );
}

// Encoding Selector Popup
function EncodingSelectorPopup({ currentEncoding, onSelect, onClose }) {
  return (
    <div className="absolute bottom-full right-0 mb-1 w-40 bg-theme-bg-sidebar border border-theme-sidebar-border rounded-lg shadow-xl overflow-hidden">
      <div className="px-3 py-2 border-b border-theme-sidebar-border flex items-center justify-between">
        <span className="text-sm font-medium text-theme-text-primary">Encoding</span>
        <button onClick={onClose} className="text-theme-text-secondary hover:text-theme-text-primary">
          <X size={14} />
        </button>
      </div>
      <div className="max-h-48 overflow-auto">
        {ENCODINGS.map((enc) => (
          <button
            key={enc}
            onClick={() => {
              onSelect(enc);
              onClose();
            }}
            className={`w-full px-3 py-1.5 text-left text-sm hover:bg-theme-bg-secondary transition-colors flex items-center justify-between ${
              enc === currentEncoding ? "text-blue-500" : "text-theme-text-primary"
            }`}
          >
            {enc}
            {enc === currentEncoding && <Check size={14} />}
          </button>
        ))}
      </div>
    </div>
  );
}

// Main StatusBar Component
export default function StatusBar() {
  const {
    activeFile,
    notifications = [],
    dismissNotification,
    dismissAllNotifications,
    aiStatus = { connected: true, model: "GPT-4" },
    gitBranch = "main",
    problems = { errors: 0, warnings: 0 },
  } = useIDE();

  // Local state
  const [cursorPosition, setCursorPosition] = useState({ line: 1, column: 1 });
  const [encoding, setEncoding] = useState("UTF-8");
  const [lineEnding, setLineEnding] = useState("lf");
  const [language, setLanguage] = useState("Plain Text");
  const [isSyncing, setIsSyncing] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showLanguageSelector, setShowLanguageSelector] = useState(false);
  const [showEncodingSelector, setShowEncodingSelector] = useState(false);

  // Update language when active file changes
  useEffect(() => {
    if (activeFile) {
      setLanguage(getLanguage(activeFile.name));
    } else {
      setLanguage("Plain Text");
    }
  }, [activeFile]);

  // Close popups when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest(".status-popup")) {
        setShowNotifications(false);
        setShowLanguageSelector(false);
        setShowEncodingSelector(false);
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  // Sync handler
  const handleSync = useCallback(() => {
    setIsSyncing(true);
    setTimeout(() => setIsSyncing(false), 2000);
  }, []);

  // Calculate unread notifications
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="h-6 bg-blue-600 dark:bg-blue-700 flex items-center justify-between px-2 text-white text-xs select-none">
      {/* Left Section */}
      <div className="flex items-center gap-1">
        {/* Git Branch */}
        <StatusItem tooltip="Git Branch">
          <GitBranch size={14} />
          <span>{gitBranch}</span>
        </StatusItem>

        {/* Sync */}
        <StatusItem tooltip="Synchronize Changes" onClick={handleSync}>
          {isSyncing ? (
            <CircleNotch size={14} className="animate-spin" />
          ) : (
            <ArrowsClockwise size={14} />
          )}
        </StatusItem>

        {/* Problems */}
        <StatusItem
          tooltip={`${problems.errors} Errors, ${problems.warnings} Warnings`}
          className={problems.errors > 0 ? "text-red-300" : problems.warnings > 0 ? "text-yellow-300" : ""}
        >
          <XCircle size={14} weight={problems.errors > 0 ? "fill" : "regular"} />
          <span>{problems.errors}</span>
          <Warning size={14} weight={problems.warnings > 0 ? "fill" : "regular"} />
          <span>{problems.warnings}</span>
        </StatusItem>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-1 relative">
        {/* Cursor Position */}
        {activeFile && (
          <StatusItem tooltip="Go to Line">
            <span>Ln {cursorPosition.line}, Col {cursorPosition.column}</span>
          </StatusItem>
        )}

        {/* Indentation */}
        {activeFile && (
          <StatusItem tooltip="Select Indentation">
            <span>Spaces: 2</span>
          </StatusItem>
        )}

        {/* Encoding */}
        {activeFile && (
          <div className="relative status-popup">
            <StatusItem
              tooltip="Select Encoding"
              onClick={(e) => {
                e.stopPropagation();
                setShowEncodingSelector(!showEncodingSelector);
                setShowLanguageSelector(false);
                setShowNotifications(false);
              }}
              active={showEncodingSelector}
            >
              <span>{encoding}</span>
            </StatusItem>
            {showEncodingSelector && (
              <EncodingSelectorPopup
                currentEncoding={encoding}
                onSelect={setEncoding}
                onClose={() => setShowEncodingSelector(false)}
              />
            )}
          </div>
        )}

        {/* Line Ending */}
        {activeFile && (
          <StatusItem tooltip="Select End of Line Sequence">
            <span>{LINE_ENDINGS[lineEnding]}</span>
          </StatusItem>
        )}

        {/* Language Mode */}
        {activeFile && (
          <div className="relative status-popup">
            <StatusItem
              tooltip="Select Language Mode"
              onClick={(e) => {
                e.stopPropagation();
                setShowLanguageSelector(!showLanguageSelector);
                setShowEncodingSelector(false);
                setShowNotifications(false);
              }}
              active={showLanguageSelector}
            >
              <FileCode size={14} />
              <span>{language}</span>
            </StatusItem>
            {showLanguageSelector && (
              <LanguageSelectorPopup
                currentLanguage={language}
                onSelect={setLanguage}
                onClose={() => setShowLanguageSelector(false)}
              />
            )}
          </div>
        )}

        {/* AI Status */}
        <StatusItem
          tooltip={aiStatus.connected ? `AI: ${aiStatus.model || "Connected"}` : "AI: Disconnected"}
          className={aiStatus.connected ? "text-green-300" : "text-red-300"}
        >
          <Cpu size={14} />
          <span>{aiStatus.connected ? "AI" : "AI Off"}</span>
          {aiStatus.connected ? (
            <Broadcast size={10} className="text-green-400" weight="fill" />
          ) : (
            <span className="w-2 h-2 rounded-full bg-red-400" />
          )}
        </StatusItem>

        {/* Keyboard Shortcuts */}
        <StatusItem tooltip="Keyboard Shortcuts (Ctrl+K Ctrl+S)">
          <Keyboard size={14} />
        </StatusItem>

        {/* Notifications */}
        <div className="relative status-popup">
          <StatusItem
            tooltip={`${unreadCount} Notifications`}
            onClick={(e) => {
              e.stopPropagation();
              setShowNotifications(!showNotifications);
              setShowLanguageSelector(false);
              setShowEncodingSelector(false);
            }}
            active={showNotifications}
          >
            {unreadCount > 0 ? (
              <>
                <BellRinging size={14} weight="fill" />
                <span className="bg-red-500 text-white text-[10px] px-1 rounded-full min-w-[14px] text-center">
                  {unreadCount}
                </span>
              </>
            ) : (
              <Bell size={14} />
            )}
          </StatusItem>
          {showNotifications && (
            <NotificationsPopup
              notifications={notifications}
              onDismiss={dismissNotification}
              onDismissAll={dismissAllNotifications}
              onClose={() => setShowNotifications(false)}
            />
          )}
        </div>
      </div>

      <Tooltip id="status-tooltip" place="top" className="z-50 text-xs" />
    </div>
  );
}
