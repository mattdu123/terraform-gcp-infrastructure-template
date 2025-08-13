# Development stage
FROM node:20-alpine AS development

WORKDIR /usr/src/app

# Install pnpm
RUN npm install -g pnpm

# Copy source code
COPY . .

# Install dependencies
RUN pnpm install

# Development command
CMD ["pnpm", "dev"]

# Build stage
FROM node:20-alpine AS build

WORKDIR /usr/src/app

# Install pnpm
RUN npm install -g pnpm

# Copy source code
COPY . .

# Install dependencies (including dev dependencies)
RUN pnpm install --frozen-lockfile

# Build arguments for environment variables
ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_SITE_URL

# Set environment variables for build
ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL}
ENV NEXT_PUBLIC_SITE_URL=${NEXT_PUBLIC_SITE_URL}

# Build application
RUN pnpm build

# Production stage
FROM node:20-alpine AS production

WORKDIR /usr/src/app

# Install pnpm
RUN npm install -g pnpm

# Copy package files and husky directory
COPY package.json pnpm-lock.yaml ./
COPY .husky/ ./.husky/

# Set NODE_ENV for husky to skip in production
ENV NODE_ENV=production

# Install production dependencies only
RUN pnpm install --frozen-lockfile --prod

# Copy built application
COPY --from=build /usr/src/app/.next ./.next
COPY --from=build /usr/src/app/public ./public
COPY --from=build /usr/src/app/node_modules ./node_modules
COPY --from=build /usr/src/app/package.json ./package.json

# Expose port
EXPOSE 3000

# Production command
CMD ["pnpm", "start"] 