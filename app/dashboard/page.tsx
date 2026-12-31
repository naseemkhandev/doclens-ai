"use client";
import Image from "next/image";
import dynamic from "next/dynamic";
import "../../components/workspace/base.css";
import "../../components/workspace/layout.css";
import "../../components/pdf/viewer.css";
import "../../components/chat/conversation.css";
import "../../components/chat/answer.css";
import "../../components/workspace/dialog.css";
import "../../components/workspace/responsive.css";
import "../../components/workspace/dark.css";
const Reader = dynamic(() => import("@/components/workspace/workspace"), {
  ssr: false,
  loading: () => (
    <div
      className="opening h-dvh grid [place-content:center] justify-items-center gap-4 bg-muted text-[15px] text-muted-foreground animate-[fade-in_0.2s]"
      role="status"
    >
      <Image src="/icon.svg" alt="" width={52} height={52} />
      Opening workspace…
      <div className="progress-line" />
    </div>
  ),
});
export default function Dashboard() {
  return <Reader />;
}
