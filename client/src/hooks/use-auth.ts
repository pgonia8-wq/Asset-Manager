import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type User } from "@shared/schema"; // Fallback imports if routes.ts isn't fully resolved
import { MiniKit } from "@worldcoin/minikit-react";
import { useToast } from "@/hooks/use-toast";

// Assuming standard endpoint from routes.ts
const ME_ENDPOINT = '/api/users/me';
const VERIFY_ENDPOINT = '/api/users/verify';
const PREMIUM_ENDPOINT = '/api/users/premium';

export function useAuth() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: user, isLoading, error } = useQuery<User | null>({
    queryKey: [ME_ENDPOINT],
    queryFn: async () => {
      const res = await fetch(ME_ENDPOINT);
      if (res.status === 401) return null;
      if (!res.ok) throw new Error("Failed to fetch user");
      return res.json();
    },
    retry: false,
  });

  const verifyMutation = useMutation({
    mutationFn: async (payload: any) => {
      // payload comes from MiniKit.commands.verify response
      const res = await fetch(VERIFY_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          payload,
          world_id: payload.user_id || "mock-world-id" // fallback for testing
        }),
      });
      if (!res.ok) throw new Error("Verification failed on server");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ME_ENDPOINT] });
      toast({ title: "Verified successfully", description: "Welcome to the app!" });
    },
    onError: () => {
      toast({ title: "Verification failed", variant: "destructive" });
    }
  });

  const premiumMutation = useMutation({
    mutationFn: async (transaction_id: string) => {
      const res = await fetch(PREMIUM_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transaction_id }),
      });
      if (!res.ok) throw new Error("Premium upgrade failed");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ME_ENDPOINT] });
      toast({ title: "Upgraded to Premium!", description: "You now have a verified badge." });
    },
    onError: () => {
      toast({ title: "Transaction failed", variant: "destructive" });
    }
  });

  const loginWithWorld = async () => {
    try {
      if (!MiniKit.isInstalled()) {
        toast({ 
          title: "MiniKit not found", 
          description: "This app is designed to run inside World App. Simulating login for web...", 
        });
        // Mock verification for local web testing when not in World App
        verifyMutation.mutate({ user_id: `mock-${Date.now()}` });
        return;
      }

      // Real MiniKit flow
      const res = await MiniKit.commands.verify({
        action: "verify-login",
        signal: "login",
      });
      
      if (res.status === 'success') {
        verifyMutation.mutate(res);
      } else {
        toast({ title: "Verification canceled", variant: "destructive" });
      }
    } catch (e) {
      console.error(e);
      toast({ title: "Error during verification", variant: "destructive" });
    }
  };

  const subscribePremium = async () => {
    try {
      if (!MiniKit.isInstalled()) {
        toast({ title: "Mocking Payment", description: "Upgrading to premium (Dev Mode)" });
        premiumMutation.mutate(`tx-mock-${Date.now()}`);
        return;
      }

      const res = await MiniKit.commands.pay({
        reference: "premium-sub",
        to: "0x...", // Replace with actual recipient address
        tokens: [{ symbol: "WLD", token_amount: "1.0" }],
        description: "1 Month Premium Subscription"
      });

      if (res.status === 'success') {
         // Assuming res contains a transaction_id
         premiumMutation.mutate(res.transaction_id || "tx-unknown");
      }
    } catch (e) {
      console.error(e);
      toast({ title: "Payment failed", variant: "destructive" });
    }
  };

  return {
    user,
    isLoading,
    loginWithWorld,
    subscribePremium,
    isVerifying: verifyMutation.isPending,
    isUpgrading: premiumMutation.isPending,
  };
}
