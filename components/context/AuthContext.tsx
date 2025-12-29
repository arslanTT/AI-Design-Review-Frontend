"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

type User = {
  _id: string;
  email: string;
  username: string;
};

type AuthContext = {
  user: User | null;
  loading: boolean;
};

const AuthContext = createContext<AuthContext>({
  loading: true,
  user: null,
});
const base = process.env.NEXT_PUBLIC_BACKEND_URL;
export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setloading] = useState<boolean>(true);

  useEffect(() => {
    const fetchMe = async () => {
      try {
        const res = await fetch(`${base}/auth/me`, {
          method: "GET",
          credentials: "include",
        });
        console.log(res);
        if (!res.ok) {
          setUser(null);
        } else {
          const data = await res.json();
          setUser(data.user);
        }
      } catch (error) {
        console.log(error);
        setUser(null);
      } finally {
        setloading(false);
      }
    };
    fetchMe();
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
