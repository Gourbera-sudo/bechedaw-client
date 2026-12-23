import ClientPage from "./client";

// Dashboard pages are client-rendered behind the auth-gated dashboard shell,
// so they intentionally opt out of instant-navigation validation.
export const instant = false;

export default function Page() {
  return <ClientPage />;
}
