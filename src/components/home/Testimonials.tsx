import { Star, Quote } from "lucide-react";

const testimonials = [
  {
    name: "Sarah Chen",
    role: "Entrepreneur",
    content: "These ebooks transformed my morning routine. I've implemented so many actionable strategies that have genuinely improved my productivity.",
    rating: 5,
  },
  {
    name: "Marcus Johnson",
    role: "Software Engineer",
    content: "Finally, personal development content that doesn't feel like fluff. The books here are practical, well-written, and worth every penny.",
    rating: 5,
  },
  {
    name: "Emily Rodriguez",
    role: "Marketing Director",
    content: "I've recommended Growth Obsessed to my entire team. The quality of content here is exceptional and has sparked great discussions.",
    rating: 5,
  },
];

export const Testimonials = () => {
  return (
    <section className="py-24 bg-background border-b border-border">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="mb-16 md:flex justify-between items-end">
          <div>
            <span className="block text-xs font-bold tracking-[0.2em] uppercase text-muted-foreground mb-4">
              Community Voices
            </span>
            <h2 className="font-display text-4xl md:text-5xl text-primary font-normal leading-tight">
              On The Impact <br />
              <span className="opacity-60 italic">of Reading</span>
            </h2>
          </div>
          <p className="hidden md:block text-muted-foreground max-w-sm text-right leading-relaxed font-light">
            Join thousands of readers who are transforming their lives one book at a time.
          </p>
        </div>

        {/* Testimonials Grid - Border Style */}
        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-border border-t border-b border-border">
          {testimonials.map((testimonial, index) => (
            <div
              key={index}
              className="py-12 md:px-8 first:pl-0 last:pr-0 group hover:bg-secondary/80 transition-colors duration-500"
            >
              <div className="mb-8">
                <div className="flex gap-1 mb-6">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="w-3 h-3 text-primary fill-primary" />
                  ))}
                </div>

                <blockquote className="font-display text-2xl leading-relaxed text-foreground mb-8">
                  "{testimonial.content}"
                </blockquote>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center font-display text-lg">
                  {testimonial.name[0]}
                </div>
                <div>
                  <div className="font-medium text-foreground uppercase tracking-wider text-xs">{testimonial.name}</div>
                  <div className="text-xs text-muted-foreground mt-1">{testimonial.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
