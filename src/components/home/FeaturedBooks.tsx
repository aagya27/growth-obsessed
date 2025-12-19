import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { BookCard } from "@/components/books/BookCard";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { Marquee } from "@/components/ui/marquee";

export const FeaturedBooks = () => {
  const { data: books, isLoading } = useQuery({
    queryKey: ["featured-books"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("ebooks")
        .select("*")
        .eq("is_featured", true)
        .limit(4); // Increased to 4 for balanced grid

      if (error) throw error;
      return data;
    },
  });

  return (
    <>
      <Marquee items={["New Arrivals", "Best Sellers", "Editorial Picks", "Trending Now", "Limited Edition"]} />

      <section className="py-24 bg-background border-b border-border relative overflow-hidden">
        {/* Background texture overlay */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'url("/scandi-texture.png")', backgroundSize: 'cover' }} />

        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
            <div>
              <span className="text-xs font-bold tracking-[0.2em] uppercase text-muted-foreground block mb-4">
                Selected Works
              </span>
              <h2 className="font-display text-4xl md:text-5xl text-primary font-normal">
                Curated Collection
              </h2>
            </div>

            <Button variant="link" className="text-primary h-auto p-0 text-sm uppercase tracking-widest hover:text-primary/70 hover:no-underline group" asChild>
              <Link to="/books" className="flex items-center gap-2">
                View Archive
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="space-y-4">
                  <Skeleton className="aspect-[2/3] w-full" />
                  <Skeleton className="h-4 w-3/4" />
                </div>
              ))}
            </div>
          ) : books && books.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-16">
              {books.map((book, index) => (
                <div
                  key={book.id}
                  className={`animate-fade-up ${index % 2 === 1 ? 'md:mt-12' : ''}`} // Staggered masonry effect
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <BookCard book={book} />
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-24 border border-dashed border-border">
              <p className="text-muted-foreground font-light">
                Collection is currently being curated.
              </p>
            </div>
          )}
        </div>
      </section>
    </>
  );
};
