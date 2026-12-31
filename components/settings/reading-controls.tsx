import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { Switch } from "@/components/ui/switch";
import { usePreferences } from "@/lib/preferences";

export function ZoomPreference() {
  const zoom = usePreferences((state) => state.zoom);
  return (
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
  );
}
export function SendPreference() {
  const enterToSend = usePreferences((state) => state.enterToSend);
  return (
    <Switch
      aria-label="Enter to send"
      checked={enterToSend}
      onCheckedChange={(checked) =>
        usePreferences.setState({ enterToSend: checked })
      }
    />
  );
}
