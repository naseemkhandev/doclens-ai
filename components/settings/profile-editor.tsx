import { useState } from "react";
import { useAccount } from "@/components/account";
import { ProfilePhoto } from "@/components/profile-photo";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";

export function ProfileEditor() {
  const { profile, saveProfile, pending } = useAccount();
  const [name, setName] = useState(profile?.displayName ?? "");
  const [photo, setPhoto] = useState(profile?.showPhoto ?? true);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">(
    "idle",
  );
  if (!profile) return null;
  const fallback = profile.googleName || profile.email.split("@")[0];
  const changed =
    name.trim() !== (profile.displayName || "") ||
    photo !== (profile.showPhoto ?? true);
  const busy = status === "saving" || !!pending;
  return (
    <form
      className="grid gap-5"
      onSubmit={async (event) => {
        event.preventDefault();
        if (busy || !changed) return;
        setStatus("saving");
        try {
          await saveProfile(name.trim(), photo);
          setName(name.trim());
          setStatus("saved");
        } catch {
          setStatus("error");
        }
      }}
    >
      <div className="flex items-center gap-4 min-[851px]:flex-col min-[851px]:text-center">
        <ProfilePhoto large showPhoto={photo} />
        <div className="min-w-0 [overflow-wrap:anywhere]">
          <h2 className="text-xl font-semibold tracking-tight">
            {profile.displayName || fallback}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">{profile.email}</p>
        </div>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="display-name">Display name</Label>
        <Input
          id="display-name"
          autoComplete="nickname"
          maxLength={60}
          value={name}
          placeholder={fallback}
          disabled={busy}
          onChange={(e) => {
            setName(e.target.value);
            setStatus("idle");
          }}
        />
        <p className="text-xs leading-relaxed text-muted-foreground">
          Leave blank to use your Google name. Your Google account stays
          unchanged.
        </p>
      </div>
      {profile.picture ? (
        <div className="flex items-center justify-between gap-3">
          <Label htmlFor="show-photo">Show Google photo</Label>
          <Switch
            id="show-photo"
            checked={photo}
            disabled={busy}
            onCheckedChange={(value) => {
              setPhoto(value);
              setStatus("idle");
            }}
          />
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">
          Sign out and back in to refresh your Google photo.
        </p>
      )}
      <Button type="submit" variant="contrast" disabled={!changed || busy}>
        {status === "saving" ? "Saving…" : "Save changes"}
      </Button>
      {status === "saved" && (
        <p role="status" className="text-sm text-primary">
          Profile saved.
        </p>
      )}
      {status === "error" && (
        <p role="alert" className="text-sm text-destructive">
          Couldn’t save your profile. Try again.
        </p>
      )}
    </form>
  );
}
