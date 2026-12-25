import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LuArrowLeft } from "react-icons/lu";
import { getDictionary, localePath, type Locale } from "@/lib/i18n";
import { getAllTags, getPostsByTag } from "@/lib/posts";
import { PostList } from "@/components/post-list";
import { pageMetadata } from "@/lib/metadata";

export function tagStaticParams(locale: Locale): { tag: string }[] {
  return getAllTags(locale).map(({ tag }) => ({ tag }));
}

export function tagMetadata(locale: Locale, tag: string): Metadata {
  const t = getDictionary(locale);
  return pageMetadata(locale, `/blog/tags/${tag}/`, {
    title: `#${tag}`,
    description: t.blog.tagDescription(tag),
  });
}

export function BlogTagPage({ locale, tag }: { locale: Locale; tag: string }) {
  const t = getDictionary(locale);
  const posts = getPostsByTag(locale, tag);
  if (posts.length === 0) notFound();

  return (
    <PostList
      locale={locale}
      title={`#${tag}`}
      description={t.blog.tagDescription(tag)}
      posts={posts}
      nav={
        <Link href={localePath(locale, "/blog/")} className="link">
          <LuArrowLeft aria-hidden className="leads-back" />
          {t.blog.backToAll}
        </Link>
      }
    />
  );
}
