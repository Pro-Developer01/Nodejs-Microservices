# FROM node:20-alpine

# WORKDIR /app

# COPY package*.json .

# RUN npm install

# COPY . .

# EXPOSE 3001

# CMD ["node", "index.js"]

FROM node:18
WORKDIR /app
COPY package*.json ./ 
RUN npm install
COPY . .
EXPOSE 3003
CMD [ "node", "index.js" ]