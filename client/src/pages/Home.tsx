import { Layout } from "@/components/Layout";
import { ComposePost } from "@/components/ComposePost";
import { PostCard } from "@/components/PostCard";
import { usePosts } from "@/hooks/use-posts";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import Login from "./Login";

export default function Home() {
  const { posts, isLoading } = usePosts();
  const { user } = useAuth();

  if (!user) return <Login />;

  return (
    <Layout>
      {/* Sticky Top Bar */}
      <div className="sticky top-0 z-40 bg-black/80 backdrop-blur-md border-b border-border flex flex-col">
        <div className="h-14 flex items-center justify-between px-4 sm:hidden">
           <div className="font-display font-black text-2xl">H</div>
        </div>
        <div className="flex h-[53px]">
          <button className="flex-1 hover:bg-white/5 transition-colors font-bold relative flex items-center justify-center">
            <span className="relative h-full flex items-center">
              For you
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-primary rounded-t-full"></div>
            </span>
          </button>
          <button className="flex-1 hover:bg-white/5 transition-colors font-medium text-muted-foreground flex items-center justify-center">
            Following
          </button>
        </div>
      </div>

      <ComposePost />

      <div className="flex flex-col pb-20 sm:pb-0">
        {isLoading ? (
          <div className="flex justify-center p-8 text-primary">
            <Loader2 className="w-8 h-8 animate-spin" />
          </div>
        ) : posts?.length ? (
          posts.map(post => <PostCard key={post.id} post={post} />)
        ) : (
          <div className="p-8 text-center text-muted-foreground">
            <h3 className="font-bold text-xl text-white mb-2">Welcome to Tweeter</h3>
            <p>Your feed is empty. Be the first to post!</p>
          </div>
        )}
      </div>
    </Layout>
  );
}
