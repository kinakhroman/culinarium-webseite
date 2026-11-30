import Image from "next/image";
import { ArrowRight } from "lucide-react";
import type { InstagramPost } from "@/lib/instagram";
import { SOCIAL_LINKS } from "@/lib/constants";

interface Props {
  posts: InstagramPost[];
  handle?: string;
}

/** Fotowand aus den letzten Instagram-Beiträgen: Bilder von Kante zu Kante, ohne Text darauf. */
export function InstagramFeed({ posts, handle = "culinariumambiesenhorst" }: Props) {
  if (posts.length === 0) return null;
  // Nur volle Reihen zeigen (4 oder 8), damit keine Reihe halb leer bleibt.
  const shown = posts.slice(0, posts.length >= 8 ? 8 : 4);

  return (
    <section className="py-20 md:py-28 bg-warm-50">
      <div className="c-wrap">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10 md:mb-14">
          <h2 className="font-heading text-[28px] md:text-[40px] leading-tight text-neutral-900">
            Frisch aus der Küche auf Instagram
          </h2>
          <a
            href={SOCIAL_LINKS.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-base text-neutral-900 py-2 shrink-0"
          >
            <span className="c-link">@{handle} folgen</span>
            <ArrowRight className="c-arrow h-4 w-4" aria-hidden />
          </a>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-0.5">
          {shown.map((post) => (
            <a
              key={post.id}
              href={post.permalink}
              target="_blank"
              rel="noopener noreferrer"
              className="c-photo aspect-square block"
            >
              <Image
                src={post.thumbnailUrl || post.mediaUrl}
                alt={post.caption?.slice(0, 80) ?? "Beitrag auf Instagram"}
                fill
                sizes="(max-width: 768px) 50vw, 25vw"
                className="object-cover"
                unoptimized
              />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
