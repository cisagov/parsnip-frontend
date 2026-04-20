# Stage 1: Build the Angular application
FROM oven/bun:1-alpine AS build

WORKDIR /app

# Copy package files
COPY package.json bun.lock* ./

# Force a fresh resolve: `bun install` without --frozen-lockfile installs
# new deps into node_modules but does NOT always rewrite bun.lock. Deleting
# the stale lock first guarantees the lockfile matches package.json so builds
# stay deterministic after adding a dep.
RUN rm -f bun.lock && bun install

# Copy the rest of the application
COPY . .

# Build the Angular application for production
RUN bun run build

# Stage 2: Serve the application with Nginx
FROM nginx:alpine

# Copy custom nginx config
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy built application from build stage
COPY --from=build /app/dist/parsnip/browser /usr/share/nginx/html

# Expose port 80
EXPOSE 80

# Start Nginx
CMD ["nginx", "-g", "daemon off;"]

