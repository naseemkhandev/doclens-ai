import { useEffect, useEffectEvent } from "react";

export function useShortcuts(actions: Record<string, () => void>) {
  const handle = useEffectEvent((event: KeyboardEvent) => {
    if (
      event.defaultPrevented ||
      event.isComposing ||
      event.repeat ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      (event.shiftKey && !["?", "+"].includes(event.key)) ||
      document.querySelector(
        'dialog[open], [role="dialog"]:not([hidden]), [role="menu"]',
      ) ||
      (event.target instanceof HTMLElement &&
        (event.target.isContentEditable ||
          event.target.closest('input, textarea, select, [role="textbox"]')))
    )
      return;

    if (!Object.hasOwn(actions, event.key)) return;
    event.preventDefault();
    actions[event.key]();
  });

  useEffect(() => {
    function listen(event: KeyboardEvent) {
      handle(event);
    }
    window.addEventListener("keydown", listen);
    return () => window.removeEventListener("keydown", listen);
  }, []);
}
