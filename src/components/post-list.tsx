import Link from "next/link";
import type { ReactNode } from "react";
import { ART } from "@/lib/art";
import { NextPage } from "@/components/next-page";
import { Panel } from "@/components/panel";
import { Plate } from "@/components/plate";
import { TagLinks } from "@/components/tag-links";
import { getDictionary, type Locale } from "@/lib/i18n";
import { formatDate, readingTimeMinutes, type Post } from "@/lib/posts";

/** Date and reading time, on one line. */
export function PostMeta({ post }: { post: Post }) {
  const t = getDictionary(post.locale);
  return (
    <p className="post-meta muted">
      <time dateTime={post.date}>{formatDate(post.date, post.locale)}</time>
      <span>{t.blog.minRead(readingTimeMinutes(post.metadata.readingTime))}</span>
    </p>
  );
}

/** The library spread: a tall plate beside a list of posts. */
export function PostList({
  title,
  description,
  posts,
  nav,
  locale,
}: {
  locale: Locale;
  title: string;
  description: string;
  posts: Post[];
  nav: ReactNode;
}) {
  return (
    <>
      <div className="library page">
        <Panel className="library-art" art={<Plate place={ART.pages.blog} eager />} />
        <div className="library-list">
          <header>
            <h1 className="title-lg">{title}</h1>
            <p>{description}</p>
            {nav}
          </header>
          {posts.map((post) => (
            <article key={post.slug} className="post-entry live">
              <h2>
                <Link href={post.permalink} className="post-link card-link">
                  {post.title}
                </Link>
              </h2>
              <PostMeta post={post} />
              {post.excerpt && <p>{post.excerpt}</p>}
              <TagLinks locale={post.locale} tags={post.tags.map((tag) => ({ tag }))} />
            </article>
          ))}
        </div>
      </div>
      <NextPage locale={locale} to="contact" />
    </>
  );
}
