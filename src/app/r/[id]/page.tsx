import type { Metadata } from "next";
import SharePreview from "../../../component/SharePreview";
import { getProduct } from "../../../utils/marketplace";
import { NOT_AVAILABLE, shareMetadata } from "../../../utils/shareMetadata";

type Props = { params: Promise<{ id: string }> };

// A reel is its product's video, so the link carries the product's id
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProduct((await params).id);
  return shareMetadata(
    product && {
      title: `${product.title} · Watch on MABKET`,
      description: `${product.price} from ${product.shop}. Watch the reel and shop it on Mabket.`,
      image: product.videoThumbnail ?? product.photo,
    },
  );
}

export default async function SharedReelPage({ params }: Props) {
  const product = await getProduct((await params).id);
  if (!product) return <SharePreview {...NOT_AVAILABLE} />;
  return (
    <SharePreview
      label="▶ Reel"
      title={product.title}
      price={product.price}
      subtitle={`Watch ${product.shop}'s reel and shop it in the app.`}
      image={product.videoThumbnail ?? product.photo}
    />
  );
}
