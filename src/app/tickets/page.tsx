import { logoutAction } from "@/app/logout/actions";

export default function TicketsPage() {
  return (
    <section className="flex flex-col gap-2">
      <h1 className="text-3xl font-semibold tracking-tight">My Tickets</h1>
      <p>This page is a placeholder.</p>
      <form action={logoutAction}>
        <button
          type="submit"
          className="w-fit rounded-md bg-black px-4 py-2 font-medium text-white"
        >
          Log out
        </button>
      </form>
    </section>
  );
}
