/** Build-time WebP variants live under /_img, mirroring the original public path. */

export const IMAGE_WIDTHS = [400, 800, 1200] as const;

export function isOptimizableSrc(src?: string | null): src is string {
  if (!src) return false;
  if (src.startsWith("http://") || src.startsWith("https://") || src.startsWith("data:")) return false;
  return /\.(jpe?g|png|webp|gif)$/i.test(src.split("?")[0] || "");
}

function variantPath(src: string, width: number): string {
  const clean = src.split("?")[0] || src;
  const withoutExt = clean.replace(/\.(jpe?g|png|webp|gif)$/i, "");
  return `/_img${withoutExt}-${width}.webp`;
}

export function optimizedSrc(src: string, width = 800): string {
  if (!isOptimizableSrc(src)) return src;
  return variantPath(src, width);
}

export function optimizedSrcSet(src: string): string | undefined {
  if (!isOptimizableSrc(src)) return undefined;
  return IMAGE_WIDTHS.map((width) => `${variantPath(src, width)} ${width}w`).join(", ");
}

export function responsiveImageProps(src: string, fallbackWidth = 800) {
  if (!isOptimizableSrc(src)) {
    return { src, srcSet: undefined as string | undefined };
  }
  return {
    src: optimizedSrc(src, fallbackWidth),
    srcSet: optimizedSrcSet(src),
  };
}
