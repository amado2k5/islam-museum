// Only editions confirmed live belong here. See docs/books/course-book-links.md.
import { esc } from './render.mjs';

export const COURSE_BOOKS = {
  ISL101: { title: 'Islamic literacy and the map of the disciplines', author: 'Ahmed Abdel Aal', asin: 'B0HWLMMG5P' },
  QUR101: { title: "Qur'an I: text, structure, reading and translation", author: 'Ahmed Abdel Aal', asin: 'B0HWLKLYHG' },
  ARB101: {
    title: 'ARB101 Arabic I: Script, Sound, Reading, and Core Vocabulary',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/arb101-arabic-i/ebook/product-e7gj9jg.html'],
      ['paperback1', 'https://www.lulu.com/shop/ahmed-abdel-aal/arb101-arabic-i-volume-1/paperback/product-nvyjp68.html'],
      ['paperback2', 'https://www.lulu.com/shop/ahmed-abdel-aal/arb101-arabic-i-volume-2/paperback/product-kvqjp7d.html'],
    ],
  },
  ARB102: {
    title: 'ARB102 Arabic II — Complete course',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/arb102-arabic-ii-complete-course/ebook/product-v8ewpd2.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/arb102-arabic-ii-complete-course/paperback/product-95rwwe4.html'],
    ],
  },
  ETH101: {
    title: 'ETH101 Ethics, Character and Spiritual Literature',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/eth101-ethics-character-and-spiritual-literature/ebook/product-e7gqnj8.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/eth101-ethics-character-and-spiritual-literature/paperback/product-dy24ed7.html'],
    ],
  },
  FIQ101: {
    title: 'FIQ101 Fiqh I: Worship, Purification and Prayer',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/fiq101-fiqh-i-worship-purification-and-prayer/ebook/product-57mqdyk.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/fiq101-fiqh-i-worship-purification-and-prayer/paperback/product-dy24eg7.html'],
    ],
  },
  HAD101: {
    title: 'HAD101 Hadith I: Sunna, Collections, Isnad and Matn',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/had101-hadith-i-sunna-collections-isnad-matn/ebook/product-84gme6e.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/had101-hadith-i-sunna-collections-isnad-matn/paperback/product-q6mqeky.html'],
    ],
  },
  QUR102: {
    title: "QUR102 Qur'an II: Introductory Tafsir and Thematic Reading",
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/qur102-quran-ii-introductory-tafsir-and-thematic-reading/ebook/product-45z47kq.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/qur102-quran-ii-introductory-tafsir-and-thematic-reading/paperback/product-p6z4r28.html'],
    ],
  },
  SIR101: {
    title: 'SIR101 Seerah I: Sources, Arabia and the Makkan Period',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/sir101-seerah-i-sources-arabia-and-the-makkan-period/ebook/product-2mynkjy.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/sir101-seerah-i-sources-arabia-and-the-makkan-period/paperback/product-84gmv9v.html'],
    ],
  },
  SIR102: {
    title: 'SIR102 Seerah II: Madinan Period',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/sir102-seerah-ii-madinan-period/ebook/product-45z428w.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/sir102-seerah-ii-madinan-period/paperback/product-95r7yjn.html'],
    ],
  },
  SKL101: {
    title: 'SKL101 Learning and Research Skills',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/skl101-learning-and-research-skills/ebook/product-v8e26dm.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/skl101-learning-and-research-skills/paperback/product-m29ej87.html'],
    ],
  },
  THE101: {
    title: 'THE101 Islamic Beliefs I: Foundations and Terminology',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/the101-islamic-beliefs-i-foundations-and-terminology/ebook/product-v8e266m.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/the101-islamic-beliefs-i-foundations-and-terminology/paperback/product-rm72ddp.html'],
    ],
  },
  BRG001: {
    title: 'BRG001 Arabic Script and Pronunciation',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/brg001-arabic-script-and-pronunciation/ebook/product-q6m7y5z.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/brg001-arabic-script-and-pronunciation/paperback/product-7k25yew.html'],
    ],
  },
  BRG002: {
    title: 'BRG002 Reading and Note-Taking',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/brg002-reading-and-note-taking/ebook/product-gje5n4y.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/brg002-reading-and-note-taking/paperback/product-e7g2eqj.html'],
    ],
  },
  BRG003: {
    title: 'BRG003 Digital Literacy and Weighing Sources',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/brg003-digital-literacy-weighing-sources/ebook/product-yv4q76r.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/brg003-digital-literacy-weighing-sources/paperback/product-je48544.html'],
    ],
  },
  BRG004: {
    title: 'BRG004 Orientation to Islamic Terms',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/brg004-orientation-to-islamic-terms/ebook/product-q6m7ypg.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/brg004-orientation-to-islamic-terms/paperback/product-2myg2kp.html'],
    ],
  },
  ARB201: {
    title: 'ARB201 Arabic III',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/arb201-arabic-iii/ebook/product-zmqvmdq.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/arb201-arabic-iii/paperback/product-m29v2pn.html'],
    ],
  },
  BRG005: {
    title: 'BRG005 Academic Writing',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/brg005-academic-writing/ebook/product-57mn7gy.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/brg005-academic-writing/paperback/product-m29v2k6.html'],
    ],
  },
  BRG006: {
    title: 'BRG006 Mathematical Literacy Labs',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/brg006-mathematical-literacy-labs/ebook/product-gje5jpd.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/brg006-mathematical-literacy-labs/paperback/product-v8en8nw.html'],
    ],
  },
  ARB202: {
    title: 'ARB202 Arabic IV: Applied Syntax, Morphology and Reading',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/arb202-arabic-iv-applied-syntax-morphology-and-reading/ebook/product-45zen57.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/arb202-arabic-iv-applied-syntax-morphology-and-reading/paperback/product-p6zmke9.html'],
    ],
  },
  FIQ201: {
    title: 'FIQ201 Fiqh II',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/fiq201-fiqh-ii/ebook/product-e7g2p4n.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/fiq201-fiqh-ii/paperback/product-dy27ndr.html'],
    ],
  },
  FIQ202: {
    title: 'FIQ202 Fiqh III',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/fiq202-fiqh-iii/ebook/product-2mygvn5.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/fiq202-fiqh-iii/paperback/product-nvy5q59.html'],
    ],
  },
  HAD201: {
    title: 'HAD201 Hadith II: Terminology and the Methods of Transmission',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/had201-hadith-ii-terminology-and-the-methods-of-transmission/ebook/product-2my7gyw.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/had201-hadith-ii-terminology-and-the-methods-of-transmission/paperback/product-657e87g.html'],
    ],
  },
  HAD202: {
    title: 'HAD202 Hadith III: Narrator Studies and the Major Collections',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/had202-hadith-iii-narrator-studies-and-the-major-collections/ebook/product-q6m44yj.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/had202-hadith-iii-narrator-studies-and-the-major-collections/paperback/product-84g8845.html'],
    ],
  },
  HIS201: {
    title: 'HIS201 Islamic History I: The Caliphates and the Histories of the Regions',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/his201-islamic-history-i-the-caliphates-and-the-histories-of-the-regions/ebook/product-rm7q7yz.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/his201-islamic-history-i-the-caliphates-and-the-histories-of-the-regions/paperback/product-657e7pz.html'],
    ],
  },
  HIS202: {
    title: 'HIS202 Islamic History II: Medieval Societies and Exchanges',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/his202-islamic-history-ii-medieval-societies-and-exchanges/ebook/product-45zgpz4.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/his202-islamic-history-ii-medieval-societies-and-exchanges/paperback/product-57m5pkp.html'],
    ],
  },
  LOG201: {
    title: 'LOG201 Logic I: Argumentation and Reasoning',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/log201-logic-i-argumentation-and-reasoning/ebook/product-nvyyz9j.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/log201-logic-i-argumentation-and-reasoning/paperback/product-p6zz772.html'],
    ],
  },
  QUR201: {
    title: "QUR201 Qur'anic Sciences I: Revelation, Compilation and Context",
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/qur201-quranic-sciences-i-revelation-compilation-and-context/ebook/product-kvqqw7e.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/qur201-quranic-sciences-i-revelation-compilation-and-context/paperback/product-2myyqe2.html'],
    ],
  },
  QUR202: {
    title: "QUR202 Qur'anic Sciences II: Methods of Tafsir and an Overview of the Readings",
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/qur202-quranic-sciences-ii-methods-of-tafsir-and-an-overview-of-the-readings/ebook/product-v8eegk5.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/qur202-quranic-sciences-ii-methods-of-tafsir-and-an-overview-of-the-readings/paperback/product-nvyyzky.html'],
    ],
  },
  THE201: {
    title: 'THE201 Theology II: Sunni Traditions and Historical Debates',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/the201-theology-ii-sunni-traditions-and-historical-debates/ebook/product-yv445kr.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/the201-theology-ii-sunni-traditions-and-historical-debates/paperback/product-je44wd4.html'],
    ],
  },
  ARB301: {
    title: 'ARB301 Arabic V: Rhetoric, Semantics and Classical Literature',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/arb301-arabic-v-rhetoric-semantics-and-classical-literature/ebook/product-45zz9zk.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/arb301-arabic-v-rhetoric-semantics-and-classical-literature/paperback/product-45zz9gn.html'],
    ],
  },
  ARB302: {
    title: 'ARB302 Arabic VI: Advanced Text Seminar and Translation',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/arb302-arabic-vi-advanced-text-seminar-and-translation/ebook/product-dy226yk.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/arb302-arabic-vi-advanced-text-seminar-and-translation/paperback/product-nvyy9dr.html'],
    ],
  },
  ART301: {
    title: 'ART301 Islamic Art, Architecture and Material Culture',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/art301-islamic-art-architecture-and-material-culture/ebook/product-gjeepyj.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/art301-islamic-art-architecture-and-material-culture/paperback/product-kvqq6we.html'],
    ],
  },
  FIQ301: {
    title: 'FIQ301 Fiqh IV: Transactions, Property and Contracts',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/fiq301-fiqh-iv-transactions-property-and-contracts/ebook/product-e7gg6zj.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/fiq301-fiqh-iv-transactions-property-and-contracts/paperback/product-6577wzq.html'],
    ],
  },
  FIQ302: {
    title: 'FIQ302 Fiqh V: Family and Inheritance Studies',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/fiq302-fiqh-v-family-and-inheritance-studies/ebook/product-84ggdk6.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/fiq302-fiqh-v-family-and-inheritance-studies/paperback/product-p6zzn6q.html'],
    ],
  },
  HAD301: {
    title: 'HAD301 Hadith IV: Takhrij and Variant Reports',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/had301-hadith-iv-takhrij-and-variant-reports/ebook/product-gjee4yw.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/had301-hadith-iv-takhrij-and-variant-reports/paperback/product-84ggd64.html'],
    ],
  },
  HIS301: {
    title: 'HIS301 Intellectual History: Schools, Libraries and Transmission',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/his301-intellectual-history-schools-libraries-and-transmission/ebook/product-je44m8q.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/his301-intellectual-history-schools-libraries-and-transmission/paperback/product-gjee445.html'],
    ],
  },
  QUR301: {
    title: 'QUR301 Tafsir Seminar I: Selected Classical Texts',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/qur301-tafsir-seminar-i-selected-classical-texts/ebook/product-7k22d26.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/qur301-tafsir-seminar-i-selected-classical-texts/paperback/product-6577de2.html'],
    ],
  },
  SCI301: {
    title: 'SCI301 History of Science and Mathematics in Islamic Civilization',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/sci301-history-of-science-and-mathematics-in-islamic-civilization/ebook/product-q6mm894.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/sci301-history-of-science-and-mathematics-in-islamic-civilization/paperback/product-gjee4md.html'],
    ],
  },
  SOC301: {
    title: 'SOC301 Muslim Societies, Sociology and Diaspora Studies',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/soc301-muslim-societies-sociology-and-diaspora-studies/ebook/product-v8ee7ve.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/soc301-muslim-societies-sociology-and-diaspora-studies/paperback/product-84ggd2m.html'],
    ],
  },
  USL301: {
    title: 'USL301 Usul al-Fiqh I: Sources and Interpretive Principles',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/usl301-usul-al-fiqh-i-sources-and-interpretive-principles/ebook/product-nvyynv7.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/usl301-usul-al-fiqh-i-sources-and-interpretive-principles/paperback/product-57mmdrz.html'],
    ],
  },
  USL302: {
    title: 'USL302 Usul al-Fiqh II: Legal Maxims, Maqasid and Disagreement',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/usl302-usul-al-fiqh-ii-legal-maxims-maqasid-and-disagreement/ebook/product-m299ewd.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/usl302-usul-al-fiqh-ii-legal-maxims-maqasid-and-disagreement/paperback/product-e7ggqp5.html'],
    ],
  },
  ARB401: {
    title: 'ARB401 Arabic VII: Advanced Primary-Source Reading',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/arb401-arabic-vii-advanced-primary-source-reading/ebook/product-7k22zqp.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/arb401-arabic-vii-advanced-primary-source-reading/paperback/product-gjeezg6.html'],
    ],
  },
  CMP401: {
    title: 'CMP401 Comparative Religion and Interfaith Literacy',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed/cmp401-comparative-religion-and-interfaith-literacy/ebook/product-w4nngk7.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed/cmp401-comparative-religion-and-interfaith-literacy/paperback/product-kvqqgw2.html'],
    ],
  },
  ECO401: {
    title: 'ECO401 Economic Thought, Waqf and Islamic Finance Studies',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/eco401-economic-thought-waqf-and-islamic-finance-studies/ebook/product-m299ezg.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/eco401-economic-thought-waqf-and-islamic-finance-studies/paperback/product-dy22468.html'],
    ],
  },
  EDU401: {
    title: 'EDU401 Islamic Education, Pedagogy and Communication',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/edu401-islamic-education-pedagogy-and-communication/ebook/product-6577kwr.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/edu401-islamic-education-pedagogy-and-communication/paperback/product-p6zz4j9.html'],
    ],
  },
  ETH401: {
    title: 'ETH401 Contemporary Ethical Questions and Professional Boundaries',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/eth401-contemporary-ethical-questions-and-professional-boundaries/ebook/product-nvyynr4.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/eth401-contemporary-ethical-questions-and-professional-boundaries/paperback/product-v8ee27r.html'],
    ],
  },
  HAD401: {
    title: 'HAD401 Advanced Hadith Research Seminar',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/had401-advanced-hadith-research-seminar/ebook/product-w4nng89.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/had401-advanced-hadith-research-seminar/paperback/product-rm77kk7.html'],
    ],
  },
  HER401: {
    title: 'HER401 Manuscripts, Codicology and Digital Preservation',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/her401-manuscripts-codicology-and-digital-preservation/ebook/product-p6zz4qk.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/her401-manuscripts-codicology-and-digital-preservation/paperback/product-w4nng69.html'],
    ],
  },
  QUR401: {
    title: "QUR401 Advanced Qur'anic Interpretation Seminar",
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/qur401-advanced-quranic-interpretation-seminar/ebook/product-6577km7.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/qur401-advanced-quranic-interpretation-seminar/paperback/product-7k22zpv.html'],
    ],
  },
  RES401: {
    title: 'RES401 Research Methods I: Historiography and Qualitative Evidence',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/res401-research-methods-i-historiography-and-qualitative-evidence/ebook/product-p6zz42p.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/res401-research-methods-i-historiography-and-qualitative-evidence/paperback/product-6577kg7.html'],
    ],
  },
  RES402: {
    title: 'RES402 Research Methods II: Quantitative and Computational Humanities',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/res402-research-methods-ii-quantitative-and-computational-humanities/ebook/product-45zzenr.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/res402-research-methods-ii-quantitative-and-computational-humanities/paperback/product-6577847.html'],
    ],
  },
  THE401: {
    title: 'THE401 Philosophy, Kalam and Epistemology',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/the401-philosophy-kalam-and-epistemology/ebook/product-65778rw.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/the401-philosophy-kalam-and-epistemology/paperback/product-95rrvz9.html'],
    ],
  },
  ASP410: {
    title: 'ASP410 Advanced Grammar',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/asp410-advanced-grammar/ebook/product-v8eeny8.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/asp410-advanced-grammar/paperback/product-gjee52r.html'],
    ],
  },
  CSP410: {
    title: 'CSP410 Regional Historiography',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/csp410-regional-historiography/ebook/product-7k225j5.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/csp410-regional-historiography/paperback/product-p6zzm55.html'],
    ],
  },
  DSP410: {
    title: 'DSP410 Instructional Design',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/dsp410-instructional-design/ebook/product-p6zzm4e.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/dsp410-instructional-design/paperback/product-e7gg26z.html'],
    ],
  },
  ESP410: {
    title: 'ESP410 Sociology of Muslim Societies',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/esp410-sociology-of-muslim-societies/ebook/product-m299vry.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/esp410-sociology-of-muslim-societies/paperback/product-p6zzmme.html'],
    ],
  },
  FSP410: {
    title: 'FSP410 School-Specific Classical Reading',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/fsp410-school-specific-classical-reading/ebook/product-nvyy58m.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/fsp410-school-specific-classical-reading/paperback/product-57mmnme.html'],
    ],
  },
  HSP410: {
    title: 'HSP410 Collection Methods: How the Hadith Compilers Worked',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/hsp410-collection-methods-how-the-hadith-compilers-worked/ebook/product-kvqq4pn.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/hsp410-collection-methods-how-the-hadith-compilers-worked/paperback/product-gjee572.html'],
    ],
  },
  MSP410: {
    title: 'MSP410 Palaeography: Reading Arabic-Script Hands',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/msp410-palaeography-reading-arabic-script-hands/ebook/product-v8eenv2.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/msp410-palaeography-reading-arabic-script-hands/paperback/product-je448pp.html'],
    ],
  },
  QSP410: {
    title: "QSP410 Exegetical Schools: The History and Currents of Qur'an Commentary",
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/qsp410-exegetical-schools-the-history-and-currents-of-quran-commentary/ebook/product-2myygkk.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/qsp410-exegetical-schools-the-history-and-currents-of-quran-commentary/paperback/product-m299vj4.html'],
    ],
  },
  SSP410: {
    title: 'SSP410 Historical Mathematics: Reckoning, Algebra, Geometry and Trigonometry from the Sources',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/ssp410-historical-mathematics-reckoning-algebra-geometry-and-trigonometry-from-the-sources/ebook/product-6577e5d.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/ssp410-historical-mathematics-reckoning-algebra-geometry-and-trigonometry-from-the-sources/paperback/product-kvqq2nr.html'],
    ],
  },
  TSP410: {
    title: 'TSP410 Classical Creed Texts',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/tsp410-classical-creed-texts/ebook/product-dy22qm4.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/tsp410-classical-creed-texts/paperback/product-45zzgnq.html'],
    ],
  },
  CAP501: {
    title: 'CAP501 Capstone I: Question, Proposal and Pilot',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/cap501-capstone-i-question-proposal-and-pilot/ebook/product-dy22qg6.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/cap501-capstone-i-question-proposal-and-pilot/paperback/product-kvqq2m7.html'],
    ],
  },
  CAP502: {
    title: 'CAP502 Capstone II: Research, Writing and Defence',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/cap502-capstone-ii-research-writing-and-defence/ebook/product-v8ee5qk.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/cap502-capstone-ii-research-writing-and-defence/paperback/product-rm77q6y.html'],
    ],
  },
  HER501: {
    title: 'HER501 Public Heritage, Museum Scholarship and Open Education',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/her501-public-heritage-museum-scholarship-and-open-education/ebook/product-zmqqjey.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/her501-public-heritage-museum-scholarship-and-open-education/paperback/product-je4476n.html'],
    ],
  },
  HIS501: {
    title: 'HIS501 Global Islamic Civilization: Comparative Synthesis',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/his501-global-islamic-civilization-comparative-synthesis/ebook/product-yv446qm.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/his501-global-islamic-civilization-comparative-synthesis/paperback/product-gjeekz4.html'],
    ],
  },
  LIF501: {
    title: 'LIF501 Lifelong Learning, Digital Education, and AI',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/lif501-lifelong-learning-digital-education-and-ai/ebook/product-yv446d4.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/lif501-lifelong-learning-digital-education-and-ai/paperback/product-yv44664.html'],
    ],
  },
  RES501: {
    title: 'RES501 Research Ethics, Open Scholarship and Reproducibility',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/res501-research-ethics-open-scholarship-and-reproducibility/ebook/product-95rr4g4.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/res501-research-ethics-open-scholarship-and-reproducibility/paperback/product-q6mm49q.html'],
    ],
  },
  SEM501: {
    title: 'SEM501 Master\'s Thesis Seminar',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/sem501-masters-thesis-seminar/ebook/product-84gggz9.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/sem501-masters-thesis-seminar/paperback/product-je447k7.html'],
    ],
  },
  SKL501: {
    title: 'SKL501 Advanced Communication and Scholarly Criticism',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/skl501-advanced-communication-and-scholarly-criticism/ebook/product-2myyyv2.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/skl501-advanced-communication-and-scholarly-criticism/paperback/product-nvyyyvg.html'],
    ],
  },
  SYN501: {
    title: 'SYN501 Integrative Classical Text Seminar',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/syn501-integrative-classical-text-seminar/ebook/product-57mmmgd.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/syn501-integrative-classical-text-seminar/paperback/product-gjeeev7.html'],
    ],
  },
  ASP510: {
    title: 'ASP510 Classical Rhetoric',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/asp510-classical-rhetoric/ebook/product-rm777vp.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/asp510-classical-rhetoric/paperback/product-p6zzzyw.html'],
    ],
  },
  ASP511: {
    title: 'ASP511 Literature and Poetry',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/asp511-literature-and-poetry/ebook/product-657779q.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/asp511-literature-and-poetry/paperback/product-rm777zp.html'],
    ],
  },
  ASP512: {
    title: 'ASP512 Translation Seminar',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/asp512-translation-seminar/ebook/product-v8eeeqv.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/asp512-translation-seminar/paperback/product-95rrr8y.html'],
    ],
  },
  CSP510: {
    title: 'CSP510 Networks and Mobility',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/csp510-networks-and-mobility/ebook/product-95rrrdy.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/csp510-networks-and-mobility/paperback/product-7k222ww.html'],
    ],
  },
  CSP511: {
    title: 'CSP511 Histories of Institutions and Gender',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/csp511-histories-of-institutions-and-gender/ebook/product-v8eee55.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/csp511-histories-of-institutions-and-gender/paperback/product-57mmmn7.html'],
    ],
  },
  CSP512: {
    title: 'CSP512 Comparative Global History',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/csp512-comparative-global-history/ebook/product-7k222py.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/csp512-comparative-global-history/paperback/product-w4nnnnm.html'],
    ],
  },
  DSP510: {
    title: 'DSP510 Corpus Graph Methods',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/dsp510-corpus-graph-methods/ebook/product-q6mmmeg.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/dsp510-corpus-graph-methods/paperback/product-45zzzky.html'],
    ],
  },
  DSP511: {
    title: 'DSP511 Assessment Research',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/dsp511-assessment-research/ebook/product-m299nd9.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/dsp511-assessment-research/paperback/product-95rrryw.html'],
    ],
  },
  DSP512: {
    title: 'DSP512 Open Educational Software',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/dsp512-open-educational-software/ebook/product-57mmkgq.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/dsp512-open-educational-software/paperback/product-nvyy8qd.html'],
    ],
  },
  ESP510: {
    title: 'ESP510: Ethics and Pastoral Studies',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/esp510-ethics-and-pastoral-studies/ebook/product-yv44dyv.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/esp510-ethics-and-pastoral-studies/paperback/product-e7ggkrm.html'],
    ],
  },
  ESP511: {
    title: 'ESP511 Economics and Institutions',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/esp511-economics-and-institutions/ebook/product-m299n56.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/esp511-economics-and-institutions/paperback/product-yv44dgv.html'],
    ],
  },
  ESP512: {
    title: 'ESP512 Contemporary Social Research',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/esp512-contemporary-social-research/ebook/product-2myy9nw.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/esp512-contemporary-social-research/paperback/product-57mmkd9.html'],
    ],
  },
  FSP511: {
    title: 'FSP511: Maxims and Maqasid',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/fsp511-maxims-and-maqasid/ebook/product-nvyy8p7.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/fsp511-maxims-and-maqasid/paperback/product-7k22mmk.html'],
    ],
  },
  FSP512: {
    title: 'FSP512 Contemporary Published Case Analysis',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/fsp512-contemporary-published-case-analysis/ebook/product-7k22pyp.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/fsp512-contemporary-published-case-analysis/paperback/product-nvyy8kv.html'],
    ],
  },
  HSP510: {
    title: 'HSP510: Hadith Methodology and Criticism',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/hsp510-hadith-methodology-and-criticism/ebook/product-gjee78k.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/hsp510-hadith-methodology-and-criticism/paperback/product-45zzpmm.html'],
    ],
  },
  HSP511: {
    title: 'HSP511: Transmission and Biographical Criticism',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/hsp511-transmission-and-biographical-criticism/ebook/product-m2998zm.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/hsp511-transmission-and-biographical-criticism/paperback/product-57mmp68.html'],
    ],
  },
  HSP512: {
    title: 'HSP512: Hadith Interpretation and Modern Studies',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/hsp512-hadith-interpretation-and-modern-studies/ebook/product-rm77y4w.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/hsp512-hadith-interpretation-and-modern-studies/paperback/product-p6zzvwk.html'],
    ],
  },
  MSP510: {
    title: 'MSP510 Astronomy, Calendars, and Timekeeping',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/msp510-astronomy-calendars-and-timekeeping/ebook/product-kvqqe2y.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/msp510-astronomy-calendars-and-timekeeping/paperback/product-7k22p5g.html'],
    ],
  },
  MSP511: {
    title: 'MSP511 Mathematical and Natural Sciences',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/msp511-mathematical-and-natural-sciences/ebook/product-7k22ryn.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/msp511-mathematical-and-natural-sciences/paperback/product-zmqqppg.html'],
    ],
  },
  MSP512: {
    title: 'MSP512 Scientific Manuscripts and Instruments',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/msp512-scientific-manuscripts-and-instruments/ebook/product-7k227mr.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/msp512-scientific-manuscripts-and-instruments/paperback/product-6577mez.html'],
    ],
  },
  QSP510: {
    title: 'QSP510 Thematic Interpretation of the Qur\'an',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/qsp510-thematic-interpretation-of-the-quran/ebook/product-gjee67j.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/qsp510-thematic-interpretation-of-the-quran/paperback/product-45zz7z9.html'],
    ],
  },
  QSP511: {
    title: 'QSP511 Linguistic and Literary Qur\'anic Studies',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/qsp511-linguistic-and-literary-quranic-studies/ebook/product-zmqq6ry.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/qsp511-linguistic-and-literary-quranic-studies/paperback/product-yv44w8m.html'],
    ],
  },
  QSP512: {
    title: 'QSP512 Recitation, Transmission, and Codicology',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/qsp512-recitation-transmission-and-codicology/ebook/product-yv44wvj.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/qsp512-recitation-transmission-and-codicology/paperback/product-dy22v94.html'],
    ],
  },
  SSP510: {
    title: 'SSP510 Digital Islamic Humanities',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/ssp510-digital-islamic-humanities/ebook/product-kvqqz87.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/ssp510-digital-islamic-humanities/paperback/product-gjeewrm.html'],
    ],
  },
  SSP511: {
    title: 'SSP511 Art, Architecture, and Material Culture',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/ssp511-art-architecture-and-material-culture/ebook/product-w4nn98d.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/ssp511-art-architecture-and-material-culture/paperback/product-57mm2q4.html'],
    ],
  },
  SSP512: {
    title: 'SSP512 Architectural Geometry and Conservation',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/ssp512-architectural-geometry-and-conservation/ebook/product-yv44mn7.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/ssp512-architectural-geometry-and-conservation/paperback/product-2myyk29.html'],
    ],
  },
  TSP510: {
    title: 'TSP510 Kalam Arguments',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/tsp510-kalam-arguments/ebook/product-je4g5eq.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/tsp510-kalam-arguments/paperback/product-yv44mm5.html'],
    ],
  },
  TSP511: {
    title: 'TSP511 Philosophy and Epistemology',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/tsp511-philosophy-and-epistemology/ebook/product-kvqqyp4.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/tsp511-philosophy-and-epistemology/paperback/product-gjeermw.html'],
    ],
  },
  TSP512: {
    title: 'TSP512 Modern Intellectual History',
    author: 'Ahmed Abdel Aal',
    lulu: [
      ['ebook', 'https://www.lulu.com/shop/ahmed-abdel-aal/tsp512-modern-intellectual-history/ebook/product-m299j2r.html'],
      ['paperback', 'https://www.lulu.com/shop/ahmed-abdel-aal/tsp512-modern-intellectual-history/paperback/product-7k22r42.html'],
    ],
  },
};

