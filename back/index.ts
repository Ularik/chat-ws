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

const connectedClients: WebSocket[] = [];

app.ws("/chat", async (ws, req) => {
  console.log("User connected");

  const lastMessages = await MessagesOrm.find().sort({ createdAt: -1 }).limit(30);
  connectedClients.push(ws);

  lastMessages.forEach(message => {
    ws.send(JSON.stringify(message));
  })

  let user: HydratedDocument<UserFields> | undefined = undefined;

  ws.on("message", async (message) => {
    const commingMes = JSON.parse(message.toString()) as ComingMessage;
    try {
      if (commingMes.type === 'SEND_MESSAGE') {
        const newMess = new MessagesOrm({
          type: commingMes.type,
          user: user,
          payload: commingMes.payload
        });
        await newMess.save();

        connectedClients.forEach((client) => {
          client.send(JSON.stringify(commingMes));
        });
      } else if (commingMes.type === 'LOGIN') {
          console.log(user, commingMes);
        const userAuth = await UserOrm.findOne({ username: commingMes.user });
        if (userAuth) user = userAuth;
        console.log(user);
      } else if (commingMes.type === 'LOGOUT') {
        user = undefined;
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
