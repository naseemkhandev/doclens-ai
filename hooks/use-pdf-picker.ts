import { useState } from "react";
import { useDropzone } from "react-dropzone";

export function usePdfPicker(onFile: (file: File) => void) {
  const [error, setError] = useState("");
  const dropzone = useDropzone({
    accept: { "application/pdf": [".pdf"] },
    multiple: false,
    maxSize: 20 * 1024 * 1024,
    noClick: true,
    noKeyboard: true,
    onDropRejected: () => setError("Choose one PDF up to 20 MB."),
    onDropAccepted: async ([pdf]) => {
      try {
        if (!(await pdf.slice(0, 1024).text()).includes("%PDF-"))
          return setError("This file doesn't appear to be a PDF.");
        setError("");
        onFile(pdf);
      } catch {
        setError("Couldn’t read that file. Choose another PDF.");
      }
    },
  });
  return { ...dropzone, error, clearError: () => setError("") };
}
