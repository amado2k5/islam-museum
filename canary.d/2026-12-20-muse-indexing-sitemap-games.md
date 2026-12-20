### Fixed
- Search engines are now handed sitemaps that match the pages meant to be indexed: the graph explorer, its views and workbench, and the Timeline Explorer's front page and guide join the museum sitemap (their noindex neighbours stay out), and the games sitemap names the nine real game addresses instead of the root stub and a /five/ address that never existed.
- The nine games and DIVE no longer tell search engines to ignore them: each page carries its own title, description and canonical address, so Google and Bing can index the games themselves beside the museum's games page.

### Tests
- New sitemap-filter tests hold both directions (indexable landings in, noindex utility routes out), and the games host test now pins the exact nine sitemap addresses.
