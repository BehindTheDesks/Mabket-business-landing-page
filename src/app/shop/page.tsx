import { Metadata } from "next";
import ShopperLanding from "../../component/ShopperLanding";

const title = "Shop with MABKET | Watch it. Love it. Buy it.";
const description =
  "Scroll short videos from trusted local vendors and buy straight from the reel. Chat with sellers, pay safely and track every order in the free Mabket app.";

// Its own title, description and link-preview card; the preview image is ./opengraph-image.tsx
export const metadata: Metadata = {
  title,
  description,
  keywords: ["Mabket", "shop local", "shoppable videos", "reels", "online shopping Nigeria", "local vendors", "shopping app"],
  alternates: { canonical: "/shop" },
  openGraph: { title, description, url: "/shop", siteName: "MABKET", type: "website" },
  twitter: { card: "summary_large_image", title, description },
};

export default function ShopPage() {
  return <ShopperLanding />;
}
