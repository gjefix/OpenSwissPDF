"use client";

import { useCallback } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Trash2, RotateCw, GripVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useEditorStore } from "@/lib/pdf/editor-store";
import { PdfPageCanvas } from "./pdf-page-canvas";

function SortableThumb({
  pageIndex,
  orderIndex,
  isActive,
  isDeleted,
}: {
  pageIndex: number;
  orderIndex: number;
  isActive: boolean;
  isDeleted: boolean;
}) {
  const { setActivePage, deletePage, restorePage, rotatePage } =
    useEditorStore();
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: pageIndex });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "group relative flex cursor-pointer flex-col items-center gap-1 rounded-lg border p-1.5 transition-colors",
        isActive && !isDeleted && "border-primary bg-primary/5",
        isDeleted && "opacity-40",
        !isActive && !isDeleted && "border-transparent hover:border-border"
      )}
      onClick={() => !isDeleted && setActivePage(pageIndex)}
    >
      <div
        {...attributes}
        {...listeners}
        className="absolute left-1 top-1 cursor-grab opacity-0 group-hover:opacity-60 active:cursor-grabbing"
      >
        <GripVertical className="size-3" />
      </div>

      <div className="overflow-hidden rounded border bg-white shadow-sm">
        <PdfPageCanvas pageIndex={pageIndex} width={80} />
      </div>

      <span className="text-xs text-muted-foreground">{orderIndex + 1}</span>

      <div className="absolute right-1 top-1 flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
        <Button
          variant="ghost"
          size="icon-xs"
          onClick={(e) => {
            e.stopPropagation();
            rotatePage(pageIndex);
          }}
          title="Rotation"
        >
          <RotateCw className="size-3" />
        </Button>
        <Button
          variant="ghost"
          size="icon-xs"
          onClick={(e) => {
            e.stopPropagation();
            if (isDeleted) restorePage(pageIndex); else deletePage(pageIndex);
          }}
          title={isDeleted ? "Restaurer" : "Supprimer"}
        >
          <Trash2 className={cn("size-3", isDeleted && "text-green-500")} />
        </Button>
      </div>
    </div>
  );
}

export function PageThumbnails() {
  const { pageOrder, deletedPages, activePageIndex, reorderPages } =
    useEditorStore();

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      if (over && active.id !== over.id) {
        const oldIndex = pageOrder.indexOf(active.id as number);
        const newIndex = pageOrder.indexOf(over.id as number);
        reorderPages(arrayMove(pageOrder, oldIndex, newIndex));
      }
    },
    [pageOrder, reorderPages]
  );

  return (
    <div className="flex w-24 flex-col gap-1 overflow-y-auto border-r bg-muted/30 py-3 px-2">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={pageOrder} strategy={verticalListSortingStrategy}>
          {pageOrder.map((pageIndex, orderIndex) => (
            <SortableThumb
              key={pageIndex}
              pageIndex={pageIndex}
              orderIndex={orderIndex}
              isActive={pageIndex === activePageIndex}
              isDeleted={deletedPages.has(pageIndex)}
            />
          ))}
        </SortableContext>
      </DndContext>
    </div>
  );
}
