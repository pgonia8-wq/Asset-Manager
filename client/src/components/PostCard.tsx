import { formatDistanceToNow } from "date-fns";
import { MessageCircle, Repeat2, Heart, Share, Coins, BadgeCheck } from "lucide-react";
import { Avatar } from "./ui/avatar";
import type { PostResponse } from "@shared/schema";
import { usePosts } from "@/hooks/use-posts";
import { MiniKit } from "@worldcoin/minikit-react";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

export function PostCard({ post }: { post: PostResponse }) {
  const { likePost, repostPost } = usePosts();
  const { toast } = useToast();

  const handleTip = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!MiniKit.isInstalled()) {
      toast({ title: "Tipped 1 WLD", description: "Mock payment in dev mode." });
      return;
    }
    
    try {
      await MiniKit.commands.pay({
        reference: `tip-${post.id}`,
        to: "0x...", // Author's wallet address should be fetched
        tokens: [{ symbol: "WLD", token_amount: "1.0" }],
        description: `Tip to @${post.user.username}`
      });
    } catch (err) {
      toast({ title: "Failed to tip", variant: "destructive" });
    }
  };

  return (
    <article className="border-b border-border p-4 hover:bg-white/[0.02] transition-colors cursor-pointer block">
      <div className="flex gap-3">
        <Link href={`/profile/${post.user.world_id}`} className="shrink-0">
          <Avatar 
            src={post.user.avatar_url || undefined} 
            fallback={post.user.display_name[0].toUpperCase()} 
          />
        </Link>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <Link href={`/profile/${post.user.world_id}`} className="flex items-center gap-1 group truncate">
              <span className="font-bold text-foreground group-hover:underline truncate">
                {post.user.display_name}
              </span>
              {post.user.is_premium && (
                <BadgeCheck className="w-4 h-4 text-primary shrink-0" />
              )}
              <span className="text-muted-foreground text-sm truncate">
                @{post.user.username}
              </span>
              <span className="text-muted-foreground text-sm shrink-0">·</span>
              <span className="text-muted-foreground text-sm shrink-0 hover:underline">
                {formatDistanceToNow(new Date(post.created_at || Date.now()), { addSuffix: true }).replace('about ', '')}
              </span>
            </Link>
          </div>
          
          <div className="mt-1 text-[15px] leading-normal whitespace-pre-wrap break-words">
            {post.content}
          </div>
          
          {post.image_url && (
            <div className="mt-3 rounded-2xl overflow-hidden border border-border">
              {/* Note: In real app, this might be a dynamic URL, here we render it if exists */}
              <img src={post.image_url} alt="Post attachment" className="w-full object-cover max-h-96" />
            </div>
          )}
          
          {/* Action Bar */}
          <div className="flex justify-between mt-3 max-w-md text-muted-foreground">
            <button className="flex items-center gap-1.5 group hover-action-reply rounded-full px-2 py-1 -ml-2 transition-all">
              <div className="p-1.5 rounded-full group-hover:bg-blue-500/10">
                <MessageCircle className="w-[18px] h-[18px]" />
              </div>
              <span className="text-sm">{post.replies_count || 0}</span>
            </button>
            
            <button 
              onClick={(e) => { e.preventDefault(); repostPost(post.id); }}
              className="flex items-center gap-1.5 group hover-action-repost rounded-full px-2 py-1 transition-all"
            >
              <div className="p-1.5 rounded-full group-hover:bg-green-500/10">
                <Repeat2 className="w-[18px] h-[18px]" />
              </div>
              <span className="text-sm">{post.reposts_count || 0}</span>
            </button>
            
            <button 
              onClick={(e) => { e.preventDefault(); likePost(post.id); }}
              className="flex items-center gap-1.5 group hover-action-like rounded-full px-2 py-1 transition-all"
            >
              <div className="p-1.5 rounded-full group-hover:bg-pink-500/10">
                <Heart className="w-[18px] h-[18px]" />
              </div>
              <span className="text-sm">{post.likes_count || 0}</span>
            </button>

            <button 
              onClick={handleTip}
              className="flex items-center gap-1.5 group hover-action-tip rounded-full px-2 py-1 transition-all"
            >
              <div className="p-1.5 rounded-full group-hover:bg-yellow-500/10">
                <Coins className="w-[18px] h-[18px]" />
              </div>
              <span className="text-sm hidden sm:inline">Tip</span>
            </button>

            <button className="flex items-center gap-1.5 group hover:text-primary rounded-full px-2 py-1 transition-all">
              <div className="p-1.5 rounded-full group-hover:bg-blue-500/10">
                <Share className="w-[18px] h-[18px]" />
              </div>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
