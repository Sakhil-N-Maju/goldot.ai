# GOLDOT.AI website

Next.js 16, React 19, TypeScript, Tailwind CSS 4. Motion is GSAP (ScrollTrigger, SplitText), Motion and Lenis, with interface pieces from React Bits and Magic UI (licences in `THIRD-PARTY.md`). The footer balls are Three.js and Matter.js. The pictures are rendered in Blender.

## See it on your computer

Double-click `start-website.cmd`. It installs what it needs the first time, then opens http://localhost:3000.

Or by hand: `npm install`, then `npm run dev`.

## Pages

Home `/`, Services `/services`, Work `/work`, Team `/team`, Contact `/contact`. Each has a folder in `src/app`. The bar at the top and the footer are shared, in `src/app/layout.tsx`.

## What to change, and where

| I want to change | Open |
| --- | --- |
| Any words, services, steps, questions, contact details | `src/lib/site.ts` |
| The team page | `TEAM` in `src/lib/site.ts`. For a photo, put a square picture in `public/team` and write its path in `photo`, for example `team/nima.jpg`. `links` takes LinkedIn, GitHub and so on |
| The featured project | `PROJECT` in `src/lib/site.ts`. Its screenshots are `public/img/humynex-*.webp` |
| Humynex testimonial | `TESTIMONIAL` in `src/lib/site.ts`. Fill in `quote`, `person` and `role` with their own approved words and it appears on the Work page |
| Colours, type sizes, spacing | top of `src/app/globals.css` |
| The sideways services track and the zoom | `src/components/services.tsx`, with the live examples in `src/components/demos` |
| The gold road | `src/components/roadmap.tsx`. It draws itself to fit the screen. The little scenes at each stop are in `src/components/scenes.tsx` |
| The second section (picture, line, text, numbers) | `ABOUT` and `STORY` in `src/lib/site.ts`. For your own photo, save it as `public/img/NAME-1600.webp` and `public/img/NAME-800.webp` and set `img: "NAME"`. Only use numbers that are true |
| The moving pieces in the hero picture | `src/components/hero-parts.tsx` and `src/app/hero-parts.css`. The pieces are rendered by `render/parts.py`, and `render/parts_css.py` writes the stylesheet |
| The hero sentence and button | `src/components/hero.tsx` |
| The footer balls | `src/lib/pit.ts` |

Never add "Pvt Ltd", "Inc", "LLP", "Registered Office", a CIN or any registration number. GOLDOT.AI isn't registered as any of those.

## Contact form

The form emails goldot.ai.solutions@gmail.com once two values are set. Copy `.env.example` to `.env.local` and fill in:

- `SMTP_USER`: the Gmail address
- `SMTP_PASS`: a Gmail App Password (Google Account, Security, App passwords), not the normal password

Until then the form offers visitors a ready-written email instead.

## Put it online

Import the folder into Vercel, add `SMTP_USER`, `SMTP_PASS` and `NEXT_PUBLIC_SITE_URL` (your real address) under Environment Variables, and deploy.

## The pictures

"Nila", the pottery shop in the examples, is invented, and so are the names on the sample CRM board. They only illustrate the services.

`render/` holds the Blender scripts that made the pictures. The website doesn't need that folder to run.

## Fonts

Inter at its "Display" cut, the same as the Humynex Robotics site. Licence: SIL Open Font Licence.
