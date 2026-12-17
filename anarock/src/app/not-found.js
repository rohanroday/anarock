import Link from "next/link";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <section className="flex min-h-[70vh] flex-col items-center justify-center bg-white px-4 py-20 text-center text-black">
      <p className="text-sm font-bold uppercase tracking-[0.16em] text-[#A054A0]">404</p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Page not found</h1>
      <p className="mt-4 max-w-md text-base leading-7 text-slate-700">
        The page you are looking for may have moved or no longer exists.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link href="/" className="rounded-xl bg-[#8f3d8a] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#7a3376]">
          Go to home
        </Link>
        <Link href="/properties" className="rounded-xl border border-[#A054A0]/40 px-6 py-3 text-sm font-semibold text-[#8f3d8a] transition hover:bg-[#f8eaf7]">
          Browse properties
        </Link>
      </div>
    </section>
  );
}
