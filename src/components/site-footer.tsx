import { Suspense } from "react";
import { io } from "next/cache";
import { Footer } from "@/components/footer";

async function FooterWithYear() {
  await io();
  // eslint-disable-next-line react-hooks/purity -- resolved per request after io()
  const year = new Date().getFullYear();
  return <Footer year={year} />;
}

export function SiteFooter() {
  return (
    <Suspense fallback={<Footer year={2026} />}>
      <FooterWithYear />
    </Suspense>
  );
}
