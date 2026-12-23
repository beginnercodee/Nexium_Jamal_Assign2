# Original Nexium integration (archive, not deployed)

These source snapshots preserve the original internship exercise: Supabase
summary history, MongoDB content storage, and the original page integration.
The `.ts.txt` / `.tsx.txt` extensions intentionally keep them outside the
Next.js compilation and route discovery. The original project also remains
in Git history at commit 779889e6005944107ee336010b16f4dc192f40f6.

The public portfolio demo does not import these clients, execute these routes,
read shared history, or make cloud writes. No existing cloud records were
migrated, deleted, or accessed as part of this patch.

Do not blindly restore the original public permissions or endpoints.
They lack visitor-specific ownership and reliable dual-write reconciliation.
A private authenticated integration needs scoped authorization, consistent
write outcomes, error handling and rate limits before public exposure.
The historical README is a work sample, **not** current deployment instructions.
