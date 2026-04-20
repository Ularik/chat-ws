import { Box, Button, TextField } from "@mui/material";
import type { ComingMessage, User } from "../types";
import { useRef, useState, useEffect } from "react";
import { useNavigate } from "react-router";


interface Props {
    user: User | null;
}

const Chat: React.FC<Props> = ({ user }) => {
    const navigate = useNavigate();

      const [message, setMessage] = useState<ComingMessage>({
        type: "SEND_MESSAGE",
        user: user?.username,
        payload: "",
      });
      const [lastMessages, setLastMessages] = useState<ComingMessage[]>([]);
    
      const ws = useRef<WebSocket | null>(null);

      const changePayload = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setMessage(prevState => ({ ...prevState, [name]: value }));
      };

      const sendMessage = (e: React.FormEvent) => {
        e.preventDefault();
        if (message.payload.trim() === '') return;

        if (ws.current) {
            console.log(message)
            ws.current.send(JSON.stringify(message));
            setMessage({
              type: "SEND_MESSAGE",
              user: user?.username,
              payload: "",
            });
        }
      }
    
    useEffect(() => {
    if (!user) {
        navigate("/login");
        return;
    }

    const socket = new WebSocket("ws://localhost:8001/chat/");
    ws.current = socket;

    socket.onopen = () => {
        console.log("Connected to WS");
        socket.send(
        JSON.stringify({
            type: "LOGIN",
            user: user.username,
            payload: "",
        }),
        );
    };

    socket.onmessage = (event) => {
        const decodedMessage = JSON.parse(event.data) as ComingMessage;
        if (decodedMessage.type === "SEND_MESSAGE") {
            setLastMessages((prev) => [...prev, decodedMessage]);
        }
    };

    socket.onclose = () => console.log("ws closed");

    return () => {
        if (socket.readyState === WebSocket.OPEN) {
        socket.send(
            JSON.stringify({ type: "LOGOUT", user: user.username, payload: "" }),
        );
        }
        socket.close();
    };
    }, [user, navigate]);

    return (
      <>
        <Box component={"form"} onSubmit={sendMessage} sx={{ width: "100%" }}>
          <Box sx={{ minHeight: "400px", width: "100%" }}>
            {lastMessages.map((message) => (
              <Box sx={{ borderBottom: "1px solid black", padding: 3 }}>
                {message.payload}
              </Box>
            ))}
          </Box>
          <TextField
            type="outline"
            maxRows={2}
            name="payload"
            value={message.payload}
            onChange={changePayload}
          />
          <Button type="submit" variant="outlined">Send</Button>
        </Box>
      </>
    );
};

export default Chat;