// Interface translations generated by Codex; not human reviewed. Bibliographic titles stay as published.
const COPY = {
  en: ['Optional course book', 'English · Kindle eBook', 'This book is an optional companion to the course. All online lessons and exercises remain free; no purchase is required to study or complete the course.', 'Written by Ahmed Abdel Aal, founder of islam.museum, using AI assistance. The author may receive royalties from purchases. Income from book sales supports the free education and helps keep the museum free for everyone.', 'View on Amazon', 'Canada', 'United States', 'United Kingdom', 'Amazon shows current pricing and availability for your location. The online course may contain updates made after the book was published.', 'English · Lulu ebook and paperback', 'Ebook on Lulu', 'Paperback Volume 1 on Lulu', 'Paperback Volume 2 on Lulu', 'Lulu shows current pricing and availability for your location. The online course may contain updates made after the book was published.', 'Paperback on Lulu', 'English · Lulu paperback'],
  ar: ['كتاب اختياري للمقرر', 'بالإنجليزية · كتاب Kindle إلكتروني', 'هذا الكتاب مادة مرافقة اختيارية للمقرر. تظل جميع الدروس والتمارين عبر الإنترنت مجانية؛ ولا يلزم الشراء لدراسة المقرر أو إكماله.', 'ألّفه أحمد عبد العال، مؤسس islam.museum، بمساعدة الذكاء الاصطناعي. قد يحصل المؤلف على عوائد من المبيعات. ويدعم دخل مبيعات الكتاب التعليم المجاني ويساعد على بقاء المتحف مجانيًا للجميع.', 'عرض على Amazon', 'كندا', 'الولايات المتحدة', 'المملكة المتحدة', 'يعرض Amazon السعر الحالي والتوافر حسب موقعك. قد يتضمن المقرر عبر الإنترنت تحديثات أُجريت بعد نشر الكتاب.', 'بالإنجليزية · كتاب إلكتروني ونسخة ورقية على Lulu', 'الكتاب الإلكتروني على Lulu', 'المجلد الأول الورقي على Lulu', 'المجلد الثاني الورقي على Lulu', 'يعرض Lulu السعر الحالي والتوافر حسب موقعك. قد يتضمن المقرر عبر الإنترنت تحديثات أُجريت بعد نشر الكتاب.', 'النسخة الورقية على Lulu', 'بالإنجليزية · نسخة ورقية على Lulu'],
  ur: ['کورس کی اختیاری کتاب', 'انگریزی · Kindle ای بک', 'یہ کتاب کورس کے لیے ایک اختیاری معاون ہے۔ تمام آن لائن اسباق اور مشقیں مفت رہیں گی؛ کورس پڑھنے یا مکمل کرنے کے لیے خریداری ضروری نہیں۔', 'islam.museum کے بانی احمد عبد العال نے اسے مصنوعی ذہانت کی مدد سے لکھا ہے۔ خریداری سے مصنف کو رائلٹی مل سکتی ہے۔ کتاب کی فروخت سے حاصل ہونے والی آمدنی مفت تعلیم کی حمایت کرتی ہے اور عجائب گھر کو سب کے لیے مفت رکھنے میں مدد دیتی ہے۔', 'Amazon پر دیکھیں', 'کینیڈا', 'ریاستہائے متحدہ', 'برطانیہ', 'Amazon آپ کے مقام کے مطابق موجودہ قیمت اور دستیابی دکھاتا ہے۔ آن لائن کورس میں کتاب کی اشاعت کے بعد کی گئی تبدیلیاں شامل ہو سکتی ہیں۔', 'انگریزی · Lulu ای بک اور پیپر بیک', 'Lulu پر ای بک', 'Lulu پر پیپر بیک جلد ۱', 'Lulu پر پیپر بیک جلد ۲', 'Lulu آپ کے مقام کے مطابق موجودہ قیمت اور دستیابی دکھاتا ہے۔ آن لائن کورس میں کتاب کی اشاعت کے بعد کی گئی تبدیلیاں شامل ہو سکتی ہیں۔', 'Lulu پر پیپر بیک', 'انگریزی · Lulu پیپر بیک'],
  fr: ['Livre facultatif du cours', 'Anglais · Livre numérique Kindle', 'Ce livre accompagne le cours à titre facultatif. Tous les cours et exercices en ligne restent gratuits ; aucun achat n’est nécessaire pour étudier ou terminer le cours.', 'Écrit par Ahmed Abdel Aal, fondateur de islam.museum, avec l’aide de l’IA. L’auteur peut percevoir des redevances sur les achats. Les revenus des ventes du livre soutiennent l’éducation gratuite et aident à garder le musée gratuit pour tous.', 'Voir sur Amazon', 'Canada', 'États-Unis', 'Royaume-Uni', 'Amazon affiche le prix et la disponibilité actuels pour votre pays. Le cours en ligne peut comporter des mises à jour postérieures à la publication du livre.', 'Anglais · Ebook et broché sur Lulu', 'Ebook sur Lulu', 'Broché volume 1 sur Lulu', 'Broché volume 2 sur Lulu', 'Lulu affiche le prix et la disponibilité actuels pour votre pays. Le cours en ligne peut comporter des mises à jour postérieures à la publication du livre.', 'Broché sur Lulu', 'Anglais · Broché sur Lulu'],
  es: ['Libro opcional del curso', 'Inglés · Libro electrónico Kindle', 'Este libro es un complemento opcional del curso. Todas las lecciones y los ejercicios en línea siguen siendo gratuitos; no es necesario comprarlo para estudiar o completar el curso.', 'Escrito por Ahmed Abdel Aal, fundador de islam.museum, con ayuda de IA. El autor puede recibir regalías por las compras. Los ingresos por las ventas del libro apoyan la educación gratuita y ayudan a mantener el museo gratuito para todos.', 'Ver en Amazon', 'Canadá', 'Estados Unidos', 'Reino Unido', 'Amazon muestra el precio y la disponibilidad actuales para tu ubicación. El curso en línea puede incluir actualizaciones posteriores a la publicación del libro.', 'Inglés · Libro electrónico y de bolsillo en Lulu', 'Libro electrónico en Lulu', 'Libro de bolsillo volumen 1 en Lulu', 'Libro de bolsillo volumen 2 en Lulu', 'Lulu muestra el precio y la disponibilidad actuales para tu ubicación. El curso en línea puede incluir actualizaciones posteriores a la publicación del libro.', 'Libro de bolsillo en Lulu', 'Inglés · Libro de bolsillo en Lulu'],
  tr: ['İsteğe bağlı ders kitabı', 'İngilizce · Kindle e-kitap', 'Bu kitap, ders için isteğe bağlı bir yardımcı kaynaktır. Çevrimiçi derslerin ve alıştırmaların tamamı ücretsizdir; dersi çalışmak veya tamamlamak için satın alma gerekmez.', 'islam.museum kurucusu Ahmed Abdel Aal tarafından yapay zekâ desteğiyle yazılmıştır. Yazar, satın alımlardan telif geliri elde edebilir. Kitap satışlarından elde edilen gelir, ücretsiz eğitimi destekler ve müzenin herkes için ücretsiz kalmasına yardımcı olur.', 'Amazon’da görüntüle', 'Kanada', 'Amerika Birleşik Devletleri', 'Birleşik Krallık', 'Amazon, bulunduğunuz yere göre güncel fiyatı ve bulunabilirliği gösterir. Çevrimiçi ders, kitabın yayımlanmasından sonra yapılan güncellemeler içerebilir.', 'İngilizce · Lulu e-kitap ve karton kapak', 'Lulu’da e-kitap', 'Lulu’da karton kapak 1. cilt', 'Lulu’da karton kapak 2. cilt', 'Lulu, bulunduğunuz yere göre güncel fiyatı ve bulunabilirliği gösterir. Çevrimiçi ders, kitabın yayımlanmasından sonra yapılan güncellemeler içerebilir.', 'Lulu’da karton kapak', 'İngilizce · Lulu karton kapak'],
  id: ['Buku pendamping opsional', 'Bahasa Inggris · eBook Kindle', 'Buku ini merupakan pendamping opsional untuk kursus. Semua pelajaran dan latihan daring tetap gratis; tidak perlu membeli buku untuk mempelajari atau menyelesaikan kursus.', 'Ditulis oleh Ahmed Abdel Aal, pendiri islam.museum, dengan bantuan AI. Penulis dapat menerima royalti dari pembelian. Pendapatan dari penjualan buku mendukung pendidikan gratis dan membantu menjaga museum tetap gratis untuk semua orang.', 'Lihat di Amazon', 'Kanada', 'Amerika Serikat', 'Britania Raya', 'Amazon menampilkan harga dan ketersediaan terkini untuk lokasi Anda. Kursus daring mungkin memuat pembaruan setelah buku diterbitkan.', 'Bahasa Inggris · Ebook dan paperback di Lulu', 'Ebook di Lulu', 'Paperback Volume 1 di Lulu', 'Paperback Volume 2 di Lulu', 'Lulu menampilkan harga dan ketersediaan terkini untuk lokasi Anda. Kursus daring mungkin memuat pembaruan setelah buku diterbitkan.', 'Paperback di Lulu', 'Bahasa Inggris · Paperback di Lulu'],
};

