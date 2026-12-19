// Only podcast episodes confirmed published on YouTube belong here (87 as of 18 Dec 2026).
// Verified course-code -> video mapping from the podcast queue, run logs and daily memory; no guessed links.
import { esc } from './render.mjs';

export const COURSE_PODCASTS = {
  ARB101: 'ZLiXjmB7IRE',
  ARB102: 'VQeffnEp2S8',
  ARB201: 'uPLCqiWq6_s',
  ARB202: 'eFnZi8TNoYY',
  ARB301: 'PgDp2OJBDMI',
  ARB302: 'GmsdWD8FILs',
  ARB401: 'MpthV6B-9OI',
  ART301: 'vzvmIYyRwtg',
  ASP410: 'Txlkt74UjP0',
  ASP510: 'AbBaX_rwS70',
  ASP511: 'jEpYFk8tW4s',
  ASP512: 'bdm-gob84YU',
  CAP501: '2_Nnj799_3I',
  CAP502: '1aT_xBDTCmA',
  CMP401: 'Z3MiqEwpTMI',
  CSP410: '3lJqTXhdD4g',
  CSP510: 'NPm9AEjHYFQ',
  CSP511: 'AbBENPNVQ2k',
  CSP512: 'yoBImHWksBU',
  DSP410: 'L0WGz3ayWu4',
  DSP510: 'UBxqCwpqPUQ',
  DSP511: 'PSCl0173NXk',
  DSP512: 'NI5e4ZQDg0s',
  ECO401: 'a1eIin6gaOw',
  EDU401: 'ZC3NTiKkcHI',
  ESP410: 'NXq8sIFM7Qo',
  ESP510: 'c8So9Xzm_jw',
  ESP511: 'xXzFS3PAMJ0',
  ESP512: 'GGQmvuY8nIY',
  ETH101: '-JHaebfpMVs',
  ETH401: 'sREHofaEXEc',
  FIQ101: '2-8VwwltjX4',
  FIQ201: 'yQKl-myZR_c',
  FIQ202: 'xB_rfchLlvY',
  FIQ301: 'IyHUmoM6gwM',
  FIQ302: 'x4DQo83uVh4',
  FSP410: '3RwBDxtuQm8',
  FSP510: 'p5sAemfk7YY',
  FSP511: 'sR62PXJlz_E',
  FSP512: 'S_v6l5TH7PI',
  HAD101: 'X9GQLj_L3ns',
  HAD201: 'rFy8-Sg6t9w',
  HAD202: 'wuX2V4PSdTs',
  HAD301: '_r_qErlGPs8',
  HAD401: '-zJGtzHwgM8',
  HER401: 'BX7oy3CpiR0',
  HIS201: 'fkVa-CRffGQ',
  HIS202: 'Z-FAQUHyJEI',
  HIS301: 'hwUFYv69WGQ',
  HIS501: 'J9cZ0z2KzjQ',
  HSP410: 'A5y8U4uzBCc',
  HSP510: 'QH-62xAMaFw',
  HSP511: 'tVC5kf5MADE',
  ISL101: 'G83A0mFEAUc',
  LOG201: 'iJWc7Cy-ZEs',
  MSP410: 'hCKnz4nEZbc',
  MSP510: 'vob3EBhaY88',
  MSP511: '2DQ7Pd0CzkE',
  QSP410: 'm9nSZrqhgBk',
  QSP510: '-Ypl24qC3-U',
  QSP511: '5qRaZcCZvdg',
  QUR101: 'x-g3tfv-l3E',
  QUR102: 'B9TJRKB-yvs',
  QUR201: 'jQZKzwoMlK0',
  QUR202: 'RVhtZMoyD7g',
  QUR301: 'ttiQfU99_vo',
  QUR401: 'GEWZ6V9PXhc',
  RES401: 'WGrhoYiGHRo',
  RES402: 'byWyTyc4up0',
  RES501: 'bYen3PhGN34',
  SCI301: 'dE1Nnc1BRQc',
  SEM501: 'oerrMjsdqyU',
  SIR101: 'HQFqL-BMyW4',
  SIR102: 'hIrKEAlxMc4',
  SKL101: 'nfmnNSdhjM8',
  SOC301: 'KC75zn8-RTs',
  SSP410: '7ekZ5eFEXoU',
  SSP510: 'q-59Yx1EsQ4',
  SSP511: 'AtvBuT2uJAE',
  THE101: 'dSJt44ognOA',
  THE201: '9L-6A8QutbM',
  THE401: 'ehzD8OwGp0g',
  TSP410: 'KG_lDG0lknY',
  TSP510: 'Z3jYms8NATA',
  TSP511: 'M9kBzDi8yL8',
  USL301: 'f85EkiJZufk',
  USL302: 'c2XLm8lZNJ0',
};

