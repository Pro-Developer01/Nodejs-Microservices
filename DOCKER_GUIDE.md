# Docker Complete Guide - Study & Interview Preparation

## Table of Contents
1. [What is Docker?](#what-is-docker)
2. [Core Concepts](#core-concepts)
3. [Docker Commands](#docker-commands)
4. [Dockerfile Deep Dive](#dockerfile-deep-dive)
5. [Docker Compose](#docker-compose)
6. [Networking](#networking)
7. [Volumes & Data Persistence](#volumes--data-persistence)
8. [Best Practices](#best-practices)
9. [Common Interview Questions](#common-interview-questions)
10. [Real-World Examples](#real-world-examples)

---

## What is Docker?

**Docker** is a platform that allows you to package applications and their dependencies into lightweight, portable containers that can run consistently across different environments.

### Why Docker?

**The Problem:** "It works on my machine" 😫
- Your code works locally but breaks in production
- Different OS, versions, and dependencies cause issues
- Setting up development environments is time-consuming

**The Solution:** Docker containers ✅
- Package everything your app needs (code, runtime, libraries)
- Runs the same way everywhere (Windows, Mac, Linux, Cloud)
- Easy to share and deploy

### Key Benefits:
- **Consistency**: Same environment across dev, staging, production
- **Isolation**: Each container is separate (no conflicts)
- **Portability**: Build once, run anywhere
- **Scalability**: Easy to scale up/down
- **Resource Efficiency**: Uses less resources than virtual machines

---

## Core Concepts

### 1. Container vs Image

**Image** = Blueprint/Template (like a class in programming)
- Read-only file containing code, runtime, and dependencies
- Can create multiple containers from one image
- Examples: `node:20-alpine`, `mongo:7`, `nginx:latest`

**Container** = Running instance of an image (like an object instance)
- Isolated runtime environment
- Can be started, stopped, deleted
- Each container has its own file system, network, and processes

**Analogy**: 
- Image = Recipe
- Container = Actual dish made from the recipe

```bash
# Image (static blueprint)
docker pull node:20-alpine

# Container (running instance)
docker run -d --name my-app node:20-alpine node app.js
```

### 2. Dockerfile

A text file with instructions to build a Docker image. Think of it as a recipe that tells Docker how to create your application image.

**Example Dockerfile:**
```dockerfile
FROM node:20-alpine          # Base image (starting point)
WORKDIR /app                 # Set working directory
COPY package*.json .         # Copy dependency files
RUN npm install             # Install dependencies
COPY . .                    # Copy application code
EXPOSE 3001                 # Document the port (informational)
CMD ["node", "index.js"]    # Command to run when container starts
```

### 3. Docker Compose

A tool to define and run multi-container Docker applications. Instead of running multiple `docker run` commands, you define everything in a YAML file.

**Use Cases:**
- Applications with multiple services (database, API, frontend)
- Complex networking between services
- Environment variables management
- Volume management

---

## Docker Commands

### Basic Commands

#### Build an Image
```bash
# Build from Dockerfile in current directory
docker build -t my-app:latest .

# Build from specific Dockerfile
docker build -f Dockerfile.prod -t my-app:prod .
```
- `-t`: Tag/name the image (`name:tag` format)
- `.`: Build context (current directory)

#### Run a Container
```bash
# Run in foreground
docker run node:20-alpine node --version

# Run in background (detached)
docker run -d --name my-container node:20-alpine

# Run with port mapping
docker run -d -p 3000:3000 --name my-app my-app:latest

# Run with environment variable
docker run -e NODE_ENV=production my-app:latest

# Run with volume
docker run -v /host/path:/container/path my-app:latest
```

**Common Flags:**
- `-d`: Detached mode (run in background)
- `--name`: Give container a name
- `-p HOST:CONTAINER`: Port mapping (host:container)
- `-e`: Environment variable
- `-v`: Volume mount
- `--rm`: Automatically remove container when it stops
- `-it`: Interactive terminal

#### List Containers
```bash
# Running containers
docker ps

# All containers (including stopped)
docker ps -a

# Show only container IDs
docker ps -q
```

#### List Images
```bash
# All images
docker images

# Filter images
docker images | grep node
```

#### Stop/Start/Remove
```bash
# Stop a running container
docker stop container-name

# Start a stopped container
docker start container-name

# Restart a container
docker restart container-name

# Remove a stopped container
docker rm container-name

# Force remove running container
docker rm -f container-name

# Remove an image
docker rmi image-name

# Remove all stopped containers
docker container prune

# Remove unused images
docker image prune -a
```

#### View Logs
```bash
# View logs
docker logs container-name

# Follow logs (like tail -f)
docker logs -f container-name

# Last 100 lines
docker logs --tail 100 container-name

# Logs with timestamp
docker logs -t container-name
```

#### Execute Commands in Container
```bash
# Run a command in running container
docker exec container-name ls -la

# Interactive shell
docker exec -it container-name sh
# or
docker exec -it container-name bash

# Execute as root
docker exec -u root -it container-name sh
```

#### Inspect & Debug
```bash
# Inspect container details (JSON output)
docker inspect container-name

# Container resource usage (like top)
docker stats container-name

# See container processes
docker top container-name

# View container port mappings
docker port container-name
```

### Advanced Commands

#### Save/Load Images
```bash
# Save image to tar file
docker save -o my-app.tar my-app:latest

# Load image from tar file
docker load -i my-app.tar
```

#### Copy Files
```bash
# Copy from host to container
docker cp file.txt container-name:/path/

# Copy from container to host
docker cp container-name:/path/file.txt ./
```

#### Network Commands
```bash
# List networks
docker network ls

# Inspect network
docker network inspect network-name

# Create network
docker network create my-network

# Remove network
docker network rm network-name
```

#### Volume Commands
```bash
# List volumes
docker volume ls

# Inspect volume
docker volume inspect volume-name

# Create volume
docker volume create my-volume

# Remove volume
docker volume rm volume-name

# Remove unused volumes
docker volume prune
```

---

## Dockerfile Deep Dive

### Common Instructions

#### FROM
Specifies the base image to build upon.
```dockerfile
FROM node:20-alpine        # Use Node.js 20 on Alpine Linux
FROM ubuntu:22.04          # Use Ubuntu 22.04
FROM scratch              # Empty base (for minimal images)
```

**Why Alpine?**
- Smaller size (5MB vs 100MB+)
- Security-focused
- Fast downloads
- Good for production

#### WORKDIR
Sets the working directory (creates it if doesn't exist). All subsequent commands run from here.
```dockerfile
WORKDIR /app              # Sets /app as working directory
RUN pwd                   # Output: /app
```

#### COPY vs ADD
Both copy files, but `COPY` is preferred (simpler, more predictable).

```dockerfile
# COPY (recommended)
COPY package.json .                    # Copy single file
COPY src/ ./src/                       # Copy directory
COPY package*.json .                   # Wildcard pattern

# ADD (has extra features, avoid unless needed)
ADD https://example.com/file.tar.gz .  # Can download URLs
ADD file.tar.gz /app/                  # Can auto-extract archives
```

#### RUN
Executes commands during image build.
```dockerfile
RUN npm install                      # Single command
RUN apt-get update && \              # Multiple commands (chain)
    apt-get install -y curl && \
    apt-get clean
RUN ["npm", "install"]               # Exec form (JSON array)
```

#### CMD vs ENTRYPOINT

**CMD**: Default command when container starts (can be overridden)
```dockerfile
CMD ["node", "index.js"]             # Can override: docker run image npm start
CMD node index.js                    # Shell form
```

**ENTRYPOINT**: Main command (harder to override)
```dockerfile
ENTRYPOINT ["node"]                  # Always runs node
CMD ["index.js"]                     # Arguments to entrypoint
# Result: node index.js
```

**Key Difference:**
- `CMD`: Can be completely replaced: `docker run image sh`
- `ENTRYPOINT`: Arguments are appended: `docker run image index.js` → `node index.js`

#### ENV
Set environment variables (available at build and runtime).
```dockerfile
ENV NODE_ENV=production
ENV PORT=3000
ENV API_KEY=secret123                 # ⚠️ Don't put secrets here!

# Multiple variables
ENV NODE_ENV=production \
    PORT=3000 \
    DEBUG=false
```

#### EXPOSE
Documents which port the container listens on (doesn't actually publish it).
```dockerfile
EXPOSE 3000                           # Informational only
EXPOSE 3000/tcp                       # Specify protocol
EXPOSE 3000 3001                      # Multiple ports
```

#### ARG
Build-time variables (not available at runtime).
```dockerfile
ARG NODE_VERSION=20
FROM node:${NODE_VERSION}-alpine

# Pass during build: docker build --build-arg NODE_VERSION=18 .
```

#### USER
Switch to a non-root user (security best practice).
```dockerfile
RUN addgroup -g 1000 nodeuser && \
    adduser -D -u 1000 -G nodeuser nodeuser
USER nodeuser                         # Switch to non-root user
```

#### LABEL
Add metadata to images.
```dockerfile
LABEL maintainer="your-email@example.com"
LABEL version="1.0"
LABEL description="My awesome app"
```

### Multi-Stage Builds

Build smaller production images by using multiple stages.

```dockerfile
# Stage 1: Build
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci                              # Install dependencies
COPY . .
RUN npm run build                       # Build the app

# Stage 2: Production
FROM node:20-alpine
WORKDIR /app
COPY --from=builder /app/dist ./dist    # Copy only built files
COPY --from=builder /app/node_modules ./node_modules
COPY package*.json ./
EXPOSE 3000
CMD ["node", "dist/index.js"]
```

**Benefits:**
- Smaller final image (no build tools)
- Better security (fewer dependencies)
- Faster deployments

### .dockerignore

Similar to `.gitignore`, prevents unnecessary files from being copied.

```
node_modules
npm-debug.log
.git
.gitignore
.env
.nyc_output
coverage
*.md
Dockerfile
.dockerignore
```

---

## Docker Compose

### Basic Structure

```yaml
version: '3.8'  # Optional in newer versions
services:
  web:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
  db:
    image: postgres:15
    environment:
      - POSTGRES_PASSWORD=secret

volumes:
  db-data:

networks:
  app-network:
    driver: bridge
```

### Common Service Options

#### build
```yaml
services:
  app:
    build: ./app                    # Build from directory
    build:
      context: ./app                # Build context
      dockerfile: Dockerfile.prod   # Custom Dockerfile
      args:                         # Build arguments
        NODE_ENV: production
```

#### image
```yaml
services:
  db:
    image: mongo:7                  # Use pre-built image
    image: myregistry.com/app:v1    # From registry
```

#### ports
```yaml
ports:
  - "3000:3000"                     # host:container
  - "127.0.0.1:3000:3000"           # Bind to specific interface
  - "3000-3005:3000-3005"           # Port range
```

#### environment
```yaml
environment:
  - NODE_ENV=production             # Key=value format
  - PORT=3000
environment:
  NODE_ENV: production              # Object format (cleaner)
  PORT: 3000
env_file:
  - .env                            # Load from .env file
  - .env.production
```

#### volumes
```yaml
volumes:
  - /host/path:/container/path      # Bind mount
  - volume-name:/container/path     # Named volume
  - ./data:/app/data                # Relative path
  - type: tmpfs                     # Temporary filesystem
    target: /tmp
```

#### depends_on
Control startup order.
```yaml
services:
  app:
    depends_on:
      - db                          # Simple dependency
  app:
    depends_on:
      db:
        condition: service_healthy  # Wait for health check
        # conditions: service_started, service_healthy, service_completed_successfully
```

#### networks
```yaml
services:
  app:
    networks:
      - frontend
      - backend
networks:
  frontend:
    driver: bridge
  backend:
    driver: bridge
```

#### restart
```yaml
restart: no                         # Don't restart (default)
restart: always                     # Always restart
restart: on-failure                 # Only on failure
restart: unless-stopped             # Always, except if manually stopped
```

#### healthcheck
Monitor container health.
```yaml
healthcheck:
  test: ["CMD", "curl", "-f", "http://localhost:3000/health"]
  interval: 30s                     # Check every 30s
  timeout: 10s                      # Timeout after 10s
  retries: 3                        # Retry 3 times
  start_period: 40s                 # Grace period before first check
```

### Common Commands

```bash
# Start all services
docker-compose up

# Start in detached mode
docker-compose up -d

# Build and start
docker-compose up --build

# Stop services
docker-compose stop

# Stop and remove containers
docker-compose down

# Remove volumes too
docker-compose down -v

# View logs
docker-compose logs

# Follow logs
docker-compose logs -f

# Logs for specific service
docker-compose logs web

# Execute command in service
docker-compose exec web sh

# Scale services
docker-compose up --scale web=3

# Validate compose file
docker-compose config

# List running services
docker-compose ps
```

---

## Networking

### Default Networks

Docker creates three networks by default:

1. **bridge** (default): Default network for containers
2. **host**: Uses host's network directly
3. **none**: No network access

### Network Drivers

#### Bridge (default)
```bash
# Containers on same network can communicate by name
docker network create my-network
docker run --network my-network --name app1 my-app
docker run --network my-network --name app2 my-app
# app1 can reach app2 via: http://app2:3000
```

#### Host
```bash
# Container uses host's network (faster, less isolation)
docker run --network host my-app
# App accessible directly on host's IP
```

#### None
```bash
# No network access (isolated)
docker run --network none my-app
```

### Custom Networks

```yaml
networks:
  frontend:
    driver: bridge
  backend:
    driver: bridge
    internal: true              # No external access
```

### Service Discovery

Containers on the same network can communicate using service names:

```yaml
services:
  api:
    networks:
      - app-network
  db:
    networks:
      - app-network
```
- API can connect to DB using: `mongodb://db:27017`
- Docker's built-in DNS resolves service names to IPs

### Port Mapping

```yaml
ports:
  - "3000:3000"    # Map host port 3000 to container port 3000
  # External:Internal
```

**Why use service names instead of localhost?**
- `localhost` inside container = the container itself
- Service name = other containers on the network
- In Docker Compose, use service names for inter-container communication

---

## Volumes & Data Persistence

### Types of Volumes

#### 1. Named Volumes (Recommended)
```yaml
volumes:
  db-data:                    # Named volume
services:
  db:
    volumes:
      - db-data:/data/db
```
- Managed by Docker
- Persistent across container restarts
- Good for databases

#### 2. Bind Mounts
```yaml
services:
  app:
    volumes:
      - ./src:/app/src        # Host directory
```
- Direct link to host filesystem
- Changes reflect immediately
- Good for development

#### 3. tmpfs Mounts
```yaml
volumes:
  - type: tmpfs
    target: /tmp
```
- Stored in memory
- Fast but temporary
- Lost when container stops

### Volume Commands

```bash
# List volumes
docker volume ls

# Inspect volume
docker volume inspect volume-name

# Create volume
docker volume create my-volume

# Remove volume
docker volume rm volume-name

# Remove unused volumes
docker volume prune
```

### When to Use What?

- **Named Volume**: Production databases, persistent data
- **Bind Mount**: Development (live code reload)
- **tmpfs**: Temporary files, cache

---

## Best Practices

### 1. Use .dockerignore
```
node_modules
.git
.env
*.log
```

### 2. Use Multi-Stage Builds
Keep production images small.

### 3. Don't Run as Root
```dockerfile
RUN adduser -D appuser
USER appuser
```

### 4. Use Specific Tags
```dockerfile
FROM node:20-alpine        # ✅ Good
FROM node:latest           # ❌ Bad (can break)
```

### 5. Minimize Layers
```dockerfile
# ❌ Bad (multiple layers)
RUN apt-get update
RUN apt-get install -y curl
RUN apt-get install -y git

# ✅ Good (single layer)
RUN apt-get update && \
    apt-get install -y curl git && \
    apt-get clean
```

### 6. Leverage Layer Caching
Order Dockerfile instructions from least to most frequently changing:
```dockerfile
COPY package*.json .       # Dependencies change less
RUN npm install
COPY . .                  # Code changes frequently
```

### 7. Don't Store Secrets in Images
```dockerfile
# ❌ Bad
ENV API_KEY=secret123

# ✅ Good
# Use environment variables at runtime
docker run -e API_KEY=secret123 my-app
```

### 8. Use Health Checks
```yaml
healthcheck:
  test: ["CMD", "curl", "-f", "http://localhost/health"]
  interval: 30s
  timeout: 10s
  retries: 3
```

### 9. Use docker-compose for Multi-Container Apps
Don't manually link containers.

### 10. Clean Up Regularly
```bash
docker system prune -a    # Remove unused resources
```

---

## Common Interview Questions

### 1. What is Docker and why use it?
**Answer:** Docker is a containerization platform that packages applications with dependencies. Benefits: consistency, isolation, portability, scalability, resource efficiency.

### 2. Difference between Container and Image?
**Answer:** 
- **Image**: Read-only template/blueprint
- **Container**: Running instance of an image
- Analogy: Image = Class, Container = Object instance

### 3. Difference between Docker and Virtual Machine?
**Answer:**
| Docker | Virtual Machine |
|--------|----------------|
| Shares host OS kernel | Has its own OS |
| Faster startup | Slower startup |
| Lower resource usage | Higher resource usage |
| Process-level isolation | Hardware-level isolation |

### 4. What is Dockerfile?
**Answer:** Text file with instructions to build a Docker image. Contains commands like FROM, COPY, RUN, CMD, etc.

### 5. Difference between CMD and ENTRYPOINT?
**Answer:**
- **CMD**: Default command, can be overridden
- **ENTRYPOINT**: Main command, arguments appended to it
- Use ENTRYPOINT for fixed executables, CMD for default arguments

### 6. What is Docker Compose?
**Answer:** Tool to define and run multi-container Docker applications using YAML files. Simplifies managing complex applications with multiple services.

### 7. What is a volume in Docker?
**Answer:** Mechanism to persist data outside container's lifecycle. Types: named volumes, bind mounts, tmpfs. Used for databases, file storage, etc.

### 8. How do containers communicate?
**Answer:** Through Docker networks. Containers on the same network can communicate using service names (Docker's built-in DNS).

### 9. What is multi-stage build?
**Answer:** Using multiple FROM statements to create smaller production images. Build stage has tools, production stage only has runtime files.

### 10. How to reduce Docker image size?
**Answer:**
- Use Alpine Linux base images
- Multi-stage builds
- Remove unnecessary files
- Combine RUN commands
- Use .dockerignore
- Don't install dev dependencies in production

### 11. What happens to data when container stops?
**Answer:** Data in container's filesystem is lost. Use volumes for persistence.

### 12. Difference between COPY and ADD?
**Answer:**
- **COPY**: Simple file copy (recommended)
- **ADD**: Can download URLs and extract archives (use sparingly)

### 13. What is .dockerignore?
**Answer:** Similar to .gitignore, excludes files from build context to reduce image size and build time.

### 14. How to pass environment variables?
**Answer:**
- Command line: `docker run -e KEY=value`
- Environment file: `docker run --env-file .env`
- Docker Compose: `environment:` section

### 15. What is docker-compose depends_on?
**Answer:** Controls startup order. Options: `service_started`, `service_healthy`, `service_completed_successfully`.

---

## Real-World Examples

### Example 1: Node.js Application

**Dockerfile:**
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3000
USER node
CMD ["node", "index.js"]
```

**docker-compose.yml:**
```yaml
services:
  api:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - PORT=3000
    depends_on:
      - db
    networks:
      - app-network

  db:
    image: mongo:7
    ports:
      - "27017:27017"
    volumes:
      - mongo-data:/data/db
    networks:
      - app-network

volumes:
  mongo-data:

networks:
  app-network:
    driver: bridge
```

### Example 2: Multi-Stage Build (React App)

```dockerfile
# Build stage
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Production stage
FROM nginx:alpine
COPY --from=builder /app/build /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### Example 3: Full-Stack Application

```yaml
services:
  frontend:
    build: ./frontend
    ports:
      - "80:80"
    depends_on:
      - backend
    networks:
      - app-network

  backend:
    build: ./backend
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=postgresql://user:pass@db:5432/mydb
    depends_on:
      db:
        condition: service_healthy
    networks:
      - app-network

  db:
    image: postgres:15
    environment:
      - POSTGRES_DB=mydb
      - POSTGRES_USER=user
      - POSTGRES_PASSWORD=pass
    volumes:
      - postgres-data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U user"]
      interval: 10s
      timeout: 5s
      retries: 5
    networks:
      - app-network

volumes:
  postgres-data:

networks:
  app-network:
    driver: bridge
```

---

## Quick Reference Cheat Sheet

### Essential Commands
```bash
# Build & Run
docker build -t my-app .
docker run -d -p 3000:3000 --name app my-app

# Container Management
docker ps
docker logs app
docker exec -it app sh
docker stop app
docker rm app

# Images
docker images
docker rmi my-app
docker pull node:20

# Compose
docker-compose up -d
docker-compose down
docker-compose logs -f
docker-compose exec service-name sh

# Cleanup
docker system prune -a
docker volume prune
```

### Common Dockerfile Pattern
```dockerfile
FROM base-image:tag
WORKDIR /app
COPY dependencies .
RUN install-command
COPY source-code .
EXPOSE port
CMD ["start-command"]
```

### Common docker-compose.yml Pattern
```yaml
services:
  service-name:
    build: .
    ports:
      - "host:container"
    environment:
      - KEY=value
    volumes:
      - volume-name:/path
    networks:
      - network-name
    depends_on:
      - other-service

volumes:
  volume-name:

networks:
  network-name:
```

---

## Additional Resources

- **Official Docker Docs**: https://docs.docker.com/
- **Docker Hub**: https://hub.docker.com/
- **Best Practices**: https://docs.docker.com/develop/dev-best-practices/
- **Dockerfile Reference**: https://docs.docker.com/reference/dockerfile/

---

**Happy Learning! 🐳**

*This guide covers Docker fundamentals, common patterns, and interview questions. Practice with your own projects to master these concepts!*
