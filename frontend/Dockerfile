# Use Bun image for building
FROM oven/bun:1.1-alpine AS builder
WORKDIR /app

# Copy package files
COPY package.json bun.lockb ./

# Install dependencies
RUN bun install

# Copy source code
COPY . .

# Build the application
RUN bun run build

# Production stage
FROM nginx:alpine AS production
COPY --from=builder /app/dist/frontend /usr/share/nginx/html

# Development stage
FROM oven/bun:1.1-alpine

WORKDIR /app

# Install dependencies first for better caching
COPY package.json bun.lockb* ./
RUN bun install

# Copy source code
COPY . .

# Set proper permissions and ensure Angular CLI is available
RUN chmod -R 755 /app && \
    bun install -g @angular/cli

# Expose port
EXPOSE 4200

# Start development server
CMD ["bun", "run", "start", "--", "--host", "0.0.0.0", "--port", "4200", "--disable-host-check", "--poll=2000"]

# Default to development
FROM development