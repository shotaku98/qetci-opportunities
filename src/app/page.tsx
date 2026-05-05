import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Footer } from "@/components/Footer";
import { JobsList } from "@/components/JobsList";
import { loadJobs, uniqueTracks } from "@/lib/jobs";

export const dynamic = "force-dynamic";

export default async function Home() {
  const jobs = await loadJobs();
  const tracks = uniqueTracks(jobs);
  return (
    <>
      <Header />
      <main>
        <Hero
          eyebrow="QETCI Jobs"
          title="Quantum careers,"
          highlight="curated"
          trailing="in one place."
          description="Research positions, industry roles, fellowships, and internships from across the global quantum ecosystem — handpicked by QETCI and linked back to the original posting. Less hunting. More applying."
          count={jobs.length}
          countLabel={jobs.length === 1 ? "open posting" : "open postings"}
        />
        <JobsList jobs={jobs} tracks={tracks} />
      </main>
      <Footer />
    </>
  );
}
