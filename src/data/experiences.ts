export interface Experience {
  slug: string;
  title: string;
  tagline: string;
  category: 'Food' | 'Culture' | 'Heritage' | 'Neighbourhoods' | 'Art';
  neighbourhood: string;
  duration: string;
  groupSize: string;
  price: number;
  image: string;
  gallery: string[];
  story: string;
  highlights: string[];
  itinerary: { time: string; title: string; description: string }[];
  goodToKnow: string[];
}

export const IMG = {
  heroGateway: 'https://images.pexels.com/photos/21319632/pexels-photo-21319632.jpeg?auto=compress&cs=tinysrgb&w=1920',
  gatewaySunset: 'https://images.pexels.com/photos/36874536/pexels-photo-36874536.jpeg?auto=compress&cs=tinysrgb&w=1600',
  gatewayWater: 'https://images.pexels.com/photos/40002879/pexels-photo-40002879.jpeg?auto=compress&cs=tinysrgb&w=1200',
  gatewayDay: 'https://images.pexels.com/photos/6522114/pexels-photo-6522114.jpeg?auto=compress&cs=tinysrgb&w=1200',
  gatewayBirds: 'https://images.pexels.com/photos/8034398/pexels-photo-8034398.jpeg?auto=compress&cs=tinysrgb&w=1200',
  seaLinkSunset: 'https://images.pexels.com/photos/14232429/pexels-photo-14232429.jpeg?auto=compress&cs=tinysrgb&w=1600',
  skylineNight: 'https://images.pexels.com/photos/5414582/pexels-photo-5414582.jpeg?auto=compress&cs=tinysrgb&w=1600',
  marineDriveNight: 'https://images.pexels.com/photos/33948766/pexels-photo-33948766.jpeg?auto=compress&cs=tinysrgb&w=1600',
  marineDriveDawn: 'https://images.pexels.com/photos/41319664/pexels-photo-41319664.jpeg?auto=compress&cs=tinysrgb&w=1600',
  arabianSeaSunset: 'https://images.pexels.com/photos/38204024/pexels-photo-38204024.jpeg?auto=compress&cs=tinysrgb&w=1600',
  spices: 'https://images.pexels.com/photos/30319219/pexels-photo-30319219.jpeg?auto=compress&cs=tinysrgb&w=1200',
  spiceBowls: 'https://images.pexels.com/photos/6808976/pexels-photo-6808976.jpeg?auto=compress&cs=tinysrgb&w=1200',
  streetSnacks: 'https://images.pexels.com/photos/40867610/pexels-photo-40867610.jpeg?auto=compress&cs=tinysrgb&w=1200',
  streetStall: 'https://images.pexels.com/photos/984534/pexels-photo-984534.jpeg?auto=compress&cs=tinysrgb&w=1200',
  dhobiGhat: 'https://images.pexels.com/photos/15528022/pexels-photo-15528022.jpeg?auto=compress&cs=tinysrgb&w=1200',
  dabbawala: 'https://images.pexels.com/photos/33224085/pexels-photo-33224085.jpeg?auto=compress&cs=tinysrgb&w=1200',
  ghatRitual: 'https://images.pexels.com/photos/40255409/pexels-photo-40255409.jpeg?auto=compress&cs=tinysrgb&w=1200',
  laundryPortrait: 'https://images.pexels.com/photos/13920691/pexels-photo-13920691.jpeg?auto=compress&cs=tinysrgb&w=1200',
  cstTower: 'https://images.pexels.com/photos/18205634/pexels-photo-18205634.jpeg?auto=compress&cs=tinysrgb&w=1200',
  cstArchitecture: 'https://images.pexels.com/photos/13079396/pexels-photo-13079396.jpeg?auto=compress&cs=tinysrgb&w=1200',
  cstDetail: 'https://images.pexels.com/photos/10382547/pexels-photo-10382547.jpeg?auto=compress&cs=tinysrgb&w=1200',
  gothicGreen: 'https://images.pexels.com/photos/37562788/pexels-photo-37562788.jpeg?auto=compress&cs=tinysrgb&w=1200',
  platform: 'https://images.pexels.com/photos/37678059/pexels-photo-37678059.jpeg?auto=compress&cs=tinysrgb&w=1200',
  trainInterior: 'https://images.pexels.com/photos/18776000/pexels-photo-18776000.jpeg?auto=compress&cs=tinysrgb&w=1200',
  trainSunset: 'https://images.pexels.com/photos/32487829/pexels-photo-32487829.jpeg?auto=compress&cs=tinysrgb&w=1200',
  trainsAerial: 'https://images.pexels.com/photos/4805704/pexels-photo-4805704.jpeg?auto=compress&cs=tinysrgb&w=1200',
  elephantaCarvings: 'https://images.pexels.com/photos/18209328/pexels-photo-18209328.jpeg?auto=compress&cs=tinysrgb&w=1200',
  harborBoats: 'https://images.pexels.com/photos/41456442/pexels-photo-41456442.jpeg?auto=compress&cs=tinysrgb&w=1200',
  harborMoody: 'https://images.pexels.com/photos/574311/pexels-photo-574311.jpeg?auto=compress&cs=tinysrgb&w=1200',
  dancer: 'https://images.pexels.com/photos/36121661/pexels-photo-36121661.jpeg?auto=compress&cs=tinysrgb&w=1200',
  kathakali: 'https://images.pexels.com/photos/31843397/pexels-photo-31843397.jpeg?auto=compress&cs=tinysrgb&w=1200',
  danceFeet: 'https://images.pexels.com/photos/30481585/pexels-photo-30481585.jpeg?auto=compress&cs=tinysrgb&w=1200',
  yellowTaxis: 'https://images.pexels.com/photos/19891962/pexels-photo-19891962.jpeg?auto=compress&cs=tinysrgb&w=1200',
  colonialArcades: 'https://images.pexels.com/photos/40564804/pexels-photo-40564804.jpeg?auto=compress&cs=tinysrgb&w=1200',
  colorfulStreet: 'https://images.pexels.com/photos/19346787/pexels-photo-19346787.jpeg?auto=compress&cs=tinysrgb&w=1200',
  textiles: 'https://images.pexels.com/photos/40194220/pexels-photo-40194220.jpeg?auto=compress&cs=tinysrgb&w=1200',
  diyaLamps: 'https://images.pexels.com/photos/41171780/pexels-photo-41171780.jpeg?auto=compress&cs=tinysrgb&w=1200',
  churchRoof: 'https://images.pexels.com/photos/36582237/pexels-photo-36582237.jpeg?auto=compress&cs=tinysrgb&w=1200',
  fishingBoats: 'https://images.pexels.com/photos/9169886/pexels-photo-9169886.jpeg?auto=compress&cs=tinysrgb&w=1200',
  sikhTemple: 'https://images.pexels.com/photos/36778982/pexels-photo-36778982.jpeg?auto=compress&cs=tinysrgb&w=1200',
  jainCarvings: 'https://images.pexels.com/photos/29449926/pexels-photo-29449926.jpeg?auto=compress&cs=tinysrgb&w=1200',
  kayaking: 'https://images.pexels.com/photos/37527658/pexels-photo-37527658.jpeg?auto=compress&cs=tinysrgb&w=1200',
  nationalPark: 'https://images.pexels.com/photos/30686959/pexels-photo-30686959.jpeg?auto=compress&cs=tinysrgb&w=1200',
  concert: 'https://images.pexels.com/photos/30497160/pexels-photo-30497160.jpeg?auto=compress&cs=tinysrgb&w=1200',
  photographerAlley: 'https://images.pexels.com/photos/1356284/pexels-photo-1356284.jpeg?auto=compress&cs=tinysrgb&w=1200',
  filmSet: 'https://images.pexels.com/photos/36748862/pexels-photo-36748862.jpeg?auto=compress&cs=tinysrgb&w=1200',
  neonNight: 'https://images.pexels.com/photos/20557935/pexels-photo-20557935.jpeg?auto=compress&cs=tinysrgb&w=1200',
  artDeco: 'https://images.pexels.com/photos/35983213/pexels-photo-35983213.jpeg?auto=compress&cs=tinysrgb&w=1200',
  aerialCity: 'https://images.pexels.com/photos/27549125/pexels-photo-27549125.jpeg?auto=compress&cs=tinysrgb&w=1200',
  seaWaves: 'https://images.pexels.com/photos/2643760/pexels-photo-2643760.jpeg?auto=compress&cs=tinysrgb&w=1200',
  mumbaiCoast: 'https://images.pexels.com/photos/30471072/pexels-photo-30471072.jpeg?auto=compress&cs=tinysrgb&w=1200',
  hajiAliMinaret: 'https://images.pexels.com/photos/14369714/pexels-photo-14369714.jpeg?auto=compress&cs=tinysrgb&w=1200',
  hajiAliFacade: 'https://images.pexels.com/photos/14358858/pexels-photo-14358858.jpeg?auto=compress&cs=tinysrgb&w=1200',
};

