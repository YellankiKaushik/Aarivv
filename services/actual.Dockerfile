FROM node:24-bookworm-slim
WORKDIR /app
COPY package.json package-lock.json ./
# Supply the server-compatible exact SDK version; never install on app startup.
ARG ACTUAL_API_VERSION
RUN test -n "$ACTUAL_API_VERSION" && npm ci --ignore-scripts --no-audit --no-fund && npm install --no-save --package-lock=false --ignore-scripts "@actual-app/api@$ACTUAL_API_VERSION"
COPY api ./api
COPY src ./src
COPY cloud/actual-service-client.mjs ./cloud/actual-service-client.mjs
COPY services/actual-service.mjs ./services/actual-service.mjs
USER node
ENV ACTUAL_SERVICE_BIND=0.0.0.0 PORT=4181
EXPOSE 4181
CMD ["node","services/actual-service.mjs"]
