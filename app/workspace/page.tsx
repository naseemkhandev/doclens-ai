"use client";
import Image from "next/image";
import dynamic from "next/dynamic";
import "./workspace.css";
const Reader = dynamic(() => import("@/components/workspace/workspace"), {
  ssr: false,
  loading: () => (
    <div className="opening" role="status">
      <Image src="/icon.svg" alt="" width={52} height={52} />
      Opening workspace…
      <div className="progress-line" />
    </div>
  ),
});
export default function Workspace() {
  return <Reader />;
}
