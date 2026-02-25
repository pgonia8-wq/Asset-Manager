import { useState, useRef, useEffect } from "react";
import { Image, Smile, MapPin } from "lucide-react";
import { Avatar } from "./ui/avatar";
import { Button } from "./ui/button";
import { usePosts } from "@/hooks/use-posts";
import { useAuth } from "@/hooks/use-auth";

export function ComposePost() {
  const [content, setContent] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { createPost, isCreating } = usePosts();
  const { user } = useAuth();

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [content]);

  const handleSubmit = () => {
    if (!content.trim() || !user) return;
    createPost({ 
      content, 
      user_id: user.world_id 
    });
    setContent("");
    if (textareaRef.current) textareaRef.current.style.height = "52px";
  };

  if (!user) return null;

  return (
    <div className="border-b border-border p-4 flex gap-3">
      <Avatar src={user.avatar_url || undefined} fallback={user.display_name[0]} className="w-10 h-10" />
      <div className="flex-1 min-w-0">
        <textarea
          ref={textareaRef}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="What is happening?!"
          className="w-full bg-transparent text-xl text-foreground placeholder:text-muted-foreground resize-none focus:outline-none min-h-[52px] py-2"
          maxLength={280}
        />
        
        <div className="flex items-center justify-between pt-3 border-t border-border/50 mt-2">
          <div className="flex text-primary">
            <Button variant="ghost-icon" size="icon" className="w-8 h-8 text-primary">
              <Image className="w-5 h-5" />
            </Button>
            <Button variant="ghost-icon" size="icon" className="w-8 h-8 text-primary hidden sm:flex">
              <Smile className="w-5 h-5" />
            </Button>
            <Button variant="ghost-icon" size="icon" className="w-8 h-8 text-primary hidden sm:flex">
              <MapPin className="w-5 h-5" />
            </Button>
          </div>
          
          <div className="flex items-center gap-4">
            {content.length > 0 && (
              <span className={`text-sm ${content.length > 260 ? 'text-destructive' : 'text-muted-foreground'}`}>
                {content.length}/280
              </span>
            )}
            <Button 
              onClick={handleSubmit} 
              disabled={!content.trim() || isCreating}
              className="px-5 font-bold"
            >
              Post
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
