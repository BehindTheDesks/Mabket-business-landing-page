// Lets iOS open shared mabket.app links in the Mabket shopper app (associatedDomains in its app.json).
// Only the shopper app's share paths: everything else on the site stays in the browser.
export const dynamic = "force-static";

export function GET() {
  return Response.json({
    applinks: {
      details: [
        {
          appIDs: ["S6V5P453KW.com.mabketbusiness.mabketuser"],
          components: ["/p/*", "/r/*", "/s/*", "/u/*"].map((path) => ({ "/": path })),
        },
      ],
    },
  });
}
