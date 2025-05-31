# Serve pre-built Angular application with nginx
FROM nginx:alpine

# Copy built application (assumes dist folder exists from local build)
COPY dist/frontend/browser /usr/share/nginx/html

# Copy nginx configuration
COPY nginx.conf /etc/nginx/nginx.conf

# Expose port 80
EXPOSE 80

# Start nginx
CMD ["nginx", "-g", "daemon off;"]