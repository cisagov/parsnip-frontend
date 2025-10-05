# Start the Parsnip Frontend Application

⚠️ **RECOMMENDED**: Use Docker instead! See `../DOCKER_SETUP_COMPLETE.md` for easier setup.

## Prerequisites Check (Manual Method)

Before starting, ensure:
1. ✅ Backend is running on http://localhost:5000
2. ✅ Node.js 18+ is installed
3. ✅ Angular CLI is installed globally

## Step 1: Install Dependencies

Open PowerShell in the frontend directory and run:

```powershell
cd C:\Users\inaru\Essentials\work\parsnip\frontend
npm install
```

This will install all required packages including:
- Angular 20
- RxJS for reactive programming
- TypeScript
- Development tools

## Step 2: Start the Development Server

```powershell
npm start
```

Or alternatively:

```powershell
ng serve
```

The application will:
- Compile TypeScript to JavaScript
- Start a development server on http://localhost:4200
- Watch for file changes and auto-reload
- Show compilation errors in the console

## Step 3: Open in Browser

Once you see "Compiled successfully", open your browser to:

```
http://localhost:4200
```

You should see the PARSNIP application with:
- Header navigation (Instructions, Files, Components, Review, Export Files)
- Landing page with Quick Start guide
- All routes working

## Troubleshooting

### Port 4200 is already in use
```powershell
ng serve --port 4201
```

### Backend connection errors
- Verify backend is running: http://localhost:5000
- Check CORS is enabled in the backend
- Verify `environment.ts` has correct API URL

### Compilation errors
- Delete `node_modules` and reinstall:
  ```powershell
  rm -r node_modules
  npm install
  ```

## What's Implemented

### ✅ Core Infrastructure
- Angular 20 with standalone components
- Routing with lazy loading
- HTTP client configured
- Services with signals for reactive state
- TypeScript models for all entities

### ✅ Pages
1. **Instructions** - Landing page with quick start
2. **Files** - Parser configurations list
3. **Components** - Tabbed view for Enums, BitFields, Objects
4. **Review** - Summary dashboard of all components
5. **Export** - IL file export for all entity types

### ✅ Features
- List views for all entity types
- Loading states
- Empty states
- Delete confirmations
- Download functionality
- Responsive design
- Modern UI matching wireframes

### 🚧 To Be Implemented (Phase 2)
- Add/Edit modals for all entities
- Expanded detail views
- Form validation
- Advanced object features (switches, dependencies)
- Search and filtering
- Drag-and-drop reordering

## Development Tips

### Hot Reload
The dev server watches for changes. Just save your files and the browser will auto-reload.

### View Network Requests
Open browser DevTools (F12) → Network tab to see API calls.

### Debug in VS Code
Use the Angular Language Service extension for better TypeScript support.

### Build for Production
```powershell
ng build --configuration production
```

Output will be in `dist/parsnip-frontend/browser/`
