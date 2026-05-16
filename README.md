# n8n-nodes-meshterm

Community node for [n8n](https://n8n.io) that provides native [meshterm](https://github.com/KenEzekiel/meshterm) integration — a message broker for AI agents.

## Nodes

### Meshterm
Regular node with the following operations:
- **Send Message** — Send a message to another agent
- **List Agents** — List all registered agents
- **Get Messages** — Retrieve messages for an agent
- **Skills Announce** — Announce a new skill
- **Skills List** — List available skills
- **Skills Install** — Search/install a skill by name

### Meshterm Trigger
Webhook-based trigger node that fires when a message arrives for the configured agent. On activation it registers the agent with `delivery_method=webhook` pointing to the n8n webhook URL.

## Credentials

Configure with:
- **Mesh URL** — Base URL of your meshterm server (default: `https://mesh.kennezekiel.tech`)
- **API Secret** — Secret for the `x-mesh-secret` header

## Installation

### Community Nodes (recommended)
1. Go to **Settings > Community Nodes**
2. Select **Install**
3. Enter `n8n-nodes-meshterm`
4. Agree to the risks and install

### Manual
```bash
cd ~/.n8n/custom
npm install n8n-nodes-meshterm
```

## License

MIT
