import { NavLink } from "react-router-dom";
import { flushSync } from "react-dom";
import { useTheme } from "../hooks/useTheme";
import Icon from "./Icon";

const shortcuts = [
  ["dashboard", "dashboard", "Overview"],
  ["accounts", "wallet", "Accounts"],
  ["categories", "categories", "Categories"],
  ["recurring", "recurring", "Recurring expenses"],
  ["reports", "reports", "Reports"],
  ["profile", "profile", "Your profile"],
];

export default function ShortcutRail({ logout }: { logout: () => void }) {
  const { resolvedTheme, setAppearance } = useTheme();
  function changeTheme(next: "light" | "dark") {
    if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setAppearance(next);
      return;
    }
    document.startViewTransition(() => flushSync(() => setAppearance(next)));
  }
  return <nav className="shortcut-rail" aria-label="Shortcuts">
    <div>
      {(["light", "dark"] as const).map(theme =>
        <button key={theme} type="button" aria-label={`Use ${theme} theme`} aria-pressed={resolvedTheme === theme}
          onClick={() => changeTheme(theme)}><Icon name={theme}/></button>)}
    </div>
    <div>
      {shortcuts.map(([path, icon, label]) =>
        <NavLink key={path} to={`/app/${path}`} aria-label={label} title={label}><Icon name={icon}/></NavLink>)}
    </div>
    <div><button type="button" onClick={logout} aria-label="Log out" title="Log out"><Icon name="logout"/></button></div>
  </nav>;
}
