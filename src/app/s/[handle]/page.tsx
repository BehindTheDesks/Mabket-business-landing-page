import type { Metadata } from "next";
import SharePreview from "../../../component/SharePreview";
import { getShop } from "../../../utils/marketplace";
import { NOT_AVAILABLE, shareMetadata } from "../../../utils/shareMetadata";

type Props = { params: Promise<{ handle: string }> };

const handleOf = async (params: Props["params"]) => decodeURIComponent((await params).handle);
const productsText = (n: number) => `${n} product${n === 1 ? "" : "s"}`;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const shop = await getShop(await handleOf(params));
  return shareMetadata(
    shop && {
      title: `${shop.name} (@${shop.handle}) | MABKET`,
      description: `Shop ${shop.name} on Mabket: ${productsText(shop.productCount)}${shop.location ? ` · ${shop.location}` : ""}.`,
      image: shop.cover ?? shop.logo,
    },
  );
}

export default async function SharedShopPage({ params }: Props) {
  const shop = await getShop(await handleOf(params));
  if (!shop) return <SharePreview {...NOT_AVAILABLE} />;
  return (
    <SharePreview
      label="Shop"
      title={shop.name}
      subtitle={[`@${shop.handle}`, productsText(shop.productCount), shop.location].filter(Boolean).join(" · ")}
      image={shop.logo ?? shop.cover}
      round={!!shop.logo}
    />
  );
}
