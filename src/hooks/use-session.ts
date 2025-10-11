import apiClient from "@/lib/api/axios";
import { Session } from "@/types";
import { useEffect, useState } from "react";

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
