import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import type {
  Annotation,
  HighlightAnnotation,
  ShapeAnnotation,
  SignatureAnnotation,
  TextAnnotation,
} from "./types";

function hexToRgb(hex: string) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return rgb(0, 0, 0);
  return rgb(
    parseInt(result[1], 16) / 255,
    parseInt(result[2], 16) / 255,
    parseInt(result[3], 16) / 255
  );
}

async function embedSignature(
  pdfDoc: PDFDocument,
  page: ReturnType<PDFDocument["getPage"]>,
  ann: SignatureAnnotation,
  pageHeight: number
) {
  const imageBytes = await fetch(ann.dataUrl).then((r) => r.arrayBuffer());
  const isPng =
    ann.dataUrl.startsWith("data:image/png") ||
    ann.dataUrl.includes(";base64,iVBOR");
  const image = isPng
    ? await pdfDoc.embedPng(imageBytes)
    : await pdfDoc.embedJpg(imageBytes);

  page.drawImage(image, {
    x: ann.x,
    y: pageHeight - ann.y - ann.height,
    width: ann.width,
    height: ann.height,
  });
}

async function embedText(
  pdfDoc: PDFDocument,
  page: ReturnType<PDFDocument["getPage"]>,
  ann: TextAnnotation,
  pageHeight: number
) {
  let fontName = StandardFonts.Helvetica;
  if (ann.bold && ann.italic) fontName = StandardFonts.HelveticaBoldOblique;
  else if (ann.bold) fontName = StandardFonts.HelveticaBold;
  else if (ann.italic) fontName = StandardFonts.HelveticaOblique;
  const font = await pdfDoc.embedFont(fontName);
  const lines = ann.content.split("\n");
  lines.forEach((line, i) => {
    page.drawText(line, {
      x: ann.x,
      y: pageHeight - ann.y - ann.fontSize - i * ann.fontSize * 1.3,
      size: ann.fontSize,
      font,
      color: hexToRgb(ann.color),
    });
  });
}

function embedShape(
  page: ReturnType<PDFDocument["getPage"]>,
  ann: ShapeAnnotation,
  pageHeight: number
) {
  const color = hexToRgb(ann.color);
  const y = pageHeight - ann.y - ann.height;

  if (ann.shapeType === "rect") {
    page.drawRectangle({
      x: ann.x,
      y,
      width: ann.width,
      height: ann.height,
      borderColor: color,
      borderWidth: ann.strokeWidth,
      color: ann.fill ? hexToRgb(ann.fill) : undefined,
      opacity: ann.fill ? 0.3 : undefined,
    });
  } else if (ann.shapeType === "circle") {
    page.drawEllipse({
      x: ann.x + ann.width / 2,
      y: y + ann.height / 2,
      xScale: ann.width / 2,
      yScale: ann.height / 2,
      borderColor: color,
      borderWidth: ann.strokeWidth,
      color: ann.fill ? hexToRgb(ann.fill) : undefined,
      opacity: ann.fill ? 0.3 : undefined,
    });
  } else if (ann.shapeType === "line") {
    page.drawLine({
      start: { x: ann.x, y: pageHeight - ann.y },
      end: { x: ann.x + ann.width, y: pageHeight - ann.y - ann.height },
      color,
      thickness: ann.strokeWidth,
    });
  }
}

function embedHighlight(
  page: ReturnType<PDFDocument["getPage"]>,
  ann: HighlightAnnotation,
  pageHeight: number
) {
  const color = hexToRgb(ann.color);
  page.drawRectangle({
    x: ann.x,
    y: pageHeight - ann.y - ann.height,
    width: ann.width,
    height: ann.height,
    color,
    opacity: 0.35,
  });
}

export async function exportPdf(
  originalBytes: Uint8Array,
  annotations: Annotation[],
  pageOrder: number[],
  deletedPages: Set<number>,
  pageRotations: Record<number, number>
): Promise<Uint8Array> {
  const srcDoc = await PDFDocument.load(originalBytes);
  const outDoc = await PDFDocument.create();

  const visiblePages = pageOrder.filter((i) => !deletedPages.has(i));

  const copiedPages = await outDoc.copyPages(srcDoc, visiblePages);

  for (let orderIndex = 0; orderIndex < visiblePages.length; orderIndex++) {
    const originalPageIndex = visiblePages[orderIndex];
    const page = outDoc.addPage(copiedPages[orderIndex]);

    const rotation = pageRotations[originalPageIndex] ?? 0;
    if (rotation !== 0) {
      page.setRotation({ type: "degrees", angle: rotation } as Parameters<typeof page.setRotation>[0]);
    }

    const { height: pageHeight } = page.getSize();

    const pageAnnotations = annotations.filter(
      (a) => a.pageIndex === originalPageIndex
    );

    for (const ann of pageAnnotations) {
      if (ann.type === "signature") {
        await embedSignature(outDoc, page, ann, pageHeight);
      } else if (ann.type === "text") {
        await embedText(outDoc, page, ann, pageHeight);
      } else if (ann.type === "shape") {
        embedShape(page, ann, pageHeight);
      } else if (ann.type === "highlight") {
        embedHighlight(page, ann, pageHeight);
      }
    }
  }

  return outDoc.save();
}

export function downloadBytes(bytes: Uint8Array, fileName: string) {
  const blob = new Blob([bytes as BlobPart], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName.replace(/\.pdf$/i, "") + "_edited.pdf";
  a.click();
  URL.revokeObjectURL(url);
}
