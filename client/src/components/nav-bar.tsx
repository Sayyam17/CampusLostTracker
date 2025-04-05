import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import AnimatedContainer from "@/components/ui/animated-container";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Plus, LogOut, User, LayoutDashboard, Settings, HelpCircle, Key, Mail, Phone, School, FileText, UserPlus } from "lucide-react";

export default function NavBar() {
  const [location] = useLocation();
  const { user, logoutMutation } = useAuth();

  const navItems = [
    { href: "/", label: "Home" },
    { href: "/report/lost", label: "Report Lost" },
    { href: "/report/found", label: "Report Found" },
    { href: "/about", label: "About Us" },
  ];

  return (
    <nav className="border-b">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Left section with logo */}
          <div className="w-1/4 flex justify-start">
            <AnimatedContainer animation="slideIn">
              <Link 
                href="/" 
                className="text-2xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent animate__animated animate__bounceInDown"
              >
                CampusReunite
              </Link>
            </AnimatedContainer>
          </div>

          {/* Center section with navigation items */}
          <div className="w-2/4 flex justify-center">
            <div className="hidden md:flex items-center space-x-4">
              {navItems.map(({ href, label }, index) => (
                <AnimatedContainer 
                  key={href}
                  animation="fadeIn" 
                  delay={0.1 + (index * 0.1)}
                >
                  <Link 
                    href={href}
                    className={cn(
                      "px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200",
                      location === href
                        ? "bg-primary text-primary-foreground"
                        : "text-foreground hover:bg-accent"
                    )}
                  >
                    {label}
                  </Link>
                </AnimatedContainer>
              ))}
            </div>
          </div>

          {/* Right section with user menu */}
          <div className="w-1/4 flex justify-end">
            <AnimatedContainer animation="scale" delay={0.3}>
              <div className="flex items-center space-x-4">
                {user ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" className="gap-2">
                        <User className="h-4 w-4" />
                        {user.username}
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56">
                      <Link href="/dashboard" className="w-full">
                        <div className="cursor-pointer flex items-center px-2 py-1.5 text-sm hover:bg-accent hover:text-accent-foreground">
                          <LayoutDashboard className="mr-2 h-4 w-4" />
                          Dashboard
                        </div>
                      </Link>
                      <Link href="/profile" className="w-full">
                        <div className="cursor-pointer flex items-center px-2 py-1.5 text-sm hover:bg-accent hover:text-accent-foreground">
                          <User className="mr-2 h-4 w-4" />
                          Profile
                        </div>
                      </Link>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={() => logoutMutation.mutate()}
                        className="cursor-pointer text-destructive focus:text-destructive"
                      >
                        <LogOut className="mr-2 h-4 w-4" />
                        Logout
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : (
                  <Button 
                    variant="outline" 
                    onClick={() => window.location.href = "/auth"}
                  >
                    Login
                  </Button>
                )}
              </div>
            </AnimatedContainer>
          </div>
        </div>
      </div>
    </nav>
  );
}