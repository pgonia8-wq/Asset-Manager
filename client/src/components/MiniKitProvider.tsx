import { useEffect, ReactNode } from "react";
import { MiniKit } from "@worldcoin/minikit-react";

export function MiniKitProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    // Initialize MiniKit with the project ID you got from Developer Portal
    // If not running in World App, this gracefully fails or falls back
    try {
      MiniKit.install("app_mock_1234567890"); // Replace with actual App ID if available
      console.log("MiniKit installed successfully");
    } catch (e) {
      console.log("MiniKit not available (likely not running in World App)");
    }
  }, []);

  return <>{children}</>;
}
