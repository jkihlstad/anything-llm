/**
 * AnythingLLM Extension System Types and Definitions
 *
 * This module defines the extension manifest format and types for the
 * AnythingLLM extension system, inspired by VS Code's extension architecture.
 */

// Extension categories for filtering and organization
export const EXTENSION_CATEGORIES = {
  AI_ASSISTANTS: "ai-assistants",
  CODE_FORMATTING: "code-formatting",
  DEBUGGING: "debugging",
  LANGUAGE_SUPPORT: "language-support",
  LINTING: "linting",
  SNIPPETS: "snippets",
  THEMES: "themes",
  VERSION_CONTROL: "version-control",
  DATA_CONNECTORS: "data-connectors",
  PRODUCTIVITY: "productivity",
  VISUALIZATION: "visualization",
  TESTING: "testing",
  DEPLOYMENT: "deployment",
  OTHER: "other",
};

// Extension activation events - when should the extension be activated
export const ACTIVATION_EVENTS = {
  ON_STARTUP: "onStartup",
  ON_LANGUAGE: "onLanguage", // e.g., onLanguage:python
  ON_COMMAND: "onCommand", // e.g., onCommand:extension.myCommand
  ON_FILE_OPEN: "onFileOpen", // e.g., onFileOpen:**/*.py
  ON_VIEW: "onView", // e.g., onView:explorer
  ON_WORKSPACE_CONTAINS: "onWorkspaceContains", // e.g., onWorkspaceContains:package.json
  ALWAYS: "*",
};

// Extension contribution points - what the extension provides
export const CONTRIBUTION_POINTS = {
  COMMANDS: "commands",
  KEYBINDINGS: "keybindings",
  LANGUAGES: "languages",
  GRAMMARS: "grammars",
  THEMES: "themes",
  SNIPPETS: "snippets",
  VIEWS: "views",
  MENUS: "menus",
  CONFIGURATION: "configuration",
  AI_PROMPTS: "aiPrompts", // AnythingLLM specific
  DATA_PROCESSORS: "dataProcessors", // AnythingLLM specific
  CHAT_ACTIONS: "chatActions", // AnythingLLM specific
  WORKSPACE_TOOLS: "workspaceTools", // AnythingLLM specific
};

// Extension state
export const EXTENSION_STATE = {
  NOT_INSTALLED: "not_installed",
  INSTALLED: "installed",
  ENABLED: "enabled",
  DISABLED: "disabled",
  NEEDS_UPDATE: "needs_update",
  INSTALLING: "installing",
  UNINSTALLING: "uninstalling",
  ERROR: "error",
};

/**
 * Extension Manifest Schema
 * Similar to VS Code's package.json for extensions
 *
 * @typedef {Object} ExtensionManifest
 * @property {string} id - Unique identifier (publisher.name format)
 * @property {string} name - Display name
 * @property {string} version - Semantic version (x.y.z)
 * @property {string} publisher - Publisher/author name
 * @property {string} description - Short description
 * @property {string} [longDescription] - Detailed description (markdown)
 * @property {string} [icon] - Icon URL or emoji
 * @property {string[]} categories - Array of category IDs
 * @property {string[]} tags - Search tags
 * @property {string[]} activationEvents - When to activate
 * @property {Object} contributes - Contribution points
 * @property {Object} [dependencies] - Required npm packages
 * @property {Object} [extensionDependencies] - Required extensions
 * @property {Object} engines - Required runtime versions
 * @property {string} [repository] - Repository URL
 * @property {string} [homepage] - Homepage URL
 * @property {string} [changelog] - Changelog URL or content
 * @property {string} [license] - License identifier
 * @property {Object} [pricing] - Pricing information
 */

// Default extension manifest template
export const DEFAULT_MANIFEST = {
  id: "",
  name: "",
  version: "0.0.1",
  publisher: "",
  description: "",
  longDescription: "",
  icon: "",
  categories: [EXTENSION_CATEGORIES.OTHER],
  tags: [],
  activationEvents: [ACTIVATION_EVENTS.ON_STARTUP],
  contributes: {},
  dependencies: {},
  extensionDependencies: [],
  engines: {
    anythingllm: "^1.0.0",
  },
  repository: "",
  homepage: "",
  changelog: "",
  license: "MIT",
  pricing: {
    type: "free", // free, paid, freemium
    price: 0,
    currency: "USD",
  },
};

