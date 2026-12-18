import { PageIntro } from "@/components/layout/page-intro";

export function InfoPage({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <main id="main">
      <PageIntro title={title} description={description} />
      <div className="shell section">{children}</div>
    </main>
  );
}
