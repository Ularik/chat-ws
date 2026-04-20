import { Route, Routes } from "react-router";
import Home from "./containers/Home";
import Chat from "./containers/Chat";
import Header from "./components/Header/Header";
import { Container } from "@mui/material";
import { selectUser } from "./components/users/store/usersSelectors";
import { useAppSelector } from "./app/hooks";
import Register from "./components/users/Register";


const App = () => {
  const user = useAppSelector(selectUser);

  return (
    <>
      <Header user={user} />
      <Container maxWidth="xl">
        <Routes>
          <Route path="/" element={<Chat user={user} />} />
          <Route path="/login" element={<Home />} />
          <Route path="/register" element={<Register />} />
        </Routes>
      </Container>
    </>
  );
}

export default App;
