import { Link, useLocation } from "wouter";
import { Moon, Sun, BookOpen, LayoutDashboard, Calendar, LineChart, Timer, LogOut, CalendarDays, ChevronDown } from "lucide-react";
import { useTheme } from "./theme-provider";
import { Button } from "./ui/button";
import { useAuth } from "@/contexts/auth";
import { useLogout } from "@workspace/api-client-react";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { theme, setTheme } = useTheme();
  const { user, logout } = useAuth();
  const logoutMutation = useLogout();

  const navItems = [
    { href: "/", label: "Dashboard", icon: LayoutDashboard },
    { href: "/planner", label: "Planner", icon: Calendar },
    { href: "/timetable", label: "Timetable", icon: CalendarDays },
    { href: "/progress", label: "Progress", icon: LineChart },
    { href: "/timer", label: "Timer", icon: Timer },
  ];

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSettled: () => {
        logout();
        toast.success("Signed out successfully");
      },
    });
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background selection:bg-primary/20 selection:text-primary">
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-8">
          <Link href="/" className="flex items-center gap-2.5 font-bold text-primary hover:opacity-90 transition-opacity">
            <div className="bg-primary/10 p-1.5 rounded-lg">
              <BookOpen className="h-5 w-5 text-primary" />
            </div>
            <span className="text-xl tracking-tight hidden sm:block">PrepGenius</span>
          </Link>

          <nav className="flex items-center gap-2">
            <div className="hidden md:flex items-center gap-5 mr-2">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-1.5 text-sm font-medium transition-colors hover:text-primary ${
                    location === item.href ? "text-primary" : "text-muted-foreground"
                  }`}
                >
                  <item.icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                </Link>
              ))}
            </div>

            <div className="flex md:hidden items-center gap-0.5 mr-1">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`p-2 rounded-md transition-colors hover:bg-muted ${
                    location === item.href ? "bg-primary/10 text-primary" : "text-muted-foreground"
                  }`}
                  aria-label={item.label}
                >
                  <item.icon className="h-4 w-4" />
                </Link>
              ))}
            </div>

            <div className="w-px h-6 bg-border/60 mx-1 hidden md:block" />

            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="rounded-full text-muted-foreground hover:text-foreground hover:bg-muted"
            >
              <Sun className="h-[1.1rem] w-[1.1rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <Moon className="absolute h-[1.1rem] w-[1.1rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
              <span className="sr-only">Toggle theme</span>
            </Button>

            {user && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="gap-1.5 text-sm font-medium px-2.5 text-muted-foreground hover:text-foreground">
                    <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-primary text-xs font-bold">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    <span className="hidden sm:block max-w-[80px] truncate">{user.name.split(" ")[0]}</span>
                    <ChevronDown className="w-3 h-3 opacity-60" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <div className="px-3 py-2 text-xs text-muted-foreground truncate">{user.email}</div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={handleLogout}
                    className="text-destructive focus:text-destructive gap-2 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </nav>
        </div>
      </header>
      <main className="flex-1 container mx-auto max-w-6xl p-4 sm:p-8">
        {children}
      </main>
    </div>
  );
}
