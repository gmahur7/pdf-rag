import apiClient from "@/lib/axios";
import type {
  ApiResponse,
  LoginBody,
  LoginResponse,
  MeResponse,
  RefreshBody,
  RefreshResponse,
  RegisterBody,
} from "@/types/auth";

const AUTH_BASE = "/api/auth";

function unwrap<T>(res: { data: ApiResponse<T> }): T {
  const { data } = res.data;
  if (data === undefined) {
    throw new Error(res.data.message ?? "Unexpected response");
  }
  return data;
}

export async function register(body: RegisterBody): Promise<LoginResponse> {
  const res = await apiClient.post<ApiResponse<LoginResponse>>(
    `${AUTH_BASE}/register`,
    body
  );
  return unwrap(res);
}

export async function login(body: LoginBody): Promise<LoginResponse> {
  const res = await apiClient.post<ApiResponse<LoginResponse>>(
    `${AUTH_BASE}/login`,
    body
  );
  return unwrap(res);
}

export async function refresh(body: RefreshBody): Promise<RefreshResponse> {
  const res = await apiClient.post<ApiResponse<RefreshResponse>>(
    `${AUTH_BASE}/refresh`,
    body
  );
  return unwrap(res);
}

export async function me(): Promise<MeResponse> {
  const res = await apiClient.get<ApiResponse<{ user: MeResponse }>>(
    `${AUTH_BASE}/me`
  );
  const data = unwrap(res) as { user: MeResponse };
  return data.user;
}

export async function logout(): Promise<void> {
  await apiClient.post<ApiResponse<undefined>>(`${AUTH_BASE}/logout`);
}

export async function logoutAll(): Promise<void> {
  await apiClient.post<ApiResponse<undefined>>(`${AUTH_BASE}/logout-all`);
}
