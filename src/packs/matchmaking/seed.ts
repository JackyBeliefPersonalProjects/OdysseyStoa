import type { ContentBundle } from '@/portability/types'
import { L, rich, richL } from '../seed-utils'

/**
 * Starter content for the matchmaking pack: a fictional, free matchmaking service with one
 * address in Manhattan, in English, Traditional Chinese and Spanish.
 *
 * Every member here is made up. They are adults (all over 18), their pictures are drawn
 * placeholders marked "Sample" (see scripts/pack-art/matchmaking/placeholders.ts), and every
 * profile value (height, weight, measurements and so on) is invented. Replace them with real members who signed up and
 * agreed to a public profile. Addresses are made up and phone numbers are 555 test numbers.
 */

const days = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString()

const opt = (value: string, en: string, zh: string, es: string) => ({ value, label: L(en, zh, es) })

const media = (id: string, filename: string, en: string, zh: string, es: string) => ({
  id,
  filename,
  alt: L(en, zh, es),
})

const portrait = (id: string, file: string, name: string) =>
  media(
    id,
    file,
    `Sample illustration for ${name}'s profile`,
    `${name} 的示例插畫頭像`,
    `Ilustración de ejemplo del perfil de ${name}`,
  )

type Lang =
  | 'english'
  | 'mandarin'
  | 'cantonese'
  | 'spanish'
  | 'korean'
  | 'french'
  | 'italian'
  | 'russian'
  | 'hindi'

interface Member {
  key: string
  name: string
  zhName?: string
  age: number
  height: string
  /** Pounds. */
  weight: number
  /** Bust-waist-hip in inches, e.g. "34-25-36". */
  measurements: string
  ethnicity: 'asian' | 'black' | 'latina' | 'white' | 'middle-eastern' | 'south-asian' | 'mixed'
  skinTone: 'fair' | 'light' | 'olive' | 'tan' | 'brown' | 'dark'
  languages: Lang[]
  featured?: boolean
  matched?: boolean
  summary: [string, string, string]
  about: [string[], string[], string[]]
}

