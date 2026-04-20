import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import type { ComingMessage } from "../../types";
import { useNavigate } from "react-router";
import { Box } from "@mui/material";


interface Props {
  message: ComingMessage;
}


const MessageItem: React.FC<Props> = ({ message }) => {
  const navigate = useNavigate();
  const datetime = new Date(message.createdAt).toLocaleString();
  return (
    <Card
      onClick={() => navigate(`/posts/${message._id}`)}
      sx={{ maxWidth: 650, marginBlock: 3, cursor: "pointer" }}
    >
      <Box>
          <CardContent>
            <Typography
              gutterBottom
              sx={{
                color: "text.secondary",
                fontSize: 14,
              }}
            >
              {datetime} by{" "}
                {message.user?.username}
            </Typography>
            <Typography variant="h5" component="div" sx={{ marginBlock: 3 }}>
              {message.payload}
            </Typography>
          </CardContent>
      </Box>
    </Card>
  );
};

export default MessageItem;