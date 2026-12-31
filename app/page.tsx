import type { Metadata } from "next";
import Landing from "./landing";

const url = "https://doclens.naseemkhan.dev/";
const title = "DocLens AI — Chat with your PDF";
const description =
  "Search PDFs in your browser, ask questions and follow citations to the original pages. Connect your own AI account for answers and summaries.";
const image = {
  url: url + "doclens-home.jpg",
  width: 1440,
  height: 900,
  alt: "DocLens AI homepage with the PDF upload area",
};

export const metadata: Metadata = {
  title,
  description,
  robots: { index: true, follow: true },
  alternates: { canonical: url },
  openGraph: {
    type: "website",
    siteName: "DocLens AI",
    locale: "en_US",
    url,
    title,
    description,
    images: [image],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [image],
  },
};

const application = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "DocLens AI",
  url,
  description,
  image: image.url,
  applicationCategory: "ProductivityApplication",
  operatingSystem: "Any OS with a modern web browser",
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(application) }}
      />
      <Landing />
    </>
  );
}
