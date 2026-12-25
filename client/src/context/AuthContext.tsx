
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import type {
  AuthUser,
  LoginCredentials,
  RegisterCredentials,
} from "../types/auth";

import {
  login as loginApi,
  register as registerApi,
  logout as logoutApi,
  refreshSession,
} from "../services/auth.api";

import {
  setAccessToken as setAccessTokenStore,
  subscribeToAccessToken,
} from "../services/tokenStore";

interface AuthContextType {
  user: AuthUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (credentials: RegisterCredentials) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const isAuthenticated = user !== null && accessToken !== null;
const login = async (credentials: LoginCredentials) => {
  const response = await loginApi(credentials);
  const session = response.data;

  setUser(session.user);
  setAccessToken(session.accessToken);
  setAccessTokenStore(session.accessToken);
};
  const register = async (credentials: RegisterCredentials) => {
  const response = await registerApi(credentials);
  const session = response.data;

  setUser(session.user);
  setAccessToken(session.accessToken);
  setAccessTokenStore(session.accessToken);
};

  const logout = async () => {
  try {
    await logoutApi();
  } finally {
    setUser(null);
    setAccessToken(null);
    setAccessTokenStore(null);
  }
};

useEffect(() => {
  const unsubscribe = subscribeToAccessToken((token) => {
    setAccessToken(token);
  });

  return unsubscribe;
}, []);
  useEffect(() => {
    const initializeAuth = async () => {
      try {
       const response = await refreshSession();
const session = response.data;

setUser(session.user);
setAccessToken(session.accessToken);
setAccessTokenStore(session.accessToken);
    } catch {
  setUser(null);
  setAccessToken(null);
  setAccessTokenStore(null);
} finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        isAuthenticated,
        isLoading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (context === undefined) {
    throw new Error(
      "useAuth must be used within an AuthProvider"
    );
  }

  return context;
}
