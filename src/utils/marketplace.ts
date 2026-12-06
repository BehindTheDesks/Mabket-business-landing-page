import { cache } from "react";
import { createClient } from "@supabase/supabase-js";

/**
 * Read-only access to the marketplace database (a different Supabase project from the waitlist one in
 * supabase.ts), for the shared-link pages. Only the public views are read: public_products and
 * public_profiles are open to anyone; shopper profiles are not, so /u pages show just the username.
 * Server-only: these env vars have no NEXT_PUBLIC_ prefix.
 */
const url = process.env.MARKETPLACE_SUPABASE_URL;
const key = process.env.MARKETPLACE_SUPABASE_ANON_KEY;
const db = url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ON_SALE = ["visible", "low_in_stock"];

const formatPrice = (amount: number, currency: string | null) => {
  try {
    return new Intl.NumberFormat("en-NG", { style: "currency", currency: currency || "NGN", maximumFractionDigits: 0 }).format(amount);
  } catch {
    return `${currency ?? "₦"} ${amount.toLocaleString()}`;
  }
};

const muxThumbnail = (playbackId: string) => `https://image.mux.com/${playbackId}/thumbnail.jpg?width=1200`;

export type SharedProduct = {
  title: string;
  description: string | null;
  price: string;
  shop: string;
  photo: string | null;
  videoThumbnail: string | null;
};

type ProductRow = {
  title: string;
  description: string | null;
  selling_price: number;
  images: string[] | null;
  video_status: string | null;
  video_playback_id: string | null;
  profile: { business_name: string | null; currency: string | null } | null;
  product_variants: { price_modifier: number }[] | null;
};

/** A product on sale, or null (unknown id, not on sale, or the database isn't configured) */
export const getProduct = cache(async (id: string): Promise<SharedProduct | null> => {
  if (!db || !UUID.test(id)) return null;
  const { data, error } = await db
    .from("public_products")
    .select("title, description, selling_price, images, video_status, video_playback_id, profile, product_variants")
    .eq("id", id)
    .in("status", ON_SALE)
    .maybeSingle<ProductRow>();
  if (error) console.error("Shared product not loaded", error.message);
  if (!data) return null;

  // Same rule as the app: an option's price_modifier is its full price, zero means it has none of its own
  const prices = (data.product_variants ?? []).map((v) => Number(v.price_modifier)).filter((n) => n > 0);
  if (!prices.length) prices.push(Number(data.selling_price));
  const [low, high] = [Math.min(...prices), Math.max(...prices)];
  const currency = data.profile?.currency ?? null;

  return {
    title: data.title,
    description: data.description,
    price: low === high ? formatPrice(low, currency) : `${formatPrice(low, currency)} – ${formatPrice(high, currency)}`,
    shop: data.profile?.business_name || "a Mabket vendor",
    photo: data.images?.find(Boolean) ?? null,
    videoThumbnail: data.video_status === "ready" && data.video_playback_id ? muxThumbnail(data.video_playback_id) : null,
  };
});

export type SharedShop = {
  name: string;
  handle: string;
  logo: string | null;
  location: string;
  productCount: number;
  cover: string | null;
};

/** A shop by its store id (or profile id, for shops without one), or null */
export const getShop = cache(async (handle: string): Promise<SharedShop | null> => {
  if (!db || !handle || handle.length > 100) return null;
  const { data: shop, error } = await db
    .from("public_profiles")
    .select("id, business_name, store_id, logo_url, address, country")
    .eq(UUID.test(handle) ? "id" : "store_id", handle)
    .limit(1)
    .maybeSingle();
  if (error) console.error("Shared shop not loaded", error.message);
  if (!shop) return null;

  // Its newest product on sale, for the preview image and the product count
  const { data: newest, count } = await db
    .from("public_products")
    .select("images, video_playback_id", { count: "exact" })
    .eq("profile_id", shop.id)
    .in("status", ON_SALE)
    .order("created_at", { ascending: false })
    .limit(1);
  const first = newest?.[0] as { images: string[] | null; video_playback_id: string | null } | undefined;

  return {
    name: shop.business_name || "Mabket vendor",
    handle: shop.store_id ?? handle,
    logo: shop.logo_url,
    location: [shop.address, shop.country].filter(Boolean).join(", "),
    productCount: count ?? 0,
    cover: first?.images?.find(Boolean) ?? (first?.video_playback_id ? muxThumbnail(first.video_playback_id) : null),
  };
});
