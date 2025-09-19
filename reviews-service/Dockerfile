# Dockerfile for Node services (books-service and reviews-service)
FROM node:18-alpine

WORKDIR /app

# copy package.json first to leverage layer caching
COPY package*.json ./

RUN npm install --production

COPY . .

EXPOSE 5000

# For books-service, pass CMD via compose or keep generic:
CMD ["node", "index.js"]
