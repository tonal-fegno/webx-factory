# WebX Hub: no dependencies, just Node.
FROM node:22-alpine
WORKDIR /hub
COPY core.mjs zoho.mjs server.mjs ./
ENV NODE_ENV=production PORT=8787 WEBX_DATA_DIR=/data
VOLUME /data
EXPOSE 8787
USER node
HEALTHCHECK CMD wget -qO- http://localhost:8787/healthz || exit 1
CMD ["node", "server.mjs"]
