import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export const Footer = () => {
  return (
    <footer className="bg-linen border-t border-border mt-auto">
      <div className="container mx-auto px-4 py-24 text-center">
        <div className="max-w-2xl mx-auto">
          <span className="text-xs font-bold tracking-[0.3em] uppercase text-muted-foreground mb-6 block">
            Join the inner circle
          </span>

          <h2 className="font-display text-5xl md:text-6xl text-primary font-normal mb-8">
            Stay Obsessed.
          </h2>

          <p className="text-muted-foreground/80 text-lg font-light leading-relaxed mb-12">
            Receive curated insights, new collection alerts, and exclusive editorial content directly to your inbox.
          </p>

          <form className="flex flex-col sm:flex-row gap-0 max-w-md mx-auto border-b border-primary/20 pb-2 focus-within:border-primary transition-colors">
            <input
              type="email"
              placeholder="Enter your email address"
              className="bg-transparent border-none focus:ring-0 px-0 placeholder:text-muted-foreground/50 w-full font-body text-primary focus-visible:ring-0"
            />
            <Button variant="ghost" className="hover:bg-transparent hover:text-primary/70 uppercase tracking-widest text-xs h-auto px-0 font-bold text-primary">
              Subscribe
            </Button>
          </form>

          <div className="mt-16 pt-16 flex flex-col md:flex-row justify-between items-center gap-6 border-t border-primary/5">
            <div className="flex flex-col items-center md:items-start gap-4">
              <Link to="/" className="font-display text-2xl text-primary font-normal">Growth Obsessed</Link>
              <p className="text-xs text-muted-foreground uppercase tracking-widest">© {new Date().getFullYear()} All Rights Reserved</p>
            </div>

            <div className="flex gap-8 text-xs font-bold uppercase tracking-widest text-primary/60">
              <Link to="/books" className="hover:text-primary transition-colors">Collection</Link>
              <Link to="/auth" className="hover:text-primary transition-colors">Account</Link>
              <Link to="#" className="hover:text-primary transition-colors">Instagram</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
