type MarkVariant = "light" | "adaptive" | "onDark";

/**
 * The master logo is dark artwork with a gold icon/subtext on light.
 * `logo-white-nobg.svg` is the same file with only the OPHANIM letters
 * recolored off-white, so the gold icon stays gold on dark surfaces.
 * - "light" (default): dark artwork, for light surfaces.
 * - "adaptive": both artworks, CSS shows the one matching the theme.
 * - "onDark": white-text artwork only, for surfaces that are always
 *   dark regardless of theme (the forced-dark sign-in page).
 */
export function Mark({ variant = "light" }: { variant?: MarkVariant }) {
  if (variant === "onDark") {
    return <img className="brand-logo" src="/logo-white-nobg.svg" alt="Ophanim" />;
  }
  if (variant === "adaptive") {
    return (
      <>
        <img className="brand-logo brand-logo-on-light" src="/loggggooooo-nobg.svg" alt="Ophanim" />
        <img className="brand-logo brand-logo-on-dark" src="/logo-white-nobg.svg" alt="" aria-hidden="true" />
      </>
    );
  }
  return <img className="brand-logo" src="/loggggooooo-nobg.svg" alt="Ophanim" />;
}
