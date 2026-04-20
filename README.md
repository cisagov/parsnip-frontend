# Parsnip Frontend

Angular application for authoring Parsnip IL. Talks to the Parsnip backend via a relative `/api/*` path so the bundle is deployment-agnostic.

This repo is self-contained — it has its own `docker-compose.yml` for standalone work, and it also slots in as a submodule of the `parsnip` superproject when you want to run it alongside the backend and compiler.

## API routing

All HTTP calls use the relative base path `/api`. Two surfaces translate that to the backend:

- **Docker / production:** `nginx.conf` proxies `/api/* → http://backend:5000/*` inside the compose network. No CORS dance, same-origin.
- **Local dev (`bunx ng serve`):** `proxy.conf.json` (wired through `angular.json` → `serve.options.proxyConfig`) proxies `/api/* → http://localhost:5000/*`. Start the backend on port 5000 first.

The upshot: frontend code never constructs absolute backend URLs. Change the backend host by adjusting nginx/proxy config, not application code.

## Docker

### Docker Compose (Standalone)

From `parsnip-frontend/`:

```bash
docker compose up --build
```

Then open http://localhost:4200. Note: this standalone compose only starts the frontend container; for a working UI you need a backend reachable at the Docker network alias `backend` on port 5000. For a full local stack, use the superproject's root-level compose instead.

### Docker Compose (Root-level, from the `parsnip` superproject)

From the superproject root, bring up the full stack (frontend + backend + database):

```bash
docker compose up --build
```

## Local Development Server

To start a local development server (requires backend running separately on port 5000), run:

```bash
bun install
bunx ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The proxy config handles the `/api/*` routing automatically; the application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Karma](https://karma-runner.github.io) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
