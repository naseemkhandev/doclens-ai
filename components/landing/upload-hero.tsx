import {
  ArrowRight2,
  ArrowUp,
  Book1,
  ExportCurve,
  MagicStar,
} from "iconsax-reactjs";
import type { usePdfPicker } from "@/hooks/use-pdf-picker";
export function UploadHero({
  picker,
  showSample,
}: {
  picker: ReturnType<typeof usePdfPicker>;
  showSample: () => void;
}) {
  const { open, getRootProps, getInputProps, error, isDragActive } = picker;
  return (
    <section className="hero" {...getRootProps()}>
      <input {...getInputProps()} aria-label="Select PDF" />
      <a
        className="powered"
        href="https://github.com/tensorpass/aiconnect"
        target="_blank"
        rel="noreferrer"
      >
        <MagicStar size={17} variant="Bold" color="#7556c9" />
        TensorPass AI Connect
      </a>
      <h1>
        Your documents have answers.
        <br />
        <em>Just ask.</em>
      </h1>
      <p>
        Ask a question, find relevant passages, and jump
        <br className="wide" /> straight to the source in your PDF.
      </p>
      <div className="drop">
        <div className="upload-icon">
          <ExportCurve size={29} variant="Bulk" />
        </div>
        <div>
          <strong>Drop your PDF here</strong>
          <small>PDF up to 20 MB</small>
        </div>
        <button className="pill amber" onClick={open}>
          Upload PDF <ArrowUp size={19} />
        </button>
      </div>
      {error && <p role="alert">{error}</p>}
      <button className="sample" onClick={showSample}>
        <Book1 size={18} />
        Try a sample document
        <ArrowRight2 size={16} />
      </button>
      {isDragActive && <div className="drag">Release to open your PDF</div>}
    </section>
  );
}
