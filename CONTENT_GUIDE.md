# Maintaining the portfolio

Edit the JSON blocks in `content.md`. Everything in the GitHub repository is public. Keep private documents, notes and credentials outside it. Run `node scripts/content.mjs` after edits, then restart development or build. Both `npm run dev` and `npm run build` regenerate the typed modules under `src/data`. Commit the generated modules with the source. Do not edit the generated files directly.

## Profile and roles

Update the profile, contact, education, achievement and leadership fields in the profile block. Use full HTTPS URLs and a plain email address. Keep experience in reverse chronological order. Each job needs a unique lowercase ID, company, role, dates, location, contribution strings and tools. Leave location empty when unverified. A verified company URL is optional. The leadership entry reads its dates from the role with ID `afi`.

## Projects

Copy a project entry and assign a permanent lowercase hyphenated ID. Both views use `#project-ID` as the briefing link. Supply title, status, summary, contribution, filters, tools and a list of [heading, paragraph] pairs for details. Include only supported results. Optional repo and live fields accept HTTPS links. To change status, update the status string and rerun generation. Circumplex stays In Progress with its links excluded.

For a preview, add a public-safe JPEG under `public/projects`, set media to the filename without the extension, and supply alt text. Use 1280 × 845 or specify the correct height in ImagePreview. Review marketing figures, private accounts and addresses in each screenshot. For a new planet, add a texture under `public/images`, list it in the Vite asset list and add a data-project selector in `src/worlds.css`.

## Skills and certifications

Every skill in a discipline must exactly match at least one entry in a role or project tools array. The generator rejects unmatched skills. Filters derive from projects automatically.

Add verified certifications to the certifications array. Provide name, issuer and issued. Optional fields are expires, credential, url and image. Only include a credential ID approved for public use. Use a filename such as `cert-example.webp` under `public/images` for an approved certificate image. An empty array hides both the section and its navigation link.

## Portrait and résumé

Add an approved portrait at `public/images/portrait.jpg` and rebuild. Remove private metadata first. A missing or failed image leaves the AG monogram.

Keep the private résumé outside the repository. Produce a new sanitized PDF without street address, telephone numbers, grades or private links. Inspect all pages, extracted text, hidden layers, annotations, attachments, embedded URLs and document metadata. Obtain explicit publication approval before adding the sanitized file as `public/resume.pdf`. PDFs are ignored by Git. Only after approval, set publicResume to true in `vite.config.ts`, include the approved copy in the release build and verify the download. Never add a private original to source control.

## Release checklist

1. Run the commands in the README. Verify project links, both URL variants and mobile layout. Recheck the public output for private details and excluded links.
2. Review the staged source. Push only intended source files to main.
3. Publish the contents of the verified production output to the existing gh-pages branch with a normal fast-forward commit, preserving CNAME and .nojekyll. A source push alone does not update this branch.
4. Check HTTPS, /classic, project fragments and the 404 page on the live domain.
