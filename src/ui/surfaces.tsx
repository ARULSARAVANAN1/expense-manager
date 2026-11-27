import type { ComponentPropsWithoutRef, ReactNode } from "react";
import Icon from "../components/Icon";
import { IconButton } from "./controls";
import styles from "./ui.module.scss";

export function Card({ className = "", ...props }: ComponentPropsWithoutRef<"div">) {
  return <div {...props} className={`${styles.card} ${className}`} />;
}

type ListRowProps = {
  title: string;
  subtitle?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  loading?: boolean;
};

export function ListRow({ title, subtitle, leading, trailing, onClick, disabled, loading }: ListRowProps) {
  const content = <>{leading && <span className={styles.rowLeading}>{leading}</span>}<span className={styles.rowText}><strong>{title}</strong>{subtitle && <span>{subtitle}</span>}</span>{trailing && <span className={styles.rowTrailing}>{trailing}</span>}</>;
  return onClick
    ? <button className={styles.row} type="button" onClick={onClick} disabled={disabled || loading} aria-busy={loading || undefined}>{content}</button>
    : <div className={styles.row} aria-busy={loading || undefined}>{content}</div>;
}

type ToastProps = { message: string; tone?: "status" | "error"; onDismiss?: () => void };

export function Toast({ message, tone = "status", onDismiss }: ToastProps) {
  return <div className={styles.toast} data-tone={tone} role={tone === "error" ? "alert" : "status"}><span>{message}</span>{onDismiss && <IconButton icon="close" label="Dismiss notification" variant="secondary" onClick={onDismiss} />}</div>;
}

export function Skeleton({ label = "Loading", className = "" }: { label?: string; className?: string }) {
  return <span className={`${styles.skeleton} ${className}`} role="status"><span className={styles.visuallyHidden}>{label}</span></span>;
}

type EmptyStateProps = { icon?: string; title: string; description?: string; action?: ReactNode };

export function EmptyState({ icon = "wallet", title, description, action }: EmptyStateProps) {
  return <div className={styles.emptyState}><span className={styles.emptyIcon}><Icon name={icon} size={24} /></span><strong>{title}</strong>{description && <p>{description}</p>}{action}</div>;
}

type CategoryIconProps = { icon: string; label?: string; tone?: "accent" | "income" | "expense" | "warning" };

export function CategoryIcon({ icon, label, tone = "accent" }: CategoryIconProps) {
  return <span className={styles.categoryIcon} data-tone={tone} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}><Icon name={icon} size={20} /></span>;
}
