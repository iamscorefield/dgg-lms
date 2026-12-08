# DGG Academy — Lesson Video Scripts (HeyGen / Synthesia)

Ready-to-use scripts for AI-avatar lesson videos: one script per lesson for every Main track course (20 courses, 619 lessons, about 31 hours of video at ~150 words per minute).

## What's in each course

| File | Use it for |
|---|---|
| `main/<course>.md` | The readable script book. Every lesson, scene by scene, with **On-screen** text and **Voiceover**. Use it to review and edit. |
| `main/<course>/M<m>-L<l>.txt` | The voiceover for one lesson, with a blank line between scenes. Paste it into HeyGen or Synthesia. |
| `main/<course>.csv` | One row per scene (lesson, scene number, on-screen text, voiceover). Use it for planning, tracking or bulk/scene-based tools. |

Each lesson has about 6–9 scenes:
1. **Intro**: the presenter introduces the lesson and its objectives.
2. **Content scenes**: one per lesson page, covering the key idea, key points, and a tip or warning.
3. **Class Work & Practical**: the activity and what learners submit.
4. **Recap & next**: a summary, reminders, the video/quiz prompt and the next lesson.

## Before recording
1. **Replace `[PRESENTER NAME]`** with the course rep's name. Use find-and-replace across that course's files.
2. **Get the rep's consent.** Both HeyGen and Synthesia require the real person's recorded consent to create their custom avatar. Never create an avatar of anyone without their written permission.
3. **Review technical terms.** Check how the avatar pronounces brand names and acronyms (e.g. NDPA, BVN, Paystack). Add pronunciation fixes in the tool if needed.
4. **Tell learners the videos are AI-generated.** This is good practice, e.g. "This lesson is presented by an AI avatar of [Name]."

## HeyGen (suggested workflow)
1. Create the rep's custom avatar from their consent clip and footage. Record the footage in DGG-branded clothing, in good light.
2. Set up a brand kit (logo, colours, fonts) and a branded background with the DGG Academy logo.
3. New video → choose the avatar → paste `M<m>-L<l>.txt`. Each blank-line-separated paragraph becomes one scene.
4. Add each scene's **On-screen** text (from the `.md`) as a title or text overlay.
5. Preview, fix pronunciation, then generate and export (MP4).

## Synthesia (suggested workflow)
1. Create the rep's personal avatar (their consent is required), then set up the brand kit and a branded template.
2. Create a video from the template. Add one scene per script paragraph.
3. Paste the **Voiceover** into each scene's script box and the **On-screen** text onto the slide.
4. Preview, fix pronunciation, then generate and export.

> Tool features, plans and pricing change often. Check current HeyGen and Synthesia documentation before choosing a plan.

## Naming & uploading
- Suggested video file name: `<course-slug>_M<m>-L<l>.mp4`, e.g. `34-ecommerce_M3-L2.mp4`.
- The scripts come from the course JSON, so they always match the live lesson content.

## Regenerating
Re-run this after editing course content:

```bash
node scripts/content/build-lesson-video-scripts.mjs content/courses/main/*.json --out docs/lesson-videos/main
```

You can also point it at other tracks (e.g. `content/courses/business/*.json --out docs/lesson-videos/business`).
