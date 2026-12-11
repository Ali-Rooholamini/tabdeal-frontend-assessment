# MCP Setup

Use these integrations for development context. Tool availability and authentication depend on the current session.

| Service | Role | Setup and verification |
| --- | --- | --- |
| GitHub | Confirm the assessment repository and inspect remote commits or branch context when needed. | Read access to `Ali-Rooholamini/tabdeal-frontend-assessment` and its `master` branch was verified. Work on the local assessment branch. |
| Figma | Read the assessment frames and extract design values and assets. | The project config points to the official remote MCP server with a read-only tool list. Authenticate with an account that can view the design and confirm a read against the linked node. The four frames were inspected in the browser. Authenticated MCP layer access still needs verification. |
| Nuxt | Consult official 4.x docs for routing, SSR, types, and deployment. | The project config points to the official Nuxt MCP server. Its endpoint responded to MCP initialization and tool discovery during planning. Check that the host loads the tools in a fresh session. |

## Codex

Codex loads project config when the repository is trusted. Keep OAuth credentials, personal tokens, and approval settings in the user's environment or Codex account settings. Reopen or refresh the session after configuration changes and verify with a small read.

Use the linked Figma frame and inspect the layers relevant to the current work. Use Nuxt MCP for architecture or version-sensitive questions and use the documentation site when MCP is unavailable. Publishing to GitHub requires the developer's explicit request.

[Assessment repository](https://github.com/Ali-Rooholamini/tabdeal-frontend-assessment) · [Figma Design Context](../development/figma.md) · [Codex project configuration](https://developers.openai.com/codex/config-basic) · [Figma MCP installation](https://developers.figma.com/docs/figma-mcp-server/remote-server-installation/) · [Nuxt MCP](https://nuxt.com/docs/4.x/guide/ai/mcp)
