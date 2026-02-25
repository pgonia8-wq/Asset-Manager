import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { PostResponse, InsertPost } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

const POSTS_ENDPOINT = '/api/posts';

export function usePosts() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: posts, isLoading, error } = useQuery<PostResponse[]>({
    queryKey: [POSTS_ENDPOINT],
    queryFn: async () => {
      const res = await fetch(POSTS_ENDPOINT);
      if (!res.ok) throw new Error("Failed to fetch posts");
      return res.json();
    },
  });

  const createPostMutation = useMutation({
    mutationFn: async (data: Partial<InsertPost>) => {
      const res = await fetch(POSTS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create post");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [POSTS_ENDPOINT] });
      toast({ title: "Post sent" });
    },
    onError: () => {
      toast({ title: "Failed to post", variant: "destructive" });
    }
  });

  const likeMutation = useMutation({
    mutationFn: async (postId: string) => {
      const res = await fetch(`${POSTS_ENDPOINT}/${postId}/like`, { method: "POST" });
      if (!res.ok) throw new Error("Failed to like post");
      return res.json();
    },
    onMutate: async (postId) => {
      // Optimistic update
      await queryClient.cancelQueries({ queryKey: [POSTS_ENDPOINT] });
      const previousPosts = queryClient.getQueryData<PostResponse[]>([POSTS_ENDPOINT]);
      if (previousPosts) {
        queryClient.setQueryData<PostResponse[]>([POSTS_ENDPOINT], old => 
          old?.map(p => p.id === postId ? { ...p, likes_count: (p.likes_count || 0) + 1 } : p)
        );
      }
      return { previousPosts };
    },
    onError: (err, newTodo, context) => {
      queryClient.setQueryData([POSTS_ENDPOINT], context?.previousPosts);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: [POSTS_ENDPOINT] });
    }
  });

  const repostMutation = useMutation({
    mutationFn: async (postId: string) => {
      const res = await fetch(`${POSTS_ENDPOINT}/${postId}/repost`, { method: "POST" });
      if (!res.ok) throw new Error("Failed to repost");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [POSTS_ENDPOINT] });
      toast({ title: "Reposted" });
    }
  });

  return {
    posts,
    isLoading,
    createPost: createPostMutation.mutate,
    isCreating: createPostMutation.isPending,
    likePost: likeMutation.mutate,
    repostPost: repostMutation.mutate,
  };
}
