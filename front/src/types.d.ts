export interface User {
  _id: string;
  username: string;
  displayName?: string;
  token: string;
  role: string;
}

export interface UserOnlyName {
  _id: string;
  username: string;
}

export interface ValidationError {
  errors: {
    [key: string]: {
      name: string;
      message: string;
    };
  };
  message: string;
  name: string;
  _message: string;
}

export interface GlobalError {
  error: string;
}

export interface RegisterMutation {
  username: string;
  password: string;
  confirmPassword: string;
}

export interface LoginMutation {
  username: string;
  password: string;
}

export interface ComingMessage {
  _id: string;
  type: "SEND_MESSAGE" | "LOGIN" | "LOGOUT" | "USERS";
  user?: UserOnlyName;
  payload: string[];
  createdAt: Date;
}

export interface SendingMessage {
  type: "SEND_MESSAGE" | "LOGIN" | "LOGOUT";
  user?: string;
  payload: string;
}