const members: Member[] = [
  {
    key: 'sophia',
    name: 'Sophia',
    age: 29,
    height: '5′6″ (168 cm)',
    weight: 121,
    measurements: '34-25-35',
    ethnicity: 'asian',
    skinTone: 'fair',
    languages: ['english', 'mandarin'],
    featured: true,
    summary: [
      'Designs libraries by day, hunts for the city’s best dumplings by night.',
      '白天設計圖書館，晚上尋找全紐約最好吃的餃子。',
      'De día diseña bibliotecas; de noche busca los mejores dumplings de la ciudad.',
    ],
    about: [
      [
        'I grew up between Taipei and New Jersey and have lived in Manhattan for six years. Weekends are tennis in Central Park, a museum, and a long dinner with friends.',
        'Looking for someone curious and kind who still likes to plan a proper date.',
      ],
      [
        '我在台北和紐澤西長大，在曼哈頓住了六年。週末通常是中央公園打網球、逛博物館，再和朋友慢慢吃一頓晚餐。',
        '希望認識一個好奇、善良，而且還願意好好安排約會的人。',
      ],
      [
        'Crecí entre Taipéi y Nueva Jersey y llevo seis años en Manhattan. Los fines de semana: tenis en Central Park, un museo y una cena larga con amigos.',
        'Busco a alguien curioso y amable a quien todavía le guste planear una buena cita.',
      ],
    ],
  },
  {
    key: 'isabella',
    name: 'Isabella',
    age: 31,
    height: '5′4″ (163 cm)',
    weight: 132,
    measurements: '36-27-38',
    ethnicity: 'latina',
    skinTone: 'tan',
    languages: ['english', 'spanish'],
    featured: true,
    summary: [
      'Salsa on Thursdays, brunch on Sundays, and a big laugh in between.',
      '週四跳騷莎，週日吃早午餐，中間笑聲不斷。',
      'Salsa los jueves, brunch los domingos y muchas risas entre medio.',
    ],
    about: [
      [
        'I work with kids all week, so I am patient and hard to scare. My family is from Puerto Rico and Sunday lunch is non-negotiable.',
        'Ready for something serious with a man who loves family and music.',
      ],
      [
        '我整週都在照顧小朋友，所以很有耐心，也不太容易被嚇到。家人來自波多黎各，週日午餐一定要一起吃。',
        '想認真交往，希望對方重視家庭、喜歡音樂。',
      ],
      [
        'Trabajo con niños toda la semana, así que tengo paciencia y no me asusto fácil. Mi familia es de Puerto Rico y el almuerzo del domingo no se negocia.',
        'Busco algo serio con un hombre que ame la familia y la música.',
      ],
    ],
  },
  {
    key: 'meilin',
    name: 'Mei Lin',
    zhName: '美琳',
    age: 27,
    height: '5′3″ (160 cm)',
    weight: 108,
    measurements: '32-24-34',
    ethnicity: 'asian',
    skinTone: 'fair',
    languages: ['english', 'cantonese', 'mandarin'],
    featured: true,
    summary: [
      'Film camera, hiking boots and a strong opinion on bubble tea.',
      '底片相機、登山鞋，對珍奶很有主見。',
      'Cámara de rollo, botas de montaña y una opinión firme sobre el bubble tea.',
    ],
    about: [
      [
        'Born in Hong Kong, raised in Queens. I shoot film on weekend hikes upstate and spend too long choosing the right cafe.',
        'Hoping to meet someone easygoing who likes a day outdoors as much as a quiet night in.',
      ],
      [
        '在香港出生，在皇后區長大。週末去上州健行時會帶底片相機，挑咖啡店會挑很久。',
        '希望認識隨和的人，既喜歡戶外的一天，也享受安靜的夜晚。',
      ],
      [
        'Nací en Hong Kong y crecí en Queens. Hago fotos con película en las caminatas de fin de semana y tardo demasiado en elegir café.',
        'Quiero conocer a alguien tranquilo, que disfrute tanto un día al aire libre como una noche en casa.',
      ],
    ],
  },
  {
    key: 'camila',
    name: 'Camila',
    age: 33,
    height: '5′7″ (170 cm)',
    weight: 138,
    measurements: '36-28-38',
    ethnicity: 'latina',
    skinTone: 'olive',
    languages: ['english', 'spanish'],
    summary: [
      'Jazz bars, morning runs along the Hudson and a book in every bag.',
      '爵士酒吧、哈德遜河畔晨跑，包包裡永遠有一本書。',
      'Bares de jazz, carreras matutinas por el Hudson y un libro en cada bolso.',
    ],
    about: [
      [
        'I argue for a living, so at home I prefer good conversation over winning. Dominican roots, New York heart.',
        'Looking for a confident, warm partner who reads and laughs easily.',
      ],
      [
        '工作上天天辯論，所以下班後更喜歡好好聊天，而不是爭輸贏。多明尼加血統，紐約的心。',
        '希望對方自信、溫暖，愛看書也愛笑。',
      ],
      [
        'Discuto por trabajo, así que en casa prefiero una buena conversación a ganar. Raíces dominicanas, corazón neoyorquino.',
        'Busco una pareja segura y cálida que lea y se ría con facilidad.',
      ],
    ],
  },
  {
    key: 'hannah',
    name: 'Hannah',
    age: 30,
    height: '5′5″ (165 cm)',
    weight: 117,
    measurements: '33-24-35',
    ethnicity: 'asian',
    skinTone: 'light',
    languages: ['english', 'korean'],
    featured: true,
    summary: [
      'Sunrise yoga, a good flat white and a passport that is never far away.',
      '日出瑜伽、一杯好的白咖啡，護照永遠放在手邊。',
      'Yoga al amanecer, un buen flat white y un pasaporte siempre a mano.',
    ],
    about: [
      [
        'I have been to 23 countries and still think the view from Gantry Plaza is one of the best. Calm, organized and a great travel planner.',
        'I would love to meet someone who wants a family and a few adventures first.',
      ],
      [
        '去過 23 個國家，但還是覺得甘特里廣場的夜景是最美的之一。個性沉穩、有條理，很會規劃旅行。',
        '希望認識想成家、也想先一起去冒險的人。',
      ],
      [
        'He visitado 23 países y sigo pensando que la vista desde Gantry Plaza es de las mejores. Tranquila, organizada y buena planeando viajes.',
        'Me encantaría conocer a alguien que quiera formar una familia y vivir algunas aventuras antes.',
      ],
    ],
  },
  {
    key: 'olivia',
    name: 'Olivia',
    age: 35,
    height: '5′8″ (173 cm)',
    weight: 137,
    measurements: '35-27-37',
    ethnicity: 'white',
    skinTone: 'fair',
    languages: ['english', 'french'],
    summary: [
      'Wine tastings, Broadway matinees and a very spoiled golden retriever.',
      '品酒會、百老匯日場，還有一隻被寵壞的黃金獵犬。',
      'Catas de vino, matinés en Broadway y un golden retriever muy consentido.',
    ],
    about: [
      [
        'I spent four years in Paris and came back with better French and higher standards for bread. My dog, Biscuit, has to approve.',
        'Looking for a grown-up relationship with someone who is honest and fun.',
      ],
      [
        '在巴黎住了四年，回來後法文變好了，對麵包的要求也變高了。我的狗 Biscuit 也要投贊成票。',
        '想找一段成熟的感情，對方真誠又有趣。',
      ],
      [
        'Viví cuatro años en París y volví con mejor francés y más exigencia con el pan. Mi perro, Biscuit, tiene que dar el visto bueno.',
        'Busco una relación madura con alguien honesto y divertido.',
      ],
    ],
  },
  {
    key: 'grace',
    name: 'Grace',
    age: 26,
    height: '5′4″ (163 cm)',
    weight: 110,
    measurements: '32-24-34',
    ethnicity: 'asian',
    skinTone: 'light',
    languages: ['english', 'mandarin'],
    featured: true,
    summary: [
      'Gallery openings on Thursdays, pilates on Saturdays, dumplings any day.',
      '週四看畫廊開幕，週六上皮拉提斯，餃子哪天都可以。',
      'Inauguraciones de galerías los jueves, pilates los sábados, dumplings cualquier día.',
    ],
    about: [
      [
        'Numbers at work, colour everywhere else. I moved from Shanghai for college and stayed for the energy.',
        'I like to get to know someone as a friend first and see where it goes.',
      ],
      [
        '工作上和數字打交道，生活裡則到處是色彩。從上海來念大學，因為喜歡這座城市的活力就留下來了。',
        '喜歡先當朋友慢慢認識，順其自然。',
      ],
      [
        'Números en el trabajo, color en todo lo demás. Vine de Shanghái para la universidad y me quedé por la energía.',
        'Prefiero conocer a alguien primero como amigo y ver qué pasa.',
      ],
    ],
  },
  {
    key: 'valentina',
    name: 'Valentina',
    age: 28,
    height: '5′5″ (165 cm)',
    weight: 128,
    measurements: '35-26-37',
    ethnicity: 'white',
    skinTone: 'olive',
    languages: ['english', 'italian'],
    summary: [
      'Bakes before sunrise, digs through vinyl after lunch, bikes everywhere.',
      '天亮前開始烤甜點，午後去挖黑膠，去哪都騎單車。',
      'Hornea antes del amanecer, busca vinilos después del almuerzo y va en bici a todas partes.',
    ],
    about: [
      [
        'From Bologna, in Brooklyn for five years. I will absolutely bring dessert to a second date.',
        'Looking for someone gentle, curious and up for a bike ride over the bridge.',
      ],
      [
        '來自波隆那，在布魯克林住了五年。第二次約會我一定會帶甜點。',
        '希望對方溫柔、好奇，願意一起騎車過橋。',
      ],
      [
        'De Bolonia, cinco años en Brooklyn. Te aseguro que llevaré postre a la segunda cita.',
        'Busco a alguien tierno, curioso y con ganas de cruzar el puente en bici.',
      ],
    ],
  },
  {
    key: 'ava',
    name: 'Ava',
    age: 32,
    height: '5′7″ (170 cm)',
    weight: 141,
    measurements: '36-28-39',
    ethnicity: 'black',
    skinTone: 'brown',
    languages: ['english'],
    featured: true,
    summary: [
      'Teaches English, sings in a choir and knows every jazz spot uptown.',
      '教英文、在合唱團唱歌，上城的爵士樂據點她都熟。',
      'Enseña inglés, canta en un coro y conoce cada local de jazz del norte de Manhattan.',
    ],
    about: [
      [
        'Harlem born and raised. I mentor students, sing on Sundays and keep a list of the best live music in the city.',
        'Hoping to meet a kind, steady man who is ready to build something real.',
      ],
      [
        '土生土長的哈林人。平常輔導學生，週日唱詩，還有一份全紐約現場音樂清單。',
        '希望認識善良、穩重、準備好認真經營感情的人。',
      ],
      [
        'Nacida y criada en Harlem. Soy mentora de estudiantes, canto los domingos y tengo una lista de la mejor música en vivo de la ciudad.',
        'Quiero conocer a un hombre amable y estable, listo para construir algo de verdad.',
      ],
    ],
  },
  {
    key: 'natalia',
    name: 'Natalia',
    age: 30,
    height: '5′9″ (175 cm)',
    weight: 130,
    measurements: '34-25-36',
    ethnicity: 'white',
    skinTone: 'fair',
    languages: ['english', 'russian'],
    summary: [
      'Plays in a chamber orchestra and walks the boardwalk in every season.',
      '在室內樂團拉小提琴，一年四季都愛在海濱木棧道散步。',
      'Toca en una orquesta de cámara y pasea por el malecón en cualquier estación.',
    ],
    about: [
      [
        'Music is my job and my hobby. Winters I skate in Bryant Park, summers I swim at Brighton Beach.',
        'Looking for a calm, thoughtful partner who enjoys a concert now and then.',
      ],
      [
        '音樂是我的工作，也是興趣。冬天去布萊恩公園溜冰，夏天在布萊頓海灘游泳。',
        '希望認識沉穩、體貼，偶爾願意一起聽音樂會的人。',
      ],
      [
        'La música es mi trabajo y mi pasatiempo. En invierno patino en Bryant Park y en verano nado en Brighton Beach.',
        'Busco una pareja tranquila y atenta que disfrute un concierto de vez en cuando.',
      ],
    ],
  },
  {
    key: 'jasmine',
    name: 'Jasmine',
    age: 29,
    height: '5′4″ (163 cm)',
    weight: 123,
    measurements: '34-26-36',
    ethnicity: 'south-asian',
    skinTone: 'tan',
    languages: ['english', 'hindi'],
    summary: [
      'Writes code, teaches a Bollywood dance class and hosts board-game nights.',
      '寫程式、教寶萊塢舞蹈課，還常辦桌遊之夜。',
      'Programa, da una clase de baile Bollywood y organiza noches de juegos de mesa.',
    ],
    about: [
      [
        'I am the friend who organizes the group trip and the one who cooks for everyone after. Big family, bigger heart.',
        'Hoping for someone playful and dependable who wants a real partnership.',
      ],
      [
        '我是那個負責安排團體旅行、之後還會煮飯給大家吃的朋友。大家庭，心更大。',
        '希望對方有趣又可靠，想要真正的伴侶關係。',
      ],
      [
        'Soy la amiga que organiza el viaje en grupo y luego cocina para todos. Familia grande, corazón más grande.',
        'Busco a alguien divertido y confiable que quiera una relación de verdad.',
      ],
    ],
  },
  {
    key: 'lucia',
    name: 'Lucía',
    age: 37,
    height: '5′6″ (168 cm)',
    weight: 129,
    measurements: '35-26-37',
    ethnicity: 'latina',
    skinTone: 'olive',
    languages: ['english', 'spanish'],
    matched: true,
    summary: [
      'Opera at Lincoln Center, sailing in the summer, cooking for friends.',
      '林肯中心聽歌劇，夏天去航海，喜歡下廚宴請朋友。',
      'Ópera en el Lincoln Center, vela en verano y cocinar para amigos.',
    ],
    about: [
      [
        'Born in Madrid, ten years in New York. I work hard and rest well: good food, the sea and people I love.',
        'Currently matched and taking a break. Thank you for understanding.',
      ],
      [
        '生於馬德里，在紐約十年。認真工作，也好好休息：美食、大海和我愛的人。',
        '目前已在交往，暫停配對，謝謝你的理解。',
      ],
      [
        'Nací en Madrid y llevo diez años en Nueva York. Trabajo mucho y descanso bien: buena comida, el mar y la gente que quiero.',
        'Ahora estoy en una relación y en pausa. Gracias por entenderlo.',
      ],
    ],
  },
]

