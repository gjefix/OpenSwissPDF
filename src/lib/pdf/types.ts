export type SignatureAnnotation = {
  type: "signature";
  id: string;
  pageIndex: number;
  x: number;
  y: number;
  width: number;
  height: number;
  dataUrl: string;
};

export type TextAnnotation = {
  type: "text";
  id: string;
  pageIndex: number;
  x: number;
  y: number;
  content: string;
  fontSize: number;
  fontFamily: string;
  color: string;
  bold?: boolean;
  italic?: boolean;
};

export type ShapeAnnotation = {
  type: "shape";
  id: string;
  pageIndex: number;
  x: number;
  y: number;
  width: number;
  height: number;
  shapeType: "rect" | "circle" | "line";
  color: string;
  fill?: string;
  strokeWidth: number;
};

export type HighlightAnnotation = {
  type: "highlight";
  id: string;
  pageIndex: number;
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
};

export type Annotation =
  | SignatureAnnotation
  | TextAnnotation
  | ShapeAnnotation
  | HighlightAnnotation;

export type PageOperation = {
  type: "rotate";
  pageIndex: number;
  degrees: 90 | 180 | 270;
};

export type PdfEditorState = {
  originalBytes: Uint8Array | null;
  fileName: string;
  pageCount: number;
  pageOrder: number[];
  deletedPages: Set<number>;
  pageRotations: Record<number, number>;
  annotations: Annotation[];
  activePageIndex: number;
};

export type EditorTool =
  | "select"
  | "signature"
  | "text"
  | "shape-rect"
  | "shape-circle"
  | "shape-line"
  | "highlight"
  | "pages";
