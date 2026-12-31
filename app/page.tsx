"use client";

import { useRef, useState } from "react";
import {
  ArrowUp,
  Book1,
  ExportCurve,
  DocumentText,
  HamburgerMenu,
  CloseCircle,
  Add,
  MagicStar,
  ShieldTick,
  Messages2,
  Scan,
  Wallet,
  QuoteUp,
  ArrowRight2,
} from "iconsax-reactjs";
import { useDropzone } from "react-dropzone";
import dynamic from "next/dynamic";
import Image from "next/image";
import "./landing.css";

const Preview = dynamic(() => import("./preview"), {
  ssr: false,
  loading: () => <p role="status">Opening PDF…</p>,
});
const links = [
  ["how", "How it works"],
  ["features", "Features"],
  ["faq", "FAQ"],
];
const steps = [
  [
    ExportCurve,
    "Upload your PDF",
    "Choose a report, paper or book from your device, or open the sample to explore.",
  ],
  [
    Wallet,
    "Connect your AI",
    "Use TensorPass AI Connect to choose an AI account you already use.",
  ],
  [
    Messages2,
    "Ask a question",
    "Get a summary or dig into a detail. Follow page references to check the source.",
  ],
] as const;
const faqs = [
  [
    "What kinds of files can I use?",
    "Choose one PDF up to 20 MB. For best results, use a document with selectable text. Image-only scans need text recognition first.",
  ],
  [
    "Where does my document go?",
    "The preview runs in your browser. Closing it releases the file. The planned chat will share your question and relevant excerpts with your connected AI provider.",
  ],
  [
    "Do I need an AI account?",
    "You can preview a PDF and try the sample without signing in. Live chat through TensorPass is still in development.",
  ],
  [
    "Can I check an answer against the PDF?",
    "Yes, in the sample you can select a page reference to see the passage behind each example answer.",
  ],
];

function Brand() {
  return (
    <a className="brand" href="#top">
      <Image src="/icon.svg" alt="" width={39} height={39} />
      DocLens<span>AI</span>
    </a>
  );
}

export default function Landing() {
  const [menu, setMenu] = useState(false);
  const [error, setError] = useState("");
  const [file, setFile] = useState<File | "sample" | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  function show(source: File | "sample") {
    setError("");
    setFile(source);
    dialog.current?.showModal();
  }
  const { getRootProps, getInputProps, open, isDragActive } = useDropzone({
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
        show(pdf);
      } catch {
        setError("Couldn’t read that file. Choose another PDF.");
      }
    },
  });
  return (
    <>
      <header id="top">
        <Brand />
        <nav className={menu ? "expanded" : ""} aria-label="Main">
          {links.map(([id, text]) => (
            <a key={id} href={"#" + id} onClick={() => setMenu(false)}>
              {text}
            </a>
          ))}
        </nav>
        <div className="nav-actions">
          <button className="pill black" onClick={open}>
            Get started <ArrowUp className="rotate-45" size={18} />
          </button>
          <button
            className="hamburger"
            aria-label="Toggle navigation"
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            {menu ? <CloseCircle /> : <HamburgerMenu />}
          </button>
        </div>
      </header>
      <main>
        <section className="hero" {...getRootProps()}>
          <input {...getInputProps()} aria-label="Select PDF" />
          <a
            className="powered"
            href="https://github.com/tensorpass/aiconnect"
            target="_blank"
            rel="noreferrer"
          >
            <MagicStar size={17} variant="Bold" color="#7556c9" />
            Powered by TensorPass
          </a>
          <h1>
            Your documents have answers.
            <br />
            <em>Just ask.</em>
          </h1>
          <p>
            Upload a PDF, connect your AI account, and get answers,
            <br className="wide" /> summaries, and page references in seconds.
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
          <button className="sample" onClick={() => show("sample")}>
            <Book1 size={18} />
            Try a sample document
            <ArrowRight2 size={16} />
          </button>
          {isDragActive && <div className="drag">Drop a PDF to preview</div>}
        </section>
        <section className="block-section" id="how">
          <h2>How it works</h2>
          <div className="steps">
            {steps.map(([Icon, title, body], i) => (
              <article key={title}>
                <div className="art">
                  <span>0{i + 1}</span>
                  <Icon size={41} variant="TwoTone" />
                </div>
                <h3>{title}</h3>
                <p>{body}</p>
              </article>
            ))}
          </div>
        </section>
        <section id="features" className="block-section">
          <div>
            <h2>
              From question
              <br />
              to source.
            </h2>
            <p>
              <Scan />
              Summaries of the key points
            </p>
            <p>
              <QuoteUp />
              Page references you can check
            </p>
            <p>
              <ShieldTick />
              Local PDF previews
            </p>
          </div>
          <div className="example">
            <small>
              <DocumentText size={17} /> Alpine meadows.pdf
            </small>
            <p>Why do wildflowers bloom together?</p>
            <div>
              <MagicStar size={19} />A short growing season means many species
              flower in the same few weeks after snowmelt.
            </div>
            <button onClick={() => show("sample")}>
              View sample · Page 1 <ArrowUp className="rotate-45" size={16} />
            </button>
          </div>
        </section>
        <section id="faq" className="block-section">
          <h2>Frequently asked questions</h2>
          {faqs.map(([q, a]) => (
            <details key={q}>
              <summary>
                {q}
                <Add />
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </section>
      </main>
      <footer>
        <Brand />
        <a href="https://github.com/tensorpass/aiconnect">
          TensorPass on GitHub <ArrowUp className="rotate-45" size={16} />
        </a>
      </footer>
      <dialog
        ref={dialog}
        onClose={() => setFile(null)}
        aria-label="PDF preview"
      >
        <div className="toolbar">
          <DocumentText />
          <strong>
            {file === "sample" ? "Alpine meadows.pdf" : file?.name}
          </strong>
          <button
            aria-label="Close preview"
            onClick={() => dialog.current?.close()}
          >
            <CloseCircle />
          </button>
        </div>
        {file && <Preview file={file} />}
      </dialog>
    </>
  );
}
