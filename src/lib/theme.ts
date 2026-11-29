import type { CSSProperties } from "react";
import type { Store } from "./stores/store-schema";

export function contrast(a: string, b: string): number {
  const luminance = (hex: string) => {
    const rgb = [1, 3, 5].map(offset => parseInt(hex.slice(offset, offset + 2), 16) / 255).map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4);
    return .2126 * rgb[0] + .7152 * rgb[1] + .0722 * rgb[2];
  };
  const values = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (values[0] + .05) / (values[1] + .05);
}

export function foreground(background: string): string {
  return contrast(background, "#000000") >= contrast(background, "#ffffff") ? "#000000" : "#ffffff";
}

export function systemFont(category: Store["theme"]["font"]["category"]): string {
  return category === "serif" ? '"Songti TC", "PMingLiU", "MingLiU", serif' : '"PingFang TC", "Microsoft JhengHei", "Heiti TC", sans-serif';
}

export function themeStyle(theme: Store["theme"]): CSSProperties {
  return {
    "--brand-primary": theme.primary, "--brand-on-primary": foreground(theme.primary),
    "--brand-secondary": theme.secondary, "--brand-on-secondary": foreground(theme.secondary),
    "--brand-tertiary": theme.tertiary, "--brand-on-tertiary": foreground(theme.tertiary),
    fontFamily: systemFont(theme.font.category),
  } as CSSProperties;
}
