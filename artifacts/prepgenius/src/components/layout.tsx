import { Link, useLocation } from "wouter";
import { Moon, Sun, BookOpen, LayoutDashboard, Calendar, LineChart } from "lucide-react";
import { useTheme } from "./theme-provider";
import { Button } from "./ui/button";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { theme, setTheme } = useTheme();

  const navItems = [
    { href: "/", label: "Dashboard", icon: LayoutDashboard },
    { href: "/planner", label: "Planner", icon: Calendar },
    { href: "/progress", label: "Progress", icon: LineChart },
  ];

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background selection:bg-primary/20 selection:text-primary">
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-8">
          <Link href="/" className="flex items-center gap-2.5 font-bold text-primary hover:opacity-90 transition-opacity">
            <div className="bg-primary/10 p-1.5 rounded-lg">
              <BookOpen className="h-5 w-5 text-primary" />
            </div>
            <span className="text-xl tracking-tight">PrepGenius</span>
          </Link>
          <nav className="flex items-center gap-2 sm:gap-6">
            <div className="hidden sm:flex items-center gap-6 mr-4">
              {navItems.map((item) => (
                <Link 
                  key={item.href} 
                  href={item.href} 
                  className={`flex items-center gap-2 text-sm font-medium transition-colors hover:text-primary ${
                    location === item.href ? "text-primary" : "text-muted-foreground"
                  }`}
                >
                  <item.icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              ))}
            </div>
            
            <div className="sm:hidden flex items-center gap-2 mr-2">
              {navItems.map((item) => (
                <Link 
                  key={item.href} 
                  href={item.href} 
                  className={`p-2 rounded-md transition-colors hover:bg-muted ${
                    location === item.href ? "bg-primary/10 text-primary" : "text-muted-foreground"
                  }`}
                  aria-label={item.label}
                >
                  <item.icon className="h-5 w-5" />
                </Link>
              ))}
            </div>

            <div className="w-px h-6 bg-border/60 mx-1 hidden sm:block"></div>

            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="rounded-full text-muted-foreground hover:text-foreground hover:bg-muted"
            >
              <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
              <span className="sr-only">Toggle theme</span>
            </Button>
          </nav>
        </div>
      </header>
      <main className="flex-1 container mx-auto max-w-6xl p-4 sm:p-8">
        {children}
      </main>
    </div>
  );
}
