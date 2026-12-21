// GEO//LORE content. Every country: where it sits, its neighbours on a clock face (12 = north), far relations, hints, quiz.
var SHELVES = [
  { key: 'essentials', en: 'Everyone should know', th: 'ความรู้รอบตัวที่ทุกคนควรรู้',
    ids: ['US', 'CN', 'RU', 'IN', 'JP', 'GB', 'FR', 'DE', 'IT', 'BR', 'CA', 'AU', 'MX', 'EG', 'KR'] },
  { key: 'hot', en: 'In the news', th: 'ข่าวร้อน',
    ids: ['UA', 'IR', 'IL', 'PS', 'MM', 'VE', 'SD', 'TW', 'KP', 'SA', 'PK', 'TR'] },
  { key: 'home', en: "Thailand's neighbours", th: 'เพื่อนบ้านไทย',
    ids: ['KH', 'LA', 'MY', 'VN', 'PH', 'ID'] }
];

var MOODS = [
  { key: 'news', en: 'Follow the news', th: 'อยากตามข่าว', icon: '🔥' },
  { key: 'big', en: 'Big picture', th: 'อยากเห็นภาพใหญ่', icon: '🗺️' },
  { key: 'home', en: 'Close to home', th: 'ใกล้ตัว', icon: '🇹🇭' },
  { key: 'light', en: 'Light reading', th: 'อ่านเบา ๆ', icon: '🌙' }
];

