import { useCallback, useLayoutEffect, useState, type ForwardedRef } from "react";

/** Constrains an open modal to the visual viewport, without scrolling the page. */
export function useModalViewport<T extends HTMLElement>(forwardedRef?: ForwardedRef<T>) {
  const [element, setElement] = useState<T | null>(null);
  const ref = useCallback((node: T | null) => {
    setElement(node);
    if (typeof forwardedRef === "function") forwardedRef(node);
    else if (forwardedRef) forwardedRef.current = node;
  }, [forwardedRef]);

  useLayoutEffect(() => {
    if (!element) return;
    const viewport = window.visualViewport;
    let frame = 0;
    let revealFrame = 0;
    let baselineHeight = window.innerHeight;

    const revealFocus = () => {
      const active = document.activeElement;
      if (!(active instanceof HTMLElement) || !element.contains(active)) return;
      // Scroll only containers inside this modal (never the document or another modal).
      for (let parent = active.parentElement; parent && element.contains(parent); parent = parent.parentElement) {
        if (!/(auto|scroll)/.test(getComputedStyle(parent).overflowY) || parent.scrollHeight <= parent.clientHeight) continue;
        const box = parent.getBoundingClientRect();
        const field = active.getBoundingClientRect();
        const header = parent.querySelector<HTMLElement>("[data-modal-header]");
        const top = box.top + (header && getComputedStyle(header).position === "sticky" ? header.offsetHeight : 0) + 8;
        const bottom = box.bottom - 8;
        if (field.bottom > bottom) parent.scrollTop += field.bottom - bottom;
        if (field.top < top) parent.scrollTop -= top - field.top;
      }
    };

    const update = () => {
      const height = viewport?.height ?? window.innerHeight;
      const top = viewport?.offsetTop ?? 0;
      const active = document.activeElement;
      const editing = active instanceof HTMLElement && element.contains(active) &&
        active.matches("input, textarea, select, [contenteditable='true']");
      // Also covers browsers that resize both layout and visual viewports.
      if (!editing) baselineHeight = window.innerHeight;
      const adjusted = (viewport?.scale ?? 1) === 1 &&
        (height < window.innerHeight - 1 || top > 1 || (editing && height < baselineHeight - 1));
      element.dataset.viewportAdjusted = String(adjusted);
      element.style.setProperty("--modal-viewport-top", `${top}px`);
      element.style.setProperty("--modal-viewport-height", `${height}px`);
      const style = getComputedStyle(element);
      const padding = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom) +
        parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth);
      element.style.setProperty("--modal-body-height", `${Math.max(0, height - 24 - padding)}px`);
      cancelAnimationFrame(revealFrame);
      revealFrame = requestAnimationFrame(revealFocus);
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    const orient = () => { baselineHeight = window.innerHeight; schedule(); };
    update();
    viewport?.addEventListener("resize", schedule);
    viewport?.addEventListener("scroll", schedule);
    window.addEventListener("resize", schedule);
    window.addEventListener("orientationchange", orient);
    element.addEventListener("focusin", schedule);
    element.addEventListener("focusout", schedule);
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(revealFrame);
      viewport?.removeEventListener("resize", schedule);
      viewport?.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("orientationchange", orient);
      element.removeEventListener("focusin", schedule);
      element.removeEventListener("focusout", schedule);
    };
  }, [element]);
  return ref;
}