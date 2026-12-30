// Reads page content in one language. English is the base: Hebrew files hold
// copy only, so links, numbers, order and chips can never drift apart.
import { getCollection, getEntry } from 'astro:content';

export type Lang = 'en' | 'he';
type SectionId = 'hero' | 'about' | 'work' | 'lab' | 'offer' | 'contact';

export async function getSite(lang: Lang = 'en') {
  const en = (await getEntry('site', 'site'))!.data;
  return lang === 'en' ? en : { ...en, ...(await getEntry('siteHe', 'site'))!.data };
}

export async function getMicrocopy(lang: Lang = 'en') {
  const en = (await getEntry('microcopy', 'microcopy'))!.data;
  if (lang === 'en') return en;
  const he = (await getEntry('microcopyHe', 'microcopy'))!.data;
  if (he.form.topicLabels.length !== en.form.topics.length)
    throw new Error('he/microcopy form.topicLabels must match form.topics in microcopy.yaml');
  return { ...en, ...he, labels: { ...en.labels, ...he.labels }, form: { ...en.form, ...he.form } };
}

export async function getSection(id: SectionId, lang: Lang = 'en') {
  const en = (await getEntry('sections', id))!.data;
  return lang === 'en' ? en : { ...en, ...(await getEntry('sectionsHe', id))!.data };
}

/** Offers, cards, lab items or released products in display order, with the copy of one language. */
export async function getItems<C extends 'offers' | 'cards' | 'lab' | 'released'>(collection: C, lang: Lang = 'en') {
  const items = (await getCollection(collection)).sort((a, b) => a.data.order - b.data.order);
  if (lang === 'en') return items;
  const he = await getCollection('itemsHe');
  return items.map((item) => {
    const copy = he.find((h) => h.id === `${collection}/${item.id}`);
    if (!copy) throw new Error(`Missing Hebrew copy: he/${collection}/${item.id}.yaml`);
    return { ...item, data: { ...item.data, ...copy.data } };
  });
}

/** Resolves `achievement-id/fact-id`, so numbers are never retyped. */
export async function getFacts(lang: Lang = 'en') {
  const achievements = await getCollection('achievements');
  const he = lang === 'he' ? (await getEntry('factsHe', 'facts'))!.data : null;
  return (ref: string) => {
    const [achievementId, factId] = ref.split('/');
    const found = achievements.find((a) => a.id === achievementId)?.data.facts.find((f) => f.id === factId);
    if (!found) throw new Error(`Unknown fact reference: ${ref}`);
    if (!he) return found;
    if (!he[ref]) throw new Error(`Missing Hebrew label for fact: ${ref}`);
    return { ...found, label: undefined, ...he[ref] };
  };
}
