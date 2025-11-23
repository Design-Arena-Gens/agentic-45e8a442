"use client";

import { useMemo, useState } from "react";

export default function Home() {
  const [text, setText] = useState("");
  const [translation, setTranslation] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const samples = useMemo(
    () => [
      "Bonjour, comment allez-vous aujourd'hui ?",
      "Je cherche un bon restaurant traditionnel à Marrakech.",
      "Merci pour votre aide précieuse et votre patience.",
    ],
    [],
  );

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = text.trim();

    if (!trimmed) {
      setError("Veuillez saisir du texte en français avant de traduire.");
      setTranslation("");
      return;
    }

    setLoading(true);
    setError(null);
    setTranslation("");

    try {
      const response = await fetch("/api/translate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ text: trimmed }),
      });

      const payload = (await response.json()) as {
        translation?: string;
        error?: string;
      };

      if (!response.ok) {
        throw new Error(payload?.error ?? "Échec de la traduction.");
      }

      setTranslation(payload.translation ?? "");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Une erreur inattendue est survenue.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSampleClick = (sample: string) => {
    setText(sample);
    setTranslation("");
    setError(null);
  };

  const showPlaceholder = !translation && !error && !loading;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-slate-100">
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-16 px-6 py-16 lg:py-24">
        <header className="space-y-3 text-center lg:text-left">
          <span className="inline-flex items-center gap-2 rounded-full bg-slate-800/70 px-4 py-1 text-sm font-medium text-slate-200 shadow-sm ring-1 ring-white/10">
            Traduction • Français vers Arabe
          </span>
          <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Traduisez vos phrases en arabe instantanément.
          </h1>
          <p className="text-base text-slate-300 sm:text-lg">
            Saisissez un texte en français et obtenez sa traduction littérale en
            arabe standard moderne.
          </p>
        </header>

        <main className="grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:gap-12">
          <section className="flex flex-col gap-6 rounded-3xl bg-slate-900/60 p-8 shadow-xl ring-1 ring-white/10">
            <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="source-text"
                  className="text-sm font-medium uppercase tracking-[0.2em] text-slate-400"
                >
                  Texte en français
                </label>
                <span className="text-xs text-slate-500">
                  {text.trim().length}/500 caractères
                </span>
              </div>
              <textarea
                id="source-text"
                value={text}
                maxLength={500}
                onChange={(event) => setText(event.target.value)}
                placeholder="Exemple : Bonjour et bienvenue à Casablanca !"
                className="min-h-[180px] resize-none rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-base text-slate-100 outline-none transition focus:border-white/30 focus:ring-2 focus:ring-sky-500/60"
              />
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-sky-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-sky-900/60 transition hover:bg-sky-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 disabled:cursor-not-allowed disabled:bg-slate-700"
                >
                  {loading ? "Traduction en cours..." : "Traduire en arabe"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setText("");
                    setTranslation("");
                    setError(null);
                  }}
                  className="text-sm font-medium text-slate-400 transition hover:text-slate-200"
                >
                  Effacer
                </button>
              </div>
            </form>

            <div className="space-y-3">
              <h2 className="text-sm font-medium uppercase tracking-[0.2em] text-slate-400">
                Suggestions rapides
              </h2>
              <div className="flex flex-wrap gap-3">
                {samples.map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => handleSampleClick(sample)}
                    className="rounded-full border border-white/10 bg-slate-950/60 px-4 py-2 text-sm text-slate-200 transition hover:border-sky-500/60 hover:text-white"
                  >
                    {sample}
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section className="flex flex-col gap-6 rounded-3xl border border-white/10 bg-white/5 p-8 shadow-xl backdrop-blur">
            <div className="space-y-1">
              <h2 className="text-sm font-medium uppercase tracking-[0.2em] text-slate-200">
                Résultat en arabe
              </h2>
              <p className="text-xs text-slate-400">
                Affichage en lecture de droite à gauche (arabe standard).
              </p>
            </div>

            <div className="relative min-h-[200px] rounded-2xl border border-white/10 bg-black/40 p-6 shadow-inner">
              {loading && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/40 text-sm text-slate-200">
                  Traduction en cours...
                </div>
              )}
              {error && (
                <p className="text-sm text-rose-300">{error}</p>
              )}
              {translation && !error && (
                <p className="text-2xl leading-loose text-white" dir="rtl">
                  {translation}
                </p>
              )}
              {showPlaceholder && (
                <p className="text-sm text-slate-500">
                  La traduction apparaîtra ici. Lancez-vous !
                </p>
              )}
            </div>

            <p className="text-xs text-slate-400">
              Les traductions sont fournies par un service externe et peuvent
              contenir des approximations. Vérifiez toujours le sens selon votre
              contexte.
            </p>
          </section>
        </main>
      </div>
    </div>
  );
}
