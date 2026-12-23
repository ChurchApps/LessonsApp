import type { FeedActionInterface, FeedFileInterface, FeedSectionInterface } from "./interfaces";

export const mediaKind = (action: FeedActionInterface) => fileKind(action.files?.[0]);

// The images and videos of a slide set, in order. Other files have no preview to step to.
export const previewFiles = (action: FeedActionInterface) => (action.files || []).filter(file => ["image", "video"].includes(fileKind(file)));

export function countLabel(files: FeedFileInterface[]) {
  if (files.length < 2) return "";
  return files.length + (files.every(file => fileKind(file) === "image") ? " slides" : " items");
}

export function fileKind(file?: FeedFileInterface) {
  if (!file?.url && !file?.streamUrl) return "missing";
  const path = (file.url || "").split(/[?#]/)[0];
  const type = file.fileType || "";
  const image = type.startsWith("image/") || /\.(png|jpe?g|webp|gif)$/i.test(path);
  const video = type.startsWith("video/") || !!file.streamUrl || /\.(mp4|webm|mov)$/i.test(path);
  if (image && video) return "file";
  return image ? "image" : video ? "video" : "file";
}

// Navigation and emphasis are projections. Always render the original section and action arrays.
export function lessonPresentation(sections: FeedSectionInterface[] = []) {
  const populated = sections.map((section, index) => ({ section, index }))
    .filter(({ section }) => section.actions?.length || section.materials);
  const section = populated.length === 1 ? populated[0].section : undefined;
  const [first, ...rest] = section?.actions ?? [];
  const emphasize = !section?.materials && first?.actionType === "play" && first.files?.length === 1
    && !first.files[0].loop && ["image", "video"].includes(mediaKind(first))
    && rest.every(action => action.actionType === "note" || action.actionType === "say");
  return { navigation: populated.length > 1 ? populated : [], emphasized: emphasize ? first : undefined };
}
