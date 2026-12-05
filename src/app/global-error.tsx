"use client";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "Georgia, serif", background: "#f6d3b4", color: "#241812", padding: "2rem" }}>
        <h1>Did Today needs a moment</h1>
        <p>
          The page failed before it could render. A note is one ordinary sentence about something the body did.
          DID_COUNT files how many notes sit in the current week. Did Today does not score a body.
        </p>
        {error.digest ? <p>Reference {error.digest}</p> : null}
        <button type="button" onClick={() => reset()}>
          Try again
        </button>
      </body>
    </html>
  );
}
