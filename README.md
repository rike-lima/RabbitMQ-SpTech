Produtor (Java/Spring) + Consumidor (Node.js) com RabbitMQ 


Visão Geral

 - Produtor (Java/Spring Boot) expõe POST /api/livros e publica o JSON recebido em um exchange Fanout no RabbitMQ.

 - Consumidor (Node.js/Express) lê da fila ligada ao mesmo exchange e expõe GET /messages para visualizar as mensagens recebidas.

 - RabbitMQ sobe via Docker Compose.

Requisitos para rodar

 - Docker Desktop (ou Docker + Docker Compose v2)

 - Java 21 + Maven 3.9+

 - Node.js 18+ + npm

Como subir o ambiente (passo a passo)

 - O Spring Boot está configurado para iniciar e parar o Docker Compose automaticamente ao subir/finalizar o produtor (via spring-boot-docker-compose).

 - Inicie a aplicação no IntelliJ, o docker será criado e começara a rodar.

  - Você verá nos logs algo como “Using Docker Compose file … compose.yaml” e o RabbitMQ será iniciado.

  - Suba o consumidor (via terminal bash e na pasta consumer-js/):

    npm install 
    npm start

 - Verifique a UI do RabbitMQ (opcional):
 http://localhost:15672 — usuário myuser, senha secret.

Como enviar uma mensagem para teste (endpoint do produtor)

 - URL: POST http://localhost:8080/api/livros

 - Headers: Content-Type: application/json

 - Exemplo de JSON:
 
  {
  "id": "3",
  "titulo": "Clean Code",
  "autor": "Robert C. Martin",
  "nota": 5,
  "tipo": "TECNICO",
  "lido": false
  }

 - Exemplo via curl:
  
   curl -X POST http://localhost:8080/api/livros \
  -H "Content-Type: application/json" \
  -d '{
    "id":"3",
    "titulo":"Clean Code",
    "autor":"Robert C. Martin",
    "nota":5,
    "tipo":"TECNICO",
    "lido":false
   }'

 - Resposta esperada do produtor: "Livro publicado com id=<ID>".   

Como verificar no consumidor (endpoint GET)

  - URL: GET http://localhost:5000/messages

  - Retorno esperado (exemplo):

   {
  "id": "3",
  "titulo": "Clean Code",
  "autor": "Robert C. Martin",
  "nota": 5,
  "tipo": "TECNICO",
  "lido": false
  }

 - Health-check do consumer: GET http://localhost:5000/health

Estrutura do arquivo

  rabbitmq.zip
 ├─ producer-java/                # PRODUTOR (Java/Spring)
 │  ├─ src/...
 │  ├─ pom.xml
 │  ├─ compose.yaml                 # RabbitMQ (Docker Compose)
 │  └─ src/main/resources/
 │     ├─ application.properties    # broker.exchange.name / broker.queue.name
 │     └─ application.yaml          # spring.docker.compose.* e spring.rabbitmq.*
 └─ js-consumer/                    # CONSUMIDOR (Node.js)
   ├─ index.js
   ├─ package.json
   └─ .env (opcional)