/**
 * Free "name: value" lines per member (the `specs` field), in English, Traditional Chinese and
 * Spanish: star sign, neighbourhood and an ideal first date. All invented, like the rest.
 */
type Tri = [string, string, string]
const ZODIAC: Record<string, Tri> = {
  aries: ['Aries', '牡羊座', 'Aries'],
  taurus: ['Taurus', '金牛座', 'Tauro'],
  gemini: ['Gemini', '雙子座', 'Géminis'],
  cancer: ['Cancer', '巨蟹座', 'Cáncer'],
  leo: ['Leo', '獅子座', 'Leo'],
  virgo: ['Virgo', '處女座', 'Virgo'],
  libra: ['Libra', '天秤座', 'Libra'],
  scorpio: ['Scorpio', '天蠍座', 'Escorpio'],
  sagittarius: ['Sagittarius', '射手座', 'Sagitario'],
  capricorn: ['Capricorn', '摩羯座', 'Capricornio'],
  aquarius: ['Aquarius', '水瓶座', 'Acuario'],
  pisces: ['Pisces', '雙魚座', 'Piscis'],
}
const SPEC_NAMES: Tri[] = [
  ['Star sign', '星座', 'Signo'],
  ['Neighborhood', '居住地區', 'Barrio'],
  ['Ideal first date', '理想的第一次約會', 'Primera cita ideal'],
]
const memberSpecs: Record<string, { zodiac: keyof typeof ZODIAC; hood: Tri; date: Tri }> = {
  sophia: { zodiac: 'virgo', hood: ['Long Island City', '長島市', 'Long Island City'], date: ['Dumplings in Flushing, then a bookstore', '法拉盛吃餃子，再逛書店', 'Dumplings en Flushing y luego una librería'] },
  isabella: { zodiac: 'leo', hood: ['Washington Heights', '華盛頓高地', 'Washington Heights'], date: ['A salsa class and late tacos', '一堂騷莎舞課加宵夜塔可', 'Una clase de salsa y tacos tarde'] },
  meilin: { zodiac: 'gemini', hood: ['Williamsburg', '威廉斯堡', 'Williamsburg'], date: ['A photo walk and bubble tea', '邊散步邊拍照，再喝杯珍奶', 'Un paseo de fotos y té de burbujas'] },
  camila: { zodiac: 'libra', hood: ['West Village', '西村', 'West Village'], date: ['A jazz bar with a good table', '找間有好位子的爵士酒吧', 'Un bar de jazz con buena mesa'] },
  hannah: { zodiac: 'sagittarius', hood: ['Park Slope', '公園坡', 'Park Slope'], date: ['Coffee and a walk in Prospect Park', '喝咖啡，再去展望公園散步', 'Café y un paseo por Prospect Park'] },
  olivia: { zodiac: 'taurus', hood: ['Upper West Side', '上西城', 'Upper West Side'], date: ['A Broadway matinee and a glass of wine', '看場百老匯午場，再喝杯紅酒', 'Una matiné en Broadway y una copa de vino'] },
  grace: { zodiac: 'pisces', hood: ['Chelsea', '雀兒喜', 'Chelsea'], date: ['A gallery opening, then dumplings', '看畫廊開幕展，再去吃餃子', 'Una inauguración de galería y luego dumplings'] },
  valentina: { zodiac: 'aries', hood: ['Astoria', '阿斯托利亞', 'Astoria'], date: ['Fresh pastries and a record shop', '剛出爐的麵包，再逛唱片行', 'Pan recién hecho y una tienda de discos'] },
  ava: { zodiac: 'cancer', hood: ['Harlem', '哈林區', 'Harlem'], date: ['Live jazz uptown', '上城聽現場爵士', 'Jazz en vivo en el norte de la ciudad'] },
  natalia: { zodiac: 'capricorn', hood: ['Brighton Beach', '布萊頓海灘', 'Brighton Beach'], date: ['A chamber concert and a boardwalk stroll', '聽室內樂音樂會，再去木棧道散步', 'Un concierto de cámara y un paseo por el malecón'] },
  jasmine: { zodiac: 'aquarius', hood: ['Jersey City', '澤西市', 'Jersey City'], date: ['A board-game café', '去桌遊咖啡館', 'Un café de juegos de mesa'] },
  lucia: { zodiac: 'scorpio', hood: ['Upper East Side', '上東城', 'Upper East Side'], date: ['Tapas and the opera', '吃西班牙小菜，再聽歌劇', 'Tapas y ópera'] },
}
const specsOf = (m: Member, lang: 0 | 1 | 2) => {
  const s = memberSpecs[m.key]
  if (!s) return undefined
  return [ZODIAC[s.zodiac], s.hood, s.date].map((value, i) => ({ name: SPEC_NAMES[i][lang], value: value[lang] }))
}

