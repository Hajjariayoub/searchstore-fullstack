# ---------- Stage 1 : Build ----------
FROM node:20-alpine AS build
WORKDIR /app

# on copie d'abord package*.json pour profiter du cache Docker
COPY package*.json ./
RUN npm ci

# puis tout le code source
COPY . .
RUN npm run build

# ---------- Stage 2 : Serveur Nginx ----------
FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/build /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]