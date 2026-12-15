# brief/

No written brief? Run `/intake` (or `/ship-site`, which starts with it): Claude asks questions that fit the site type and writes `brief/brief.md`.
Photos go in `brief/images/`, the logo in `brief/logo.*`.

Otherwise drop everything the client sent here before running `/brief-to-plan`:
WhatsApp/email exports, PDFs, Word docs, voice-note transcripts, logo files, photos, links (in a `links.md`).

Keep original file names. Large originals (> 20 MB each) can stay out of git: add them to `.gitignore` and keep them in the project drive.
