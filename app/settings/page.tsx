"use client";
import dynamic from "next/dynamic";
import "../../components/workspace/base.css";
import "../../components/workspace/dialog.css";
import "../../components/workspace/dark.css";
import "./settings.css";
const Settings = dynamic(() => import("@/components/settings/settings"), {
  ssr: false,
  loading: () => (
    <div className="opening" role="status">
      Opening settings…
    </div>
  ),
});
export default function Page() {
  return <Settings />;
}
