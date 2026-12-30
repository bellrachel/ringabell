import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/** Copy that is either the same in both modes, or has a Pro and an On Fire voice. */
const variant = z.union([z.string(), z.object({ pro: z.string(), fire: z.string() })]);

const yamlDir = (dir: string) => glob({ pattern: '*.yaml', base: `./src/content/${dir}` });
const yamlFile = (name: string) => glob({
    pattern: `${name}.yaml`,
    base: './src/content',
    generateId: () => name.split('/').pop()!,
  });

const roles = defineCollection({
  loader: yamlDir('roles'),
  schema: z.object({
    title: z.string(),
    company: z.string(),
    type: z.enum(['full-time', 'freelance']),
    start: z.string().regex(/^\d{4}-\d{2}$/),
    end: z.string().regex(/^\d{4}-\d{2}$/).nullable(),
  }),
});

const achievements = defineCollection({
  loader: yamlDir('achievements'),
  schema: z.object({
    title: z.string(),
    role: reference('roles'),
    specializations: z.array(z.enum(['edtech', 'workforce'])).default([]),
    summary: z.string(),
    /** Numbers live here and only here. `value` is copied exactly from the owner's source of truth. */
    facts: z.array(
      z.object({
        id: z.string(),
        value: z.string(),
        label: z.string().optional(),
        detail: z.string(),
      }),
    ),
    tags: z.array(z.string()).default([]),
    /** Reserved for full case studies (not rendered yet). */
    caseStudy: z.object({ problem: variant, solution: variant, impact: variant }).optional(),
  }),
});

const cards = defineCollection({
  loader: yamlDir('cards'),
  schema: z.object({
    order: z.number(),
    title: variant,
    text: variant,
    /** Proof chips, each as `achievement-id/fact-id`. */
    chips: z.array(z.string().regex(/^[a-z0-9-]+\/[a-z0-9-]+$/)),
  }),
});

const offers = defineCollection({
  loader: yamlDir('offers'),
  schema: z.object({
    order: z.number(),
    title: variant,
    text: variant,
  }),
});

const sectionSchema = z.object({
  enabled: z.boolean().default(true),
  label: variant.optional(),
  eyebrow: variant.optional(),
  heading: variant.optional(),
  body: variant.optional(),
  /** Longer copy with a different number of paragraphs per voice. */
  paragraphs: z.object({ pro: z.array(z.string()), fire: z.array(z.string()).optional() }).optional(),
  cta: variant.optional(),
  caption: variant.optional(),
  /** One line of proof, such as a program the owner teaches in. */
  credential: variant.optional(),
  status: variant.optional(),
  /** The tag on products that left the lab. */
  released: variant.optional(),
});
const sections = defineCollection({ loader: yamlDir('sections'), schema: sectionSchema });

/** Products in the lab: public teasers only. */
const lab = defineCollection({
  loader: yamlDir('lab'),
  schema: z.object({
    order: z.number(),
    codename: z.string(),
    text: variant,
    preview: z.enum(['feed', 'board', 'table']),
  }),
});

/** Products that left the lab and can be used now. */
const released = defineCollection({
  loader: yamlDir('released'),
  schema: z.object({
    order: z.number(),
    title: z.string(),
    titleLang: z.enum(['en', 'he']).optional(),
    text: variant,
    cta: variant,
    href: z.string(),
    image: z.string(),
    imageAlt: z.string(),
  }),
});

const site = defineCollection({
  loader: yamlFile('site'),
  schema: z.object({
    name: z.string(),
    jobTitle: z.string(),
    nameTag: variant,
    wordmark: z.string(),
    meta: z.object({ title: z.string(), description: z.string() }),
    knowsAbout: z.array(z.string()),
    linkedin: z.string().url(),
    calendlyUrl: z.string().url(),
    /** Career-level numbers (not tied to one achievement), copied exactly from the source of truth. */
    facts: z.array(z.object({ id: z.string(), value: z.string(), detail: z.string() })).default([]),
    languages: z.object({ en: z.string(), he: z.string() }),
    nav: z.array(z.object({ label: variant, href: z.string() })),
    toggle: z.object({ groupLabel: z.string(), pro: z.string(), fire: z.string() }),
    photoAlt: z.object({ pro: z.string(), fire: z.string() }),
  }),
});

