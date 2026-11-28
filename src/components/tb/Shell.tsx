import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Logo } from "./Logo";
import { SimBadge } from "./ui";

export function Shell({
  children,
  wide,
  fullScreen = false,
}: {
  children: ReactNode;
  wide?: boolean;
  fullScreen?: boolean;
}) {
  return (
    <div
      className={`${fullScreen ? "training-shell flex h-dvh flex-col overflow-hidden" : "min-h-screen"} bg-background paper`}
    >
      <header className="border-b-2 border-foreground bg-card">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <Logo />
          <nav className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/map"
              className="border-2 border-transparent px-3 py-2 font-display text-[8px] uppercase hover:border-foreground hover:bg-secondary"
              activeProps={{ className: "border-foreground bg-primary text-primary-foreground" }}
            >
              World map
            </Link>
            <SimBadge className="hidden sm:inline-flex" />
          </nav>
        </div>
      </header>
      <main
        className={`mx-auto ${fullScreen ? "training-main w-full min-h-0 flex-1" : "animate-rise px-5 pb-20 pt-6"} ${wide ? "max-w-6xl" : "max-w-5xl"}`}
      >
        {children}
      </main>
    </div>
  );
}
