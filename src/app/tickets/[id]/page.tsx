import Link from "next/link";
import { Suspense } from "react";

type TicketDetailsPageProps = {
  params: Promise<{ id: string }>;
};

export default function TicketDetailsPage({ params }: TicketDetailsPageProps) {
  return (
    <Suspense fallback={<p>Loading ticket details...</p>}>
      <TicketDetails params={params} />
    </Suspense>
  );
}

async function TicketDetails({ params }: TicketDetailsPageProps) {
  const { id } = await params;

  return (
    <section className="flex flex-col items-start gap-2">
      <h1 className="text-3xl font-semibold tracking-tight">Ticket details</h1>
      <p>This page is a placeholder.</p>
      <p>
        Ticket ID: <span className="font-mono">{id}</span>
      </p>
      <Link className="font-medium hover:underline" href="/tickets">
        Back to My Tickets
      </Link>
    </section>
  );
}
