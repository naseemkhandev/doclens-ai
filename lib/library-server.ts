import { createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";

export const sessionSchema = z.object({
  owner: z.string().min(1),
  expires: z.number().int(),
  proof: z.string().regex(/^[a-f0-9]{64}$/),
});

function proof(owner: string, expires: number) {
  return createHmac("sha256", process.env.GOOGLE_CLIENT_SECRET!)
    .update(JSON.stringify(["doclens-library", owner, expires]))
    .digest("hex");
}

export function issueSession(owner: string) {
  const expires = Date.now() + 3600000;
  return { owner, expires, proof: proof(owner, expires) };
}

export function validSession(session: z.infer<typeof sessionSchema>) {
  return (
    session.expires > Date.now() &&
    timingSafeEqual(
      Buffer.from(session.proof),
      Buffer.from(proof(session.owner, session.expires)),
    )
  );
}
