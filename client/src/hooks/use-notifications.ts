import { useQuery } from "@tanstack/react-query";
import type { Notification } from "@shared/schema";

const NOTIFICATIONS_ENDPOINT = '/api/notifications';

export function useNotifications() {
  const { data: notifications, isLoading } = useQuery<Notification[]>({
    queryKey: [NOTIFICATIONS_ENDPOINT],
    queryFn: async () => {
      const res = await fetch(NOTIFICATIONS_ENDPOINT);
      if (!res.ok) throw new Error("Failed to fetch notifications");
      return res.json();
    },
  });

  return {
    notifications,
    isLoading,
  };
}
