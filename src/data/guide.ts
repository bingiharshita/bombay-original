/**
 * The real people behind Bombay Original.
 *
 * Everything personal here must come from the guide themselves — never invent a name,
 * background, qualification or story. While a field is `null` the site shows an elegant
 * placeholder (portrait) or simply leaves that line out (name, story).
 *
 * To finish this:
 *  - portrait:     a real photo of the guide in Mumbai (portrait orientation, ≥ 1200 px tall),
 *                  e.g. put it in /public/guide.jpg and set portrait: '/guide.jpg'
 *  - portraitAlt:  describe the photo, e.g. "Asha at the Sassoon Dock fish market"
 *  - name:         the guide's first name (or the name they go by)
 *  - story:        2–3 sentences in their own words about their connection with Mumbai
 */
export interface GuideProfile {
  name: string | null;
  portrait: string | null;
  portraitAlt: string;
  story: string | null;
}

export const guide: GuideProfile = {
  name: null,
  portrait: null,
  portraitAlt: 'Your Bombay Original guide',
  story: null,
};

/** "Your guide" until a real name is supplied. */
export const guideName = () => guide.name ?? 'your guide';