/** Sample members shown as "Coming soon": profile approved, not yet open for introductions. */
const UPCOMING = new Set(['hannah', 'jasmine'])

const memberListing = (m: Member) => ({
  id: `l-${m.key}`,
  _status: 'published',
  slug: m.key,
  listingType: 'type-members',
  featured: m.featured ?? false,
  soldOut: m.matched ?? false,
  comingSoon: UPCOMING.has(m.key),
  coverImage: `m-${m.key}`,
  // Two more pictures and a short clip per member (mock media, see scripts/pack-art/matchmaking/extras.ts).
  gallery: [`m-${m.key}-2`, `m-${m.key}-3`],
  video: `v-${m.key}`,
  title: L(m.name, m.zhName ?? m.name, m.name),
  summary: L(...m.summary),
  description: richL(...m.about),
  attributes: {
    age: m.age,
    height: m.height,
    weight: m.weight,
    measurements: m.measurements,
    ethnicity: m.ethnicity,
    skinTone: m.skinTone,
    languages: m.languages,
    specs: specsOf(m, 0),
    consent: true,
  },
  localizedAttributes: { 'zh-Hant': { specs: specsOf(m, 1) }, es: { specs: specsOf(m, 2) } },
})

/** A heading followed by paragraphs, as Lexical rich text. */
const section = (title: string, ...paragraphs: string[]) => {
  const doc = rich(...paragraphs)
  doc.root.children.unshift({
    type: 'heading',
    tag: 'h2',
    format: '',
    indent: 0,
    version: 1,
    direction: 'ltr',
    children: [
      { type: 'text', text: title, format: 0, style: '', mode: 'normal', detail: 0, version: 1 },
    ],
  } as unknown as (typeof doc.root.children)[number])
  return doc
}

