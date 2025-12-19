import { cn } from "@/lib/utils";

interface MarqueeProps {
    items: string[];
    className?: string;
    speed?: "slow" | "normal" | "fast";
}

export const Marquee = ({ items, className, speed = "normal" }: MarqueeProps) => {
    return (
        <div className={cn("relative flex overflow-hidden border-y border-foreground/10 py-4 bg-secondary/20", className)}>
            <div className="flex animate-marquee whitespace-nowrap min-w-full shrink-0 items-center">
                {items.concat(items).concat(items).map((item, i) => (
                    <span key={i} className="text-sm md:text-base uppercase tracking-[0.2em] font-medium text-foreground/80 flex items-center mx-8">
                        {item}
                        <span className="w-1.5 h-1.5 rounded-full bg-primary/40 ml-16" />
                    </span>
                ))}
            </div>
            <div aria-hidden="true" className="flex animate-marquee whitespace-nowrap min-w-full shrink-0 items-center">
                {items.concat(items).concat(items).map((item, i) => (
                    <span key={i} className="text-sm md:text-base uppercase tracking-[0.2em] font-medium text-foreground/80 flex items-center mx-8">
                        {item}
                        <span className="w-1.5 h-1.5 rounded-full bg-primary/40 ml-16" />
                    </span>
                ))}
            </div>
        </div>
    );
};
