"use client";

import { useActionState, useState } from "react";
import { loginAction, type LoginActionState } from "./actions";

const initialState: LoginActionState = {
  fieldErrors: {},
  formError: null,
  email: "",
};

export default function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, initialState);
  const [email, setEmail] = useState(state.email);

  return (
    <form
      action={action}
      aria-label="Log in"
      className="flex max-w-md flex-col gap-5"
    >
      <div className="flex flex-col gap-2">
        <label htmlFor="login-email" className="font-medium">
          Email
        </label>
        <input
          id="login-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-invalid={Boolean(state.fieldErrors.email?.length)}
          aria-describedby={
            state.fieldErrors.email?.length ? "login-email-error" : undefined
          }
          className="rounded-md border border-gray-300 px-3 py-2"
        />
        {state.fieldErrors.email?.map((error) => (
          <p
            key={error}
            id="login-email-error"
            role="alert"
            aria-live="polite"
            className="text-sm text-red-700"
          >
            {error}
          </p>
        ))}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="login-password" className="font-medium">
          Password
        </label>
        <input
          id="login-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          aria-invalid={Boolean(state.fieldErrors.password?.length)}
          aria-describedby={
            state.fieldErrors.password?.length
              ? "login-password-error"
              : undefined
          }
          className="rounded-md border border-gray-300 px-3 py-2"
        />
        {state.fieldErrors.password?.map((error) => (
          <p
            key={error}
            id="login-password-error"
            role="alert"
            aria-live="polite"
            className="text-sm text-red-700"
          >
            {error}
          </p>
        ))}
      </div>

      {state.formError && (
        <p role="alert" aria-live="assertive" className="text-sm text-red-700">
          {state.formError}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-black px-4 py-2 font-medium text-white disabled:opacity-60"
      >
        Log in
      </button>
    </form>
  );
}
