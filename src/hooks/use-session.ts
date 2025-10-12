"use client";

import axios from "axios";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import apiClient from "@/lib/api/axios";
import { Session } from "@/types";

export function useSession() {
  const [session, setSession] = useState<Session | undefined>(undefined);

  useEffect(() => {
    apiClient
      .get("/auth/token")
      .then(() => setSession({ ...session, authorized: true }))
      .catch(() => setSession({ ...session, authorized: false }));
    /* Run once on mount. */
    /* eslint-disable-next-line react-hooks/exhaustive-deps */
  }, []);

  return session;
}

export function useEnsureSession(loginUrl: string = "/login") {
  const router = useRouter();

  /* Fire a request to validate token on mount. Will trigger the interceptor
   * below if unauthorized. `useEnsureSession` hook can be placed early enough
   * in the tree, such that this validation request fires first before
   * rendering any user data. */
  useSession();

  useEffect(() => {
    const interceptor = apiClient.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          router.push(loginUrl);
        }
        return Promise.reject(error);
      },
    );
    return () => axios.interceptors.response.eject(interceptor);
  }, [router, loginUrl]);
}
