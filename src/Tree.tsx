import "./App.css";
import { Fragment } from "react/jsx-runtime";
interface TreeNode {
  name: string;
  id: number;
  children: TreeNode[];
}
interface TreeProps {
  tree: TreeNode[];
  depth?: number;
  onNodeClick: (id: number) => void;
}

export const Tree = ({ tree, depth = 0, onNodeClick }: TreeProps) => {
  return (
    <div className="tree">
      {tree.map((node) => {
        if (node.children.length > 0) {
          return (
            <Fragment key={node.id}>
              <button
                className="node"
                style={{ marginLeft: `${8 * depth}px` }}
                onClick={() => onNodeClick(node.id)}
              >
                {node.name}
              </button>
              <Tree
                depth={depth + 2}
                tree={node.children}
                onNodeClick={onNodeClick}
              />
            </Fragment>
          );
        }
        return (
          <button
            className="node"
            style={{ marginLeft: `${8 * depth}px` }}
            key={node.id}
            onClick={() => onNodeClick(node.id)}
          >
            {node.name}
          </button>
        );
      })}
    </div>
  );
};
