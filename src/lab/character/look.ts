/* What the character looks like: every option the lab page offers, with the
   two starting looks (woman / man). Colors carry a name so the swatches can
   be read out by screen readers. */

export interface Swatch {
  id: string;
  name: string;
  color: string;
}

export interface Choice<T extends string> {
  id: T;
  label: string;
}

export type Body = 'woman' | 'man';
export type HairStyle = 'short' | 'buzz' | 'ponytail' | 'bun' | 'long' | 'curly' | 'bald';
export type TopStyle = 'sportsbra' | 'tank' | 'tee';
export type ShortsLength = 'short' | 'long';
export type Build = 'slim' | 'average' | 'strong';
export type FacialHair = 'none' | 'mustache' | 'beard';
export type View = 'front' | 'side';

export interface Look {
  body: Body;
  skin: string;
  hairStyle: HairStyle;
  hairColor: string;
  topStyle: TopStyle;
  topColor: string;
  shortsColor: string;
  shortsLength: ShortsLength;
  cap: boolean;
  build: Build;
  facialHair: FacialHair;
  glasses: boolean;
  headband: boolean;
  /** Seen from the front or from the side (a viewing choice, kept when another character is picked). */
  view: View;
}

export const SKIN: Swatch[] = [
  { id: 'porcelain', name: 'Porcelain', color: '#f6d7c3' },
  { id: 'light', name: 'Light', color: '#eebf9f' },
  { id: 'medium', name: 'Medium', color: '#d9a07a' },
  { id: 'tan', name: 'Tan', color: '#b97a50' },
  { id: 'brown', name: 'Brown', color: '#8d5a36' },
  { id: 'deep', name: 'Deep', color: '#5e3a22' },
];

export const HAIR_COLOR: Swatch[] = [
  { id: 'black', name: 'Black', color: '#1c1412' },
  { id: 'dark-brown', name: 'Dark brown', color: '#3b2416' },
  { id: 'brown', name: 'Brown', color: '#6b3f1f' },
  { id: 'auburn', name: 'Auburn', color: '#a8482c' },
  { id: 'blonde', name: 'Blonde', color: '#e3c06f' },
  { id: 'grey', name: 'Grey', color: '#c9c9cf' },
  { id: 'pink', name: 'Pink', color: '#f062e5' },
];

export const TOP_COLOR: Swatch[] = [
  { id: 'purple', name: 'Purple', color: '#9b3dd9' },
  { id: 'magenta', name: 'Magenta', color: '#e12ed2' },
  { id: 'blue', name: 'Blue', color: '#3c6df0' },
  { id: 'white', name: 'White', color: '#f2f2f5' },
  { id: 'charcoal', name: 'Charcoal', color: '#34343c' },
  { id: 'red', name: 'Red', color: '#e0443a' },
  { id: 'teal', name: 'Teal', color: '#2fb39a' },
];

export const SHORTS_COLOR: Swatch[] = [
  { id: 'denim', name: 'Denim', color: '#3a5fa8' },
  { id: 'black', name: 'Black', color: '#1d1d22' },
  { id: 'purple', name: 'Purple', color: '#8a3fd1' },
  { id: 'grey', name: 'Grey', color: '#7b7f8a' },
  { id: 'indigo', name: 'Indigo', color: '#4b55d6' },
  { id: 'khaki', name: 'Khaki', color: '#c9a27a' },
];

export const VIEWS: Choice<View>[] = [
  { id: 'front', label: 'Front' },
  { id: 'side', label: 'Side' },
];

export const BODIES: Choice<Body>[] = [
  { id: 'woman', label: 'Female' },
  { id: 'man', label: 'Male' },
];

export const HAIR_STYLES: Choice<HairStyle>[] = [
  { id: 'ponytail', label: 'Ponytail' },
  { id: 'bun', label: 'Bun' },
  { id: 'long', label: 'Long' },
  { id: 'curly', label: 'Curly' },
  { id: 'short', label: 'Short' },
  { id: 'buzz', label: 'Buzz' },
  { id: 'bald', label: 'Bald' },
];

export const TOP_STYLES: Choice<TopStyle>[] = [
  { id: 'sportsbra', label: 'Sports top' },
  { id: 'tank', label: 'Tank' },
  { id: 'tee', label: 'T-shirt' },
];

export const SHORTS_LENGTHS: Choice<ShortsLength>[] = [
  { id: 'short', label: 'Short' },
  { id: 'long', label: 'Long' },
];

export const BUILDS: Choice<Build>[] = [
  { id: 'slim', label: 'Slim' },
  { id: 'average', label: 'Average' },
  { id: 'strong', label: 'Strong' },
];

export const FACIAL_HAIR: Choice<FacialHair>[] = [
  { id: 'none', label: 'None' },
  { id: 'mustache', label: 'Mustache' },
  { id: 'beard', label: 'Beard' },
];

const EXTRAS = { build: 'average', facialHair: 'none', glasses: false, headband: false, view: 'front' } as const;

