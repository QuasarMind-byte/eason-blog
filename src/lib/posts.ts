import { getCollection, type CollectionEntry } from "astro:content";
import { categoryNames } from "../data/post-options";
import type { Language } from "../i18n";

export type PostSummary = {
  id: string;
  title: string;
  description: string;
  date: string;
  category: string;
  tags: string[];
  featured: boolean;
  carousel: boolean;
  minutes: number;
  // The post's first image, shown on the list card. Empty when it has none.
  cover: string;
};
export const categories = categoryNames;

export async function getPosts(lang: Language) {
  return (
    await getCollection(
      "posts",
      ({ data }) => !data.draft && data.lang === lang,
    )
  ).sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}
export function summarize(post: CollectionEntry<"posts">): PostSummary {
  const id = getPostId(post);
  return {
    id,
    ...post.data,
    date: post.data.date.toISOString().slice(0, 10),
    minutes: readingMinutes(post.body ?? "", post.data.lang),
    cover: firstImage(post.body ?? "") ?? "",
  };
}
// First Markdown image in the body: ![alt](url).
function firstImage(body: string): string | undefined {
  return body.match(/!\[[^\]]*\]\(\s*(\S+?)\s*\)/)?.[1];
}
// Count Latin words plus CJK characters so reading time and structured-data
// word counts stay meaningful for Chinese, Japanese, and Korean posts.
const CJK = /[぀-ヿ㐀-䶿一-鿿가-힯]/g;
export function countWords(body: string): number {
  const cjk = body.match(CJK)?.length ?? 0;
  const latin = body
    .replace(CJK, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return cjk + latin;
}
function readingMinutes(body: string, lang: string): number {
  const rate = lang === "es" ? 180 : lang === "zh" ? 300 : 200;
  return Math.max(1, Math.ceil(countWords(body) / rate));
}
export function getPostId(post: CollectionEntry<"posts">): string {
  const prefix = `${post.data.lang.toLowerCase()}/`;
  return post.id.startsWith(prefix) ? post.id.slice(prefix.length) : post.id;
}
export function getTags(posts: PostSummary[]) {
  return [...new Set(posts.flatMap((post) => post.tags))];
}
