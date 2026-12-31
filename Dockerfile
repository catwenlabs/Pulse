# syntax=docker/dockerfile:1.7
FROM node:22-alpine AS web

ARG VITE_SENTRY_DSN=""
ARG VITE_SENTRY_ENVIRONMENT="production"
ARG VITE_SENTRY_RELEASE=""
ARG SENTRY_ORG="catwen"
ARG SENTRY_PROJECT="pulse-web"

WORKDIR /src/web
COPY web/package.json web/package-lock.json ./
RUN npm ci
COPY web ./
RUN --mount=type=secret,id=sentry_auth_token \
    sh -eu -c 'if [ -f /run/secrets/sentry_auth_token ]; then export SENTRY_AUTH_TOKEN="$(cat /run/secrets/sentry_auth_token)"; fi; \
    VITE_SENTRY_DSN="$VITE_SENTRY_DSN" \
    VITE_SENTRY_ENVIRONMENT="$VITE_SENTRY_ENVIRONMENT" \
    VITE_SENTRY_RELEASE="$VITE_SENTRY_RELEASE" \
    SENTRY_ORG="$SENTRY_ORG" \
    SENTRY_PROJECT="$SENTRY_PROJECT" \
    npm run build'

FROM golang:1.25-alpine AS build

WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY cmd ./cmd
COPY internal ./internal
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/pulse ./cmd/pulse

FROM gcr.io/distroless/static-debian12:nonroot

ARG SENTRY_RELEASE=""
COPY --from=build /out/pulse /pulse
COPY --from=web /src/web/dist /web
ENV PULSE_WEB_DIR=/web
ENV SENTRY_RELEASE=${SENTRY_RELEASE}
EXPOSE 8080
ENTRYPOINT ["/pulse"]
