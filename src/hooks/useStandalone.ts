import { useSyncExternalStore } from "react";

const standaloneQuery = "(display-mode: standalone)";

function subscribe(onChange: () => void) {
  const media = window.matchMedia(standaloneQuery);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function getSnapshot() {
  const iosNavigator = navigator as Navigator & { standalone?: boolean };
  return window.matchMedia(standaloneQuery).matches || iosNavigator.standalone === true;
}

export function useStandalone() {
  return useSyncExternalStore(subscribe, getSnapshot);
}
