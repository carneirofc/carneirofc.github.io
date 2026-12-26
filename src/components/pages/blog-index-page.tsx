import { PostList } from "@/components/post-list";
import { TagLinks } from "@/components/tag-links";
import { getDictionary, type Locale } from "@/lib/i18n";
import { getAllPosts, getAllTags } from "@/lib/posts";

const TAG_NAV_MIN_POSTS = 5;

export function BlogIndexPage({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const posts = getAllPosts(locale);
  return (
    <PostList
      locale={locale}
      title={t.blog.title}
      description={t.blog.description}
      posts={posts}
      nav={
        posts.length >= TAG_NAV_MIN_POSTS && <TagLinks locale={locale} tags={getAllTags(locale)} />
      }
    />
  );
}
