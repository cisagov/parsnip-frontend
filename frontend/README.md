# Parser Configuration Frontend

This Angular application provides a visual interface for configuring network protocol parsers with support for TCP/IP, UDP, Layer 2 protocols, scopes, and user types.

Built with Angular 20.0.0 and Bun package manager.

## 🏗️ **Build & Deployment Workflow**

### **Important: Build Locally, Serve in Docker**

This project uses a **bare metal build + Docker serve** approach for optimal performance:

1. **Build locally** using Bun (fast, development-friendly)
2. **Serve in Docker** using nginx (production-ready, containerized)

### **Development Workflow**

```bash
# 1. Install dependencies (first time only)
bun install

# 2. Start development server (for active development)
bun run start
# Visit: http://localhost:4200

# 3. Build for production (before Docker deployment)
bun run build

# 4. Run in Docker (after building)
cd ..
docker-compose down
docker-compose build --no-cache frontend
docker-compose up frontend
# Visit: http://localhost:4200
```

### **⚠️ Critical Notes**

- **Always run `bun run build` before Docker commands**
- **Never try to build inside Docker** - it's slow and unnecessary
- **The `dist/` folder must exist before Docker build**
- **Docker only serves pre-built files, doesn't compile TypeScript**

## 🧩 **Application Structure**

### **Components**
- **Parser List** - Main configuration list view
- **Parser Detail** - Individual parser configuration
- **Add Parser Dialog** - Create new parsers
- **Add Scope Dialog** - Manage parser scopes

### **Features**
- ✅ Protocol configuration (TCP/IP, UDP, Layer 2)
- ✅ Color-coded scope management
- ✅ User type definitions
- ✅ Responsive design
- ✅ Form validation
- ✅ Modal dialogs

## 🔧 **Available Commands**

### **Development**
```bash
# Start development server with hot reload
bun run start

# Watch mode for continuous building
bun run watch

# Lint code
bun run lint
```

### **Production**
```bash
# Build for production (required before Docker)
bun run build

# Test production build locally
bun run build && npx http-server dist/frontend/browser
```

### **Testing**
```bash
# Run unit tests
bun run test

# Run e2e tests (if configured)
bun run e2e
```

## 🐳 **Docker Configuration**

The Dockerfile is optimized for serving pre-built Angular applications:

```dockerfile
# Serves pre-built files (no compilation in Docker)
FROM nginx:alpine
COPY dist/frontend/browser /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf
```

### **Docker-Compose Usage**

```bash
# Full rebuild workflow
bun run build                           # Build Angular app
docker-compose build --no-cache frontend # Build Docker image
docker-compose up frontend              # Start container

# Quick restart (if build unchanged)
docker-compose restart frontend
```

## 🛠️ **Code Scaffolding**

Generate new components:

```bash
# Create a new component
ng generate component component-name

# Create a new service
ng generate service service-name

# See all available schematics
ng generate --help
```

## 📁 **Project Structure**

```
frontend/
├── src/
│   ├── app/
│   │   ├── components/          # UI components
│   │   │   ├── parser-list/     # Main list view
│   │   │   ├── parser-detail/   # Configuration detail
│   │   │   ├── add-parser-dialog/
│   │   │   └── add-scope-dialog/
│   │   ├── services/            # Data services
│   │   ├── models/              # TypeScript interfaces
│   │   └── app.routes.ts        # Routing configuration
│   ├── styles.scss              # Global styles
│   └── index.html               # Main HTML template
├── dist/                        # Build output (created by bun run build)
├── Dockerfile                   # Docker configuration (nginx only)
├── nginx.conf                   # Custom nginx config for SPA
└── package.json                 # Dependencies and scripts
```

## 🚀 **Deployment**

1. **Local Development:**
   ```bash
   bun run start
   ```

2. **Docker Deployment:**
   ```bash
   bun run build
   docker-compose up frontend
   ```

3. **Production Deployment:**
   - Build: `bun run build`
   - Deploy `dist/frontend/browser/` to web server
   - Configure server for SPA routing (fallback to index.html)

## 🔍 **Troubleshooting**

### **Common Issues**

❌ **"No such file or directory: dist/frontend/browser"**
```bash
# Solution: Build the app first
bun run build
```

❌ **"Changes not showing in Docker"**
```bash
# Solution: Rebuild after making changes
bun run build
docker-compose build --no-cache frontend
docker-compose up frontend
```

❌ **"Angular routing not working in Docker"**
- ✅ Custom `nginx.conf` handles SPA routing
- ✅ All routes fallback to `index.html`

### **Performance Tips**

- Use `bun run start` for development (hot reload)
- Use Docker only for production testing
- Build locally for faster iteration
- Use `--no-cache` only when necessary

## 📚 **Additional Resources**

- [Angular CLI Documentation](https://angular.dev/tools/cli)
- [Bun Package Manager](https://bun.sh)
- [Docker Best Practices](https://docs.docker.com/develop/dev-best-practices/)
- [Nginx SPA Configuration](https://nginx.org/en/docs/)
