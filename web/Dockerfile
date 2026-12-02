# syntax=docker/dockerfile:1
# The nginx front: the www.splinter3d.com landing page (built from landing/), and
# perf.splinter3d.com (telemetry privacy page + Grafana). Build context: the repository root.

FROM node:22-alpine AS landing
WORKDIR /landing
COPY landing/package.json landing/package-lock.json ./
RUN npm ci
COPY landing/ ./
RUN npm run build

FROM nginx:1-alpine
COPY web/nginx.conf /etc/nginx/conf.d/default.conf
COPY web/landing-headers.conf /etc/nginx/landing-headers.conf
COPY web/privacy /usr/share/nginx/html/privacy
COPY --from=landing /landing/dist /usr/share/nginx/landing
