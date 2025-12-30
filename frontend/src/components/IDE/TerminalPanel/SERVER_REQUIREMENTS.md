# Terminal Panel Server Requirements

This document outlines the server-side endpoints and configurations required for the Terminal Panel to function with a real backend terminal.

## Overview

The Terminal Panel requires a backend service that can:
1. Create and manage pseudo-terminal (PTY) sessions
2. Handle WebSocket connections for real-time terminal I/O
3. Execute commands securely within isolated environments
4. Manage terminal session lifecycle

## Required API Endpoints

### REST Endpoints

All endpoints should be prefixed with `/api/terminal/`.

#### 1. Health Check

```
GET /api/terminal/health
```

**Response:**
```json
{
  "status": "healthy",
  "version": "1.0.0"
}
```

#### 2. Create Terminal Session

```
POST /api/terminal/sessions
```

**Request Body:**
```json
{
  "shell": "bash",           // Optional: bash, zsh, sh, powershell, cmd
  "cwd": "/home/user",       // Optional: Initial working directory
  "env": {                   // Optional: Additional environment variables
    "TERM": "xterm-256color"
  },
  "cols": 80,                // Optional: Initial columns (default: 80)
  "rows": 24                 // Optional: Initial rows (default: 24)
}
```

**Response:**
```json
{
  "success": true,
  "sessionId": "sess_abc123xyz",
  "shell": "bash",
  "cwd": "/home/user",
  "createdAt": "2024-12-28T10:00:00Z"
}
```

**Error Response:**
```json
{
  "success": false,
  "error": "Failed to create terminal session",
  "code": "SESSION_CREATE_FAILED"
}
```

#### 3. List Terminal Sessions

```
GET /api/terminal/sessions
```

**Response:**
```json
{
  "success": true,
  "sessions": [
    {
      "sessionId": "sess_abc123xyz",
      "shell": "bash",
      "cwd": "/home/user",
      "createdAt": "2024-12-28T10:00:00Z",
      "lastActivity": "2024-12-28T10:30:00Z",
      "isActive": true
    }
  ]
}
```

#### 4. Get Session Info

```
GET /api/terminal/sessions/:sessionId
```

**Response:**
```json
{
  "success": true,
  "session": {
    "sessionId": "sess_abc123xyz",
    "shell": "bash",
    "cwd": "/current/working/dir",
    "env": {},
    "cols": 80,
    "rows": 24,
    "createdAt": "2024-12-28T10:00:00Z",
    "lastActivity": "2024-12-28T10:30:00Z",
    "isActive": true
  }
}
```

#### 5. Close Terminal Session

```
DELETE /api/terminal/sessions/:sessionId
```

**Response:**
```json
{
  "success": true,
  "message": "Session closed successfully"
}
```

#### 6. Resize Terminal Session

```
POST /api/terminal/sessions/:sessionId/resize
```

**Request Body:**
```json
{
  "cols": 120,
  "rows": 40
}
```

**Response:**
```json
{
  "success": true
}
```

#### 7. Execute Command (One-shot)

```
POST /api/terminal/execute
```

**Request Body:**
```json
{
  "command": "ls -la",
  "cwd": "/home/user",        // Optional
  "env": {},                  // Optional
  "timeout": 30000            // Optional: Timeout in milliseconds
}
```

**Response:**
```json
{
  "success": true,
  "output": "total 48\ndrwxr-xr-x  12 user user 4096 Dec 28 10:00 .\n...",
  "exitCode": 0,
  "executionTime": 150
}
```

#### 8. Get Available Shells

```
GET /api/terminal/shells
```

**Response:**
```json
{
  "success": true,
  "shells": ["bash", "zsh", "sh"],
  "defaultShell": "bash"
}
```

### WebSocket Endpoint

```
WS /api/terminal/ws/:sessionId
```

The WebSocket connection handles real-time terminal I/O.

#### Connection

1. Client connects to `ws://[host]/api/terminal/ws/:sessionId`
2. Server validates the session ID
3. If valid, the connection is established
4. If invalid, the connection is closed with code 4001

#### Message Types

**Client to Server:**

1. **Terminal Input (Raw)**
   - Send raw text/bytes directly as the WebSocket message
   - Example: User types "ls\n" -> send "ls\n"

2. **Resize Event (JSON)**
   ```json
   {
     "type": "resize",
     "cols": 120,
     "rows": 40
   }
   ```

3. **Control Commands (JSON)**
   ```json
   {
     "type": "control",
     "action": "sigint"  // or "sigterm", "sigkill"
   }
   ```

**Server to Client:**

1. **Terminal Output (Raw)**
   - Raw terminal output is sent directly as WebSocket messages
   - Includes ANSI escape codes for colors, cursor movement, etc.

2. **Session Events (JSON)**
   ```json
   {
     "type": "event",
     "event": "session_closed",
     "reason": "Idle timeout"
   }
   ```

#### Close Codes

| Code | Description |
|------|-------------|
| 1000 | Normal closure |
| 4001 | Invalid session ID |
| 4002 | Session expired |
| 4003 | Authentication failed |
| 4004 | Rate limited |
| 4005 | Server error |

## Security Considerations

### 1. Authentication & Authorization

- All terminal endpoints should require authentication
- Use the same authentication mechanism as other API endpoints
- Consider role-based access control for terminal access
- Terminal access should be restricted to authorized users only

### 2. Session Isolation

- Each terminal session should run in an isolated environment
- Consider using:
  - Docker containers
  - User namespaces
  - chroot jails
  - Virtual machines
- Sessions should not be able to access other users' data

### 3. Resource Limits

- CPU time limits per session
- Memory limits per session
- Maximum number of concurrent sessions per user
- Session timeout (idle and absolute)
- Command output size limits

