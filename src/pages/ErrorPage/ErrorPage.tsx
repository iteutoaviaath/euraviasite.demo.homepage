import { useRouter, type ErrorComponentProps } from "@tanstack/react-router";

import { errorText } from "@/data/siteData";

/** Σελίδα σφάλματος — δηλώνεται στο routes/__root.tsx ως errorComponent. */
export function ErrorPage({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">{errorText.title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{errorText.text}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {errorText.retryLabel}
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            {errorText.homeLabel}
          </a>
        </div>
      </div>
    </div>
  );
}
