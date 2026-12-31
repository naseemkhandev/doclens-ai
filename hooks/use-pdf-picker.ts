import { useAccount } from "@/components/account";
import { savePdf } from "@/lib/cloud-save";
import { PDF_LIMIT_BYTES, PDF_LIMIT_LABEL } from "@/lib/pdf-limit";
import { useState } from "react";
import { useDropzone } from "react-dropzone";

export function usePdfPicker(onFile: (file: File) => void) {
  const { uploadAccount, expire } = useAccount();
  const [error, setError] = useState("");
  const dropzone = useDropzone({
    accept: { "application/pdf": [".pdf"] },
    multiple: false,
    maxSize: PDF_LIMIT_BYTES,
    noClick: true,
    noKeyboard: true,
    onDropRejected: (rejected) =>
      setError(
        rejected.some((item) => item.file.size > PDF_LIMIT_BYTES)
          ? `This PDF is too large. Choose a file up to ${PDF_LIMIT_LABEL}.`
          : `Choose one PDF up to ${PDF_LIMIT_LABEL}.`,
      ),
    onDropAccepted: async ([pdf]) => {
      const session = uploadAccount();
      try {
        if (!(await pdf.slice(0, 1024).text()).includes("%PDF-"))
          return setError("This file doesn't appear to be a PDF.");
        setError("");
        onFile(pdf);
        const email = await session;
        if (email) void savePdf(pdf, email, expire);
      } catch {
        setError("Couldn’t read that file. Choose another PDF.");
      }
    },
  });
  return { ...dropzone, error, clearError: () => setError("") };
}
