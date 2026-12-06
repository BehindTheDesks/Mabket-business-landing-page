import type { Metadata } from "next";

type ShareItem = { title: string; description: string; image?: string | null };

const GONE: ShareItem = { title: "Not available | MABKET", description: "Discover more from trusted local vendors on Mabket." };

/** Title, description and the link-preview card (WhatsApp, X, iMessage…) for a shared-link page */
export function shareMetadata(item: ShareItem | null): Metadata {
  const { title, description, image } = item ?? GONE;
  const images = image ? [{ url: image }] : undefined;
  return {
    title,
    description,
    openGraph: { title, description, images, siteName: "MABKET" },
    twitter: { card: image ? "summary_large_image" : "summary", title, description, images: image ? [image] : undefined },
  };
}

export const NOT_AVAILABLE = {
  label: "Oops",
  title: "This isn't available any more",
  subtitle: "But there's plenty more to discover from local vendors on Mabket.",
};
