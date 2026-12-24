# Raj's personal site

Built with [Astro](https://astro.build) and hosted as static files on Cloudflare Workers.

```sh
npm install
npm run dev      # work on the site locally
npm run build    # check types and build into dist/
npm run deploy   # build and publish to Cloudflare
```

## Changing the content

- `src/site.ts`: name, links and the chapters of the home page story
- `src/content/projects/`: one Markdown file per project. Add a file to add a project.
- `public/covers/`: project pictures

The current text is sample text. Once it is replaced, set `showDraftNote` to `false` in `src/site.ts`.

The fonts, Gabarito and Figtree, are under the SIL Open Font License.
