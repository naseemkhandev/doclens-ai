import { Label } from "@/components/ui/label";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { Switch } from "@/components/ui/switch";
import { usePreferences } from "@/lib/preferences";
import { useTheme } from "next-themes";
import {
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
        <Label className="block leading-normal" key={id}>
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
        </Label>
      ))}
    </fieldset>
  );
}
export function Appearance() {
  const { zoom, enterToSend } = usePreferences();

  return (
    <>
      <p>
        DocLens follows your device theme by default. Choose Light or Dark to
        override it on this device.
      </p>
      <ThemePicker />
      <div className="pref-row flex items-center gap-4 [border-top:1px_solid_var(--edge)] py-6 px-0 max-[581px]:gap-2 max-[581px]:py-[19px] max-[581px]:px-0">
        <SearchZoomIn />
        <div>
          <h3>Default zoom</h3>
          <p>Starting size for the PDF reader.</p>
        </div>
        <NativeSelect
          className="zoom-select"
          aria-label="Default zoom"
          value={zoom}
          onChange={(e) =>
            usePreferences.setState({
              zoom: Number(e.target.value),
            })
          }
        >
          {[75, 100, 125, 150, 175, 200].map((n) => (
            <NativeSelectOption value={n} key={n}>
              {n === 100 ? "Fit width" : n + "%"}
            </NativeSelectOption>
          ))}
        </NativeSelect>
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
        <Switch
          aria-label="Enter to send"
          checked={enterToSend}
          onCheckedChange={(checked) =>
            usePreferences.setState({ enterToSend: checked })
          }
        />
      </div>
    </>
  );
}
