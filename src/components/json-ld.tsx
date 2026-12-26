const withoutClosingTags = (json: string) => json.replace(/</g, "\\u003c");

export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: withoutClosingTags(JSON.stringify(data)) }}
    />
  );
}
