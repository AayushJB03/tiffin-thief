# Tiffin Thief

Eat your tiffin in the middle of class without the teacher catching you. A small browser game about Indian school days.

**[Play it now](https://tiffin-thief.vercel.app)** on a phone or laptop.

![The classroom, with the class monitor turning round to peek](preview.png)

## Play

Open [tiffin-thief.vercel.app](https://tiffin-thief.vercel.app), or download `index.html` and double-click it. It is one file, needs no install and works offline.

- **Hold a food to eat** with the mouse, a finger, or keys 1-3. Let go to swallow.
- **Let go when the chalk stops.** The teacher is about to turn.
- Full cheeks eat faster, but they take time to swallow, and the teacher notices them.
- Finish before the bell. Three catches and you're sent out.
- `P` or `Esc` pauses, `M` turns the sound on or off.

There are six days, each with a new problem: noisy chakli, sticky laddoos, a teacher who fakes turning, and Pinky the class monitor.

## How it's made

Plain JavaScript, inline SVG and the Web Audio API. All art is drawn in code and all sound is synthesised. The rules sit in their own `<script id="rules">` block with no page access, so Node can test them.

To retune a day, edit `DAYS` in `index.html`, then run the tests (Node 22 or later):

```
node --test
```

They check the rules and use simulated players to check that each day is winnable.

## Credits

Handwriting font: [Kalam](https://fonts.google.com/specimen/Kalam), © 2014 Indian Type Foundry, SIL Open Font License 1.1.

## Licence

The game is [MIT licensed](LICENSE). The embedded Kalam font keeps its own licence, the SIL Open Font License 1.1.
