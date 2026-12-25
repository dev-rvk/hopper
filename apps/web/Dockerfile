FROM golang:1.27.1-alpine AS go

FROM node:24.24.0-alpine AS dependencies
COPY --from=go /usr/local/go /usr/local/go
ENV PATH="/usr/local/go/bin:${PATH}" GOMAXPROCS=2 GOFLAGS=-p=1 \
    NEXT_TELEMETRY_DISABLED=1 STORYBOOK_DISABLE_TELEMETRY=1
WORKDIR /hopper
RUN npm install --global pnpm@10.29.3
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/web/package.json apps/web/
COPY packages/ui/package.json packages/ui/
RUN pnpm install --frozen-lockfile
COPY apps/web/go.mod apps/web/go.sum apps/web/
RUN cd apps/web && go mod download
COPY . .

FROM dependencies AS build-storybook
RUN pnpm build:storybook

FROM busybox:1.37 AS storybook
COPY --from=build-storybook /hopper/packages/ui/storybook-static /site
USER nobody
EXPOSE 6006
CMD ["httpd", "-f", "-p", "6006", "-h", "/site"]

FROM dependencies AS build-web
RUN pnpm build

FROM node:24.24.0-alpine AS web
WORKDIR /hopper
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=4646
RUN mkdir /data && chown node:node /data
COPY --from=build-web /hopper/apps/web/.next/standalone ./
COPY --from=build-web /hopper/apps/web/.next/static ./apps/web/.next/static
USER node
EXPOSE 4646
CMD ["node", "apps/web/server.js"]