// Interface translations are AI-generated; not human reviewed. The podcast itself is in English.
const COPY = {
  en: ['Course podcast', 'Listen to a free English podcast episode introducing this course on YouTube. The audio was generated with AI (NotebookLM) from the course text; it is a study aid, not a scholar-reviewed lecture.', 'Watch on YouTube'],
  ar: ['بودكاست المقرر', 'استمع إلى حلقة بودكاست مجانية باللغة الإنجليزية تقدّم هذا المقرر على YouTube. أُنتج الصوت بالذكاء الاصطناعي (NotebookLM) من نص المقرر؛ وهو وسيلة مساعدة للدراسة، وليس محاضرة راجعها عالم.', 'المشاهدة على YouTube'],
  ur: ['کورس پوڈکاسٹ', 'YouTube پر اس کورس کا تعارف کرانے والی مفت انگریزی پوڈکاسٹ قسط سنیں۔ آڈیو کورس کے متن سے مصنوعی ذہانت (NotebookLM) سے تیار کیا گیا ہے؛ یہ مطالعے کی مدد ہے، عالم کی نظرثانی شدہ تقریر نہیں۔', 'YouTube پر دیکھیں'],
  fr: ['Podcast du cours', 'Écoutez gratuitement sur YouTube un épisode de podcast en anglais présentant ce cours. L’audio a été généré par IA (NotebookLM) à partir du texte du cours ; c’est une aide à l’étude, pas un cours relu par un savant.', 'Regarder sur YouTube'],
  es: ['Podcast del curso', 'Escucha gratis en YouTube un episodio de podcast en inglés que presenta este curso. El audio fue generado con IA (NotebookLM) a partir del texto del curso; es una ayuda de estudio, no una clase revisada por un erudito.', 'Ver en YouTube'],
  tr: ['Ders podcasti', 'Bu dersi tanıtan ücretsiz İngilizce podcast bölümünü YouTube’da dinleyin. Ses, ders metninden yapay zekâ (NotebookLM) ile üretilmiştir; bir çalışma yardımıdır, âlim tarafından gözden geçirilmiş bir ders değildir.', 'YouTube’da izle'],
  id: ['Podcast mata kuliah', 'Dengarkan episode podcast bahasa Inggris gratis yang memperkenalkan mata kuliah ini di YouTube. Audionya dibuat dengan AI (NotebookLM) dari teks mata kuliah; ini alat bantu belajar, bukan kuliah yang ditinjau ulama.', 'Tonton di YouTube'],
};

export function coursePodcastSection(code, lang) {
  const video = COURSE_PODCASTS[code];
  if (!video) return '';
  const [heading, blurb, watch] = COPY[lang] || COPY.en;
  return `<section id="course-podcast" class="block" aria-labelledby="course-podcast-title">
    <h2 id="course-podcast-title">${esc(heading)}</h2>
    <p>${esc(blurb)}</p>
    <div class="cta"><a class="btn" rel="external" href="https://youtu.be/${esc(video)}">${esc(watch)} — ${esc(code)}</a></div>
  </section>`;
}

export function coursePodcastNav(code, lang) {
  return COURSE_PODCASTS[code] ? `<a href="#course-podcast">${esc((COPY[lang] || COPY.en)[0])}</a>` : "";
}
