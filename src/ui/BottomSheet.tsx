import { useId, useLayoutEffect, useRef, type ReactNode } from "react";
import { IconButton } from "./controls";
import styles from "./ui.module.scss";

type BottomSheetProps = {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  loading?: boolean;
};

export function BottomSheet({ open, title, onClose, children, loading = false }: BottomSheetProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!open || !dialog) return;
    const previousFocus = document.activeElement;
    dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
        previousFocus.focus({ preventScroll: true });
      }
    };
  }, [open]);

  if (!open) return null;
  return (
    <dialog
      ref={ref}
      className={styles.sheet}
      aria-modal="true"
      aria-labelledby={titleId}
      aria-busy={loading || undefined}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || event.defaultPrevented) return;
        event.preventDefault();
        if (!loading) onClose();
      }}
      onCancel={(event) => { event.preventDefault(); if (!loading) onClose(); }}
      onClick={(event) => {
        if (loading || event.target !== event.currentTarget) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) onClose();
      }}
    >
      <div className={styles.sheetHandle} aria-hidden="true" />
      <header className={styles.sheetHeader}><h2 id={titleId}>{title}</h2><IconButton icon="close" label="Close" variant="secondary" disabled={loading} onClick={onClose} /></header>
      <div className={styles.sheetBody}>{children}</div>
    </dialog>
  );
}
