import { Link, type LinkProps } from "@tanstack/react-router";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

const base =
  "inline-flex items-center justify-center gap-2 rounded-none border-2 border-foreground font-display text-[10px] uppercase leading-relaxed tracking-wide transition-all duration-100 disabled:opacity-50 disabled:pointer-events-none";
const variants = {
  primary:
    "bg-primary text-primary-foreground px-6 py-3.5 shadow-soft hover:-translate-y-0.5 active:translate-x-1 active:translate-y-1 active:shadow-none",
  accent:
    "bg-accent text-accent-foreground px-6 py-3.5 shadow-soft hover:-translate-y-0.5 active:translate-x-1 active:translate-y-1 active:shadow-none",
  ghost: "border-transparent px-4 py-2 text-foreground hover:bg-secondary hover:border-foreground",
  outline:
    "bg-card px-5 py-3 text-foreground shadow-soft hover:bg-secondary active:translate-x-1 active:translate-y-1 active:shadow-none",
};
export type Variant = keyof typeof variants;

export function Btn({
  variant = "primary",
  className,
  ...p
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button className={cn(base, variants[variant], className)} {...p} />;
}
export function BtnLink({
  variant = "primary",
  className,
  children,
  ...p
}: LinkProps & { variant?: Variant; className?: string; children: ReactNode }) {
  return (
    <Link className={cn(base, variants[variant], className)} {...p}>
      {children}
    </Link>
  );
}
export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-center gap-2 font-display text-[9px] uppercase leading-relaxed text-primary">
      <span aria-hidden className="text-accent">
        ◆
      </span>
      {children}
    </p>
  );
}
export function Panel({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div
      className={cn("rounded-none border-2 border-foreground bg-card p-6 shadow-soft", className)}
    >
      {children}
    </div>
  );
}
export function SimBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-none border-2 border-foreground bg-accent px-2.5 py-1.5 font-display text-[7px] uppercase text-accent-foreground",
        className,
      )}
    >
      <span className="h-2 w-2 bg-destructive" /> Demo mode
    </span>
  );
}
