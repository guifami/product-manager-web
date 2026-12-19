FROM node:24-alpine AS dependencies
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM dependencies AS api
# The server writes to this folder, so it belongs to the user that runs it.
COPY --chown=node db.json /data/
USER node
EXPOSE 3000
CMD ["npx", "json-server", "--watch", "/data/db.json", "--host", "0.0.0.0", "--port", "3000"]

FROM dependencies AS build
COPY . .
RUN npx ng build --configuration production,api

FROM nginxinc/nginx-unprivileged:1.29-alpine AS web
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/product-manager-web/browser /usr/share/nginx/html
EXPOSE 8080
