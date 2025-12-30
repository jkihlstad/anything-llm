# Research Citations for VS Code Integration

> Analysis Agent Research Output
> Generated: 2025-12-29

---

## AnythingLLM Architecture

### Repository Overview
- [GitHub Repository](https://github.com/Mintplex-Labs/anything-llm): Main repository for the all-in-one Desktop & Docker AI application with built-in RAG, AI agents, No-code agent builder, and MCP compatibility.

### Build Instructions
- [README.md](https://raw.githubusercontent.com/Mintplex-Labs/anything-llm/master/README.md): Development setup instructions:
  ```bash
  yarn setup                # Configure .env files
  yarn dev:server          # Start backend locally
  yarn dev:frontend        # Start frontend locally
  yarn dev:collector       # Run document collector
  ```
  **Critical Note**: "Ensure `server/.env.development` is filled or else things won't work right."

### Project Structure (Monorepo)
- [GitHub Repository Structure](https://github.com/Mintplex-Labs/anything-llm): Six main components:
  1. **Frontend**: ViteJS + React application (`frontend/src/`)
  2. **Server**: NodeJS Express backend (`server/`)
  3. **Collector**: Document processing server (`collector/`)
  4. **Docker**: Containerization setup (`docker/`)
  5. **Embed**: Web widget submodule
  6. **Browser Extension**: Chrome extension submodule

### UI Layout Structure
- [Frontend Components](https://github.com/Mintplex-Labs/anything-llm/tree/master/frontend/src/components): 30+ React component directories including:
  - `WorkspaceChat/` - Main chat interface
  - `Sidebar/` - Navigation sidebar
  - `SettingsSidebar/` - Settings panel
  - `ChatBubble/` - Message components
  - `Modals/` - Modal dialogs
  - `LLMSelection/`, `VectorDBSelection/`, `EmbeddingSelection/` - Provider configurations

- [Frontend Source Structure](https://github.com/Mintplex-Labs/anything-llm/tree/master/frontend/src): Core directories:
  - `components/` - Reusable UI components
  - `hooks/` - Custom React hooks
  - `pages/` - Page-level components
  - `models/` - Data models and API abstractions
  - `utils/` - Utility functions
  - Context providers: `AuthContext.jsx`, `ThemeContext.jsx`, `LogoContext.jsx`

### API Contracts (Frontend to Server)
- [API Access & Keys Documentation](https://docs.useanything.com/features/api): Full developer API for custom integrations
- [Swagger API Docs](https://docs.anythingllm.com/configuration): API documentation available at `/api/docs` endpoint on any AnythingLLM instance
- **Key Endpoints**:
  - `POST /api/v1/workspace/{slug}/chat` - Chat with workspace
  - Workspace management (create, update, delete, list)
  - Document management (upload, delete, process)
  - Agent operations with tool-calling support

### Chat & Agent Implementation
- [Chat Modes Documentation](https://docs.anythingllm.com/features/chat-modes): Two distinct modes:
  - **Query Mode**: Restricts responses to uploaded documents only
  - **Chat Mode**: Combines document content with AI's broader knowledge

- [Chat System Architecture (DeepWiki)](https://deepwiki.com/Mintplex-Labs/anything-llm/7-workspace-management):
  - Chat components at `frontend/src/components/WorkspaceChat/ChatContainer/`
  - Server-Sent Events (SSE) for real-time streaming
  - Thread-based conversation management for multi-user support

- **Agent Implementation**:
  - Invoke via `@agent` mention in chat
  - Custom agent skills with tool definitions
  - MCP (Model Context Protocol) compatibility in Docker deployment
  - Environment variable `COMMUNITY_HUB_BUNDLE_DOWNLOADS_ENABLED` controls external skill downloads

### Docker Support
- [Docker HOW_TO Guide](https://raw.githubusercontent.com/Mintplex-Labs/anything-llm/master/docker/HOW_TO_USE_DOCKER.md):
  - Minimum: 2GB RAM, 10GB disk recommended
  - Pull image: `docker pull mintplexlabs/anythingllm`
  - Access at `http://localhost:3001`
  - Host networking: Use `host.docker.internal` (Mac/Windows) or `172.17.0.1` (Linux)
  - Cloud deployment buttons: AWS, GCP, DigitalOcean, Render.com, Railway, and more

---

## VS Code Extension API

### Tree View API
- [Tree View Extension Guide](https://code.visualstudio.com/api/extension-guides/tree-view): Complete guide for building hierarchical views in VS Code sidebar
  - **TreeDataProvider Interface**: Required methods `getChildren(element)` and `getTreeItem(element)`
  - **TreeItem Configuration**: Collapsible states (Collapsed, Expanded, None)
  - **Registration**: `vscode.window.registerTreeDataProvider()` or `createTreeView()`
  - **Dynamic Updates**: `onDidChangeTreeData` event for real-time refreshing
  - **View Containers**: Custom containers in Activity Bar or Panel
  - **package.json**: Configure via `contributes.views` contribution point

### Terminal API
- [VS Code API Reference](https://code.visualstudio.com/api/references/vscode-api): Terminal interface documentation
- [Terminal Sample Extension (GitHub)](https://github.com/microsoft/vscode-extension-samples/blob/main/terminal-sample/src/extension.ts): Official sample code demonstrating:
  ```typescript
  // Creating terminals
  vscode.window.createTerminal(`Ext Terminal #${NEXT_TERM_ID++}`);

  // Creating with options
  vscode.window.createTerminal({
      name: 'My Terminal',
      hideFromUser: true
  });

  // Sending text
  terminal.sendText("echo 'Hello world!'");
  terminal.sendText("command", false); // Without newline
  ```
- [Terminal Advanced Documentation](https://code.visualstudio.com/docs/terminal/advanced): Shell integration and command tracking
- **2025 Update (VS Code 1.104.0)**: `shellIntegrationNonce` now available in `TerminalOptions`

### Contribution Points
- [Contribution Points Reference](https://code.visualstudio.com/api/references/contribution-points): 32 available contribution points including:
  - `views` - Custom views in view containers
  - `viewsContainers` - New view containers in Activity Bar or Panel
  - `commands` - Commands with titles and icons
  - `menus` - Menu items and context menus
  - `terminal` - Terminal profiles
  - `configuration` - Settings exposed to users
  - `keybindings` - Keyboard shortcuts

### Webview API
- [Webview Extension Guide](https://code.visualstudio.com/api/extension-guides/webview): Complete webview documentation
  - **Creating Webviews**: `vscode.window.createWebviewPanel(viewType, title, viewColumn, options)`
  - **Message Passing**:
    - Extension to webview: `panel.webview.postMessage({ command: 'refactor' })`
    - Webview to extension: `vscode.postMessage({ command: 'alert' })`
  - **Local Resources**: `panel.webview.asWebviewUri()` for loading local files
  - **Theming**: CSS variables like `var(--vscode-editor-foreground)`
  - **State Persistence**: `getState/setState`, serialization, `retainContextWhenHidden`
  - **Security**: Content Security Policy, HTTPS-only external resources

### Panel API / UX Guidelines
- [Panel UX Guidelines](https://code.visualstudio.com/api/ux-guidelines/panel): Panel implementation guidelines
  - Panels display View Containers with horizontal layout preference
  - Toolbar renders view-specific actions
  - Don't place views requiring constant visibility (users minimize panels)
  - Use context menus for additional options beyond toolbar icons

---

## NPM Packages Validated

### react-arborist
- **Validated via**: [npm - react-arborist](https://www.npmjs.com/package/react-arborist) | [GitHub - brimdata/react-arborist](https://github.com/brimdata/react-arborist)
- **Version**: 3.4.3 (February 13, 2025)
- **Description**: Complete tree view component for React with virtualization, drag-and-drop, keyboard navigation, inline editing
- **License**: MIT
- **Stats**: 3.5k GitHub stars, 180 forks
- **Features**: Virtualized rendering (10,000+ nodes), customizable rendering, ARIA accessibility, tree filtering

### @xterm/xterm
- **Validated via**: [npm - @xterm/xterm](https://www.npmjs.com/package/@xterm/xterm) | [GitHub - xtermjs/xterm.js](https://github.com/xtermjs/xterm.js)
- **Version**: 6.0.0 (December 22, 2025)
- **Description**: Frontend terminal emulator component written in TypeScript
- **License**: MIT
- **Stats**: Used by 80+ major projects including VS Code, GitHub Codespaces, Hyper
- **Features**: GPU-accelerated rendering, Unicode/emoji support, screen reader support, zero dependencies
- **Addons**: @xterm/addon-fit, @xterm/addon-webgl, @xterm/addon-search, @xterm/addon-attach

### monaco-editor
- **Validated via**: [npm - monaco-editor](https://www.npmjs.com/package/monaco-editor) | [GitHub - microsoft/monaco-editor](https://github.com/microsoft/monaco-editor)
- **Version**: 0.55.1 (November 20, 2025)
- **Description**: Browser-based code editor extracted from VS Code
- **License**: MIT
- **Stats**: 45.1k GitHub stars, 119k dependent projects
- **Features**: Syntax highlighting, IntelliSense, code completion, TypeScript definitions included
- **Note**: VS Code extensions don't work in Monaco; no mobile browser support

### react-resizable-panels
- **Validated via**: [npm - react-resizable-panels](https://www.npmjs.com/package/react-resizable-panels) | [GitHub - bvaughn/react-resizable-panels](https://github.com/bvaughn/react-resizable-panels)
- **Version**: 4.1.0 (December 29, 2025)
- **Description**: React components for resizable panel groups/layouts
- **License**: MIT
- **Stats**: 5k GitHub stars, 2.75M weekly downloads, 315k dependent projects
- **Features**: Flexible sizing (%, px, em, vh/vw), collapsible panels, layout persistence, TypeScript support, WAI-ARIA accessibility

---

## FAILURES (if any)

**No critical failures detected.** All required documentation and packages were successfully validated.

### Minor Notes:
1. **npm.com Direct Access**: Direct fetching from npmjs.com returned 403 errors, but package validation was completed via web search and GitHub repositories.
2. **DeepWiki Content**: Some DeepWiki pages exceeded content limits, but equivalent information was obtained from official documentation sources.
3. **VS Code API Full Reference**: The complete vscode-api reference page was too large to fetch in full, but specific sections (Terminal, Tree View, Webview) were successfully documented from their dedicated pages.

---

## Summary of Key Integration Points

| Component | AnythingLLM Location | VS Code Equivalent | NPM Package |
|-----------|---------------------|-------------------|-------------|
| File Explorer | `frontend/src/components/Sidebar/` | Tree View API | react-arborist |
| Terminal | N/A (new feature) | Terminal API + Webview | @xterm/xterm |
| Code Editor | N/A (new feature) | Editor API | monaco-editor |
| Resizable Layout | Existing workspace layout | Panel API | react-resizable-panels |
| Chat Interface | `frontend/src/components/WorkspaceChat/` | Webview API | (React components) |

---

*Research completed successfully. All documentation sources verified and cited.*