export function courseBookSection(code, lang) {
  const book = COURSE_BOOKS[code];
  if (!book) return '';
  const copy = COPY[lang] || COPY.en;
  const [heading, format, optional, disclosure, view, ca, us, uk, availability, luluFormat, ebookLabel, paperback1Label, paperback2Label, luluAvailability, paperbackLabel, luluPaperbackFormat] = copy;
  const luluLabels = { ebook: ebookLabel, paperback: paperbackLabel, paperback1: paperback1Label, paperback2: paperback2Label };
  const onlyPaperback = book.lulu && book.lulu.every(([kind]) => kind === 'paperback');
  const links = book.lulu
    ? book.lulu.map(([kind, url]) => `<a class="btn" rel="external" href="${esc(url)}">${esc(luluLabels[kind])}</a>`).join('')
    : [['ca', ca], ['com', us], ['co.uk', uk]].map(([domain, country]) =>
      `<a class="btn" rel="external" href="https://www.amazon.${domain}/dp/${esc(book.asin)}">${esc(view)} — ${esc(country)}</a>`).join('');
  return `<section id="course-book" class="block" aria-labelledby="course-book-title">
    <h2 id="course-book-title">${esc(heading)}</h2>
    <p>${esc(optional)}</p>
    <h3 lang="en" dir="ltr">${esc(book.title)}</h3>
    <p><bdi lang="en">${esc(book.author)}</bdi> · ${esc(book.lulu ? (onlyPaperback ? luluPaperbackFormat : luluFormat) : format)}</p>
    <p>${esc(disclosure)}</p>
    <div class="cta">${links}</div>
    <p class="muted">${esc(book.lulu ? luluAvailability : availability)}</p>
  </section>`;
}

export function courseBookNav(code, lang) {
  return COURSE_BOOKS[code] ? `<a href="#course-book">${esc((COPY[lang] || COPY.en)[0])}</a>` : "";
}
