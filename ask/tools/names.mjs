// Names people use for a card that the card itself does not carry. A reader asks for "the first caliph" or "the night
// journey", not for a record's title. One line per card; the index builder stops if a card named here does not exist.
export const NAMES = {
  "theory/theory": ["theory of islam", "the theory of islam"],
  "person/muhammad": ["prophet", "the prophet", "messenger of god", "messenger of allah", "prophet muhammad", "rasulullah", "muhammad", "last prophet", "final prophet", "seal of the prophets", "founder of islam"],
  "person/abu-bakr": ["first caliph", "1st caliph", "first caliph of islam", "abu bakr", "first leader after the prophet"],
  "person/umar-ibn-al-khattab": ["second caliph", "2nd caliph", "umar", "caliph umar"],
  "person/uthman-ibn-affan": ["third caliph", "3rd caliph", "uthman", "caliph uthman"],
  "person/ali-ibn-abi-talib": ["fourth caliph", "4th caliph", "ali", "caliph ali", "imam ali"],
  "event/isra-and-miraj": ["night journey", "ascension", "miraj", "isra", "isra and miraj"],
  "concept/islam-din": ["islam", "religion of islam", "islamic religion"],
  "polity/abbasid-caliphate": ["abbasids", "abbasid", "abbasid dynasty", "abbasid empire"],
  "polity/umayyad-caliphate": ["umayyads", "umayyad", "umayyad dynasty", "umayyad empire"],
  "polity/fatimid-caliphate": ["fatimids", "fatimid", "fatimid dynasty", "fatimid empire"],
  "polity/ottoman-empire": ["ottomans", "ottoman", "ottoman caliphate", "ottoman turks"],
  "polity/mughal-empire": ["mughals", "mughal", "moghuls", "mughal dynasty"],
  "polity/mamluk-sultanate": ["mamluks", "mamluk"],
  "building/bayt-al-hikma": ["house of wisdom", "bayt al-hikma", "baghdad house of wisdom"],
  "practice/laylat-al-qadr": ["laylat al-qadr", "night of power", "night of decree", "night of destiny"],
};
