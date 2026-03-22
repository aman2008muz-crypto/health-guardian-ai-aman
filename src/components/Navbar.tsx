import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, Activity, MapPin, LayoutDashboard, MessageCircle, Sun, Moon, Globe, Menu, X, Accessibility } from "lucide-react";
import { Button } from "@/components/ui/button";
import { t, LANGUAGES } from "@/lib/i18n";

interface NavbarProps {
  lang: string;
  setLang: (l: string) => void;
  theme: "dark" | "light";
  toggleTheme: () => void;
  largeText: boolean;
  toggleLargeText: () => void;
}

const NAV_ITEMS = [
  { path: "/", icon: Heart, key: "nav.home" },
  { path: "/symptoms", icon: Activity, key: "nav.symptoms" },
  { path: "/hospitals", icon: MapPin, key: "nav.hospitals" },
  { path: "/dashboard", icon: LayoutDashboard, key: "nav.dashboard" },
  { path: "/chat", icon: MessageCircle, key: "nav.chat" },
];

export default function Navbar({ lang, setLang, theme, toggleTheme, largeText, toggleLargeText }: NavbarProps) {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass-card border-b border-border/50">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <Heart className="h-7 w-7 text-emergency" fill="currentColor" />
          <span className="font-display font-bold text-lg gradient-text">LifeSaver AI</span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-1">
          {NAV_ITEMS.map(item => (
            <Link key={item.path} to={item.path}>
              <Button
                variant={location.pathname === item.path ? "default" : "ghost"}
                size="sm"
                className="gap-1.5 text-xs"
              >
                <item.icon className="h-3.5 w-3.5" />
                {t(item.key, lang)}
              </Button>
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={toggleTheme} className="h-8 w-8">
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
          <Button variant="ghost" size="icon" onClick={() => setLang(lang === "en" ? "hi" : "en")} className="h-8 w-8">
            <Globe className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={toggleLargeText} className="h-8 w-8">
            <Accessibility className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="md:hidden h-8 w-8" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden overflow-hidden glass-card border-t border-border/50"
          >
            <div className="p-4 flex flex-col gap-2">
              {NAV_ITEMS.map(item => (
                <Link key={item.path} to={item.path} onClick={() => setMobileOpen(false)}>
                  <Button
                    variant={location.pathname === item.path ? "default" : "ghost"}
                    className="w-full justify-start gap-2"
                  >
                    <item.icon className="h-4 w-4" />
                    {t(item.key, lang)}
                  </Button>
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