/**
 * Extension Rating Schema
 * @typedef {Object} ExtensionRating
 * @property {number} average - Average rating (1-5)
 * @property {number} count - Total number of ratings
 * @property {Object} distribution - Rating distribution {1: count, 2: count, ...}
 */

/**
 * Extension Review Schema
 * @typedef {Object} ExtensionReview
 * @property {string} id - Review ID
 * @property {string} userId - Reviewer user ID
 * @property {string} userName - Reviewer display name
 * @property {number} rating - Rating (1-5)
 * @property {string} title - Review title
 * @property {string} body - Review content
 * @property {Date} createdAt - Review creation date
 * @property {Date} [updatedAt] - Review update date
 * @property {number} helpfulCount - Number of users who found this helpful
 * @property {boolean} verified - Verified purchase
 */

/**
 * Extension Changelog Entry Schema
 * @typedef {Object} ChangelogEntry
 * @property {string} version - Version number
 * @property {Date} date - Release date
 * @property {string[]} added - New features
 * @property {string[]} changed - Changes
 * @property {string[]} fixed - Bug fixes
 * @property {string[]} removed - Removed features
 * @property {string[]} deprecated - Deprecated features
 * @property {string[]} security - Security fixes
 */

// Sample extensions for demonstration
export const SAMPLE_EXTENSIONS = [
  {
    id: "anythingllm.ai-assistant",
    name: "AI Assistant Pro",
    version: "2.1.0",
    publisher: "AnythingLLM",
    description: "AI-powered code completion, refactoring, and chat assistance",
    longDescription: `# AI Assistant Pro

Your intelligent coding companion powered by state-of-the-art language models.

## Features

- **Smart Code Completion**: Context-aware suggestions
- **Code Refactoring**: AI-assisted code improvements
- **Natural Language Chat**: Ask questions about your code
- **Documentation Generation**: Auto-generate docs from code
- **Bug Detection**: Identify potential issues

## Getting Started

1. Install the extension
2. Configure your API key in settings
3. Start coding with AI assistance!
`,
    icon: "https://example.com/icons/ai-assistant.png",
    categories: [EXTENSION_CATEGORIES.AI_ASSISTANTS, EXTENSION_CATEGORIES.PRODUCTIVITY],
    tags: ["ai", "completion", "chat", "refactoring", "copilot"],
    activationEvents: [ACTIVATION_EVENTS.ALWAYS],
    contributes: {
      commands: [
        { command: "ai.complete", title: "AI: Complete Code" },
        { command: "ai.refactor", title: "AI: Refactor Selection" },
        { command: "ai.explain", title: "AI: Explain Code" },
        { command: "ai.chat", title: "AI: Open Chat" },
      ],
      configuration: {
        title: "AI Assistant",
        properties: {
          "aiAssistant.model": {
            type: "string",
            default: "gpt-4",
            description: "AI model to use for completions",
          },
          "aiAssistant.autoComplete": {
            type: "boolean",
            default: true,
            description: "Enable automatic code completion",
          },
        },
      },
    },
    rating: { average: 4.9, count: 15420, distribution: { 5: 13500, 4: 1500, 3: 300, 2: 80, 1: 40 } },
    downloads: 1250000,
    lastUpdated: new Date("2024-01-15"),
    state: EXTENSION_STATE.ENABLED,
  },
  {
    id: "microsoft.python",
    name: "Python",
    version: "2024.1.0",
    publisher: "Microsoft",
    description: "Python language support with IntelliSense, linting, debugging, and more",
    longDescription: `# Python Extension for AnythingLLM

Rich support for the Python language, including features such as IntelliSense, linting, debugging, code navigation, code formatting, refactoring, and more!

## Features

- IntelliSense (Pylance)
- Linting (Pylint, Flake8, mypy, and more)
- Code formatting (Black, autopep8)
- Debugging
- Jupyter support
- Unit testing

## Quick Start

1. Install Python on your machine
2. Install this extension
3. Open a Python file
4. Start coding!
`,
    icon: "https://example.com/icons/python.png",
    categories: [EXTENSION_CATEGORIES.LANGUAGE_SUPPORT, EXTENSION_CATEGORIES.DEBUGGING],
    tags: ["python", "language", "intellisense", "debugging", "jupyter"],
    activationEvents: ["onLanguage:python"],
    contributes: {
      languages: [{ id: "python", extensions: [".py", ".pyw"] }],
      commands: [
        { command: "python.runFile", title: "Python: Run File" },
        { command: "python.selectInterpreter", title: "Python: Select Interpreter" },
      ],
    },
    rating: { average: 4.8, count: 92500, distribution: { 5: 78000, 4: 12000, 3: 1800, 2: 500, 1: 200 } },
    downloads: 92500000,
    lastUpdated: new Date("2024-01-10"),
    state: EXTENSION_STATE.ENABLED,
  },
  {
    id: "gitkraken.gitlens",
    name: "GitLens",
    version: "14.5.0",
    publisher: "GitKraken",
    description: "Supercharge Git within the IDE - Visualize code authorship at a glance",
    longDescription: `# GitLens - Git supercharged

GitLens supercharges Git within the IDE and unlocks the knowledge within each repository.

## Features

- **Current Line Blame**: See who, why, and when a line was changed
- **Code Lens**: See recent changes and authors at the top of files
- **File History**: Explore the history of a file
- **Line History**: Explore the history of a line
- **Commit Search**: Search for commits by message, author, file, etc.
`,
    icon: "https://example.com/icons/gitlens.png",
    categories: [EXTENSION_CATEGORIES.VERSION_CONTROL, EXTENSION_CATEGORIES.PRODUCTIVITY],
    tags: ["git", "blame", "history", "compare", "diff"],
    activationEvents: [ACTIVATION_EVENTS.ALWAYS],
    contributes: {
      commands: [
        { command: "gitlens.showFileHistory", title: "GitLens: Show File History" },
        { command: "gitlens.showLineHistory", title: "GitLens: Show Line History" },
      ],
    },
    rating: { average: 4.7, count: 31200, distribution: { 5: 26000, 4: 4200, 3: 700, 2: 200, 1: 100 } },
    downloads: 31200000,
    lastUpdated: new Date("2024-01-12"),
    state: EXTENSION_STATE.INSTALLED,
  },
  {
    id: "prettier.prettier",
    name: "Prettier - Code Formatter",
    version: "10.1.0",
    publisher: "Prettier",
    description: "Code formatter using prettier - supports JavaScript, TypeScript, CSS, and more",
    longDescription: `# Prettier - Code Formatter

Prettier is an opinionated code formatter that enforces a consistent style by parsing your code and re-printing it.

## Supported Languages

- JavaScript/TypeScript
- JSX/TSX
- CSS/SCSS/Less
- HTML
- JSON
- Markdown
- YAML
- and more!
`,
    icon: "https://example.com/icons/prettier.png",
    categories: [EXTENSION_CATEGORIES.CODE_FORMATTING],
    tags: ["formatter", "prettier", "beautify", "format"],
    activationEvents: ["onLanguage:javascript", "onLanguage:typescript"],
    contributes: {
      commands: [{ command: "prettier.format", title: "Prettier: Format Document" }],
    },
    rating: { average: 4.6, count: 45800, distribution: { 5: 35000, 4: 8000, 3: 2000, 2: 500, 1: 300 } },
    downloads: 45800000,
    lastUpdated: new Date("2024-01-08"),
    state: EXTENSION_STATE.NOT_INSTALLED,
  },
  {
    id: "microsoft.eslint",
    name: "ESLint",
    version: "3.0.5",
    publisher: "Microsoft",
    description: "Integrates ESLint JavaScript into the IDE",
    longDescription: `# ESLint

Integrates ESLint into the IDE. ESLint statically analyzes your code to quickly find problems.

## Features

- Lint JavaScript and TypeScript
- Auto-fix problems
- Custom rule support
- Integration with popular configs (Airbnb, Standard, etc.)
`,
    icon: "https://example.com/icons/eslint.png",
    categories: [EXTENSION_CATEGORIES.LINTING],
    tags: ["eslint", "linter", "javascript", "typescript"],
    activationEvents: ["onLanguage:javascript", "onLanguage:typescript"],
    contributes: {
      commands: [
        { command: "eslint.fix", title: "ESLint: Fix all auto-fixable Problems" },
      ],
    },
    rating: { average: 4.5, count: 28900, distribution: { 5: 20000, 4: 6500, 3: 1800, 2: 400, 1: 200 } },
    downloads: 28900000,
    lastUpdated: new Date("2024-01-05"),
    state: EXTENSION_STATE.DISABLED,
  },
  {
    id: "microsoft.docker",
    name: "Docker",
    version: "1.28.0",
    publisher: "Microsoft",
    description: "Makes it easy to create, manage, and debug containerized applications",
    longDescription: `# Docker Extension

Makes it easy to create, manage, and debug containerized applications.

## Features

- Docker file syntax highlighting and IntelliSense
- Container management
- Image management
- Docker Compose support
- Kubernetes support
`,
    icon: "https://example.com/icons/docker.png",
    categories: [EXTENSION_CATEGORIES.DEPLOYMENT],
    tags: ["docker", "container", "kubernetes", "compose"],
    activationEvents: ["onLanguage:dockerfile", "workspaceContains:**/docker-compose.yml"],
    contributes: {
      languages: [{ id: "dockerfile", extensions: [".dockerfile"], filenames: ["Dockerfile"] }],
      commands: [
        { command: "docker.buildImage", title: "Docker: Build Image" },
        { command: "docker.runContainer", title: "Docker: Run Container" },
      ],
    },
    rating: { average: 4.7, count: 18700, distribution: { 5: 14000, 4: 3500, 3: 900, 2: 200, 1: 100 } },
    downloads: 18700000,
    lastUpdated: new Date("2024-01-11"),
    state: EXTENSION_STATE.NOT_INSTALLED,
  },
  {
    id: "anythingllm.data-connector",
    name: "Universal Data Connector",
    version: "1.5.0",
    publisher: "AnythingLLM",
    description: "Connect to any data source - databases, APIs, files, and more",
    longDescription: `# Universal Data Connector

Connect your workspace to any data source with ease.

## Supported Sources

- **Databases**: PostgreSQL, MySQL, MongoDB, SQLite
- **Cloud Storage**: S3, Google Cloud, Azure Blob
- **APIs**: REST, GraphQL
- **Files**: CSV, JSON, XML, Excel
- **Services**: Notion, Confluence, Google Drive
`,
    icon: "https://example.com/icons/data-connector.png",
    categories: [EXTENSION_CATEGORIES.DATA_CONNECTORS, EXTENSION_CATEGORIES.PRODUCTIVITY],
    tags: ["data", "database", "api", "connector", "import"],
    activationEvents: [ACTIVATION_EVENTS.ON_COMMAND],
    contributes: {
      commands: [
        { command: "data.connect", title: "Data: Connect to Source" },
        { command: "data.import", title: "Data: Import Data" },
        { command: "data.sync", title: "Data: Sync Data" },
      ],
    },
    rating: { average: 4.6, count: 5600, distribution: { 5: 4200, 4: 1100, 3: 200, 2: 70, 1: 30 } },
    downloads: 560000,
    lastUpdated: new Date("2024-01-14"),
    state: EXTENSION_STATE.NOT_INSTALLED,
  },
  {
    id: "anythingllm.themes-pack",
    name: "Theme Pack",
    version: "2.0.0",
    publisher: "AnythingLLM",
    description: "A collection of beautiful themes including Dracula, Nord, and more",
    longDescription: `# AnythingLLM Theme Pack

A curated collection of beautiful themes for your workspace.

## Included Themes

- Dracula
- Nord
- One Dark Pro
- Solarized Dark/Light
- Material Theme
- Tokyo Night
- Catppuccin
`,
    icon: "https://example.com/icons/themes.png",
    categories: [EXTENSION_CATEGORIES.THEMES],
    tags: ["theme", "color", "dark", "light", "dracula", "nord"],
    activationEvents: [ACTIVATION_EVENTS.ON_STARTUP],
    contributes: {
      themes: [
        { label: "Dracula", uiTheme: "dark" },
        { label: "Nord", uiTheme: "dark" },
        { label: "One Dark Pro", uiTheme: "dark" },
      ],
    },
    rating: { average: 4.8, count: 12300, distribution: { 5: 10500, 4: 1400, 3: 300, 2: 70, 1: 30 } },
    downloads: 1230000,
    lastUpdated: new Date("2024-01-09"),
    state: EXTENSION_STATE.NOT_INSTALLED,
  },
];

