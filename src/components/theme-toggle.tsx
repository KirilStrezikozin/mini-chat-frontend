import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "./ui/button";

export function ThemeToggle() {
  const { setTheme } = useTheme();

  return (
    <div>
      <Button
        aria-label="Use dark theme"
        className="flex w-full p-0 dark:hidden"
        variant="outline"
        onClick={() => setTheme("dark")}
      >
        <Sun className="h-full w-full transition-all" />
        Toggle theme
      </Button>
      <Button
        aria-label="Use light theme"
        className="hidden w-full p-0 dark:flex"
        variant="outline"
        onClick={() => setTheme("light")}
      >
        <Moon className="h-full w-full transition-all" />
        Toggle theme
      </Button>
    </div>
  );
}
