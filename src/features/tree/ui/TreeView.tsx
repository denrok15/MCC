import { memo, useCallback } from "react";
import { useTreeSelector } from "../model/store";
import { useTreeStore } from "../model/TreeStoreContext";
import { TreeNodeView } from "./TreeNodeView";

export const TreeView = memo(function TreeView() {
  const store = useTreeStore();
  const rootIds = useTreeSelector(store, (s) => s.rootIds);

  const onBackgroundClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (e.target === e.currentTarget) {
        store.actions.selectNode(null);
      }
    },
    [store],
  );

  return (
    <div className="tree" onClick={onBackgroundClick}>
      {rootIds.length === 0 ? (
        <div className="treeEmpty">No nodes</div>
      ) : (
        rootIds.map((id) => <TreeNodeView key={id} id={id} depth={0} />)
      )}
    </div>
  );
});