// File type to extension recommendations mapping
export const FILE_TYPE_RECOMMENDATIONS = {
  py: ["microsoft.python", "microsoft.pylance", "anythingllm.ai-assistant"],
  js: ["microsoft.eslint", "prettier.prettier", "anythingllm.ai-assistant"],
  jsx: ["microsoft.eslint", "prettier.prettier", "anythingllm.ai-assistant"],
  ts: ["microsoft.eslint", "prettier.prettier", "anythingllm.ai-assistant"],
  tsx: ["microsoft.eslint", "prettier.prettier", "anythingllm.ai-assistant"],
  json: ["prettier.prettier"],
  md: ["yzhang.markdown-all-in-one"],
  css: ["prettier.prettier"],
  scss: ["prettier.prettier"],
  html: ["prettier.prettier"],
  dockerfile: ["microsoft.docker"],
  yaml: ["redhat.vscode-yaml"],
  yml: ["redhat.vscode-yaml"],
  sql: ["mtxr.sqltools"],
  go: ["golang.go"],
  rs: ["rust-lang.rust-analyzer"],
  java: ["redhat.java"],
  rb: ["shopify.ruby-lsp"],
};

/**
 * Extension Loader Utility
 * Handles loading, activating, and managing extensions
 */
export class ExtensionLoader {
  constructor() {
    this.loadedExtensions = new Map();
    this.activatedExtensions = new Set();
    this.eventListeners = new Map();
  }

