import {
  createUploadthing,
  createRouteHandler,
  type FileRouter,
} from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";
import { neon } from "@neondatabase/serverless";
import { z } from "zod";
import { currentAccount } from "../../../lib/library-server";

import { PDF_LIMIT_BYTES, ENCRYPTION_OVERHEAD } from "../../../lib/pdf-limit";

const f = createUploadthing();
const router = {
  pdf: f({
    blob: {
      maxFileSize: "32MB",
      maxFileCount: 1,
      contentDisposition: "attachment",
    },
  })
    .input(z.object({ id: z.uuid() }))
    .middleware(async ({ req, input, files }) => {
      const account = await currentAccount(req);
      if (!account) throw new UploadThingError("Sign in again");
      const sql = neon(process.env.DATABASE_URL!);
      const [row] =
        await sql`SELECT bytes FROM doclens_uploads WHERE id=${input.id} AND owner_id=${account.owner_id} AND file_key IS NULL`;
      // 12-byte IV followed by ciphertext with a 16-byte authentication tag.
      if (
        !row ||
        row.bytes > PDF_LIMIT_BYTES ||
        files[0].size !== row.bytes + ENCRYPTION_OVERHEAD ||
        files[0].name !== input.id + ".bin"
      )
        throw new UploadThingError("Invalid encrypted PDF");
      return { id: input.id };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      const sql = neon(process.env.DATABASE_URL!);
      const [saved] =
        await sql`UPDATE doclens_uploads SET file_key=${file.key},file_url=${file.ufsUrl}
      WHERE id=${metadata.id} AND bytes=${file.size - ENCRYPTION_OVERHEAD} AND (file_key IS NULL OR file_key=${file.key})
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
