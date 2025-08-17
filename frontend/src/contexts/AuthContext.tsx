import type { ReactNode } from "react";
import { createContext, useContext, useState, useEffect } from "react";
import type { User, AuthContextType } from "../types";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for stored user on app load
    const storedUser = localStorage.getItem("golf_caddie_user");
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (error) {
        console.error("Error parsing stored user:", error);
        localStorage.removeItem("golf_caddie_user");
      }
    }
    setIsLoading(false);
  }, []);

  const setTokenAndUser = (user: User, token: string) => {
    setUser(user);
    localStorage.setItem("golf_caddie_user", JSON.stringify(user));
    //set cookie max age 2 days
    document.cookie = `refreshToken=${token}; path=/; max-age=172800`;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("golf_caddie_user");
    document.cookie =
      "refreshToken=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/";
  };

  const value: AuthContextType = {
    user,
    setTokenAndUser,
    logout,
    isLoading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
