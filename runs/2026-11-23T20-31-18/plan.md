# Plan

2 stories, 2 tasks.
Peak concurrency: 1 (the most coder subagents that could ever run at once under this plan).

## S1: Normalize gallery response shape

getGalleryImages accepts either bare signed-URL strings or { id, src } objects from the backend and returns GalleryImage[] so the page works with the shape the backend actually returns.

### S1.1: Normalize string and object items in getGalleryImages

Replace the object-only filter in getGalleryImages with a normalizer that maps string items to { id, src } and passes through valid { id, src } objects, dropping everything else. The fetch call and GalleryImage type stay as they are.

- Depends on: none
- Touches: `utils/getGalleryImages.ts`
- Acceptance criteria:
  - A string item is mapped to { id: <the string with everything from the first '?' onward removed>, src: <the original string> }
  - An object item with a string id and a non-empty string src is kept unchanged
  - Empty strings, null, numbers, and objects lacking a string id or non-empty string src are dropped
  - A non-array response body still yields an empty array
  - The POST request still sends JSON body { type: 'gallery', username: process.env.NEXT_PUBLIC_ARTIST_USERNAME } to process.env.NEXT_PUBLIC_FORM_ENDPOINT and still throws when res.ok is false
  - The function's return type is still Promise<GalleryImage[]> imported from @/types/Gallery

## S2: Render backend images on the gallery page

app/gallery/page.tsx renders the GalleryPage component instead of the hardcoded image list.

### S2.1: Wire app/gallery/page.tsx to GalleryPage

Rewrite page.tsx to render GalleryPage from @/components/GalleryPage/GalleryPage with no hardcoded array.

- Depends on: `S1.1`
- Touches: `app/gallery/page.tsx`
- Acceptance criteria:
  - app/gallery/page.tsx imports GalleryPage from @/components/GalleryPage/GalleryPage and its default export returns <GalleryPage />
  - The hardcoded images array of /static/images/portfolio-*.jpg paths is gone from app/gallery/page.tsx
  - app/gallery/page.tsx no longer imports ./Gallery.module.scss or ImageContainer
