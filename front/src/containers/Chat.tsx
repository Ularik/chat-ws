import { Box, Button, TextField, Typography } from "@mui/material";
import type { ComingMessage, SendingMessage, User } from "../types";
import { useRef, useState, useEffect } from "react";
import { useNavigate } from "react-router";
import MessageItem from "../components/messages/MessageItem";
import { Grid } from "@mui/material";


interface Props {
    user: User | null;
}

const Chat: React.FC<Props> = ({ user }) => {
    const navigate = useNavigate();
    const [users, setUsers] = useState<string[]>([]);
      const [message, setMessage] = useState<SendingMessage>({
        type: "SEND_MESSAGE",
        user: user?.username,
        payload: "",
      });
      const [lastMessages, setLastMessages] = useState<ComingMessage[]>([]);
      
      const containerRef = useRef<HTMLDivElement | null>(null);
      const ws = useRef<WebSocket | null>(null);

      const changePayload = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setMessage(prevState => ({ ...prevState, [name]: value }));
      };

      const sendMessage = (e: React.FormEvent) => {
        e.preventDefault();
        if (message.payload.trim() === '') return;

        if (ws.current) {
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

    ws.current = new WebSocket("ws://localhost:8001/chat/");

    ws.current.onopen = () => {
      console.log("Connected to WS");
      ws.current?.send(
        JSON.stringify({
          type: "LOGIN",
          payload: user.token,
        }),
      );
    };

    ws.current.onmessage = (event) => {
      const decodedMessage = JSON.parse(event.data) as ComingMessage;
      if (decodedMessage.type === "SEND_MESSAGE") {
        setLastMessages((prev) => [...prev, decodedMessage]);
      } else if (decodedMessage.type === "USERS") {
        setUsers(decodedMessage.payload);
      }
    };

    ws.current.onclose = (e) => {
      console.log("ws closed", e.code, e.reason);
      ws.current = new WebSocket("ws://localhost:8001/chat/");
    };

    return () => {
          ws.current?.close();
    };
    }, []);

    useEffect(() => {
      containerRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [lastMessages]);

    return (
      <Grid container spacing={2}>
        <Grid size={4}>
          <Box>
            {users.map((name) => (
              <Typography key={name} sx={{ fontSize: "25px" }}>
                {name}
              </Typography>
            ))}
          </Box>
        </Grid>
        <Grid size={8}>
          <Box component={"form"} onSubmit={sendMessage} sx={{ width: "100%" }}>
            <Box
              sx={{
                minHeight: "400px",
                width: "100%",
                maxHeight: "500px",
                overflow: "auto",
              }}
            >
              {lastMessages.map((message, index) => {
                if (index !== lastMessages.length - 1) return <MessageItem key={message._id} message={message} />
                else return (
                  <Box key={message._id} ref={containerRef}>
                    <MessageItem message={message} />
                  </Box>
                );
              }
              )}
            </Box>
            <TextField
              type="outline"
              maxRows={2}
              name="payload"
              value={message.payload}
              onChange={changePayload}
            />
            <Button sx={{ marginLeft: 3}} type="submit" variant="outlined">
              Send
            </Button>
          </Box>
        </Grid>
      </Grid>
    );
};

export default Chat;