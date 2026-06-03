"use client";

import { Suspense } from "react";
import { ChatWorkspace } from "@/components/chat/ChatWorkspace";
import { PageLoader } from "@/components/ui/Spinner";

export default function ChatPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <ChatWorkspace />
    </Suspense>
  );
}
