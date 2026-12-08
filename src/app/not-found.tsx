import Link from "next/link";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="main" className="grid-bg flex min-h-[60vh] items-center bg-surface-3">
        <div className="container-x flex flex-col items-start gap-6 py-24">
          <span className="eyebrow">Error 404</span>
          <h1 className="h1">We couldn’t find that page.</h1>
          <p className="lead max-w-[520px]">The page may have moved. Try the homepage, or book an appointment directly.</p>
          <div className="flex flex-wrap gap-3.5"><Link href="/" className="btn-ghost">Go to homepage</Link><Link href="/book" className="btn-primary">Book an Appointment</Link></div>
        </div>
      </main>
      <Footer />
    </>
  );
}
