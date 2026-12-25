import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LuArrowLeft } from "react-icons/lu";
import { TagLinks } from "@/components/tag-links";
import { getDictionary, localePath, type Locale } from "@/lib/i18n";
import { getAllPosts, getPostBySlug, getTranslation } from "@/lib/posts";
import { MDXContent } from "@/components/mdx-content";
import { pageMetadata } from "@/lib/metadata";
import { NextPage } from "@/components/next-page";
import { Panel } from "@/components/panel";
import { PostMeta } from "@/components/post-list";
import { JsonLd } from "@/components/json-ld";
import { postJsonLd } from "@/lib/structured-data";
import { ogImagePath } from "@/lib/og";

export function postStaticParams(locale: Locale): { slug: string }[] {
  return getAllPosts(locale).map((post) => ({ slug: post.slug }));
}

export function postMetadata(locale: Locale, slug: string): Metadata {
  const post = getPostBySlug(locale, slug);
  if (!post) return {};
  const base = pageMetadata(locale, `/blog/${slug}/`, {
    title: post.title,
    description: post.excerpt,
  });
  // check-translations.mjs guarantees the other locale exists, but only point
  // hreflang at it when it really does.
  const alternates = getTranslation(post)
    ? base.alternates
    : { canonical: post.permalink, types: base.alternates?.types };
  return {
    ...base,
    alternates,
    openGraph: { ...base.openGraph, type: "article", publishedTime: post.date, tags: post.tags },
  };
}

export function BlogPostPage({ locale, slug }: { locale: Locale; slug: string }) {
  const t = getDictionary(locale);
  const post = getPostBySlug(locale, slug);
  if (!post) notFound();

  return (
    <>
      <article className="post page">
        <JsonLd data={postJsonLd(post, ogImagePath(locale, `/blog/${slug}/`))} />
        <Panel className="post-head">
          <header className="panel-text">
            <h1>{post.title}</h1>
            <PostMeta post={post} />
            <TagLinks locale={locale} tags={post.tags.map((tag) => ({ tag }))} />
          </header>
        </Panel>

        <div className="prose post-body">
          <MDXContent code={post.content} />
        </div>

        <footer className="post-foot">
          <Link href={localePath(locale, "/blog/")} className="link">
            <LuArrowLeft aria-hidden className="leads-back" />
            {t.blog.backToAll}
          </Link>
        </footer>
      </article>
      <NextPage locale={locale} to="contact" />
    </>
  );
}
