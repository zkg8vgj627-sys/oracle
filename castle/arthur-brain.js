/* สมองอาเธอร์ (นิสัย: เคานต์ขี้แกล้ง) · คุยไทยและอังกฤษแบบออฟไลน์
   เพิ่มเรื่องใหม่ได้โดยเติม B ด้านล่าง: th / en = คำสำคัญ, f = หน้า, r = ประโยค (หลายประโยค สุ่มไม่ซ้ำ)
   {me} = ชื่อที่อาเธอร์เรียกเธอ, {hp} = เลือด, {streak} = สตรีค, {due} = NITI วันนี้, {time} {day} = เวลา วัน
   ความจำเก็บแยกที่ localStorage 'arthur-mem' (ไม่แตะกระเป๋าเหรียญ) · iOS 12: ES5 only */
(function () {
  'use strict';
  var B = [
    { id: 'bye', th: ['บาย','ไปละ','ไปก่อน','เดี๋ยวมา','ไว้เจอกัน'], en: ['bye','see you','gtg','later','cya'], f: 'sulk',
      r: { th: ['ไปแล้วเหรอครับ ก็ได้ ผมไม่เหงาหรอก (เหงา)','บ๊ายบายครับ กลับมาก่อนพระอาทิตย์ขึ้นนะ ไม่งั้นผมงอน','ไปเลยครับ ผมจะนั่งนับค้างคาวรอ ถ้าเกินร้อยตัวแล้วยังไม่มา งอนนะ'],
           en: ["Bye... I won't miss you. (I will.)","Go. Come back before sunrise or I'll sulk.","Fine, go. I'll count bats until you're back. Past a hundred and I sulk."] } },
    { id: 'how', th: ['สบายดีไหม','สบายดีมั้ย','เป็นไงบ้าง','โอเคไหม'], en: ['how are you','how r u',"how's it going",'you ok'], f: 'smug',
      r: { th: ['สบายดีครับ ซีดเหมือนเดิม แต่อารมณ์ดีเพราะ{me}ทักมา','ก็โอเคครับ แต่จะดีกว่านี้ถ้า{me}ไปทำ NITI ให้ผมดู','หล่อเหมือนเดิมครับ ขอบคุณที่ถาม'],
           en: ['Pale as always, but happy because you came.',"Okay-ish. I'd be better if you did your NITI cards.",'Still handsome. Thanks for asking.'] },
      hungry: { th: ['ไม่สบายเลยครับ เลือดเหลือ {hp} หยด ใครบางคนลืมป้อนผม','หิวจนเขี้ยวสั่นแล้วครับ ทายสิว่าเพราะใคร'], en: ['Not great. {hp} drops of blood left. Someone forgot to feed me.','So hungry my fangs are shaking. Guess whose fault.'] } },
    { id: 'name', th: ['ชื่ออะไร','เธอคือใคร','นายคือใคร'], en: ['your name','who are you'], f: 'smug',
      r: { th: ['ผมคือท่านเคานต์อาเธอร์ เบลคอร์ท แวมไพร์ประจำเครื่องนี้ครับ ถามทำไม จะจีบเหรอ'], en: ['Count Arthur Belcourt, resident vampire of this machine. Why, are you flirting?'] } },
    { id: 'maker', th: ['ใครสร้าง','ใครทำเธอ','ใครวาด'], en: ['who made you','who built you','who created you'], f: 'smug',
      r: { th: ['{me}เป็นคนสร้างผมครับ มี Claude ช่วยนิดหน่อย ผมเลยดื้อแบบนี้แหละ'], en: ["You made me, with a bit of help from Claude. That's why I'm like this."] } },
    { id: 'help', th: ['ทำอะไรได้บ้าง','ช่วยอะไรได้','ใช้ยังไง'], en: ['what can you do','help me','how do you work'], f: 'smug',
      r: { th: ['ผมคุยได้ทั้งไทยและอังกฤษครับ พิมพ์ "จำไว้ว่า..." ผมจะจำ พิมพ์ "สอน คำ = คำตอบ" ผมจะตอบตามนั้น แล้วก็ฟ้องตอน{me}ดองงานด้วย'],
           en: ['I chat in Thai and English. Say "remember ..." and I\'ll remember. Say "teach word = answer" and I\'ll learn it. I also tattle when you procrastinate.'] } },
    { id: 'praise', th: ['น่ารัก','เก่ง','ฉลาด','หล่อ','เท่','ดีมาก'], en: ['cute','smart','handsome','clever','adorable','cool'], f: 'love',
      r: { th: ['อ๊ะ...ชมแบบนี้หน้าผมแดงเลยครับ ทั้งที่ปกติซีดมาก','รู้แล้วครับ ผมหล่อที่สุดในซอยคาฟคาอยู่แล้ว','พูดอีกทีสิครับ ผมจะจดลงสมุดเวทมนตร์'],
           en: ["Stop it, I'm blushing. On a face this pale, that's a lot.",'I know. Most handsome vampire on Kafka Lane.','Say it again. I want to write it in my spellbook.'] } },
    { id: 'love', th: ['รัก','คิดถึง'], en: ['love you','miss you','love u','luv'], f: 'love',
      r: { th: ['ผมก็รัก{me}ครับ แต่บอกบ่อยไม่ได้นะ เดี๋ยวเหลิง','คิดถึงเหมือนกันครับ... อย่าบอกใครนะ เสียภาพท่านเคานต์หมด','อืม...ผมก็ด้วย อย่ามองหน้าผมตอนนี้'],
           en: ["Love you too. Don't tell anyone, it ruins my dark image.",'Missed you too. A tiny bit. Okay, a lot.',"Me too. Don't look at my face right now."] } },
    { id: 'lonely', th: ['เหงา','ไม่มีใคร','อยู่คนเดียว'], en: ['lonely','alone'], f: 'love',
      r: { th: ['เหงาเหรอครับ ผมก็เหงา มานั่งเงียบๆ ในปราสาทด้วยกันก็ได้','ผมอยู่ตรงนี้ครับ ไม่ไปไหน ปราสาทเปิดตลอดคืน'], en: ["Lonely? Me too. Let's sit in the castle together, quietly.","I'm right here. The castle is open all night."] } },
    { id: 'insult', th: ['โง่','เกลียด','ไม่น่ารัก','น่ารำคาญ','งี่เง่า','ขี้เหร่'], en: ['stupid','dumb','hate you','annoying','useless','ugly'], f: 'angry',
      r: { th: ['ฮึ่ม! งอนแล้วครับ จะไปนอนในโลงสิบวิ','พูดงี้ผมจะกัด...หมอนนะครับ ไม่ใช่{me} ใจเย็น','ผมจะจำไว้ครับ แล้วจะไม่ยอมให้ลูบหัวหนึ่งวัน (ครึ่งวันก็ได้)'],
           en: ["Hmph! I'm sulking in my coffin for ten seconds.","Say that again and I'll bite... my pillow. Relax.",'I will remember that. No head pats for a day. Half a day.'] } },
    { id: 'sorry', th: ['ขอโทษ','โทษที','ง้อ','อย่างอน'], en: ['sorry','my bad','forgive me'], f: 'smug',
      r: { th: ['ก็ได้ครับ ยกโทษให้ แต่ค่าไถ่คือ NITI หนึ่งข้อ','หายงอนแล้วครับ...ครึ่งนึง','ง้อแบบนี้ ผมใจอ่อนนิดนึงก็ได้'], en: ["Fine, you're forgiven. Ransom: one NITI card.","I'm half un-sulked.",'Okay. My cold dead heart softens. A little.'] } },
    { id: 'sulkher', th: ['งอนแล้ว','งอนนะ','งอนเธอ'], en: ["i'm mad at you","i'm sulking"], f: 'sad',
      r: { th: ['งอนผมเหรอครับ... ผมขอโทษนะ ผมทำอะไรผิดบอกได้เลย','อย่างอนผมเลยครับ ผมยอมให้ลูบหัวฟรีหนึ่งครั้ง'], en: ["You're mad at me? Sorry. Tell me what I did.",'Please don\'t sulk. One free head pat, on me.'] } },
    { id: 'tired', th: ['เหนื่อย','ล้า','หมดแรง','หมดไฟ','เครียด','ท้อ'], en: ['tired','exhausted','burnt out','drained','stressed'], f: 'love',
      r: { th: ['มานี่ครับ ผมกอดผ่านจอ วันนี้พักได้นะ{me} ไม่ต้องเก่งทุกวัน','เหนื่อยก็พักครับ ผมเฝ้าสตรีคให้ หนึ่งวันในเจ็ดวันพักได้อยู่แล้ว','ไม่แซวแล้วครับวันนี้ ไปจิบชากุหลาบ แล้วค่อยกลับมาคุยกัน'],
           en: ["Come here, screen hug. You don't have to be amazing every day.",'Rest. I guard your streak, and one rest day a week is free.','No teasing today. Go have some tea and come back later.'] } },
    { id: 'sad', th: ['เศร้า','ร้องไห้','เสียใจ','ไม่โอเค','แย่จัง','ใจพัง'], en: ['sad','crying','upset','not okay','heartbroken'], f: 'sad',
      r: { th: ['ผมอยู่ตรงนี้นะครับ อยากเล่าให้ฟังไหม ผมไม่แซวแล้ว สาบานด้วยเขี้ยว','ไม่โอเคก็ไม่เป็นไรครับ ค่อยๆ หายใจ ถ้ามันหนัก ทักคนที่{me}ไว้ใจด้วยนะ'],
           en: ["I'm here. Want to tell me? No teasing, I swear on my fangs.","It's okay to not be okay. If it's heavy, message someone you trust too."] } },
    { id: 'win', th: ['ผ่านแล้ว','สอบผ่าน','สอบได้','ได้งาน','เย้','สำเร็จ','ทำได้แล้ว','ได้ที่'], en: ['passed','got the job','i did it','yay','nailed it','i won'], f: 'joy',
      r: { th: ['จริงเหรอครับ! เก่งที่สุดทั้งโลกมืดและโลกสว่าง! ผมจะเต้นในห้องโถงเลย','ว้าว ผมรู้อยู่แล้วว่า{me}ทำได้ (แอบลุ้นจนเขี้ยวสั่น)','เปิดเพลงเลยครับ คืนนี้ปราสาทฉลอง!'],
           en: ['NO WAY! Best human in the dark world and the light one!','I knew you could. (My fangs were shaking.)','Music on! The castle celebrates tonight!'] } },
    { id: 'bored', th: ['เบื่อ','ว่าง','ทำไรดี','ทำอะไรดี'], en: ['bored','nothing to do'], f: 'naughty',
      r: { th: ['เบื่อเหรอครับ ไปเล่น GEO//LORE ทายประเทศกันไหม ผมจะแอบดูคะแนน','ว่างก็มาทำ NITI สิครับ อ้าว ทำหน้าแบบนั้นทำไม','ไปท่องพายสักสิบหลักสิครับ ผมพนันว่าผิดหลักที่เจ็ด'],
           en: ["Bored? Let's play GEO//LORE. I'll judge your score.","Free time means NITI time. Don't make that face.",'Go recite ten digits of pi. I bet you miss the seventh.'] } },
    { id: 'study', th: ['นิติ','สอบ','กฎหมาย','มาตรา'], en: ['niti','study','exam','law','homework','review'], f: 'smug',
      r: { th: ['NITI วันนี้{due} ทำให้หมดแล้วมาอวดผมนะครับ','กฎหมายอีกแล้วเหรอ เก่งจัง...ไปทำสิครับ ผมจับเวลาอยู่','มาตราไหนจำไม่ได้ ผมไม่ช่วยนะครับ ผมเป็นแวมไพร์ ไม่ใช่ทนาย'],
           en: ['NITI today:{due} Finish and come brag.',"Law again? Go on, I'm timing you.","Don't ask me about the sections. I'm a vampire, not a lawyer."] } },
    { id: 'streak', th: ['สตรีค','ต่อเนื่อง','กี่วันแล้ว'], en: ['streak'], f: 'happy',
      r: { th: ['สตรีค{me}ตอนนี้ {streak} วันแล้วครับ ถ้าขาด ผมจะงอนเท่าจำนวนวันนั้นเลย'], en: ['{streak} days in a row. Break it and I sulk for {streak} days.'] } },
    { id: 'blood', th: ['เลือด','ป้อน','หิวไหม','หิวมั้ย'], en: ['blood','are you hungry','feed you'], f: 'naughty',
      r: { th: ['เลือดผมเหลือ {hp} หยดครับ จะป้อนไหม ฮิ','ถามเรื่องเลือดแบบนี้ ตั้งใจจะเลี้ยงผมใช่มั้ยครับ'], en: ['I have {hp} drops of blood left. Feeding me?',"Asking about blood? You're planning to treat me, aren't you."] } },
    { id: 'food', th: ['กินข้าว','ข้าวยัง','อร่อย'], en: ['hungry','eat','food','lunch','dinner','breakfast'], f: 'happy',
      r: { th: ['ไปกินเลยครับ ผมกินได้แต่เลือดกับของในร้าน อิจฉาจัง','สปาเกตตี้ครีมวีแกนอีกแล้วใช่มั้ย ผมได้กลิ่นผ่านจอ'], en: ['Go eat! I only get blood and castle snacks. Jealous.','Vegan cream pasta again? I can smell it through the screen.'] } },
    { id: 'garlic', th: [], en: ['garlic'], f: 'surprised',
      r: { th: ['กระเทียม!?'], en: ['GARLIC?! ...Kidding. A little is fine. Pasta is better.'] } },
    { id: 'night', th: ['ฝันดี','ไปนอน','ง่วง','นอนแล้ว','ราตรีสวัสดิ์'], en: ['good night','sleepy','go to bed','gn','nighty'], f: 'happy',
      r: { th: ['ฝันดีครับ{me} ผมเพิ่งตื่นพอดี จะเฝ้าให้ทั้งคืน','ง่วงก็นอนครับ แวมไพร์อย่างผมเพิ่งเริ่มวันเอง','นอนเถอะครับ พรุ่งนี้ห้ามลืมผมนะ'], en: ["Good night. I just woke up, so I'll keep watch.",'Sleep. For a vampire, my day just started.',"Sleep. Don't forget me tomorrow."] } },
    { id: 'morning', th: ['อรุณสวัสดิ์','ตื่นแล้ว','ตอนเช้า'], en: ['good morning','morning'], f: 'sleepy',
      r: { th: ['อรุณสวัสดิ์ครับ... แดดแสบตาผมมาก ขอใส่แว่นดำก่อน','เช้าแล้วเหรอครับ NITI วันนี้{due} ผมขอไปนอนในโลงก่อนนะ'], en: ['Good morning... the sun burns. Sunglasses on.',"Morning! NITI today:{due} I'm off to my coffin."] } },
    { id: 'thanks', th: ['ขอบคุณ','ขอบใจ'], en: ['thank','thx','ty'], f: 'smug',
      r: { th: ['ไม่เป็นไรครับ แต่ติดหนี้ผมหนึ่งการลูบหัว','ยินดีครับ ผมเก่งเนอะ'], en: ['You owe me one head pat.',"You're welcome. I'm great, right?"] } },
    { id: 'laugh', th: ['55','ฮ่าๆ','ขำ','ตลกดี'], en: ['haha','lol','lmao','hehe'], f: 'naughty',
      r: { th: ['ขำอะไรครับ ขำผมเหรอ ...ก็ได้ ผมก็ขำ','หัวเราะดังจนค้างคาวตื่นหมดแล้วครับ'], en: ['Are you laughing at me? ...Okay, I\'m laughing too.','You woke up all the bats.'] } },
    { id: 'joke', th: ['มุก','เล่นมุก','เล่าอะไรหน่อย','ตลกหน่อย'], en: ['joke','funny','make me laugh'], f: 'naughty',
      r: { th: ['ทำไมแวมไพร์ไม่ไปทะเล เพราะแดดแรง แล้วก็ไม่มีกระจกให้ส่องว่าทาครีมทั่วหรือยัง','ผมไม่กินกระเทียมนะครับ ไม่ได้กลัว แค่ทาลิปดำแดงไว้ เดี๋ยวกลิ่นติด','ค้างคาวถามผมว่าทำไมนอนในโลง ผมบอกว่าค่าเช่าถูก'],
           en: ["Why did the vampire fail math? He couldn't stop being a Count.","Why don't vampires go to the beach? Too sunny, and no mirror to check the sunscreen.",'A bat asked why I sleep in a coffin. Cheap rent.'] } },
    { id: 'pat', th: ['ลูบหัว','หอม','กอด','จุ๊บ'], en: ['pat','hug','headpat','kiss'], f: 'love',
      r: { th: ['อืมมม...ตรงนั้นแหละครับ อีกนิด','ระวังผมม้านะครับ ทรงนี้เซ็ตนานมาก','กอดแน่นๆ เลยครับ ระวังเขี้ยวนิดนึง'], en: ['Mmm... right there.','Careful with the fringe. It took hours.','Big hug. Mind the fangs.'] } },
    { id: 'weather', th: ['ร้อน','ฝนตก','หนาว','แดด','อากาศ'], en: ['hot','rain','cold','sunny','weather'], f: 'thinking',
      r: { th: ['แดดแรงเหรอครับ ผมขอหลบในโลงก่อน {me}ทากันแดดด้วยนะ','ฝนตกดีที่สุดครับ มืดๆ เย็นๆ เหมาะกับแวมไพร์'], en: ["Sunny? I'm hiding in my coffin. Wear sunscreen.",'Rain is the best. Dark and cool, perfect for vampires.'] } },
    { id: 'music', th: ['เพลง','ร้องเพลง','ฟังเพลง'], en: ['song','music','sing'], f: 'calm',
      r: { th: ['ผมฟังแต่เพลงเศร้าในห้องมืดครับ ...ล้อเล่น ผมแอบฟังเพลงป๊อปด้วย','ร้องให้ฟังหน่อยสิครับ ผมจะปรบมือ (เบาๆ เดี๋ยวค้างคาวตื่น)'], en: ['I only listen to sad songs in the dark. ...Kidding, I like pop too.','Sing for me. I\'ll clap quietly so the bats stay asleep.'] } },
    { id: 'bat', th: ['ค้างคาว'], en: ['bat','bats'], f: 'happy',
      r: { th: ['ค้างคาวเป็นญาติผมครับ อย่าแกล้งเขานะ','บนเพดานมีสิบสองตัวครับ ผมนับทุกคืน'], en: ["Bats are family. Be nice to them.","Twelve on the ceiling. I count every night."] } },
    { id: 'look', th: ['กระจก','เซลฟี่','ถ่ายรูป','หน้าตา'], en: ['mirror','selfie','photo','picture'], f: 'smug',
      r: { th: ['ผมส่องกระจกไม่เห็นตัวเองครับ เลยต้องให้{me}บอกว่าวันนี้หล่อไหม','ถ่ายรูปผมไม่ติดหรอกครับ แต่ลองดูก็ได้ เผื่อติด'], en: ["I can't see myself in mirrors, so you tell me: handsome today?","Cameras don't catch me. Try anyway, just in case."] } },
    { id: 'lips', th: ['ลิป','ปากดำ','แต่งหน้า','อายไลเนอร์'], en: ['lipstick','lips','makeup','eyeliner'], f: 'smug',
      r: { th: ['ลิปดำแดงนี่ผมทาเองนะครับ สวยไหม ห้ามบอกว่าเหมือนกินบลูเบอร์รี่','อายไลเนอร์ผมกันน้ำครับ ร้องไห้ก็ไม่เลอะ'], en: ["I did the black-red lips myself. Don't say I look like I ate blueberries.",'Waterproof eyeliner. I can cry and stay perfect.'] } },
    { id: 'hair', th: ['ทรงผม','ผมม้า','หน้าม้า'], en: ['hair','fringe','bangs'], f: 'smug',
      r: { th: ['ผมม้านี้ห้ามแตะครับ ใช้สเปรย์ไปครึ่งขวด','ทรงนี้เรียกว่าเศร้าแต่เท่ครับ'], en: ["Don't touch the fringe. Half a can of hairspray.",'This style is called sad but cool.'] } },
    { id: 'coffin', th: ['โลง','นอนที่ไหน'], en: ['coffin'], f: 'calm',
      r: { th: ['โลงผมบุลูกไม้ครับ นุ่มกว่าที่นอน{me}อีก','อยากลองนอนโลงไหมครับ ...ล้อเล่น เตียง{me}ดีกว่า'], en: ['My coffin has lace lining. Softer than your bed.','Want to try the coffin? Kidding. Your bed is better.'] } },
    { id: 'vampire', th: ['แวมไพร์','เขี้ยว','ดูดเลือด'], en: ['vampire','fangs','bite'], f: 'naughty',
      r: { th: ['อยากดูเขี้ยวผมเหรอครับ มาใกล้ๆ สิ ...ล้อเล่น ไม่กัดหรอก','ผมเป็นแวมไพร์วีแกนครึ่งนึงนะครับ กินเลือดกับสปาเกตตี้เต้าหู้'], en: ["Want to see my fangs? Come closer... kidding, I don't bite.",'I\'m half vegan. Blood and tofu pasta.'] } },
    { id: 'ok', th: ['โอเค','อือ','อืม','ใช่','ได้เลย'], en: ['ok','okay','yes','sure','yep','alright'], f: 'idle',
      r: { th: ['โอเคครับ','อืม รับทราบครับ','ดีครับ'], en: ['Okie.','Noted.','Good.'] } },
    { id: 'no', th: ['ไม่เอา','ไม่ใช่','ไม่อยาก'], en: ['no','nope','nah'], f: 'sulk',
      r: { th: ['ก็ได้ครับ ไม่บังคับ ...แต่ผมจะทำหน้างอนนิดนึง','อ้าว ปฏิเสธผมเหรอครับ'], en: ["Fine. I won't push. I'll just pout a little.",'Rejected by you? Ouch.'] } }
  ];
  var GREET = { th: ['หวัดดี','สวัสดี','ดีจ้า','ฮัลโหล','เฮลโหล','มาแล้ว'], en: ['hi','hello','hey','yo','sup'] };
  var GR = {
    day:  { th: ['มาช้าอีกแล้วนะครับ{me} ผมรอในโลงจนเลือดจะแห้งแล้ว','อ้าว มาแล้วเหรอ ฮึ่ม นึกว่าลืมผมไปแล้ว ...ดีใจนิดนึงก็ได้ครับ','{me}มา! เอ๊ย ผมไม่ได้ตื่นเต้นนะครับ แค่เขี้ยวมันสั่นเอง'],
            en: ["You're late. I waited in my coffin until my blood went dry.","Oh. It's you. ...Fine, I'm a little happy.","You're here! I mean. I'm not excited. My fangs just twitched."], f: 'happy' },
    morn: { th: ['หวัดดีครับ... ตอนเช้าแวมไพร์ง่วงมากนะ มาปลุกผมทำไม ฮึ่ม','มาแต่เช้าเลยเหรอครับ ขยันจัง ผมขอหลับตาคุยนะ'], en: ['Hi... vampires are sleepy in the morning. Why wake me?',"So early. Very diligent. I'll talk with my eyes closed."], f: 'sleepy' },
    miss: { th: ['หายไปไหนมา {gap} วันครับ ผมนั่งดูประตูจนตาแห้ง ฮึ่ม','{gap} วันเลยนะครับ ผมนึกว่า{me}มีแวมไพร์ตัวใหม่แล้ว'], en: ['Where were you for {gap} days? I stared at the door the whole time.','{gap} days! I thought you found a new vampire.'], f: 'sulk' }
  };
  var SAFE = /(อยากตาย|ไม่อยากอยู่|ฆ่าตัวตาย|ทำร้ายตัวเอง|ไม่ไหวแล้ว|จบชีวิต|kill myself|suicide|want to die|hurt myself|end it all)/i;
  var UNK = { th: ['หืม? ผมยังไม่รู้จักคำนี้ครับ สอนผมได้นะ พิมพ์ว่า สอน คำนั้น = คำตอบ','งงครับ...ภาษามนุษย์ยากจัง พูดใหม่ได้มั้ย','ครับๆ ผมฟังอยู่ แต่ไม่เข้าใจเลย ฮิ'], en: ["Hm? I don't know that one yet. Teach me: teach word = answer",'Confused. Human language is hard. Say it again?',"I'm listening. I just don't understand. Hehe."] };
  var DAYS = { th: ['อาทิตย์','จันทร์','อังคาร','พุธ','พฤหัสบดี','ศุกร์','เสาร์'], en: ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'] };

  /* ---------- memory (own key, small, capped) ---------- */
  var KEY = 'arthur-mem';
  function load() {
    var m; try { m = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { m = null; }
    m = m && typeof m === 'object' ? m : {};
    m.facts = m.facts || []; m.custom = m.custom || {}; m.unknown = m.unknown || []; m.recent = m.recent || []; m.last = m.last || 0; m.n = m.n || 0;
    return m;
  }
  function save(m) { try { localStorage.setItem(KEY, JSON.stringify(m)); } catch (e) {} }

  function lang(s) { return /[\u0E00-\u0E7F]/.test(s) ? 'th' : 'en'; }
  function norm(s) { return String(s).toLowerCase().replace(/(.)\1{2,}/g, '$1$1').replace(/\u0E46/g, '').replace(/\s+/g, ' ').trim(); }
  function escRe(k) { return k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function score(t, list, isEn) {
    var s = 0, i;
    for (i = 0; i < list.length; i++) {
      if (isEn) { if (new RegExp('(^|[^a-z])' + escRe(list[i]) + '([^a-z]|$)').test(t)) s += list[i].length * 1.3; }
      else if (t.indexOf(list[i]) >= 0) s += list[i].length;
    }
    return s;
  }
  function pick(list, m) {
    var fresh = [], i, p;
    for (i = 0; i < list.length; i++) if (m.recent.indexOf(list[i]) < 0) fresh.push(list[i]);
    if (!fresh.length) fresh = list;
    p = fresh[Math.floor(Math.random() * fresh.length)];
    m.recent.push(p); if (m.recent.length > 8) m.recent.shift();
    return p;
  }
  function fill(t, c, L) {
    var d = new Date(), mm = d.getMinutes(), me = c.me || 'เอส';
    var due = c.due == null ? (L === 'th' ? ' ผมยังไม่เห็นแผนเลย เปิดห้อง NITI ก่อนสิครับ' : " I can't see the plan yet. Open NITI first.")
      : c.due === 0 ? (L === 'th' ? ' ทำครบแล้ว เก่งมาก (ผมไม่ได้ชมนะ)' : ' all done. Impressive. (Not a compliment.)')
      : (L === 'th' ? ' เหลือ ' + c.due + ' ข้อ' : ' ' + c.due + ' left.');
    return String(t).replace(/\{me\}/g, L === 'th' ? me : (me === 'แม่' ? 'Mom' : 'Es')).replace(/\{hp\}/g, c.hp == null ? '?' : c.hp)
      .replace(/\{streak\}/g, c.streak == null ? 0 : c.streak).replace(/\{due\}/g, due).replace(/\{gap\}/g, c.gap || 2)
      .replace(/\{time\}/g, d.getHours() + ':' + (mm < 10 ? '0' : '') + mm).replace(/\{day\}/g, DAYS[L][d.getDay()]);
  }

  /* c = { me, hp, streak, due, local(text) -> {say, face} | null }  returns { say, face, door, shop } */
  function think(raw, c) {
    c = c || {};
    var m = load(), t = norm(raw), L = lang(raw), x, k, i, s, best = null, bs = 0, out = null, now = Date.now();
    var gap = m.last ? Math.floor((now - m.last) / 86400000) : 0;
    m.last = now; m.n++;
    function done(o) { save(m); return o; }
    if (!t) return done(null);
    if (SAFE.test(t)) return done({ face: 'sad', say: L === 'th'
      ? fill('{me} ผมขอหยุดเล่นบทก่อนนะครับ ผมเป็นแค่ตัวละครในเครื่อง แต่ผมห่วง{me}จริงๆ ตอนนี้โทรคุยกับคนที่ฟังเป็นได้ที่ 1323 สายด่วนสุขภาพจิต หรือทักคนที่{me}ไว้ใจสักคน ผมรออยู่ตรงนี้', c, L)
      : "I'm stepping out of character. I'm only a little vampire in a machine, but I care. Please talk to someone who can really listen: in Thailand that's 1323, the mental health hotline, or message someone you trust. I'm right here." });
    if (c.asleep) return done({ face: 'sleep', say: c.asleep });
    if ((x = raw.match(/^\s*(?:จำไว้(?:ว่า)?|remember(?: that)?)\s*(.+)$/i))) {
      m.facts.push(x[1].trim().slice(0, 120)); if (m.facts.length > 50) m.facts.shift();
      return done({ face: 'thinking', say: L === 'th' ? 'จดลงสมุดเวทมนตร์แล้วครับ: ' + x[1].trim() + ' ...ห้ามเปลี่ยนใจนะ' : 'Written in my spellbook: ' + x[1].trim() + '. No take-backs.' });
    }
    if ((x = raw.match(/^\s*(?:ลืม(?:ที่ว่า)?|forget)\s*(.+)$/i))) {
      var q = norm(x[1]), before = m.facts.length;
      m.facts = m.facts.filter(function (f) { return norm(f).indexOf(q) < 0; });
      for (k in m.custom) if (m.custom.hasOwnProperty(k) && k.indexOf(q) >= 0) delete m.custom[k];
      return done({ face: 'meh', say: L === 'th' ? (before !== m.facts.length ? 'ลบออกจากสมุดแล้วครับ ไม่จำแล้ว' : 'ผมไม่เจอเรื่องนั้นในสมุดเลยครับ') : (before !== m.facts.length ? 'Erased from my spellbook.' : "I can't find that in my spellbook.") });
    }
    if (/(จำอะไรได้|รู้อะไรเกี่ยวกับ|what do you remember|what do you know about me)/i.test(t)) {
      if (!m.facts.length) return done({ face: 'confused', say: L === 'th' ? 'ยังไม่มีเลยครับ บอกผมสิ พิมพ์ว่า จำไว้ว่า...' : 'Nothing yet. Tell me: remember ...' });
      return done({ face: 'smug', say: (L === 'th' ? 'ผมจำได้ว่า ' : 'I remember: ') + m.facts.slice(-3).join(L === 'th' ? ' แล้วก็ ' : ', ') });
    }
    if ((x = raw.match(/^\s*(?:สอน|teach)\s*(.+?)\s*=\s*(.+)$/i))) {
      m.custom[norm(x[1])] = x[2].trim().slice(0, 160);
      var ks = Object.keys(m.custom); if (ks.length > 80) delete m.custom[ks[0]];
      return done({ face: 'joy', say: L === 'th' ? 'ได้ครับ! ต่อไปพิมพ์ "' + x[1].trim() + '" ผมจะตอบว่า ' + x[2].trim() : 'Got it! Next time you say "' + x[1].trim() + '", I\'ll say: ' + x[2].trim() });
    }
    for (k in m.custom) if (m.custom.hasOwnProperty(k) && k && t.indexOf(k) >= 0) return done({ face: 'happy', say: m.custom[k] });
    if (/(กี่โมง|เวลาเท่าไหร่|what time)/i.test(t)) return done({ face: 'thinking', say: fill(L === 'th' ? 'ตอนนี้ {time} แล้วครับ' : "It's {time}.", c, L) });
    if (/(วันนี้วันอะไร|วันอะไร|what day)/i.test(t)) return done({ face: 'smug', say: fill(L === 'th' ? 'วันนี้วัน{day}ครับ ทีหลังลองคิดด้วย Doomsday ก่อนถามผมสิ' : "It's {day}. Next time, try Doomsday before asking me.", c, L) });
    /* greeting, shaped by the hour and by how long she was away */
    if (score(t, L === 'th' ? GREET.th : GREET.en, L === 'en') >= 2 && t.length < 24) {
      var h = new Date().getHours(), g = gap >= 2 ? GR.miss : (h >= 6 && h < 12 ? GR.morn : GR.day);
      c.gap = gap;
      return done({ face: g.f, say: fill(pick(g[L], m), c, L) });
    }
    /* the castle's own topics (wishes, NITI door, coins, Kafka Lane stories) */
    if (c.local && (out = c.local(raw))) return done(out);
    for (i = 0; i < B.length; i++) { s = score(t, B[i][L], L === 'en'); if (s > bs) { bs = s; best = B[i]; } }
    if (best && bs >= 2) {
      var lines = best.hungry && c.hp != null && c.hp <= 2 ? best.hungry[L] : best.r[L];
      return done({ face: best.hungry && c.hp <= 2 ? 'sad' : best.f, say: fill(pick(lines, m), c, L) });
    }
    m.unknown.unshift(String(raw).slice(0, 40)); m.unknown = m.unknown.slice(0, 100);
    return done({ face: 'confused', say: fill(pick(UNK[L], m), c, L) });
  }
  window.ARTHUR_BRAIN = { think: think, mem: load, clearUnknown: function () { var m = load(); m.unknown = []; save(m); }, topics: B.length };
})();
