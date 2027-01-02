// Islam View: the stories of Islam as scenes that surround the visitor, at view.islam.museum, kept, built and deployed in a
// repository of its own (amado2k5/view-islam). The museum links to it from the header (a button beside Egypt, and the menu
// Explore), the footer, and one banner on the landing page right below the doors, above the banner of the future museum
// (founder's instructions, 2 January 2027). The address and the switch are written here and nowhere else. Each of the seven
// languages has its own front door there: /<lang>/.
// Set the switch to false to take all of them off again.
export const VIEW_MUSEUM = "https://view.islam.museum/";
export const VIEW_MUSEUM_IS_LIVE = true;
export const viewFor = (lang: string) => `${VIEW_MUSEUM}${lang}/`;
