import { IMG } from '@/data/experiences';

export interface ThemeActivity {
  id: string;
  title: string;
  description: string;
  /** Suggested time to set aside — a recommendation, not a fixed schedule. */
  duration: string;
  /** Optional photograph; only set where the image genuinely matches the place. */
  image?: string;
}

export interface Theme {
  id: string;
  title: string;
  /** Two-to-four word label used above headings. */
  kicker: string;
  teaser: string;
  /** Longer editorial introduction for the theme page. */
  intro: string;
  image: string;
  /** Supporting photographs (all verified Mumbai-relevant). */
  gallery: string[];
  /** Words that, when a visitor says them, indicate this theme (whole-word match). */
  keywords: string[];
  stops: string[];
  activities: ThemeActivity[];
  neighbourhoods: string[];
  bestTime: string;
  /** Suggested time to keep aside for the theme as a whole (recommendation). */
  timeNeeded: string;
  walkNote: string;
  /** A line in a local guide's voice. */
  localVoice: string;
  /** Slugs from data/experiences that live in this theme. */
  experienceSlugs: string[];
}

export const themes: Theme[] = [
  {
    id: 'street-food',
    title: 'Street Food & Culinary',
    kicker: 'Eat standing up',
    teaser: 'Twelve stalls, one evening, zero regrets. The city eats standing up.',
    intro:
      'Mumbai does its best cooking on the pavement. Tawa griddles that have not cooled since the 1970s, Irani cafés with marble tables and bun maska, and spice merchants who can tell cardamom grades by smell. A food day here is less a tasting menu than an argument between neighbourhoods about who does it best.',
    image: IMG.streetSnacks,
    gallery: [IMG.spices, IMG.streetStall, IMG.spiceBowls],
    keywords: ['food', 'foodie', 'street food', 'culinary', 'cuisine', 'biryani', 'kebab', 'chai', 'vada pav', 'pav bhaji', 'snacks', 'tasting', 'eat', 'eating'],
    stops: ['Crawford Market spice arcades', 'Mohammed Ali Road tawa stalls', 'Irani café chai & bun maska'],
    activities: [
      { id: 'irani-breakfast', title: 'Irani café breakfast', description: 'Bun maska, chai and a century of marble-topped conversation.', duration: 'About 45 min' },
      { id: 'spice-arcade', title: 'Spice arcade with a merchant', description: 'Smell, taste and learn to buy the good stuff at Crawford Market.', duration: 'About 1–1½ hrs', image: IMG.spices },
      { id: 'tawa-trail', title: 'Evening tawa trail', description: 'Kebabs, malpua and griddle breads along Mohammed Ali Road.', duration: 'About 2–3 hrs', image: IMG.streetStall },
      { id: 'veg-thali', title: 'Gujarati & Maharashtrian thali', description: 'An unlimited vegetarian lunch, served the traditional way.', duration: 'About 1 hr' },
    ],
    neighbourhoods: ['Mohammed Ali Road', 'Crawford Market', 'Girgaon', 'Fort'],
    bestTime: 'Dusk onwards',
    timeNeeded: 'Half a day',
    walkNote: 'Runs best at dusk; a fully vegetarian route is available on request.',
    localVoice: 'Nobody in Mumbai agrees on the best vada pav. That is the whole point of the walk.',
    experienceSlugs: ['flight-of-flavours', 'the-bazaar-on-two-wheels'],
  },
  {
    id: 'heritage',
    title: 'Heritage & Architecture',
    kicker: 'Read the stone',
    teaser: 'Gothic towers, Art Deco curves and the architects who built Bombay twice.',
    intro:
      'Few cities hold Victorian Gothic and Art Deco side by side the way Mumbai does — together they are a UNESCO World Heritage Site. These are not museum pieces: they are working stations, courts and newspaper offices. Walk them with someone who can read the carvings and the city starts telling its own story.',
    image: IMG.cstArchitecture,
    gallery: [IMG.cstTower, IMG.artDeco, IMG.gothicGreen],
    keywords: ['heritage', 'architecture', 'history', 'historic', 'historical', 'buildings', 'gothic', 'art deco', 'monuments', 'colonial', 'victorian'],
    stops: ['Chhatrapati Shivaji Maharaj Terminus', 'Kala Ghoda heritage precinct', 'Rajabai Clock Tower & the Oval Maidan'],
    activities: [
      { id: 'cst-golden-hour', title: 'CSMT at golden hour', description: 'The station’s façade decoded, gargoyle by gargoyle.', duration: 'About 1 hr', image: IMG.cstTower },
      { id: 'oval-deco', title: 'Art Deco along the Oval', description: 'Mumbai’s Deco apartment blocks, facing the Gothic across the maidan.', duration: 'About 1 hr', image: IMG.artDeco },
      { id: 'fort-precinct', title: 'Fort precinct walk', description: 'Libraries, banks and the trace of the vanished fort walls.', duration: 'About 1½–2 hrs' },
    ],
    neighbourhoods: ['Fort', 'Kala Ghoda', 'Churchgate', 'Marine Drive'],
    bestTime: 'Early morning',
    timeNeeded: 'Half a day',
    walkNote: 'Morning light is kindest to the stone, and the streets are quieter.',
    localVoice: 'Stand at the Oval at seven in the morning and you can see two centuries facing each other.',
    experienceSlugs: ['stones-and-stories', 'harbour-and-stone'],
  },
  {
    id: 'markets',
    title: 'Shopping & Local Markets',
    kicker: 'The art of the bargain',
    teaser: 'Textiles, trinkets and the art of haggling with a smile.',
    intro:
      'Mumbai’s markets are specialised to the point of obsession — a lane for brass, a lane for wedding saris, a lane for vintage film posters. We take you to the places locals actually buy from, explain what good quality looks like, and handle the first bargain so you can enjoy the rest.',
    image: IMG.textiles,
    gallery: [IMG.streetStall, IMG.spiceBowls, IMG.spices],
    keywords: ['shopping', 'shop', 'markets', 'market', 'textiles', 'bazaar', 'fabric', 'souvenirs', 'jewellery', 'jewelry', 'antiques', 'haggle', 'haggling', 'crafts'],
    stops: ['Mangaldas Market textiles', 'Colaba Causeway stalls', 'Chor Bazaar antiques'],
    activities: [
      { id: 'textile-lanes', title: 'Textile lanes with a tailor', description: 'Choose fabric at Mangaldas and see how it is cut and stitched.', duration: 'About 2 hrs', image: IMG.textiles },
      { id: 'chor-bazaar', title: 'Chor Bazaar treasure hunt', description: 'Vintage posters, brass and gramophones — with a guide who knows fakes.', duration: 'About 1½ hrs' },
      { id: 'colaba-causeway', title: 'Colaba Causeway evening', description: 'Silver, scarves and street-side bargains near the Gateway.', duration: 'About 1–1½ hrs' },
    ],
    neighbourhoods: ['Bhuleshwar', 'Colaba', 'Chor Bazaar', 'Crawford Market'],
    bestTime: 'Late morning',
    timeNeeded: 'Half a day',
    walkNote: 'Bring small notes; our guide handles the first bargain for you. Many lanes close on Sundays.',
    localVoice: 'Haggling is a conversation, not a fight — smile first.',
    experienceSlugs: ['the-bazaar-on-two-wheels', 'flight-of-flavours'],
  },
  {
    id: 'temples',
    title: 'Temples & Spirituality',
    kicker: 'Lamps at dusk',
    teaser: 'Evening lamps at a tank older than the city around it.',
    intro:
      'Above the traffic of Malabar Hill sits Banganga, a stone water tank ringed by temples and old homes, with roots in the 12th century. Across the harbour, the rock-cut Shiva caves of Elephanta are older still. A spiritual day in Mumbai moves between ritual, music and long quiet pauses.',
    image: IMG.diyaLamps,
    gallery: [IMG.elephantaCarvings, IMG.ghatRitual],
    keywords: ['temples', 'temple', 'spiritual', 'spirituality', 'hindu', 'aarti', 'prayer', 'banganga', 'shiva', 'mandir', 'rituals', 'elephanta'],
    stops: ['Banganga Tank at dusk', 'Babulnath Temple', 'Elephanta Caves (by ferry)'],
    activities: [
      { id: 'banganga-dusk', title: 'Banganga at dusk', description: 'The tank, its temples and the evening lamps.', duration: 'About 1 hr' },
      { id: 'elephanta-caves', title: 'Elephanta cave temples', description: 'A ferry across the harbour to the great Shiva carvings.', duration: 'Half a day, incl. ferry', image: IMG.elephantaCarvings },
      { id: 'aarti', title: 'Evening aarti', description: 'Join a temple’s evening prayer with a guide to explain each step.', duration: 'About 45 min' },
    ],
    neighbourhoods: ['Malabar Hill', 'Walkeshwar', 'Elephanta Island'],
    bestTime: 'Evening',
    timeNeeded: 'An evening — or a full day with Elephanta',
    walkNote: 'Shoulders and knees covered; shoes come off at the door.',
    localVoice: 'At Banganga the city noise drops away so suddenly you notice your own footsteps.',
    experienceSlugs: ['where-the-city-prays', 'harbour-and-stone'],
  },
  {
    id: 'churches',
    title: 'Churches & Religious Heritage',
    kicker: 'Stained glass & stone',
    teaser: 'Cathedral bells, hilltop basilicas and the old Christian quarters.',
    intro:
      'Mumbai’s Christian heritage runs from St. Thomas Cathedral — the city’s oldest Anglican church, begun in the early 1700s — to the hilltop Mount Mary Basilica in Bandra and the Afghan Church in Colaba, with its memorial windows. Between them lie old East Indian and Goan neighbourhoods with their own food and festivals.',
    image: IMG.churchRoof,
    gallery: [IMG.gothicGreen, IMG.colonialArcades],
    keywords: ['church', 'churches', 'christian', 'catholic', 'cathedral', 'basilica', 'mount mary', 'christmas', 'choir'],
    stops: ['St. Thomas Cathedral, Fort', 'Afghan Church, Colaba', 'Mount Mary Basilica, Bandra'],
    activities: [
      { id: 'st-thomas', title: 'St. Thomas Cathedral visit', description: 'Memorials, stained glass and the story of early Bombay.', duration: 'About 45 min' },
      { id: 'mount-mary', title: 'Mount Mary steps', description: 'The basilica on the hill and the sea view from Bandra.', duration: 'About 1 hr' },
      { id: 'east-indian-quarter', title: 'Old Bandra village lanes', description: 'Cottages, wayside crosses and East Indian heritage.', duration: 'About 1½ hrs' },
    ],
    neighbourhoods: ['Fort', 'Colaba', 'Bandra'],
    bestTime: 'Morning',
    timeNeeded: 'Half a day',
    walkNote: 'Services take priority — we time visits around them.',
    localVoice: 'In Bandra’s old villages, every lane has a cross and every cross has a story.',
    experienceSlugs: ['stones-and-stories'],
  },
  {
    id: 'mosques',
    title: 'Mosques & Islamic Architecture',
    kicker: 'A shrine at tide’s edge',
    teaser: 'A shrine reached by a causeway the sea covers twice a day.',
    intro:
      'Haji Ali Dargah stands in the sea off Worli, reachable only by a causeway that disappears at high tide. Inland, the old city around Mohammed Ali Road holds the Jama Masjid and Minara Masjid, whose lanes become one of India’s great night-time food streets during Ramzan.',
    image: IMG.hajiAliMinaret,
    gallery: [IMG.hajiAliFacade, IMG.mumbaiCoast],
    keywords: ['mosque', 'mosques', 'islamic', 'haji ali', 'dargah', 'sufi', 'minara', 'muslim', 'qawwali', 'ramzan', 'ramadan'],
    stops: ['Haji Ali Dargah causeway', 'Jama Masjid, Kalbadevi', 'Minara Masjid & Mohammed Ali Road'],
    activities: [
      { id: 'haji-ali', title: 'Haji Ali at low tide', description: 'Walk the causeway to the dargah, timed to the tide tables.', duration: 'About 1 hr', image: IMG.hajiAliFacade },
      { id: 'old-city-mosques', title: 'Old-city mosque walk', description: 'Jama Masjid, Minara Masjid and the lanes between them.', duration: 'About 2 hrs' },
      { id: 'ramzan-nights', title: 'Ramzan food nights (seasonal)', description: 'Malpua and nalli nihari after sunset during Ramzan.', duration: 'About 2–3 hrs' },
    ],
    neighbourhoods: ['Worli', 'Mohammed Ali Road', 'Bhendi Bazaar'],
    bestTime: 'Timed to low tide',
    timeNeeded: 'Half a day',
    walkNote: 'The causeway depends on the tide; we time it for you. Modest dress, head covering for women inside.',
    localVoice: 'Watching the causeway appear out of the sea never stops being a small miracle.',
    experienceSlugs: ['flight-of-flavours'],
  },
  {
    id: 'gurudwaras',
    title: 'Gurudwaras & Langar',
    kicker: 'A kitchen that never closes',
    teaser: 'A kitchen that never closes, and the equality you can taste.',
    intro:
      'Every gurdwara runs a langar — a free community kitchen where anyone, of any faith, sits on the floor side by side and is served the same meal. Mumbai’s Sikh community, centred around Dadar and Sion, welcomes visitors to eat, and to help cook if they want to.',
    image: IMG.sikhTemple,
    gallery: [],
    keywords: ['gurudwara', 'gurudwaras', 'gurdwara', 'sikh', 'langar', 'punjabi', 'seva', 'kirtan'],
    stops: ['A Dadar gurdwara and its langar hall', 'Sion Koliwada’s Punjabi lanes', 'Langar kitchen seva'],
    activities: [
      { id: 'langar-meal', title: 'Share a langar meal', description: 'Sit with the community for the free shared meal.', duration: 'About 1 hr' },
      { id: 'langar-seva', title: 'Help in the langar kitchen', description: 'Roll rotis and serve alongside volunteers.', duration: 'About 1–2 hrs' },
      { id: 'kirtan', title: 'Morning kirtan', description: 'Devotional music in the prayer hall, with quiet explanation.', duration: 'About 45 min' },
    ],
    neighbourhoods: ['Dadar', 'Sion'],
    bestTime: 'Late morning',
    timeNeeded: 'A few hours',
    walkNote: 'Head coverings are provided at the door; shoes off, and everyone is welcome.',
    localVoice: 'In the langar nobody asks who you are. They just ask if you want more dal.',
    experienceSlugs: [],
  },
  {
    id: 'jain-buddhist',
    title: 'Jain & Buddhist Sites',
    kicker: 'Marble and rock',
    teaser: 'Marble temples and caves the monks carved in silence.',
    intro:
      'Inside Sanjay Gandhi National Park, the Kanheri Caves hold over a hundred Buddhist cells and halls cut into basalt across many centuries. Back in the city, Jain temples on Malabar Hill are carved white marble, painted ceilings and a deep calm. Together they make a quiet, contemplative day.',
    image: IMG.jainCarvings,
    gallery: [IMG.nationalPark],
    keywords: ['jain', 'buddhist', 'buddhism', 'kanheri', 'kanheri caves', 'meditation', 'monks', 'stupa', 'vipassana', 'pagoda'],
    stops: ['Kanheri Caves, Sanjay Gandhi National Park', 'Jain temple, Malabar Hill', 'Global Vipassana Pagoda, Gorai'],
    activities: [
      { id: 'kanheri', title: 'Kanheri Caves morning', description: 'Climb through the rock-cut monastery before the heat.', duration: 'About 3 hrs' },
      { id: 'jain-temple', title: 'Jain temple visit', description: 'Marble carving and the principles of Jain practice.', duration: 'About 45 min' },
      { id: 'pagoda', title: 'Global Vipassana Pagoda', description: 'A vast meditation dome by the sea at Gorai.', duration: 'About 2 hrs' },
    ],
    neighbourhoods: ['Sanjay Gandhi National Park', 'Malabar Hill', 'Gorai'],
    bestTime: 'Early morning',
    timeNeeded: 'A full day (the sites are far apart)',
    walkNote: 'Kanheri involves steps and uneven rock; leather items stay outside Jain temples.',
    localVoice: 'At Kanheri you can sit in a monk’s cell and hear nothing but birds — inside city limits.',
    experienceSlugs: ['where-the-city-prays'],
  },
  {
    id: 'adventure',
    title: 'Adventure & Outdoors',
    kicker: 'Wild inside the city',
    teaser: 'Forest trails, dawn rides and the national park inside city limits.',
    intro:
      'Mumbai is one of very few megacities with a national park inside its limits — Sanjay Gandhi National Park, with forest trails, lakes and rock-cut caves. Add dawn cycling through empty south Bombay streets and a ferry across the harbour, and the city reveals a far greener side.',
    image: IMG.nationalPark,
    gallery: [IMG.harborBoats, IMG.marineDriveDawn],
    keywords: ['adventure', 'adventurous', 'outdoors', 'outdoor', 'trek', 'trekking', 'hike', 'hiking', 'kayak', 'kayaking', 'cycling', 'cycle', 'bike ride', 'national park', 'forest', 'nature trail'],
    stops: ['Sanjay Gandhi National Park trail', 'Harbour ferry to Mandwa', 'Dawn cycling, South Bombay'],
    activities: [
      { id: 'sgnp-trail', title: 'National park forest trail', description: 'A guided morning walk on the park’s trails.', duration: 'About 2–3 hrs', image: IMG.nationalPark },
      { id: 'dawn-cycle', title: 'Dawn cycle ride', description: 'South Bombay’s landmarks on two wheels before the traffic.', duration: 'About 2 hrs' },
      { id: 'harbour-ferry', title: 'Harbour ferry crossing', description: 'Across to Mandwa for a coastal afternoon.', duration: 'Half a day', image: IMG.harborBoats },
    ],
    neighbourhoods: ['Sanjay Gandhi National Park', 'Colaba', 'Marine Drive'],
    bestTime: 'Sunrise',
    timeNeeded: 'Half a day to a full day',
    walkNote: 'Reasonable fitness needed; bikes and helmets provided.',
    localVoice: 'At 6 a.m. South Bombay belongs to cyclists, joggers and the crows.',
    experienceSlugs: ['the-bazaar-on-two-wheels', 'harbour-and-stone'],
  },
  {
    id: 'nature-coastal',
    title: 'Nature & Coastal',
    kicker: 'The sea in every direction',
    teaser: 'Mangroves, mudflats and the flamingos that winter in the suburbs.',
    intro:
      'Mumbai is a city of islands, and the sea is never far away. Each winter, flamingos arrive in large numbers at the Thane Creek mudflats. On the western edge, sea walls and promenades catch the sunsets. A coastal day slows the city right down.',
    image: IMG.mumbaiCoast,
    gallery: [IMG.marineDriveDawn, IMG.arabianSeaSunset, IMG.seaWaves],
    keywords: ['nature', 'coast', 'coastal', 'beach', 'beaches', 'flamingo', 'flamingos', 'mangroves', 'birds', 'birdwatching', 'seaside', 'sea', 'ocean', 'sunsets'],
    stops: ['Thane Creek flamingo mudflats', 'Bandra Fort sea wall', 'Marine Drive promenade'],
    activities: [
      { id: 'flamingos', title: 'Flamingo boat or shore walk', description: 'Thane Creek in season, with binoculars and patience.', duration: 'About 2–3 hrs' },
      { id: 'bandra-sunset', title: 'Sunset at Bandra Fort', description: 'The ruined fort, the sea link and the evening light.', duration: 'About 1 hr' },
      { id: 'marine-drive-walk', title: 'Marine Drive promenade', description: 'The Queen’s Necklace on foot, from Nariman Point to Chowpatty.', duration: 'About 1–1½ hrs', image: IMG.marineDriveDawn },
    ],
    neighbourhoods: ['Bandra', 'Marine Drive', 'Thane Creek'],
    bestTime: 'Sunrise or sunset',
    timeNeeded: 'Half a day',
    walkNote: 'Flamingos are usually seen between roughly November and May; we check sightings before you go.',
    localVoice: 'Pink birds by the thousand, a few kilometres from office towers. Mumbai is strange like that.',
    experienceSlugs: ['midnight-in-the-maximum-city', 'harbour-and-stone'],
  },
  {
    id: 'music',
    title: 'Music & Entertainment',
    kicker: 'After the curtain rises',
    teaser: 'Qawwali nights, jazz rooms and the balcony seats that matter.',
    intro:
      'From the National Centre for the Performing Arts at Nariman Point to small jazz rooms and devotional qawwali, Mumbai’s music runs from classical to cabaret. We check what is actually on that week and build an evening around it.',
    image: IMG.concert,
    gallery: [IMG.dancer, IMG.kathakali, IMG.danceFeet],
    keywords: ['music', 'concert', 'concerts', 'jazz', 'qawwali', 'live music', 'band', 'theatre', 'theater', 'performance', 'classical music', 'gig'],
    stops: ['NCPA, Nariman Point', 'An intimate jazz room in Fort', 'Haji Ali qawwali evening'],
    activities: [
      { id: 'ncpa-evening', title: 'An evening at NCPA', description: 'Classical, dance or theatre — chosen from that week’s programme.', duration: 'About 2–3 hrs' },
      { id: 'jazz-room', title: 'Jazz and supper', description: 'A small live room with good food and a late set.', duration: 'About 2–3 hrs' },
      { id: 'dance-performance', title: 'Classical dance performance', description: 'Bharatanatyam or Kathak, with a short introduction beforehand.', duration: 'About 2 hrs' },
    ],
    neighbourhoods: ['Nariman Point', 'Fort', 'Bandra'],
    bestTime: 'Evening',
    timeNeeded: 'An evening',
    walkNote: 'Programme-dependent; we check what is on that week before quoting.',
    localVoice: 'The best seat in Mumbai is whichever one is closest to the tabla.',
    experienceSlugs: ['the-art-district'],
  },
  {
    id: 'art-photography',
    title: 'Art & Photography',
    kicker: 'Streets that curate themselves',
    teaser: 'Galleries, gallerists and the streets that curate themselves.',
    intro:
      'Kala Ghoda is Mumbai’s art district: Jehangir Art Gallery, contemporary spaces in old warehouses, and the annual Kala Ghoda Arts Festival. Bandra adds street murals and photogenic lanes. Bring a camera — we build in time to stop and shoot.',
    image: IMG.photographerAlley,
    gallery: [IMG.artDeco, IMG.colorfulStreet],
    keywords: ['art', 'arts', 'gallery', 'galleries', 'photography', 'photographs', 'photo walk', 'murals', 'street art', 'artist', 'artists', 'exhibition', 'painting', 'museum'],
    stops: ['Kala Ghoda galleries', 'Bandra mural lanes', 'Sir J.J. School of Art campus'],
    activities: [
      { id: 'gallery-hop', title: 'Kala Ghoda gallery hop', description: 'Three or four galleries, chosen for what is showing now.', duration: 'About 2 hrs' },
      { id: 'photo-walk', title: 'Photography walk', description: 'Light, faces and frames — and how to catch them on your phone.', duration: 'About 2–3 hrs', image: IMG.photographerAlley },
      { id: 'mural-trail', title: 'Bandra mural trail', description: 'Street art and the artists behind it.', duration: 'About 1½ hrs' },
    ],
    neighbourhoods: ['Kala Ghoda', 'Fort', 'Bandra'],
    bestTime: 'Morning light',
    timeNeeded: 'Half a day',
    walkNote: 'Gallery line-ups change monthly — every walk differs. Many galleries close on Mondays.',
    localVoice: 'In Kala Ghoda the walls between galleries are often as interesting as the walls inside them.',
    experienceSlugs: ['the-art-district', 'stones-and-stories'],
  },
  {
    id: 'bollywood',
    title: 'Bollywood & Cinema',
    kicker: 'Lights, camera, Mumbai',
    teaser: 'From film-city floors to the single-screen palaces still breathing.',
    intro:
      'Hindi cinema was born here and still runs the city’s dreams. Art Deco single screens like Regal Cinema survive alongside the studios of Film City in Goregaon. A cinema day can include a dance class, a shoot visit when permitted, and a film with a crowd that cheers.',
    image: IMG.filmSet,
    gallery: [IMG.neonNight, IMG.danceFeet],
    keywords: ['bollywood', 'film', 'films', 'movie', 'movies', 'cinema', 'actors', 'film city', 'screening', 'hindi cinema'],
    stops: ['Regal Cinema, Colaba', 'Royal Opera House, Girgaon', 'Film City studios, Goregaon (permits permitting)'],
    activities: [
      { id: 'bollywood-dance', title: 'Bollywood dance class', description: 'Learn a song sequence with a choreographer.', duration: 'About 1½ hrs' },
      { id: 'single-screen', title: 'Single-screen show', description: 'A Hindi film in an Art Deco cinema, with a guide.', duration: 'About 3 hrs' },
      { id: 'studio-visit', title: 'Studio visit (on request)', description: 'A look behind the scenes when productions allow.', duration: 'About 2–3 hrs' },
    ],
    neighbourhoods: ['Colaba', 'Girgaon', 'Goregaon', 'Bandra'],
    bestTime: 'Afternoon',
    timeNeeded: 'Half a day',
    walkNote: 'Studio access is never guaranteed and needs several working days of notice.',
    localVoice: 'Watch a blockbuster in a single screen once. The audience is half the film.',
    experienceSlugs: ['the-art-district', 'midnight-in-the-maximum-city'],
  },
  {
    id: 'local-life',
    title: 'Culture & Local Life',
    kicker: 'How the city works',
    teaser: 'Dabbawalas, dhobi ghats and the commute that holds it all together.',
    intro:
      'Mumbai runs on systems you can watch in motion: dabbawalas delivering home-cooked lunches across the city by train and bicycle, the open-air laundry of Mahalaxmi Dhobi Ghat, and suburban trains that carry millions a day. This is the city at work, seen with respect.',
    image: IMG.dabbawala,
    gallery: [IMG.dhobiGhat, IMG.platform, IMG.trainInterior],
    keywords: ['culture', 'local life', 'dabbawala', 'dabbawalas', 'commute', 'local train', 'trains', 'everyday life', 'daily life', 'dhobi ghat', 'chawl'],
    stops: ['Mahalaxmi Dhobi Ghat viewpoint', 'Dabbawala handover at a station', 'A local train ride, off-peak'],
    activities: [
      { id: 'dabbawala-handover', title: 'Watch the dabbawala handover', description: 'The late-morning lunchbox relay at a busy station.', duration: 'About 1 hr', image: IMG.dabbawala },
      { id: 'dhobi-ghat', title: 'Dhobi Ghat visit', description: 'The open-air laundry, with the families who run it.', duration: 'About 45 min', image: IMG.dhobiGhat },
      { id: 'local-train', title: 'Local train ride', description: 'An off-peak ride with a guide, explained stop by stop.', duration: 'About 1 hr', image: IMG.trainInterior },
    ],
    neighbourhoods: ['Mahalaxmi', 'Churchgate', 'Dadar'],
    bestTime: 'Late morning on weekdays',
    timeNeeded: 'Half a day',
    walkNote: 'Dabbawalas work Monday to Saturday; we avoid peak-hour trains.',
    localVoice: 'The dabbawalas never use an app. Watch them once and you will understand why they do not need one.',
    experienceSlugs: ['the-city-that-moves', 'the-bazaar-on-two-wheels'],
  },
  {
    id: 'hidden-gems',
    title: 'Hidden Gems & Offbeat',
    kicker: 'The lanes between',
    teaser: 'The lanes the guidebooks gave up on, and the stories that stayed.',
    intro:
      'Khotachiwadi’s wooden-balconied cottages in Girgaon, the quiet colonnades of Ballard Estate, and Sassoon Dock’s fish auction at dawn — Mumbai hides small worlds behind its big ones. These routes change often, because the best ones should not get crowded.',
    image: IMG.colorfulStreet,
    gallery: [IMG.colonialArcades, IMG.fishingBoats],
    keywords: ['hidden', 'hidden gems', 'offbeat', 'off the beaten track', 'off-beat', 'secret', 'unusual', 'quirky', 'lesser known', 'lesser-known', 'undiscovered'],
    stops: ['Khotachiwadi heritage village, Girgaon', 'Ballard Estate’s quiet arcades', 'Sassoon Dock at dawn'],
    activities: [
      { id: 'khotachiwadi', title: 'Khotachiwadi lanes', description: 'Wooden balconies and East Indian homes in the middle of the city.', duration: 'About 1 hr' },
      { id: 'sassoon-dock', title: 'Sassoon Dock at dawn', description: 'The fishing fleet unloads and the auctions begin.', duration: 'About 1 hr', image: IMG.fishingBoats },
      { id: 'ballard-estate', title: 'Ballard Estate stroll', description: 'Edwardian offices, quiet streets and a café stop.', duration: 'About 1 hr' },
    ],
    neighbourhoods: ['Girgaon', 'Ballard Estate', 'Colaba'],
    bestTime: 'Early morning',
    timeNeeded: 'Half a day',
    walkNote: 'Routes rotate; residents’ privacy always comes first.',
    localVoice: 'Two minutes from a six-lane road there is a lane where people still dry fish on the roof.',
    experienceSlugs: ['the-bazaar-on-two-wheels', 'the-city-that-moves'],
  },
  {
    id: 'nightlife',
    title: 'Nightlife & Evening',
    kicker: 'The other city',
    teaser: 'The Queen’s Necklace, late-night kebabs and chai long after midnight.',
    intro:
      'When the office towers empty, Mumbai changes shape. Marine Drive lights up into the Queen’s Necklace, Colaba’s late-night kebab counters fire up, and Bandra’s bars and rooftops fill. A night here can be a slow promenade or a proper night out.',
    image: IMG.marineDriveNight,
    gallery: [IMG.skylineNight, IMG.neonNight, IMG.seaLinkSunset],
    keywords: ['nightlife', 'night out', 'bars', 'bar', 'clubs', 'club', 'clubbing', 'drinks', 'cocktails', 'party', 'rooftop', 'pub'],
    stops: ['Marine Drive after dark', 'Late-night kebabs in Colaba', 'A Bandra rooftop bar'],
    activities: [
      { id: 'queens-necklace', title: 'Queen’s Necklace walk', description: 'Marine Drive lit up, with chai on the sea wall.', duration: 'About 1 hr', image: IMG.marineDriveNight },
      { id: 'late-kebabs', title: 'Late-night kebab run', description: 'Colaba’s street grills after the restaurants close.', duration: 'About 1½ hrs' },
      { id: 'rooftop', title: 'Rooftop drinks in Bandra', description: 'Cocktails with a view of the sea link.', duration: 'About 1½ hrs' },
    ],
    neighbourhoods: ['Marine Drive', 'Colaba', 'Bandra', 'Lower Parel'],
    bestTime: 'After 9 pm',
    timeNeeded: 'An evening',
    walkNote: 'Best on Friday and Saturday nights; private car between stops.',
    localVoice: 'Mumbai does not really sleep. It just changes who is awake.',
    experienceSlugs: ['midnight-in-the-maximum-city', 'flight-of-flavours'],
  },
];

