const metadata = require("./openGraph");

describe("Page metadata", () => {
    describe("when fetching a page", () => {
        const url = "https://example.test/article";

        afterEach(() => jest.restoreAllMocks());

        describe("given Open Graph tags and a valid image", () => {
            it("returns the published metadata", async () => {
                const image = "https://example.test/cover.png";
                servePage(`<title>Fallback</title>
                    <meta property="og:title" content="An article">
                    <meta property="og:title" content="Duplicate">
                    <meta property="og:url" content="${url}/canonical">
                    <meta property="og:description" content="One &amp; two">
                    <meta property="og:image" content="${image}">`, image);

                const result = await metadata.fetch(url);

                expect(result).toEqual({
                    url: `${url}/canonical`, title: "An article", description: "One & two", image,
                });
            });
        });

        describe("given a page without Open Graph tags", () => {
            it("uses the requested URL and the title from the head", async () => {
                servePage("<title>One &amp; two</title><body><title>Body title</title></body>");

                const result = await metadata.fetch(url);

                expect(result).toEqual({ url, title: "One & two", description: undefined, image: null });
            });
        });

        describe("given an empty page", () => {
            it("returns only the requested URL", async () => {
                servePage("");

                const result = await metadata.fetch(url);

                expect(result).toStrictEqual({ url });
            });
        });

        function servePage(html, image) {
            jest.spyOn(globalThis, "fetch").mockImplementation(async (requestedUrl) => {
                if (requestedUrl === url) return new Response(html);
                if (image && requestedUrl === image) {
                    return new Response(null, { headers: { "content-type": "image/png" } });
                }
                throw new Error(`Unexpected URL: ${requestedUrl}`);
            });
        }
    });
});