/** The starting look for each body (female / male). */
export const DEFAULT_LOOKS: Record<Body, Look> = {
  woman: {
    body: 'woman',
    skin: '#eebf9f',
    hairStyle: 'ponytail',
    hairColor: '#f062e5',
    topStyle: 'sportsbra',
    topColor: '#f2f2f5',
    shortsColor: '#3a5fa8',
    shortsLength: 'short',
    cap: false,
    ...EXTRAS,
  },
  man: {
    body: 'man',
    skin: '#b97a50',
    hairStyle: 'short',
    hairColor: '#1c1412',
    topStyle: 'tank',
    topColor: '#e0443a',
    shortsColor: '#c9a27a',
    shortsLength: 'long',
    cap: true,
    ...EXTRAS,
  },
};

/** Ready-made characters to start from: different ages, builds and styles. */
export const CHARACTERS: { id: string; name: string; look: Look }[] = [
  { id: 'mia', name: 'Mia', look: DEFAULT_LOOKS.woman },
  { id: 'jay', name: 'Jay', look: DEFAULT_LOOKS.man },
  {
    id: 'rosa',
    name: 'Rosa',
    look: {
      body: 'woman',
      skin: '#8d5a36',
      hairStyle: 'bun',
      hairColor: '#c9c9cf',
      topStyle: 'tee',
      topColor: '#2fb39a',
      shortsColor: '#1d1d22',
      shortsLength: 'long',
      cap: false,
      build: 'average',
      facialHair: 'none',
      glasses: true,
      headband: false,
      view: 'front',
    },
  },
  {
    id: 'walt',
    name: 'Walt',
    look: {
      body: 'man',
      skin: '#f6d7c3',
      hairStyle: 'short',
      hairColor: '#c9c9cf',
      topStyle: 'tee',
      topColor: '#3c6df0',
      shortsColor: '#c9a27a',
      shortsLength: 'long',
      cap: false,
      build: 'strong',
      facialHair: 'mustache',
      glasses: true,
      headband: false,
      view: 'front',
    },
  },
  {
    id: 'kai',
    name: 'Kai',
    look: {
      body: 'man',
      skin: '#d9a07a',
      hairStyle: 'curly',
      hairColor: '#1c1412',
      topStyle: 'tank',
      topColor: '#34343c',
      shortsColor: '#1d1d22',
      shortsLength: 'short',
      cap: false,
      build: 'strong',
      facialHair: 'beard',
      glasses: false,
      headband: true,
      view: 'front',
    },
  },
  {
    id: 'zoe',
    name: 'Zoe',
    look: {
      body: 'woman',
      skin: '#5e3a22',
      hairStyle: 'long',
      hairColor: '#1c1412',
      topStyle: 'sportsbra',
      topColor: '#e12ed2',
      shortsColor: '#8a3fd1',
      shortsLength: 'short',
      cap: false,
      build: 'slim',
      facialHair: 'none',
      glasses: false,
      headband: true,
      view: 'front',
    },
  },
];

const pick = <T>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)];

/** A random look (keeps the body). */
export function randomLook(body: Body): Look {
  return {
    body,
    skin: pick(SKIN).color,
    hairStyle: pick(HAIR_STYLES).id,
    hairColor: pick(HAIR_COLOR).color,
    topStyle: body === 'man' ? pick(TOP_STYLES.filter((t) => t.id !== 'sportsbra')).id : pick(TOP_STYLES).id,
    topColor: pick(TOP_COLOR).color,
    shortsColor: pick(SHORTS_COLOR).color,
    shortsLength: pick(SHORTS_LENGTHS).id,
    cap: Math.random() < 0.3,
    build: pick(BUILDS).id,
    facialHair: body === 'man' ? pick(FACIAL_HAIR).id : 'none',
    glasses: Math.random() < 0.3,
    headband: Math.random() < 0.25,
    view: 'front',
  };
}

/** Reads a saved look, ignoring anything that isn't one of today's options. */
export function parseLook(raw: unknown): Look | null {
  if (!raw || typeof raw !== 'object') return null;
  // Looks saved before build / glasses / facial hair / headband / view existed get the defaults.
  const l = { ...EXTRAS, ...(raw as Partial<Look>) };
  const has = (list: Swatch[], c?: string) => !!c && list.some((s) => s.color === c);
  const is = <T extends string>(list: Choice<T>[], v?: string) => !!v && list.some((c) => c.id === v);
  if (
    is(BODIES, l.body) &&
    has(SKIN, l.skin) &&
    is(HAIR_STYLES, l.hairStyle) &&
    has(HAIR_COLOR, l.hairColor) &&
    is(TOP_STYLES, l.topStyle) &&
    has(TOP_COLOR, l.topColor) &&
    has(SHORTS_COLOR, l.shortsColor) &&
    is(SHORTS_LENGTHS, l.shortsLength) &&
    typeof l.cap === 'boolean' &&
    is(BUILDS, l.build) &&
    is(FACIAL_HAIR, l.facialHair) &&
    typeof l.glasses === 'boolean' &&
    typeof l.headband === 'boolean' &&
    is(VIEWS, l.view)
  ) {
    return l as Look;
  }
  return null;
}
