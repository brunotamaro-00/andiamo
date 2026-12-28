/** The phone keyboard covers the page without shrinking it. Measured once for the
 *  whole app: `--kb` is how much it covers, and sheets (`ui/Modal`) sit on top of
 *  it so the save button stays in view. Returns the cleanup. */
export function watchKeyboard(): () => void {
  const viewport = window.visualViewport;
  if (!viewport) return () => {};
  const root = document.documentElement;
  let height = 0;

  const fit = () => {
    // Pinch zoom shrinks the visual viewport too, and that is not the keyboard.
    const zoomed = viewport.scale > 1.01;
    const covered = zoomed
      ? 0
      : Math.max(0, Math.round(window.innerHeight - viewport.height - viewport.offsetTop));
    root.style.setProperty("--kb", `${covered}px`);
    if (viewport.height === height) return;
    height = viewport.height;
    // With the new room in place, the field in use has to stay visible.
    requestAnimationFrame(() => {
      const field = document.activeElement;
      if (covered > 120 && field?.matches("input, textarea")) field.scrollIntoView({ block: "nearest" });
    });
  };

  fit();
  viewport.addEventListener("resize", fit);
  viewport.addEventListener("scroll", fit);
  return () => {
    viewport.removeEventListener("resize", fit);
    viewport.removeEventListener("scroll", fit);
    root.style.removeProperty("--kb");
  };
}
