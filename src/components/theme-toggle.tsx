"use client";

import * as React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const emptySubscribe = () => () => {};

export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = React.useSyncExternalStore(emptySubscribe, () => true, () => false);

  const isDark = mounted && resolvedTheme === "dark";

  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className={cn(
        "relative rounded-full border-border/70 bg-background/70 shadow-sm backdrop-blur hover:bg-accent",
        className
      )}
    >
      <Sun className={cn("h-4 w-4 transition-all", isDark ? "-rotate-90 scale-0" : "rotate-0 scale-100")} />
      <Moon className={cn("absolute h-4 w-4 transition-all", isDark ? "rotate-0 scale-100" : "rotate-90 scale-0")} />
    </Button>
  );
}
