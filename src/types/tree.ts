
export type ID = string | number;

export interface Item {
    id: ID;
    parent: ID | null;
    label: string;
    [key: string]: any;
}


export interface TreeNode extends Item {
    path: string[];
    hasChildren?: boolean;
    rowNumber?: number;
}