### 4. Command Restrictions

Consider implementing:
- Command allowlists/blocklists
- Restricted shell environments
- Sandboxed execution
- Audit logging of all commands

### 5. Rate Limiting

- Limit WebSocket message frequency
- Limit command execution rate
- Limit session creation rate

### 6. Input Validation

- Sanitize shell selection input
- Validate working directory paths
- Validate environment variable names and values
- Limit input size

### 7. Network Security

- Use WSS (WebSocket Secure) in production
- Implement proper CORS policies
- Consider IP-based restrictions

## Implementation Recommendations

### Node.js Implementation

Use `node-pty` for PTY management:

```javascript
const pty = require('node-pty');

const shell = process.platform === 'win32' ? 'powershell.exe' : 'bash';
const ptyProcess = pty.spawn(shell, [], {
  name: 'xterm-256color',
  cols: 80,
  rows: 24,
  cwd: process.env.HOME,
  env: process.env
});

ptyProcess.onData((data) => {
  // Send data to WebSocket client
});

// Handle resize
ptyProcess.resize(cols, rows);

// Handle input from WebSocket
ptyProcess.write(data);
```

### Docker Integration

For containerized terminals:

```javascript
const Docker = require('dockerode');
const docker = new Docker();

async function createTerminalContainer() {
  const container = await docker.createContainer({
    Image: 'terminal-sandbox',
    Cmd: ['/bin/bash'],
    Tty: true,
    OpenStdin: true,
    AttachStdin: true,
    AttachStdout: true,
    AttachStderr: true,
    HostConfig: {
      Memory: 256 * 1024 * 1024, // 256MB
      CpuPeriod: 100000,
      CpuQuota: 50000, // 50% CPU
      NetworkMode: 'none', // Disable networking if not needed
    }
  });

  await container.start();
  return container;
}
```

### Session Management

```javascript
class TerminalSessionManager {
  constructor() {
    this.sessions = new Map();
    this.maxSessionsPerUser = 5;
    this.sessionTimeout = 30 * 60 * 1000; // 30 minutes
  }

  createSession(userId, options) {
    // Check session limits
    const userSessions = this.getSessionsForUser(userId);
    if (userSessions.length >= this.maxSessionsPerUser) {
      throw new Error('Maximum sessions exceeded');
    }

    const sessionId = generateSecureId();
    const session = {
      id: sessionId,
      userId,
      pty: createPty(options),
      createdAt: new Date(),
      lastActivity: new Date(),
      timeout: setTimeout(() => this.closeSession(sessionId), this.sessionTimeout)
    };

    this.sessions.set(sessionId, session);
    return sessionId;
  }

  refreshActivity(sessionId) {
    const session = this.sessions.get(sessionId);
    if (session) {
      session.lastActivity = new Date();
      clearTimeout(session.timeout);
      session.timeout = setTimeout(
        () => this.closeSession(sessionId),
        this.sessionTimeout
      );
    }
  }

  closeSession(sessionId) {
    const session = this.sessions.get(sessionId);
    if (session) {
      session.pty.kill();
      clearTimeout(session.timeout);
      this.sessions.delete(sessionId);
    }
  }
}
```

## Environment Variables

The server should support these configuration options:

```
TERMINAL_ENABLED=true                    # Enable/disable terminal feature
TERMINAL_MAX_SESSIONS_PER_USER=5        # Maximum concurrent sessions per user
TERMINAL_SESSION_TIMEOUT=1800           # Session timeout in seconds
TERMINAL_IDLE_TIMEOUT=600               # Idle timeout in seconds
TERMINAL_DEFAULT_SHELL=bash             # Default shell
TERMINAL_ALLOWED_SHELLS=bash,zsh,sh     # Comma-separated list of allowed shells
TERMINAL_SANDBOX_ENABLED=true           # Enable Docker sandboxing
TERMINAL_WORKING_DIR=/home/user         # Default working directory
TERMINAL_MAX_OUTPUT_SIZE=1048576        # Max output size in bytes (1MB)
```

## Error Codes

| Code | Description |
|------|-------------|
| SESSION_CREATE_FAILED | Failed to create terminal session |
| SESSION_NOT_FOUND | Terminal session not found |
| SESSION_EXPIRED | Terminal session has expired |
| MAX_SESSIONS_EXCEEDED | Maximum concurrent sessions exceeded |
| UNAUTHORIZED | User not authorized for terminal access |
| SHELL_NOT_ALLOWED | Requested shell is not allowed |
| COMMAND_BLOCKED | Command is blocked by security policy |
| TIMEOUT | Operation timed out |
| RESOURCE_LIMIT | Resource limit exceeded |

## Frontend Integration

The frontend Terminal Panel uses the `TerminalService` (`/frontend/src/models/terminal.js`) to interact with these endpoints. Ensure the backend implements all required endpoints for full functionality.

### Minimal Implementation

For a minimal working implementation, you need:
1. `POST /api/terminal/sessions` - Create session
2. `DELETE /api/terminal/sessions/:sessionId` - Close session
3. `WS /api/terminal/ws/:sessionId` - WebSocket for I/O

### Full Implementation

For full functionality including AI integration:
1. All REST endpoints listed above
2. WebSocket endpoint with resize support
3. Session management with timeouts
4. Security measures as described

## Testing

Test the implementation with:

```bash
# Create a session
curl -X POST http://localhost:3001/api/terminal/sessions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{"shell": "bash"}'

# Connect via WebSocket (use wscat or similar)
wscat -c ws://localhost:3001/api/terminal/ws/sess_abc123xyz

# Close session
curl -X DELETE http://localhost:3001/api/terminal/sessions/sess_abc123xyz \
  -H "Authorization: Bearer <token>"
```
