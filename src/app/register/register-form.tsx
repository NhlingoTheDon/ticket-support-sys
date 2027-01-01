"use client";

import { useActionState, useState } from "react";
import { registerAction, type RegisterActionState } from "./actions";

const initialState: RegisterActionState = {
  fieldErrors: {},
  formError: null,
  values: { name: "", email: "" },
};

export default function RegisterForm() {
  const [state, action, pending] = useActionState(registerAction, initialState);
  const [name, setName] = useState(state.values.name);
  const [email, setEmail] = useState(state.values.email);

  return (
    <form
      action={action}
      aria-label="Create account"
      className="flex max-w-md flex-col gap-5"
    >
      <div className="flex flex-col gap-2">
        <label htmlFor="register-name" className="font-medium">
          Name
        </label>
        <input
          id="register-name"
          name="name"
          type="text"
          autoComplete="name"
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
          aria-invalid={Boolean(state.fieldErrors.name?.length)}
          aria-describedby={
            state.fieldErrors.name?.length ? "register-name-error" : undefined
          }
          className="rounded-md border border-gray-300 px-3 py-2"
        />
        {state.fieldErrors.name?.map((error) => (
          <p
            key={error}
            id="register-name-error"
            role="alert"
            aria-live="polite"
            className="text-sm text-red-700"
          >
            {error}
          </p>
        ))}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="register-email" className="font-medium">
          Email
        </label>
        <input
          id="register-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-invalid={Boolean(state.fieldErrors.email?.length)}
          aria-describedby={
            state.fieldErrors.email?.length
              ? "register-email-error"
              : undefined
          }
          className="rounded-md border border-gray-300 px-3 py-2"
        />
        {state.fieldErrors.email?.map((error) => (
          <p
            key={error}
            id="register-email-error"
            role="alert"
            aria-live="polite"
            className="text-sm text-red-700"
          >
            {error}
          </p>
        ))}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="register-password" className="font-medium">
          Password
        </label>
        <input
          id="register-password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          aria-invalid={Boolean(state.fieldErrors.password?.length)}
          aria-describedby={
            state.fieldErrors.password?.length
              ? "register-password-error"
              : undefined
          }
          className="rounded-md border border-gray-300 px-3 py-2"
        />
        {state.fieldErrors.password?.map((error) => (
          <p
            key={error}
            id="register-password-error"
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
        Create account
      </button>
    </form>
  );
}
