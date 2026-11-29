import type { CSSProperties } from "react";
import type { Service, Store } from "./stores/store-schema";
import { brandColors, colorSteps, type ColorToken } from "./color-tokens";

type Theme = Store["theme"];
type Palette = Record<ColorToken, string>;
const mixFactors = [.90, .75, .55, .25, 0, .15, .30, .45, .60];
const neutrals = ["#f5f5f5", "#e5e5e5", "#d4d4d4", "#a3a3a3", "#737373", "#525252", "#404040", "#262626", "#171717"];

export function storePalette(theme: Theme): Palette {
  const brands = brandColors.flatMap(brand => {
    const base = theme[brand];
    const channels = [1, 3, 5].map(offset => parseInt(base.slice(offset, offset + 2), 16));
    return colorSteps.map((step, index) => {
      const factor = mixFactors[index];
      const target = step < 500 ? 255 : 0;
      const hex = channels.map(channel => Math.round(channel + (target - channel) * factor).toString(16).padStart(2, "0")).join("");
      return [`${brand}-${step}`, step === 500 ? base : `#${hex}`];
    });
  });
  return Object.fromEntries([
    ...brands,
    ...colorSteps.map((step, index) => [`neutral-${step}`, neutrals[index]]),
    ["black", "#000000"],
    ["white", "#ffffff"],
  ]) as Palette;
}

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

export function readableText(background: string, requested?: string): string {
  return requested && contrast(background, requested) >= 4.5 ? requested : foreground(background);
}

export function serviceStyle(palette: Palette, colors: Service["colors"]): CSSProperties {
  const background = palette[colors?.background ?? "white"];
  const linkHover = palette[foreground(background) === "#000000" ? "primary-800" : "primary-200"];
  return {
    "--service-background": background,
    "--service-title": readableText(background, palette[colors?.title ?? "primary-900"]),
    "--service-description": readableText(background, colors?.description && palette[colors.description]),
    "--service-link-hover": readableText(background, linkHover),
  } as CSSProperties;
}

export function systemFont(category: Store["theme"]["font"]["category"]): string {
  return category === "serif" ? '"Songti TC", "PMingLiU", "MingLiU", serif' : '"PingFang TC", "Microsoft JhengHei", "Heiti TC", sans-serif';
}

export function fontStylesheet(family?: string): string | undefined {
  if (!family) return undefined;
  return `https://fonts.googleapis.com/css2?${new URLSearchParams({ family: family.trim(), display: "swap" })}`;
}

export function themeStyle(theme: Theme, palette: Palette): CSSProperties {
  const family = theme.font.family?.trim();
  const fallback = systemFont(theme.font.category);
  const headingOnBrand = (background: string) => foreground(background) === "#000000"
    ? readableText(background, palette["primary-900"])
    : "#ffffff";
  return {
    ...Object.fromEntries(Object.entries(palette).map(([token, value]) => [`--store-${token}`, value])),
    "--brand-primary": theme.primary, "--brand-on-primary": foreground(theme.primary),
    "--brand-secondary": theme.secondary, "--brand-on-secondary": foreground(theme.secondary),
    "--brand-tertiary": theme.tertiary, "--brand-on-tertiary": foreground(theme.tertiary),
    "--brand-heading-on-primary": headingOnBrand(theme.primary),
    "--brand-heading-on-secondary": headingOnBrand(theme.secondary),
    "--brand-on-primary-700": foreground(palette["primary-700"]),
    fontFamily: family ? `${JSON.stringify(family)}, ${fallback}` : fallback,
  } as CSSProperties;
}
