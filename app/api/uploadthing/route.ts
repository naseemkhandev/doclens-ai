import {
  createUploadthing,
  createRouteHandler,
  type FileRouter,
} from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";
import { neon } from "@neondatabase/serverless";
import { z } from "zod";
import { sessionSchema, validSession } from "../../../lib/library-server";

const f = createUploadthing();
const router = {
  pdf: f({
    blob: {
      maxFileSize: "32MB",
      maxFileCount: 1,
      contentDisposition: "attachment",
    },
  })
    .input(z.object({ session: sessionSchema, id: z.uuid() }))
    .middleware(async ({ input, files }) => {
      if (!validSession(input.session))
        throw new UploadThingError("Sign in again");
      const sql = neon(process.env.DATABASE_URL!);
      const [row] =
        await sql`SELECT bytes FROM doclens_uploads WHERE id=${input.id} AND owner_id=${input.session.owner} AND file_key IS NULL`;
      // 12-byte IV followed by ciphertext with a 16-byte authentication tag.
      if (
        !row ||
        files[0].size !== row.bytes + 28 ||
        files[0].name !== input.id + ".bin"
      )
        throw new UploadThingError("Invalid encrypted PDF");
      return { id: input.id };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      const sql = neon(process.env.DATABASE_URL!);
      const [saved] =
        await sql`UPDATE doclens_uploads SET file_key=${file.key},file_url=${file.ufsUrl}
      WHERE id=${metadata.id} AND bytes=${file.size - 28} AND (file_key IS NULL OR file_key=${file.key})
      RETURNING id,name,bytes`;
      if (!saved) throw new UploadThingError("Upload no longer pending");
      return {
        id: String(saved.id),
        name: String(saved.name),
        bytes: Number(saved.bytes),
      };
    }),
} satisfies FileRouter;
export type UploadRouter = typeof router;
export const { GET, POST } = createRouteHandler({ router });
