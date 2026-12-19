import type { FeedActionInterface, FeedSectionInterface } from "./interfaces";

export function mediaKind(action: FeedActionInterface) {
  const file = action.files?.[0];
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
