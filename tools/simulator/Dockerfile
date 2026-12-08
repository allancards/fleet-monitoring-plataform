FROM node:20-alpine
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

CMD ["sh", "-c", "node -e \"require('http').createServer((req,res)=>{res.writeHead(200);res.end('ok')}).listen(process.env.PORT||3005, '0.0.0.0')\" & npx tsx src/index.ts"]
