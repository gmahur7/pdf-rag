"use client";

import { IUserSummary } from "@/types/auth";
import { useRouter } from "next/navigation";
import React, { createContext, useContext } from "react";
import {
  useLogoutMutation,
  useLoginMutation,
  useMeQuery,
  useRegisterMutation,
} from "@/hooks/useAuthQuery";

interface AuthContextType {
  user: IUserSummary | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const router = useRouter();
  const { data: user, isLoading: loading } = useMeQuery();
  const loginMutation = useLoginMutation();
  const registerMutation = useRegisterMutation();
  const logoutMutation = useLogoutMutation();

  const login = async (email: string, password: string) => {
    try {
      await loginMutation.mutateAsync({ email, password });
      router.push("/dashboard");
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : (error as { response?: { data?: { message?: string } } })?.response
              ?.data?.message ?? "Login failed";
      throw new Error(message);
    }
  };

  const register = async (name: string, email: string, password: string) => {
    const [firstName, ...rest] = name.trim().split(/\s+/);
    const lastName = rest.length > 0 ? rest.join(" ") : firstName;
    try {
      await registerMutation.mutateAsync({
        firstName: firstName ?? name,
        lastName,
        email,
        password,
      });
      router.push("/dashboard");
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : (error as { response?: { data?: { message?: string } } })?.response
              ?.data?.message ?? "Registration failed";
      throw new Error(message);
    }
  };

  const logout = async () => {
    try {
      await logoutMutation.mutateAsync();
    } catch {
      // Clear local state even if server call fails
    } finally {
      router.push("/auth/sign-in");
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user: user ?? null,
        loading,
        login,
        register,
        logout,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
