// The draw order of one route map, as offsets from the view's depth. The view puts every object at `depth + LAYER.x`.
// The village dots lie over the driven part (a passed village is not cut by the yellow line); the marker is on top.
export const LAYER = { base: 0, driven: 1, villages: 2, labels: 3, marker: 4 } as const;
