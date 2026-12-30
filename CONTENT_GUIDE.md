# Maintaining the portfolio

Edit the JSON blocks in `content.md`. Everything in the GitHub repository is public. Keep private documents, notes and credentials outside it. Run `node scripts/content.mjs` after edits, then restart development or build. Both `npm run dev` and `npm run build` regenerate the typed modules under `src/data`. Commit the generated modules with the source. Do not edit the generated files directly.

## Profile and roles

Update the profile, contact, education, achievement and leadership fields in the profile block. Use full HTTPS URLs and a plain email address. Keep technical roles in `experience` and nontechnical roles in `beyond`. The latter start collapsed and omit tools. Use the `outside` field for personal interests and `achievement.entry` for the report title. Keep the current competition name and year until verified against the certificate. Use `Sep 2025 – Apr 2029` format for the moon timeline. Each job needs a unique lowercase ID, company, role, dates, location, contribution strings and tools. Leave location empty when unverified. A verified company URL is optional. The leadership entry reads its dates from the role with ID `afi`.

## Projects

Copy a project entry and assign a permanent lowercase hyphenated ID. Both views use `#project-ID` as the briefing link. Supply title, status, summary, contribution, filters, tools and a list of [heading, paragraph] pairs for details. Include only supported results. Optional repo and live fields accept HTTPS links. To change status, update the status string and rerun generation. Circumplex stays In Progress with its links excluded.

For a preview, add a public-safe JPEG under `public/projects`, set media to the filename without the extension, and supply alt text. Use 1280 × 845 or specify the correct height in ImagePreview. Review marketing figures, private accounts and addresses in each screenshot. Optional `steps` provide a short sequence for a briefing without screenshots. Draw a new constellation by adding paths keyed by the project ID in `src/components/Launch.tsx`.

## Skills and certifications

Use each skill once across the groups. A skill can stand alone. To draw a link, add the exact skill name to a role or project tools array only when there is evidence for its use. The map and Classic View use those arrays. Filters derive from projects automatically.

Add verified certifications to the certifications array. Provide name and issuer. Optional fields are issued, expires, credential, url and image. Only include a credential ID approved for public use. Use a filename such as `cert-example.webp` under `public/images` for an approved certificate image. An empty array hides both the section and its navigation link.

## Portrait and résumé

Add an approved portrait at `public/images/portrait.jpg` and rebuild. Remove private metadata first. A missing or failed image leaves the faceted silhouette.

The owner approved the current `public/resume.pdf` for publication unchanged. Git makes a single exception for this path. Vite serves it at `/resume.pdf` and copies it to the production build. Both routes use the shared View Resume and Download Resume links. Keep personal details confined to the PDF. Never copy its phone number into Markdown, HTML, test fixtures or source code.

Keep private versions outside the repository. Obtain approval for a replacement before changing the file. Run the production build and browser checks below to verify that the served and downloaded bytes match the approved file.

## Local checks

Run `npm test`, `npm run build`, `node scripts/check-classic.mjs` and `node scripts/check-journey.mjs` with Chrome installed. Screenshots are written to the ignored test-results folder. Use `npm run preview` for the production output. Verify both routes, reduced motion, pause, project history, public links and the generated output before publishing.
