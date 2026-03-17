import { Bus } from "lucide-react";

const LoadingScreen = () => {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background">
      <div className="relative animate-bounce">
        <Bus className="h-16 w-16 text-primary" />
      </div>
      <h1 className="mt-6 text-2xl font-bold text-foreground tracking-tight">
        Bus<span className="text-primary">Go</span>
      </h1>
      <div className="mt-6 flex gap-1.5">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="h-2.5 w-2.5 rounded-full bg-primary animate-pulse"
            style={{ animationDelay: `${i * 0.2}s` }}
          />
        ))}
      </div>
    </div>
  );
};

export default LoadingScreen;
