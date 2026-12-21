let activeAnimationId = null;
let cleanupInterruptListeners = null;

function stopActiveScroll() {
  if (activeAnimationId !== null) {
    cancelAnimationFrame(activeAnimationId);
    activeAnimationId = null;
  }
  if (cleanupInterruptListeners) {
    cleanupInterruptListeners();
    cleanupInterruptListeners = null;
  }
}

export function smoothScrollToY(targetY, durationOverride) {
  if (typeof window === "undefined") return;

  stopActiveScroll();

  const prefersReducedMotion = window.matchMedia?.(
    "(prefers-reduced-motion: reduce)"
  )?.matches;

  const maxScroll = Math.max(
    0,
    document.documentElement.scrollHeight - window.innerHeight
  );
  const clampedTarget = Math.min(maxScroll, Math.max(0, targetY));

  if (prefersReducedMotion) {
    window.scrollTo(0, clampedTarget);
    return;
  }

  const startY = window.scrollY;
  const distance = clampedTarget - startY;

  if (Math.abs(distance) < 2) return;

  const duration =
    durationOverride ??
    Math.min(680, Math.max(380, Math.round(Math.abs(distance) * 0.38)));

  const onUserInterrupt = () => stopActiveScroll();
  const onKeyInterrupt = (e) => {
    if (
      ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(
        e.key
      )
    ) {
      stopActiveScroll();
    }
  };

  window.addEventListener("wheel", onUserInterrupt, { passive: true });
  window.addEventListener("touchstart", onUserInterrupt, { passive: true });
  window.addEventListener("keydown", onKeyInterrupt, { passive: true });

  cleanupInterruptListeners = () => {
    window.removeEventListener("wheel", onUserInterrupt);
    window.removeEventListener("touchstart", onUserInterrupt);
    window.removeEventListener("keydown", onKeyInterrupt);
  };

  let startTime = null;

  const step = (timestamp) => {
    if (startTime === null) startTime = timestamp;
    const elapsed = timestamp - startTime;
    const progress = Math.min(1, elapsed / duration);
    const eased = 1 - Math.pow(1 - progress, 3);

    window.scrollTo(0, startY + distance * eased);

    if (progress < 1) {
      activeAnimationId = requestAnimationFrame(step);
    } else {
      stopActiveScroll();
    }
  };

  activeAnimationId = requestAnimationFrame(step);
}

export function smoothScrollToElement(element) {
  if (!element || typeof window === "undefined") return;

  const headerEl = document.querySelector(".header");
  const headerHeight = headerEl ? headerEl.getBoundingClientRect().height : 80;
  const elementTop = element.getBoundingClientRect().top + window.scrollY;

  smoothScrollToY(elementTop - headerHeight);
}

export function smoothScrollToId(id) {
  if (!id || typeof document === "undefined") return;
  const el = document.getElementById(id);
  if (el) smoothScrollToElement(el);
}
