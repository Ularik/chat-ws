export interface UserFields {
  username: string;
  password: string;
  confirmPassword: string;
  token: string;
  role: string;
  displayName: string;
  googleID?: string;
  avatar?: string;
  __confirmPassword: string;
}