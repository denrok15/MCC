import type { TreeState } from "./types";

export const createInitialTreeState = (): TreeState => ({
  nodes: {},
  rootIds: [],
  selectedId: null,
  nextId: 1,
});

