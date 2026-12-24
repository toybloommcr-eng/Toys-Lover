"use client";

import { useEffect, useState, type CSSProperties, type ReactEventHandler } from "react";
import { img } from "@/lib/media";
import { ResponsiveImage } from "@/components/ui/ResponsiveImage";

type Props = {
  src?: string | null;
  alt: string;
  fallback?: string;
  fill?: boolean;
  sizes?: string;
  priority?: boolean;
  loading?: "lazy" | "eager";
  decoding?: "async" | "sync" | "auto";
  className?: string;
  style?: CSSProperties;
  width?: number;
  height?: number;
  quality?: number;
  onError?: ReactEventHandler<HTMLImageElement>;
};

export function SafeImage({ src, alt, fallback = img.heroToys, onError, ...rest }: Props) {
  const initial = src || fallback;
  const [current, setCurrent] = useState(initial);

  useEffect(() => {
    setCurrent(src || fallback);
  }, [src, fallback]);

  return (
    <ResponsiveImage
      {...rest}
      src={current}
      alt={alt}
      onError={(event) => {
        if (current !== fallback) setCurrent(fallback);
        onError?.(event);
      }}
    />
  );
}
