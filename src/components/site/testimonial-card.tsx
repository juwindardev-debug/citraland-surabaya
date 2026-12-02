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
    <figure className="rounded-[var(--radius-lg)] border border-border bg-surface p-6">
      <div className="flex gap-0.5 text-accent" role="img" aria-label={`Rating ${rating} dari 5`}>
        {Array.from({ length: 5 }).map((_, i) => (
          <Star key={i} className="h-4 w-4" fill={i < rating ? "currentColor" : "none"} strokeWidth={1.5} aria-hidden />
        ))}
      </div>
      <blockquote className="mt-3 text-sm leading-relaxed text-fg">“{quote}”</blockquote>
      <figcaption className="mt-4 text-sm">
        <span className="font-medium text-fg">{author}</span>
        {role ? <span className="text-muted"> · {role}</span> : null}
      </figcaption>
    </figure>
  );
}