export const getTheme = (id: string) => themes.find((t) => t.id === id);

export interface Pairing {
  a: string;
  b: string;
  reason: string;
}

export const pairings: Pairing[] = [
  { a: 'street-food', b: 'markets', reason: 'The spice arcades lead straight into the bazaar lanes that buy from them.' },
  { a: 'heritage', b: 'art-photography', reason: 'The same few blocks of Fort hold the great buildings and the great galleries.' },
  { a: 'temples', b: 'mosques', reason: 'Two traditions of prayer along one coastline — timed around dusk and the tide.' },
  { a: 'local-life', b: 'heritage', reason: 'The commute ends exactly where the Gothic revival begins, at CSMT.' },
  { a: 'nature-coastal', b: 'adventure', reason: 'Morning in the national park, sunset on the sea wall — Mumbai’s green side.' },
  { a: 'bollywood', b: 'music', reason: 'Screen nostalgia by day, a live set by night.' },
  { a: 'churches', b: 'hidden-gems', reason: 'Bandra and Girgaon’s old Christian villages are the city’s best-kept lanes.' },
  { a: 'gurudwaras', b: 'street-food', reason: 'Share langar at noon, then follow the flavours into the bazaars.' },
  { a: 'jain-buddhist', b: 'temples', reason: 'A contemplative day of marble, rock-cut caves and evening lamps.' },
  { a: 'jain-buddhist', b: 'adventure', reason: 'Kanheri’s caves sit right on the national park’s forest trails.' },
  { a: 'nightlife', b: 'street-food', reason: 'Late-night kebabs are the best possible bridge between two bars.' },
  { a: 'nightlife', b: 'music', reason: 'A concert first, then the city’s late rooms.' },
  { a: 'mosques', b: 'street-food', reason: 'The old city’s mosques and its most famous food street share the same lanes.' },
  { a: 'art-photography', b: 'hidden-gems', reason: 'The offbeat lanes are where the best photographs are.' },
  { a: 'local-life', b: 'markets', reason: 'Follow the city’s supply lines from wholesale lanes to kitchens.' },
  { a: 'bollywood', b: 'nightlife', reason: 'An Art Deco cinema, then Marine Drive lit up like a film set.' },
  { a: 'churches', b: 'heritage', reason: 'St. Thomas Cathedral sits at the heart of the Fort heritage precinct.' },
  { a: 'gurudwaras', b: 'local-life', reason: 'Langar is everyday Mumbai at its most generous.' },
  { a: 'nature-coastal', b: 'nightlife', reason: 'Sunset on the sea wall, then the Queen’s Necklace lights up.' },
];

/** Pairing suggestions for a selection, strongest (most-connected) first, never repeating selected themes. */
export function suggestPairings(selected: string[]): { theme: Theme; reason: string; from: string }[] {
  const out = new Map<string, { theme: Theme; reason: string; from: string; score: number }>();
  for (const p of pairings) {
    for (const [have, other] of [[p.a, p.b], [p.b, p.a]] as const) {
      if (!selected.includes(have) || selected.includes(other)) continue;
      const theme = getTheme(other);
      if (!theme) continue;
      const existing = out.get(other);
      if (existing) existing.score += 1;
      else out.set(other, { theme, reason: p.reason, from: have, score: 1 });
    }
  }
  return [...out.values()].sort((a, b) => b.score - a.score).map(({ theme, reason, from }) => ({ theme, reason, from }));
}

export function relatedThemes(id: string): Theme[] {
  return suggestPairings([id]).map((s) => s.theme);
}
