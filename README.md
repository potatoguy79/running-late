# Running Late

Get to work by 9:00. Almost everything on the way can kill you. A first-person browser game by Andres Campos.

**Play it:** https://potatoguy79.github.io/running-late/

You wake up at 7:00. Find your clothes, get your bus pass, catch the 14, cross downtown and clock in. Every death has a cause you could have seen coming, and each one earns a death certificate that tells you how to survive it next time.

## Controls
- WASD walks, mouse looks, Shift runs, C crouches, Space jumps
- E or click uses things, P or Esc pauses, R tries again after a death
- On a touch screen: left side walks, right side looks, tap the prompt to use things

## What's new
**12/27/26, second update**
- New look: flat comic-book colours, solid ink lines, a blue sky, and hundreds of new things in every room and street
- New sound: every noise is now a real recording, placed where it happens, with echo that changes from room to room
- New menu, hand-filled death certificates, better people, cars and buildings

**12/27/26**
- First version: apartment, Alder Street, the 14 bus, downtown and the office
- 32 ways to die, each with its own certificate and photo
- 3 endings
- Some hazards move once you've beaten them twice

## Building it
`npm install`, then `npm run build`. Source is in `src/`, and the build puts everything into one file, `index.html`, which is what the site serves.

## Credits
- 3D: [three.js](https://threejs.org) (MIT)
- Typefaces: Overpass, Courier Prime and Reenie Beanie (SIL Open Font License)
- Foley: [Kenney](https://kenney.nl) (CC0)
- Goose: "Low flyover by five Canadian Geese" by Extemporalist, [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Low_flyover_by_five_Canadian_Geese.flac) (CC0)
- Piano: Salamander Grand Piano by Alexander Holm (CC BY 3.0), with notes layered and a wooden crash added
- Field recordings (CC0) from [Freesound](https://freesound.org): Sempoo, bowlingballout, kyles, are16ocean, C_Rogers, krissyeliot, guitarguy1985, toiletrolltube, ibirdfilm, fastson, TrygveN and soundmary, by way of ESC-50; others by way of FSD50K
- More recordings (CC0) from [OpenGameArt](https://opengameart.org), collected in [game-sound-effects](https://github.com/ChrisWu132/game-sfx)

The recordings were trimmed, levelled and layered for the game.
