# Electronics tech tree

Open [index.html](index.html) from the checkout in a browser. Drag the canvas to pan, scroll or pinch to zoom, and use the minimap or fit button to find your place. Select a concept to see its exercise, prerequisites, and resources. Completing a practice exercise unlocks downstream concepts. Progress is stored in the browser for this site or local file.

Edit [concepts.js](concepts.js) to update concepts and their layout. Edges come from the prerequisite IDs. Keep existing IDs stable so saved progress can be restored.

```sh
npm ci
npm run build
```

The build updates `app.js`, `app.css`, and the bundled third-party notices. The checked-in output opens offline. [React Flow documentation](https://reactflow.dev/learn)
