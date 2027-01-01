import Link from "next/link";

export default function Navbar() {
  return (
    <header className="border-b border-zinc-200">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6"
      >
        <Link className="text-lg font-semibold" href="/">
          QuickTicket
        </Link>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <Link className="text-sm font-medium hover:underline" href="/">
            Home
          </Link>
          <Link className="text-sm font-medium hover:underline" href="/login">
            Log in
          </Link>
          <Link
            className="text-sm font-medium hover:underline"
            href="/register"
          >
            Register
          </Link>
        </div>
      </nav>
    </header>
  );
}
