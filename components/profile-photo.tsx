import Image from "next/image";
import { useState } from "react";
import { useAccount } from "@/components/account";

export function ProfilePhoto({
  large = false,
  showPhoto,
}: {
  large?: boolean;
  showPhoto?: boolean;
}) {
  const { profile } = useAccount();
  const [failed, setFailed] = useState("");
  if (!profile) return null;
  const name = profile.displayName || profile.googleName || profile.email;
  const photo = profile.picture;
  return (
    <span
      aria-hidden
      className={
        "grid shrink-0 place-items-center overflow-hidden rounded-full bg-accent font-semibold text-accent-foreground ring-1 ring-border " +
        (large
          ? "size-16 text-2xl min-[851px]:size-20"
          : "size-9 text-sm sm:size-10")
      }
    >
      {photo && photo !== failed && (showPhoto ?? profile.showPhoto ?? true) ? (
        <Image
          src={photo}
          alt=""
          width={large ? 80 : 40}
          height={large ? 80 : 40}
          className="size-full object-cover"
          unoptimized
          referrerPolicy="no-referrer"
          onError={() => setFailed(photo)}
        />
      ) : (
        name.slice(0, 1).toUpperCase()
      )}
    </span>
  );
}