const howItWorks = {
  en: section(
    'How it works',
    '1. Tell us about yourself. Send a short note or message us on WhatsApp, Telegram or WeChat. You must be 18 or older.',
    '2. Meet your matchmaker. We meet every member in person, in our Midtown office or a café, before anyone sees their profile.',
    '3. Choose what to share. Your profile goes on the site only if you say yes, and you can pause or remove it any time.',
    '4. Get introduced. When two people are both interested, we arrange a first date in a public place: a café, a museum, a lounge.',
    'It is all free. We never charge members, and we never sell anything on this site.',
  ),
  'zh-Hant': section(
    '服務流程',
    '1. 介紹你自己。留個言，或透過 WhatsApp、Telegram、微信聯絡我們。必須年滿 18 歲。',
    '2. 和紅娘見面。每位會員在資料公開前，都會先和紅娘在中城辦公室或咖啡館面談。',
    '3. 由你決定公開什麼。只有你同意，資料才會放上網站；隨時可以暫停或刪除。',
    '4. 安排認識。雙方都有意願時，我們會安排在公共場所第一次見面：咖啡館、博物館或酒廊。',
    '全程免費。我們不向會員收費，網站上也不賣任何東西。',
  ),
  es: section(
    'Cómo funciona',
    '1. Cuéntanos de ti. Déjanos un mensaje o escríbenos por WhatsApp, Telegram o WeChat. Debes tener 18 años o más.',
    '2. Conoce a tu casamentera. Nos reunimos en persona con cada miembro, en nuestra oficina de Midtown o en un café, antes de publicar su perfil.',
    '3. Tú decides qué compartir. Tu perfil solo aparece en el sitio si dices que sí, y puedes pausarlo o quitarlo cuando quieras.',
    '4. Te presentamos. Cuando a las dos personas les interesa, organizamos una primera cita en un lugar público: un café, un museo, un lounge.',
    'Todo es gratis. Nunca cobramos a los miembros y no vendemos nada en este sitio.',
  ),
}

const safety = {
  en: section(
    'Safety and privacy',
    'Adults only. Members and visitors must be 18 or older.',
    'Consent first. Each member chose to be shown here and can ask us to take their profile down at any time. Photos and details are never shared with third parties.',
    'Public first dates. We only arrange first meetings in public places, and we never give out a phone number or address unless both people agree.',
    'No payments, no gifts. We never ask for money. If anyone asks you for money, gift cards or crypto, stop and tell us.',
    'Something wrong? Tell us and we will remove the profile while we look into it.',
  ),
  'zh-Hant': section(
    '安全與隱私',
    '僅限成年人。會員與訪客都必須年滿 18 歲。',
    '本人同意優先。每位會員都是自願公開，也可以隨時請我們下架資料。照片和資料絕不提供給第三方。',
    '初次見面在公共場所。我們只安排在公共場所初次見面；未經雙方同意，不會提供電話或住址。',
    '不收錢、不收禮。我們從不向任何人收費。如果有人向你要錢、禮品卡或加密貨幣，請立即停止並告訴我們。',
    '發現問題？告訴我們，我們會先下架再查證。',
  ),
  es: section(
    'Seguridad y privacidad',
    'Solo adultos. Miembros y visitantes deben tener 18 años o más.',
    'Primero el consentimiento. Cada miembro eligió aparecer aquí y puede pedirnos que retiremos su perfil en cualquier momento. Nunca compartimos fotos ni datos con terceros.',
    'Primeras citas en público. Solo organizamos primeros encuentros en lugares públicos y nunca damos un teléfono o dirección sin el acuerdo de ambas personas.',
    'Sin pagos ni regalos. Nunca pedimos dinero. Si alguien te pide dinero, tarjetas de regalo o criptomonedas, detente y avísanos.',
    '¿Algo no está bien? Avísanos y retiraremos el perfil mientras lo revisamos.',
  ),
}

