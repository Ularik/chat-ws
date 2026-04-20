import mongoose from "mongoose";
import UserOrm from "./User";


const MessageSchema = new mongoose.Schema({
  type: {
    type: String,
    required: true,
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Users",
    required: true,
    validate: {
      validator: async (userId: string) => {
        const user = await UserOrm.findById(userId);
        return !!user;
      },
      message: "User does not exist",
    },
  },
  payload: String,
}, { timestamps: true });

const MessagesOrm = mongoose.model("Messages", MessageSchema);
export default MessagesOrm;
