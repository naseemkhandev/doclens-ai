"use client";

import { useState, useTransition } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowUp,
  ArrowRight,
  ExportSquare,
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
  QuoteUp,
  ArrowRight2,
} from "iconsax-reactjs";
import { useDropzone } from "react-dropzone";
import { useRouter } from "next/navigation";
import { useDocuments } from "@/lib/documents";
import Image from "next/image";
import "./landing.css";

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
    Messages2,
    "Ask a question",
    "Type a question or choose a prompt to search your PDF privately in this tab.",
  ],
  [
    QuoteUp,
    "Check the source",
    "Select a page reference to read the passage in its original context.",
  ],
] as const;
const faqs = [
  [
    "What kinds of files can I use?",
    "Choose one PDF up to 20 MB. For best results, use a document with selectable text. Image-only scans need text recognition first.",
  ],
  [
    "Where does my document go?",
    "The preview runs in your browser. Files and conversations stay in this tab until you reload or close it. AI chat shares your question, selected excerpts and recent AI turns with your connected provider.",
  ],
  [
    "Do I need an AI account?",
    "You can preview a PDF and try the sample without signing in. Connect through TensorPass AI Wallet for AI answers and summaries.",
  ],
  [
    "Can I check an answer against the PDF?",
    "Select the page number below any excerpt to open its source in the reader.",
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
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const reduce = useReducedMotion();
  const reveal = (delay = 0) => ({
    initial: false as const,
    whileInView: reduce ? undefined : { opacity: [0, 1], y: [18, 0] },
    viewport: { once: true, amount: 0.12 },
    transition: { duration: 0.48, delay, ease: "easeOut" as const },
  });
  function show(source: File | "sample") {
    useDocuments.getState().select(source);
    startTransition(() =>
      router.push(source === "sample" ? "/workspace" : "/workspace#upload"),
    );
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
      {pending && (
        <div
          className="progress-line"
          role="status"
          aria-label="Opening document"
        />
      )}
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
            Get started <ArrowRight aria-hidden="true" size={18} />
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
          <button className="sample" onClick={() => show("sample")}>
            <Book1 size={18} />
            Try a sample document
            <ArrowRight2 size={16} />
          </button>
          {isDragActive && <div className="drag">Release to open your PDF</div>}
        </section>
        <section className="block-section" id="how">
          <h2>How it works</h2>
          <div className="steps">
            {steps.map(([Icon, title, body], i) => (
              <motion.article key={title} {...reveal(i * 0.075)}>
                <div className="art">
                  <span>0{i + 1}</span>
                  <Icon size={41} variant="TwoTone" />
                </div>
                <h3>{title}</h3>
                <p>{body}</p>
              </motion.article>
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
              Search across pages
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
          <motion.div {...reveal()} className="example">
            <small>
              <DocumentText size={17} /> Alpine meadows.pdf
            </small>
            <p>Why do wildflowers bloom together?</p>
            <div>
              <MagicStar size={19} />A short growing season means many species
              flower in the same few weeks after snowmelt.
            </div>
            <button onClick={() => show("sample")}>
              View sample · Page 1 <ArrowRight aria-hidden="true" size={16} />
            </button>
          </motion.div>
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
          TensorPass on GitHub <ExportSquare aria-hidden="true" size={16} />
        </a>
      </footer>
    </>
  );
}
