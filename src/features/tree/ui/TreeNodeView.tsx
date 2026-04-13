import { memo, useCallback } from "react";
import type { NodeId } from "../model/types";
import { useIsNodeSelected, useTreeNode } from "../model/store";
import { useTreeStore } from "../model/TreeStoreContext";

export const TreeNodeView = memo(function TreeNodeView({
  id,
  depth,
}: {
  id: NodeId;
  depth: number;
}) {
  const store = useTreeStore();
  const node = useTreeNode(store, id);
  const isSelected = useIsNodeSelected(store, id);

  const onSelect = useCallback(() => {
    store.actions.selectNode(id);
  }, [store, id]);

  if (!node) return null;

  return (
    <div>
      <button
        className={`node${isSelected ? " nodeSelected" : ""}`}
        style={{ marginLeft: `${8 * depth}px` }}
        onClick={onSelect}
        type="button"
      >
        {node.name}
      </button>
      {node.childrenIds.length > 0 &&
        node.childrenIds.map((childId) => (
          <TreeNodeView key={childId} id={childId} depth={depth + 2} />
        ))}
    </div>
  );
});
