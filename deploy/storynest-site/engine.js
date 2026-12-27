/*
 * StoryNest story engine.
 * One file, used three ways: by the web page (window.StoryNest), by the PDF
 * renderer (Node, require), and as the reference for the Claude prompt
 * (scene ids and the page plan are the contract a generated story must follow).
 *
 * Everything here is original: the story "Name and the Lost Moon", the
 * characters (Chinni the palm squirrel, Chanda Mama the moon) and every
 * illustration, which is drawn from plain SVG shapes.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.StoryNest = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* ---------- options a parent can pick ---------- */

  const LANGS = {
    en: { label: 'English', native: 'English', font: 'latin' },
    te: { label: 'Telugu', native: 'తెలుగు', font: 'telugu' },
    hi: { label: 'Hindi', native: 'हिंदी', font: 'devanagari' }
  };

  const INTERESTS = {
    space:    { label: 'Stars and space', te: 'నక్షత్రాలు', hi: 'तारे' },
    animals:  { label: 'Animals',         te: 'జంతువులు',  hi: 'जानवर' },
    cricket:  { label: 'Cricket',         te: 'క్రికెట్',   hi: 'क्रिकेट' },
    music:    { label: 'Singing and music', te: 'పాటలు',   hi: 'गाना' },
    drawing:  { label: 'Drawing',         te: 'బొమ్మలు',   hi: 'चित्र बनाना' },
    building: { label: 'Building things', te: 'తయారు చేయటం', hi: 'चीज़ें बनाना' }
  };

  const SKIN = {
    light: '#F2C9A0', medium: '#D9A273', tan: '#B67B4A', deep: '#7E5230'
  };
  const HAIR = { short: 'Short', long: 'Long plait', curly: 'Curly' };
  const OUTFIT = {
    pink: '#E84A7F', marigold: '#F2A21D', leaf: '#2F9468', sky: '#3AA0D8', plum: '#8A4FB5'
  };

  const PRODUCTS = [
    { id: 'pdf', name: 'Storybook PDF', price: 299, ready: true,
      what: 'All ten illustrated story pages, cover and dedication, as a PDF to read on a phone or print at home.' },
    { id: 'premium', name: 'Illustrated keepsake', price: 699, ready: false,
      what: 'Six extra pages, a print-ready file for a hardcover, and a hand-checked translation.' },
    { id: 'narrated', name: 'Narrated storybook', price: 999, ready: false,
      what: 'The keepsake plus an audio reading of every page in your chosen language.' },
    { id: 'birthday', name: 'Animated birthday story', price: 1999, ready: false,
      what: 'A two-minute animated film of the story, ending with a birthday wish for your child.' }
  ];

  /* ---------- the story: text in three languages ----------
   * {n} is the child's name in the book's script.
   * [a|b] picks a for "he", b for "she" (Telugu and Hindi verbs change with it).
   * {loves} is the child's interests joined in that language.
   */
  const LOVES = {
    en: { space: 'looking at the stars', animals: 'every animal, big and small', cricket: 'playing cricket',
          music: 'singing', drawing: 'drawing bright pictures', building: 'building clever things', join: ' and ' },
    te: { space: 'నక్షత్రాలను చూడటం', animals: 'చిన్నా పెద్దా జంతువులు', cricket: 'క్రికెట్ ఆడటం',
          music: 'పాటలు పాడటం', drawing: 'రంగుల బొమ్మలు గీయటం', building: 'కొత్త వస్తువులు తయారు చేయటం', join: ', ' },
    hi: { space: 'तारे देखना', animals: 'छोटे-बड़े सारे जानवर', cricket: 'क्रिकेट खेलना',
          music: 'गाना गाना', drawing: 'रंग-बिरंगे चित्र बनाना', building: 'नई-नई चीज़ें बनाना', join: ' और ' }
  };

  const TEXT = {
    en: {
      title: '{n} and the Lost Moon',
      dedication: 'For {n}, with love from {from}.',
      end: 'The end',
      home: 'In a little house beside a big neem tree lived {n}. {n} loved {loves}. Every night, [he|she] waved goodnight to Chanda Mama, the kind old moon.',
      emptysky: 'But one night, the sky was dark and empty. No moon at all! The little stars blinked and whispered, “Where has Chanda Mama gone?”',
      squirrel: 'Tap, tap, tap! A tiny striped squirrel stood at the window. “I’m Chinni,” she squeaked. “Chanda Mama fell asleep behind the far hills and lost the way home. Will you help me find him, {n}?”',
      setout: '{n} pulled on a warm jumper, picked up a little lantern, and off they went into the night, Chinni riding on [his|her] shoulder.',
      'trial:space': 'At the crossroads, every path looked the same. But {n} knew the stars! “That bright one points north,” [he|she] said, and the stars lit the way like a string of lamps.',
      'trial:animals': 'At the wide river there was no bridge. {n} spoke gently to a big grey elephant resting by the water. “Hop on,” said the elephant, and carried them safely across.',
      'trial:cricket': 'A family of owls had lost their shiny ball high in a tall tree. {n} picked up a fallen seed pod, took aim like a champion bowler, and with one perfect throw, down came the ball! The owls hooted with joy and flew ahead to show the way.',
      'trial:music': 'The forest was so dark that Chinni began to shiver. So {n} sang a happy song, loud and clear. One by one the fireflies woke up, danced to the tune, and lit the forest gold.',
      'trial:drawing': 'A deep valley cut across the path. {n} took out a stick of chalk and drew a bridge on the night air, with rails and stripes and little stars. The bridge became real! Step by step, they walked across.',
      'trial:building': 'A tall rock wall stood in the way. {n} gathered sticks, string and leaves and built a clever little lift. Chinni pulled, {n} pushed, and up, up, up they rose to the top!',
      hilltop: 'On top of the last hill they found Chanda Mama curled up in the grass, pale and tired. “I wandered so far,” he sighed. “Now I’m too sleepy to climb back into the sky.”',
      together: '{n} held the moon’s silver hand. “You don’t have to climb all at once,” [he|she] said. “Just one small step, then another. We’ll help.” And together, {n}, Chinni and the moon began to rise.',
      rise: 'Higher and higher they went, until Chanda Mama was back in his place, shining brighter than ever. With a twinkle, he wrote a name across the sky in silver stars.',
      goodnight: 'Back home and tucked into bed, {n} smiled at the window. Chanda Mama smiled back. “Thank you, my brave friend,” he whispered. “Goodnight, {n}.”'
    },
    te: {
      title: '{n} మరియు దారి తప్పిన చందమామ',
      dedication: 'ప్రేమతో {n} కోసం, {from}.',
      end: 'సమాప్తం',
      home: 'ఒక పెద్ద వేప చెట్టు పక్కన ఉన్న చిన్న ఇంట్లో {n} [ఉండేవాడు|ఉండేది]. {n}కి {loves} అంటే చాలా ఇష్టం. ప్రతి రాత్రి మంచి చందమామకు చేయి ఊపి శుభరాత్రి [చెప్పేవాడు|చెప్పేది].',
      emptysky: 'కానీ ఒక రాత్రి ఆకాశం చీకటిగా, ఖాళీగా ఉంది. చందమామ ఎక్కడా లేడు! చిన్ని చిన్ని నక్షత్రాలు మిణుకుమిణుకుమంటూ “చందమామ ఎక్కడికి వెళ్ళాడు?” అని గుసగుసలాడాయి.',
      squirrel: 'టక్, టక్, టక్! కిటికీ దగ్గర చారల చిట్టి ఉడుత నిలబడి ఉంది. “నా పేరు చిన్ని,” అంది ఉడుత. “చందమామ దూరపు కొండల వెనక నిద్రపోయి, ఇంటికి దారి తప్పిపోయాడు. {n}, అతన్ని వెతకడానికి నాకు సాయం చేస్తావా?”',
      setout: '{n} వెచ్చని స్వెటర్ వేసుకుని, ఒక చిన్న లాంతరు పట్టుకుని, భుజం మీద చిన్నితో కలిసి రాత్రిలోకి [బయలుదేరాడు|బయలుదేరింది].',
      'trial:space': 'కూడలిలో దారులన్నీ ఒకేలా కనిపించాయి. కానీ {n}కి నక్షత్రాలు బాగా తెలుసు! “ఆ మెరిసే నక్షత్రం ఉత్తరం వైపు చూపిస్తుంది,” అని [చెప్పాడు|చెప్పింది]. నక్షత్రాలు దీపాల వరుసలా దారి చూపించాయి.',
      'trial:animals': 'వెడల్పాటి నది దగ్గర వంతెన లేదు. నీళ్ళ పక్కన విశ్రాంతి తీసుకుంటున్న పెద్ద బూడిద రంగు ఏనుగుతో {n} మెల్లగా [మాట్లాడాడు|మాట్లాడింది]. “నా వీపు మీద ఎక్కండి,” అంది ఏనుగు, వాళ్ళను జాగ్రత్తగా అవతలి ఒడ్డుకు చేర్చింది.',
      'trial:cricket': 'గుడ్లగూబల కుటుంబం తమ మెరిసే బంతిని ఎత్తైన చెట్టు కొమ్మల్లో పోగొట్టుకుంది. {n} కింద పడిన ఒక కాయను తీసుకుని, ఛాంపియన్ బౌలర్‌లా గురి చూసి [విసిరాడు|విసిరింది]. ఒక్క విసురుకే బంతి కిందకు పడింది! గుడ్లగూబలు సంతోషంగా అరుస్తూ దారి చూపించడానికి ముందుకు ఎగిరాయి.',
      'trial:music': 'అడవి చాలా చీకటిగా ఉండటంతో చిన్ని వణకడం మొదలుపెట్టింది. అప్పుడు {n} గట్టిగా ఒక సంతోషకరమైన పాట [పాడాడు|పాడింది]. మిణుగురు పురుగులు ఒక్కొక్కటిగా నిద్ర లేచి, పాటకు నాట్యం చేస్తూ అడవిని బంగారు వెలుగుతో నింపాయి.',
      'trial:drawing': 'దారికి అడ్డంగా లోతైన లోయ ఉంది. {n} ఒక సుద్దముక్క తీసి, రాత్రి గాలిలో కంచెలు, చారలు, చిన్ని నక్షత్రాలతో ఒక వంతెన [గీశాడు|గీసింది]. ఆ వంతెన నిజంగా వచ్చేసింది! అడుగు అడుగు వేస్తూ వాళ్ళు లోయను దాటారు.',
      'trial:building': 'ఎత్తైన రాతి గోడ దారికి అడ్డంగా నిలిచింది. {n} పుల్లలు, తాడు, ఆకులు సేకరించి ఒక తెలివైన చిన్న లిఫ్ట్ [తయారు చేశాడు|తయారు చేసింది]. చిన్ని లాగింది, {n} [తోశాడు|తోసింది], పైకి, పైకి, పైకి వాళ్ళు గోడ పైకి చేరుకున్నారు!',
      hilltop: 'చివరి కొండ మీద, గడ్డిలో ముడుచుకుని పడుకున్న చందమామ కనిపించాడు, వెలవెలబోతూ, అలసిపోయి. “నేను చాలా దూరం తిరిగాను,” అని నిట్టూర్చాడు. “ఆకాశంలోకి మళ్ళీ ఎక్కలేనంత నిద్ర వస్తోంది.”',
      together: '{n} చందమామ వెండి చేతిని [పట్టుకున్నాడు|పట్టుకుంది]. “ఒకేసారి ఎక్కాల్సిన అవసరం లేదు. ఒక చిన్న అడుగు, తర్వాత ఇంకొకటి. మేము సాయం చేస్తాం,” అని [అన్నాడు|అంది]. అలా {n}, చిన్ని, చందమామ ముగ్గురూ కలిసి పైకి లేవసాగారు.',
      rise: 'ఇంకా ఇంకా పైకి వెళ్ళి, చందమామ మళ్ళీ తన చోటుకి చేరుకున్నాడు, ఎప్పటికన్నా ప్రకాశవంతంగా వెలిగిపోతూ. చిరునవ్వుతో వెండి నక్షత్రాలతో ఆకాశం మీద ఒక పేరు రాశాడు.',
      goodnight: 'ఇంటికి తిరిగి వచ్చి, దుప్పటి కప్పుకుని, {n} కిటికీ వైపు చూసి [నవ్వాడు|నవ్వింది]. చందమామ కూడా నవ్వాడు. “థ్యాంక్యూ, నా ధైర్యవంతమైన [స్నేహితుడా|స్నేహితురాలా],” అని మెల్లగా అన్నాడు. “శుభరాత్రి, {n}.”'
    },
    hi: {
      title: '{n} और खोया हुआ चाँद',
      dedication: '{n} के लिए, ढेर सारे प्यार के साथ, {from}।',
      end: 'समाप्त',
      home: 'एक बड़े नीम के पेड़ के पास एक छोटे-से घर में {n} [रहता था|रहती थी]। {n} को {loves} बहुत अच्छा लगता था। हर रात {n} हाथ हिलाकर प्यारे चंदा मामा को शुभ रात्रि [कहता था|कहती थी]।',
      emptysky: 'लेकिन एक रात आसमान अँधेरा और सूना था। चाँद कहीं नहीं था! छोटे-छोटे तारे टिमटिमाकर फुसफुसाए, “चंदा मामा कहाँ चले गए?”',
      squirrel: 'ठक, ठक, ठक! खिड़की पर एक छोटी-सी धारीदार गिलहरी खड़ी थी। “मैं चिन्नी हूँ,” वह चीं-चीं करके बोली। “चंदा मामा दूर की पहाड़ियों के पीछे सो गए और घर का रास्ता भूल गए। {n}, क्या तुम उन्हें ढूँढने में मेरी मदद [करोगे|करोगी]?”',
      setout: '{n} ने गरम स्वेटर पहना, एक छोटी-सी लालटेन उठाई, और कंधे पर बैठी चिन्नी के साथ रात में निकल [पड़ा|पड़ी]।',
      'trial:space': 'चौराहे पर हर रास्ता एक जैसा दिखता था। लेकिन {n} तारों को अच्छी तरह [पहचानता था|पहचानती थी]! “वह चमकीला तारा उत्तर दिखाता है,” {n} ने कहा, और तारों ने दीयों की माला की तरह रास्ता रोशन कर दिया।',
      'trial:animals': 'चौड़ी नदी पर कोई पुल नहीं था। {n} ने पानी के पास आराम कर रहे एक बड़े भूरे हाथी से प्यार से बात की। “मेरी पीठ पर बैठ जाओ,” हाथी ने कहा, और उन्हें सुरक्षित नदी पार ले गया।',
      'trial:cricket': 'उल्लुओं के एक परिवार की चमकीली गेंद ऊँचे पेड़ की डालियों में अटक गई थी। {n} ने गिरा हुआ एक फल उठाया, चैंपियन गेंदबाज़ की तरह निशाना लगाया, और एक ही बार में गेंद नीचे आ गिरी! उल्लू खुशी से हू-हू करने लगे और रास्ता दिखाने आगे उड़ चले।',
      'trial:music': 'जंगल इतना अँधेरा था कि चिन्नी काँपने लगी। तब {n} ने ज़ोर से एक खुशी भरा गीत गाया। एक-एक करके जुगनू जाग उठे, धुन पर नाचे, और पूरा जंगल सुनहरी रोशनी से भर गया।',
      'trial:drawing': 'रास्ते में एक गहरी घाटी थी। {n} ने चॉक का एक टुकड़ा निकाला और रात की हवा में रेलिंग, धारियों और छोटे-छोटे तारों वाला एक पुल बना दिया। वह पुल सच में बन गया! कदम-कदम चलकर वे उस पार पहुँच गए।',
      'trial:building': 'रास्ते में एक ऊँची चट्टान की दीवार खड़ी थी। {n} ने लकड़ियाँ, रस्सी और पत्ते इकट्ठे किए और एक होशियार-सी छोटी लिफ़्ट बना दी। चिन्नी ने खींचा, {n} ने धकेला, और ऊपर, ऊपर, ऊपर, वे चोटी तक पहुँच गए!',
      hilltop: 'आख़िरी पहाड़ी की चोटी पर उन्हें चंदा मामा घास में सिमटे हुए मिले, फीके और थके हुए। “मैं बहुत दूर भटक गया,” उन्होंने आह भरी। “अब मुझे इतनी नींद आ रही है कि आसमान में वापस नहीं चढ़ पाऊँगा।”',
      together: '{n} ने चंदा मामा का चाँदी-सा हाथ थामा। “एक साथ पूरा चढ़ने की ज़रूरत नहीं,” {n} ने कहा। “बस एक छोटा कदम, फिर एक और। हम मदद करेंगे।” और फिर {n}, चिन्नी और चंदा मामा, तीनों साथ मिलकर ऊपर उठने लगे।',
      rise: 'ऊपर और ऊपर, जब तक चंदा मामा अपनी जगह वापस नहीं पहुँच गए, पहले से भी ज़्यादा चमकते हुए। मुस्कुराकर उन्होंने चाँदी के तारों से आसमान पर एक नाम लिखा।',
      goodnight: 'घर लौटकर, रज़ाई ओढ़कर, {n} खिड़की की ओर देखकर [मुस्कुराया|मुस्कुराई]। चंदा मामा भी मुस्कुराए। “शुक्रिया, मेरे बहादुर दोस्त,” उन्होंने धीरे से कहा। “शुभ रात्रि, {n}।”'
    }
  };

  const FALLBACK_TRIALS = ['music', 'animals', 'space', 'drawing'];

  /* The page plan is the contract for any story writer, human or Claude:
   * these scene ids, in this order, each with one illustration. */
  function scenePlan(order) {
    const picks = (order.interests || []).filter(k => INTERESTS[k]).slice(0, 2);
    while (picks.length < 2) picks.push(FALLBACK_TRIALS.find(k => !picks.includes(k)));
    return ['home', 'emptysky', 'squirrel', 'setout', 'trial:' + picks[0], 'trial:' + picks[1],
            'hilltop', 'together', 'rise', 'goodnight'];
  }

  /* ---------- validation: first name only, nothing else ---------- */

  const NAME_RE = /^[\p{L}\p{M}][\p{L}\p{M}'-]{0,19}$/u;

  function validate(order) {
    const errs = {};
    if (!order.name || !NAME_RE.test(order.name.trim()))
      errs.name = 'Enter one first name, up to 20 letters. No surname, please.';
    if (order.lang !== 'en' && order.nameNative && !NAME_RE.test(order.nameNative.trim()))
      errs.nameNative = 'Enter the first name only, in letters, up to 20.';
    if (order.lang !== 'en' && !order.nameNative)
      errs.nameNative = 'Write the name as it should appear in ' + LANGS[order.lang].label + ' script.';
    if (!LANGS[order.lang]) errs.lang = 'Choose English, Telugu or Hindi.';
    if (order.from && order.from.length > 40) errs.from = 'Keep this under 40 characters.';
    return errs;
  }

  function normalise(o) {
    return {
      name: (o.name || '').trim(),
      nameNative: (o.nameNative || '').trim(),
      lang: LANGS[o.lang] ? o.lang : 'en',
      pronoun: o.pronoun === 'he' ? 'he' : 'she',
      interests: (o.interests || []).filter(k => INTERESTS[k]).slice(0, 2),
      look: {
        skin: SKIN[o.look && o.look.skin] ? o.look.skin : 'medium',
        hair: HAIR[o.look && o.look.hair] ? o.look.hair : 'long',
        outfit: OUTFIT[o.look && o.look.outfit] ? o.look.outfit : 'pink'
      },
      from: (o.from || '').trim().slice(0, 40)
    };
  }

  /* ---------- writing the book ---------- */

  function esc(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function fill(tpl, order, extra) {
    const name = order.lang === 'en' ? order.name : (order.nameNative || order.name);
    const L = LOVES[order.lang];
    const loves = order.interests.length ? order.interests.map(k => L[k]).join(L.join) : L.music;
    const fromDefault = { en: 'everyone who loves you', te: 'నిన్ను ప్రేమించే అందరూ', hi: 'तुम्हें प्यार करने वाले सब' }[order.lang];
    return tpl
      .replace(/\[([^|\]]*)\|([^\]]*)\]/g, (_, he, she) => order.pronoun === 'he' ? he : she)
      .replace(/\{n\}/g, name)
      .replace(/\{loves\}/g, loves)
      .replace(/\{from\}/g, order.from || fromDefault)
      .replace(/\{(\w+)\}/g, (m, k) => (extra && k in extra ? extra[k] : m));
  }

  /* A story object is what a writer produces: {title, dedication, pages:[{scene,text}]}.
   * writeStory() is the built-in writer; a Claude-written story has the same shape. */
  function writeStory(input) {
    const order = normalise(input);
    const T = TEXT[order.lang];
    return {
      lang: order.lang,
      title: fill(T.title, order),
      dedication: fill(T.dedication, order),
      end: T.end,
      pages: scenePlan(order).map(scene => ({ scene, text: fill(T[scene], order) })),
      source: 'template'
    };
  }

  /* ---------- illustrations (original SVG) ---------- */

  let seed = 1;
  function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }

  const C = {
    night1: '#1B2462', night2: '#3445A6', hillA: '#2C6E63', hillB: '#1E5049', hillC: '#173F3A',
    moon: '#FFF1BD', moonPale: '#E7E1C8', star: '#FFF7D6', pink: '#E84A7F', wood: '#7A4B2A',
    squirrel: '#A86B3C', squirrelDark: '#7C4A24', stripe: '#F4E1BC', leaf: '#2F9468', lamp: '#FFD45C',
    ink: '#141A40', wall: '#F6EFE2', roof: '#C7425E'
  };

  function defs(id) {
    return `<defs>
      <linearGradient id="sky${id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="700"><stop offset="0" stop-color="${C.night1}"/><stop offset="1" stop-color="${C.night2}"/></linearGradient>
      <radialGradient id="glow${id}"><stop offset="0" stop-color="#FFF6CF" stop-opacity=".85"/><stop offset="1" stop-color="#FFF6CF" stop-opacity="0"/></radialGradient>
      <radialGradient id="lamp${id}"><stop offset="0" stop-color="${C.lamp}" stop-opacity=".9"/><stop offset="1" stop-color="${C.lamp}" stop-opacity="0"/></radialGradient>
    </defs>`;
  }

  function sky(id) { return `<rect width="1000" height="700" fill="url(#sky${id})"/>`; }

  function stars(n, maxY, dim) {
    let s = '';
    for (let i = 0; i < n; i++) {
      const x = rnd() * 1000, y = rnd() * maxY, r = 1.2 + rnd() * 2.6;
      s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${C.star}" opacity="${dim ? 0.35 + rnd() * 0.3 : 0.6 + rnd() * 0.4}"/>`;
    }
    return s;
  }

  function sparkle(x, y, r, fill) {
    return `<path d="M${x} ${y - r} Q${x + r * .18} ${y - r * .18} ${x + r} ${y} Q${x + r * .18} ${y + r * .18} ${x} ${y + r} Q${x - r * .18} ${y + r * .18} ${x - r} ${y} Q${x - r * .18} ${y - r * .18} ${x} ${y - r}Z" fill="${fill || C.star}"/>`;
  }

  function hills(far) {
    return `<path d="M0 ${520 - far} Q180 ${430 - far} 360 ${500 - far} T720 ${470 - far} T1000 ${500 - far} V700 H0Z" fill="${C.hillA}"/>
      <path d="M0 600 Q220 520 470 585 T1000 570 V700 H0Z" fill="${C.hillB}"/>`;
  }

  function moon(x, y, r, mood, id) {
    const face = mood === 'sleepy'
      ? `<path d="M${x - r * .42} ${y - r * .08} q${r * .16} ${r * .14} ${r * .32} 0 M${x + r * .1} ${y - r * .08} q${r * .16} ${r * .14} ${r * .32} 0" stroke="${C.ink}" stroke-width="${r * .06}" fill="none" stroke-linecap="round"/>
         <path d="M${x - r * .14} ${y + r * .36} q${r * .14} ${r * .06} ${r * .28} 0" stroke="${C.ink}" stroke-width="${r * .05}" fill="none" stroke-linecap="round"/>`
      : `<path d="M${x - r * .42} ${y - r * .02} q${r * .16} -${r * .16} ${r * .32} 0 M${x + r * .1} ${y - r * .02} q${r * .16} -${r * .16} ${r * .32} 0" stroke="${C.ink}" stroke-width="${r * .06}" fill="none" stroke-linecap="round"/>
         <path d="M${x - r * .28} ${y + r * .28} q${r * .28} ${r * .26} ${r * .56} 0" stroke="${C.ink}" stroke-width="${r * .06}" fill="none" stroke-linecap="round"/>`;
    const fill = mood === 'sleepy' ? C.moonPale : C.moon;
    const glow = mood === 'sleepy' ? '' : `<circle cx="${x}" cy="${y}" r="${r * 2.1}" fill="url(#glow${id})"/>`;
    return `${glow}<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>
      <circle cx="${x + r * .45}" cy="${y - r * .5}" r="${r * .12}" fill="#000" opacity=".05"/>
      <circle cx="${x - r * .5}" cy="${y + r * .45}" r="${r * .09}" fill="#000" opacity=".05"/>
      <circle cx="${x - r * .48}" cy="${y + r * .2}" r="${r * .12}" fill="${C.pink}" opacity=".35"/>
      <circle cx="${x + r * .48}" cy="${y + r * .2}" r="${r * .12}" fill="${C.pink}" opacity=".35"/>${face}`;
  }

  function hairBack(style, hc) {
    if (style === 'long') return `<path d="M-30 -200 Q-42 -150 -26 -112 L-12 -118 Q-20 -160 -8 -200Z" fill="${hc}"/>
        <circle cx="-30" cy="-108" r="9" fill="${hc}"/><circle cx="-32" cy="-92" r="8" fill="${hc}"/><circle cx="-33" cy="-77" r="7" fill="${hc}"/>
        <circle cx="-33" cy="-66" r="5" fill="${C.pink}"/>`;
    return '';
  }
  function hairFront(style, hc) {
    if (style === 'curly') {
      let s = '';
      [[-34, -212], [-20, -228], [0, -233], [20, -228], [34, -212], [42, -194], [-42, -194]].forEach(([x, y]) => { s += `<circle cx="${x}" cy="${y}" r="15" fill="${hc}"/>`; });
      return s;
    }
    if (style === 'short') return `<path d="M-41 -186 Q-44 -236 0 -234 Q44 -236 41 -186 Q30 -210 0 -208 Q-24 -210 -41 -186Z" fill="${hc}"/>`;
    return `<path d="M-42 -184 Q-46 -238 0 -236 Q46 -238 42 -184 Q36 -214 6 -210 Q-28 -214 -42 -184Z" fill="${hc}"/>`;
  }

  function face(skin, mouth) {
    const m = mouth === 'sing'
      ? `<ellipse cx="0" cy="-172" rx="7" ry="9" fill="#7A2236"/>`
      : `<path d="M-11 -175 q11 11 22 0" stroke="${C.ink}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    return `<circle cx="0" cy="-192" r="40" fill="${skin}"/>
      <ellipse cx="-14" cy="-194" rx="4.5" ry="6" fill="${C.ink}"/><ellipse cx="14" cy="-194" rx="4.5" ry="6" fill="${C.ink}"/>
      <circle cx="-12.5" cy="-196" r="1.6" fill="#fff"/><circle cx="15.5" cy="-196" r="1.6" fill="#fff"/>
      <circle cx="-24" cy="-180" r="7" fill="${C.pink}" opacity=".35"/><circle cx="24" cy="-180" r="7" fill="${C.pink}" opacity=".35"/>${m}`;
  }

  /* x,y = point between the feet. pose: stand | wave | lantern | throw | reach */
  function child(x, y, s, look, pose, mouth) {
    const skin = SKIN[look.skin], hc = '#1E1A26', out = OUTFIT[look.outfit];
    const arm = (x2, y2, side) => `<path d="M${side * 26} -142 Q${side * 34 + (x2 - side * 26) * .3} ${-142 + (y2 + 142) * .5} ${x2} ${y2}" stroke="${out}" stroke-width="17" fill="none" stroke-linecap="round"/><circle cx="${x2}" cy="${y2}" r="9" fill="${skin}"/>`;
    let arms;
    if (pose === 'wave') arms = arm(-44, -86, -1) + arm(62, -226, 1);
    else if (pose === 'throw') arms = arm(-58, -120, -1) + arm(58, -232, 1);
    else if (pose === 'reach') arms = arm(-44, -86, -1) + arm(78, -150, 1);
    else if (pose === 'lantern') arms = arm(-44, -86, -1) + arm(58, -104, 1) +
      `<circle cx="64" cy="-62" r="70" fill="url(#lampG)"/><path d="M58 -104 L58 -92" stroke="${C.ink}" stroke-width="3"/>
       <rect x="48" y="-92" width="22" height="30" rx="6" fill="${C.lamp}" stroke="${C.wood}" stroke-width="4"/><rect x="46" y="-64" width="26" height="6" rx="2" fill="${C.wood}"/>`;
    else arms = arm(-44, -86, -1) + arm(44, -86, 1);
    return `<g transform="translate(${x} ${y}) scale(${s})">
      <ellipse cx="0" cy="2" rx="46" ry="8" fill="#000" opacity=".18"/>
      ${hairBack(look.hair, hc)}
      <rect x="-24" y="-66" width="18" height="62" rx="8" fill="#2B2F66"/><rect x="6" y="-66" width="18" height="62" rx="8" fill="#2B2F66"/>
      <ellipse cx="-16" cy="-3" rx="15" ry="8" fill="${C.ink}"/><ellipse cx="16" cy="-3" rx="15" ry="8" fill="${C.ink}"/>
      <path d="M-40 -58 L-30 -146 Q0 -162 30 -146 L40 -58 Q0 -50 -40 -58Z" fill="${out}"/>
      <path d="M-38 -70 Q0 -62 38 -70" stroke="#fff" stroke-width="5" fill="none" opacity=".75" stroke-dasharray="3 7" stroke-linecap="round"/>
      <rect x="-9" y="-160" width="18" height="16" fill="${skin}"/>
      ${arms}
      ${face(skin, mouth)}
      ${hairFront(look.hair, hc)}
    </g>`;
  }

  /* lying in bed: just head on a pillow and a quilt */
  function childInBed(x, y, look) {
    const skin = SKIN[look.skin], hc = '#1E1A26';
    return `<g transform="translate(${x} ${y})">
      <rect x="-200" y="-20" width="420" height="120" rx="16" fill="${C.wood}"/>
      <rect x="-180" y="-110" width="140" height="80" rx="34" fill="#fff"/>
      <g transform="translate(-110 120) scale(.9)">${hairBack(look.hair, hc)}${face(skin)}${hairFront(look.hair, hc)}</g>
      <path d="M-70 -70 Q60 -96 210 -64 L210 40 L-90 40Z" fill="${OUTFIT[look.outfit]}"/>
      <path d="M-60 -40 L200 -40 M-60 0 L200 0" stroke="#fff" stroke-width="4" stroke-dasharray="2 12" stroke-linecap="round" opacity=".7"/>
    </g>`;
  }

  /* Chinni, an Indian palm squirrel: brown, bushy tail, three pale stripes. dir 1 faces right. */
  function squirrel(x, y, s, dir) {
    return `<g transform="translate(${x} ${y}) scale(${s * (dir || 1)} ${s})">
      <path d="M-24 -20 Q-78 -36 -64 -96 Q-54 -130 -26 -118 Q-50 -96 -40 -66 Q-30 -40 -10 -30Z" fill="${C.squirrelDark}"/>
      <ellipse cx="2" cy="-24" rx="30" ry="21" fill="${C.squirrel}"/>
      <path d="M-22 -32 Q2 -44 26 -32 M-24 -24 Q2 -36 28 -24 M-22 -16 Q2 -27 24 -17" stroke="${C.stripe}" stroke-width="3.4" fill="none" stroke-linecap="round"/>
      <circle cx="30" cy="-42" r="15" fill="${C.squirrel}"/>
      <path d="M24 -55 L28 -70 L35 -55Z" fill="${C.squirrelDark}"/>
      <circle cx="35" cy="-45" r="3" fill="${C.ink}"/><circle cx="44" cy="-39" r="2.6" fill="${C.ink}"/>
      <path d="M38 -41 L40 -38" stroke="${C.stripe}" stroke-width="2"/>
      <ellipse cx="14" cy="-4" rx="8" ry="5" fill="${C.squirrelDark}"/><ellipse cx="-12" cy="-4" rx="8" ry="5" fill="${C.squirrelDark}"/>
    </g>`;
  }

  function neem(x, y, s) {
    let leaves = '';
    [[-60, -250, 70], [10, -290, 80], [70, -240, 70], [-20, -200, 65], [50, -190, 55], [-80, -190, 50]].forEach(([cx, cy, r]) => {
      leaves += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${C.leaf}"/>`;
    });
    return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-14 0 L-10 -170 Q-40 -200 -60 -210 M-10 -170 Q10 -210 30 -230 M-10 -170 L14 -170 L18 0Z" stroke="${C.wood}" stroke-width="22" fill="${C.wood}" stroke-linejoin="round"/>
      <g opacity=".95">${leaves}</g>
      <g fill="#ffffff" opacity=".1">${leaves}</g></g>`;
  }

  function house(x, y, lit) {
    return `<g transform="translate(${x} ${y})">
      <rect x="-110" y="-150" width="220" height="150" fill="${C.wall}"/>
      <path d="M-130 -146 L0 -236 L130 -146Z" fill="${C.roof}"/>
      <rect x="-26" y="-74" width="52" height="74" rx="4" fill="${C.wood}"/>
      <rect x="-90" y="-122" width="54" height="50" rx="4" fill="${lit ? C.lamp : '#2B3570'}"/>
      <rect x="36" y="-122" width="54" height="50" rx="4" fill="${lit ? C.lamp : '#2B3570'}"/>
      <path d="M-63 -122 V-72 M-90 -97 H-36 M63 -122 V-72 M36 -97 H90" stroke="${C.wood}" stroke-width="4"/>
      <path d="M-110 -150 H110" stroke="${C.pink}" stroke-width="6" stroke-dasharray="10 8"/>
    </g>`;
  }

  function tree(x, y, h, fill) {
    return `<path d="M${x} ${y - h} L${x + h * .32} ${y - h * .3} L${x + h * .16} ${y - h * .3} L${x + h * .38} ${y} L${x - h * .38} ${y} L${x - h * .16} ${y - h * .3} L${x - h * .32} ${y - h * .3}Z" fill="${fill || C.hillC}"/>`;
  }

  function note(x, y, s, fill) {
    return `<g transform="translate(${x} ${y}) scale(${s})" fill="${fill || C.star}"><ellipse cx="0" cy="0" rx="10" ry="7" transform="rotate(-20)"/><rect x="7" y="-38" width="4" height="38"/><path d="M11 -38 Q26 -30 22 -14 Q20 -26 11 -28Z"/></g>`;
  }

  function elephant(x, y, s) {
    const g = '#8E95A8', d = '#6F768B';
    return `<g transform="translate(${x} ${y}) scale(${s})">
      <rect x="-120" y="-70" width="34" height="70" rx="12" fill="${d}"/><rect x="60" y="-70" width="34" height="70" rx="12" fill="${d}"/>
      <rect x="-80" y="-70" width="34" height="70" rx="12" fill="${g}"/><rect x="20" y="-70" width="34" height="70" rx="12" fill="${g}"/>
      <ellipse cx="-20" cy="-110" rx="140" ry="80" fill="${g}"/>
      <circle cx="120" cy="-140" r="62" fill="${g}"/>
      <path d="M160 -120 Q200 -60 168 -10 Q160 0 150 -8 Q172 -56 140 -100Z" fill="${g}"/>
      <ellipse cx="88" cy="-140" rx="40" ry="52" fill="${d}"/>
      <circle cx="140" cy="-156" r="6" fill="${C.ink}"/>
      <path d="M150 -110 q12 -2 16 6" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none"/>
      <path d="M-90 -176 Q-20 -200 50 -176 L40 -150 Q-20 -168 -80 -150Z" fill="${C.pink}"/>
      <path d="M-80 -160 H40" stroke="${C.lamp}" stroke-width="5" stroke-dasharray="6 8"/>
    </g>`;
  }

  function owl(x, y, s) {
    return `<g transform="translate(${x} ${y}) scale(${s})">
      <ellipse cx="0" cy="0" rx="26" ry="32" fill="#9C7A55"/><ellipse cx="0" cy="8" rx="16" ry="20" fill="#E9D6B4"/>
      <circle cx="-10" cy="-12" r="10" fill="#fff"/><circle cx="10" cy="-12" r="10" fill="#fff"/>
      <circle cx="-10" cy="-12" r="5" fill="${C.ink}"/><circle cx="10" cy="-12" r="5" fill="${C.ink}"/>
      <path d="M-4 -2 L0 6 L4 -2Z" fill="${C.lamp}"/><path d="M-22 -26 L-14 -40 L-8 -28 M22 -26 L14 -40 L8 -28" fill="#9C7A55"/>
    </g>`;
  }

  function scene(id, look, key) {
    seed = 7 + id.length * 131;
    const k = key || 'a';
    let body = '';
    switch (id) {
      case 'cover':
        body = sky(k) + stars(70, 420) + moon(700, 210, 118, 'happy', k) + hills(30) +
          neem(150, 620, 1.05) + child(470, 640, 1.45, look, 'lantern') + squirrel(640, 640, 1.2, -1) +
          sparkle(860, 80, 16) + sparkle(120, 120, 12) + sparkle(930, 380, 10);
        break;
      case 'home':
        body = sky(k) + stars(60, 380) + moon(820, 150, 76, 'happy', k) + hills(0) + neem(160, 600, .95) +
          house(560, 600, true) + child(360, 640, 1.05, look, 'wave');
        break;
      case 'emptysky':
        body = sky(k) + stars(80, 450, true) + hills(0) + neem(160, 600, .95) + house(560, 600, true) +
          child(360, 640, 1.05, look, 'stand') +
          `<circle cx="820" cy="150" r="76" fill="none" stroke="${C.star}" stroke-width="3" stroke-dasharray="6 12" opacity=".5"/>`;
        break;
      case 'squirrel':
        body = `<rect width="1000" height="700" fill="${C.wall}"/>` +
          `<rect x="420" y="70" width="520" height="440" rx="18" fill="url(#sky${k})"/>` +
          `<g clip-path="none">${stars(40, 0)}</g>` +
          `<g>${(() => { let s = ''; for (let i = 0; i < 26; i++) s += `<circle cx="${(440 + rnd() * 480).toFixed(0)}" cy="${(90 + rnd() * 300).toFixed(0)}" r="${(1.5 + rnd() * 2.2).toFixed(1)}" fill="${C.star}" opacity=".7"/>`; return s; })()}</g>` +
          `<path d="M680 70 V510 M420 290 H940" stroke="${C.wood}" stroke-width="14"/>` +
          `<rect x="420" y="70" width="520" height="440" rx="18" fill="none" stroke="${C.wood}" stroke-width="22"/>` +
          `<rect x="390" y="500" width="580" height="34" rx="8" fill="${C.wood}"/>` +
          squirrel(790, 500, 1.5, -1) + child(220, 690, 1.55, look, 'reach') +
          `<path d="M880 420 l18 -18 M900 446 l24 -6 M870 398 l4 -24" stroke="${C.pink}" stroke-width="6" stroke-linecap="round"/>`;
        break;
      case 'setout':
        body = sky(k) + stars(70, 400) + hills(40) +
          `<path d="M420 700 Q520 600 470 540 Q420 480 600 430 Q740 395 820 410" stroke="#E6D3AE" stroke-width="44" fill="none" stroke-linecap="round" opacity=".9"/>` +
          tree(860, 470, 140) + tree(940, 500, 110) + tree(90, 560, 170) +
          child(420, 660, 1.2, look, 'lantern') + squirrel(366, 484, .5, -1);
        break;
      case 'trial:space': {
        const lamps = [[300, 560], [380, 500], [470, 450], [570, 410], [680, 380], [800, 360]].map(([x, y]) =>
          `<circle cx="${x}" cy="${y}" r="34" fill="url(#lamp${k})"/>` + sparkle(x, y, 13, C.lamp)).join('');
        body = sky(k) + stars(70, 380) +
          `<path d="M690 90 L760 140 L830 120 L900 180 M760 140 L780 220" stroke="${C.star}" stroke-width="2" opacity=".6" fill="none"/>` +
          sparkle(690, 90, 14) + sparkle(760, 140, 10) + sparkle(830, 120, 10) + sparkle(900, 180, 22, '#fff') + sparkle(780, 220, 10) +
          hills(10) + `<path d="M0 640 L1000 600 M500 700 L420 520" stroke="#E6D3AE" stroke-width="40" opacity=".85"/>` +
          `<rect x="150" y="470" width="10" height="150" fill="${C.wood}"/><path d="M90 480 H220 L240 500 L220 520 H90Z M100 540 H230 L210 560 L230 580 H100Z" fill="${C.wall}"/>` +
          lamps + child(230, 670, 1.1, look, 'throw') + squirrel(320, 670, .9, 1);
        break;
      }
      case 'trial:animals':
        body = sky(k) + stars(60, 330) + hills(60) +
          `<path d="M0 520 Q250 500 500 525 T1000 515 V640 Q750 620 500 640 T0 630Z" fill="#2E7FC0"/>` +
          `<path d="M80 560 h80 M300 580 h120 M620 570 h90 M820 595 h100" stroke="#BFE3FF" stroke-width="5" stroke-linecap="round" opacity=".7"/>` +
          elephant(470, 640, 1.15) + child(420, 452, .7, look, 'wave') + squirrel(520, 448, .6, 1);
        break;
      case 'trial:cricket':
        body = sky(k) + stars(60, 300) + hills(0) +
          `<path d="M690 640 L700 260" stroke="${C.wood}" stroke-width="44"/><path d="M700 340 L600 270 M700 300 L800 230" stroke="${C.wood}" stroke-width="18" stroke-linecap="round"/>` +
          `<circle cx="640" cy="230" r="110" fill="${C.leaf}"/><circle cx="780" cy="200" r="120" fill="${C.leaf}"/><circle cx="710" cy="130" r="100" fill="${C.leaf}"/>` +
          owl(620, 270, 1) + owl(800, 236, .85) + owl(720, 160, .75) +
          `<circle cx="560" cy="360" r="20" fill="${C.pink}"/><path d="M548 352 q12 8 24 0" stroke="#fff" stroke-width="3" fill="none"/>` +
          `<path d="M420 300 Q500 260 545 345" stroke="${C.star}" stroke-width="4" stroke-dasharray="4 10" fill="none" stroke-linecap="round"/>` +
          child(300, 660, 1.2, look, 'throw') + squirrel(420, 660, .9, -1);
        break;
      case 'trial:music': {
        let flies = '';
        for (let i = 0; i < 26; i++) { const x = 80 + rnd() * 860, y = 160 + rnd() * 380; flies += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="22" fill="url(#lamp${k})"/><circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="4" fill="${C.lamp}"/>`; }
        body = `<rect width="1000" height="700" fill="#14304A"/>` + tree(80, 640, 420) + tree(220, 660, 360) + tree(760, 640, 400) + tree(900, 650, 440) + tree(620, 660, 300) +
          `<path d="M0 620 Q500 590 1000 620 V700 H0Z" fill="${C.hillC}"/>` + flies +
          note(560, 300, 1.2) + note(620, 250, .9, C.lamp) + note(520, 230, .8, C.pink) +
          child(430, 660, 1.2, look, 'wave', 'sing') + squirrel(560, 660, .85, -1);
        break;
      }
      case 'trial:drawing':
        body = sky(k) + stars(70, 380) +
          `<path d="M0 470 H310 L360 700 H0Z" fill="${C.hillB}"/><path d="M1000 470 H690 L640 700 H1000Z" fill="${C.hillB}"/>` +
          `<path d="M300 470 Q500 410 700 470" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round"/>` +
          `<path d="M300 420 Q500 360 700 420" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-dasharray="14 10"/>` +
          [340, 400, 460, 520, 580, 640].map(x => { const y = 470 - 60 * Math.sin(Math.PI * (x - 300) / 400) * .97; return `<path d="M${x} ${y} V${y - 50}" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`; }).join('') +
          sparkle(420, 360, 10, C.lamp) + sparkle(580, 350, 12, C.pink) + sparkle(500, 330, 9) +
          child(470, 448, .9, look, 'reach') + squirrel(560, 438, .6, 1) + `<rect x="534" y="296" width="14" height="40" rx="4" fill="#fff" transform="rotate(30 541 316)"/>`;
        break;
      case 'trial:building':
        body = sky(k) + stars(60, 300) +
          `<path d="M560 700 L590 150 Q700 120 1000 140 V700Z" fill="#6E5E57"/><path d="M600 260 L700 250 M620 380 L760 370 M610 500 L720 495" stroke="#574842" stroke-width="10" stroke-linecap="round"/>` +
          `<path d="M630 150 H520 M520 150 V330 M470 150 V330" stroke="${C.wood}" stroke-width="10"/>` +
          `<path d="M495 160 V330" stroke="#E6D3AE" stroke-width="4"/>` +
          `<rect x="410" y="330" width="170" height="20" rx="6" fill="${C.wood}"/><path d="M420 330 L495 170 L570 330" stroke="#E6D3AE" stroke-width="3" fill="none"/>` +
          `<circle cx="430" cy="350" r="10" fill="${C.leaf}"/><circle cx="560" cy="350" r="10" fill="${C.leaf}"/>` +
          hills(-60) + child(470, 330, .78, look, 'reach') + squirrel(600, 150, .8, -1);
        break;
      case 'hilltop':
        body = sky(k) + stars(70, 360, true) +
          `<path d="M0 700 L0 560 Q500 380 1000 560 V700Z" fill="${C.hillA}"/>` +
          moon(620, 450, 110, 'sleepy', k) + `<path d="M520 520 q20 -30 40 0 M690 530 q20 -30 40 0" stroke="${C.leaf}" stroke-width="10" fill="none" stroke-linecap="round"/>` +
          child(280, 640, 1.2, look, 'lantern') + squirrel(410, 610, .9, 1) +
          `<text x="760" y="320" font-size="48" fill="${C.star}" opacity=".8" font-family="sans-serif">z</text><text x="800" y="270" font-size="34" fill="${C.star}" opacity=".6" font-family="sans-serif">z</text>`;
        break;
      case 'together':
        body = sky(k) + stars(80, 420) + `<path d="M0 700 L0 620 Q500 500 1000 620 V700Z" fill="${C.hillA}"/>` +
          moon(600, 300, 120, 'happy', k) + child(400, 560, 1.15, look, 'reach') + squirrel(640, 190, .9, -1) +
          `<path d="M360 600 q40 -60 0 -120 M700 470 q40 -60 0 -120" stroke="${C.star}" stroke-width="4" stroke-dasharray="3 12" fill="none" stroke-linecap="round" opacity=".7"/>`;
        break;
      case 'rise':
        body = sky(k) + stars(110, 600) + moon(820, 140, 90, 'happy', k) + hills(-40) +
          `<path d="M120 470 Q500 300 880 470" stroke="${C.star}" stroke-width="2" stroke-dasharray="2 14" fill="none" stroke-linecap="round" opacity=".7"/>` +
          neem(110, 660, .7) + child(560, 690, .7, look, 'wave') + squirrel(640, 690, .55, -1);
        break;
      case 'goodnight':
        body = `<rect width="1000" height="700" fill="#2A2F6B"/>` +
          `<rect x="560" y="60" width="360" height="300" rx="14" fill="url(#sky${k})"/>` + moon(760, 190, 70, 'happy', k) +
          `<path d="M740 60 V360 M560 210 H920" stroke="${C.wood}" stroke-width="10" opacity=".9"/><rect x="560" y="60" width="360" height="300" rx="14" fill="none" stroke="${C.wood}" stroke-width="16"/>` +
          `<rect x="0" y="560" width="1000" height="140" fill="#1E2252"/>` +
          childInBed(400, 520, look) + squirrel(820, 570, .9, -1) +
          `<circle cx="150" cy="120" r="70" fill="url(#lamp${k})"/><circle cx="150" cy="120" r="18" fill="${C.lamp}"/>`;
        break;
      default:
        body = sky(k) + stars(60, 400) + hills(0);
    }
    return `<svg viewBox="0 0 1000 700" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true" preserveAspectRatio="xMidYMid slice">${defs(k)}<defs><radialGradient id="lampG"><stop offset="0" stop-color="${C.lamp}" stop-opacity=".75"/><stop offset="1" stop-color="${C.lamp}" stop-opacity="0"/></radialGradient></defs>${body}</svg>`;
  }

  /* ---------- page model shared by the web reader and the PDF ---------- */

  function bookPages(story, input) {
    const order = normalise(input);
    const name = order.lang === 'en' ? order.name : (order.nameNative || order.name);
    const pages = [];
    pages.push({ kind: 'cover', svg: scene('cover', order.look, 'c'), title: story.title, by: 'StoryNest' });
    pages.push({ kind: 'dedication', text: story.dedication, svg: '' });
    story.pages.forEach((p, i) => pages.push({ kind: 'story', scene: p.scene, svg: scene(p.scene, order.look, 'p' + i), text: p.text, num: i + 1, skyName: p.scene === 'rise' ? name : '' }));
    pages.push({ kind: 'end', text: story.end, svg: '' });
    return pages;
  }

  function pageHTML(p, lang) {
    const L = `lang-${lang}`;
    if (p.kind === 'cover') return `<section class="pg cover ${L}"><div class="art">${p.svg}</div><h1 class="cover-title">${esc(p.title)}</h1><p class="cover-by">${esc(p.by)}</p></section>`;
    if (p.kind === 'dedication') return `<section class="pg plain ${L}"><div class="ded">${moonMark()}<p>${esc(p.text)}</p></div></section>`;
    if (p.kind === 'end') return `<section class="pg plain ${L}"><div class="ded">${moonMark()}<p class="end">${esc(p.text)}</p></div></section>`;
    return `<section class="pg story ${L}"><div class="art">${p.svg}${p.skyName ? `<div class="sky-name">${esc(p.skyName)}</div>` : ''}</div><div class="words"><p>${esc(p.text)}</p><span class="num">${p.num}</span></div></section>`;
  }

  function moonMark() {
    return `<svg viewBox="0 0 120 120" class="mark" aria-hidden="true"><circle cx="60" cy="60" r="44" fill="${C.moon}"/><circle cx="78" cy="48" r="40" fill="currentColor" opacity="0"/><path d="M40 60 q8 -8 16 0 M64 60 q8 -8 16 0" stroke="${C.ink}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M50 76 q10 9 20 0" stroke="${C.ink}" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`;
  }

  /* ---------- the prompt a Claude writer gets (minimised data) ---------- */

  function storyBrief(input) {
    const order = normalise(input);
    return {
      language: LANGS[order.lang].label,
      child_first_name: order.lang === 'en' ? order.name : (order.nameNative || order.name),
      refer_to_child_as: order.pronoun,
      interests: order.interests.map(k => INTERESTS[k].label),
      dedication_from: order.from || null,
      scene_plan: scenePlan(order)
    };
  }

  return { LANGS, INTERESTS, SKIN, HAIR, OUTFIT, PRODUCTS, TEXT, scenePlan, validate, normalise,
           writeStory, bookPages, pageHTML, scene, storyBrief, esc };
});