export const experiences: Experience[] = [
  {
    slug: 'flight-of-flavours',
    title: 'Flight of Flavours',
    tagline:
      'Eat your way through the lanes that never stopped cooking — from dawn chai to midnight biryani.',
    category: 'Food',
    neighbourhood: 'Mohammed Ali Road & Crawford Market',
    duration: '4 hours',
    groupSize: 'Up to 6 guests',
    price: 4800,
    image: IMG.streetSnacks,
    gallery: [IMG.spices, IMG.streetStall, IMG.spiceBowls],
    story:
      'Mumbai does not eat in restaurants. It eats on the street, at the market, off paper plates balanced on car bonnets. This walk follows a single day of appetite: the first sizzle of butter on a tavva at dawn, the spice merchants of Crawford Market weighing cardamom like precious stones, and a family that has been stacking kebabs since 1975. You will taste around twelve things. You will not need dinner.',
    highlights: [
      'Taste around 12 dishes and snacks across five family-run stalls',
      'Walk the spice arcades of Crawford Market with a merchant',
      'Learn to read a menu written on a wall, in Urdu, from 1974',
      'Finish with a dessert the city argues about',
    ],
    itinerary: [
      {
        time: '16:30',
        title: 'Chai & orientation',
        description:
          'Meet over cutting chai near Crawford Market and set the rules: small bites, many stops, no rushing.',
      },
      {
        time: '17:00',
        title: 'The spice arcades',
        description:
          'Move through alleys of dried chillies and rock salt. A third-generation merchant explains what Mumbai does to food that no other city dares.',
      },
      {
        time: '18:15',
        title: 'The tawa masters',
        description:
          'Watch signature dishes made on cast-iron plates that have not cooled since the 1970s. Taste them seconds off the fire.',
      },
      {
        time: '19:30',
        title: 'Sweet endings',
        description:
          'End at a dessert counter where the queue is the recommendation. Your guide settles the age-old phirni versus malpua debate.',
      },
    ],
    goodToKnow: [
      'Vegetarian route available — tell us when booking',
      'We eat standing up more often than sitting down',
      'Bring small notes; most vendors are cash-only',
      'Runs every evening, rain or (lightly) shine',
    ],
  },
  {
    slug: 'stones-and-stories',
    title: 'Stones & Stories',
    tagline:
      'A Gothic revival masterpiece, a fort that became a city, and the architects who built Bombay twice.',
    category: 'Heritage',
    neighbourhood: 'Fort & Kala Ghoda',
    duration: '3.5 hours',
    groupSize: 'Up to 8 guests',
    price: 3900,
    image: IMG.cstArchitecture,
    gallery: [IMG.cstTower, IMG.cstDetail, IMG.gothicGreen],
    story:
      'In thirty years, Bombay grew from a cluster of islands into the first city of the Empire. The buildings it left behind are not museum pieces — they are courthouses, newspapers and railway stations, still arguing about the news. This walk reads the city like a text: the Freemason symbols hiding above doorways, the wool-and-basalt trade in the stones, and the young Indian architects who out-designed their colonial teachers.',
    highlights: [
      'Enter buildings most visitors only photograph from outside',
      'Decode the Gothic, Indo-Saracenic and Art Deco styles in one walk',
      'Stand under the 26-storey stone tower of CST at golden hour',
      'Finish inside the art district with a look at working galleries',
    ],
    itinerary: [
      {
        time: '09:00',
        title: 'The Fort that vanished',
        description:
          'Begin where the city began, at the gates of a fort demolished a century and a half ago. The footprint is still there if you know where to stand.',
      },
      {
        time: '10:00',
        title: 'Kala Ghoda & thepress',
        description:
          'Walk the heritage mile: libraries, newspaper houses and the grand Premabhai building, with stories of the Bombay Renaissance.',
      },
      {
        time: '11:00',
        title: 'Chhatrapati Shivaji Terminus',
        description:
          'Close at the railway cathedral of Victorian Gothic, a UNESCO World Heritage site, timed for the best light on its stone facade.',
      },
    ],
    goodToKnow: [
      'Indoors for most of the route — perfect in monsoon and summer',
      'About 2.5 km of gentle walking with several seated breaks',
      'Private school and student groups welcome',
      'Runs every morning except Mondays',
    ],
  },
  {
    slug: 'the-city-that-moves',
    title: 'The City That Moves',
    tagline:
      'Ride the local train, meet the dabbawalas, and understand the 200-year-old logistics miracle behind a nine-million-commute day.',
    category: 'Neighbourhoods',
    neighbourhood: 'CST to Mahalaxmi',
    duration: '5 hours',
    groupSize: 'Up to 4 guests',
    price: 5200,
    image: IMG.trainInterior,
    gallery: [IMG.platform, IMG.trainsAerial, IMG.dabbawala],
    story:
      'Every working day, Mumbai moves the population of a small country and gets most of them home for dinner. This is the only experience in the city that rides the network rather than admiring it: a first-class local with the regulars, the coded tiffins of the dabbawala brotherhood, and the open-air laundry that has pressed the city\u2019s shirts since 1890. It ends with your hands washed and your worldview rearranged.',
    highlights: [
      'Ride the local train in the first-class compartment with a regular',
      'Watch the dabbawala lunchbox relay sorted by hand, without a computer',
      'Look into the 1,000 washing pens of the Dhobi Ghat',
      'Learn to read the station code colours like a commuter',
    ],
    itinerary: [
      {
        time: '10:30',
        title: 'Platform one',
        description:
          'Meet at a heritage station, collect your train ticket and your guide\u2019s hard-won platform wisdom.',
      },
      {
        time: '11:00',
        title: 'The main line',
        description:
          'Ride the local north with the office crowd. Learn the etiquette, the vocabulary and the unwritten physics of the crowd.',
      },
      {
        time: '12:30',
        title: 'The lunchbox brotherhood',
        description:
          'Meet a dabbawala mid-route. Trace one lunchbox from kitchen to desk, a delivery system studied by Harvard.',
      },
      {
        time: '13:30',
        title: 'Dhobi Ghat',
        description:
          'Stand above the world\u2019s largest open-air laundry as 8,000 kilos of the city\u2019s clothes get beaten clean by hand.',
      },
    ],
    goodToKnow: [
      'Reserved first-class compartment section with your guide throughout',
      'Modest dressing recommended — you are riding with the city, not touring it',
      'Not suitable for guests with limited mobility; lots of stairs and crowds',
      'Runs Monday to Friday, avoiding the weekend timetable',
    ],
  },
  {
    slug: 'harbour-and-stone',
    title: 'Harbour & Stone',
    tagline:
      'Cross the water to a 1,500-year-old cave temple that time forgot — and come back by ferry for the best skyline in Asia.',
    category: 'Culture',
    neighbourhood: 'Gateway of India & Elephanta Island',
    duration: '7 hours',
    groupSize: 'Up to 8 guests',
    price: 6400,
    image: IMG.elephantaCarvings,
    gallery: [IMG.harborBoats, IMG.gatewaySunset, IMG.gatewayWater],
    story:
      'Forty minutes off the coast of the loudest city in India lies an island where monks carved a god out of a mountain in silence. The Elephanta caves were already ancient when the Portuguese named them after a statue they later knocked over. This is the day trip that gives you back the sea: the harbour crossing, the toy train, the climb through forest, and the three-faced Maheshmurti that has watched the water for fifteen centuries.',
    highlights: [
      'Private boat crossing with the story of the harbour on the way out',
      'See the great Maheshmurti — one of the masterpieces of Indian art',
      'Walk the island forest trail, ending at cannon points and viewpoints',
      'Return ferry timed for the golden hour against the skyline',
    ],
    itinerary: [
      {
        time: '08:30',
        title: 'The Gateway',
        description:
          'Meet beneath the basalt arch built for a king who never came. Board the first crossing of the day.',
      },
      {
        time: '09:15',
        title: 'The crossing',
        description:
          'Sixty minutes across the harbour with city and sea birds for company. Your guide sets up the story of the caves.',
      },
      {
        time: '10:30',
        title: 'The caves',
        description:
          'Walk the forest path and step into the cool dark of the Great Cave. An hour with the sculptures, unrushed.',
      },
      {
        time: '13:00',
        title: 'Lunch above the sea',
        description:
          'Seafood (or veg) thali at a family kitchen on the island, then the return ferry into the sunset.',
      },
    ],
    goodToKnow: [
      'Ferry and cave entry tickets arranged for you',
      'Cave closures on Mondays — plan around it',
      'About 120 steps up to the caves, at island pace',
      'Carry sun protection; the deck is exposed',
    ],
  },
  {
    slug: 'where-the-city-prays',
    title: 'Where the City Prays',
    tagline:
      'Six religions, one street: an evening with the temples, mosques, fire temples and shrines that share a postcode.',
    category: 'Culture',
    neighbourhood: 'Walkeshwar to Babulnath',
    duration: '3 hours',
    groupSize: 'Up to 6 guests',
    price: 4100,
    image: IMG.ghatRitual,
    gallery: [IMG.dhobiGhat, IMG.gatewayDay, IMG.colorfulStreet],
    story:
      'Mumbai is one of the few cities where a temple, a mosque, a church and a fire temple can share a single street and mostly mind their own business. This evening walk drops in on each of them — a 10th-century Shiva temple by the Banganga tank, a Zoroastrian fire you will not photograph, a Sufi shrine at the water\u2019s edge — and asks what the city believes in when it is not working.',
    highlights: [
      'Attend evening aarti at a temple older than the city itself',
      'Understand the Parsi fire temple tradition from outside and history',
      'Stand at Haji Ali\u2019s causeway as the tide changes',
      'A quiet route that most visitors never find',
    ],
    itinerary: [
      {
        time: '17:00',
        title: 'Banganga at golden hour',
        description:
          'Begin at a freshwater tank surrounded by temples, as the lamps are lit and the priests begin the evening.',
      },
      {
        time: '18:00',
        title: 'The fire that never goes out',
        description:
          'Learn the story of the Parsi refugees and their 3,000-year-old flame, and the vote of gratitude Mumbai owes them.',
      },
      {
        time: '18:45',
        title: 'The causeway',
        description:
          'End at the sea shrine of Haji Ali as the tide decides who may approach. Silence, gulls and the last light.',
      },
    ],
    goodToKnow: [
      'Shoes come off at several stops; carry socks if you like',
      'Conservative dress covers shoulders and knees',
      'Interior photography is not permitted at two of the stops',
      'Runs Tuesday to Sunday, always at dusk',
    ],
  },
  {
    slug: 'the-art-district',
    title: 'The Art District',
    tagline:
      'Galleries, street art and a 150-year-old art school: how Mumbai paints, argues and sells its own image.',
    category: 'Art',
    neighbourhood: 'Kala Ghoda & Bandra',
    duration: '3.5 hours',
    groupSize: 'Up to 6 guests',
    price: 4400,
    image: IMG.dancer,
    gallery: [IMG.kathakali, IMG.danceFeet, IMG.colonialArcades],
    story:
      'Bombay has always been India\u2019s gallery of itself: the first art school, the first film, the first modernist collective. Walk the museum mile with a curator\u2019s eye, step into working galleries where the artist is often present, and end across the bandstand wall in Bandra where the street does the curating. You will leave with strong opinions about at least one painting.',
    highlights: [
      'Visit three working galleries with a guide who knows the gallerists',
      'Decode the mural wall at Bandra with the artists\u2019 backstories',
      'Explore the country\u2019s oldest art school courtyard',
      'Meet one emerging artist in their studio (subject to their mood)',
    ],
    itinerary: [
      {
        time: '11:00',
        title: 'The museum mile',
        description:
          'Begin at the Lion Gate of the art district with a short, opinionated history of the Bombay school.',
      },
      {
        time: '12:00',
        title: 'Galleries & studios',
        description:
          'Step into two or three working galleries. Learn what to look for and what the city\u2019s collectors are buying.',
      },
      {
        time: '13:15',
        title: 'The street wall',
        description:
          'Cross to Bandra for the open-air murals, where contemporary Mumbai argues with itself in public.',
      },
    ],
    goodToKnow: [
      'Mostly flat walking; air-conditioned stops in between',
      'Gallery line-ups change — every walk is different',
      'Great for teenagers and art students',
      'Runs Wednesday to Sunday',
    ],
  },
  {
    slug: 'midnight-in-the-maximum-city',
    title: 'Midnight in the Maximum City',
    tagline:
      'The city at 1 a.m.: marine drives, night markets, and the people who keep Mumbai awake so it can sleep.',
    category: 'Neighbourhoods',
    neighbourhood: 'Marine Drive to Bandra',
    duration: '4 hours',
    groupSize: 'Up to 4 guests',
    price: 5600,
    image: IMG.marineDriveNight,
    gallery: [IMG.skylineNight, IMG.seaLinkSunset, IMG.arabianSeaSunset],
    story:
      'Mumbai does not shut, it dims. From 11 p.m. the city belongs to bakers pulling the first bread of the day, to taxi unions drinking chai, to lovers on the parapet at Marine Drive. This drive-and-walk traces the night shift of the metropolis: the Queen\u2019s Necklace lit end to end, a bakery that starts work while you are finishing dinner, and the last fish market of the small hours.',
    highlights: [
      'See the full Queen\u2019s Necklace illuminated from the best vantage point',
      'Visit a 24-hour bakery mid-production',
      'Walk the promenade with the city\u2019s night regulars',
      'End with the first tea of the morning at 3 a.m.',
    ],
    itinerary: [
      {
        time: '23:00',
        title: 'The necklace',
        description:
          'Meet at Nariman Point and walk the curve of Marine Drive as the last of the city\'s lights take over.',
      },
      {
        time: '00:30',
        title: 'The night bakers',
        description:
          'Slip into a bakery where the ovens run all night. Bread, chai and the crew who work the unsociable hours.',
      },
      {
        time: '02:00',
        title: 'The sea link',
        description:
          'Drive the Bandra-Worli Sea Link without a single honk, then walk the fort wall as the city finally cools.',
      },
    ],
    goodToKnow: [
      'Late start, later finish — plan to sleep in',
      'Air-conditioned car between stops',
      'Runs Friday and Saturday nights only',
      'Carry a light layer; the sea breeze is cool',
    ],
  },
  {
    slug: 'the-bazaar-on-two-wheels',
    title: 'The Bazaar on Two Wheels',
    tagline:
      'A dawn bicycle ride through the wholesale markets before the city wakes up and the streets belong to the sellers.',
    category: 'Neighbourhoods',
    neighbourhood: 'Bhaykhala to Sassoon Dock',
    duration: '4 hours',
    groupSize: 'Up to 8 guests',
    price: 3900,
    image: IMG.spices,
    gallery: [IMG.streetStall, IMG.spiceBowls, IMG.dhobiGhat],
    story:
      'At 5:45 a.m., Mumbai belongs to the people who feed it. On quiet streets by bicycle, you will ride through the flower market at full tilt, watch the morning catch come in at Sassoon Dock, and eat the best misal in the city at a stall that opens before the sun does. By 10 a.m. the streets are impossible. You will have seen them empty.',
    highlights: [
      'Cycle the empty streets of South Bombay at first light',
      'Stand in the flower market as three tonnes of marigold arrive',
      'Watch the day\u2019s catch come in at Sassoon Dock',
      'Breakfast at a legendary misal stall before the queue',
    ],
    itinerary: [
      {
        time: '05:45',
        title: 'Wheels up',
        description:
          'Meet your guide, get fitted on a bike, and roll into streets you will not recognise in two hours.',
      },
      {
        time: '06:15',
        title: 'The flower market',
        description:
          'Stand in the middle of the marigold economy as the day\u2019s blooms are traded by the kilo.',
      },
      {
        time: '07:30',
        title: 'Sassoon Dock',
        description:
          'The fishing boats come in. The dock cats approve. Your guide explains the trade that built a coastline.',
      },
      {
        time: '08:45',
        title: 'Misal & goodbye',
        description:
          'End at a breakfast stall older than independent India, eating the city\u2019s boldest breakfast.',
      },
    ],
    goodToKnow: [
      'Comfortable bikes and helmets provided',
      'You must be able to ride a bicycle',
      'Very early start — hotel pickup can be arranged',
      'Runs daily except during heavy monsoon rain',
    ],
  },
];

export const getExperience = (slug: string) => experiences.find((e) => e.slug === slug);
