"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Instagram } from "lucide-react";
import { fallbackPosts, type InstaPost } from "@/lib/instagram";
import { get } from "@/lib/api";

const PROFILE_URL = "https://www.instagram.com/mirais/";
const MAX_POSTS = 6; // Masaüstünde tek sırada gösterilemez azami gönderi sayısı

// Instagram akışı: canlı API, yoksa yedek gönderiler
export default function InstagramFeed() {
  const [posts, setPosts] = useState<InstaPost[]>(fallbackPosts);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    get<{ items?: InstaPost[] }>("/instagram")
      .then((response) => {
        if (!cancelled && response.data?.items?.length) {
          setPosts(response.data.items);
        }
      })
      .catch(() => {
        // Hata durumunda yedek gönderiler ekranda kalır
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section
      className="section instagram"
      id="instagram"
      aria-labelledby="instagram-title"
    >
      <div className="container">
        <div className="section-heading">
          <div className="section-heading-left">
            <p className="eyebrow">SOSYAL MEDYA</p>
            <h2 id="instagram-title">Instagram’da Mirais</h2>
            <p className="section-desc">
              Üretimden, projelerden ve fabrika yaşamından güncel kareler
              için bizi takip edin.
            </p>
          </div>
          <a
            className="text-link"
            href={PROFILE_URL}
            target="_blank"
            rel="noopener"
          >
            @mira <ArrowRight size={16} />
          </a>
        </div>

        <div className="insta-grid" aria-live="polite">
          {loading
            ? Array.from({ length: MAX_POSTS }).map((_, i) => (
                <div
                  key={`skeleton-${i}`}
                  className="insta-card insta-skeleton"
                  aria-hidden="true"
                />
              ))
            : posts.slice(0, MAX_POSTS).map((post, i) => (
              <a
                key={`${post.id}-${i}`}
                className="insta-card reveal"
                data-reveal="deal"
                style={{ ["--reveal-delay" as string]: `${(i % 6) * 140}ms` }}
                href={post.permalink}
                target="_blank"
                rel="noopener"
                aria-label={`Instagram gönderisi: ${post.caption.slice(0, 80)}`}
              >
                <div className="insta-image">
                  <img
                    src={post.image}
                    alt={post.caption.slice(0, 120) || "Mira Instagram gönderisi"}
                    loading="lazy"
                    decoding="async"
                    width={600}
                    height={600}
                  />
                  <span className="insta-badge" aria-hidden="true">
                    <Instagram size={18} />
                  </span>
                </div>
              </a>
            ))}
        </div>
      </div>
    </section>
  );
}