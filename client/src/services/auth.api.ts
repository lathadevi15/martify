import api from "./api";


import type {
  ApiResponse,
  ApiMessageResponse,
  AuthSessionData,
  AuthUser,
  LoginCredentials,
  RegisterCredentials,
} from "../types/auth";
// Holds an ongoing refresh request so concurrent callers
// can share the same request.
let refreshPromise: Promise<
  ApiResponse<AuthSessionData>
> | null = null;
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
// Refresh access token with single-flight protection
export const refreshSession = async () => {
  if (!refreshPromise) {
    refreshPromise = api
      .post<ApiResponse<AuthSessionData>>("/auth/refresh")
      .then((response) => response.data)
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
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