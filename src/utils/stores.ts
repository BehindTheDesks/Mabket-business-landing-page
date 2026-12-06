// The Mabket shopper app in each store. Android link is derived from the app's package id.
export const SHOPPER_IOS = "https://apps.apple.com/ng/app/mabket-user/id6819374740";
export const SHOPPER_ANDROID = "https://play.google.com/store/apps/details?id=com.mabketbusiness.mabketuser";

// iPadOS reports itself as a Mac, so also treat a touch-capable "Mac" as iOS.
export function storeForDevice(): string | null {
  const ua = navigator.userAgent;
  if (/iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return SHOPPER_IOS;
  if (/Android/.test(ua)) return SHOPPER_ANDROID;
  return null;
}
