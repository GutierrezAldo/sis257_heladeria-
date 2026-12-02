FROM node:lts-alpine AS build-stage
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . ./
ARG VITE_BASE_URL_ENDPOINT=http://localhost:3000/api/v1
ENV VITE_BASE_URL_ENDPOINT=${VITE_BASE_URL_ENDPOINT}
RUN npm run build

FROM nginx:stable-alpine
COPY nginx.conf /etc/nginx/nginx.conf
RUN rm -rf /usr/share/nginx/html/*
COPY --from=build-stage /app/dist /usr/share/nginx/html
EXPOSE 85
CMD ["nginx", "-g", "daemon off;"]