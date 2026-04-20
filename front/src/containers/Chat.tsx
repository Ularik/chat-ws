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

      const sendMessage = (e: React.FormEvent) => {
        e.preventDefault();
        if (message.payload.trim() === '') return;

        if (ws.current) {
            ws.current.send(JSON.stringify(message));
        }
      }
    
      useEffect(() => {
        if (user) {
            ws.current = new WebSocket("ws://localhost:8001/chat");
            ws.current.onclose = () => console.log("ws closed");
            ws.current.send(JSON.stringify({type: 'LOGIN', user: user.username, payload: ''}));

            ws.current.onmessage = (event) => {
            const decodedMessage = JSON.parse(event.data) as ComingMessage;
            const { type, payload } = decodedMessage;
            if (type === "SEND_MESSAGE") {
                setLastMessages(prevState => [...prevState, decodedMessage])
            } else if (type === "LOGIN") {
                console.log(payload);
            }

            return () => {
                if (ws.current) {
                    const logoutMessage: ComingMessage = {
                      type: "LOGOUT",
                      user: user?.username,
                      payload: "",
                    };
                    ws.current.send(JSON.stringify(logoutMessage));
                    ws.current.close();
                }
            };
            };
        } else {
            navigate('/login');
        }
      }, [user, ws.current]);
    return (
      <>
        <Box component={"form"} onSubmit={sendMessage} sx={{ width: '100%' }}>
            <Box sx={{ minHeight: '400px', width: '100%' }}>
                {lastMessages.map(message => (
                    <Box sx={{ borderBottom: '1px solid black', padding: 3 }}>{message.payload}</Box>
                ))}
            </Box>
          <TextField type="outline" maxRows={2} />
          <Button variant="outlined">Send</Button>
        </Box>
      </>
    );
};

export default Chat;