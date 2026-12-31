import { useState } from "react";
import { Eye, EyeSlash, Lock1, Unlock } from "iconsax-reactjs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
} from "@/components/ui/empty";

export function UnlockPdf({
  incorrect,
  submit,
  open,
}: {
  incorrect: boolean;
  submit: (password: string) => void;
  open: () => void;
}) {
  const [visible, setVisible] = useState(false);
  const [retry, setRetry] = useState(incorrect);
  const VisibilityIcon = visible ? EyeSlash : Eye;
  return (
    <Empty className="mx-auto max-w-md motion-safe:animate-[arrive_0.25s_var(--settle)]">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Lock1 className="size-9" variant="Bulk" aria-hidden />
        </EmptyMedia>
        <EmptyTitle role="heading" aria-level={2}>
          Unlock this PDF
        </EmptyTitle>
        <EmptyDescription>
          Enter the document password to open it. DocLens checks it on this
          device and doesn’t save it.
        </EmptyDescription>
      </EmptyHeader>
      <form
        className="w-full text-left"
        onSubmit={(event) => {
          event.preventDefault();
          const input = event.currentTarget.elements.namedItem(
            "password",
          ) as HTMLInputElement;
          submit(input.value);
          input.value = "";
        }}
      >
        <Label htmlFor="pdf-password">Document password</Label>
        <div className="relative mt-2">
          <Input
            autoFocus
            required
            id="pdf-password"
            name="password"
            autoComplete="off"
            type={visible ? "text" : "password"}
            className="pr-12"
            aria-invalid={retry}
            aria-describedby={retry ? "pdf-error" : undefined}
            onChange={() => setRetry(false)}
          />
          <Button
            type="button"
            size="icon-sm"
            variant="ghost"
            className="absolute right-1 top-1 text-muted-foreground"
            aria-label={visible ? "Hide password" : "Show password"}
            onClick={() => setVisible(!visible)}
          >
            <VisibilityIcon size={19} aria-hidden />
          </Button>
        </div>
        {retry && (
          <p
            role="alert"
            id="pdf-error"
            className="mt-2 text-sm text-destructive"
          >
            Incorrect password. Try again.
          </p>
        )}
        <Button type="submit" variant="action" className="mt-5 w-full">
          <Unlock size={18} aria-hidden />
          Unlock PDF
        </Button>
        <Button
          type="button"
          variant="ghost"
          className="mt-2 w-full"
          onClick={open}
        >
          Choose another file
        </Button>
      </form>
    </Empty>
  );
}
