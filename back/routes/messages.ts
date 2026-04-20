import express from "express";
import expressWs from "express-ws";
import WebSocket from "ws";
import type { ComingMessage } from "../types";
import MessagesOrm from "../models/Messages";


const baseApp = express();
const wsInstance = expressWs(baseApp);
const { app } = wsInstance;

const connectedClients: WebSocket[] = [];

app.ws("/", (ws, req) => {
  console.log("User connected");
    const lastMessages = await MessagesOrm.find()
  connectedClients.push(ws);

  ws.on("message", (message) => {
    const commingMes = JSON.parse(message.toString()) as ComingMessage;

    try {
      if (commingMes.type === 'SEND_MESSAGE') {
        connectedClients.forEach((client) => {
          client.send(JSON.stringify(commingMes));
        });
        drowings.push(commingMes);
      }
    } catch (err) {
      ws.send(JSON.stringify({ error: "Invalid message" }));
    }
  });

  ws.on("close", () => {
    const user = connectedClients.indexOf(ws);
    connectedClients.splice(user, 1);
    console.log("User disconnected");
  });
});
