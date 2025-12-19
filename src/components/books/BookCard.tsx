import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart, BookOpen } from "lucide-react";

interface Book {
  id: string;
  title: string;
  author: string;
  description: string | null;
  price: number;
  cover_image_url: string | null;
  category: string | null;
  is_featured: boolean | null;
}

interface BookCardProps {
  book: Book;
}

export const BookCard = ({ book }: BookCardProps) => {
  const formattedPrice = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(book.price);

  return (
    <Link to={`/book/${book.id}`} className="group block h-full">
      <div className="bg-transparent rounded-none overflow-hidden transition-all duration-500 h-full flex flex-col">
        {/* Cover Image - Minimalist Shadow */}
        <div className="relative aspect-[3/4] bg-secondary/30 overflow-hidden mb-6 shadow-soft group-hover:shadow-hover transition-all duration-500 ease-out">
          {book.cover_image_url ? (
            <img
              src={book.cover_image_url}
              alt={book.title}
              className="w-full h-full object-cover grayscale-[20%] group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700 ease-out"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-secondary/20">
              <BookOpen className="w-12 h-12 text-muted-foreground/30" />
            </div>
          )}

          {/* Featured Badge - Minimalist */}
          {book.is_featured && (
            <div className="absolute top-0 right-0 bg-foreground text-background text-[10px] font-bold px-3 py-1 uppercase tracking-widest">
              Featured
            </div>
          )}
        </div>

        {/* Content - Clean Typography */}
        <div className="flex-1 flex flex-col">
          <div className="flex justify-between items-start gap-4 mb-2">
            <h3 className="font-display text-2xl font-medium text-foreground leading-tight group-hover:underline decoration-1 underline-offset-4 decoration-foreground/30 transition-all">
              {book.title}
            </h3>
            <span className="font-body text-lg text-foreground font-light shrink-0">
              {formattedPrice}
            </span>
          </div>

          <p className="font-body text-sm text-muted-foreground uppercase tracking-wider mb-3">
            {book.author}
          </p>

          {book.description && (
            <p className="text-muted-foreground/80 text-sm font-light leading-relaxed line-clamp-3 mb-6 flex-1">
              {book.description}
            </p>
          )}

          <div className="mt-auto pt-4 border-t border-border/40 flex items-center justify-between text-xs uppercase tracking-widest text-muted-foreground group-hover:text-foreground transition-colors">
            <span>View Details</span>
            <span className="group-hover:translate-x-1 transition-transform duration-300">→</span>
          </div>
        </div>
      </div>
    </Link>
  );
};
