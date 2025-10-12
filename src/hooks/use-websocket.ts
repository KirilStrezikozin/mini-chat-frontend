"use client";

import apiClient from "@/lib/api/axios";
import { useEffect, useState } from "react";

export function useHandleWebSocketConnection(
  onMessage?: (e: MessageEvent) => void,
) {
  const [ws, setWs] = useState<WebSocket | undefined>(undefined);

  useEffect(() => {
    if (!ws) {
      const apiUri = new URL(apiClient.getUri());
      apiUri.protocol = "wss:";
      apiUri.pathname += "/auth/ws";

      apiClient
        .get("/auth/ws/token")
        .then(() => {
          const newWs = new WebSocket(apiUri);
          newWs.onmessage = (e) => {
            return onMessage ? onMessage(e) : undefined;
          };
          setWs(newWs);
        })
        .catch((error) => console.error(error));
    }

    return () => {
      if (ws && ws.readyState === WebSocket.OPEN) ws.close(1000);
    };
  }, [ws, onMessage]);

  return ws;
}
