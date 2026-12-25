import api from "./api";


import type {
  ApiResponse,
  ApiMessageResponse,
  AuthSessionData,
  AuthUser,
  LoginCredentials,
  RegisterCredentials,
} from "../types/auth";

// Customer registration
export const register = async (
  credentials: RegisterCredentials
) => {
  const response = await api.post<
    ApiResponse<AuthSessionData>
  >("/auth/register", credentials);

  return response.data;
};

// Customer or admin login
export const login = async (
  credentials: LoginCredentials
) => {
  const response = await api.post<
    ApiResponse<AuthSessionData>
  >("/auth/login", credentials);

  return response.data;
};

// Refresh access token
export const refreshSession = async () => {
  const response = await api.post<
    ApiResponse<AuthSessionData>
  >("/auth/refresh");

  return response.data;
};

// Logout
export const logout = async () => {
  const response = await api.post<ApiMessageResponse>(
    "/auth/logout"
  );

  return response.data;
};
// Get authenticated user information
export const getCurrentUser = async () => {
  const response = await api.get<
    ApiResponse<{ user: AuthUser }>
  >("/auth/me");

  return response.data;
};