"use client";

import { useCallback, useEffect } from "react";

import { ChatContent } from "@/components/chat-content";
import { ChatSidebar } from "@/components/chat-sidebar";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";

import { useAppDispatch } from "@/hooks/redux";
import { useIsMobile } from "@/hooks/use-mobile";
import { useEnsureSession } from "@/hooks/use-session";
import { useHandleWebSocketConnection } from "@/hooks/use-websocket";
import { handleIncomingMessage, loadUser } from "@/lib/features/chat/slice";

export default function Home() {
  useEnsureSession(); /* Automatically redirects to login if unauthorized. */

  const dispatch = useAppDispatch();
  const onWebSocketMessage = useCallback(
    (e: MessageEvent) => dispatch(handleIncomingMessage(e.data)),
    [dispatch],
  );
  useHandleWebSocketConnection(onWebSocketMessage);

  useEffect(() => {
    dispatch(loadUser());
  }, [dispatch]);

  const isMobile = useIsMobile();

  return (
    <div className="flex h-screen w-full font-mono">
      <main className="flex w-full">
        {isMobile ? (
          <ChatSidebar />
        ) : (
          <ResizablePanelGroup
            direction="horizontal"
            className="max-h-screen max-w-full border md:min-w-[450px]"
          >
            <ResizablePanel
              className="min-w-75 border-none"
              minSize={16}
              defaultSize={20}
              maxSize={50}
            >
              <ChatSidebar />
            </ResizablePanel>
            <ResizableHandle className="invisible" />
            <ResizablePanel defaultSize={80}>
              <ChatContent />
            </ResizablePanel>
          </ResizablePanelGroup>
        )}
      </main>
    </div>
  );
}
