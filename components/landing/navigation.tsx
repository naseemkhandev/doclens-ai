import { useState } from "react";
import { Wordmark } from "@/components/wordmark";
import {
  ArrowRight,
  CloseCircle,
  ExportSquare,
  HamburgerMenu,
} from "iconsax-reactjs";

const links = [
  ["how", "How it works"],
  ["features", "Features"],
  ["faq", "FAQ"],
];
function Brand() {
  return (
    <a className="brand" href="#top">
      <Wordmark size={37} />
    </a>
  );
}
export function LandingHeader({ open }: { open: () => void }) {
  const [menu, setMenu] = useState(false);

  return (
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
  );
}
export function LandingFooter() {
  return (
    <footer>
      <Brand />
      <a href="https://github.com/tensorpass/aiconnect">
        TensorPass on GitHub <ExportSquare aria-hidden="true" size={16} />
      </a>
    </footer>
  );
}
