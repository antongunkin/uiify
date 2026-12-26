import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Status badges write in their own tone on a translucent fill of it. The text must keep 4.5:1
 * (WCAG 1.4.3) on every surface of the default theme, in both schemes.
 */
const read = (path: string) => readFileSync(resolve(import.meta.dirname, path), "utf8");
const theme = read("themes/basic.css");
const effects = read("uiify/effects.css");

type Color = readonly [lightness: number, a: number, b: number];
type Scheme = "light" | "dark";

/** A theme colour (`oklch()`, `var()` or `light-dark()` of them) as OKLab. */
function color(value: string, scheme: Scheme): Color {
  const pair = value.match(/^light-dark\((.+\)), (.+\))\)$/);
  if (pair) return color(scheme === "light" ? pair[1]! : pair[2]!, scheme);
  const name = value.match(/^var\((--[\w-]+)\)$/)?.[1];
  if (name) return color(theme.match(new RegExp(`${name}: ([^;]+);`))![1]!, scheme);
  const [, l, c, h] = value.match(/^oklch\(([\d.]+)% ([\d.]+) ([\d.]+)deg\)$/)!;
  const hue = (Number(h) * Math.PI) / 180;
  return [Number(l) / 100, Number(c) * Math.cos(hue), Number(c) * Math.sin(hue)];
}

const mix = (over: Color, under: Color, share: number) =>
  over.map((value, index) => value * share + under[index]! * (1 - share)) as unknown as Color;

/** OKLab to linear sRGB, clipped to the gamut. */
function linear([l, a, b]: Color): number[] {
  const [x, y, z] = [
    l + 0.3963377774 * a + 0.2158037573 * b,
    l - 0.1055613458 * a - 0.0638541728 * b,
    l - 0.0894841775 * a - 1.291485548 * b,
  ].map((root) => root ** 3) as [number, number, number];
  return [
    4.0767416621 * x - 3.3077115913 * y + 0.2309699292 * z,
    -1.2684380046 * x + 2.6097574011 * y - 0.3413193965 * z,
    -0.0041960863 * x - 0.7034186147 * y + 1.707614701 * z,
  ].map((channel) => Math.min(1, Math.max(0, channel)));
}

const encode = (v: number) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
const decode = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const luminance = ([r, g, b]: number[]) => 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;

/** Contrast of `text` on `fill` at `alpha` over `surface`; browsers composite in encoded sRGB. */
function contrast(text: Color, fill: Color, alpha: number, surface: Color): number {
  const [top, under] = [linear(fill).map(encode), linear(surface).map(encode)];
  const painted = top.map((value, index) => decode(value * alpha + under[index]! * (1 - alpha)));
  const [behind, ink] = [luminance(painted), luminance(linear(text))];
  return (Math.max(behind, ink) + 0.05) / (Math.min(behind, ink) + 0.05);
}

describe("status Badge contrast", () => {
  const fill = effects.match(
    /background-color: color-mix\(in oklch, var\(--uiify-badge-tone\) (\d+)%, transparent\);/,
  );
  const text = effects.match(
    /[^-]color: color-mix\(in oklab, var\(--uiify-badge-tone\) (\d+)%, var\(--foreground\)\);/,
  );

  it.each(
    (["light", "dark"] as const).flatMap((scheme) =>
      ["success", "warning", "destructive"].map((tone) => [scheme, tone] as const),
    ),
  )("%s %s stays readable on every surface", (scheme, name) => {
    expect(fill, "translucent fill of the tone").not.toBeNull();
    expect(text, "tone mixed with the foreground").not.toBeNull();
    const tone = color(`var(--${name})`, scheme);
    const ink = mix(tone, color("var(--foreground)", scheme), Number(text![1]) / 100);
    for (const surface of ["background", "card", "popover", "secondary", "muted"])
      expect(
        contrast(ink, tone, Number(fill![1]) / 100, color(`var(--${surface})`, scheme)),
        surface,
      ).toBeGreaterThanOrEqual(4.5);
  });
});
