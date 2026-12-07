import { useQuery } from "@tanstack/react-query";
import { sanityClient, isSanityConfigured } from "@/lib/sanity";
import { sanityDocToArticle } from "@/lib/sanity-adapter";
import { RELATED_ARTICLES_QUERY } from "@/lib/sanity-queries";
import { ARTICLES, type Article } from "@/data/articles";

const API_BASE = "/api";

function mergeSanityWithBundled(sanityDocs: Article[]): Article[] {
  const sanityIds = new Set(sanityDocs.map((d) => d.id));
  const sanitySlugs = new Set(sanityDocs.map((d) => d.slug));
  const bundledOnly = ARTICLES.filter(
    (a) => !sanityIds.has(a.id) && !sanitySlugs.has(a.slug)
  );
  return [...sanityDocs, ...bundledOnly].sort((a, b) => {
    const dateA = Date.parse(a.publishedAt);
    const dateB = Date.parse(b.publishedAt);
    return (Number.isFinite(dateB) ? dateB : 0) - (Number.isFinite(dateA) ? dateA : 0);
  });
}

export function useAllArticles() {
  return useQuery<Article[]>({
    queryKey: ["articles"],
    queryFn: async () => {
      try {
        const res = await fetch(`${API_BASE}/content/articles`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const docs = (await res.json()) as Parameters<typeof sanityDocToArticle>[0][];
        const result = docs.map(sanityDocToArticle);
        return mergeSanityWithBundled(result);
      } catch {
        return ARTICLES;
      }
    },
    staleTime: 1000 * 15,
  });
}

export function useArticle(slug: string) {
  return useQuery<Article | null>({
    queryKey: ["article", slug],
    queryFn: async () => {
      try {
        const res = await fetch(`${API_BASE}/content/articles/${encodeURIComponent(slug)}`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const doc = (await res.json()) as Parameters<typeof sanityDocToArticle>[0] | null;
        if (doc) return sanityDocToArticle(doc);
      } catch {
        // fall through to bundled
      }
      return ARTICLES.find((a) => a.slug === slug) ?? null;
    },
    staleTime: 1000 * 15,
  });
}

export function useRelatedArticles(slug: string, tags: string[]) {
  return useQuery<Article[]>({
    queryKey: ["related", slug, tags],
    queryFn: async () => {
      if (!isSanityConfigured || !sanityClient) {
        return ARTICLES.filter(
          (a) => a.slug !== slug && a.tags.some((t) => tags.includes(t))
        ).slice(0, 3);
      }
      try {
        const docs = await sanityClient.fetch(RELATED_ARTICLES_QUERY, {
          slug,
          tags,
        });
        const result = (docs as Parameters<typeof sanityDocToArticle>[0][]).map(
          sanityDocToArticle
        );
        if (result.length > 0) return result;
      } catch {
        // fall through to bundled
      }
      return ARTICLES.filter(
        (a) => a.slug !== slug && a.tags.some((t) => tags.includes(t))
      ).slice(0, 3);
    },
    enabled: tags.length > 0,
    staleTime: 1000 * 15,
  });
}