  /**
   * Load an extension manifest
   * @param {ExtensionManifest} manifest - The extension manifest
   * @returns {Promise<boolean>} - Success status
   */
  async loadExtension(manifest) {
    try {
      // Validate manifest
      if (!manifest.id || !manifest.name || !manifest.version) {
        throw new Error("Invalid manifest: missing required fields");
      }

      // Check dependencies
      if (manifest.extensionDependencies?.length > 0) {
        for (const depId of manifest.extensionDependencies) {
          if (!this.loadedExtensions.has(depId)) {
            console.warn(`Extension ${manifest.id} requires ${depId}`);
          }
        }
      }

      // Store the extension
      this.loadedExtensions.set(manifest.id, {
        manifest,
        state: EXTENSION_STATE.INSTALLED,
        loadedAt: new Date(),
      });

      console.log(`Extension loaded: ${manifest.id}`);
      return true;
    } catch (error) {
      console.error(`Failed to load extension ${manifest.id}:`, error);
      return false;
    }
  }

  /**
   * Activate an extension
   * @param {string} extensionId - The extension ID
   * @returns {Promise<boolean>} - Success status
   */
  async activateExtension(extensionId) {
    const extension = this.loadedExtensions.get(extensionId);
    if (!extension) {
      console.error(`Extension not found: ${extensionId}`);
      return false;
    }

    if (this.activatedExtensions.has(extensionId)) {
      console.log(`Extension already activated: ${extensionId}`);
      return true;
    }

    try {
      // Register contributions
      if (extension.manifest.contributes) {
        this.registerContributions(extensionId, extension.manifest.contributes);
      }

      extension.state = EXTENSION_STATE.ENABLED;
      this.activatedExtensions.add(extensionId);

      console.log(`Extension activated: ${extensionId}`);
      this.emit("extensionActivated", { extensionId });
      return true;
    } catch (error) {
      console.error(`Failed to activate extension ${extensionId}:`, error);
      extension.state = EXTENSION_STATE.ERROR;
      return false;
    }
  }

