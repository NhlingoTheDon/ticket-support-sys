import Link from "next/link";
import LoginForm from "./login-form";

export default function LoginPage() {
  return (
    <section className="flex flex-col gap-6">
      <h1 className="text-3xl font-semibold tracking-tight">Log in</h1>
      <LoginForm />
      <p>
        <Link href="/register" className="underline">
          Need an account? Register
        </Link>
      </p>
    </section>
  );
}
