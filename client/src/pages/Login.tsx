import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";

export default function Login() {
  const { loginWithWorld, isVerifying } = useAuth();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-black p-4 text-center">
      <div className="font-display font-black text-[120px] leading-none tracking-tighter mb-8 bg-gradient-to-br from-white to-gray-500 bg-clip-text text-transparent">
        X
      </div>
      
      <h1 className="font-display text-4xl sm:text-6xl font-black mb-12 max-w-[600px] leading-tight text-balance">
        Happening now on World App
      </h1>
      
      <div className="w-full max-w-[340px] flex flex-col gap-4">
        <h2 className="text-xl font-bold text-left mb-2">Join today.</h2>
        
        <Button 
          onClick={loginWithWorld} 
          disabled={isVerifying}
          className="w-full h-12 text-lg bg-white text-black hover:bg-gray-200 rounded-full font-bold flex items-center justify-center gap-2"
        >
          {isVerifying ? (
            <Loader2 className="w-6 h-6 animate-spin" />
          ) : (
            <>
              {/* Mock World ID Icon */}
              <div className="w-6 h-6 bg-black rounded-full flex items-center justify-center">
                <div className="w-3 h-3 bg-white rounded-full"></div>
              </div>
              Verify with World ID
            </>
          )}
        </Button>
        
        <div className="flex items-center gap-2 my-2">
          <div className="h-[1px] bg-border flex-1"></div>
          <span className="text-muted-foreground text-sm">or</span>
          <div className="h-[1px] bg-border flex-1"></div>
        </div>
        
        <Button variant="outline" className="w-full h-12 rounded-full font-bold text-md">
          Create account
        </Button>
        
        <p className="text-xs text-muted-foreground mt-4 text-left">
          By signing up, you agree to the Terms of Service and Privacy Policy, including Cookie Use.
        </p>
      </div>
    </div>
  );
}
