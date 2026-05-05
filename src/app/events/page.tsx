import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Footer } from "@/components/Footer";
import { EventsList } from "@/components/EventsList";
import { loadEvents, uniqueEventTypes } from "@/lib/events";

export const dynamic = "force-dynamic";

export default async function EventsPage() {
  const events = await loadEvents();
  const types = uniqueEventTypes(events);
  return (
    <>
      <Header />
      <main>
        <Hero
          eyebrow="QETCI Events"
          title="Where the quantum"
          highlight="community"
          trailing="meets."
          description="Conferences, certifications, courses, and workshops — for students, researchers, and industry. One feed of what's coming up."
          count={events.length}
          countLabel={events.length === 1 ? "scheduled event" : "scheduled events"}
        />
        <EventsList events={events} types={types} />
      </main>
      <Footer />
    </>
  );
}
