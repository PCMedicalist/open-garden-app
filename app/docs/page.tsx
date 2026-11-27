import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Docs & quick start",
  description: "Quick start, architecture, privacy rules and contributing guidance for Green Thumb and Open Garden OS.",
};

export default function DocsPage() {
  return (
    <main>
      <p className="label">📚 Docs</p>
      <h1 className="mt-3 text-3xl font-bold md:text-4xl">Quick start</h1>
      <pre className="mt-6 overflow-x-auto rounded-lg border border-[#159447]/20/10 bg-[#f6fbf4] p-4 text-sm">
{`git clone https://github.com/PCMedicalist/open-garden-os.git
cd open-garden-os
python3 -m unittest discover -s tests -v
python3 -m garden_os.demo`}
      </pre>
      <p className="mt-3 text-sm text-[#4d6b52]">
        The demo prints a real baseline plan from a synthetic fixture. No hardware, no account, no network.
      </p>
      <p className="mt-4 rounded-lg bg-[#fff6e4] p-3 text-sm text-[#a35b12]">
        <strong>No API key is required.</strong> The web app fetches weather from Open-Meteo and resolves postal
        codes through zippopotam.us — both are public and keyless, and there is no data API key to configure.
        A <code>.env.example</code> file documents this explicitly. If an optional keyed integration is ever
        added, only a value safe to expose in the browser may use the <code>NEXT_PUBLIC_</code> prefix;
        server-side secrets never do.
      </p>

      <section className="mt-10 grid gap-4 md:grid-cols-2">
        <article className="card">
          <h2 className="text-xl font-semibold text-[#159447]">Architecture</h2>
          <p className="mt-2 text-sm text-[#17361f]/80">
            Typed snapshot → validation → baseline rule engine or optional local-LLM monitor → evidence-bound plan
            (<code>measured: false</code>). The LLM path fails loudly on hallucinated IDs, bad JSON or inadequate context.
          </p>
          <p className="mt-2 text-sm">
            <a href="https://github.com/PCMedicalist/open-garden-os/blob/main/docs/ARCHITECTURE.md" target="_blank" rel="noopener noreferrer">Architecture doc ↗</a>
          </p>
        </article>
        <article className="card">
          <h2 className="text-xl font-semibold text-[#159447]">Privacy</h2>
          <p className="mt-2 text-sm text-[#17361f]/80">
            No account, no telemetry, no cloud calls in the default path. Do not commit real coordinates or identifiable
            photos. The shipped fixture is synthetic and safe to share.
          </p>
          <p className="mt-2 text-sm">
            <a href="https://github.com/PCMedicalist/open-garden-os/blob/main/PRIVACY.md" target="_blank" rel="noopener noreferrer">Privacy rules ↗</a>
          </p>
        </article>
        <article className="card">
          <h2 className="text-xl font-semibold text-[#159447]">Weather source</h2>
          <p className="mt-2 text-sm text-[#17361f]/80">
            Open-Meteo is the keyless default; Weather Underground / Weather Channel require an account and key.
            The National Weather Service is a United States cross-check. No prices quoted — verify provider sites.
          </p>
          <p className="mt-2 text-sm">
            <a href="https://github.com/PCMedicalist/open-garden-os/blob/main/docs/WEATHER-SOURCES.md" target="_blank" rel="noopener noreferrer">Weather research ↗</a>
          </p>
        </article>
        <article className="card">
          <h2 className="text-xl font-semibold text-[#159447]">Contributing</h2>
          <p className="mt-2 text-sm text-[#17361f]/80">
            Add tests, keep paths local-first and stdlib where possible, no personal garden data, no advice claims.
          </p>
          <p className="mt-2 text-sm">
            <a href="https://github.com/PCMedicalist/open-garden-os/blob/main/CONTRIBUTING.md" target="_blank" rel="noopener noreferrer">Contributing ↗</a>
          </p>
        </article>
      </section>

      <section className="mt-12 card">
        <h2 className="text-xl font-semibold">Green Thumb · this web app</h2>
        <p className="mt-2 text-sm text-[#17361f]/80">
          Built with Next.js 14 + TypeScript. Vercel auto-deploys when the GitHub repo is updated. All tool logic
          runs client-side; the app stores nothing about your garden.
        </p>
        <p className="mt-2 text-sm">
          <a href="https://github.com/PCMedicalist/open-garden-app" target="_blank" rel="noopener noreferrer">Source on GitHub ↗</a>
        </p>
      </section>
    </main>
  );
}
