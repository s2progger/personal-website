---
name: Simon Twogood
description: A portfolio and one-page résumé in the style of an alpine relief map.
colors:
  blue: "#204eff"
  footer: "#153ee3"
  resume-blue: "#163ecb"
  ink: "#111317"
  muted: "#484e59"
  line: "#d6d9e0"
  model: "#e9edf5"
  paper: "#f8f9fc"
  white: "#ffffff"
typography:
  display:
    fontFamily: "Geist, sans-serif"
    fontSize: "clamp(4rem, min(6.9vw, 11.4vh), 8.5rem)"
    fontWeight: 555
    lineHeight: 1.015
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Geist, sans-serif"
    fontSize: "clamp(2.7rem, 5.4vw, 6.5rem)"
    fontWeight: 550
    lineHeight: 1.05
    letterSpacing: "-0.04em"
  title:
    fontFamily: "Geist, sans-serif"
    fontSize: "clamp(2rem, 3.05vw, 3.75rem)"
    fontWeight: 560
    lineHeight: 1.15
    letterSpacing: "-0.04em"
  body:
    fontFamily: "Geist, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Geist Mono, monospace"
    fontSize: "0.825rem"
    fontWeight: 480
    letterSpacing: "-0.02em"
  print:
    fontFamily: "Geist, sans-serif"
    fontSize: "10.15pt"
    fontWeight: 400
    lineHeight: 1.435
    letterSpacing: "-0.008em"
rounded:
  illustration: "1rem"
  control: "2rem"
  button: "3rem"
spacing:
  gutter: "clamp(1.25rem, 6.2vw, 8rem)"
  work-gap: "clamp(2rem, 5vw, 5rem)"
  projects-gap: "clamp(2rem, 4vw, 5rem)"
components:
  button:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.white}"
    rounded: "{rounded.button}"
    padding: "0 1.35rem"
  button-work:
    backgroundColor: "{colors.blue}"
    textColor: "{colors.white}"
    rounded: "{rounded.button}"
    padding: "0 1.55rem"
  button-footer:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.button}"
    padding: "0 1.35rem"
  navigation:
    textColor: "{colors.ink}"
  terrain:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.control}"
    height: "2.7rem"
    padding: "0 1rem"
  option-selected:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.white}"
    rounded: "{rounded.control}"
  disclosure:
    textColor: "{colors.ink}"
---

# Design System — Simon Twogood

## Overview

**Alpine relief map**

The folded S and a field of cobalt points set the scale of the page. The ridgeline rises on the right, leaving open paper behind the two lines of type. The place, local time and controls sit along the bottom like a map legend.

The globe introduces an AI evaluation example. Ruled rows pair each capability with a professional outcome. Independent project previews sit in a disclosure below the career history. The résumé brings the same mark and type onto a white sheet.

**Key characteristics**

- Open space around dense drawings
- Cobalt punctuation and near-black type
- Small, direct controls beside the work they change

## Colors

### Primary

Use cobalt for the mark, heading periods, work button, globe field and keyboard focus. The deeper footer blue supports white type. Résumé blue links the section headings, bullet markers and product links.

### Neutral

Set ink and muted copy on cool paper. Fine gray lines separate jobs. Put product models on pale blue-gray with a white selector underneath.

## Typography

Geist carries headings, prose and actions. Use Geist Mono for the location, clock and dates.

**The Display Rule.** Keep display tracking at −0.04em across the introduction, section headings, capability headings, closing invitation and résumé name.

Size each heading fluidly. The introduction switches to a 2.35–4.875rem range on small screens. Keep the lead paragraph within 23em on desktop and project copy within 51ch.

## Layout

Center the homepage within 96rem and let the terrain and footer run to both edges. Use equal columns for work and a 1fr / 1.1fr split for the biography and job history. Stack the biography at 880px and the work at 720px. At 720px and below, collapse the menu and place the landscape below the introduction.

The screen résumé fits within 59rem. Print on one portrait US Letter page with 0.43in vertical and 0.5in horizontal margins. Hide navigation and keep each job together.

## Elevation & Depth

**The Paper Rule.** Keep the homepage flat. Reserve the soft shadow (`0 9px 38px #12245b0c`) for the résumé sheet on screen and remove it in print.

## Shapes

Clip the globe and model illustrations to rounded rectangles. Use pill shapes for actions and selectors, a circle for playback and thin, round-ended SVG strokes for arrows.

## Components

- **Navigation** pairs the folded S and name with plain links and an ink contact button. Escape closes the mobile menu and returns focus to its trigger.
- **Actions** turn cobalt on hover. View work starts cobalt and turns ink. The footer button stays white and its label turns cobalt.
- **Terrain controls** appear after the first frame. New terrain mutes while busy. The playback icon and accessible name describe the next action. Reduced motion starts the terrain paused and skips the transition between landscapes.
- **Product selectors** show the pressed choice in ink on a white strip. Update the visible model and pressed state together. Hover turns an unselected label cobalt.
- **Work details** use a native disclosure with a plus that rotates 45 degrees when open.

## Do's and Don'ts

### Do

- **Do** keep a 3px focus outline with a 5px offset, using white in the footer.
- **Do** keep the static landscape and the first product view visible without scripts.

### Don't

- **Don't** wrap the work descriptions or job rows in raised cards.
- **Don't** include screen controls or shadows in the printed résumé.
