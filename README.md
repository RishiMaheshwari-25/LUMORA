# Lumora


https://github.com/user-attachments/assets/49ab9067-4d9b-486c-92db-0bc3ee30b36e


# Lumora

**Lumora is a prompt-to-website builder.** Sign in with Google, name a project, and describe what you want. An AI agent writes the React code inside an isolated Kubernetes sandbox, and you watch the result update live in your browser. You can also edit the files yourself and use a terminal inside the sandbox.

## Project highlights

- **Full-stack, end to end:** a React frontend, Node.js microservices, an AI agent and the Kubernetes infrastructure that runs them.
- **Infrastructure created on demand:** the backend uses the Kubernetes API to create a new pod and service for each session, then removes them when idle.
- **AI that acts, not just chats:** the agent uses tools to inspect the project and write code straight into the running app.
- **Real-time experience:** agent progress streams over Server-Sent Events, the terminal runs over Socket.IO, and the preview updates through hot module reload.
- **Microservice architecture:** authentication, notifications, AI orchestration, sandbox management and request routing are separate services.
- **Event-driven messaging:** login emails go through a RabbitMQ queue, so sign-in does not wait for the email to be sent.

## Engineering challenges solved

| Challenge | Solution |
| --- | --- |
| Running each user's code separately | Every session gets its own pod with CPU and memory limits |
| Reaching pods that are created at runtime | A custom reverse proxy routes HTTP and WebSocket traffic by subdomain |
| Stopping idle pods from wasting resources | Redis keys with a 20-minute TTL; an expiry event triggers cleanup |
| Keeping work after a pod is deleted | A sidecar container syncs files to S3 and restores them into the next pod |
| Avoiding data loss during sync | Watching starts only after a successful restore, and operations on the same file run in order |
| Keeping credentials out of storage | The sync agent skips `.env`, key and credential files |
| Limiting what the backend can do in the cluster | An RBAC role restricted to managing pods and services |

## Features

- **Google sign-in** with a JWT session cookie, plus a login notification email
- **One sandbox per session:** a dedicated Kubernetes pod running a Vite + React template
- **AI coding agent** (LangChain + Gemini) that lists, reads and writes project files, streaming its progress to the chat
- **Live preview** with hot module reload on its own subdomain
- **Code editor and terminal** connected to the running sandbox
- **Persistent projects:** files are synced to Amazon S3 and restored into new sandboxes
- **Automatic cleanup:** sandboxes are deleted after 20 minutes without traffic

## Architecture

```mermaid
flowchart TB
    User(["Browser: React frontend"])

    subgraph cluster["Kubernetes cluster"]
        Ingress["NGINX Ingress"]
        Auth["Auth service"]
        Notify["Notification service"]
        API["Sandbox API"]
        AI["AI orchestration"]
        Router["Sandbox router"]

        subgraph pod["Sandbox pod (one per session)"]
            Vite["Vite dev server :5173"]
            Agent["File and terminal agent :3000"]
            Sync["Sync agent"]
            WS[("Shared /workspace volume")]
        end
    end

    Mongo[("MongoDB")]
    Redis[("Redis")]
    MQ[["RabbitMQ"]]
    S3[("Amazon S3")]
    Gemini["Google Gemini"]
    Gmail["Gmail"]

    User --> Ingress
    Ingress -->|/api/auth| Auth
    Ingress -->|/api/sandbox| API
    Ingress -->|/api/ai| AI
    Ingress -->|"*.preview / *.agent"| Router

    Auth --> Mongo
    Auth -->|login event| MQ
    MQ --> Notify
    Notify --> Gmail

    API --> Mongo
    API -->|set TTL key| Redis
    Redis -->|key expired| API
    API -->|create / delete| pod

    Router -->|refresh TTL| Redis
    Router -->|preview| Vite
    Router -->|files and terminal| Agent

    AI --> Gemini
    AI -->|read / write files| Agent

    Vite --- WS
    Agent --- WS
    Sync --- WS
    Sync <-->|save / restore| S3
```

## How it works

```mermaid
sequenceDiagram
    actor U as User
    participant F as Frontend
    participant A as Auth
    participant S as Sandbox API
    participant P as Sandbox pod
    participant AI as AI orchestration

    U->>F: Sign in with Google
    F->>A: OAuth flow
    A-->>F: JWT cookie
    U->>F: Enter a project title
    F->>S: POST /api/sandbox/project
    F->>S: POST /api/sandbox/start
    S->>P: Create pod and service
    S-->>F: sandboxId and preview URL
    P->>P: Copy template, restore files from S3
    U->>F: Send a prompt
    F->>AI: POST /api/ai/invoke
    AI->>P: List, read and update files
    AI-->>F: Progress stream (SSE)
    P-->>F: Preview hot reloads
```

