// Lets Android open shared mabket.app links in the Mabket shopper app (intentFilters in its app.json).
// TODO: add the SHA-256 of the Play app signing certificate (Play Console → Setup → App signing).
// Until then Android shows links in the browser, which still offers the store buttons.
const SHOPPER_ANDROID_SHA256: string[] = [];

export const dynamic = "force-static";

export function GET() {
  if (!SHOPPER_ANDROID_SHA256.length) return Response.json([]);
  return Response.json([
    {
      relation: ["delegate_permission/common.handle_all_urls"],
      target: {
        namespace: "android_app",
        package_name: "com.mabketbusiness.mabketuser",
        sha256_cert_fingerprints: ["94:1A:C6:C4:2F:FA:9F:03:D9:07:BE:6E:F3:22:84:9B:D7:9B:CD:90:08:B4:0E:3B:6F:7F:FA:45:C0:81:9D:90"],
      },
    },
  ]);
}
