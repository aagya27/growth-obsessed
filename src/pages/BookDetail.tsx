import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, BookOpen, ShoppingCart, Check } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const BookDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  // Check for successful payment
  const [searchParams] = useState(new URLSearchParams(window.location.search));
  const success = searchParams.get('code') === 'PAYMENT_SUCCESS';

  useEffect(() => {
    if (success) {
      toast({
        title: "Payment Successful!",
        description: "Thank you for your purchase. Please check your email for the download link.",
      });
    }
  }, [success, toast]);

  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const { data: book, isLoading } = useQuery({
    queryKey: ["book", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("ebooks")
        .select("*")
        .eq("id", id)
        .maybeSingle();

      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!book) return;

    setIsProcessing(true);

    try {
      const { data, error } = await supabase.functions.invoke('create-phonepe-order', {
        body: {
          bookId: book.id,
          bookTitle: book.title,
          price: book.price,
          amount: book.price, // PhonePe function expects amount
          customerEmail: customerEmail,
          customerName: customerName,
          returnUrl: window.location.href, // Returns to this page
        },
      });

      if (error) throw error;
      if (data?.url) {
        window.location.href = data.url; // Redirect to PhonePe
      } else {
        throw new Error("No checkout URL returned");
      }
    } catch (error) {
      console.error("Checkout error:", error);
      toast({
        title: "Checkout Failed",
        description: "Could not initiate payment. Please try again.",
        variant: "destructive",
      });
      setIsProcessing(false);
    }
  };

  const formattedPrice = book
    ? new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(book.price)
    : "₹0.00";

  if (isLoading) {
    return (
      <Layout>
        <div className="min-h-screen bg-background py-20">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
              <Skeleton className="aspect-[3/4] rounded-sm" />
              <div className="space-y-8 pt-8">
                <Skeleton className="h-16 w-3/4" />
                <Skeleton className="h-6 w-1/2" />
                <Skeleton className="h-32 w-full" />
              </div>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (!book) {
    return (
      <Layout>
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="text-center space-y-4">
            <h1 className="font-display text-4xl font-light text-foreground">
              Book Not Found
            </h1>
            <Button variant="link" asChild className="text-muted-foreground hover:text-foreground">
              <Link to="/books">Return to Library</Link>
            </Button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="min-h-screen bg-background py-16 md:py-24">
        <div className="container mx-auto px-4 max-w-6xl">
          {/* Back Button */}
          <Link
            to="/books"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors mb-12"
          >
            <ArrowLeft className="w-3 h-3" />
            Back to Library
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-24">
            {/* Cover Image - Minimalist Presentation */}
            <div className="lg:col-span-5">
              <div className="relative aspect-[3/4] bg-secondary/20 shadow-lg">
                {book.cover_image_url ? (
                  <img
                    src={book.cover_image_url}
                    alt={book.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-secondary/10">
                    <BookOpen className="w-24 h-24 text-muted-foreground/20" />
                  </div>
                )}

                {book.is_featured && (
                  <div className="absolute top-0 right-0 bg-foreground text-background text-xs font-bold px-4 py-1 uppercase tracking-widest">
                    Featured Collection
                  </div>
                )}
              </div>
            </div>

            {/* Details - Typography Focused */}
            <div className="lg:col-span-7 flex flex-col justify-center">
              {book.category && (
                <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-4 block">
                  {book.category}
                </span>
              )}

              <h1 className="font-display text-5xl md:text-6xl font-medium text-foreground mb-4 leading-tight">
                {book.title}
              </h1>

              <p className="text-xl text-foreground/60 font-light mb-8 italic">
                by {book.author}
              </p>

              <div className="h-px w-24 bg-foreground/10 mb-8" />

              {book.description && (
                <div className="prose prose-lg prose-neutral mb-12 text-foreground/80 font-light leading-relaxed">
                  <p>{book.description}</p>
                </div>
              )}

              {/* Features - Clean List */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12 pt-8 border-t border-border/50">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-foreground">
                    <Check className="w-4 h-4" />
                    <span className="text-sm font-medium uppercase tracking-wide">Instant</span>
                  </div>
                  <p className="text-xs text-muted-foreground">Digital Download</p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-foreground">
                    <Check className="w-4 h-4" />
                    <span className="text-sm font-medium uppercase tracking-wide">Accessible</span>
                  </div>
                  <p className="text-xs text-muted-foreground">Any Device</p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-foreground">
                    <Check className="w-4 h-4" />
                    <span className="text-sm font-medium uppercase tracking-wide">Lifetime</span>
                  </div>
                  <p className="text-xs text-muted-foreground">Ownership</p>
                </div>
              </div>

              {/* Purchase Section - Sticky or Prominent */}
              <div className="bg-secondary/30 p-8 md:p-10 backdrop-blur-sm">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                  <div>
                    <span className="text-xs uppercase tracking-widest text-muted-foreground block mb-1">Total Investment</span>
                    <div className="font-display text-4xl font-medium text-foreground">
                      {formattedPrice}
                    </div>
                  </div>
                </div>

                <Dialog open={isCheckoutOpen} onOpenChange={setIsCheckoutOpen}>
                  <DialogTrigger asChild>
                    <Button size="lg" className="w-full h-14 text-lg rounded-none bg-foreground text-background hover:bg-foreground/90 transition-all uppercase tracking-widest font-medium">
                      <ShoppingCart className="w-5 h-5 mr-2" />
                      Acquire Now
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md rounded-none border-foreground/10 bg-background">
                    <DialogHeader>
                      <DialogTitle className="font-display text-3xl font-medium text-center pb-4">
                        Secure Acquisition
                      </DialogTitle>
                      <DialogDescription className="text-center text-muted-foreground/80">
                        Enter details to receive your digital asset immediately.
                      </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleCheckout} className="space-y-6 mt-4">
                      <div className="space-y-2">
                        <Label htmlFor="name" className="uppercase text-xs tracking-widest">Full Name</Label>
                        <Input
                          id="name"
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          placeholder="Name"
                          required
                          className="rounded-none h-12 bg-secondary/20 border-transparent focus:border-foreground/20"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email" className="uppercase text-xs tracking-widest">Email Address</Label>
                        <Input
                          id="email"
                          type="email"
                          value={customerEmail}
                          onChange={(e) => setCustomerEmail(e.target.value)}
                          placeholder="Email"
                          required
                          className="rounded-none h-12 bg-secondary/20 border-transparent focus:border-foreground/20"
                        />
                      </div>

                      <div className="py-4 border-t border-b border-border/50 flex justify-between items-center text-sm">
                        <span className="text-muted-foreground">{book.title}</span>
                        <span className="font-medium">{formattedPrice}</span>
                      </div>

                      <Button
                        type="submit"
                        size="lg"
                        className="w-full h-12 rounded-none uppercase tracking-widest"
                        disabled={isProcessing}
                      >
                        {isProcessing ? "Processing..." : `Proceed to Payment`}
                      </Button>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default BookDetail;
