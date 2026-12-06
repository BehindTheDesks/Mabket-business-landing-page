import type { Metadata } from "next";
import SharePreview from "../../../component/SharePreview";
import { NOT_AVAILABLE, shareMetadata } from "../../../utils/shareMetadata";

type Props = { params: Promise<{ username: string }> };

// Shopper profiles are private to signed-in shoppers, so this page only repeats the username from the link
const usernameOf = async (params: Props["params"]) => {
  const name = decodeURIComponent((await params).username);
  // Same rule as the database (shoppers.username check)
  return /^[a-z0-9._]{3,20}$/.test(name) ? name : null;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const username = await usernameOf(params);
  return shareMetadata(
    username && {
      title: `@${username} on MABKET`,
      description: `Add @${username} on Mabket to share finds and shop together.`,
    },
  );
}

export default async function SharedShopperPage({ params }: Props) {
  const username = await usernameOf(params);
  if (!username) return <SharePreview {...NOT_AVAILABLE} />;
  return <SharePreview label="Shopper" title={`@${username}`} subtitle="Add them on Mabket to share finds and shop together." />;
}
