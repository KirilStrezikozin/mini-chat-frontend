"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo } from "react";

import { ChatContent } from "@/components/chat-content";
import { ChatSidebar } from "@/components/chat-sidebar";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";

import { useAppDispatch, useAppStore } from "@/hooks/redux";
import { useIsMobile } from "@/hooks/use-mobile";
import { useSession } from "@/hooks/use-session";
import { loadUser } from "@/lib/features/chat/slice";

export default function Home() {
  const router = useRouter();
  const session = useSession();

  const dispatch = useAppDispatch();
  const store = useAppStore();

  useEffect(() => {
    if (session && !session.authorized) {
      router.push("/login");
    }
  }, [session, router]);

  useEffect(() => {
    dispatch(loadUser());
  }, [store, dispatch]);

  const isMobile = useIsMobile();

  const children = useMemo(() => {
    if (isMobile) return <ChatSidebar />;

    return (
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
    );
  }, [isMobile]);

  return (
    <div className="flex h-screen w-full font-mono">
      <main className="flex w-full">{children}</main>
    </div>
  );
}
