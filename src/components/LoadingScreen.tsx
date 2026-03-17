import { Bus } from "lucide-react";

const LoadingScreen = () => {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center mmt-gradient">
      <div className="relative">
        <div className="w-20 h-20 rounded-full border-4 border-primary-foreground/20 border-t-primary-foreground animate-spin" />
        <div className="absolute inset-0 flex items-center justify-center">
          <Bus className="h-8 w-8 text-primary-foreground" />
        </div>
      </div>
      <h1 className="mt-8 text-3xl font-extrabold text-primary-foreground tracking-tight">
        BusGo
      </h1>
      <p className="mt-2 text-sm text-primary-foreground/60 font-medium tracking-wide">
        Finding the best rides for you...
      </p>
    </div>
  );
};

export default LoadingScreen;