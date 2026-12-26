import { z } from "zod";
import { getDictionary, localePath, locales, localeSchema, type Locale } from "@/lib/i18n";
import { formatDate, getAbout, getAllPosts, getAllTags } from "@/lib/posts";

export const OG_SIZE = { width: 1200, height: 630 } as const;

export const ogCardSchema = z.object({
  locale: localeSchema,
  path: z.string().startsWith("/").endsWith("/"),
  title: z.string().min(1),
  description: z.string().optional(),
  meta: z.array(z.string().min(1)).optional(),
});
export type OgCard = z.infer<typeof ogCardSchema>;

const FILE = "card.png";

export function ogImagePath(locale: Locale, path: string): string {
  return `/og/${locale}${path}${FILE}`;
}

export function ogSlug(card: OgCard): string[] {
  return [card.locale, ...card.path.split("/").filter(Boolean), FILE];
}

function cardsFor(locale: Locale): OgCard[] {
  const t = getDictionary(locale);
  const about = getAbout(locale);
  const posts = getAllPosts(locale);

  return [
    {
      locale,
      path: "/",
      title: about.name,
      description: about.headline,
    },
    {
      locale,
      path: "/about/",
      title: t.about.title,
      description: t.about.description,
    },
    {
      locale,
      path: "/blog/",
      title: t.blog.title,
      description: t.blog.description,
    },
    {
      locale,
      path: "/projects/",
      title: t.projects.title,
      description: t.projects.description,
    },
    {
      locale,
      path: "/contact/",
      title: t.contact.title,
      description: t.contact.description,
    },
    ...posts.map((post) => ({
      locale,
      path: `/blog/${post.slug}/`,
      title: post.title,
      description: post.excerpt,
      meta: [formatDate(post.date, locale), ...post.tags.map((tag) => `#${tag}`)],
    })),
    ...getAllTags(locale).map(({ tag }) => ({
      locale,
      path: `/blog/tags/${tag}/`,
      title: `#${tag}`,
      description: t.blog.tagDescription(tag),
    })),
  ];
}

export function allOgCards(): OgCard[] {
  return z.array(ogCardSchema).parse(locales.flatMap(cardsFor));
}

export function findOgCard(slug: string[]): OgCard | undefined {
  const key = slug.join("/");
  return allOgCards().find((card) => ogSlug(card).join("/") === key);
}

export function ogCardUrl(card: OgCard): string {
  return `carneirofc.github.io${localePath(card.locale, card.path)}`;
}
