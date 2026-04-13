import "./App.css";
import { useMemo, useState } from "react";
import { createInitialTreeState } from "./TreeComponents/initialState";
import { TreeStoreProvider } from "./TreeComponents/TreeStoreContext";
import { createTreeStore, useTreeSelector } from "./TreeComponents/store";
import { TreeView } from "./TreeComponents/components/TreeView";
import { useTreeStore } from "./TreeComponents/TreeStoreContext";
import type { NodeId } from "./TreeComponents/types";

export const App = () => {
  const store = useMemo(() => createTreeStore(createInitialTreeState), []);

  return (
    <TreeStoreProvider value={store}>
      <TreeApp />
    </TreeStoreProvider>
  );
};

const TreeApp = () => {
  const store = useTreeStore();
  const selectedNode = useTreeSelector(store, (s) =>
    s.selectedId == null ? null : (s.nodes[s.selectedId] ?? null),
  );
  const [editingId, setEditingId] = useState<NodeId | null>(null);
  const [draftName, setDraftName] = useState("");

  const isEditing = editingId != null && selectedNode?.id === editingId;

  const commitRename = () => {
    if (!selectedNode) return;
    const next = draftName.trim();
    store.actions.renameNode(
      selectedNode.id,
      next.length > 0 ? next : selectedNode.name,
    );
    setEditingId(null);
  };

  const onBackgroundPointerDownCapture = (
    e: React.PointerEvent<HTMLDivElement>,
  ) => {
    const target = e.target as HTMLElement | null;
    if (!target) return;

    if (target.closest("button")) return;
    if (target.closest("input, textarea, select")) return;

    if (isEditing) commitRename();
    store.actions.selectNode(null);
  };

  return (
    <div className="page" onPointerDownCapture={onBackgroundPointerDownCapture}>
      <div className="container">
        <div className="title">Tree</div>

        <div className="content">
          <TreeView />

          <div className="panel">
            <div className="panelTitle">Selected</div>
            {selectedNode ? (
              <>
                <div className="panelMeta">
                  <div>
                    <span className="panelMetaKey">ID:</span> {selectedNode.id}
                  </div>
                  <div>
                    <span className="panelMetaKey">Children:</span>{" "}
                    {selectedNode.childrenIds.length}
                  </div>
                </div>

                <label className="field">
                  <span className="fieldLabel">Name</span>
                  <input
                    className="fieldInput"
                    value={isEditing ? draftName : selectedNode.name}
                    disabled={!isEditing}
                    autoFocus={isEditing}
                    onChange={(e) => setDraftName(e.target.value)}
                    onBlur={() => isEditing && commitRename()}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") commitRename();
                      if (e.key === "Escape") {
                        setEditingId(null);
                        setDraftName("");
                      }
                    }}
                  />
                </label>
                {isEditing && (
                  <div className="editHint">
                    Enter/Done — save, Esc — cancel
                  </div>
                )}
              </>
            ) : (
              <div className="panelHint">Click a node to edit</div>
            )}
          </div>
        </div>

        <div className="buttonsContainer">
          <button
            className="button"
            onClick={() => store.actions.addNode(selectedNode?.id ?? null)}
            type="button"
          >
            Add
          </button>
          <button
            className="button"
            onClick={() => {
              if (!selectedNode) return;
              if (isEditing) {
                commitRename();
              } else {
                setEditingId(selectedNode.id);
                setDraftName(selectedNode.name);
              }
            }}
            disabled={!selectedNode}
            type="button"
          >
            {isEditing ? "Done" : "Edit"}
          </button>
          <button
            className="button"
            onClick={() =>
              selectedNode && store.actions.removeNode(selectedNode.id)
            }
            disabled={!selectedNode}
            type="button"
          >
            Remove
          </button>
          <button
            className="button"
            onClick={() => {
              setEditingId(null);
              setDraftName("");
              store.actions.reset();
            }}
            type="button"
          >
            Reset
          </button>
        </div>
      </div>
    </div>
  );
};
