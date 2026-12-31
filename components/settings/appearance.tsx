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
    <fieldset className="theme-options grid grid-cols-3 gap-4 mb-7 max-[581px]:gap-[7px] max-[581px]:mb-5">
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
          <span className="theme-name flex items-center gap-[7px] text-[14px] p-[13px_9px_9px] font-[550] max-[581px]:text-[12px] max-[581px]:justify-center max-[581px]:p-[9px_0_6px] max-[581px]:gap-1">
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
      <div className="pref-row flex items-center gap-4 [border-top:1px_solid_var(--edge)] py-6 px-0 max-[581px]:gap-2 max-[581px]:py-[19px] max-[581px]:px-0">
        <SearchZoomIn />
        <div>
          <h3>Default zoom</h3>
          <p>Starting size for the PDF reader.</p>
        </div>
        <label className="zoom-select relative">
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
      <div className="pref-row flex items-center gap-4 [border-top:1px_solid_var(--edge)] py-6 px-0 max-[581px]:gap-2 max-[581px]:py-[19px] max-[581px]:px-0">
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
          className="toggle p-1 rounded-[30px] w-11.5 bg-[#87828e] [transition:background_0.2s]"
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
