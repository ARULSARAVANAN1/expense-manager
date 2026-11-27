import { NavLink } from "react-router-dom";
import Icon from "../components/Icon";
import styles from "./ui.module.scss";

type Tab = { to: string; label: string; icon: string; primary?: boolean; disabled?: boolean };
type TabBarProps = { tabs: readonly Tab[]; label?: string; loading?: boolean };

export function TabBar({ tabs, label = "Main navigation", loading = false }: TabBarProps) {
  return <nav className={styles.tabBar} aria-label={label} aria-busy={loading || undefined}>
    {tabs.map((tab) => tab.disabled || loading
      ? <span className={styles.tab} data-primary={tab.primary || undefined} aria-disabled="true" key={tab.to}><Icon name={tab.icon} size={20} /><span>{tab.label}</span></span>
      : <NavLink key={tab.to} to={tab.to} end className={({ isActive }) => `${styles.tab}${isActive ? ` ${styles.tabActive}` : ""}`} data-primary={tab.primary || undefined}><Icon name={tab.icon} size={20} /><span>{tab.label}</span></NavLink>)}
  </nav>;
}
