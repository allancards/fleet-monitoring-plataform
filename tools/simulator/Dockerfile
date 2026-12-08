FROM node:20-alpine
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# Abre uma porta HTTP mínima para satisfazer o Web Service gratuito do Render
CMD ["sh", "-c", "node -e \"require('http').createServer((req,res)=>res.end('ok')).listen(process.env.PORT||3005)\" & node dist/index.js"]