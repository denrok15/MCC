export type NodeId = number;

export interface TreeNode {
  id: NodeId;
  name: string;
  parentId: NodeId | null;
  childrenIds: NodeId[];
}

export interface TreeState {
  nodes: Record<NodeId, TreeNode>;
  rootIds: NodeId[];
  selectedId: NodeId | null;
  nextId: NodeId;
}

