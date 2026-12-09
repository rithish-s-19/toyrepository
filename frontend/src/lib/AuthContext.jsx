import { createContext } from "react";

const AuthContext = createContext({ user: null, onLogout: () => {} });

export default AuthContext;