  /**
   * Deactivate an extension
   * @param {string} extensionId - The extension ID
   * @returns {Promise<boolean>} - Success status
   */
  async deactivateExtension(extensionId) {
    const extension = this.loadedExtensions.get(extensionId);
    if (!extension) {
      return false;
    }

    this.activatedExtensions.delete(extensionId);
    extension.state = EXTENSION_STATE.DISABLED;

    this.emit("extensionDeactivated", { extensionId });
    console.log(`Extension deactivated: ${extensionId}`);
    return true;
  }

  /**
   * Unload an extension
   * @param {string} extensionId - The extension ID
   * @returns {Promise<boolean>} - Success status
   */
  async unloadExtension(extensionId) {
    await this.deactivateExtension(extensionId);
    this.loadedExtensions.delete(extensionId);

    this.emit("extensionUnloaded", { extensionId });
    console.log(`Extension unloaded: ${extensionId}`);
    return true;
  }

  /**
   * Register extension contributions
   * @param {string} extensionId - The extension ID
   * @param {Object} contributes - The contributions object
   */
  registerContributions(extensionId, contributes) {
    // Register commands
    if (contributes.commands) {
      for (const cmd of contributes.commands) {
        console.log(`Registered command: ${cmd.command} from ${extensionId}`);
      }
    }

    // Register other contribution types as needed
    // This would integrate with the command registry, theme system, etc.
  }

