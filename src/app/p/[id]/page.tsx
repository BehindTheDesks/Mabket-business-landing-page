import type { Metadata } from "next";
import SharePreview from "../../../component/SharePreview";
import { getProduct } from "../../../utils/marketplace";
import { NOT_AVAILABLE, shareMetadata } from "../../../utils/shareMetadata";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProduct((await params).id);
  return shareMetadata(
    product && {
      title: `${product.title} · ${product.price} | MABKET`,
      description: `From ${product.shop} on Mabket. ${product.description ?? ""}`.trim(),
      image: product.photo ?? product.videoThumbnail,
    },
  );
}

export default async function SharedProductPage({ params }: Props) {
  const product = await getProduct((await params).id);
  if (!product) return <SharePreview {...NOT_AVAILABLE} />;
  return (
    <SharePreview
      label="Product"
      title={product.title}
      price={product.price}
      subtitle={`From ${product.shop}`}
      image={product.photo ?? product.videoThumbnail}
    />
  );
}
