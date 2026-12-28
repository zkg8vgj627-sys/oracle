/* [VE]A[GA]I[N]ST · ข้อมูลแบรนด์ (เช็กล่าสุด 28 ธ.ค. 2026)
   เกณฑ์ c: hr = สิทธิมนุษยชนและแรงงาน, pal = หนุนการยึดครองปาเลสไตน์, ani = ทดลองหรือทารุณสัตว์, env = ทำลายป่าและสิ่งแวดล้อม
   ระดับ lv: fail = ไม่ผ่าน, warn = ระวัง, ok = ข้อดีที่เจอ
   ทุกเหตุผลต้องมี src ที่ชี้ไปยัง SRC ด้านล่าง */
var DATA_DATE = '28 ธ.ค. 2026';

var SRC = {
  bds:      { n: 'BDS Movement: What to boycott', d: 'ธ.ค. 2024 (อัปเดตต่อเนื่อง)', u: 'https://bdsmovement.net/get-involved/what-to-boycott' },
  ecpal:    { n: 'Ethical Consumer: Palestine boycott list', d: 'ม.ค. 2025', u: 'https://ethicalconsumer.org/ethical-campaigns-boycotts/palestine-boycott-list' },
  ecboy:    { n: 'Ethical Consumer: Current boycotts list', d: 'เม.ย. 2026', u: 'https://www.ethicalconsumer.org/boycotts/currentboycottslist.aspx' },
  eccoke:   { n: 'Ethical Consumer: Coca-Cola boycott', d: 'อัปเดตหลัง มี.ค. 2025', u: 'https://www.ethicalconsumer.org/ethical-shopping/boycotts/coca-cola' },
  mcd:      { n: 'Al Jazeera: McDonald\'s buys all 225 Israeli franchise restaurants', d: '5 เม.ย. 2024', u: 'https://www.aljazeera.com/news/2024/4/5/mcdonalds-buys-all-225-of-israeli-franchise-restaurants-after-boycotts' },
  nthai:    { n: 'CBC News: Nestlé finds forced labour in Thai seafood supply chain', d: 'พ.ย. 2015', u: 'https://www.cbc.ca/news/business/nestle-seafood-thailand-1.3331127' },
  cocoa21:  { n: 'Business & Human Rights Resource Centre: lawsuit vs chocolate brands over child forced labour', d: '15 ก.พ. 2021', u: 'https://business-humanrights.org/en/latest-news/victims-of-trafficking-file-us-lawsuit-against-major-chocolate-brands-over-allegedly-profiting-from-child-forced-labour-in-c%C3%B4te-divoire' },
  ndoe:     { n: 'PBS NewsHour: Supreme Court backs Nestlé, Cargill in child slave labor suit', d: 'มิ.ย. 2021', u: 'https://www.pbs.org/newshour/politics/supreme-court-backs-nestle-cargill-in-child-slave-labor-suit' },
  who:      { n: 'WHO/UNICEF: aggressive formula milk marketing report', d: '22 ก.พ. 2022', u: 'https://www.who.int/news/item/22-02-2022-more-than-half-of-parents-and-pregnant-women-exposed-to-aggressive-formula-milk-marketing-who-unicef' },
  atni:     { n: 'Access to Nutrition Initiative: BMS Index 2024', d: 'มี.ค. 2024', u: 'https://accesstonutrition.org/index/bms-index-2024/' },
  gppalm:   { n: 'Greenpeace: world\'s biggest brands still linked to rainforest destruction (palm oil)', d: 'ก.ย. 2018', u: 'https://greenpeace.org/usa/news/greenpeace-investigation-exposes-how-worlds-biggest-brands-are-still-linked-to-rainforest-destruction-in-indonesia' },
  bffp22:   { n: 'Greenpeace: Coca-Cola worst plastic polluter five years in a row (Break Free From Plastic audit)', d: 'พ.ย. 2022', u: 'https://www.greenpeace.org/aotearoa/story/cop27-sponsor-the-coca-cola-company-named-worst-plastic-polluter-for-five-years-in-a-row-according-to-2022-brand-audit/' },
  bffp21:   { n: 'Break Free From Plastic: brand audit 2021', d: 'ต.ค. 2021', u: 'https://www.breakfreefromplastic.org/2021/10/25/the-coca-cola-company-and-pepsico-named-top-plastic-polluters-for-the-fourth-year-in-a-row/' },
  uniplas:  { n: 'Packaging Insights: Unilever in top three plastic polluters', d: 'ต.ค. 2021', u: 'https://www.packaginginsights.com/news/unilever-debuts-in-break-free-from-plastics-top-three-plastic-polluters-despite-principal-cop26-role.html' },
  osem:     { n: 'FoodNavigator: Nestlé buys out Israeli food manufacturer Osem', d: 'ก.พ. 2016', u: 'https://www.foodnavigator.com/Article/2016/02/04/Nestle-buys-out-Israeli-food-manufacturer-Osem-for-752m' },
  soda:     { n: 'PepsiCo: completes acquisition of SodaStream', d: 'ธ.ค. 2018', u: 'https://www.pepsico.com/en/newsroom/press-releases/2018/pepsico-completes-acquisition-of-sodastream-international-ltd' },
  peta:     { n: 'PETA: Which food and beverage companies test on animals?', d: 'มี.ค. 2025', u: 'https://eatwithoutexperiments.peta.org/list/' },
  petawin:  { n: 'PETA: food companies that ended animal tests', d: 'ม.ค. 2026', u: 'https://eatwithoutexperiments.peta.org/' },
  pepsiani: { n: 'PETA: PepsiCo pledges to end animal tests', d: '', u: 'https://www.peta.org/about-peta/victories/multibillion-dollar-food-industry-giant-pepsico-pledges-end-animal-tests/' },
  cpf14:    { n: 'Business & Human Rights Resource Centre: trafficked into slavery on Thai trawlers to catch food for prawns (The Guardian)', d: 'มิ.ย. 2014', u: 'https://www.business-humanrights.org/en/trafficked-into-slavery-on-thai-trawlers-to-catch-food-for-prawns' },
  cpfbp:    { n: 'Bangkok Post: CP clarifies Guardian slavery report', d: 'มิ.ย. 2014', u: 'https://bangkokpost.com/thailand/general/414779/cp-clarifies-guardian-slavery-report' },
  tugp:     { n: 'Greenpeace: Supply Chained, human rights abuse in the global tuna industry', d: '2016', u: 'https://www.greenpeace.org/southeastasia/publication/746/supply-chained' },
  ferhz:    { n: 'Business & Human Rights Resource Centre: hazelnuts in Ferrero supply chain linked to child labour', d: '2019', u: 'https://www.business-humanrights.org/en/turkey-hazelnuts-in-ferrero-rocher-supply-chain-linked-to-child-labour-includes-company-comments' },
  ngcoco:   { n: 'National Geographic: monkey labor continues in Thailand\'s coconut market', d: 'ก.พ. 2021', u: 'https://www.nationalgeographic.com/animals/article/monkey-labor-continues-in-thailands-coconut-market' },
  petacoco: { n: 'PETA: exploitation of monkeys in the Thai coconut industry', d: '2019 ถึง 2025', u: 'https://investigations.peta.org/coconut-monkey-labor-thailand/' },
  sbnlrb:   { n: 'Bloomberg: Starbucks illegally fired 6 NY union activists, judge rules', d: '1 มี.ค. 2023', u: 'https://www.bloomberg.com/news/articles/2023-03-01/starbucks-illegally-fired-6-n-y-union-activists-judge-rules' },
  sbpal:    { n: 'PBS NewsHour: Starbucks and Workers United sue each other over pro-Palestinian post', d: 'ต.ค. 2023', u: 'https://www.pbs.org/newshour/economy/starbucks-workers-united-union-sue-each-other-in-standoff-over-pro-palestinian-social-media-post' },
  kell:     { n: 'FoodNavigator: Mars completes Kellanova acquisition', d: '15 ธ.ค. 2025', u: 'https://www.foodnavigator.com/Article/2025/12/15/mars-completes-kellanova-acquisition-in-deal-set-to-reshape-snacking/' }
};

