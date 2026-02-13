import React, { createContext, useState, useEffect } from "react";
import * as SecureStore from "expo-secure-store";
import { loginRequest } from "@/src/features/auth/api";

interface AuthContextType {
    userToken: string | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    signIn: (email: string, password: string) => Promise<void>;
    signOut: () => Promise<void>;
  }  

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
    const context = React.useContext(AuthContext);
    if (!context) {
      throw new Error("useAuth must be used inside AuthProvider");
    }
    return context;
  }
  

  export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [userToken, setUserToken] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
  
    useEffect(() => {
      const loadToken = async () => {
        try {
          const token = await SecureStore.getItemAsync("zuli_token");
          if (token) {
            setUserToken(token);
          }
        } finally {
          setIsLoading(false);
        }
      };
  
      loadToken();
    }, []);
  
    const signIn = async (email: string, password: string) => {
      setIsLoading(true);
      try {
        const data = await loginRequest(email, password);
        await SecureStore.setItemAsync("zuli_token", data.accessToken);
        setUserToken(data.accessToken);
      } finally {
        setIsLoading(false);
      }
    };
  
    const signOut = async () => {
      await SecureStore.deleteItemAsync("zuli_token");
      setUserToken(null);
    };
  
    return (
      <AuthContext.Provider
        value={{
          userToken,
          isAuthenticated: !!userToken,
          isLoading,
          signIn,
          signOut,
        }}
      >
        {children}
      </AuthContext.Provider>
    );
  }
  
