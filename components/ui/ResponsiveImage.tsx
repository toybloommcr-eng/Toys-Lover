"use client";

import { useState, type CSSProperties, type ReactEventHandler } from "react";
import { cn } from "@/lib/utils";
import { responsiveImageProps } from "@/lib/responsive-image";

type Props = {
  src: string;
  alt: string;
  fill?: boolean;
  sizes?: string;
  priority?: boolean;
  loading?: "lazy" | "eager";
  decoding?: "async" | "sync" | "auto";
  className?: string;
  style?: CSSProperties;
  width?: number;
  height?: number;
  draggable?: boolean;
  quality?: number;
  onError?: ReactEventHandler<HTMLImageElement>;
};

export function ResponsiveImage({
  src,
  alt,
  fill,
  sizes,
  priority,
  loading,
  decoding,
  className,
  style,
  width,
  height,
  draggable,
  onError,
}: Props) {
  const image = responsiveImageProps(src, priority ? 800 : 400);
  const load = priority ? "eager" : loading ?? "lazy";
  const [failed, setFailed] = useState(false);
  const currentSrc = failed ? responsiveImageProps(src, 1200).src || src : image.src;

  return (
    // Static export: variants are generated at build time, so a plain img with srcset is the right tool.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={currentSrc}
      srcSet={failed ? undefined : image.srcSet}
      sizes={sizes}
      alt={alt}
      width={fill ? undefined : width}
      height={fill ? undefined : height}
      loading={load}
      fetchPriority={priority ? "high" : "auto"}
      decoding={decoding ?? (priority ? "sync" : "async")}
      draggable={draggable}
      onError={(event) => {
        if (!failed) {
          setFailed(true);
          return;
        }
        onError?.(event);
      }}
      className={cn(fill && "absolute inset-0 h-full w-full", className)}
      style={style}
    />
  );
}
