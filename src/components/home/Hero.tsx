import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles } from "lucide-react";

export const Hero = () => {
  return (
    <section className="relative min-h-[90vh] bg-background flex flex-col md:flex-row overflow-hidden border-b border-border">
      {/* Left Content */}
      <div className="w-full md:w-1/2 p-8 md:p-16 lg:p-24 flex flex-col justify-center relative z-20">
        <div className="animate-fade-up">
          <span className="inline-block text-xs font-bold tracking-[0.3em] uppercase text-muted-foreground mb-6 pl-1">
            Est. 2024 — Growth Obsessed
          </span>

          <h1 className="font-display text-6xl md:text-7xl lg:text-8xl leading-[0.9] text-primary mb-8">
            The Art <br />
            <span className="italic pl-4">of Growing</span>
          </h1>

          <p className="font-body text-lg text-muted-foreground/90 max-w-md mb-12 font-display leading-relaxed pl-1">
            Curated wisdom for the modern intellect. Discover a collection of essential readings designed to elevate your mind.
          </p>

          <div className="flex flex-col sm:flex-row gap-5 pl-1">
            <Button variant="default" size="lg" className="rounded-none bg-primary text-background h-14 px-8 text-xs uppercase tracking-widest hover:bg-primary/90" asChild>
              <Link to="/books">
                Explore Library
              </Link>
            </Button>
            <Button variant="outline" size="lg" className="rounded-none border-primary/20 text-primary h-14 px-8 text-xs uppercase tracking-widest hover:bg-primary hover:text-background transition-colors" asChild>
              <Link to="/auth">
                Membership
              </Link>
            </Button>
          </div>
        </div>
      </div>

      {/* Right Image Composition */}
      <div className="w-full md:w-1/2 relative bg-secondary/10 h-[50vh] md:h-auto border-l border-border">
        {/* Main large image */}
        <div className="absolute inset-8 md:inset-12">
          <img
            src="/scandi-hero.png"
            alt="Lifestyle workspace"
            className="w-full h-full object-cover grayscale-[10%] contrast-[0.95] sepia-[10%]"
          />
        </div>

        {/* Floating Detail Card */}
        <div className="absolute bottom-12 left-0 -translate-x-12 p-6 bg-background border border-border shadow-xl w-64 hidden md:block animate-fade-in" style={{ animationDelay: '0.4s' }}>
          <p className="font-display italic text-2xl mb-2">Editor's Pick</p>
          <p className="text-xs text-muted-foreground tracking-widest uppercase">Volume 01: Mindset</p>
        </div>
      </div>
    </section>
  );
};
