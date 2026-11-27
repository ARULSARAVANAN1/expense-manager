import { useLayoutEffect } from "react";
import { useStandalone } from "../hooks/useStandalone";

export default function StandaloneMode() {
  const isStandalone = useStandalone();

  useLayoutEffect(() => {
    document.documentElement.classList.toggle("is-standalone", isStandalone);
    return () => document.documentElement.classList.remove("is-standalone");
  }, [isStandalone]);

  return null;
}
