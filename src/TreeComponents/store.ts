import { useSyncExternalStore } from "react";
import type { NodeId, TreeNode, TreeState } from "./types";

type Listener = () => void;

const collectSubtreeIds = (nodes: TreeState["nodes"], rootId: NodeId) => {
  const collected: NodeId[] = [];
  const stack: NodeId[] = [rootId];
  while (stack.length > 0) {
    const id = stack.pop()!;
    const node = nodes[id];
    if (!node) continue;
    collected.push(id);
    for (const childId of node.childrenIds) stack.push(childId);
  }
  return collected;
};

const removeFromArray = <T,>(arr: readonly T[], value: T) => {
  const index = arr.indexOf(value);
  if (index === -1) return arr as T[];
  return [...arr.slice(0, index), ...arr.slice(index + 1)];
};

export interface TreeStore {
  getState: () => TreeState;
  subscribe: (listener: Listener) => () => void;
  actions: {
    selectNode: (id: NodeId | null) => void;
    addNode: (parentId: NodeId | null) => NodeId;
    renameNode: (id: NodeId, name: string) => void;
    removeNode: (id: NodeId) => void;
    reset: () => void;
  };
}

export const createTreeStore = (createInitialState: () => TreeState): TreeStore => {
  let state = createInitialState();
  const listeners = new Set<Listener>();

  const emit = () => {
    for (const listener of listeners) listener();
  };

  const setState = (updater: (prev: TreeState) => TreeState) => {
    const next = updater(state);
    if (Object.is(next, state)) return;
    state = next;
    emit();
  };

  const getState = () => state;

  const subscribe = (listener: Listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };

  const selectNode = (id: NodeId | null) => {
    setState((prev) => (prev.selectedId === id ? prev : { ...prev, selectedId: id }));
  };

  const addNode = (parentId: NodeId | null) => {
    const id = state.nextId;

    setState((prev) => {
      const nextId = prev.nextId + 1;

      if (parentId == null) {
        const newNode: TreeNode = {
          id,
          name: `Node ${id}`,
          parentId: null,
          childrenIds: [],
        };
        const nodes = { ...prev.nodes, [id]: newNode };
        return {
          ...prev,
          nodes,
          rootIds: [...prev.rootIds, id],
          selectedId: id,
          nextId,
        };
      }

      const parent = prev.nodes[parentId];
      if (!parent) {
        const newNode: TreeNode = {
          id,
          name: `Node ${id}`,
          parentId: null,
          childrenIds: [],
        };
        const nodes = { ...prev.nodes, [id]: newNode };
        return {
          ...prev,
          nodes,
          rootIds: [...prev.rootIds, id],
          selectedId: id,
          nextId,
        };
      }

      const newNode: TreeNode = {
        id,
        name: `Node ${id}`,
        parentId,
        childrenIds: [],
      };
      const nodes = { ...prev.nodes, [id]: newNode };
      return {
        ...prev,
        nodes: {
          ...nodes,
          [parentId]: { ...parent, childrenIds: [...parent.childrenIds, id] },
        },
        selectedId: id,
        nextId,
      };
    });

    return id;
  };

  const renameNode = (id: NodeId, name: string) => {
    setState((prev) => {
      const node = prev.nodes[id];
      if (!node) return prev;
      if (node.name === name) return prev;
      return { ...prev, nodes: { ...prev.nodes, [id]: { ...node, name } } };
    });
  };

  const removeNode = (id: NodeId) => {
    setState((prev) => {
      const node = prev.nodes[id];
      if (!node) return prev;

      const subtreeIds = collectSubtreeIds(prev.nodes, id);
      const nodes = { ...prev.nodes };
      for (const delId of subtreeIds) delete nodes[delId];

      let rootIds = prev.rootIds;
      if (node.parentId == null) {
        rootIds = removeFromArray(rootIds, id);
      } else {
        const parent = prev.nodes[node.parentId];
        if (parent) {
          nodes[node.parentId] = {
            ...parent,
            childrenIds: removeFromArray(parent.childrenIds, id),
          };
        }
      }

      const selectedId =
        prev.selectedId != null && subtreeIds.includes(prev.selectedId)
          ? null
          : prev.selectedId;

      return { ...prev, nodes, rootIds, selectedId };
    });
  };

  const reset = () => {
    state = createInitialState();
    emit();
  };

  const store: TreeStore = {
    getState,
    subscribe,
    actions: { selectNode, addNode, renameNode, removeNode, reset },
  };

  return store;
};

export const useTreeSelector = <T,>(store: TreeStore, selector: (state: TreeState) => T) =>
  useSyncExternalStore(store.subscribe, () => selector(store.getState()));

export const useTreeNode = (store: TreeStore, id: NodeId) =>
  useSyncExternalStore(store.subscribe, () => store.getState().nodes[id] ?? null);

export const useIsNodeSelected = (store: TreeStore, id: NodeId) =>
  useSyncExternalStore(store.subscribe, () => store.getState().selectedId === id);
