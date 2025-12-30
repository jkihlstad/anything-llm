# LLMCoder - AI-Powered Coding IDE

**Repository:** https://github.com/jkihlstad/LLMCoder

LLMCoder is a fork of AnythingLLM that combines an AI chat interface with VS Code-style IDE features including file explorer, integrated terminal, and extension support.

## Architecture

```
/frontend                        # ViteJS + React UI
  /components
    /Explorer                   # VS Code-style file explorer
    /Terminal                   # xterm.js terminal component
    /ExtensionsPanel           # Extension manager UI
    /IDE                       # IDE layout components
      /CommandPalette          # Command palette (Cmd+P)
      /StatusBar               # IDE status bar
      /TerminalPanel           # Terminal panel wrapper
  /layout
    MainLayout.tsx             # IDE layout with explorer + terminal
  /models
    fileSystem.js              # File system API client
    terminal.js                # Terminal API client

/backend
  /apis
    fileSystem.ts              # File system REST API
    terminal.ts                # Terminal/REPL API with WebSocket
  /vscodeIntegration
    manifest.json              # Extension manifest schema
    contributions.ts           # UI contribution points

/tests
  /integration
    explorer.spec.ts           # Explorer tests (46 tests)
    terminal.spec.ts           # Terminal tests (55 tests)
    extensions.spec.ts         # Extensions tests (59 tests)

/docker
  Dockerfile                   # Docker build configuration
  docker-compose.yml           # Docker Compose setup
  docker-entrypoint.sh         # Container entrypoint
  .env.example                 # Environment configuration
```

## Features

### File Explorer
- VS Code-style tree view using `react-arborist`
- Folder navigation with expand/collapse
- File operations: create, rename, delete, drag-drop
- Context menu support
- AnythingLLM workspace integration

### Integrated Terminal
- Real terminal using `xterm.js` v6.0.0
- Multiple concurrent sessions
- WebSocket for real-time communication
- AI context capture for LLM integration
- Dockable panel with toggle

### Extensions Panel
- VS Code-style extension manifest system
- Extension categories and contribution points
- Enable/disable/install/uninstall extensions
- Extension settings UI

### Chat Integration
- Central chat panel with workspace context
- File context linking
- Terminal output context for AI

## Testing

All features include comprehensive TDD-style tests:

```bash
# Run all integration tests
yarn test:integration

# Individual feature tests
yarn test:explorer     # 46 tests
yarn test:terminal     # 55 tests
yarn test:extensions   # 59 tests
```

## Docker Setup

### Quick Start

```bash
cd docker
docker-compose up --build
```

### Environment Variables

See `docker/.env.example` for all configuration options including:

- `ENABLE_IDE_FEATURES=true` - Enable VS Code-style features
- `TERMINAL_ENABLED=true` - Enable integrated terminal
- `EXPLORER_ENABLED=true` - Enable file explorer
- `EXTENSIONS_ENABLED=true` - Enable extensions panel

## Local Development

```bash
# Install dependencies
yarn setup

# Run development servers (in separate terminals)
yarn dev:server     # Backend on port 3001
yarn dev:frontend   # Frontend on port 3000
yarn dev:collector  # Document collector
```

## Documentation References

- VS Code Tree View API: https://code.visualstudio.com/api/extension-guides/tree-view
- VS Code Extension API: https://code.visualstudio.com/api/references/vscode-api
- xterm.js: https://xtermjs.org/docs/
- react-arborist: https://github.com/brimdata/react-arborist

## License

MIT License - Based on AnythingLLM by Mintplex Labs
