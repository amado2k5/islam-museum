// Outward links shared across the site: the Shopify gift shop, the donation options, the podcast platforms, and the museum's own music.
// Add any new outward platform or show link HERE only — components import from this module and never hard-code these URLs.
export const SHOP = "https://shop.islam.museum/";
// The shop in the visitor's language: Shopify serves every published language at /<lang> on the same
// domain (English is the default and lives at the root). Every shop link on the site goes through here.
export const shopForLang = (lang: string): string => (lang === "en" ? SHOP : `${SHOP}${lang}/`);
export const PATREON = "https://www.patreon.com/14118699/join";
export const PAYPAL = "https://www.paypal.com/donate/?business=KHXBWQAVZK3VE&no_recurring=0&item_name=Support+islam.museum%21+An+ad-free%2C+open-source+archive+mapping+14+centuries+of+Islamic+history%2C+figures%2C+and+heritage.&currency_code=CAD";
export const LAUNCHGOOD = "https://www.launchgood.com/v4/campaign/build_the_worlds_first_open_digital_museum_of_islam_islammuseum?src=1096683";
export const GITHUB_SPONSORS = "https://github.com/sponsors/amado2k5";
export const RAISELY = "https://build-islam-museum.raiselysite.com";
export const GOFUNDME = "https://www.gofundme.com/f/help-keep-islammuseum-free-for-everyone";
export const BUYMEACOFFEE = "https://buymeacoffee.com/islammuseum";

// Podcast: "Hudhud's Story Time" (English) and «وقت حكايات هدهد» (Arabic), the Kids' Wing story podcasts.
// New platforms or shows are added HERE only; the footer and any listen row import from this list.
export const APPLE_PODCASTS = "https://podcasts.apple.com/us/podcast/hudhuds-story-time/id6837007282";
export const SPOTIFY = "https://open.spotify.com/show/33hhSGkhTtqtaJvUUOdtne";
export const YOUTUBE_PLAYLIST_EN = "https://www.youtube.com/playlist?list=PLWNwHwKNZ720";
export const YOUTUBE_PLAYLIST_AR = "https://www.youtube.com/playlist?list=PLV0b2zKGW6I8";
export const PODCAST_FEED_EN = "https://islam.museum/podcast/feed.xml";
export const PODCAST_FEED_AR = "https://islam.museum/podcast/feed-ar.xml";

// Music: "Voices of the Museum", the museum's own six-track album, on SoundCloud.
export const SOUNDCLOUD = "https://soundcloud.com/islam-museum/sets/voices-of-the-museum";