/* โน้ตกลางที่ใช้ซ้ำ */
var PALM18 = 'Greenpeace พบว่าบริษัทนี้ซื้อน้ำมันปาล์มจากกลุ่มผู้ผลิตที่ถางป่าฝนในอินโดนีเซีย (ปี 2018 เป็น 1 ใน 12 แบรนด์ที่ซื้อจากอย่างน้อย 20 จาก 25 กลุ่มที่ถูกตรวจสอบ)';
var COCOA21 = 'ปี 2021 อดีตแรงงานเด็กจากมาลียื่นฟ้องในสหรัฐว่าบริษัทได้ประโยชน์จากแรงงานเด็กที่ถูกค้ามนุษย์ในไร่โกโก้ไอวอรีโคสต์ เป็นคำกล่าวหาในคดี ศาลยังไม่ได้ตัดสินว่าผิด';
var PETA_FAIL = 'PETA จัดบริษัทนี้ไว้ในกลุ่ม "สนับสนุนการทดลองกับสัตว์" (คือยังไม่ประกาศเลิกทดลองหรือให้ทุนทดลองกับสัตว์สำหรับอาหาร)';
var ATNI = 'ดัชนี BMS ปี 2024 ของ ATNI พบว่าไม่มีบริษัทนมผงเด็กรายไหนทำตามหลักเกณฑ์การตลาดนมผงของ WHO ได้ครบเลย';

