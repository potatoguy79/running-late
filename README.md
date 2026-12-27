# Running Late

Get to work by 9:00. Almost everything on the way can kill you. A first-person browser game by Andres Campos.

**Play it:** https://potatoguy79.github.io/running-late/

You wake up at 7:00. Find your clothes, get your bus pass, catch the 14, cross downtown and clock in. Every death has a cause you could have seen coming, and each one earns a death certificate that tells you how to survive it next time.

## Controls
- WASD walks, mouse looks, Shift runs, C crouches, Space jumps
- E or click uses things, P or Esc pauses, R tries again after a death
- On a touch screen: left side walks, right side looks, tap the prompt to use things

## What's new
**12/27/26**
- First version: apartment, Alder Street, the 14 bus, downtown and the office
- 32 ways to die, each with its own certificate and photo
- 3 endings
- Some hazards move once you've beaten them twice

## Building it
`npm install`, then `npm run build`. Source is in `src/`, and the build puts everything into one file, `index.html`, which is what the site serves.

## Credits
- 3D: [three.js](https://threejs.org) (MIT)
- Typefaces: Overpass and Courier Prime (SIL Open Font License)
