import { type ReactNode, useState } from "react";
import { Link, useLocation } from "wouter";
import { useT } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";
import {
  Home,
  Search,
  MapPin,
  ClipboardList,
  FileText,
  CalendarDays,
  BookOpen,
  MessageCircle,
  User,
  Bell,
  Globe,
  Menu,
  Lock,
  GraduationCap,
} from "lucide-react";
import { toast } from "@/hooks/use-toast";

const NAV: { to: string; key: "navHome" | "navSearch" | "navMap" | "navApplications" | "navDocuments" | "navCalendar" | "navResources" | "navChat"; icon: typeof Home }[] = [
  { to: "/", key: "navHome", icon: Home },
  { to: "/search", key: "navSearch", icon: Search },
  { to: "/map", key: "navMap", icon: MapPin },
  { to: "/applications", key: "navApplications", icon: ClipboardList },
  { to: "/documents", key: "navDocuments", icon: FileText },
  { to: "/calendar", key: "navCalendar", icon: CalendarDays },
  { to: "/resources", key: "navResources", icon: BookOpen },
  { to: "/chat", key: "navChat", icon: MessageCircle },
];

const MOBILE_TABS = NAV.filter((n) => ["/", "/search", "/map", "/applications", "/chat"].includes(n.to));

export function Layout({ children }: { children: ReactNode }) {
  const { t, lang, toggleLang } = useT();
  const [location] = useLocation();
  const [open, setOpen] = useState(false);

  const isActive = (to: string) => (to === "/" ? location === "/" : location.startsWith(to));

  const showComingSoon = () =>
    toast({ title: t("comingSoon"), description: lang === "ar" ? "هذه الميزة قيد التطوير" : "This feature is in the works." });

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="sticky top-0 z-40 backdrop-blur bg-background/80 border-b border-border">
        <div className="max-w-7xl mx-auto flex items-center gap-4 px-4 lg:px-8 h-16">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden" data-testid="button-mobile-nav">
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side={lang === "ar" ? "right" : "left"} className="w-72">
              <div className="flex flex-col gap-1 mt-8">
                {NAV.map((n) => {
                  const Icon = n.icon;
                  return (
                    <Link key={n.to} href={n.to} onClick={() => setOpen(false)}>
                      <a
                        className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm hover-elevate ${
                          isActive(n.to) ? "bg-muted text-foreground font-semibold" : "text-muted-foreground"
                        }`}
                        data-testid={`mobile-nav-${n.key}`}
                      >
                        <Icon className="size-4" />
                        {t(n.key)}
                      </a>
                    </Link>
                  );
                })}
              </div>
            </SheetContent>
          </Sheet>

          <Link href="/" className="flex items-center gap-2.5" data-testid="link-logo">
              <div className="size-9 rounded-lg gold-gradient flex items-center justify-center shadow-sm">
                <GraduationCap className="size-5 text-[hsl(220,47%,12%)]" strokeWidth={2.5} />
              </div>
              <div className="hidden sm:block leading-tight">
                <div className="font-display font-extrabold text-base text-foreground">{t("appShort")}</div>
                <div className="text-[10px] text-muted-foreground tracking-wide uppercase">{t("tagline")}</div>
              </div>
            </Link>

          <nav className="hidden lg:flex items-center gap-1 ms-6 flex-1">
            {NAV.map((n) => (
              <Link key={n.to} href={n.to}
                  className={`px-3 py-2 rounded-md text-sm hover-elevate ${
                    isActive(n.to) ? "text-foreground font-semibold bg-muted" : "text-muted-foreground"
                  }`}
                  data-testid={`nav-${n.key}`}
                >
                  {t(n.key)}
                </Link>
            ))}
          </nav>

          <div className="flex-1 lg:flex-none" />

          <Button
            variant="default"
            size="sm"
            onClick={toggleLang}
            className="gap-1.5 font-semibold"
            data-testid="button-lang-toggle"
            title={lang === "ar" ? "Switch to English" : "التبديل إلى العربية"}
            aria-label={lang === "ar" ? "Switch to English" : "التبديل إلى العربية"}
          >
            <Globe className="size-4" />
            {lang === "ar" ? "English" : "العربية"}
          </Button>

          <Link href="/notifications">
            <Button variant="ghost" size="icon" data-testid="button-notifications">
              <Bell className="size-5" />
            </Button>
          </Link>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" data-testid="button-user-menu">
                <User className="size-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align={lang === "ar" ? "start" : "end"} className="w-64">
              <DropdownMenuLabel className="flex items-center gap-2">
                <Badge variant="secondary" className="gap-1"><Lock className="size-3" />{t("guestMode")}</Badge>
              </DropdownMenuLabel>
              <DropdownMenuItem className="text-xs text-muted-foreground" disabled>
                {t("guestNotice")}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={showComingSoon}>{t("signIn")}</DropdownMenuItem>
              <DropdownMenuItem onSelect={showComingSoon}>{t("signUp")}</DropdownMenuItem>
              <DropdownMenuSeparator />
              <Link href="/profile">
                <DropdownMenuItem>{t("navProfile")}</DropdownMenuItem>
              </Link>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <main className="flex-1 pb-24 lg:pb-12">{children}</main>

      <footer className="border-t border-border bg-muted/30 mt-auto hidden lg:block">
        <div className="max-w-7xl mx-auto px-4 lg:px-8 py-10 grid md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <div className="size-8 rounded-md gold-gradient flex items-center justify-center">
                <GraduationCap className="size-4 text-[hsl(220,47%,12%)]" strokeWidth={2.5} />
              </div>
              <span className="font-display font-bold">{t("appName")}</span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">{t("footerAbout")}</p>
          </div>
          <div>
            <h4 className="font-semibold mb-3">{t("footerLinks")}</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/search" className="hover:text-foreground">{t("navSearch")}</Link></li>
              <li><Link href="/map" className="hover:text-foreground">{t("navMap")}</Link></li>
              <li><Link href="/calendar" className="hover:text-foreground">{t("navCalendar")}</Link></li>
              <li><Link href="/chat" className="hover:text-foreground">{t("navChat")}</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3">{t("footerLearn")}</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/resources" className="hover:text-foreground">{t("resourcesTitle")}</Link></li>
              <li><Link href="/profile" className="hover:text-foreground">{t("navProfile")}</Link></li>
            </ul>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="mt-4 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Lock className="size-3" />
                  {t("premiumNotice")}
                </div>
              </TooltipTrigger>
              <TooltipContent>{t("premiumSoon")}</TooltipContent>
            </Tooltip>
          </div>
        </div>
        <div className="border-t border-border py-4 text-center text-xs text-muted-foreground">
          © 2026 {t("appName")}
        </div>
      </footer>

      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-background/95 backdrop-blur border-t border-border">
        <div className="grid grid-cols-5">
          {MOBILE_TABS.map((n) => {
            const Icon = n.icon;
            return (
              <Link key={n.to} href={n.to}
                  className={`flex flex-col items-center gap-0.5 py-2 text-[10px] hover-elevate ${
                    isActive(n.to) ? "text-foreground font-semibold" : "text-muted-foreground"
                  }`}
                  data-testid={`tab-${n.key}`}
                >
                  <Icon className="size-5" />
                  {t(n.key)}
                </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
