## Problem
The gallery page at `app/gallery/page.tsx` renders a hardcoded list of seven images from `/static/images/`. The backend now exposes a `gallery` request type that returns an array of signed S3 URLs. The page needs to display those images instead. Untracked draft work already exists (`components/GalleryPage/GalleryPage.tsx`, `GalleryPage.module.scss`, `types/Gallery.ts`, `utils/getGalleryImages.ts`), but `app/gallery/page.tsx` does not use it, and the draft assumes the backend returns objects of shape `{ id, src }` while the request says the backend returns an array of URLs.

## Goals
- The gallery page displays images from the backend `gallery` endpoint using the signed S3 URLs.
- Loading, error with retry, and empty states are handled.
- The existing visual treatment is preserved (`ImageContainer`, staggered fade-in, existing SCSS grid).

## Non-Goals
- No changes to the backend or to how URLs are signed.
- No pagination, lightbox, filtering, or lazy-loading redesign.
- No changes to the flash or booking pages.
- No changes to `next.config.mjs` or `utils/imageLoader.ts`.

## Constraints
- `next.config.mjs` uses `output: "export"`, so there is no server runtime. All backend calls happen in the browser, matching `FlashPage` and `BookingForm`.
- Backend calls are `POST` to `process.env.NEXT_PUBLIC_FORM_ENDPOINT` with JSON body `{ type, username: process.env.NEXT_PUBLIC_ARTIST_USERNAME }`. The gallery request uses `type: "gallery"`.
- The custom image loader returns `src` unchanged, so signed URLs (including their query strings) pass through `next/image` intact and no `remotePatterns` or domain configuration is needed.
- Reuse `ImageContainer` and the `@/` import alias. Follow the existing page pattern: `app/<route>/page.tsx` renders a component from `components/`.

## Decisions

### Fetch signed URLs at runtime in the browser, not at build time
- **Decision:** Keep the fetch in the client component on mount (as the draft `GalleryPage` does) and wire `app/gallery/page.tsx` to render `GalleryPage`, removing the hardcoded array. Remove the now-unused `app/gallery/Gallery.module.scss` only if `GalleryPage.module.scss` fully replaces it.
- **Rationale:** Signed S3 URLs expire. With a static export, fetching at build time would bake URLs into the HTML that go stale after their expiry window, producing broken images on a deployed site. Fetching per page load guarantees fresh URLs, and it is how every other backend call in this app already works.
- **Alternatives considered:** Fetch at build time via a server component with `generateStaticParams`-style static data, which gives faster first paint but ships expiring URLs. Fetch client-side and cache in a context for reuse across navigations, which saves a request but risks serving expired URLs from the cache and adds machinery the page does not need.

### Normalize the response shape in `getGalleryImages`
- **Decision:** Update `getGalleryImages` to accept an array whose items are either plain URL strings (the shape the request describes) or `{ id, src }` objects (the shape the draft assumes). Strings become `{ id: <url without query string>, src: <url> }`. Anything else is dropped. Keep the `GalleryImage` type as the internal shape.
- **Rationale:** The draft validator would silently return an empty gallery if the backend returns bare strings, which the request says it does. Normalizing at the boundary keeps `GalleryPage` unchanged and tolerates either shape. The query-string-stripped URL is a stable React key even when signatures change between fetches.
- **Alternatives considered:** Assume strings only and delete the object branch, which is simpler but breaks if the draft's assumption was based on the real backend. Change the backend to return objects, which is out of scope.

## Open Risks
- The exact response envelope is unconfirmed. If the backend returns the array wrapped (for example `{ urls: [...] }` or `{ images: [...] }`) rather than as a top-level array, `getGalleryImages` will return an empty list and the page will show "No images to display." Verify against the live endpoint before merging.
- The S3 bucket needs a CORS policy only if images are fetched via XHR; plain `<img>` loads through `next/image` do not need it. If the browser still blocks the images, check the bucket policy and the signed URL expiry window, since a very short expiry could break images on long-lived tabs.
