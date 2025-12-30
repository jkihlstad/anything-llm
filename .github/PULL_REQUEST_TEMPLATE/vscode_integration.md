## VS Code Integration PR

### Summary
<!-- Describe what this PR adds/changes -->

### Research URLs Used
<!-- List all official documentation URLs referenced -->
- [ ] VS Code Tree View API: https://code.visualstudio.com/api/extension-guides/tree-view
- [ ] VS Code Terminal API: https://code.visualstudio.com/api/references/vscode-api#Terminal
- [ ] xterm.js docs: https://xtermjs.org/docs/
- [ ] VS Code Extension API: https://code.visualstudio.com/api
- [ ] VS Code Webview API: https://code.visualstudio.com/api/extension-guides/webview

### Component Checklist
<!-- Check the components this PR touches -->
- [ ] Explorer component (`/frontend/components/Explorer`)
- [ ] Terminal component (`/frontend/components/Terminal`)
- [ ] Extensions Panel (`/frontend/components/ExtensionsPanel`)
- [ ] Layout changes (`/frontend/layout`)
- [ ] Backend APIs (`/backend/apis`)
- [ ] VS Code Integration scaffold (`/backend/vscodeIntegration`)

### Tests
- [ ] Explorer tests pass (`npm run test:explorer`)
- [ ] Terminal tests pass (`npm run test:terminal`)
- [ ] Extensions tests pass (`npm run test:extensions`)
- [ ] All integration tests pass (`npm run test:all`)

### CI Status
- [ ] Build passes
- [ ] Lint passes
- [ ] All tests pass

### Demo Steps
1. Clone the repo
2. Run `cd frontend && npm install`
3. Run `npm run dev`
4. Navigate to a workspace to see IDE features

### Screenshots
<!-- Add screenshots showing the feature in action -->

### Breaking Changes
<!-- List any breaking changes, or "None" -->

### Additional Notes
<!-- Any additional context or notes for reviewers -->
