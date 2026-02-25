import { Layout } from "@/components/Layout";
import { useAuth } from "@/hooks/use-auth";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { CalendarDays, ArrowLeft, BadgeCheck } from "lucide-react";
import { Link } from "wouter";
import { format } from "date-fns";

export default function Profile() {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <Layout>
      <div className="sticky top-0 z-40 bg-black/60 backdrop-blur-md h-[53px] flex items-center px-4 gap-6">
        <Link href="/">
          <div className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-white/10 cursor-pointer transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </div>
        </Link>
        <div className="flex flex-col">
          <h1 className="font-bold text-xl leading-tight flex items-center gap-1">
            {user.display_name} {user.is_premium && <BadgeCheck className="w-4 h-4 text-primary" />}
          </h1>
          <span className="text-xs text-muted-foreground">14 Posts</span>
        </div>
      </div>

      <div className="flex flex-col border-b border-border">
        {/* Banner */}
        <div className="h-[150px] sm:h-[200px] bg-secondary w-full relative">
          {user.banner_url && (
             <img src={user.banner_url} alt="Banner" className="w-full h-full object-cover" />
          )}
        </div>

        {/* Profile Info */}
        <div className="px-4 pb-4 relative">
          <div className="flex justify-between items-start">
            <div className="w-[84px] h-[84px] sm:w-[134px] sm:h-[134px] rounded-full border-4 border-black -mt-10 sm:-mt-16 bg-muted relative z-10">
              <img 
                src={user.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username}`} 
                alt="Avatar" 
                className="w-full h-full rounded-full object-cover"
              />
            </div>
            <div className="pt-3">
              <Button variant="outline" className="rounded-full font-bold">Edit profile</Button>
            </div>
          </div>

          <div className="mt-3">
            <h1 className="font-display font-black text-2xl flex items-center gap-1">
              {user.display_name} {user.is_premium && <BadgeCheck className="w-5 h-5 text-primary" />}
            </h1>
            <p className="text-muted-foreground text-sm">@{user.username}</p>
          </div>

          <div className="mt-3 text-[15px]">
            {user.bio || "No bio yet. This is a default bio for the Tweeter clone on World App."}
          </div>

          <div className="flex items-center gap-2 mt-3 text-muted-foreground text-[15px]">
            <CalendarDays className="w-4 h-4" />
            <span>Joined {user.created_at ? format(new Date(user.created_at), 'MMMM yyyy') : 'Recently'}</span>
          </div>

          <div className="flex gap-4 mt-3 text-[15px]">
            <div className="flex gap-1 hover:underline cursor-pointer">
              <span className="font-bold text-white">{user.following_count || 0}</span>
              <span className="text-muted-foreground">Following</span>
            </div>
            <div className="flex gap-1 hover:underline cursor-pointer">
              <span className="font-bold text-white">{user.followers_count || 0}</span>
              <span className="text-muted-foreground">Followers</span>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex h-[53px] border-t border-border">
          {['Posts', 'Replies', 'Highlights', 'Articles', 'Media', 'Likes'].map((tab, i) => (
            <button key={tab} className={`flex-1 hover:bg-white/5 transition-colors font-medium flex items-center justify-center relative ${i === 0 ? 'text-white font-bold' : 'text-muted-foreground'}`}>
              <span className="h-full flex items-center relative">
                {tab}
                {i === 0 && <div className="absolute bottom-0 left-0 right-0 h-1 bg-primary rounded-t-full"></div>}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Empty State for Profile Feed */}
      <div className="p-8 text-center mt-8">
        <h2 className="font-display font-black text-3xl mb-2">No posts yet</h2>
        <p className="text-muted-foreground">When {user.display_name} posts, it'll show up here.</p>
      </div>

    </Layout>
  );
}
