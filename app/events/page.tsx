import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { withUtmSource } from "app/utils/utm";

export const metadata: Metadata = {
  title: "Events",
  description: "Events I've spoken at and participated in.",
};

interface Event {
  id: string;
  banner: string; // URL or path to event banner image
  title: string; // Event name
  talkTitle: string; // My talk title
  talkDescription: string; // Talk description
  place: string;
  date: string;
  link: string;
  slides?: string; // Path to the hosted deck, if any
}

const events: Event[] = [
  {
    id: "event-devfest-nepal-2026",
    banner: "/devfest-nepal-2026-speaker.jpg",
    title: "DevFest Nepal 2026",
    talkTitle:
      "Fix the Harness, Not the Model: Self-Improving Agents with Harness²",
    talkDescription:
      "Why the harness around a model (its prompts, tools, memory and skills) matters as much as the model, and how Harness² from Google Cloud AI Research improves it on its own with propose, probe and compose. With a demo and a take-home kit that runs the same loop on open models.",
    place: "Kathmandu, Nepal",
    date: "19th December, 2026",
    link: "https://gdg.community.dev/events/details/google-gdg-kathmandu-presents-devfest-nepal-2026/",
    slides: "/slides/harness2",
  },
  {
    id: "event-agentic-cloudverse-2026",
    banner: "/agentic-cloudverse-2026.jpg",
    title: "Agentic CloudVerse: AAIF Kolkata x Cloud Native Kolkata",
    talkTitle: "MCP Events: Teaching Your AI Agents to Listen",
    talkDescription:
      "How MCP Events lets a server tell your agent when something happens, instead of the agent having to keep asking: why the old notifications fall short, how poll, push and webhook delivery work, and where it stands today.",
    place: "Kolkata, India",
    date: "13th December, 2026",
    link: "https://luma.com/hwu3bejf",
    slides: "/slides/mcp-events",
  },
  {
    id: "event-gdg-kolkata-2026",
    banner: "/gdg-kolkata.png",
    title: "GDG Kolkata presents Build with AI: Be Future Ready",
    talkTitle:
      "Building Realtime Voice Agents with LiveKit and Gemini 3.1 Flash Live Preview",
    talkDescription:
      "A walkthrough of building low-latency voice agents with LiveKit and Gemini 3.1 Flash Live Preview, streaming audio directly to the model instead of relying on the slower STT → LLM → TTS pipeline.",
    place: "Kolkata, India",
    date: "25th April, 2026",
    link: "https://gdg.community.dev/events/details/google-gdg-kolkata-presents-build-with-ai-kolkata-be-future-ready/",
  },
  {
    id: "event-1",
    banner: "/mongo-db-memori.jpg",
    title: "Vectors, Vibes & Victory: The MongoDB AI Revolution",
    talkTitle: "Understanding Agentic Memory with MongoDb Atlas and Memori",
    talkDescription:
      "In this talk, I talked about agentic memory, how it works, and how to use it in your agentic workflows using memori and mongodb atlas.",
    place: "Kolkata, India",
    date: "14th December, 2025",
    link: "https://www.meetup.com/kolkata-mongodb-user-group/events/312124427/",
  },
  {
    id: "event-2",
    banner: "/git-together-hyd.jpg",
    title: "Git Together Hyderabad: Git & GitHub Mastery Workshop",
    talkTitle:
      "Choosing the Right LLM for Your AI Agents (That Don't Break in Prod)",
    talkDescription:
      "In this talk, I talked about choosing the right LLM for your AI applications and how to choose the best model for your use case.",
    place: "Hyderabad, India",
    date: "8th August, 2025",
    link: "https://www.meetup.com/gittogether-hyderabad/events/308802946",
  },
  {
    id: "event-3",
    banner: "/react-kol.jpg",
    title: "React Kolkata Meetup",
    talkTitle: "Cracking the Code to Make AI Easy for Everyone",
    talkDescription:
      "In this talk, I talked about how to make AI easy for everyone using React and Next.js.",
    place: "Kolkata, India",
    date: "30th August, 2025",
    link: "https://luma.com/ze3qavyg",
  },
  //   {
  //     id: "event-4",
  //     banner: "/event-banner-4.jpg",
  //     title: "Event Title 4",
  //     talkTitle: "My Talk Title 4",
  //     talkDescription: "Description of your talk at this event.",
  //     place: "Location, City",
  //     date: "16th December, 2025",
  //     link: "https://example.com/event-3",
  //   },
];

export default function EventsPage() {
  return (
    <section>
      <h1 className="font-medium text-2xl mb-8 tracking-tighter">Events</h1>
      <div className="prose prose-neutral dark:prose-invert">
        <p>
          Here are some of the events I've spoken at. Check them out to learn
          more!
        </p>

        <hr className="my-6 border-neutral-100 dark:border-neutral-800" />

        <div className="space-y-8">
          {events.map((event, index) => (
            <div key={event.id}>
              <h2 className="font-medium text-xl tracking-tighter mb-4">
                {event.title}
              </h2>
              <div className="w-full aspect-video rounded-lg overflow-hidden bg-neutral-100 dark:bg-neutral-900 mb-4">
                <Image
                  src={event.banner}
                  alt={event.title}
                  width={800}
                  height={450}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex justify-between items-center text-neutral-600 dark:text-neutral-400 text-sm mb-4">
                <p>{event.place}</p>
                <p>{event.date}</p>
              </div>
              <h3 className="font-medium text-lg tracking-tighter mb-2">
                {event.talkTitle}
              </h3>
              <p className="mb-4">{event.talkDescription}</p>
              <Link
                href={withUtmSource(event.link)}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm underline text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100"
              >
                Check it out →
              </Link>
              {event.slides && (
                <a
                  href={event.slides}
                  className="ml-4 text-sm underline text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100"
                >
                  Slides →
                </a>
              )}
              {index < events.length - 1 && (
                <hr className="my-6 border-neutral-100 dark:border-neutral-800" />
              )}
            </div>
          ))}
        </div>

        <hr className="my-8 border-neutral-100 dark:border-neutral-800" />

        <p className="mb-4">
          I regularly speak at developer meetups, conferences, and workshops on
          topics around AI agents, modern web development, and developer
          workflows. My talks focus on practical, hands-on approaches that
          developers can apply immediately.
        </p>
        <p className="mb-4">
          If you're organizing events around AI, developer tools, or modern web
          technologies,{" "}
          <Link href="/contact-me" className="underline">
            hit me up
          </Link>
          . I'm happy to speak and share insights with your community.
        </p>
      </div>
    </section>
  );
}
