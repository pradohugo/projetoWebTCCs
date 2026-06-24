FROM node:20-alpine

WORKDIR /app

# Copia apenas os arquivos de dependência primeiro
# (aproveita o cache do Docker — só reinstala se mudar o package.json)
COPY package*.json ./

RUN npm install

# Copia o restante do código
COPY . .

EXPOSE 5173

CMD ["npm", "run", "dev"]
