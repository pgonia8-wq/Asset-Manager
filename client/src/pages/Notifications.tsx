import { Layout } from "@/components/Layout";
import { useNotifications } from "@/hooks/use-notifications";
import { Heart, Repeat2, UserPlus, MessageCircle, Loader2 } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";

export default function Notifications() {
  const { notifications, isLoading } = useNotifications();

  const getIcon = (type: string) => {
    switch (type) {
      case 'like': return <Heart className="w-7 h-7 text-pink-500 fill-current" />;
      case 'repost': return <Repeat2 className="w-7 h-7 text-green-500" />;
      case 'follow': return <UserPlus className="w-7 h-7 text-primary fill-current" />;
      case 'reply': return <MessageCircle className="w-7 h-7 text-primary fill-current" />;
      default: return <Bell className="w-7 h-7 text-white" />;
    }
  };

  return (
    <Layout>
      <div className="sticky top-0 z-40 bg-black/80 backdrop-blur-md border-b border-border h-[53px] flex items-center px-4">
        <h1 className="font-bold text-xl">Notifications</h1>
      </div>

      <div className="flex flex-col">
        {isLoading ? (
          <div className="flex justify-center p-8 text-primary">
            <Loader2 className="w-8 h-8 animate-spin" />
          </div>
        ) : notifications?.length ? (
          notifications.map(notif => (
            <div key={notif.id} className="p-4 border-b border-border hover:bg-white/[0.02] cursor-pointer flex gap-3">
              <div className="w-10 flex justify-end shrink-0">
                {getIcon(notif.type)}
              </div>
              <div className="flex-1 flex flex-col gap-2">
                <Avatar fallback="U" className="w-8 h-8" /> {/* In real app, bind to notif.from_user */}
                <div>
                  <span className="font-bold">Someone</span>
                  <span className="text-muted-foreground ml-1">
                    {notif.type === 'like' && 'liked your post'}
                    {notif.type === 'repost' && 'reposted your post'}
                    {notif.type === 'follow' && 'followed you'}
                  </span>
                </div>
                {notif.post_id && (
                  <div className="text-muted-foreground text-sm line-clamp-2">
                    Mock text of the post that was interacted with...
                  </div>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="p-8 max-w-[400px] mx-auto text-left mt-8">
            <h2 className="font-display font-black text-3xl mb-2 text-white">Nothing to see here — yet</h2>
            <p className="text-muted-foreground">From likes to reposts and a whole lot more, this is where all the action happens.</p>
          </div>
        )}
      </div>
    </Layout>
  );
}
