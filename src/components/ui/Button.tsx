import type { ComponentPropsWithoutRef } from "react";

type ButtonLinkProps = ComponentPropsWithoutRef<"a"> & {
  /** `dark` sits on ivory surfaces, `light` on the dark background. */
  tone?: "dark" | "light";
};

const tones = {
  dark: "bg-background text-text",
  light: "bg-text text-background",
} as const;

/** Pill link styled as the Figma "Button / Get in touch". */
export function ButtonLink({
  tone = "dark",
  className = "",
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <a
      {...props}
      className={`inline-flex items-center justify-center rounded-full px-5 py-2.5 type-body font-medium whitespace-nowrap transition-colors duration-300 ease-soft hover:bg-signal hover:text-background focus-visible:bg-signal focus-visible:text-background ${tones[tone]} ${className}`}
    >
      {children}
    </a>
  );
}
