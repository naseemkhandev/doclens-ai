import { usePreferences } from "@/lib/preferences";
import { useTheme } from "next-themes";
import {
  ArrowDown2,
  Keyboard,
  Monitor,
  Moon,
  SearchZoomIn,
  Sun1,
  TickCircle,
} from "iconsax-reactjs";

const themes = [
  ["light", "Light", Sun1],
  ["dark", "Dark", Moon],
  ["system", "System", Monitor],
] as const;
export function ThemePicker() {
  const { theme, setTheme } = useTheme();

  return (
    <fieldset className="theme-options">
      <legend className="sr-only">Theme</legend>
      {themes.map(([id, label, Icon]) => (
        <label key={id}>
          <input
            type="radio"
            name="theme"
            value={id}
            checked={theme === id}
            onChange={() => setTheme(id)}
          />
          <span className={"mini " + id + "-mini"}>
            <span>
              <i />
              <i />
              <i />
            </span>
            <span>
              <i />
              <i />
              <i />
            </span>
          </span>
          <span className="theme-name">
            <Icon size={18} />
            {label}
            {theme === id && <TickCircle size={19} variant="Bold" />}
          </span>
        </label>
      ))}
    </fieldset>
  );
}
export function Appearance() {
  const { zoom, enterToSend } = usePreferences();

  return (
    <>
      <p>Choose how DocLens looks on this device.</p>
      <ThemePicker />
      <div className="pref-row">
        <SearchZoomIn />
        <div>
          <h3>Default zoom</h3>
          <p>Starting size for the PDF reader.</p>
        </div>
        <label className="zoom-select">
          <select
            aria-label="Default zoom"
            value={zoom}
            onChange={(e) =>
              usePreferences.setState({
                zoom: Number(e.target.value),
              })
            }
          >
            {[75, 100, 125, 150, 175, 200].map((n) => (
              <option value={n} key={n}>
                {n === 100 ? "Fit width" : n + "%"}
              </option>
            ))}
          </select>
          <ArrowDown2 size={15} />
        </label>
      </div>
      <div className="pref-row">
        <Keyboard />
        <div>
          <h3>Enter to send</h3>
          <p>
            {enterToSend
              ? "Use Shift + Enter for a new line."
              : "Use Ctrl or ⌘ + Enter to send."}
          </p>
        </div>
        <button
          className="toggle"
          role="switch"
          aria-label="Enter to send"
          aria-checked={enterToSend}
          onClick={() => usePreferences.setState({ enterToSend: !enterToSend })}
        >
          <span />
        </button>
      </div>
    </>
  );
}
