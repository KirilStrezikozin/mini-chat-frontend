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

      const callback = () => {
        apiClient
          .get("/auth/ws/token")
          .then(() => {
            const newWs = new WebSocket(apiUri);
            newWs.onmessage = (e) => {
              return onMessage ? onMessage(e) : undefined;
            };
            newWs.onclose = () =>
              setTimeout(callback, 5000); /* retry connection. */
            //newWs.onerror = () => callback();
            setWs(newWs);
          })
          .catch((error) => {
            console.error(error);
            setTimeout(callback, 5000);
          });
      };

      callback();
    }

    return () => {
      if (ws && ws.readyState === WebSocket.OPEN) ws.close(1000);
    };
  }, [ws, onMessage]);

  return ws;
}