/** Screen-reader text for images, buttons and links. */
const labels = z.object({
  linkedin: z.string(),
  home: z.string(),
  nav: z.string(),
  intro: z.string(),
  language: z.string(),
  contact: z.string(),
  play: z.string(),
  submit: z.string(),
  booking: z.string(),
});

const microcopy = defineCollection({
  loader: yamlFile('microcopy'),
  schema: z.object({
    labels: labels.extend({ modePro: z.string(), modeFire: z.string() }),
    popup: z.object({
      title: z.string(),
      close: z.string(),
      body: variant,
      stay: variant,
      switch: variant,
    }),
    form: z.object({
      name: variant,
      namePlaceholder: variant,
      email: variant,
      emailPlaceholder: variant,
      topic: variant,
      topics: z.array(z.string()),
      message: variant,
      messagePlaceholder: variant,
      submit: variant,
      success: variant,
      emailInvalid: variant,
      error: variant,
    }),
    calendly: z.object({
      placeholder: variant,
      fallback: variant,
      frameTitle: z.string(),
    }),
    notFound: z.object({ heading: variant, body: variant, cta: variant }),
    thanks: z.object({ heading: variant, cta: variant }),
    hint: z.object({ enabled: z.boolean(), text: variant }),
  }),
});

/** The /pics page: carousel copy and the photos, in order. */
const pics = defineCollection({
  loader: yamlFile('pics'),
  schema: z.object({
    title: z.string(),
    heading: variant,
    intro: variant,
    carouselLabel: z.string(),
    previous: z.string(),
    next: z.string(),
    counter: z.string(),
    slideLabel: z.string(),
    items: z.array(z.object({ file: z.string(), alt: z.string() })).min(1),
  }),
});

/* Hebrew copy (Pro voice only). Read it through src/lib/content.ts, which
   merges it over the English entry. */
const sectionsHe = defineCollection({
  loader: yamlDir('he/sections'),
  // No defaults here, or they would override the English values.
  schema: sectionSchema.omit({ enabled: true }),
});
/** Offers, cards and lab items, with ids such as `offers/talks`. */
const itemsHe = defineCollection({
  loader: glob({ pattern: '{offers,cards,lab,released}/*.yaml', base: './src/content/he' }),
  schema: z.object({
    title: z.string().optional(),
    text: z.string(),
    cta: z.string().optional(),
    imageAlt: z.string().optional(),
  }),
});
const siteHe = defineCollection({
  loader: yamlFile('he/site'),
  schema: z.object({
    name: z.string(),
    jobTitle: z.string(),
    nameTag: z.string(),
    wordmark: z.string(),
    meta: z.object({ title: z.string(), description: z.string() }),
    nav: z.array(z.object({ label: z.string(), href: z.string() })),
    photoAlt: z.object({ pro: z.string() }),
  }),
});
const microcopyHe = defineCollection({
  loader: yamlFile('he/microcopy'),
  schema: z.object({
    labels,
    form: z.object({
      name: z.string(),
      namePlaceholder: z.string(),
      email: z.string(),
      emailPlaceholder: z.string(),
      topic: z.string(),
      topicLabels: z.array(z.string()),
      message: z.string(),
      messagePlaceholder: z.string(),
      submit: z.string(),
      success: z.string(),
      emailInvalid: z.string(),
      error: z.string(),
    }),
    calendly: z.object({ placeholder: z.string(), fallback: z.string(), frameTitle: z.string() }),
  }),
});
const factsHe = defineCollection({
  loader: yamlFile('he/facts'),
  schema: z.record(
    z.string(),
    z.object({ value: z.string().optional(), label: z.string().optional(), detail: z.string() }),
  ),
});

export const collections = {
  sectionsHe,
  itemsHe,
  siteHe,
  microcopyHe,
  factsHe,
  roles,
  achievements,
  cards,
  offers,
  sections,
  lab,
  released,
  site,
  microcopy,
  pics,
};