export const matchmakingSeed: ContentBundle = {
  format: 'odysseystoa-content',
  version: 1,
  pack: 'matchmaking',
  defaultLocale: 'en',
  globals: {
    site: {
      name: L('Uptown Hearts', 'Uptown Hearts 上城之心', 'Uptown Hearts'),
      tagline: L(
        'Free, personal matchmaking for New York singles.',
        '紐約單身男女的免費真人紅娘服務。',
        'Casamentera personal y gratuita para solteros de Nueva York.',
      ),
      theme: 'velvet',
      languages: ['zh-Hant', 'es'],
      navigation: [
        { label: L('Women', '女士', 'Mujeres'), href: '/listings?type=members' },
        { label: L('How it works', '服務流程', 'Cómo funciona'), href: '/how-it-works' },
        { label: L('Visit us', '聯絡我們', 'Visítanos'), href: '/visit' },
      ],
      footerText: L(
        'Meetings with your matchmaker by appointment, in our Midtown office or a café nearby.',
        '與紅娘面談請先預約，地點在中城辦公室或附近咖啡館。',
        'Citas con tu casamentera con reserva previa, en nuestra oficina de Midtown o un café cercano.',
      ),
      phone: '+1 212 555 0186',
      email: 'hello@example.com',
      contactChannels: [
        { type: 'whatsapp', value: '+1 212 555 0186', placements: ['header', 'footer', 'listing'] },
        { type: 'telegram', value: 'uptownhearts_demo', placements: ['footer', 'listing'] },
        { type: 'wechat', value: 'uptownhearts_demo', placements: ['footer', 'listing'] },
        { type: 'phone', value: '+1 212 555 0186', placements: ['footer'] },
        { type: 'email', value: 'hello@example.com', placements: ['footer'] },
      ],
      business: {
        streetAddress: '350 Example Avenue, Suite 12',
        locality: 'New York',
        region: 'NY',
        postalCode: '10017',
        country: 'US',
        latitude: 40.7527,
        longitude: -73.9772,
        timeZone: 'America/New_York',
        openingHours: [
          { days: ['Tu', 'We', 'Th', 'Fr'], opens: '12:00', closes: '20:00' },
          { days: ['Sa'], opens: '11:00', closes: '18:00' },
        ],
      },
      metaDescription: L(
        'Free, personal matchmaking in New York. Meet members who chose to share their profile, and let a matchmaker introduce you. 18+ only.',
        '紐約免費真人紅娘服務。認識自願公開資料的會員，由紅娘為你引介。僅限 18 歲以上。',
        'Casamentera personal y gratuita en Nueva York. Conoce a miembros que eligieron compartir su perfil y deja que una casamentera te presente. Solo mayores de 18.',
      ),
    },
  },
  collections: {
    media: [
      media(
        'm-hero',
        'hero-skyline.jpg',
        'Illustration of the New York skyline at night with soft city lights',
        '夜晚紐約天際線與柔和城市燈光的插畫',
        'Ilustración del horizonte de Nueva York de noche con luces suaves',
      ),
      media(
        'm-mixer',
        'mixer.jpg',
        'Illustration of two cocktail glasses touching in a warmly lit lounge',
        '溫暖燈光酒廊中兩只雞尾酒杯輕碰的插畫',
        'Ilustración de dos copas brindando en un lounge con luz cálida',
      ),
      ...members.flatMap((m) => [
        portrait(`m-${m.key}`, `member-${m.key}.jpg`, m.name),
        portrait(`m-${m.key}-2`, `member-${m.key}-2.jpg`, m.name),
        portrait(`m-${m.key}-3`, `member-${m.key}-3.jpg`, m.name),
        media(
          `v-${m.key}`,
          `member-${m.key}.mp4`,
          `Sample short video for ${m.name}'s profile`,
          `${m.name} 的示例短影片`,
          `Video corto de ejemplo del perfil de ${m.name}`,
        ),
      ]),
      portrait('m-evelyn', 'team-evelyn.jpg', 'Evelyn'),
      portrait('m-rosa', 'team-rosa.jpg', 'Rosa'),
      portrait('m-iris', 'team-iris.jpg', 'Iris'),
    ],
    'listing-types': [
      {
        id: 'type-members',
        slug: 'members',
        title: L('Member', '會員', 'Miembro'),
        pluralLabel: L('Members', '會員', 'Miembros'),
        fields: [
          {
            name: 'age',
            label: L('Age', '年齡', 'Edad'),
            type: 'number',
            required: true,
            showInCard: true,
            helpText: L(
              'Members must be 18 or older. Younger ages are refused when you save.',
              '會員必須年滿 18 歲，填寫未滿 18 歲將無法儲存。',
              'Los miembros deben tener 18 años o más. Una edad menor no se puede guardar.',
            ),
          },
          {
            name: 'height',
            label: L('Height', '身高', 'Estatura'),
            type: 'text',
            showInCard: true,
            helpText: L('For example 5′6″ (168 cm).', '例如 5′6″ (168 cm)。', 'Por ejemplo 5′6″ (168 cm).'),
          },
          {
            name: 'weight',
            label: L('Weight', '體重', 'Peso'),
            type: 'number',
            unit: 'lb',
          },
          {
            name: 'measurements',
            label: L('Measurements', '三圍', 'Medidas'),
            type: 'text',
            helpText: L(
              'Bust-waist-hip in inches, for example 34-25-36.',
              '胸圍-腰圍-臀圍（英寸），例如 34-25-36。',
              'Busto-cintura-cadera en pulgadas, por ejemplo 34-25-36.',
            ),
          },
          {
            name: 'ethnicity',
            label: L('Ethnicity', '種族', 'Origen étnico'),
            type: 'select',
            filterable: true,
            options: [
              opt('asian', 'Asian', '亞裔', 'Asiática'),
              opt('black', 'Black', '非裔', 'Afrodescendiente'),
              opt('latina', 'Latina', '拉丁裔', 'Latina'),
              opt('white', 'White', '白人', 'Blanca'),
              opt('middle-eastern', 'Middle Eastern', '中東裔', 'Del Medio Oriente'),
              opt('south-asian', 'South Asian', '南亞裔', 'Del sur de Asia'),
              opt('mixed', 'Mixed', '混血', 'Mixta'),
            ],
          },
          {
            name: 'skinTone',
            label: L('Skin tone', '膚色', 'Tono de piel'),
            type: 'select',
            options: [
              opt('fair', 'Fair', '白皙', 'Clara'),
              opt('light', 'Light', '淺色', 'Ligera'),
              opt('olive', 'Olive', '橄欖色', 'Oliva'),
              opt('tan', 'Tan', '小麥色', 'Bronceada'),
              opt('brown', 'Brown', '棕色', 'Morena'),
              opt('dark', 'Dark', '深色', 'Oscura'),
            ],
          },
          {
            name: 'languages',
            label: L('Languages', '語言', 'Idiomas'),
            type: 'multiSelect',
            filterable: true,
            showInCard: true,
            options: [
              opt('english', 'English', '英文', 'Inglés'),
              opt('mandarin', 'Mandarin', '國語', 'Mandarín'),
              opt('cantonese', 'Cantonese', '粵語', 'Cantonés'),
              opt('spanish', 'Spanish', '西班牙文', 'Español'),
              opt('korean', 'Korean', '韓文', 'Coreano'),
              opt('french', 'French', '法文', 'Francés'),
              opt('italian', 'Italian', '義大利文', 'Italiano'),
              opt('russian', 'Russian', '俄文', 'Ruso'),
              opt('hindi', 'Hindi', '印地文', 'Hindi'),
            ],
          },
          {
            name: 'specs',
            label: L('More about me', '更多資料', 'Más sobre mí'),
            type: 'pairs',
            translatable: true,
            helpText: L(
              'Any extra facts, one per line, as a name and a value: "Star sign" and "Leo", "Neighborhood" and "Harlem".',
              '任何補充資料，一行一項，分別填名稱和內容：例如「星座」和「獅子座」、「居住地區」和「哈林區」。',
              'Datos extra, uno por línea, con nombre y valor: «Signo» y «Leo», «Barrio» y «Harlem».',
            ),
          },
          {
            name: 'consent',
            label: L('Agreed to a public profile', '本人同意公開資料', 'Aceptó un perfil público'),
            type: 'boolean',
            required: true,
            helpText: L(
              'Only publish members who signed up themselves and agreed in writing to be shown here. For the admin only, never shown on the site.',
              '只公開自行報名、並以書面同意在網站展示的會員。僅供後台記錄，不會顯示在網站上。',
              'Publica solo a miembros que se inscribieron y aceptaron por escrito aparecer aquí. Solo para la administración, no se muestra en el sitio.',
            ),
          },
        ],
      },
    ],
    listings: members.map(memberListing),
    spotlights: [
      {
        id: 's-sophia',
        internalName: 'Sophia: new this week',
        listing: 'l-sophia',
        badge: L('New this week', '本週新會員', 'Nueva esta semana'),
        order: 1,
        active: true,
      },
      {
        id: 's-isabella',
        internalName: 'Isabella: matchmaker pick',
        listing: 'l-isabella',
        badge: L('Matchmaker’s pick', '紅娘推薦', 'Elegida por la casamentera'),
        order: 2,
        active: true,
      },
      {
        id: 's-mixer',
        internalName: 'Free singles mixer (countdown)',
        heading: L(
          'Free singles mixer, Thursday 7 pm',
          '免費單身聯誼，週四晚上 7 點',
          'Encuentro gratuito para solteros, jueves 7 pm',
        ),
        text: L(
          'Ages 25 to 40, at a hotel lounge in Midtown. Free, but tell us you are coming.',
          '25 至 40 歲，地點在中城一家飯店酒廊。免費參加，請事先告訴我們。',
          'De 25 a 40 años, en el lounge de un hotel en Midtown. Gratis, pero avísanos si vienes.',
        ),
        badge: L('Free event', '免費活動', 'Evento gratis'),
        image: 'm-mixer',
        linkLabel: L('Save me a spot', '幫我留位', 'Guárdame un lugar'),
        linkHref: '/visit',
        endsAt: days(5),
        order: 3,
        active: true,
      },
      {
        id: 's-meilin',
        internalName: 'Mei Lin: speaks three languages',
        listing: 'l-meilin',
        badge: L('Speaks 3 languages', '會說三種語言', 'Habla 3 idiomas'),
        order: 4,
        active: true,
      },
      {
        id: 's-ava',
        internalName: 'Ava: matchmaker pick',
        listing: 'l-ava',
        badge: L('Matchmaker’s pick', '紅娘推薦', 'Elegida por la casamentera'),
        order: 5,
        active: true,
      },
      {
        id: 's-hannah',
        internalName: 'Hannah: new this week',
        listing: 'l-hannah',
        badge: L('New this week', '本週新會員', 'Nueva esta semana'),
        order: 6,
        active: true,
      },
      {
        id: 's-grace',
        internalName: 'Grace: friendship first',
        listing: 'l-grace',
        badge: L('Friendship first', '先從朋友做起', 'Primero amistad'),
        order: 7,
        active: true,
      },
    ],
    'team-members': [
      {
        id: 't-evelyn',
        order: 1,
        active: true,
        name: L('Evelyn Hart', 'Evelyn Hart', 'Evelyn Hart'),
        role: L(
          'Founder & head matchmaker',
          '創辦人・首席紅娘',
          'Fundadora y casamentera principal',
        ),
        photo: 'm-evelyn',
        photoFocus: 'top',
        quote: L(
          'Chemistry is lovely. Kindness is what lasts.',
          '火花很美，善良才長久。',
          'La química es bonita. La bondad es lo que dura.',
        ),
        bio: L(
          'Evelyn has introduced New Yorkers to each other for fifteen years and still meets every new member herself.',
          'Evelyn 為紐約人牽線十五年，至今仍親自和每位新會員見面。',
          'Evelyn lleva quince años presentando neoyorquinos entre sí y aún conoce en persona a cada nuevo miembro.',
        ),
        highlights: [
          { text: L('English', '英文', 'Inglés') },
          { text: L('French', '法文', 'Francés') },
        ],
      },
      {
        id: 't-rosa',
        order: 2,
        active: true,
        name: L('Rosa Delgado', 'Rosa Delgado', 'Rosa Delgado'),
        role: L('Matchmaker', '紅娘', 'Casamentera'),
        photo: 'm-rosa',
        photoFocus: 'top',
        quote: L(
          'Bring your whole self. That is who someone will fall for.',
          '做最完整的自己，對方愛上的就是那個你。',
          'Trae todo lo que eres. De eso se enamorará alguien.',
        ),
        bio: L(
          'Rosa looks after our Spanish-speaking members and plans the monthly mixers.',
          'Rosa 負責西語會員，也籌辦每月的單身聯誼。',
          'Rosa atiende a nuestros miembros hispanohablantes y organiza los encuentros mensuales.',
        ),
        highlights: [
          { text: L('Spanish', '西班牙文', 'Español') },
          { text: L('English', '英文', 'Inglés') },
        ],
      },
      {
        id: 't-iris',
        order: 3,
        active: true,
        name: L('Iris Tam', '譚愛琳 Iris', 'Iris Tam'),
        role: L('Matchmaker', '紅娘', 'Casamentera'),
        photo: 'm-iris',
        photoFocus: 'top',
        quote: L(
          'The best first date is a relaxed one.',
          '最好的第一次約會，是輕鬆的那一次。',
          'La mejor primera cita es una relajada.',
        ),
        bio: L(
          'Iris works with members who speak Cantonese or Mandarin, from Flushing to the Upper East Side.',
          'Iris 負責說粵語和國語的會員，從法拉盛到上東城都有。',
          'Iris trabaja con miembros que hablan cantonés o mandarín, de Flushing al Upper East Side.',
        ),
        highlights: [
          { text: L('Cantonese', '粵語', 'Cantonés') },
          { text: L('Mandarin', '國語', 'Mandarín') },
          { text: L('English', '英文', 'Inglés') },
        ],
      },
    ],
    pages: [
      {
        id: 'p-home',
        _status: 'published',
        slug: 'home',
        title: L('Home', '首頁', 'Inicio'),
        layout: [
          {
            blockType: 'hero',
            heading: L(
              'Someone in this city is looking for you',
              '這座城市裡，有人正在找你',
              'Alguien en esta ciudad te está buscando',
            ),
            subheading: L(
              'A real matchmaker, real New Yorkers who chose to be here, and first dates in places you will love. Always free.',
              '真人紅娘，自願在此相遇的紐約人，還有你會喜歡的約會地點。永遠免費。',
              'Una casamentera de verdad, neoyorquinos que eligieron estar aquí y primeras citas en lugares que te encantarán. Siempre gratis.',
            ),
            image: 'm-hero',
            ctaLabel: L('Meet the members', '認識會員', 'Conoce a los miembros'),
            ctaHref: '/listings?type=members',
          },
          {
            blockType: 'spotlight',
            heading: L('Featured this week', '本週推薦', 'Destacados de la semana'),
            variant: 'theme',
            limit: 8,
            fillWithFeatured: false,
          },
          {
            blockType: 'listingGrid',
            heading: L('Women you could meet', '可以認識的女士', 'Mujeres que podrías conocer'),
            listingType: 'type-members',
            limit: 8,
          },
          { blockType: 'content', body: howItWorks },
          {
            blockType: 'contactButtons',
            heading: L('Say hello to a matchmaker', '和紅娘打個招呼', 'Saluda a una casamentera'),
            intro: L(
              'Tell us a little about yourself. We reply within two days.',
              '簡單介紹一下自己，我們兩天內回覆。',
              'Cuéntanos un poco de ti. Respondemos en dos días.',
            ),
          },
        ],
      },
      {
        id: 'p-how',
        _status: 'published',
        slug: 'how-it-works',
        title: L('How it works', '服務流程', 'Cómo funciona'),
        layout: [
          { blockType: 'content', body: howItWorks },
          { blockType: 'content', body: safety },
          {
            blockType: 'cta',
            heading: L(
              'Ready to meet someone?',
              '準備好認識新朋友了嗎？',
              '¿Listo para conocer a alguien?',
            ),
            text: L(
              'Membership is free. It starts with a short hello.',
              '加入免費，從一句問候開始。',
              'Ser miembro es gratis. Empieza con un breve hola.',
            ),
            buttonLabel: L('Contact us', '聯絡我們', 'Contáctanos'),
            buttonHref: '/visit',
          },
        ],
      },
      {
        id: 'p-visit',
        _status: 'published',
        slug: 'visit',
        title: L('Visit us', '聯絡我們', 'Visítanos'),
        layout: [
          {
            blockType: 'visit',
            note: L(
              'Meetings are by appointment. Message us first and we will find a time, at the office or a café nearby.',
              '面談需要預約。請先傳訊息，我們會安排時間，在辦公室或附近咖啡館見面。',
              'Las reuniones son con cita previa. Escríbenos y buscaremos un horario, en la oficina o un café cercano.',
            ),
          },
          {
            blockType: 'contactButtons',
            heading: L('Message a matchmaker', '傳訊息給紅娘', 'Escribe a una casamentera'),
          },
          {
            blockType: 'contactForm',
            heading: L('Join or ask a question', '報名或詢問', 'Inscríbete o pregunta'),
          },
        ],
      },
    ],
  },
}
