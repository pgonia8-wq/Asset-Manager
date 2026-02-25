import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { Home, Search, Bell, Mail, Bookmark, User, Crown, MoreHorizontal, LogOut } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "./ui/button";

const navItems = [
  { icon: Home, label: "Home", href: "/" },
  { icon: Search, label: "Explore", href: "/explore" },
  { icon: Bell, label: "Notifications", href: "/notifications" },
  { icon: Mail, label: "Messages", href: "/messages", desktopOnly: true },
  { icon: Bookmark, label: "Bookmarks", href: "/bookmarks", desktopOnly: true },
  { icon: Crown, label: "Premium", href: "/premium", desktopOnly: true },
];

export function Layout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-black text-white flex justify-center w-full">
      {/* LEFT SIDEBAR (Desktop/Tablet) */}
      <header className="hidden sm:flex flex-col items-end xl:items-start w-[88px] xl:w-[275px] shrink-0 h-screen sticky top-0 pb-4 pt-2 px-2 xl:px-4">
        <div className="flex flex-col h-full w-full">
          <Link href="/" className="w-12 h-12 flex items-center justify-center rounded-full hover:bg-white/10 transition-colors xl:ml-2 mb-2">
            {/* Minimalist World/X icon mock */}
            <div className="font-display font-black text-3xl tracking-tighter text-white">X</div>
          </Link>
          
          <nav className="flex flex-col gap-1 w-full">
            {navItems.map((item) => {
              const isActive = location === item.href;
              const Icon = item.icon;
              return (
                <Link key={item.label} href={item.href} className={`
                  flex items-center gap-4 p-3 rounded-full w-fit xl:w-full transition-colors
                  hover:bg-white/10
                  ${item.desktopOnly ? 'hidden md:flex' : 'flex'}
                `}>
                  <Icon className={`w-[26px] h-[26px] shrink-0 ${isActive ? 'stroke-[2.5px]' : 'stroke-2'}`} />
                  <span className={`hidden xl:block text-xl ${isActive ? 'font-bold' : 'font-medium'}`}>
                    {item.label}
                  </span>
                </Link>
              );
            })}
            
            {user && (
              <Link href={`/profile/${user.world_id}`} className={`
                flex items-center gap-4 p-3 rounded-full w-fit xl:w-full transition-colors hover:bg-white/10
              `}>
                <User className={`w-[26px] h-[26px] shrink-0 ${location.includes('/profile') ? 'stroke-[2.5px]' : 'stroke-2'}`} />
                <span className={`hidden xl:block text-xl ${location.includes('/profile') ? 'font-bold' : 'font-medium'}`}>
                  Profile
                </span>
              </Link>
            )}
          </nav>

          <Button size="lg" className="mt-4 hidden xl:block w-full text-lg shadow-primary/20">
            Post
          </Button>
          <Button size="icon" className="mt-4 xl:hidden w-12 h-12 bg-primary text-white rounded-full">
            +
          </Button>

          {/* User Mini Profile at bottom */}
          {user && (
            <div className="mt-auto flex items-center xl:justify-between p-3 rounded-full hover:bg-white/10 transition-colors cursor-pointer w-fit xl:w-full">
              <div className="flex items-center gap-3 overflow-hidden">
                <div className="w-10 h-10 rounded-full bg-muted overflow-hidden shrink-0">
                  {user.avatar_url ? (
                     <img src={user.avatar_url} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-lg font-bold bg-secondary">
                      {user.display_name[0]}
                    </div>
                  )}
                </div>
                <div className="hidden xl:flex flex-col min-w-0">
                  <span className="font-bold text-sm truncate">{user.display_name}</span>
                  <span className="text-muted-foreground text-sm truncate">@{user.username}</span>
                </div>
              </div>
              <MoreHorizontal className="hidden xl:block text-muted-foreground" />
            </div>
          )}
        </div>
      </header>

      {/* MAIN CONTENT AREA */}
      <main className="w-full sm:w-[600px] shrink-0 border-x border-border min-h-screen pb-16 sm:pb-0 relative">
        {children}
      </main>

      {/* RIGHT SIDEBAR (Desktop only) */}
      <div className="hidden lg:block w-[350px] shrink-0 h-screen sticky top-0 pl-8 pr-4 py-4 overflow-y-auto">
        <div className="bg-secondary/50 rounded-2xl p-4 mb-4">
          <h2 className="font-black text-xl mb-2 font-display">Subscribe to Premium</h2>
          <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
            Subscribe to unlock new features and if eligible, receive a share of ads revenue.
          </p>
          <Button variant="premium" className="w-fit px-6">Subscribe</Button>
        </div>

        <div className="bg-secondary/50 rounded-2xl pt-4 pb-1 flex flex-col">
          <h2 className="font-black text-xl mb-4 px-4 font-display">What's happening</h2>
          
          {[1, 2, 3].map(i => (
            <div key={i} className="px-4 py-3 hover:bg-white/[0.03] transition-colors cursor-pointer flex justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Trending in Tech</p>
                <p className="font-bold mt-0.5">World App Updates</p>
                <p className="text-xs text-muted-foreground mt-0.5">{Math.floor(Math.random() * 50) + 10}K posts</p>
              </div>
              <MoreHorizontal className="text-muted-foreground w-5 h-5" />
            </div>
          ))}
        </div>
      </div>

      {/* BOTTOM NAV (Mobile Only) */}
      <nav className="sm:hidden fixed bottom-0 left-0 right-0 bg-black/90 backdrop-blur-md border-t border-border flex justify-around items-center p-3 pb-safe z-50">
        {[
          { icon: Home, href: "/" },
          { icon: Search, href: "/explore" },
          { icon: Bell, href: "/notifications" },
          { icon: Mail, href: "/messages" },
        ].map(item => {
          const isActive = location === item.href;
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href} className="p-2 relative">
              <Icon className={`w-7 h-7 ${isActive ? 'text-white' : 'text-muted-foreground'}`} />
              {isActive && <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-primary rounded-full" />}
            </Link>
          )
        })}
      </nav>
    </div>
  );
}
