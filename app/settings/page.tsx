"use client";
import dynamic from "next/dynamic";
import "../../components/workspace/base.css";
import "../../components/workspace/dialog.css";
import "../../components/workspace/dark.css";
import "../../components/settings/layout.css";
import "../../components/settings/appearance.css";
import "../../components/settings/responsive.css";
const Settings = dynamic(() => import("@/components/settings/settings"), {
  ssr: false,
  loading: () => (
    <div
      className="opening h-dvh grid [place-content:center] justify-items-center gap-4 bg-muted text-[15px] text-muted-foreground animate-[fade-in_0.2s]"
      role="status"
    >
      Opening settings…
    </div>
  ),
});
export default function Page() {
  return <Settings />;
}
