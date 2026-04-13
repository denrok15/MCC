import { createContext, useContext } from "react";
import type { TreeStore } from "./store";

const TreeStoreContext = createContext<TreeStore | null>(null);

export const TreeStoreProvider = TreeStoreContext.Provider;

export const useTreeStore = () => {
  const store = useContext(TreeStoreContext);
  if (!store) {
    throw new Error("TreeStoreProvider is missing in the component tree");
  }
  return store;
};

