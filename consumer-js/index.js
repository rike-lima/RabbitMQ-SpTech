import express from "express";
import amqplib from "amqplib";
import dotenv from "dotenv";

dotenv.config();

const HTTP_PORT   = Number(process.env.HTTP_PORT ?? 5000);
const R_HOST      = process.env.RABBIT_HOST ?? "localhost";
const R_PORT      = Number(process.env.RABBIT_PORT ?? 5672);
const R_USER      = process.env.RABBIT_USER ?? "myuser";
const R_PASS      = process.env.RABBIT_PASS ?? "secret";
const EXCHANGE    = process.env.RABBIT_EXCHANGE ?? "example.fanout.exchange";
const QUEUE       = process.env.RABBIT_QUEUE ?? "example.queue";
const BUFFER_LIMIT= Number(process.env.BUFFER_LIMIT ?? 200);

const app = express();

const messages = [];
function pushMessage(msg) {
  messages.unshift(msg);
  if (messages.length > BUFFER_LIMIT) messages.pop();
}

let connection = null;
let channel = null;
let stopping = false;

async function connectAndConsume() {
  while (!stopping) {
    try {
      const url = `amqp://${encodeURIComponent(R_USER)}:${encodeURIComponent(R_PASS)}@${R_HOST}:${R_PORT}`;
      connection = await amqplib.connect(url, { heartbeat: 30 });
      connection.on("close", () => console.log("[amqp] conexão fechada"));
      connection.on("error", err => console.error("[amqp] erro conexão:", err?.message));

      channel = await connection.createChannel();
      await channel.assertExchange(EXCHANGE, "fanout", { durable: true });
      await channel.assertQueue(QUEUE, { durable: true });
      await channel.bindQueue(QUEUE, EXCHANGE, "");
      await channel.prefetch(20);

      console.log(`[amqp] consumindo de ${QUEUE} (exchange=${EXCHANGE}, tipo=fanout)`);

      await channel.consume(QUEUE, (msg) => {
        if (!msg) return;
        try {
          const content = msg.content.toString("utf8");
          let payload;
          try {
            payload = JSON.parse(content);
          } catch {
            payload = { raw: content };
          }
          pushMessage(payload);
        } finally {
          channel.ack(msg);
        }
      }, { noAck: false });

      return;
    } catch (err) {
      console.error("[amqp] falha ao conectar/consumir:", err?.message);
      await new Promise(r => setTimeout(r, 3000));
    }
  }
}

// Endpoints
app.get("/messages", (_req, res) => {
  res.status(200).json(messages);
});

app.get("/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
    buffer: messages.length,
    exchange: EXCHANGE,
    queue: QUEUE
  });
});


process.on("SIGINT", async () => {
  console.log("Encerrando…");
  stopping = true;
  try { await channel?.close(); } catch {}
  try { await connection?.close(); } catch {}
  process.exit(0);
});

app.listen(HTTP_PORT, () => {
  console.log(`[http] listening on http://localhost:${HTTP_PORT}`);
  connectAndConsume().catch(err => console.error(err));
});