var BRANDS = [
{ id: 'nestle', name: 'Nestlé', th: 'เนสท์เล่', parent: 'Nestlé S.A. (สวิตเซอร์แลนด์)',
  aliases: ['nestle','เนสเล่','เนสท์เล่','เนสเล','nescafe','เนสกาแฟ','เนสกาแฟ่','milo','ไมโล','bear brand','ตราหมี','นมตราหมี','carnation','คาร์เนชั่น','คาร์เนชัน','coffee-mate','coffeemate','คอฟฟี่เมต','คอฟฟี่เมท','kitkat','kit kat','คิทแคท','คิตแคต','nestea','เนสที','pure life','เพียวไลฟ์','maggi','แม็กกี้','แมกกี้','smarties','สมาร์ทตี้','cerelac','เซรีแล็ค','s-26','s26','เอส26','nan','แนน','lactogen','แลคโตเจน','nespresso','เนสเพรสโซ','koko krunch','โกโก้ครั้นช์','purina','เพียวริน่า','friskies','ฟริสกี้ส์','boost','buitoni','aero','perrier','gerber','osem','dolce gusto','โดลเช่ กุสโต'],
  products: 'เนสกาแฟ ไมโล ตราหมี คาร์เนชั่น คอฟฟี่เมต คิทแคท แม็กกี้ เซรีแล็ค S-26 เพียวไลฟ์ เพียวริน่า',
  issues: [
    { c: 'hr', lv: 'fail', t: 'มีการบอยคอตเรื่องการตลาดนมผงเด็กที่ทำให้แม่เลิกให้นมแม่ ต่อเนื่องมาตั้งแต่ปี 1977 (Baby Milk Action) และ ' + ATNI + ' Nestlé ได้คะแนนแค่ช่วง 20 ถึง 33%', y: '1977 ถึง 2024', s: ['ecboy','atni'] },
    { c: 'hr', lv: 'fail', t: 'การตรวจสอบที่ Nestlé จ้างทำเองพบแรงงานบังคับ การค้ามนุษย์ และแรงงานเด็กในซัพพลายเชนอาหารทะเลไทยที่ส่งให้บริษัท บริษัทประกาศแผนแก้ไขหลังจากนั้น', y: '2015', s: ['nthai'] },
    { c: 'hr', lv: 'warn', t: 'คดีแรงงานเด็กทาสในไร่โกโก้ (Nestlé USA v. Doe) ศาลสูงสหรัฐยกฟ้องปี 2021 เพราะเรื่องเขตอำนาจศาล ไม่ได้ตัดสินว่าไม่ได้เกิดขึ้น และ ' + COCOA21, y: '2021', s: ['ndoe','cocoa21'] },
    { c: 'pal', lv: 'warn', t: 'เป็นเจ้าของ Osem บริษัทอาหารใหญ่ของอิสราเอลทั้งหมดตั้งแต่ปี 2016 แต่ Nestlé ไม่อยู่ในรายชื่อบอยคอตหลักของ BDS', y: '2016', s: ['osem','bds'] },
    { c: 'ani', lv: 'fail', t: PETA_FAIL, y: '2025', s: ['peta'] },
    { c: 'env', lv: 'fail', t: PALM18 + ' และปี 2025 ชนเผ่าและกลุ่มในปาปัวตะวันตกกว่า 90 กลุ่มเรียกร้องให้บอยคอต KitKat และ Smarties เรื่องปาล์มจากที่ดินที่ถูกยึด', y: '2018, 2025', s: ['gppalm','ecboy'] },
    { c: 'env', lv: 'warn', t: 'ติดอันดับต้นของแบรนด์ที่พบขยะพลาสติกมากที่สุดในการเก็บขยะทั่วโลกหลายปีติด และมีการบอยคอตน้ำดื่มบรรจุขวดเรื่องสูบน้ำบาดาลช่วงแล้ง', y: '2018 ถึง 2025', s: ['bffp21','ecboy'] }
  ],
  veg: { lv: 'mixed', t: 'ส่วนใหญ่มีนมวัว เช่น ไมโล ตราหมี คาร์เนชั่น คิทแคท และเนสกาแฟ 3in1 ครีมเทียมหลายยี่ห้อมีโซเดียมเคซีเนตซึ่งทำจากนม กาแฟดำล้วนไม่มีส่วนผสมจากสัตว์ แต่ตัวบริษัทยังไม่ผ่านเกณฑ์อื่น' },
  alt: 'กาแฟคั่วของไทยแบบชงเอง โกโก้ไทย นมถั่วเหลืองที่เอสทำเอง' },

{ id: 'coca-cola', name: 'Coca-Cola', th: 'โคคา-โคล่า', parent: 'The Coca-Cola Company (สหรัฐ) ในไทยผลิตและจำหน่ายโดย ThaiNamthip',
  aliases: ['coca cola','cocacola','coke','โค้ก','โคคาโคล่า','โคคา-โคล่า','fanta','แฟนต้า','sprite','สไปรท์','schweppes','ชเวปส์','minute maid','มินิทเมด','มินิทเมด','namthip','น้ำทิพย์','aquarius','อควาเรียส','costa','costa coffee','คอสต้า','smartwater','glaceau','innocent','thainamthip','ไทยน้ำทิพย์'],
  products: 'โค้ก แฟนต้า สไปรท์ ชเวปส์ มินิทเมด น้ำทิพย์ Costa Coffee',
  issues: [
    { c: 'pal', lv: 'fail', t: 'BDS ใส่ไว้ในรายชื่อบอยคอตที่สนับสนุน (ธ.ค. 2024) เพราะผู้รับสิทธิ์ผลิตในอิสราเอล (Central Bottling Company) มีศูนย์กระจายสินค้าในเขตอุตสาหกรรม Atarot ซึ่งเป็นนิคมผิดกฎหมายบนที่ดินปาเลสไตน์ในเยรูซาเลมตะวันออก มีการบอยคอตเรื่องนี้มาตั้งแต่ปี 2014', y: '2014 ถึง 2025', s: ['bds','eccoke','ecpal'] },
    { c: 'env', lv: 'fail', t: 'เป็นแบรนด์ที่พบขยะพลาสติกมากที่สุดในโลกจากการตรวจแบรนด์ของ Break Free From Plastic 5 ปีติด (2018 ถึง 2022)', y: '2022', s: ['bffp22'] },
    { c: 'ani', lv: 'warn', t: 'PETA ระบุว่าบริษัท "ไม่ยอมเซ็นยืนยัน" ว่าจะไม่ทดลองกับสัตว์', y: '2025', s: ['peta'] }
  ],
  veg: { lv: 'mostly', t: 'น้ำอัดลมและน้ำผลไม้ส่วนใหญ่ไม่มีส่วนผสมจากสัตว์ เมนูกาแฟของ Costa หลายตัวมีนม' },
  alt: 'น้ำสมุนไพรหรือโซดาของบริษัทไทย (พี่ยังไม่ได้เช็กรายเจ้า) หรือทำน้ำขิงน้ำมะนาวเอง' },

{ id: 'pepsico', name: 'PepsiCo', th: 'เป๊ปซี่โค', parent: 'PepsiCo (สหรัฐ) เครื่องดื่มเป๊ปซี่ในไทยผลิตโดย Suntory PepsiCo Thailand',
  aliases: ['pepsi','เป๊ปซี่','เปปซี่','pepsico','7up','7 up','เซเว่นอัพ','mirinda','มิรินด้า','mountain dew','เมาเท่นดิว','lays','lay\'s','เลย์','เลย์ส','tawan','ตะวัน','doritos','โดริโทส','cheetos','ชีโตส','quaker','เควกเกอร์','sting','สติง','gatorade','เกเตอเรด','sunbites','ซันไบทส์'],
  products: 'เป๊ปซี่ เซเว่นอัพ มิรินด้า เลย์ ตะวัน โดริโทส ชีโตส เควกเกอร์ สติง SodaStream',
  issues: [
    { c: 'pal', lv: 'warn', t: 'เป็นเจ้าของ SodaStream (บริษัทอิสราเอล ซื้อเสร็จปี 2018) ซึ่งอยู่ในรายชื่อบอยคอตหลักของ BDS ตัวเป๊ปซี่และเลย์เองไม่อยู่ในรายชื่อ', y: '2018, 2024', s: ['soda','bds'] },
    { c: 'env', lv: 'fail', t: PALM18 + ' และติดอันดับ 2 แบรนด์ที่พบขยะพลาสติกมากที่สุดในโลก (ปี 2021)', y: '2018, 2021', s: ['gppalm','bffp21'] },
    { c: 'ani', lv: 'ok', t: 'PETA ระบุว่า PepsiCo ประกาศเลิกทดลองกับสัตว์ที่กฎหมายไม่ได้บังคับแล้ว', y: '', s: ['pepsiani'] }
  ],
  veg: { lv: 'mixed', t: 'เลย์และตะวันรสดั้งเดิมมักไม่มีส่วนผสมจากสัตว์ แต่รสชีส ซาวครีม หรือรสอาหารทะเลมักมีนมหรือปลา เช็กฉลากทุกรส' },
  alt: 'ขนมขบเคี้ยวของบริษัทไทย (เช็กรายเจ้าได้ในหน้าเพิ่มเอง)' },

{ id: 'sodastream', name: 'SodaStream', th: 'โซดาสตรีม', parent: 'PepsiCo (ซื้อปี 2018)',
  aliases: ['sodastream','soda stream','โซดาสตรีม'],
  products: 'เครื่องทำโซดาและน้ำเชื่อม',
  issues: [
    { c: 'pal', lv: 'fail', t: 'อยู่ในรายชื่อบอยคอตหลักของ BDS เพราะมีส่วนในการไล่ที่ชาวปาเลสไตน์เบดูอินในเนเกฟ (นาคับ)', y: '2024', s: ['bds','ecpal'] }
  ],
  veg: { lv: 'mostly', t: 'ตัวเครื่องไม่เกี่ยว น้ำเชื่อมส่วนใหญ่ไม่มีส่วนผสมจากสัตว์' },
  alt: 'ขวดโซดาของบริษัทอื่น' },

{ id: 'unilever', name: 'Unilever', th: 'ยูนิลีเวอร์', parent: 'Unilever (อังกฤษ)',
  aliases: ['unilever','ยูนิลีเวอร์','knorr','คนอร์','hellmann\'s','hellmanns','เฮลแมนส์','best foods','bestfoods','เบสท์ฟู้ดส์','dove','โดฟ','sunsilk','ซันซิล','pond\'s','ponds','พอนด์ส','lux','ลักส์','breeze','บรีส','omo','โอโม','sunlight','ซันไลต์','vaseline','วาสลีน','citra','ซิตร้า','clear','เคลียร์','close up','closeup','โคลสอัพ','pepsodent','เปปโซเดนท์','rexona','เรโซนา','comfort','คอมฟอร์ท'],
  products: 'คนอร์ เฮลแมนส์ เบสท์ฟู้ดส์ (และของใช้อย่างโดฟ ซันซิล พอนด์ส บรีส ซันไลต์)',
  issues: [
    { c: 'env', lv: 'fail', t: PALM18 + ' และขึ้นมาเป็นอันดับ 3 ของแบรนด์ที่พบขยะพลาสติกมากที่สุดในโลก (ปี 2021)', y: '2018, 2021', s: ['gppalm','uniplas'] }
  ],
  veg: { lv: 'mixed', t: 'ซุปก้อนคนอร์ส่วนใหญ่ทำจากไก่หรือหมู มีรสผักบางตัว มายองเนสเฮลแมนส์และเบสท์ฟู้ดส์มีไข่ เช็กฉลาก' },
  alt: 'ซุปผักต้มเอง ซอสปรุงรสเจ' },

{ id: 'mondelez', name: 'Mondelēz', th: 'มอนเดลีซ', parent: 'Mondelēz International (สหรัฐ)',
  aliases: ['mondelez','มอนเดลีซ','oreo','โอรีโอ','ritz','ริทซ์','cadbury','แคดเบอรี','แคดเบอรี่','halls','ฮอลล์','toblerone','ทอบเบอโรน','tang','แทง','chiclets','ชิคเคล็ตส์','dentyne','เดนทีน','trident','ไทรเด้นท์','milka','บับบาลู','bubbaloo','clorets','คลอเร็ทส์','belvita'],
  products: 'โอรีโอ ริทซ์ แคดเบอรี ฮอลล์ ทอบเบอโรน แทง คลอเร็ทส์',
  issues: [
    { c: 'hr', lv: 'warn', t: COCOA21, y: '2021', s: ['cocoa21'] },
    { c: 'env', lv: 'fail', t: PALM18 + ' และปี 2025 กลุ่มชนเผ่าปาปัวตะวันตกเรียกร้องให้บอยคอต Oreo และ Ritz เรื่องปาล์มจากที่ดินที่ถูกยึด', y: '2018, 2025', s: ['gppalm','ecboy'] }
  ],
  veg: { lv: 'mixed', t: 'โอรีโอในหลายประเทศไม่ใส่นมในสูตรแต่อาจปนเปื้อน สูตรไทยเช็กฉลาก ช็อกโกแลตแคดเบอรีและทอบเบอโรนมีนม' },
  alt: 'ช็อกโกแลตดาร์กหรือโกโก้ไทย' },

{ id: 'mars', name: 'Mars', th: 'มาร์ส', parent: 'Mars, Inc. (สหรัฐ) รวม Kellanova (Kellogg\'s นอกอเมริกาเหนือ และ Pringles) ตั้งแต่ ธ.ค. 2025',
  aliases: ['mars','มาร์ส','m&m','m&ms','m&m\'s','เอ็มแอนด์เอ็ม','snickers','สนิกเกอร์ส','twix','ทวิกซ์','dove chocolate','โดฟช็อกโกแลต','skittles','สกิตเทิลส์','extra','เอ็กซ์ตร้า','wrigley','ริกลีย์','doublemint','ดับเบิ้ลมินต์','pedigree','เพดดิกรี','whiskas','วิสกัส','sheba','ชีบา','royal canin','รอยัลคานิน','pringles','พริงเกิลส์','kellogg','kelloggs','kellogg\'s','เคลล็อกส์','corn flakes','คอร์นเฟลกส์','frosties','ฟรอสตี้ส์','coco pops','โกโก้ป๊อปส์','kellanova'],
  products: 'M&M\'s สนิกเกอร์ส ทวิกซ์ สกิตเทิลส์ หมากฝรั่งริกลีย์ เพดดิกรี วิสกัส พริงเกิลส์ ซีเรียล Kellogg\'s',
  issues: [
    { c: 'hr', lv: 'warn', t: COCOA21, y: '2021', s: ['cocoa21'] },
    { c: 'ani', lv: 'fail', t: PETA_FAIL, y: '2025', s: ['peta'] },
    { c: 'env', lv: 'fail', t: PALM18 + ' (ทั้ง Mars และ Kellogg\'s อยู่ในรายชื่อ)', y: '2018', s: ['gppalm','kell'] }
  ],
  veg: { lv: 'mixed', t: 'ช็อกโกแลตเกือบทั้งหมดมีนม อาหารสัตว์เลี้ยงมีเนื้อสัตว์ พริงเกิลส์บางรสมีนม ซีเรียลบางสูตรมีวิตามิน D3 ซึ่งมักทำจากไขขนแกะ เช็กฉลาก' },
  alt: 'ข้าวโอ๊ตหรือกราโนล่าทำเอง' },

{ id: 'ferrero', name: 'Ferrero', th: 'เฟอเรโร่', parent: 'Ferrero Group (อิตาลี) และเป็นเจ้าของ WK Kellogg (ซีเรียลอเมริกาเหนือ)',
  aliases: ['ferrero','เฟอเรโร่','เฟอเรโร','ferrero rocher','nutella','นูเทลล่า','kinder','คินเดอร์','tic tac','tictac','ทิคแทค','raffaello','ราฟาเอลโล'],
  products: 'นูเทลล่า เฟอเรโร่ รอชเชอร์ คินเดอร์ ทิคแทค',
  issues: [
    { c: 'hr', lv: 'warn', t: 'การสืบสวนปี 2019 พบแรงงานเด็กและค่าแรงต่ำในไร่เฮเซลนัตตุรกีที่อยู่ในซัพพลายเชน บริษัทตอบว่ากำลังแก้ และร่วมโครงการกับ ILO เพื่อยุติแรงงานเด็กในการเก็บเฮเซลนัต', y: '2019', s: ['ferhz'] }
  ],
  veg: { lv: 'no', t: 'นูเทลล่าและคินเดอร์มีนมผง เฟอเรโร่มีนม' },
  alt: 'เนยถั่วหรือสเปรดโกโก้ทำเองกับนมถั่วเหลือง' },

{ id: 'hershey', name: 'Hershey\'s', th: 'เฮอร์ชีส์', parent: 'The Hershey Company (สหรัฐ)',
  aliases: ['hershey','hersheys','hershey\'s','เฮอร์ชีส์','เฮอร์ชี่','kisses','คิสเซส','reese','reese\'s','รีสส์','jolly rancher','ice breakers','brookside'],
  products: 'ช็อกโกแลตเฮอร์ชีส์ คิสเซส รีสส์',
  issues: [
    { c: 'hr', lv: 'warn', t: COCOA21, y: '2021', s: ['cocoa21'] },
    { c: 'ani', lv: 'fail', t: PETA_FAIL, y: '2025', s: ['peta'] },
    { c: 'env', lv: 'fail', t: PALM18, y: '2018', s: ['gppalm'] }
  ],
  veg: { lv: 'mixed', t: 'ช็อกโกแลตนมมีนม บางตัวดาร์กไม่มีนมแต่อาจปนเปื้อน' },
  alt: 'โกโก้ไทยหรือดาร์กช็อกโกแลตคราฟต์' },

{ id: 'generalmills', name: 'General Mills', th: 'เจเนอรัล มิลส์', parent: 'General Mills (สหรัฐ)',
  aliases: ['general mills','เจเนอรัลมิลส์','haagen dazs','häagen-dazs','haagen-dazs','ฮาเก้นดาส','ฮาเกนดาส','nature valley','เนเจอร์แวลลีย์','betty crocker','เบตตี้คร็อกเกอร์','pillsbury','พิลส์เบอรี','cheerios','bugles','old el paso'],
  products: 'ฮาเก้นดาส เนเจอร์แวลลีย์ เบตตี้คร็อกเกอร์ พิลส์เบอรี',
  issues: [
    { c: 'ani', lv: 'fail', t: PETA_FAIL, y: '2025', s: ['peta'] },
    { c: 'env', lv: 'fail', t: PALM18, y: '2018', s: ['gppalm'] }
  ],
  veg: { lv: 'mixed', t: 'ไอศกรีมฮาเก้นดาสมีนมและไข่ แป้งเค้กสำเร็จรูปบางตัวไม่มีส่วนผสมจากสัตว์ เช็กฉลาก' },
  alt: 'ไอศกรีมวีแกนทำเองจากเม็ดมะม่วงหิมพานต์หรือนมถั่วเหลือง' },

{ id: 'kraftheinz', name: 'Kraft Heinz', th: 'คราฟท์ ไฮนซ์', parent: 'The Kraft Heinz Company (สหรัฐ)',
  aliases: ['kraft heinz','heinz','ไฮนซ์','kraft','คราฟท์','kraftheinz'],
  products: 'ซอสมะเขือเทศไฮนซ์ ชีสคราฟท์',
  issues: [
    { c: 'env', lv: 'fail', t: PALM18, y: '2018', s: ['gppalm'] }
  ],
  veg: { lv: 'mixed', t: 'ซอสมะเขือเทศส่วนใหญ่ไม่มีส่วนผสมจากสัตว์ ชีสและมายองเนสไม่วีแกน' },
  alt: 'ซอสมะเขือเทศของบริษัทไทย (เช็กรายเจ้า)' },

{ id: 'mcdonalds', name: 'McDonald\'s', th: 'แมคโดนัลด์', parent: 'McDonald\'s Corporation (สหรัฐ) ในไทยดำเนินการโดยผู้รับสิทธิ์',
  aliases: ['mcdonalds','mcdonald\'s','mcdonald','mcd','แมคโดนัลด์','แมค','แม็ค','แมคโดนัล'],
  products: 'ร้านอาหารฟาสต์ฟู้ด',
  issues: [
    { c: 'pal', lv: 'fail', t: 'ผู้รับสิทธิ์ในอิสราเอลแจกอาหารฟรีให้ทหารอิสราเอลหลัง ต.ค. 2023 BDS สนับสนุนการบอยคอต และปี 2024 McDonald\'s ซื้อร้านในอิสราเอลทั้ง 225 สาขากลับมาเป็นของบริษัทเอง', y: '2023 ถึง 2024', s: ['bds','mcd','ecboy'] }
  ],
  veg: { lv: 'no', t: 'เมนูส่วนใหญ่มีเนื้อ นม หรือไข่' },
  alt: 'ร้านข้าวแกงเจหรือร้านท้องถิ่น' },

{ id: 'burgerking', name: 'Burger King', th: 'เบอร์เกอร์คิง', parent: 'Restaurant Brands International (แคนาดา)',
  aliases: ['burger king','burgerking','bk','เบอร์เกอร์คิง','เบอร์เกอร์ คิง'],
  products: 'ร้านอาหารฟาสต์ฟู้ด',
  issues: [
    { c: 'pal', lv: 'fail', t: 'อยู่ในรายชื่อเป้าหมายระดับ 1 ที่ BDS สนับสนุน เพราะสาขาในอิสราเอลแจกอาหารให้ทหารอิสราเอล', y: '2023 ถึง 2024', s: ['bds','ecpal'] }
  ],
  veg: { lv: 'no', t: 'เมนูส่วนใหญ่มีเนื้อ นม หรือไข่ บางประเทศมีเบอร์เกอร์พืช เช็กส่วนผสมซอส' },
  alt: 'ร้านท้องถิ่น' },

{ id: 'pizzahut', name: 'Pizza Hut', th: 'พิซซ่าฮัท', parent: 'Yum! Brands (สหรัฐ) ในไทยดำเนินการโดยผู้รับสิทธิ์',
  aliases: ['pizza hut','pizzahut','พิซซ่าฮัท','พิซซ่า ฮัท'],
  products: 'ร้านพิซซ่า',
  issues: [
    { c: 'pal', lv: 'fail', t: 'อยู่ในรายชื่อเป้าหมายระดับ 1 ที่ BDS สนับสนุน เพราะสาขาหรือผู้รับสิทธิ์ในอิสราเอลแจกอาหารให้ทหารอิสราเอล', y: '2023', s: ['bds','ecpal'] }
  ],
  veg: { lv: 'no', t: 'พิซซ่าส่วนใหญ่มีชีส' },
  alt: 'พิซซ่าทำเองกับชีสพืช' },

{ id: 'dominos', name: 'Domino\'s Pizza', th: 'โดมิโน่ พิซซ่า', parent: 'Domino\'s Pizza (สหรัฐ)',
  aliases: ['dominos','domino\'s','domino','โดมิโน่','โดมิโน'],
  products: 'ร้านพิซซ่า',
  issues: [
    { c: 'pal', lv: 'fail', t: 'อยู่ในรายชื่อเป้าหมายระดับ 1 ที่ BDS สนับสนุน เพราะสาขาหรือผู้รับสิทธิ์ในอิสราเอลสนับสนุนกองทัพอิสราเอล', y: '2024', s: ['bds','ecpal'] }
  ],
  veg: { lv: 'no', t: 'พิซซ่าส่วนใหญ่มีชีส' },
  alt: 'พิซซ่าทำเองกับชีสพืช' },

{ id: 'papajohns', name: 'Papa John\'s', th: 'ปาป้าจอห์นส์', parent: 'Papa John\'s International (สหรัฐ)',
  aliases: ['papa johns','papa john\'s','ปาป้าจอห์นส์','ปาป้าจอห์น'],
  products: 'ร้านพิซซ่า',
  issues: [
    { c: 'pal', lv: 'fail', t: 'อยู่ในรายชื่อเป้าหมายระดับ 1 ที่ BDS สนับสนุน เพราะสาขาในอิสราเอลแจกอาหารให้ทหารอิสราเอล', y: '2023', s: ['bds','ecpal'] }
  ],
  veg: { lv: 'no', t: 'พิซซ่าส่วนใหญ่มีชีส' },
  alt: 'พิซซ่าทำเอง' },

{ id: 'kfc', name: 'KFC', th: 'เคเอฟซี', parent: 'Yum! Brands (สหรัฐ) เจ้าของเดียวกับ Pizza Hut',
  aliases: ['kfc','เคเอฟซี','เคเอฟซี่','kentucky'],
  products: 'ร้านไก่ทอด',
  issues: [
    { c: 'pal', lv: 'warn', t: 'KFC เองไม่อยู่ในรายชื่อของ BDS แต่บริษัทแม่ Yum! เป็นเจ้าของ Pizza Hut ซึ่งอยู่ในรายชื่อ', y: '2023', s: ['bds'] }
  ],
  veg: { lv: 'no', t: 'เมนูหลักเป็นไก่' },
  alt: 'ร้านท้องถิ่น' },

{ id: 'starbucks', name: 'Starbucks', th: 'สตาร์บัคส์', parent: 'Starbucks Corporation (สหรัฐ) ร้านในไทยดำเนินการโดยผู้รับสิทธิ์ ส่วนกาแฟแคปซูลและกาแฟกระป๋อง Starbucks at Home ผลิตโดย Nestlé',
  aliases: ['starbucks','สตาร์บัคส์','สตาบัค','สตาร์บัค','สตาบัคส์','sbux'],
  products: 'ร้านกาแฟ และกาแฟแคปซูลหรือเมล็ดที่ขายในซูเปอร์มาร์เก็ต',
  issues: [
    { c: 'hr', lv: 'warn', t: 'ผู้พิพากษาของคณะกรรมการแรงงานสหรัฐ (NLRB) ตัดสินหลายคดีว่าบริษัทไล่พนักงานที่ตั้งสหภาพแรงงานโดยผิดกฎหมาย', y: '2022 ถึง 2023', s: ['sbnlrb'] },
    { c: 'pal', lv: 'warn', t: 'บริษัทฟ้องสหภาพแรงงาน Workers United เรื่องโพสต์สนับสนุนปาเลสไตน์ (ต.ค. 2023) จนเกิดการบอยคอตทั่วโลก แต่ Starbucks ไม่อยู่ในรายชื่อของ BDS', y: '2023', s: ['sbpal','bds'] }
  ],
  veg: { lv: 'mixed', t: 'สั่งนมโอ๊ตหรือนมถั่วเหลืองได้ ซอสและวิปครีมบางตัวมีนม' },
  alt: 'ร้านกาแฟท้องถิ่นหรือคาเฟ่ไทย' },

{ id: 'danone', name: 'Danone', th: 'ดานอน', parent: 'Danone (ฝรั่งเศส)',
  aliases: ['danone','ดานอน','dumex','ดูเม็กซ์','dugro','ดูโกร','hi-q','hiq','ไฮคิว','aptamil','แอปทามิล','evian','เอเวียง','alpro','อัลโปร','activia','แอคทิเวีย'],
  products: 'นมผงเด็กดูเม็กซ์ ไฮคิว แอปทามิล น้ำแร่เอเวียง นมพืช Alpro',
  issues: [
    { c: 'hr', lv: 'warn', t: ATNI + ' Danone ได้คะแนนช่วง 20 ถึง 33% และรายงาน WHO/UNICEF ปี 2022 พบว่าพ่อแม่กว่าครึ่งเคยเจอการตลาดนมผงแบบก้าวร้าว', y: '2022 ถึง 2024', s: ['atni','who'] }
  ],
  veg: { lv: 'mixed', t: 'นมผงเด็กทำจากนมวัว ส่วน Alpro เป็นนมพืชวีแกน' },
  alt: 'นมพืชของบริษัทไทยหรือทำเอง' },

{ id: 'abbott', name: 'Abbott', th: 'แอ๊บบอต', parent: 'Abbott Laboratories (สหรัฐ)',
  aliases: ['abbott','แอ๊บบอต','แอบบอต','similac','ซิมิแลค','ensure','เอนชัวร์','pediasure','พีเดียชัวร์','glucerna','กลูเซอนา'],
  products: 'ซิมิแลค เอนชัวร์ พีเดียชัวร์ กลูเซอนา',
  issues: [
    { c: 'hr', lv: 'fail', t: ATNI + ' Abbott ได้คะแนนต่ำกว่า 10%', y: '2024', s: ['atni','who'] }
  ],
  veg: { lv: 'no', t: 'ส่วนใหญ่ทำจากนมวัว' },
  alt: 'ถ้าต้องการโปรตีนเสริม ลองโปรตีนพืชหรือนมถั่วเหลือง' },

{ id: 'cp', name: 'CP Group', th: 'เครือเจริญโภคภัณฑ์ (ซีพี)', parent: 'Charoen Pokphand Group (ไทย) รวม CP Foods, CP All (7-Eleven), CP Axtra (แม็คโคร โลตัส)',
  aliases: ['cp','ซีพี','cpf','ซีพีเอฟ','cp foods','เจริญโภคภัณฑ์','charoen pokphand','7-eleven','7eleven','seven eleven','เซเว่น','เซเว่นอีเลฟเว่น','cp all','ซีพีออลล์','makro','แม็คโคร','แมคโคร','lotus','lotus\'s','โลตัส','cp fresh mart','ซีพีเฟรชมาร์ท','ไก่ห้าดาว','five star','cp axtra','ซีพีแอ็กซ์ตร้า'],
  products: 'อาหารแช่แข็งซีพี ไก่ห้าดาว ร้าน 7-Eleven แม็คโคร โลตัส',
  issues: [
    { c: 'hr', lv: 'warn', t: 'การสืบสวนของ The Guardian พบแรงงานทาสบนเรือประมงไทยที่จับปลาป่นไปทำอาหารกุ้ง ซึ่ง CP Foods ซื้อในซัพพลายเชน CPF ชี้แจงและประกาศปรับปรุงการตรวจสอบหลังจากนั้น', y: '2014', s: ['cpf14','cpfbp'] }
  ],
  veg: { lv: 'mixed', t: 'สินค้าของ CP Foods ส่วนใหญ่เป็นเนื้อสัตว์ ร้าน 7-Eleven มีของวีแกนบ้าง เช็กฉลากทีละชิ้น' },
  alt: 'ร้านค้าและตลาดท้องถิ่น' },

{ id: 'thaiunion', name: 'Thai Union', th: 'ไทยยูเนี่ยน', parent: 'Thai Union Group (ไทย)',
  aliases: ['thai union','ไทยยูเนี่ยน','sealect','ซีเล็ค','ซีเลค','fisho','ฟิชโช','john west','chicken of the sea','king oscar','petit navire'],
  products: 'ทูน่ากระป๋องซีเล็ค อาหารทะเลกระป๋อง',
  issues: [
    { c: 'hr', lv: 'warn', t: 'รายงาน Supply Chained ของ Greenpeace พบการละเมิดสิทธิแรงงานและแรงงานบังคับบนเรือประมงในซัพพลายเชนทูน่า ซึ่งเชื่อมกับ Thai Union', y: '2016', s: ['tugp'] }
  ],
  veg: { lv: 'no', t: 'เป็นอาหารทะเล' },
  alt: 'โปรตีนพืชอย่างเต้าหู้หรือถั่ว' },

{ id: 'chaokoh', name: 'Chaokoh', th: 'ชาวเกาะ', parent: 'Theppadungporn Coconut (ไทย)',
  aliases: ['chaokoh','ชาวเกาะ','กะทิชาวเกาะ','เทพผดุงพร'],
  products: 'กะทิกล่องและกระป๋อง',
  issues: [
    { c: 'ani', lv: 'warn', t: 'PETA สืบสวนหลายครั้งตั้งแต่ปี 2019 และ National Geographic รายงานปี 2021 ว่าสวนมะพร้าวในซัพพลายเชนใช้ลิงที่ถูกล่ามโซ่เก็บมะพร้าว ชาวเกาะบอกว่าไม่สนับสนุนการใช้ลิงและบังคับตรวจสวน แต่ตรวจได้ไม่ถึง 8% ของสวนที่ส่งมะพร้าวให้', y: '2019 ถึง 2025', s: ['ngcoco','petacoco'] }
  ],
  veg: { lv: 'yes', t: 'กะทิไม่มีส่วนผสมจากสัตว์' },
  alt: 'กะทิจากบริษัทที่ได้ใบรับรองว่าไม่ใช้ลิง (เช็กเพิ่มเอง)' },

{ id: 'aroyd', name: 'Aroy-D', th: 'อร่อยดี', parent: 'Thai Agri Foods (ไทย)',
  aliases: ['aroy-d','aroy d','aroyd','อร่อยดี'],
  products: 'กะทิ อาหารกระป๋อง',
  issues: [
    { c: 'ani', lv: 'warn', t: 'PETA ระบุในการสืบสวนครั้งที่ 3 (ธ.ค. 2021 ถึง ก.ค. 2022) ว่าเชื่อมกับการใช้ลิงเก็บมะพร้าว เป็นข้อกล่าวหาของ PETA', y: '2022', s: ['petacoco'] }
  ],
  veg: { lv: 'mostly', t: 'กะทิไม่มีส่วนผสมจากสัตว์ แต่อาหารกระป๋องบางตัวมีเนื้อสัตว์' },
  alt: 'ทำกะทิเอง (แต่เอสไม่ชอบกะทิอยู่แล้ว)' },

{ id: 'ajinomoto', name: 'Ajinomoto', th: 'อายิโนะโมะโต๊ะ', parent: 'Ajinomoto Co. (ญี่ปุ่น)',
  aliases: ['ajinomoto','อายิโนะโมะโต๊ะ','อายิโนโมโต๊ะ','ผงชูรส','rosdee','รสดี','birdy','เบอร์ดี้','aji','อายิ'],
  products: 'ผงชูรส รสดี กาแฟกระป๋องเบอร์ดี้',
  issues: [
    { c: 'ani', lv: 'fail', t: PETA_FAIL, y: '2025', s: ['peta'] }
  ],
  veg: { lv: 'mixed', t: 'ผงชูรสทำจากการหมักแป้งหรืออ้อย ไม่มีส่วนผสมจากสัตว์ ผงปรุงรสดีส่วนใหญ่มีไก่หรือหมู กาแฟเบอร์ดี้มีนม' },
  alt: 'ผงปรุงรสเจหรือเห็ดหอมป่น' },

{ id: 'yakult', name: 'Yakult', th: 'ยาคูลท์', parent: 'Yakult Honsha (ญี่ปุ่น)',
  aliases: ['yakult','ยาคูลท์','ยาคูล'],
  products: 'นมเปรี้ยวยาคูลท์',
  issues: [
    { c: 'ani', lv: 'fail', t: PETA_FAIL, y: '2025', s: ['peta'] }
  ],
  veg: { lv: 'no', t: 'ทำจากนมวัว' },
  alt: 'โยเกิร์ตนมถั่วเหลืองทำเอง' },

{ id: 'meiji', name: 'Meiji', th: 'เมจิ', parent: 'Meiji Holdings (ญี่ปุ่น) ในไทยมีบริษัทร่วมทุนกับซีพี',
  aliases: ['meiji','เมจิ','cp-meiji','ซีพีเมจิ','hello panda','ฮัลโหลแพนด้า','yan yan','หยันหยัน'],
  products: 'นมเมจิ โยเกิร์ต ฮัลโหลแพนด้า',
  issues: [
    { c: 'ani', lv: 'warn', t: 'ข้อมูลของ PETA ขัดกันเอง: รายชื่อปี 2025 จัด Meiji ไว้ว่า "สนับสนุนการทดลองกับสัตว์" แต่หน้าหลักปี 2026 ลิงก์ไปข่าวที่บอกว่า Meiji เลิกทดลองแล้ว', y: '2025 ถึง 2026', s: ['peta','petawin'] }
  ],
  veg: { lv: 'no', t: 'นมและโยเกิร์ตทำจากนมวัว ขนมบางตัวมีนม' },
  alt: 'นมถั่วเหลืองหรือโยเกิร์ตพืช' },

{ id: 'lactasoy', name: 'Lactasoy', th: 'แลคตาซอย', parent: 'บริษัทไทย',
  aliases: ['lactasoy','แลคตาซอย','แลคตาซอยส์'],
  products: 'นมถั่วเหลือง',
  issues: [],
  veg: { lv: 'mostly', t: 'นมถั่วเหลือง บางสูตรอาจมีนมผงหรือน้ำผึ้ง เช็กฉลาก' },
  alt: '' },

{ id: 'vitamilk', name: 'Vitamilk', th: 'ไวตามิ้ลค์', parent: 'Green Spot (ไทย)',
  aliases: ['vitamilk','ไวตามิ้ลค์','ไวตามิลค์','green spot','กรีนสปอต'],
  products: 'นมถั่วเหลือง',
  issues: [],
  veg: { lv: 'mostly', t: 'นมถั่วเหลือง บางสูตรอาจมีนมผง เช็กฉลาก' },
  alt: '' },

{ id: 'tofusan', name: 'Tofusan', th: 'โทฟุซัง', parent: 'บริษัทไทย',
  aliases: ['tofusan','โทฟุซัง','โทฟุซาน'],
  products: 'นมถั่วเหลืองสด',
  issues: [],
  veg: { lv: 'mostly', t: 'นมถั่วเหลือง บางสูตรผสมนมวัว เช็กฉลาก' },
  alt: '' }
];
