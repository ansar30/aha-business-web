import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSiteContent } from "@/lib/sanity/content";
import { InfoPage } from "@/components/layout/info-page";
import { pageMetadata } from "@/lib/seo";

export const dynamicParams = false;
export async function generateStaticParams() {
  return (await getSiteContent()).posts.map((p) => ({ slug: p.slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = (await getSiteContent()).posts.find((p) => p.slug === slug);
  return post
    ? pageMetadata(`/blog/${slug}/`, post.title, post.description)
    : {};
}
export default async function PostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = (await getSiteContent()).posts.find((p) => p.slug === slug);
  if (!post) notFound();
  return (
    <InfoPage title={post.title} description={post.description}>
      <article className="reading-width content-copy">
        {post.body.split(/\n\s*\n/).map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </article>
    </InfoPage>
  );
}