  /**
   * Get extension by ID
   * @param {string} extensionId - The extension ID
   * @returns {Object|null} - The extension or null
   */
  getExtension(extensionId) {
    return this.loadedExtensions.get(extensionId) || null;
  }

  /**
   * Get all loaded extensions
   * @returns {Array} - Array of loaded extensions
   */
  getAllExtensions() {
    return Array.from(this.loadedExtensions.values());
  }

  /**
   * Check if an extension is activated
   * @param {string} extensionId - The extension ID
   * @returns {boolean} - Whether the extension is activated
   */
  isActivated(extensionId) {
    return this.activatedExtensions.has(extensionId);
  }

  /**
   * Get recommendations based on file types
   * @param {string[]} fileTypes - Array of file extensions
   * @returns {string[]} - Array of recommended extension IDs
   */
  getRecommendations(fileTypes) {
    const recommendations = new Set();

    for (const fileType of fileTypes) {
      const recs = FILE_TYPE_RECOMMENDATIONS[fileType] || [];
      for (const rec of recs) {
        if (!this.activatedExtensions.has(rec)) {
          recommendations.add(rec);
        }
      }
    }

    return Array.from(recommendations);
  }

  /**
   * Event emitter methods
   */
  on(event, callback) {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, []);
    }
    this.eventListeners.get(event).push(callback);
  }

  off(event, callback) {
    const listeners = this.eventListeners.get(event);
    if (listeners) {
      const index = listeners.indexOf(callback);
      if (index > -1) {
        listeners.splice(index, 1);
      }
    }
  }

  emit(event, data) {
    const listeners = this.eventListeners.get(event);
    if (listeners) {
      for (const callback of listeners) {
        callback(data);
      }
    }
  }
}

// Singleton instance of the extension loader
export const extensionLoader = new ExtensionLoader();

export default {
  EXTENSION_CATEGORIES,
  ACTIVATION_EVENTS,
  CONTRIBUTION_POINTS,
  EXTENSION_STATE,
  DEFAULT_MANIFEST,
  SAMPLE_EXTENSIONS,
  FILE_TYPE_RECOMMENDATIONS,
  ExtensionLoader,
  extensionLoader,
};
