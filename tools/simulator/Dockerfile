FROM node:20-alpine
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

# Abre a porta HTTP para o healthcheck do Render e inicia o simulador
CMD ["sh", "-c", "node -e \"require('http').createServer((req,res)=>res.end('ok')).listen(process.env.PORT||3005)\" & npx tsx src/index.ts"]