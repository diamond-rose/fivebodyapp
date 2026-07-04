import { Home, BookOpen, Sparkles, PenLine, Headphones, Eye, Link2, Compass, Waves, ClipboardList, UserRound, HelpCircle, MessageCircle, GraduationCap, Video, UploadCloud } from "lucide-react";
import { Link, useLocation } from "wouter";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { pillars } from "@/data/content";
import { Logo } from "@/components/logo";
import { useLanguage } from "@/components/language-provider";
import { useTranslation } from "@/lib/i18n";

const pillarIcons: Record<string, typeof Eye> = {
  Eye,
  Link2,
  Sparkles,
  Compass,
  Waves,
};

export function AppSidebar() {
  const [location] = useLocation();
  const { language } = useLanguage();
  const t = useTranslation(language);

  const mainItems = [
    { key: "home", title: t.navHome, url: "/", icon: Home },
    { key: "ritual", title: t.navDailyRitual, url: "/ritual", icon: Sparkles },
    { key: "assessment", title: t.navAssessment, url: "/assessment", icon: ClipboardList },
    { key: "journal", title: t.navJournal, url: "/journal", icon: PenLine },
    { key: "sessions", title: t.navSessions, url: "/sessions", icon: Headphones },
  ];

  const accountItems = [
    { key: "profile", title: t.navProfile, url: "/profile", icon: UserRound },
    { key: "qa", title: t.navQA, url: "/qa", icon: HelpCircle },
    { key: "chat", title: t.navChat, url: "/chat", icon: MessageCircle },
    { key: "retreats", title: t.navRetreats, url: "/retreats", icon: Compass },
    { key: "academy", title: t.navAcademy, url: "/academy", icon: GraduationCap },
    { key: "session-library", title: t.navSessionLibrary, url: "/session-library", icon: Video },
    { key: "progress-uploads", title: t.navProgressUploads, url: "/progress-uploads", icon: UploadCloud },
  ];

  return (
    <Sidebar>
      <SidebarHeader className="px-3 py-4">
        <Link href="/" data-testid="link-home-logo">
          <div className="flex items-center gap-2.5 px-1">
            <Logo className="h-8 w-8 shrink-0 text-primary" />
            <div className="flex flex-col leading-tight">
              <span className="font-serif text-sm font-semibold text-sidebar-foreground">
                {t.appName}
              </span>
              <span className="text-xs text-muted-foreground">{t.appSubtitle}</span>
            </div>
          </div>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>{t.groupPractice}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {mainItems.map((item) => (
                <SidebarMenuItem key={item.key}>
                  <SidebarMenuButton asChild isActive={location === item.url} data-testid={`link-nav-${item.key}`}>
                    <Link href={item.url}>
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>{t.groupPillars}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {pillars.map((pillar) => {
                const Icon = pillarIcons[pillar.icon] ?? BookOpen;
                const url = `/pillar/${pillar.id}`;
                return (
                  <SidebarMenuItem key={pillar.id}>
                    <SidebarMenuButton asChild isActive={location === url} data-testid={`link-pillar-${pillar.id}`}>
                      <Link href={url}>
                        <Icon />
                        <span>{language === "en" ? pillar.name : pillar.vietnameseName}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>{t.groupAccount}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {accountItems.map((item) => (
                <SidebarMenuItem key={item.key}>
                  <SidebarMenuButton asChild isActive={location === item.url} data-testid={`link-nav-${item.key}`}>
                    <Link href={item.url}>
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="px-3 py-3">
        <p className="text-xs text-muted-foreground leading-snug">
          {t.footerFoundedBy} <span className="font-medium text-sidebar-foreground">Master Sridevi Tố Hải</span>
        </p>
      </SidebarFooter>
    </Sidebar>
  );
}