### The sandbox pod

| Container | Role |
| --- | --- |
| `image-container` (init) | Copies the React template into the shared volume |
| `sandbox-container` | Runs the Vite dev server (port 5173) |
| `agent-container` | REST API for files and a Socket.IO terminal (port 3000) |
| `sync-agent-container` | Restores the project from S3, then mirrors every change back |

The router reads the request's hostname to find the sandbox:

- `<sandboxId>.preview.localhost` → the live preview
- `<sandboxId>.agent.localhost` → the file and terminal agent

Each request through the router renews the sandbox's Redis key. When the key expires, the Sandbox API deletes the pod and its service.

The sync agent never uploads `node_modules`, `.git`, `dist`, `.env` files or key and credential files.

## Tech stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, Vite, Tailwind CSS 4, Motion, xterm.js, Socket.IO client |
| Backend | Node.js 22, Express 5, Passport (Google OAuth), JWT |
| AI | LangChain, Google Gemini |
| Data and messaging | MongoDB, Redis, RabbitMQ, Amazon S3 |
| Infrastructure | Docker, Kubernetes, NGINX Ingress, Skaffold |

## Project structure

```
.
├── Frontend/              # React app (the Lumora UI)
│   └── src/
│       ├── api/           # Sandbox, agent and AI clients
│       ├── components/    # Auth, chat, code, preview, terminal, studio
│       ├── context/       # Sandbox and layout state
│       ├── hooks/
│       └── lib/           # SSE parsing, readiness polling
├── auth/                  # Google sign-in service
├── notification/          # RabbitMQ consumer that sends emails
├── ai-orchestration/      # LangChain coding agent and its file tools
├── Sandbox/
│   ├── server/            # Sandbox API: projects, pod lifecycle
│   ├── router/            # Reverse proxy for preview and agent subdomains
│   ├── agent/             # In-pod file API and terminal
│   ├── sync-agent/        # In-pod S3 sync
│   └── template/          # Starter React + Vite project
├── k8s/                   # Deployments, services, ingress, RBAC
└── skaffold.yml           # Builds all images and deploys them
```

## API overview

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/auth/google` | Start Google sign-in |
| GET | `/api/auth/google/callback` | OAuth callback, sets the session cookie |
| GET | `/api/sandbox/project` | List your projects (auth required) |
| POST | `/api/sandbox/project` | Create a project (auth required) |
| POST | `/api/sandbox/start` | Start a sandbox for a project (auth required) |
| POST | `/api/ai/invoke` | Send a prompt, receive a Server-Sent Events stream |

**Sandbox agent** (`<sandboxId>.agent.localhost`): `GET /list-files`, `GET /read-files`, `POST /create-files`, `PATCH /update-files`, plus the terminal over Socket.IO.

## Getting started

### Prerequisites

- Docker and a local Kubernetes cluster (such as Docker Desktop or minikube)
- `kubectl` and [Skaffold](https://skaffold.dev/)
- [NGINX Ingress Controller](https://kubernetes.github.io/ingress-nginx/)
- Node.js 22
- MongoDB, Redis and RabbitMQ instances
- An AWS S3 bucket (the name is set in `Sandbox/sync-agent/sync.js`)
- A Google OAuth client, with `http://localhost:5173/api/auth/google/callback` as an authorized redirect URI
- A Gemini API key

### 1. Clone

```bash
git clone https://github.com/RishiMaheshwari-25/LUMORA.git
cd LUMORA
```

### 2. Add secrets

Create `k8s/secrets.yml`. It is git-ignored; never commit it.

| Secret | Keys |
| --- | --- |
| `ai-secret` | `GEMINI_API_KEY` |
| `jwt` | `JWT_SECRET` |
| `google` | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN`, `EMAIL_USER` |
| `database` | `AUTH`, `SANDBOX` (MongoDB URIs), `REDIS_URL`, `RABBITMQ_URL` |
| `aws` | `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` |

Each one follows this format:

```yaml
apiVersion: v1
kind: Secret
metadata:
  name: jwt
type: Opaque
stringData:
  JWT_SECRET: "<your-secret>"
---
# add the other secrets here
```

### 3. Deploy the backend

```bash
skaffold dev
```

### 4. Forward the service ports

Run each command in its own terminal:

```bash
kubectl port-forward svc/sandbox-service 8080:80
kubectl port-forward svc/auth-service 3001:80
kubectl port-forward svc/ai-service 4000:80
```

Preview and agent traffic goes through the ingress on port 80.

### 5. Run the frontend

```bash
cd Frontend
npm install
npm run dev
```

Open <http://localhost:5173>. To change the defaults, copy `.env.example` to `.env.local`.
