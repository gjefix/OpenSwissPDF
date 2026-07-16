"use client";

import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import type { Annotation, EditorTool, PdfEditorState } from "./types";

type EditorActions = {
  loadPdf: (bytes: Uint8Array, fileName: string, pageCount: number) => void;
  setActivePage: (index: number) => void;
  setActiveTool: (tool: EditorTool) => void;
  addAnnotation: (annotation: Annotation) => void;
  removeAnnotation: (id: string) => void;
  updateAnnotation: (id: string, partial: Partial<Annotation>) => void;
  deletePage: (pageIndex: number) => void;
  restorePage: (pageIndex: number) => void;
  reorderPages: (newOrder: number[]) => void;
  rotatePage: (pageIndex: number) => void;
  reset: () => void;
};

type EditorStore = PdfEditorState & {
  activeTool: EditorTool;
} & EditorActions;

const initialState: PdfEditorState & { activeTool: EditorTool } = {
  originalBytes: null,
  fileName: "",
  pageCount: 0,
  pageOrder: [],
  deletedPages: new Set(),
  pageRotations: {},
  annotations: [],
  activePageIndex: 0,
  activeTool: "select",
};

export const useEditorStore = create<EditorStore>()(
  immer((set) => ({
    ...initialState,

    loadPdf: (bytes, fileName, pageCount) =>
      set((state) => {
        state.originalBytes = bytes;
        state.fileName = fileName;
        state.pageCount = pageCount;
        state.pageOrder = Array.from({ length: pageCount }, (_, i) => i);
        state.deletedPages = new Set();
        state.pageRotations = {};
        state.annotations = [];
        state.activePageIndex = 0;
        state.activeTool = "select";
      }),

    setActivePage: (index) =>
      set((state) => {
        state.activePageIndex = index;
      }),

    setActiveTool: (tool) =>
      set((state) => {
        state.activeTool = tool;
      }),

    addAnnotation: (annotation) =>
      set((state) => {
        state.annotations.push(annotation);
      }),

    removeAnnotation: (id) =>
      set((state) => {
        state.annotations = state.annotations.filter((a) => a.id !== id);
      }),

    updateAnnotation: (id, partial) =>
      set((state) => {
        const index = state.annotations.findIndex((a) => a.id === id);
        if (index !== -1) {
          Object.assign(state.annotations[index], partial);
        }
      }),

    deletePage: (pageIndex) =>
      set((state) => {
        state.deletedPages.add(pageIndex);
      }),

    restorePage: (pageIndex) =>
      set((state) => {
        state.deletedPages.delete(pageIndex);
      }),

    reorderPages: (newOrder) =>
      set((state) => {
        state.pageOrder = newOrder;
      }),

    rotatePage: (pageIndex) =>
      set((state) => {
        const current = state.pageRotations[pageIndex] ?? 0;
        state.pageRotations[pageIndex] = (current + 90) % 360;
      }),

    reset: () => set(() => ({ ...initialState })),
  }))
);
