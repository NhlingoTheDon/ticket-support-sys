import { Suspense } from "react";
import type { ReactNode } from "react";
import TicketsAuthGate from "./tickets-auth-gate";

export const instant = false;

export default async function TicketsLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense fallback={null}>
      <TicketsAuthGate>{children}</TicketsAuthGate>
    </Suspense>
  );
}
