FROM node:24-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY app.jsx catalog.js data.js ./
RUN npm run build

FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production PORT=3001
COPY package.json server.js catalog.js data.js index.html style.css ./
COPY assets/ ./assets/
COPY --from=build /app/site.js ./
USER node
EXPOSE 3001
CMD ["node", "server.js"]
