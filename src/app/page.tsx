import Link from "next/link";

export default function Home() {
  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">QuickTicket</h1>
        <p className="text-zinc-600 dark:text-zinc-300">
          Get support and keep track of your requests in one place.
        </p>
      </div>
      <nav aria-label="Get started" className="flex flex-col gap-3 sm:flex-row">
        <Link
          className="rounded-md bg-zinc-900 px-4 py-2 text-center font-medium text-white hover:bg-zinc-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          href="/login"
        >
          Log in
        </Link>
        <Link
          className="rounded-md border border-zinc-300 px-4 py-2 text-center font-medium hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-zinc-600 dark:hover:bg-zinc-800"
          href="/register"
        >
          Create account
        </Link>
        <Link
          className="rounded-md border border-zinc-300 px-4 py-2 text-center font-medium hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-zinc-600 dark:hover:bg-zinc-800"
          href="/tickets"
        >
          My Tickets
        </Link>
      </nav>
    </section>
  );
}
