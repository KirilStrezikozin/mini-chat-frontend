"use client";

import apiClient from "@/lib/api/axios";
import { useEffect, useRef } from "react";

const reconectDelay = Number(process.env.WEBSOCKET_RECONNECT_DELAY_MS) || 5000;

export function useHandleWebSocketConnection(
  onMessage?: (e: MessageEvent) => void,
) {
  const wsRef = useRef<WebSocket>(undefined);
  const stateRef = useRef<"disconnected" | "connecting" | "connected">(
    "disconnected",
  );
  const onMessageRef = useRef(onMessage);
  const timeoutIDRef = useRef<NodeJS.Timeout>(null);

  useEffect(() => {
    onMessageRef.current = onMessage;
  }, [onMessage]);

  useEffect(() => {
    //console.log("mount", stateRef.current);
    if (stateRef.current !== "disconnected") {
      //console.log("websocket: connect skipped");
      stateRef.current = "connecting";
      return;
    }

    const apiUri = new URL(apiClient.getUri());
    apiUri.protocol = "wss:";
    apiUri.pathname += "/auth/ws";

    const connect = () => {
      //console.log("websocket: connecting...");
      stateRef.current = "connecting";

      const retry = () => {
        if (timeoutIDRef.current) clearTimeout(timeoutIDRef.current);
        timeoutIDRef.current = setTimeout(connect, reconectDelay);
      };

      apiClient
        .get("/auth/ws/token")
        .then(() => {
          if (stateRef.current !== "connecting") {
            //console.log("websocket: creation skipped");
            return;
          }

          //console.log("websocket: acquired token");
          const newWs = new WebSocket(apiUri);
          //console.log("websocket: connection accepted");

          newWs.onmessage = (e) => {
            //console.log("websocket: message received");
            if (onMessageRef.current) onMessageRef.current(e);
          };

          newWs.onclose = () => {
            //console.log("websocket: close/error event");

            if (stateRef.current === "connected") {
              //console.log("websocket: scheduled reconnect");
              stateRef.current = "disconnected";
              retry();
            }
          };

          newWs.onerror = () => newWs.close();

          //console.log(stateRef.current);
          wsRef.current = newWs;
          stateRef.current = "connected";
        })
        .catch((error) => {
          //console.error("websocket: token fetch failed:", error);
          stateRef.current = "disconnected";
          //console.log("websocket: scheduled reconnect");
          retry();
        });
    };

    connect();

    return () => {
      //console.log("unmount");
      stateRef.current = "disconnected";
      wsRef.current?.close(1000);
      wsRef.current = undefined;
      if (timeoutIDRef.current) clearTimeout(timeoutIDRef.current);
    };
  }, []);
}
