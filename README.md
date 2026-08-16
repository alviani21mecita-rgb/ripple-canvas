# ripple-canvas

Click anywhere and watch the ripples spread across a canvas.

Each click drops a ring that expands outwards and fades as it goes. No
dependencies — plain JavaScript, a `<canvas>`, and Node's built-in test runner.

## Running it

```bash
npm start
```

Then open http://localhost:8000 and start clicking.

The server exists only because browsers refuse to load ES modules over
`file://` URLs, so opening `index.html` directly will not work.

## Tests

```bash
npm test
```

## How it works

`src/ripple.js` holds the maths and knows nothing about the DOM, which is what
makes it testable without a browser:

| Function | What it does |
| --- | --- |
| `createRipple(x, y, options)` | Starts a ring at a point with radius `0` |
| `advance(ripple, dt)` | Grows a ripple by `dt` seconds, returning a new one |
| `isAlive(ripple)` | Whether the ring is still inside its maximum radius |
| `opacity(ripple)` | Fades from `1` at the centre to `0` at the edge |
| `step(ripples, dt)` | Advances a list and drops the finished ones |

`step` caps `dt` at `MAX_STEP`. Browsers pause animation frames for background
tabs, so the first frame after returning reports the entire time away — without
the cap every ripple would jump past its maximum radius and vanish at once.

`index.html` handles everything the browser owns: sizing the canvas for the
display's pixel ratio, listening for clicks, and drawing each frame.

## Layout

```
index.html          canvas, input handling, and the render loop
server.js           minimal static file server
src/ripple.js       ripple maths, no DOM
test/ripple.test.js tests for the above
```

## License

MIT
