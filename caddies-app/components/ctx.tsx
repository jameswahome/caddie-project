import { User } from "@/types";
import { createContext, use, type PropsWithChildren } from "react";
import { useStorageState } from "./useStorageState";

const AuthContext = createContext<{
  signIn: (user: User, token: string) => void;
  signOut: () => void;
  session?: { user: User; token: string } | null;
  isLoading: boolean;
}>({
  signIn: () => null,
  signOut: () => null,
  session: null,
  isLoading: false,
});

// This hook can be used to access the user info.
export function useSession() {
  const value = use(AuthContext);
  if (!value) {
    throw new Error("useSession must be wrapped in a <SessionProvider />");
  }

  return value;
}

export function SessionProvider({ children }: PropsWithChildren) {
  const [[isLoading, sessionString], setSessionString] = useStorageState("session");

  // Parse the session from storage
  const session = sessionString ? JSON.parse(sessionString) as { user: User; token: string } : null;

  return (
    <AuthContext
      value={{
        signIn: (user: User, token: string) => {
          // Perform sign-in logic here
          setSessionString(JSON.stringify({ user, token }));
        },
        signOut: () => {
          setSessionString(null);
        },
        session,
        isLoading,
      }}
    >
      {children}
    </AuthContext>
  );
}
