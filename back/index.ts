import dotenv from "dotenv";
dotenv.config();

import express from "express";
import expressWs from "express-ws";
import WebSocket from "ws";
import cors from "cors";
import mongoose from "mongoose";
import usersRouter from "./routes/users";
import config from "./config";
import cookieParser from "cookie-parser";
import type { ComingMessage, UserFields } from "./types";
import MessagesOrm from "./models/Messages";
import UserOrm from "./models/User";
import { HydratedDocument } from "mongoose";


const baseApp = express();
const wsInstance = expressWs(baseApp);
const { app } = wsInstance;

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);

app.use(cookieParser());
app.use(express.json());
app.use(express.static(config.publicPath));
const port = 8001;


app.use("/users", usersRouter);

type Client = {
  ws: WebSocket;
  user: HydratedDocument<UserFields> | null;
};

const connectedClients: Client[] = [];


app.ws("/chat", async (ws, req) => {
  console.log("User connected");
  const client: Client = { ws, user: null };
  connectedClients.push(client);

  const lastMessages = await MessagesOrm.find()
    .sort({ createdAt: 1 })
    .populate("user", "username")
    .limit(30);
  lastMessages.forEach(message => {
    ws.send(JSON.stringify(message));
  });

  const broadcastUsers = () => {
    const users = connectedClients.filter((c) => c.user).map((c) => c.user!.username);

    connectedClients.forEach((c) => {
      c.ws.send(
        JSON.stringify({
          type: "USERS",
          payload: users,
        }),
      );
    });
  };

  ws.on("message", async (message) => {
    const commingMes = JSON.parse(message.toString()) as ComingMessage;

    try {
      if (commingMes.type === "LOGIN") {
        const user = await UserOrm.findOne({ token: commingMes.payload });

        if (!user) {
          ws.close();
          return;
        }

        client.user = user;
        broadcastUsers();
      } else if (commingMes.type === "SEND_MESSAGE") {
        if (!client.user) return;

        const data = {
          type: commingMes.type,
          user: client.user,
          payload: commingMes.payload,
        };

        const newMess = new MessagesOrm(data);

        await newMess.save();

        connectedClients.forEach((client) => {
          client.ws.send(JSON.stringify({...data, payload: [data.payload]}));
        });
      }
    } catch (err) {
      ws.send(JSON.stringify({ error: "Invalid message" }));
    }
  });

  ws.on("close", () => {
    const index = connectedClients.indexOf(client);
    connectedClients.splice(index, 1);
    console.log("User disconnected");
     broadcastUsers();
  });
});


const run = async () => {
  await mongoose.connect(config.db);

  app.listen(port, () => {
    console.log(`Server started on http://localhost:${port}`);
    console.log(`WebSocket endpoint: ws://localhost:${port}/chat`);
  });

  process.on("exit", () => {
    mongoose.disconnect();
  });
};

run().catch((err) => console.error(err));
