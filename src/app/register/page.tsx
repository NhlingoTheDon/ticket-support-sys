import Link from "next/link";
import RegisterForm from "./register-form";

export default function RegisterPage() {
  return (
    <section className="flex flex-col gap-6">
      <h1 className="text-3xl font-semibold tracking-tight">Create account</h1>
      <RegisterForm />
      <p>
        <Link href="/login" className="underline">
          Already have an account? Log in
        </Link>
      </p>
    </section>
  );
}
