// Every pack at once, for the index builder, the tests and the Worker. The page loads only the ones it needs (ui/app.js).
import ar from "./ar.js"; import en from "./en.js"; import es from "./es.js"; import fr from "./fr.js"; import id from "./id.js"; import tr from "./tr.js"; import ur from "./ur.js";
export { LANGS, RTL, detect, languageOf } from "./list.js";
export const PACKS = { ar, en, ur, fr, es, tr, id };
