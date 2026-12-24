import { SITE_URL, SeoHelper } from "./SeoHelper";

export const DEFAULT_DESCRIPTION = "Browse 1,100+ free Bible lessons for preschool, elementary, youth groups and adults. Find Sunday school videos, printable activities and leader guides.";

export class MetaHelper {
  static getMetaData = (title?: string, description?: string, ogImage?: string, ogDescription?: string, path?: string) => {
    title = title ? SeoHelper.cleanName(title).replace(/ :/g, ":") : "Free Sunday School Lessons & Church Curriculum | Lessons.church";
    if (!description) description = DEFAULT_DESCRIPTION;

    if (!ogImage) ogImage = "/images/og-image.png";
    if (!ogDescription) ogDescription = description;
    const url = SITE_URL + (path || "");

    return {
      metadataBase: new URL(SITE_URL),
      title,
      description,
      robots: { "max-image-preview": "large" as const },
      openGraph: {
        title,
        description: ogDescription,
        url,
        images: [ogImage],
        type: "website",
        siteName: "Lessons.church",
        locale: "en_US"
      },
      twitter: {
        card: "summary_large_image",
        title,
        description: ogDescription,
        images: [ogImage]
      },
      alternates: { canonical: url }
    };
  };
}
