# Portfolio motion

Run `npm run dev` from this folder. The site uses local font packages and WebP screenshots and a 310 KB opening texture. The MP4 is a visual reference only.

## Controls

- Scroll to move through the screens, profile, background, work, certificates and contact.
- Use the top menu to jump to any chapter. The arrows beside it step through chapters.
- Click a screen for the related case study or profile. In Selected Work, drag sideways, swipe, or use the left and right arrow keys. Press Escape to dismiss a case study.
- On desktop, E opens the character walkthrough and Q restores first person. Mobile, reduced motion and WebGL fallback use lightweight screen layouts.

- In Skills, choose a category and select an icon or use the left and right arrows. The project link opens the example for that skill.
- Open All projects for the full index. Use thumbnails or the left and right arrows to change screenshots. Click an image to enlarge it and press Escape to return.

## Project screenshots

The five featured entries in [src/data/projects.ts](src/data/projects.ts) drive the gallery, project viewer and contact list. Keep an image first in each featured entry for its monitor and thumbnail. The four earlier entries remain accessible through the project index. Skill links use the same project IDs.

The images in [public/work](public/work) are local UI captures of AETHER, PG Manager (demo records), CyberLens and Q-Shield (idle), plus four screenshots from GATE Insight. The gallery shader and lightweight fallback show these captures directly.

## Artwork

The built-in image generation tool created the source for [public/broadcast.webp](public/broadcast.webp). The opening screens sample this illustrative atlas from top left to bottom right.

### Generation prompt

A single seamless 2x2 texture atlas for a retro broadcast art installation, landscape 4:3 aspect ratio overall. Four perfectly equal full-bleed photographic stills meet exactly at the center. Hard cuts between images, NO gutters or borders. No text, no lettering, no UI, no monitors. Vivid 90s analog film photography, tactile grain, dreamlike surrealism, strong big iconic compositions legible small. Upper left: an enormous bright puffy white cloud suspended in a vivid cobalt blue sky above a smooth acid green grassy hill, tiny white moon. Upper right: extreme close up of a glossy polished chrome liquid knot sculpture floating in a luminous vivid orange-red sunset sky, black reflections. Lower left: closeup of a luminous translucent pink jellyfish in deep electric ultramarine water, flowing white and lilac tendrils. Lower right: A realistic human hand reaching upwards to a bright starburst, silhouetted against glowing peach-pink and lavender clouds in the evening light. Each quadrant an independent frame, no overlaps.

## Adaptive rendering

Phones, coarse pointers, small windows, data saver, reduced motion, devices reporting up to 4 GB of memory or four logical processors, and browsers without WebGL2 use CSS screens. Three.js and the 3D academic timeline load only on demand. The lightweight skills canvas draws 1,728 points at up to 25 frames per second and pauses while a project dialog is open. Reduced motion draws a single frame. Next.js serves optimized versions of the opening texture and portrait.

## Verification

With the site running locally, run `node scripts/test-broadcast.mjs`. The script uses Playwright Chromium. Set `PORTFOLIO_URL` if the server uses a port other than 3000. It checks the desktop, mobile, simulated low memory, reduced motion and simulated WebGL failure paths.
