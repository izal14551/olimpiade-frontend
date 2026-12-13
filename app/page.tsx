import Link from 'next/link';
import { HOME_MESSAGES } from '@/lib/i18n/home';

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Link href="/" className="text-base font-bold tracking-tight text-blue-700 sm:text-lg">
            {HOME_MESSAGES.nav.brand}
          </Link>

          <nav aria-label="Navigasi utama" className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/login"
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 focus:ring-2 focus:ring-blue-600"
            >
              {HOME_MESSAGES.nav.login}
            </Link>
            <Link
              href="/register"
              className="rounded-lg bg-blue-700 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-blue-800 focus:ring-2 focus:ring-blue-600 focus:ring-offset-2"
            >
              {HOME_MESSAGES.nav.register}
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-10">
          <span className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
            {HOME_MESSAGES.hero.badge}
          </span>

          <h1 className="mt-4 max-w-3xl text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            {HOME_MESSAGES.hero.title}
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            {HOME_MESSAGES.hero.subtitle}
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/register"
              className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-800 focus:ring-2 focus:ring-blue-600 focus:ring-offset-2"
            >
              {HOME_MESSAGES.hero.primaryCta}
            </Link>
            <Link
              href="/login"
              className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 focus:ring-2 focus:ring-blue-600"
            >
              {HOME_MESSAGES.hero.secondaryCta}
            </Link>
          </div>
        </section>

        <section className="mt-10" aria-labelledby="alur-peserta-heading">
          <h2 id="alur-peserta-heading" className="text-lg font-bold text-slate-900 sm:text-xl">
            {HOME_MESSAGES.steps.title}
          </h2>

          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {HOME_MESSAGES.steps.items.map((item) => (
              <article
                key={item.step}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-blue-700 text-xs font-bold text-white">
                  {item.step}
                </span>
                <h3 className="mt-3 text-sm font-semibold text-slate-900">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{item.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section
          className="mt-10 rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center"
          aria-labelledby="katalog-event-heading"
        >
          <h2 id="katalog-event-heading" className="text-base font-semibold text-slate-900">
            {HOME_MESSAGES.catalogPlaceholder.title}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {HOME_MESSAGES.catalogPlaceholder.description}
          </p>
        </section>
      </main>
    </div>
  );
}
