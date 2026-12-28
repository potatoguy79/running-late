# Running Late

Get to work by 9:00. Almost everything on the way can kill you. A first-person browser game by Andres Campos.

**Play it:** https://potatoguy79.github.io/running-late/

You wake up at 7:00. Find your clothes, get your bus pass, catch the 14, cross downtown and clock in. Every death has a cause you could have seen coming, and each one earns a death certificate that tells you how to survive it next time.

## Controls
- WASD walks, mouse looks, Shift runs, C crouches, Space jumps
- E or click uses things, P or Esc pauses, R tries again after a death
- On a touch screen: left thumb walks, right thumb looks, buttons run, crouch and jump, and a tap uses whatever you're looking at

## What's new
**12/27/26, eighth update**
- Many more settings: clock speed, field of view, head bob, camera shake, separate sound levels, picture quality, outlines, brightness, captions, touch layout, full screen, and keys you can change
- The bus pass comes out of the toaster when you take it
- When the ceiling fan falls, its stem and wires stay behind
- A proper spotlight for the potato, coats that hang on the wall instead of in it, and graffiti that stays on the bricks
- The vape shop is now a trophy shop

**12/27/26, seventh update**
- Every sign in the game remade. Each shop has its own: raised letters, neon, gold leaf, painted boards, and a sign hanging over the sidewalk
- New bus stop, dot matrix displays on the buses, warning signs, notices, menus, posters and price tags
- New title screen with a proper logo. Controls are now under Settings and Pause

**12/27/26, sixth update**
- Sounds no longer repeat over and over after you die
- Doorknobs are on the right side of the bedroom and bathroom doors

**12/27/26, fifth update**
- You can't skip the hazards by walking along the gutter any more. Alder Street has a railing, and the downtown one can't be squeezed through
- Running down the middle of the road gets you a bike courier

**12/27/26, fourth update**
- No more shortcuts. You can't leave by the window and run along the awnings, walk the gutter past everything, slip round the barriers or squeeze through things
- Turning up after 9:30 now ends the day. There are 4 endings
- Both streets bend at each end and carry on round the corner, so traffic comes from somewhere and goes somewhere
- Every shop has a lit inside you can see into, laundromat first
- New buses inside and out, and wheels that turn on everything
- Meridian House has a new front, lobby and elevators
- Apartment: proper work clothes, a bathroom door, a bedroom doorway you can use, a rebuilt staircase and a finished note on the wall
- Flicker removed from windowsills, vents, the bathroom rug, the stairs and hundreds of other spots
- Touch controls rebuilt for phones, tablets and touchscreen laptops

**12/27/26, third update**
- Real models made by real 3D artists: furniture, kitchen, cars, bikes, plants, street furniture and people, all redrawn in the game's ink style
- Your apartment is rebuilt from scratch, and the front door no longer snags you or flickers
- New goose. It walks, turns, eats and holds a grudge
- People walk, sit, drive and carry planks properly, and you are now a proper character when you die
- Every sound replaced with an original recording that is only trimmed and levelled
- Shops have things in their windows and the streets go somewhere
- One real potato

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
`npm install`, then `npm run build`. Source is in `src/`. The build puts the code, styles and fonts into `index.html`; models and sounds load from `assets/`. To run it on your own machine, serve the folder (`npx serve`), since browsers won't load the assets from a double-clicked file.

## Credits
**Code and type:** [three.js](https://threejs.org) (MIT). Overpass, Courier Prime and Reenie Beanie (SIL Open Font License). Sign lettering cut from Titan One, Shrikhand, Cinzel, Racing Sans One, Abril Fatface, Limelight, Carter One, Leckerli One, Bungee, Alfa Slab One, Oswald and Righteous (SIL Open Font License), and Yellowtail and Permanent Marker (Apache 2.0).

**The potato:** ["Potato"](https://sketchfab.com/3d-models/d162368956e943dab5b95bdd97a10d3d) by \_bmf\_, a photogrammetry scan ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/))

**Models, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), recoloured and reduced for the game**
- ["Goose animation"](https://sketchfab.com/3d-models/f36f865650a34f578780e0fcf95be99e) by dinomaster
- [Toaster](https://sketchfab.com/3d-models/0dd620043178479db6752ab103b1e04e) by temp0.crazy
- ["Old Piano"](https://sketchfab.com/3d-models/fc9cc06615084298b4c0c0a02244f356) by lois.aubree
- ["Juice vending machine"](https://sketchfab.com/3d-models/0d2020330f46460483846da5ee0749df) by carlosbarrera_10
- [Water cooler](https://sketchfab.com/3d-models/4b88c4c4e94c497ca39f831f374e89fc) by tboiston
- [Skateboard](https://sketchfab.com/3d-models/4bd311032f364db18dafffb866ddb9f3) by IrenaSantoso
- ["Panasonic RC 6088"](https://sketchfab.com/3d-models/72801a6b5e8044a19fd14498493efc14) clock radio by sirenko
- ["Karosa C734"](https://sketchfab.com/3d-models/21262813724e401b88333d381c4626f7) bus by swifterik
- ["Men's Two Piece Suit"](https://sketchfab.com/3d-models/8cafbab7a73e4fb7966a00659a4e31ef) by dineshthennarasan
- ["Wood Clothes Hanger"](https://sketchfab.com/3d-models/3b5ada364d634aa18007f9c8d8dc79ce) by roh3d
- ["Denim shirt"](https://sketchfab.com/3d-models/93189d4d74344474952256c666537d7e) by hellbrush

**Models, CC0:** furniture, people and cars by [Quaternius](https://quaternius.com), street and kitchen pieces by [Kay Lousberg](https://kaylousberg.com), ceiling fan by [Poly Haven](https://polyhaven.com)

**Picture over the bed:** "Under the Wave off Kanagawa" by Katsushika Hokusai (public domain)

**Recordings, CC0:** from [Freesound](https://freesound.org), by way of FSD50K: 000600, 13FPanska\_Sychra\_Petr, Adam\_N, adeluc4, antique98, blukotek, callumgrgbrrgbrvb, CapsLok, chripei, cognito perceptu, corkscr3w, cybergrrl, daboy291, Daphne\_in\_Wonderland, drewkelly, edhutschek, esperri, fellwell5, GentlemanWalrus, GiocoSound, graveyard love, helupema, hintringer, HoBoTrails, JarredGibb, jop9798, JWMalahy, jyoung20, klakmart, Lau7, ldezem, mickyman5000, misosound, NHumphrey, ondondvo, qubodup, RutgerMuller, SoundCollectah, soundmary, Soundscape\_Leuphana, Swoboman87, Taberius, tedthetrumpet, tsidilin, vrodge, weaveofkev, wjoojoo, xavimuse, zendry423. Also [Kenney](https://kenney.nl), and [OpenGameArt](https://opengameart.org) clips collected in [game-sound-effects](https://github.com/ChrisWu132/game-sfx).
