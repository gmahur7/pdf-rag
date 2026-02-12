"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import Cookies from "js-cookie";
import * as authApi from "@/lib/api/auth";
import type { LoginBody, RegisterBody } from "@/types/auth";

export const authKeys = {
  all: ["auth"] as const,
  me: () => [...authKeys.all, "me"] as const,
};

function getAccessToken(): string | undefined {
  if (typeof window === "undefined") return undefined;
  return Cookies.get("accessToken");
}

function setTokens(accessToken: string, refreshToken: string) {
  Cookies.set("accessToken", accessToken, {
    expires: 1,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
  });
  Cookies.set("refreshToken", refreshToken, {
    expires: 7,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
  });
}

function clearTokens() {
  Cookies.remove("accessToken");
  Cookies.remove("refreshToken");
}

export function useMeQuery() {
  const accessToken = getAccessToken();
  return useQuery({
    queryKey: authKeys.me(),
    queryFn: authApi.me,
    enabled: !!accessToken,
  });
}

export function useLoginMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: LoginBody) => authApi.login(body),
    onSuccess: (data) => {
      setTokens(data.accessToken, data.refreshToken);
      queryClient.setQueryData(authKeys.me(), data.user);
    },
  });
}

export function useRegisterMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: RegisterBody) => authApi.register(body),
    onSuccess: (data) => {
      setTokens(data.accessToken, data.refreshToken);
      queryClient.setQueryData(authKeys.me(), data.user);
    },
  });
}

export function useLogoutMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: authApi.logout,
    onSuccess: () => {
      clearTokens();
      queryClient.removeQueries({ queryKey: authKeys.all });
    },
  });
}

export function useLogoutAllMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: authApi.logoutAll,
    onSuccess: () => {
      clearTokens();
      queryClient.removeQueries({ queryKey: authKeys.all });
    },
  });
}
