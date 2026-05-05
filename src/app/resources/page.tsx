import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Footer } from "@/components/Footer";
import { ResourcesList } from "@/components/ResourcesList";
import { loadResources, uniqueCategories } from "@/lib/resources";

export const dynamic = "force-dynamic";

export default async function ResourcesPage() {
  const resources = await loadResources();
  const categories = uniqueCategories(resources);
  return (
    <>
      <Header />
      <main>
        <Hero
          eyebrow="Students & Universities"
          title="The"
          highlight="quantum map"
          trailing="of India."
          description="Labs, student clubs, learning resources, and open projects you can plug into. Pinned to the institutions where the work is happening."
          count={resources.length}
          countLabel={resources.length === 1 ? "resource" : "resources"}
        />
        <ResourcesList resources={resources} categories={categories} />
      </main>
      <Footer />
    </>
  );
}
