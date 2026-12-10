/**
 * The real people behind Bombay Original.
 *
 * Everything personal here must come from the guide themselves — never invent a name,
 * background, qualification, favourite place or memory. While a field is `null` the site
 * shows an elegant placeholder (portrait) or simply leaves that line out.
 *
 * Still to come:
 *  - portrait:     Arya's real photo (portrait orientation, ≥ 1200 px tall),
 *                  e.g. put it in /public/guide.jpg and set portrait: '/guide.jpg'
 *  - portraitAlt:  describe the actual photo once it exists
 */
export interface GuideProfile {
  name: string | null;
  portrait: string | null;
  portraitAlt: string;
  /** The guide's story in their own words, one string per paragraph. Provisional draft approved by the owner. */
  story: string[] | null;
  /** A short closing line from the story — used where there's only room for one sentence. */
  signOff: string | null;
}

export const guide: GuideProfile = {
  name: 'Arya Bhhure',
  portrait: null,
  portraitAlt: 'Portrait of Arya Bhhure, your Bombay Original guide', // placeholder until the real photo is supplied
  story: [
    'Mumbai isn’t just the city I live in; it’s the city that has shaped who I am.',
    'Born and raised in Mumbai, I’ve grown up experiencing the many sides of this city — its energy, its contrasts, its familiar chaos and the little moments that make it special. From its iconic landmarks to the everyday streets that give Mumbai its character, there’s always something more to discover.',
    'I believe the best way to experience a city is through someone who knows it beyond the map. And that’s what I’d love to share with you — not just the places Mumbai is known for, but the feeling of being here, one experience at a time.',
  ],
  signOff: 'Come as a visitor. Leave with a little piece of Mumbai.',
};

/** First name for friendly copy ("Meet Arya"); "your guide" until a name is supplied. */
export const guideFirstName = () => guide.name?.split(' ')[0] ?? null;
