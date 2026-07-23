# Stage 1: Build the React app
FROM node:20-alpine as build-stage

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

# Pass build arguments if needed (e.g. for Vite environment variables)
ARG VITE_N8N_WEBHOOK_URL=https://n8n.radityarakha.my.id/webhook/sakai-ingest
ENV VITE_N8N_WEBHOOK_URL=$VITE_N8N_WEBHOOK_URL

ARG VITE_SAKAI_TOKEN=sakai-rahasia-2024
ENV VITE_SAKAI_TOKEN=$VITE_SAKAI_TOKEN

ARG VITE_N8N_AUTH_HEADER=12345678
ENV VITE_N8N_AUTH_HEADER=$VITE_N8N_AUTH_HEADER

RUN npm run build

# Stage 2: Serve the app with Nginx
FROM nginx:stable-alpine

COPY --from=build-stage /app/dist /usr/share/nginx/html

# Custom nginx config to handle SPA routing if necessary
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
