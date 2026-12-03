import { Star } from "lucide-react";

export function TestimonialCard({
  quote,
  author,
  role,
  rating,
}: {
  quote: string;
  author: string;
  role: string | null;
  rating: number;
}) {
  return (
    <figure className="card-luxe lift flex h-full flex-col rounded-[var(--radius-lg)] p-7">
      <div className="flex gap-0.5 text-accent" role="img" aria-label={`Rating ${rating} dari 5`}>
        {Array.from({ length: 5 }).map((_, i) => (
          <Star key={i} className="h-4 w-4" fill={i < rating ? "currentColor" : "none"} strokeWidth={1.5} aria-hidden />
        ))}
      </div>
      <blockquote className="mt-4 flex-1 font-display text-lg leading-relaxed text-fg">“{quote}”</blockquote>
      <figcaption className="mt-5 flex items-center gap-3 border-t border-border pt-4 text-sm">
        <span className="grid h-9 w-9 place-items-center rounded-full bg-accent/10 font-display text-sm font-semibold text-accent-text">
          {author.slice(0, 1)}
        </span>
        <span>
          <span className="block font-medium text-fg">{author}</span>
          {role ? <span className="block text-xs text-muted">{role}</span> : null}
        </span>
      </figcaption>
    </figure>
  );
}