var LORE = {
  US: {
    moods: ['big', 'news'],
    where: {
      en: 'The middle band of North America, stretching from the Pacific Ocean (west) to the Atlantic Ocean (east). Alaska sits apart in the far northwest, and Hawaii floats alone in the middle of the Pacific.',
      th: 'แถบกลางของทวีปอเมริกาเหนือ ยาวจากมหาสมุทรแปซิฟิก (ตะวันตก) ถึงมหาสมุทรแอตแลนติก (ตะวันออก) ส่วนอะแลสกาแยกออกไปอยู่มุมตะวันตกเฉียงเหนือ และฮาวายลอยอยู่กลางแปซิฟิก'
    },
    hints: [
      { en: 'It touches TWO oceans: the Pacific and the Atlantic.', th: 'ติดมหาสมุทรสองฝั่ง: แปซิฟิกและแอตแลนติก' },
      { en: 'Its northern neighbour shares the longest border between two countries in the world.', th: 'เพื่อนบ้านทางเหนือของมัน มีพรมแดนร่วมกันยาวที่สุดในโลก' },
      { en: 'It has 50 states, and its capital is on the east coast.', th: 'มี 50 รัฐ และเมืองหลวงอยู่ฝั่งตะวันออก' }
    ],
    neighbors: [
      { id: 'CA', clock: 12,
        en: 'The longest international border on Earth, about 8,900 km. In the War of 1812 the US invaded Canada and failed. Today it is a calm border with no army guarding it.',
        th: 'พรมแดนระหว่างประเทศที่ยาวที่สุดในโลก ประมาณ 8,900 กม. ในสงครามปี 1812 สหรัฐฯ เคยบุกแคนาดาแต่ไม่สำเร็จ ทุกวันนี้เป็นพรมแดนที่สงบ ไม่มีกองทัพเฝ้า',
        mem: { en: 'Canada sits on top of the US like a giant hat.', th: 'แคนาดาครอบอยู่บนหัวสหรัฐฯ เหมือนหมวกใบยักษ์' } },
      { id: 'MX', clock: 6,
        en: 'In the Mexican-American War (1846 to 1848), Mexico lost about half of its land to the US, including California and the Southwest. Today the border is the center of US debates about migration.',
        th: 'ในสงครามเม็กซิโก-อเมริกา (1846 ถึง 1848) เม็กซิโกเสียดินแดนราวครึ่งประเทศให้สหรัฐฯ รวมถึงแคลิฟอร์เนียและภาคตะวันตกเฉียงใต้ ทุกวันนี้พรมแดนนี้เป็นศูนย์กลางการถกเถียงเรื่องผู้อพยพของสหรัฐฯ',
        mem: { en: 'The south lost half its land to the north. That is why so many US cities have Spanish names, like Los Angeles and San Francisco.', th: 'ฝั่งใต้เสียดินแดนครึ่งหนึ่งให้ฝั่งเหนือ เมืองในสหรัฐฯ เลยมีชื่อสเปนเต็มไปหมด เช่น Los Angeles, San Francisco' } },
      { id: 'CU', clock: 5, sea: true,
        en: 'Across the sea, only about 150 km from the tip of Florida. In 1962 the Soviet Union placed nuclear missiles in Cuba, and the Cuban Missile Crisis brought the world close to nuclear war. The US has kept an embargo on Cuba since the early 1960s.',
        th: 'อยู่อีกฝั่งทะเล ห่างจากปลายรัฐฟลอริดาแค่ราว 150 กม. ปี 1962 สหภาพโซเวียตนำขีปนาวุธนิวเคลียร์ไปตั้งในคิวบา วิกฤตการณ์ขีปนาวุธคิวบาทำให้โลกเกือบเกิดสงครามนิวเคลียร์ สหรัฐฯ คว่ำบาตรคิวบามาตั้งแต่ต้นทศวรรษ 1960',
        mem: { en: 'Bottom right, just off Florida: close enough for missiles.', th: 'มุมขวาล่าง ใกล้ฟลอริดา: ใกล้พอให้ขีปนาวุธยิงถึง' } },
      { id: 'RU', clock: 11, sea: true,
        en: 'Alaska was Russian land until 1867, when the US bought it for 7.2 million dollars. Only the narrow Bering Strait separates Alaska from Russia today.',
        th: 'อะแลสกาเคยเป็นดินแดนของรัสเซีย จนสหรัฐฯ ซื้อไปในปี 1867 ด้วยเงิน 7.2 ล้านดอลลาร์ ทุกวันนี้มีแค่ช่องแคบแบริ่งแคบ ๆ คั่นอะแลสกากับรัสเซีย',
        mem: { en: 'Top-left corner: Alaska was bought from Russia, like a second-hand coat.', th: 'มุมซ้ายบน: อะแลสกาคือเสื้อโค้ทมือสองที่ซื้อมาจากรัสเซีย' } }
    ],
    far: [
      { id: 'CN',
        en: 'The biggest rivalry of the 21st century: trade wars, tariffs, technology, and the question of Taiwan.',
        th: 'คู่แข่งที่ใหญ่ที่สุดแห่งศตวรรษที่ 21: สงครามการค้า ภาษีศุลกากร เทคโนโลยี และประเด็นไต้หวัน' },
      { id: 'GB',
        en: 'The US was once 13 British colonies and declared independence in 1776. Today the two talk about a "special relationship".',
        th: 'สหรัฐฯ เคยเป็นอาณานิคม 13 แห่งของอังกฤษ ประกาศเอกราชปี 1776 ทุกวันนี้สองประเทศเรียกกันว่ามี "ความสัมพันธ์พิเศษ"' },
      { id: 'JP',
        en: 'Enemies in World War II: Japan attacked Pearl Harbor in 1941, and the US dropped atomic bombs on Hiroshima and Nagasaki in 1945. Now close allies.',
        th: 'ศัตรูกันในสงครามโลกครั้งที่ 2: ญี่ปุ่นโจมตีเพิร์ลฮาร์เบอร์ปี 1941 และสหรัฐฯ ทิ้งระเบิดปรมาณูที่ฮิโรชิมาและนางาซากิปี 1945 ปัจจุบันเป็นพันธมิตรใกล้ชิด' }
    ],
    quiz: [
      { a: 'MX', en: 'Which country lost about half its land to the US in an 1840s war?', th: 'ประเทศไหนเสียดินแดนราวครึ่งประเทศให้สหรัฐฯ ในสงครามช่วงทศวรรษ 1840?' },
      { a: 'CA', en: 'Which country shares the longest border in the world with the US?', th: 'ประเทศไหนมีพรมแดนร่วมกับสหรัฐฯ ยาวที่สุดในโลก?' },
      { a: 'RU', en: 'Which country sold Alaska to the US in 1867?', th: 'ประเทศไหนขายอะแลสกาให้สหรัฐฯ ในปี 1867?' },
      { a: 'CU', en: 'Which island country was at the center of the 1962 missile crisis?', th: 'ประเทศเกาะไหนเป็นศูนย์กลางวิกฤตการณ์ขีปนาวุธปี 1962?' }
    ]
  },

  CN: {
    moods: ['big', 'news'],
    where: {
      en: 'The eastern half of Asia. Its long coast faces the Pacific side (east and southeast), while its west climbs into deserts and the Himalayas. Beijing, the capital, is in the northeast.',
      th: 'ครึ่งตะวันออกของทวีปเอเชีย ชายฝั่งยาวหันไปทางฝั่งแปซิฟิก (ตะวันออกและตะวันออกเฉียงใต้) ส่วนทางตะวันตกไต่ขึ้นสู่ทะเลทรายและเทือกเขาหิมาลัย เมืองหลวงปักกิ่งอยู่ทางตะวันออกเฉียงเหนือ'
    },
    hints: [
      { en: 'It is in East Asia and has a long Pacific coastline.', th: 'อยู่ในเอเชียตะวันออก มีชายฝั่งยาวด้านแปซิฟิก' },
      { en: 'It has 14 land neighbours, tied with Russia for the most in the world.', th: 'มีเพื่อนบ้านทางบก 14 ประเทศ เสมอกับรัสเซีย มากที่สุดในโลก' },
      { en: 'Mongolia sits right on top of it.', th: 'มองโกเลียอยู่บนหัวพอดี' }
    ],
    neighbors: [
      { id: 'MN', clock: 12,
        en: 'Mongol armies conquered China in the 1200s, and Kublai Khan founded the Yuan dynasty. The Great Wall was built over centuries to keep northern nomads out.',
        th: 'กองทัพมองโกลพิชิตจีนในคริสต์ศตวรรษที่ 13 และกุบไลข่านตั้งราชวงศ์หยวน กำแพงเมืองจีนถูกสร้างต่อเติมมาหลายศตวรรษเพื่อกันชนเผ่าเร่ร่อนทางเหนือ',
        mem: { en: 'The Great Wall faces north: that is where the Mongols came from.', th: 'กำแพงเมืองจีนหันหน้าไปทางเหนือ เพราะมองโกลมาจากทางนั้น' } },
      { id: 'RU', clock: 1,
        en: 'The border follows the Amur River in the northeast. In 1969 the two communist giants fought border clashes on an island in the Ussuri River. Today they are close partners against the West.',
        th: 'พรมแดนตามแม่น้ำอามูร์ทางตะวันออกเฉียงเหนือ ปี 1969 สองยักษ์คอมมิวนิสต์เคยปะทะกันบนเกาะในแม่น้ำอุสซูรี ทุกวันนี้เป็นหุ้นส่วนใกล้ชิดที่ยืนข้างเดียวกันเมื่อต้องเผชิญกับโลกตะวันตก',
        mem: { en: 'Top right: the big bear hugs China along a river.', th: 'มุมขวาบน: หมีใหญ่กอดจีนไว้ตามแนวแม่น้ำ' } },
      { id: 'KP', clock: 2,
        en: 'China sent hundreds of thousands of soldiers to fight for North Korea in the Korean War (1950 to 1953). It is still North Korea\'s main ally and trading partner.',
        th: 'จีนส่งทหารหลายแสนคนไปรบข้างเกาหลีเหนือในสงครามเกาหลี (1950 ถึง 1953) และยังเป็นพันธมิตรและคู่ค้าหลักของเกาหลีเหนือจนถึงทุกวันนี้',
        mem: { en: 'A small ally hanging off the right shoulder.', th: 'พันธมิตรตัวเล็กที่ห้อยอยู่ไหล่ขวา' } },
      { id: 'TW', clock: 4, sea: true,
        en: 'After losing the Chinese Civil War in 1949, the Republic of China government moved to Taiwan. Beijing claims Taiwan as its own, which makes the narrow Taiwan Strait one of the most watched waters on Earth.',
        th: 'หลังแพ้สงครามกลางเมืองจีนปี 1949 รัฐบาลสาธารณรัฐจีนย้ายไปอยู่ไต้หวัน ปักกิ่งอ้างว่าไต้หวันเป็นของจีน ช่องแคบไต้หวันเลยเป็นน่านน้ำที่โลกจับตามากที่สุดแห่งหนึ่ง',
        mem: { en: 'A small island just off the southeast coast, across a narrow strait.', th: 'เกาะเล็ก ๆ นอกชายฝั่งตะวันออกเฉียงใต้ คั่นด้วยช่องแคบแคบ ๆ' } },
      { id: 'VN', clock: 5,
        en: 'China and Vietnam fought a short war in 1979. They still argue over islands in the South China Sea, like the Paracel Islands.',
        th: 'จีนกับเวียดนามรบกันสั้น ๆ ในปี 1979 และยังพิพาทเรื่องเกาะในทะเลจีนใต้ เช่น หมู่เกาะพาราเซล',
        mem: { en: 'Bottom right, where the South China Sea quarrels begin.', th: 'มุมขวาล่าง จุดเริ่มต้นของเรื่องทะเลาะในทะเลจีนใต้' } },
      { id: 'IN', clock: 8,
        en: 'The Himalayas sit between them. They fought a war in 1962 and still dispute two areas: Aksai Chin in the west and Arunachal Pradesh in the east. Soldiers clashed with clubs and stones in the Galwan Valley in 2020.',
        th: 'มีเทือกเขาหิมาลัยคั่นกลาง ทั้งสองรบกันปี 1962 และยังพิพาทสองพื้นที่: อักไซชินทางตะวันตกและอรุณาจัลประเทศทางตะวันออก ปี 2020 ทหารสองฝ่ายปะทะกันด้วยกระบองและก้อนหินที่หุบเขากัลวาน',
        mem: { en: 'Bottom left, over the roof of the world: two giants arguing over mountains.', th: 'มุมซ้ายล่าง ข้ามหลังคาโลก: สองยักษ์เถียงกันเรื่องภูเขา' } },
      { id: 'PK', clock: 9,
        en: 'A short border high in the mountains, crossed by the Karakoram Highway. China calls Pakistan its "all-weather friend", partly because both see India as a rival.',
        th: 'พรมแดนสั้น ๆ บนภูเขาสูง มีทางหลวงคาราโครัมตัดผ่าน จีนเรียกปากีสถานว่า "เพื่อนทุกสภาพอากาศ" ส่วนหนึ่งเพราะทั้งคู่มองอินเดียเป็นคู่แข่ง',
        mem: { en: 'Far left: the enemy of my rival is my friend.', th: 'ซ้ายสุด: ศัตรูของคู่แข่งฉัน คือเพื่อนของฉัน' } }
    ],
    far: [
      { id: 'US', en: 'Rivals for the top spot in the world: trade wars, technology bans, and Taiwan.', th: 'คู่แข่งชิงอันดับหนึ่งของโลก: สงครามการค้า การแบนเทคโนโลยี และไต้หวัน' },
      { id: 'JP', en: 'Japan invaded China in the 1930s (the Nanjing Massacre was in 1937). They still dispute the Senkaku Islands, which China calls Diaoyu.', th: 'ญี่ปุ่นบุกจีนในทศวรรษ 1930 (การสังหารหมู่ที่นานกิงเกิดปี 1937) และยังพิพาทหมู่เกาะเซ็นกากุ ที่จีนเรียกว่าเตียวหยู' },
      { id: 'PH', en: 'Constant run-ins at sea over reefs in the South China Sea. An international tribunal ruled for the Philippines in 2016, but China rejects the ruling.', th: 'กระทบกระทั่งกันในทะเลจีนใต้เรื่องแนวปะการังเป็นประจำ ศาลอนุญาโตตุลาการระหว่างประเทศตัดสินให้ฟิลิปปินส์ชนะในปี 2016 แต่จีนไม่ยอมรับ' }
    ],
    quiz: [
      { a: 'IN', en: 'Which country fought a war with China in 1962 and clashed with it in the Galwan Valley in 2020?', th: 'ประเทศไหนรบกับจีนปี 1962 และปะทะกันที่หุบเขากัลวานปี 2020?' },
      { a: 'TW', en: 'Where did the Republic of China government move after 1949?', th: 'รัฐบาลสาธารณรัฐจีนย้ายไปอยู่ที่ไหนหลังปี 1949?' },
      { a: 'MN', en: 'Which country sits directly north of China, home of the people who founded the Yuan dynasty?', th: 'ประเทศไหนอยู่ทางเหนือของจีนพอดี เป็นถิ่นของคนที่ก่อตั้งราชวงศ์หยวน?' },
      { a: 'PH', en: 'Which country won a 2016 South China Sea case against China?', th: 'ประเทศไหนชนะคดีทะเลจีนใต้กับจีนในปี 2016?' },
      { a: 'VN', en: 'Which neighbour fought a short war with China in 1979?', th: 'เพื่อนบ้านประเทศไหนรบกับจีนสั้น ๆ ในปี 1979?' }
    ]
  },

  RU: {
    moods: ['big', 'news'],
    where: {
      en: 'The largest country on Earth, spanning both Europe and Asia across 11 time zones. The Arctic Ocean is its whole northern coast. Moscow, the capital, is in the far west, on the European side.',
      th: 'ประเทศใหญ่ที่สุดในโลก คร่อมทั้งยุโรปและเอเชีย กินพื้นที่ 11 เขตเวลา ชายฝั่งทางเหนือทั้งหมดติดมหาสมุทรอาร์กติก เมืองหลวงมอสโกอยู่ทางตะวันตกสุด ฝั่งยุโรป'
    },
    hints: [
      { en: 'It is the largest country in the world.', th: 'เป็นประเทศที่ใหญ่ที่สุดในโลก' },
      { en: 'It stretches across both Europe and Asia.', th: 'คร่อมทั้งทวีปยุโรปและเอเชีย' },
      { en: 'Its entire north coast is the Arctic Ocean.', th: 'ชายฝั่งทางเหนือทั้งหมดคือมหาสมุทรอาร์กติก' }
    ],
    neighbors: [
      { id: 'FI', clock: 10,
        en: 'The Soviet Union invaded Finland in the Winter War (1939 to 1940). Finland stayed neutral for decades, then joined NATO in 2023, doubling NATO\'s land border with Russia.',
        th: 'สหภาพโซเวียตบุกฟินแลนด์ในสงครามฤดูหนาว (1939 ถึง 1940) ฟินแลนด์วางตัวเป็นกลางมาหลายทศวรรษ ก่อนเข้าร่วม NATO ในปี 2023 ทำให้พรมแดนทางบกระหว่าง NATO กับรัสเซียยาวขึ้นเป็นเท่าตัว',
        mem: { en: 'Upper left: the cold neighbour that finally joined NATO.', th: 'ซ้ายบน: เพื่อนบ้านแดนหนาวที่สุดท้ายก็เข้า NATO' } },
      { id: 'UA', clock: 8,
        en: 'Russia annexed Crimea in 2014 and launched a full-scale invasion of Ukraine in February 2022, the largest war in Europe since World War II.',
        th: 'รัสเซียผนวกไครเมียในปี 2014 และเปิดฉากบุกยูเครนเต็มรูปแบบในเดือนกุมภาพันธ์ 2022 เป็นสงครามที่ใหญ่ที่สุดในยุโรปนับตั้งแต่สงครามโลกครั้งที่ 2',
        mem: { en: 'Bottom left, by the Black Sea: the war that changed Europe.', th: 'ซ้ายล่าง ริมทะเลดำ: สงครามที่เปลี่ยนยุโรป' } },
      { id: 'GE', clock: 7,
        en: 'In the Caucasus mountains, between the Black Sea and the Caspian Sea. Russia fought a short war with Georgia in 2008 and still backs two breakaway regions, Abkhazia and South Ossetia.',
        th: 'อยู่ในเทือกเขาคอเคซัส ระหว่างทะเลดำกับทะเลแคสเปียน รัสเซียรบกับจอร์เจียสั้น ๆ ในปี 2008 และยังหนุนหลังสองดินแดนที่แยกตัว คืออับคาเซียและเซาท์ออสซีเชีย',
        mem: { en: 'A practice round before Ukraine: same corner, 14 years earlier.', th: 'ซ้อมใหญ่ก่อนยูเครน: มุมเดียวกัน ก่อนหน้า 14 ปี' } },
      { id: 'KZ', clock: 6,
        en: 'The longest continuous land border in the world. Russia still rents the Baikonur Cosmodrome in Kazakhstan, where Yuri Gagarin launched as the first human in space in 1961.',
        th: 'พรมแดนทางบกที่ต่อเนื่องยาวที่สุดในโลก รัสเซียยังเช่าฐานอวกาศไบโคนูร์ในคาซัคสถาน ที่ยูริ กาการิน ขึ้นสู่อวกาศเป็นมนุษย์คนแรกในปี 1961',
        mem: { en: 'Straight down: the launch pad to space.', th: 'ตรงลงข้างล่าง: แท่นปล่อยจรวดสู่อวกาศ' } },
      { id: 'CN', clock: 5,
        en: 'Rivals during the Cold War (they clashed in 1969), close partners today. The border runs along the Amur River.',
        th: 'คู่แข่งกันในยุคสงครามเย็น (ปะทะกันปี 1969) แต่วันนี้เป็นหุ้นส่วนใกล้ชิด พรมแดนเลียบแม่น้ำอามูร์',
        mem: { en: 'Bottom right: the big neighbour it fought, then befriended.', th: 'ขวาล่าง: เพื่อนบ้านตัวใหญ่ที่เคยรบ แล้วกลายเป็นเพื่อน' } },
      { id: 'JP', clock: 4, sea: true,
        en: 'The Soviet Union took the southern Kuril Islands from Japan at the end of World War II in 1945. Japan calls them the Northern Territories, and the two have never signed a peace treaty.',
        th: 'สหภาพโซเวียตยึดหมู่เกาะคูริลตอนใต้จากญี่ปุ่นตอนจบสงครามโลกครั้งที่ 2 ปี 1945 ญี่ปุ่นเรียกว่า "ดินแดนทางเหนือ" และทั้งสองยังไม่เคยลงนามสนธิสัญญาสันติภาพกันเลย',
        mem: { en: 'A chain of islands dripping from Russia\'s far east toward Japan.', th: 'สายหมู่เกาะที่หยดลงมาจากปลายตะวันออกของรัสเซียไปหาญี่ปุ่น' } },
      { id: 'US', clock: 2, sea: true,
        en: 'Across the Bering Strait. Russia sold Alaska to the US in 1867. Rivals through the whole Cold War.',
        th: 'อยู่อีกฝั่งช่องแคบแบริ่ง รัสเซียขายอะแลสกาให้สหรัฐฯ ในปี 1867 และเป็นคู่แข่งกันตลอดยุคสงครามเย็น',
        mem: { en: 'Far right, across the water: the old Cold War rival.', th: 'ขวาสุด อีกฝั่งน้ำ: คู่ปรับเก่าสงครามเย็น' } }
    ],
    far: [
      { id: 'DE', en: 'Nazi Germany invaded the Soviet Union in 1941. Around 27 million Soviet people died in the war, which shapes Russian memory to this day.', th: 'นาซีเยอรมนีบุกสหภาพโซเวียตปี 1941 ชาวโซเวียตเสียชีวิตในสงครามราว 27 ล้านคน ซึ่งยังฝังอยู่ในความทรงจำของรัสเซียจนทุกวันนี้' },
      { id: 'SY', en: 'Russia intervened militarily in 2015 to support the Assad government in the Syrian civil war.', th: 'รัสเซียส่งกำลังทหารเข้าไปในปี 2015 เพื่อสนับสนุนรัฐบาลอัสซาดในสงครามกลางเมืองซีเรีย' }
    ],
    quiz: [
      { a: 'UA', en: 'Which country did Russia invade at full scale in February 2022?', th: 'รัสเซียบุกประเทศไหนเต็มรูปแบบในเดือนกุมภาพันธ์ 2022?' },
      { a: 'FI', en: 'Which neighbour fought the Winter War against the Soviet Union and joined NATO in 2023?', th: 'เพื่อนบ้านประเทศไหนรบกับโซเวียตในสงครามฤดูหนาว และเข้า NATO ในปี 2023?' },
      { a: 'KZ', en: 'In which country is the Baikonur Cosmodrome, where Gagarin launched?', th: 'ฐานอวกาศไบโคนูร์ที่กาการินขึ้นสู่อวกาศ อยู่ในประเทศไหน?' },
      { a: 'GE', en: 'Which Caucasus country fought a short war with Russia in 2008?', th: 'ประเทศไหนในแถบคอเคซัสรบกับรัสเซียสั้น ๆ ในปี 2008?' },
      { a: 'JP', en: 'Which country still disputes the Kuril Islands with Russia?', th: 'ประเทศไหนยังพิพาทหมู่เกาะคูริลกับรัสเซีย?' }
    ]
  },

  IN: {
    moods: ['big'],
    where: {
      en: 'South Asia. A big triangle pointing down into the Indian Ocean, with the Himalayas as a wall along its northern edge. New Delhi, the capital, is in the north.',
      th: 'เอเชียใต้ รูปสามเหลี่ยมใหญ่ชี้ลงไปในมหาสมุทรอินเดีย มีเทือกเขาหิมาลัยเป็นกำแพงทางเหนือ เมืองหลวงนิวเดลีอยู่ทางเหนือ'
    },
    hints: [
      { en: 'It is shaped like a big triangle pointing down into an ocean that shares its name.', th: 'รูปร่างเหมือนสามเหลี่ยมใหญ่ชี้ลงไปในมหาสมุทรที่ชื่อเดียวกับมัน' },
      { en: 'The Himalayas run along its northern edge.', th: 'เทือกเขาหิมาลัยพาดอยู่ตามขอบทางเหนือ' },
      { en: 'Since 2023 it has the largest population in the world.', th: 'ตั้งแต่ปี 2023 เป็นประเทศที่มีประชากรมากที่สุดในโลก' }
    ],
    neighbors: [
      { id: 'PK', clock: 9,
        en: 'Born together in the 1947 Partition of British India, when millions were uprooted and many killed. They have fought several wars since, mostly over Kashmir in the north, and both now have nuclear weapons.',
        th: 'แยกกันเกิดจากการแบ่งอินเดียของอังกฤษปี 1947 ที่ผู้คนหลายล้านต้องย้ายถิ่นและมีผู้เสียชีวิตจำนวนมาก หลังจากนั้นรบกันหลายครั้ง ส่วนใหญ่เรื่องแคชเมียร์ทางเหนือ และตอนนี้ทั้งคู่มีอาวุธนิวเคลียร์',
        mem: { en: 'Left side: the twin split at birth, still fighting over the head (Kashmir).', th: 'ฝั่งซ้าย: แฝดที่ถูกแยกตั้งแต่เกิด ยังแย่งส่วนหัว (แคชเมียร์) กันอยู่' } },
      { id: 'CN', clock: 12,
        en: 'Over the Himalayas. They fought a war in 1962, dispute Aksai Chin (northwest) and Arunachal Pradesh (northeast), and clashed in the Galwan Valley in 2020.',
        th: 'อยู่อีกฝั่งหิมาลัย รบกันปี 1962 พิพาทอักไซชิน (ตะวันตกเฉียงเหนือ) และอรุณาจัลประเทศ (ตะวันออกเฉียงเหนือ) และปะทะกันที่หุบเขากัลวานปี 2020',
        mem: { en: 'Behind the mountain wall on top: the giant neighbour.', th: 'หลังกำแพงภูเขาด้านบน: เพื่อนบ้านยักษ์' } },
      { id: 'NP', clock: 1,
        en: 'Squeezed between India and China. Mount Everest sits on Nepal\'s border with China. Indians and Nepalis can cross their shared border freely.',
        th: 'ถูกบีบอยู่ระหว่างอินเดียกับจีน ยอดเขาเอเวอเรสต์อยู่บนพรมแดนเนปาลกับจีน และคนอินเดียกับคนเนปาลเดินข้ามพรมแดนกันได้อย่างเสรี',
        mem: { en: 'A thin strip on India\'s head, wearing Everest as a crown.', th: 'แถบบาง ๆ บนหัวอินเดีย สวมเอเวอเรสต์เป็นมงกุฎ' } },
      { id: 'BD', clock: 3,
        en: 'Was East Pakistan until 1971. India helped it win its war of independence from Pakistan. India almost surrounds it on three sides.',
        th: 'เคยเป็นปากีสถานตะวันออกจนถึงปี 1971 อินเดียช่วยให้ชนะสงครามประกาศเอกราชจากปากีสถาน อินเดียโอบล้อมบังกลาเทศเกือบสามด้าน',
        mem: { en: 'Right side: the piece of Pakistan that broke away, wrapped in India\'s arm.', th: 'ฝั่งขวา: ชิ้นส่วนของปากีสถานที่แยกตัวออกมา อยู่ในอ้อมแขนอินเดีย' } },
      { id: 'MM', clock: 4,
        en: 'India\'s far northeast borders Myanmar. After the 2021 military coup, thousands of people from Myanmar\'s Chin State fled across into the Indian state of Mizoram.',
        th: 'ภาคตะวันออกเฉียงเหนือสุดของอินเดียติดเมียนมา หลังรัฐประหารปี 2021 ผู้คนนับพันจากรัฐชินของเมียนมาหนีข้ามมายังรัฐมิโซรัมของอินเดีย',
        mem: { en: 'Behind Bangladesh to the east: the road toward Thailand.', th: 'อยู่ถัดจากบังกลาเทศไปทางตะวันออก: ทางที่พาไปสู่ไทย' } },
      { id: 'LK', clock: 6, sea: true,
        en: 'An island just off India\'s southern tip. A chain of shoals called Adam\'s Bridge, or Ram Setu in the Ramayana, almost links them.',
        th: 'เกาะที่อยู่ใกล้ปลายแหลมทางใต้ของอินเดีย มีแนวสันดอนชื่อสะพานอดัม หรือ "ราม เสตุ" ในรามายณะ เกือบจะเชื่อมทั้งสองไว้',
        mem: { en: 'The teardrop under the triangle: Hanuman\'s bridge in the Ramayana.', th: 'หยดน้ำตาใต้สามเหลี่ยม: สะพานของหนุมานในรามายณะ' } }
    ],
    far: [
      { id: 'GB', en: 'Britain ruled India until independence in 1947, after a long nonviolent movement led by figures such as Mahatma Gandhi.', th: 'อังกฤษปกครองอินเดียจนได้เอกราชปี 1947 หลังขบวนการไม่ใช้ความรุนแรงอันยาวนานที่มีบุคคลอย่างมหาตมะ คานธี เป็นผู้นำ' },
      { id: 'RU', en: 'A long-time friend since the Cold War and a major supplier of weapons and oil to India.', th: 'เพื่อนเก่าแก่ตั้งแต่ยุคสงครามเย็น และเป็นแหล่งอาวุธกับน้ำมันรายใหญ่ของอินเดีย' }
    ],
    quiz: [
      { a: 'PK', en: 'Which country was born with India in the 1947 Partition and disputes Kashmir with it?', th: 'ประเทศไหนแยกเกิดพร้อมอินเดียในปี 1947 และพิพาทแคชเมียร์กับอินเดีย?' },
      { a: 'BD', en: 'Which country was East Pakistan until 1971?', th: 'ประเทศไหนเคยเป็นปากีสถานตะวันออกจนถึงปี 1971?' },
      { a: 'NP', en: 'Which small country between India and China has Mount Everest on its border?', th: 'ประเทศเล็ก ๆ ระหว่างอินเดียกับจีน ที่มีเอเวอเรสต์อยู่บนพรมแดนคือประเทศไหน?' },
      { a: 'LK', en: 'Which island lies off India\'s southern tip, linked by Ram Setu in the Ramayana?', th: 'เกาะไหนอยู่ใกล้ปลายแหลมใต้ของอินเดีย เชื่อมด้วยราม เสตุในรามายณะ?' },
      { a: 'MM', en: 'People from which country fled into Mizoram after a 2021 coup?', th: 'ผู้คนจากประเทศไหนหนีเข้ารัฐมิโซรัมหลังรัฐประหารปี 2021?' }
    ]
  },

  JP: {
    moods: ['big', 'light'],
    where: {
      en: 'An island chain off the east coast of Asia, in the Pacific Ocean. Four main islands from north to south: Hokkaido, Honshu, Shikoku, Kyushu. Tokyo is on Honshu, the biggest.',
      th: 'หมู่เกาะนอกชายฝั่งตะวันออกของเอเชีย ในมหาสมุทรแปซิฟิก มีเกาะหลัก 4 เกาะจากเหนือลงใต้: ฮอกไกโด ฮนชู ชิโกกุ คีวชู โตเกียวอยู่บนฮนชูซึ่งใหญ่ที่สุด'
    },
    hints: [
      { en: 'It is an island nation with no land borders at all.', th: 'เป็นประเทศหมู่เกาะ ไม่มีพรมแดนทางบกเลย' },
      { en: 'It lies east of Korea, curving like a bow.', th: 'อยู่ทางตะวันออกของคาบสมุทรเกาหลี โค้งเหมือนคันธนู' },
      { en: 'It has four main islands.', th: 'มีเกาะหลัก 4 เกาะ' }
    ],
    neighbors: [
      { id: 'RU', clock: 12, sea: true,
        en: 'The Soviet Union took the southern Kuril Islands in 1945. Japan calls them the Northern Territories, and the two still have no peace treaty.',
        th: 'สหภาพโซเวียตยึดหมู่เกาะคูริลตอนใต้ไปในปี 1945 ญี่ปุ่นเรียกว่า "ดินแดนทางเหนือ" และทั้งสองยังไม่มีสนธิสัญญาสันติภาพกัน',
        mem: { en: 'Up top: the islands Japan wants back.', th: 'ข้างบน: หมู่เกาะที่ญี่ปุ่นอยากได้คืน' } },
      { id: 'KP', clock: 10, sea: true,
        en: 'North Korea has fired missiles over and near Japan, and in the 1970s and 1980s it abducted Japanese citizens, an issue still unresolved.',
        th: 'เกาหลีเหนือยิงขีปนาวุธข้ามและใกล้ญี่ปุ่นหลายครั้ง และในทศวรรษ 1970 ถึง 1980 เคยลักพาตัวพลเมืองญี่ปุ่นไป ประเด็นนี้ยังค้างคาจนถึงทุกวันนี้',
        mem: { en: 'Upper left: where the missiles come from.', th: 'ซ้ายบน: ทิศที่ขีปนาวุธบินมา' } },
      { id: 'KR', clock: 9, sea: true,
        en: 'Japan ruled Korea as a colony from 1910 to 1945. Painful memories remain, including the "comfort women" forced into sexual slavery, and a dispute over small islets Korea calls Dokdo and Japan calls Takeshima.',
        th: 'ญี่ปุ่นปกครองเกาหลีเป็นอาณานิคมตั้งแต่ปี 1910 ถึง 1945 ยังมีความทรงจำที่เจ็บปวดค้างอยู่ รวมถึงเรื่อง "หญิงบำเรอ" ที่ถูกบังคับเป็นทาสทางเพศ และข้อพิพาทเกาะเล็ก ๆ ที่เกาหลีเรียกว่าด็อกโด ญี่ปุ่นเรียกว่าทาเกชิมะ',
        mem: { en: 'Straight left, the closest neighbour across a narrow strait, with the longest grudge.', th: 'ตรงไปทางซ้าย เพื่อนบ้านที่ใกล้ที่สุดข้ามช่องแคบแคบ ๆ และมีความแค้นยาวที่สุด' } },
      { id: 'CN', clock: 8, sea: true,
        en: 'Japan invaded China in the 1930s, including the Nanjing Massacre in 1937. Today they dispute the Senkaku Islands (Diaoyu in Chinese) in the East China Sea.',
        th: 'ญี่ปุ่นบุกจีนในทศวรรษ 1930 รวมถึงการสังหารหมู่ที่นานกิงปี 1937 ทุกวันนี้พิพาทหมู่เกาะเซ็นกากุ (จีนเรียกเตียวหยู) ในทะเลจีนตะวันออก',
        mem: { en: 'Lower left, across the East China Sea: old wounds, new islands dispute.', th: 'ซ้ายล่าง ข้ามทะเลจีนตะวันออก: แผลเก่า ข้อพิพาทเกาะใหม่' } },
      { id: 'TW', clock: 7, sea: true,
        en: 'Japan ruled Taiwan as a colony from 1895 to 1945. Today Taiwanese often view Japan warmly, and Japan watches the Taiwan Strait closely.',
        th: 'ญี่ปุ่นปกครองไต้หวันเป็นอาณานิคมตั้งแต่ปี 1895 ถึง 1945 ทุกวันนี้คนไต้หวันมักมองญี่ปุ่นในแง่ดี และญี่ปุ่นก็จับตาช่องแคบไต้หวันอย่างใกล้ชิด',
        mem: { en: 'Down the island chain to the southwest: the old colony that stayed friendly.', th: 'ตามสายเกาะลงไปทางตะวันตกเฉียงใต้: อดีตอาณานิคมที่ยังเป็นมิตร' } },
      { id: 'US', clock: 3, sea: true,
        en: 'Across the Pacific. Japan attacked Pearl Harbor in 1941, and the US dropped atomic bombs on Hiroshima and Nagasaki in 1945. Now close allies, with US military bases in Japan, especially in Okinawa.',
        th: 'อยู่อีกฝั่งแปซิฟิก ญี่ปุ่นโจมตีเพิร์ลฮาร์เบอร์ปี 1941 และสหรัฐฯ ทิ้งระเบิดปรมาณูที่ฮิโรชิมาและนางาซากิปี 1945 ปัจจุบันเป็นพันธมิตรใกล้ชิด มีฐานทัพสหรัฐฯ ในญี่ปุ่น โดยเฉพาะที่โอกินาวะ',
        mem: { en: 'Far right across the ocean: enemy turned bodyguard.', th: 'ขวาสุดข้ามมหาสมุทร: จากศัตรูกลายเป็นบอดี้การ์ด' } }
    ],
    far: [],
    quiz: [
      { a: 'KR', en: 'Which country did Japan rule as a colony from 1910 to 1945?', th: 'ญี่ปุ่นปกครองประเทศไหนเป็นอาณานิคมตั้งแต่ปี 1910 ถึง 1945?' },
      { a: 'RU', en: 'Which country took the Kuril Islands from Japan in 1945?', th: 'ประเทศไหนยึดหมู่เกาะคูริลจากญี่ปุ่นปี 1945?' },
      { a: 'CN', en: 'Which country disputes the Senkaku (Diaoyu) Islands with Japan?', th: 'ประเทศไหนพิพาทหมู่เกาะเซ็นกากุ (เตียวหยู) กับญี่ปุ่น?' },
      { a: 'US', en: 'Which country has military bases in Okinawa as Japan\'s ally?', th: 'ประเทศไหนมีฐานทัพที่โอกินาวะในฐานะพันธมิตรของญี่ปุ่น?' },
      { a: 'TW', en: 'Which island did Japan rule from 1895 to 1945?', th: 'ญี่ปุ่นปกครองเกาะไหนตั้งแต่ปี 1895 ถึง 1945?' }
    ]
  }
};
