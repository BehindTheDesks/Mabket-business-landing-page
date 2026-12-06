import { Metadata } from "next";
import ShopperLanding from "../../component/ShopperLanding";

export const metadata: Metadata = {
  title: "Mabket | Shop from trusted local vendors",
  description: "Discover local businesses, chat with sellers, pay safely and track every order — all in the Mabket app.",
};

export default function ShopPage() {
  return <ShopperLanding />;
}
