# Native-speaker review list

Every Telugu and Hindi string in storynest is a **draft translation** written
without a native-speaker check. All 100 strings below (50 Telugu,
50 Hindi) are marked **needs native-speaker review**. The HTML preview
shows a visible "Draft translation" banner on every Telugu or Hindi book until
this review is done.

This file is generated from `src/templates/` by `npm run native-review`;
the test suite fails if it is out of date. Edit the templates, not this file.

## How to read the templates

- `{name}`, `{city}`, `{age}`, `{colour}`, `{animal}` are filled in from the form.
- `{animalObl}` is the Hindi oblique form of the animal (used before ने, को, का, की, के).
- `{p:A|B|C}` picks **A** for she, **B** for he, **C** for they.
- `{a:M|F}` (Hindi only) picks by the grammatical gender of the animal word.
- Hindi colour words are stored in the oblique form because they are always followed by रंग and a postposition.

## Points we would especially like a reviewer to check

1. Telugu "they": the templates use the respectful plural (వారు, verbs in -ారు) and the neutral noun చిన్నారి. Is this natural for one child?
2. Hindi "they": the templates use वे / उनका with plural verbs (the honorific plural). Is this natural for one child?
3. Hindi उल्लू (owl) is also an everyday insult ("fool"); Telugu గుడ్లగూబ and Hindi उल्लू can carry "bad omen" associations. Should the owl be swapped for another animal in these languages?
4. Telugu నక్క (fox) can suggest cunning in folk tales. Is it fine as a friendly character?
5. Names typed in Latin script are inserted unchanged into Telugu and Hindi text, and Telugu case endings are attached directly (for example {animal}ని). Do these read acceptably?
6. Register: the text aims at a gentle read-aloud style for ages 2 to 10.

## Telugu (50 strings)

| ID | Status | Translation (template) | English meaning |
| --- | --- | --- | --- |
| te.kindness.title | needs native-speaker review | {name}, దయ గాలిపటం | {name} and the Kindness Kite |
| te.kindness.p1 | needs native-speaker review | {city} అనే ఊరిలో {name} అనే {p:పాప\|బాబు\|చిన్నారి} {p:ఉండేది\|ఉండేవాడు\|ఉండేవారు}. {p:ఆమెకు\|అతనికి\|వారికి} {colour} రంగు అంటే అన్నిటికంటే ఇష్టం. | In the town of {city} there lived a child called {name}. {They} loved the colour {colour} more than any other colour in the world. |
| te.kindness.p2 | needs native-speaker review | గాలి వీచే ఒక ఉదయం, గేటు దగ్గర దిగులుగా కూర్చున్న ఒక చిన్న {animal}ని {name} {p:చూసింది\|చూశాడు\|చూశారు}. దాని {colour} రంగు గాలిపటం ఒక పొడవైన చెట్టులో చిక్కుకుపోయింది. | One windy morning, {name} found a little {animal} sitting by the gate, looking very sad. Its {colour} kite was stuck high in a tall tree. |
| te.kindness.p3 | needs native-speaker review | "దిగులు పడకు," అని {name} {p:అన్నది\|అన్నాడు\|అన్నారు}. {p:ఆమె\|అతను\|వారు} మునివేళ్లపై నిలబడి కొమ్మను మెల్లగా ఊపగానే, గాలిపటం తేలుతూ కిందికి వచ్చింది. | "Don't worry," said {name}. {They} stood on tiptoe and gently shook the branch, until the kite floated softly down. |
| te.kindness.p4 | needs native-speaker review | {animal} ముఖం ఆనందంతో వెలిగిపోయింది. "ధన్యవాదాలు! నా నేస్తంగా ఉంటావా?" {name} సరే అని {p:తల ఊపింది\|తల ఊపాడు\|తల ఊపారు}, ఇద్దరూ కలిసి పరుగు తీశారు. | The {animal} smiled from ear to ear. "Thank you! Will you be my friend?" {name} nodded, and the two new friends ran off together. |
| te.kindness.p5 | needs native-speaker review | బజారులో సోము తాతయ్య బుట్ట ఒరిగి, మామిడిపండ్లు అన్నివైపులా దొర్లిపోయాయి. {name}, {animal} కలిసి ప్రతి ఒక్క పండునూ ఏరారు. | At the market, Grandpa Somu's basket tipped over, and mangoes rolled everywhere. {name} and the {animal} picked up every single one. |
| te.kindness.p6 | needs native-speaker review | సోము తాతయ్య ఒక్కొక్కరికీ ఒక మామిడిపండు ఇచ్చాడు. "దయ మామిడి టెంక లాంటిది," అన్నాడు తాతయ్య. "నాటితే, అది పెరుగుతూనే ఉంటుంది." | Grandpa Somu gave each friend a mango. "Kindness is like a mango seed," Grandpa said. "Plant it, and it grows and grows." |
| te.kindness.p7 | needs native-speaker review | మరుసటి రోజు బడిలో, ఒంటరిగా నిలబడి ఉన్న ఒక కొత్త నేస్తాన్ని {name} చూసి, గేటు దగ్గరి {animal}ని గుర్తు చేసుకుని, పలకరించడానికి దగ్గరకు {p:వెళ్ళింది\|వెళ్ళాడు\|వెళ్ళారు}. | The next day at school, {name} saw a new child standing all alone. {name} remembered the {animal} by the gate, and went over to say hello. |
| te.kindness.p8 | needs native-speaker review | కాసేపట్లోనే కొత్త నేస్తం, {animal}, {name} ముగ్గురూ బడి తోటలో విత్తనాలు నాటుతూ, మెత్తని మట్టి వేళ్లకు చక్కిలిగింతలు పెడుతుంటే కిలకిలా నవ్వుకున్నారు. | Soon the new friend, the {animal} and {name} were planting seeds in the school garden, giggling as the soft soil tickled every finger. |
| te.kindness.p9 | needs native-speaker review | ఆ సాయంత్రం {city} అంతా కొండపై గాలిపటాలు ఎగరేసింది. ఆకాశం రంగులతో నిండిపోయింది, {colour} రంగు గాలిపటం అన్నిటికంటే ఎత్తుకు ఎగిరింది. | That evening, everyone in {city} flew kites on the hill. The sky filled with colours, and the {colour} kite flew highest of all. |
| te.kindness.p10 | needs native-speaker review | పడుకునే వేళ {name} తన దిండును హత్తుకుని {p:నవ్వుకుంది\|నవ్వుకున్నాడు\|నవ్వుకున్నారు}. దయగా ఉన్నందుకు {p:ఆమె\|అతని\|వారి} మనసు ఆకాశంలోని గాలిపటంలా వెలిగిపోయింది. | At bedtime, {name} hugged {their} pillow and smiled. {They} {was} sleepy and happy, and {their} heart felt as bright as a kite in the sky. |
| te.courage.title | needs native-speaker review | {name}, నదిలోని రాళ్ళు | {name} and the Stepping Stones |
| te.courage.p1 | needs native-speaker review | {name} {city}లో {colour} రంగు తలుపు ఉన్న ఇంట్లో {p:ఉండేది\|ఉండేవాడు\|ఉండేవారు}. {p:ఆమె\|అతను\|వారు} చాలా విషయాల్లో ధైర్యంగానే {p:ఉండేది\|ఉండేవాడు\|ఉండేవారు}, కానీ నదిని దాటే పెద్ద రాళ్ళంటే మాత్రం భయం. | {name} lived in {city}, in a house with a {colour} door. {They} {was} brave about many things, but not about the big stepping stones across the river. |
| te.courage.p2 | needs native-speaker review | ఒక మధ్యాహ్నం, నదికి అవతలి వైపు నుంచి ఒక చిన్న {animal} పిలిచింది. "దయచేసి సాయం చేయండి! నా లాంతరు ఆరిపోయింది, ఇంటి దారి కనిపించడం లేదు!" | One afternoon, a little {animal} called from the other side of the river. "Help, please! My lantern has gone out, and I can't find my way home!" |
| te.courage.p3 | needs native-speaker review | {name} మోకాళ్ళు వణికాయి. రాళ్ళు జారుడుగా కనిపించాయి, నీళ్ళు గల గల గల అని పారుతున్నాయి. | {name}'s knees felt wobbly. The stones looked slippery, and the water went gurgle, gurgle, gurgle. |
| te.courage.p4 | needs native-speaker review | పారి బామ్మ {p:ఆమెకు\|అతనికి\|వారికి} నేర్పినట్లే, {name} నెమ్మదిగా, లోతుగా ఊపిరి పీల్చి {p:వదిలింది\|వదిలాడు\|వదిలారు}. | {name} took a slow, deep breath, in and out, just the way Grandma Pari had shown {them}. |
| te.courage.p5 | needs native-speaker review | ఒక రాయి. రెండు రాళ్ళు. మూడు రాళ్ళు! అడుగు అడుగుకీ జాగ్రత్తగా, {name} నదిని {p:దాటింది\|దాటాడు\|దాటారు}. | One stone. Two stones. Three stones! Step by careful step, {name} crossed the whole river. |
| te.courage.p6 | needs native-speaker review | "నువ్వు వచ్చేశావు!" అని {animal} సంతోషంగా అరిచింది. {name} చేయి అందించగా, సూర్యుడు అస్తమిస్తుంటే ఇద్దరూ కలిసి కొండ ఎక్కారు. | "You came!" cheered the {animal}. {name} held out a hand, and the two friends climbed the hill together as the sun went down. |
| te.courage.p7 | needs native-speaker review | చీకటి పడింది, కానీ {name} పైకి {p:చూసింది\|చూశాడు\|చూశారు}. నక్షత్రాలు చిన్న చిన్న లాంతర్లలా మెరుస్తూ దారి చూపించాయి. | It grew dark, but {name} looked up. The stars were twinkling like tiny lanterns, lighting the path. |
| te.courage.p8 | needs native-speaker review | చివరికి {colour} రంగు గేటు వెనుక వెచ్చగా మెరుస్తున్న {animal} ముద్దైన ఇల్లు కనిపించింది. | At last, the {animal}'s cosy home appeared, glowing warmly behind a {colour} gate. |
| te.courage.p9 | needs native-speaker review | "నువ్వు ఎంతో ధైర్యం చూపించావు," అంది {animal}. "ధైర్యం అంటే భయం లేకపోవడం కాదు," అని {name} {p:చెప్పింది\|చెప్పాడు\|చెప్పారు}. "భయమున్నా ప్రయత్నించడమే." | "You were so brave," said the {animal}. "Being brave doesn't mean you're never scared," said {name}. "It means you try anyway." |
| te.courage.p10 | needs native-speaker review | ఆ రాత్రి {city}లో {name} తన దుప్పటి కప్పుకుని హాయిగా {p:నిద్రపోయింది\|నిద్రపోయాడు\|నిద్రపోయారు}. {p:ఆమె\|అతని\|వారి} మనసు కొండంత ఎత్తుగా, నక్షత్రాలంత వెలుగుగా ఉంది. | That night in {city}, {name} snuggled under {their} blanket, feeling as tall as the hill and as bright as the stars. |
| te.sharing.title | needs native-speaker review | {name}, ఇంద్రధనుస్సు రంగుల పెట్టె | {name} and the Rainbow Paint Box |
| te.sharing.p1 | needs native-speaker review | {city}లో {name} దగ్గర సరికొత్త రంగుల పెట్టె ఉంది. అందులో {colour} రంగు అంటే {p:ఆమెకు\|అతనికి\|వారికి} చాలా చాలా ఇష్టం. | In {city}, {name} had a brand-new box of paints. The {colour} paint was {their} very favourite. |
| te.sharing.p2 | needs native-speaker review | {name} రంగుల పెట్టెను పార్కుకు తీసుకు{p:వెళ్ళింది\|వెళ్ళాడు\|వెళ్ళారు}. అక్కడ ఒక చిన్న {animal} ఖాళీ కాగితం వైపు నిట్టూరుస్తూ చూస్తోంది. | {name} carried the paints to the park, where a little {animal} was staring at a blank sheet of paper with a big sigh. |
| te.sharing.p3 | needs native-speaker review | "నాకు ఇంద్రధనుస్సు వేయాలని ఉంది," అంది {animal}, "కానీ నా దగ్గర ఒక్క రంగూ లేదు." | "I wish I could paint a rainbow," said the {animal}, "but I don't have any paints at all." |
| te.sharing.p4 | needs native-speaker review | {name} మెరిసే పెట్టె వైపు {p:చూసింది\|చూశాడు\|చూశారు}. పంచుకోవడం కొంచెం కష్టంగా అనిపించింది. అప్పుడు {p:ఆమె\|అతను\|వారు} మూత తెరిచి, "కలిసి రంగులు వేద్దాం!" అని {p:అన్నది\|అన్నాడు\|అన్నారు}. | {name} looked at the shiny box. Sharing felt a little bit hard. Then {they} opened the lid and said, "Let's paint together!" |
| te.sharing.p5 | needs native-speaker review | సర్ సర్ మని కుంచెలు కదిలాయి! {animal} ఒక పెద్ద గుండ్రని సూర్యుడిని వేసింది, {name} దాని పక్కనే {colour} రంగు నదిని {p:గీసింది\|గీశాడు\|గీశారు}. | Swish, swish went the brushes! The {animal} painted a big round sun, and {name} painted a {colour} river right beside it. |
| te.sharing.p6 | needs native-speaker review | చూడటానికి ఇంకా నేస్తాలు వచ్చాయి: ఒక కుక్కపిల్ల, రెండు బాతుపిల్లలు, ఒక సిగ్గరి ఉడుత. త్వరలోనే అందరికీ పంచుకోవడానికి ఒక్కో కుంచె దొరికింది. | More friends came to look: a puppy, two ducklings and a shy squirrel. Soon everyone had a brush to share. |
| te.sharing.p7 | needs native-speaker review | {colour} రంగు తగ్గిపోతుంటే, అందరికీ సరిపోయేలా {name} దానిలో కొంచెం నీళ్ళు {p:కలిపింది\|కలిపాడు\|కలిపారు}. | When the {colour} paint began to run low, {name} mixed in a little water, so there was enough for everyone. |
| te.sharing.p8 | needs native-speaker review | తర్వాత భోజనం సమయం. {animal} దగ్గర బెర్రీలు, {name} దగ్గర వేడి రొట్టెలు ఉన్నాయి. ప్రతి పళ్ళెం నిండే వరకు అందరూ పంచుకున్నారు. | Then it was time for lunch. The {animal} had berries and {name} had warm rotis, and everyone shared until every plate was full. |
| te.sharing.p9 | needs native-speaker review | నేస్తాలంతా ఆ పెద్ద బొమ్మను {city} అంతా చూసేలా పాత చెట్టుకు వేలాడదీశారు. ఊరిలోనే అది అత్యంత ప్రకాశవంతమైన బొమ్మ. | The friends hung the giant painting on the old tree for all of {city} to see. It was the brightest picture in town. |
| te.sharing.p10 | needs native-speaker review | పడుకునే వేళకు {name} రంగుల పెట్టె దాదాపు ఖాళీ అయింది, కానీ {p:ఆమె\|అతని\|వారి} మనసు నిండిపోయింది. పంచుకుంటే మంచివి పెరుగుతాయి అని {name} {p:అనుకుంది\|అనుకున్నాడు\|అనుకున్నారు}. | At bedtime, {name}'s paint box was nearly empty, but {their} heart was full. Sharing, {name} decided, makes good things grow. |
| te.ui.coverSubtitle | needs native-speaker review | {age} ఏళ్ల {name} కోసం ప్రత్యేకంగా రాసిన కథ | A story made for {name}, age {age} |
| te.ui.theEnd | needs native-speaker review | కథ సమాప్తం | The end |
| te.ui.draftLabel | needs native-speaker review | ముసాయిదా అనువాదం | Draft translation |
| te.animal.fox | needs native-speaker review | నక్క | fox |
| te.animal.elephant | needs native-speaker review | ఏనుగు | elephant |
| te.animal.rabbit | needs native-speaker review | కుందేలు | rabbit |
| te.animal.owl | needs native-speaker review | గుడ్లగూబ | owl |
| te.animal.turtle | needs native-speaker review | తాబేలు | turtle |
| te.animal.cat | needs native-speaker review | పిల్లి | cat |
| te.colour.red | needs native-speaker review | ఎరుపు | red |
| te.colour.orange | needs native-speaker review | నారింజ | orange |
| te.colour.yellow | needs native-speaker review | పసుపు | yellow |
| te.colour.green | needs native-speaker review | ఆకుపచ్చ | green |
| te.colour.teal | needs native-speaker review | నీలి-ఆకుపచ్చ | teal |
| te.colour.blue | needs native-speaker review | నీలం | blue |
| te.colour.purple | needs native-speaker review | ఊదా | purple |
| te.colour.pink | needs native-speaker review | గులాబీ | pink |

## Hindi (50 strings)

| ID | Status | Translation (template) | English meaning |
| --- | --- | --- | --- |
| hi.kindness.title | needs native-speaker review | {name} और दया की पतंग | {name} and the Kindness Kite |
| hi.kindness.p1 | needs native-speaker review | {city} नाम के शहर में {name} नाम {p:की एक बच्ची रहती थी\|का एक बच्चा रहता था\|के एक नन्हे दोस्त रहते थे}। {p:उसे\|उसे\|उन्हें} सबसे ज़्यादा {colour} रंग से प्यार था। | In the town of {city} there lived a child called {name}. {They} loved the colour {colour} more than any other colour in the world. |
| hi.kindness.p2 | needs native-speaker review | एक हवादार सुबह, {name} ने गेट के पास एक {a:नन्हे\|नन्ही} {animalObl} को उदास {a:बैठे\|बैठी} देखा। {animalObl} की {colour} रंग की पतंग एक ऊँचे पेड़ में अटक गई थी। | One windy morning, {name} found a little {animal} sitting by the gate, looking very sad. Its {colour} kite was stuck high in a tall tree. |
| hi.kindness.p3 | needs native-speaker review | "चिंता मत करो," {name} ने कहा। {p:वह पंजों के बल खड़ी हुई\|वह पंजों के बल खड़ा हुआ\|वे पंजों के बल खड़े हुए} और धीरे से डाल हिलाई, तो पतंग तैरती हुई नीचे आ गई। | "Don't worry," said {name}. {They} stood on tiptoe and gently shook the branch, until the kite floated softly down. |
| hi.kindness.p4 | needs native-speaker review | {animal} {a:खुशी से झूम उठा\|खुशी से झूम उठी}। "धन्यवाद! क्या तुम {p:मेरी दोस्त बनोगी\|मेरे दोस्त बनोगे\|मेरे दोस्त बनोगे}?" {name} ने हाँ में सिर हिलाया, और दोनों दोस्त साथ-साथ दौड़ पड़े। | The {animal} smiled from ear to ear. "Thank you! Will you be my friend?" {name} nodded, and the two new friends ran off together. |
| hi.kindness.p5 | needs native-speaker review | बाज़ार में सोमू दादा की टोकरी पलट गई और आम चारों तरफ़ लुढ़क गए। {name} और {animalObl} ने मिलकर एक-एक आम उठा लिया। | At the market, Grandpa Somu's basket tipped over, and mangoes rolled everywhere. {name} and the {animal} picked up every single one. |
| hi.kindness.p6 | needs native-speaker review | सोमू दादा ने हर दोस्त को एक आम दिया। "दया आम की गुठली जैसी होती है," दादा बोले। "इसे बो दो, तो यह बढ़ती ही जाती है।" | Grandpa Somu gave each friend a mango. "Kindness is like a mango seed," Grandpa said. "Plant it, and it grows and grows." |
| hi.kindness.p7 | needs native-speaker review | अगले दिन स्कूल में {name} ने एक नए बच्चे को अकेले खड़े देखा। {name} को गेट {a:वाला\|वाली} {animal} {a:याद आया\|याद आई}, और {p:वह नमस्ते कहने पास चली गई\|वह नमस्ते कहने पास चला गया\|वे नमस्ते कहने पास चले गए}। | The next day at school, {name} saw a new child standing all alone. {name} remembered the {animal} by the gate, and went over to say hello. |
| hi.kindness.p8 | needs native-speaker review | जल्दी ही नया दोस्त, {animal} और {name} स्कूल के बगीचे में बीज बो रहे थे, और नरम मिट्टी की गुदगुदी पर खिलखिला रहे थे। | Soon the new friend, the {animal} and {name} were planting seeds in the school garden, giggling as the soft soil tickled every finger. |
| hi.kindness.p9 | needs native-speaker review | उस शाम पूरा {city} पहाड़ी पर पतंगें उड़ा रहा था। आसमान रंगों से भर गया, और {colour} रंग की पतंग सबसे ऊँची उड़ी। | That evening, everyone in {city} flew kites on the hill. The sky filled with colours, and the {colour} kite flew highest of all. |
| hi.kindness.p10 | needs native-speaker review | सोते समय {name} ने तकिया गले से लगाया और मुस्कुराते हुए आँखें बंद कर लीं। दयालु बनकर {p:उसका\|उसका\|उनका} दिल आसमान की पतंग जैसा चमक उठा। | At bedtime, {name} hugged {their} pillow and smiled. {They} {was} sleepy and happy, and {their} heart felt as bright as a kite in the sky. |
| hi.courage.title | needs native-speaker review | {name} और नदी के पत्थर | {name} and the Stepping Stones |
| hi.courage.p1 | needs native-speaker review | {name} {city} में {colour} रंग के दरवाज़े वाले घर में {p:रहती थी\|रहता था\|रहते थे}। {p:वह कई बातों में बहादुर थी\|वह कई बातों में बहादुर था\|वे कई बातों में बहादुर थे}, पर नदी के बड़े-बड़े पत्थरों पर चलने से डर लगता था। | {name} lived in {city}, in a house with a {colour} door. {They} {was} brave about many things, but not about the big stepping stones across the river. |
| hi.courage.p2 | needs native-speaker review | एक दोपहर, नदी के उस पार से एक {a:नन्हे\|नन्ही} {animalObl} ने पुकारा। "मदद करो, प्लीज़! मेरी लालटेन बुझ गई है, और मुझे घर का रास्ता नहीं मिल रहा!" | One afternoon, a little {animal} called from the other side of the river. "Help, please! My lantern has gone out, and I can't find my way home!" |
| hi.courage.p3 | needs native-speaker review | {name} के घुटने काँपने लगे। पत्थर फिसलन भरे लग रहे थे, और पानी कल-कल-कल बह रहा था। | {name}'s knees felt wobbly. The stones looked slippery, and the water went gurgle, gurgle, gurgle. |
| hi.courage.p4 | needs native-speaker review | {name} ने धीरे से गहरी साँस ली, अंदर और बाहर, ठीक वैसे ही जैसे पारी दादी ने {p:उसे\|उसे\|उन्हें} सिखाया था। | {name} took a slow, deep breath, in and out, just the way Grandma Pari had shown {them}. |
| hi.courage.p5 | needs native-speaker review | एक पत्थर। दो पत्थर। तीन पत्थर! क़दम-दर-क़दम, सँभलकर, {name} ने पूरी नदी पार कर ली। | One stone. Two stones. Three stones! Step by careful step, {name} crossed the whole river. |
| hi.courage.p6 | needs native-speaker review | "{p:तुम आ गईं\|तुम आ गए\|तुम आ गए}!" {animalObl} ने खुशी से कहा। {name} ने हाथ बढ़ाया, और सूरज ढलते-ढलते दोनों दोस्त साथ मिलकर पहाड़ी पर चढ़ने लगे। | "You came!" cheered the {animal}. {name} held out a hand, and the two friends climbed the hill together as the sun went down. |
| hi.courage.p7 | needs native-speaker review | अँधेरा हो गया, पर {name} ने ऊपर देखा। तारे नन्ही लालटेनों की तरह टिमटिमाकर रास्ता दिखा रहे थे। | It grew dark, but {name} looked up. The stars were twinkling like tiny lanterns, lighting the path. |
| hi.courage.p8 | needs native-speaker review | आख़िरकार {colour} रंग के फाटक के पीछे जगमगाता {animalObl} का प्यारा घर दिखाई दिया। | At last, the {animal}'s cosy home appeared, glowing warmly behind a {colour} gate. |
| hi.courage.p9 | needs native-speaker review | "तुम बहुत बहादुर हो," {animalObl} ने कहा। "बहादुर होने का मतलब यह नहीं कि कभी डर न लगे," {name} ने कहा, "इसका मतलब है, फिर भी कोशिश करना।" | "You were so brave," said the {animal}. "Being brave doesn't mean you're never scared," said {name}. "It means you try anyway." |
| hi.courage.p10 | needs native-speaker review | उस रात {city} में {name} कंबल ओढ़कर चैन से {p:सो गई\|सो गया\|सो गए}। {p:उसका\|उसका\|उनका} मन पहाड़ी जितना ऊँचा और तारों जितना उजला था। | That night in {city}, {name} snuggled under {their} blanket, feeling as tall as the hill and as bright as the stars. |
| hi.sharing.title | needs native-speaker review | {name} और रंगों का इंद्रधनुषी डिब्बा | {name} and the Rainbow Paint Box |
| hi.sharing.p1 | needs native-speaker review | {city} में {name} के पास रंगों का एक नया डिब्बा था। {p:उसे\|उसे\|उन्हें} डिब्बे के {colour} रंग से सबसे ज़्यादा प्यार था। | In {city}, {name} had a brand-new box of paints. The {colour} paint was {their} very favourite. |
| hi.sharing.p2 | needs native-speaker review | {name} रंग लेकर पार्क {p:चली गई\|चला गया\|चले गए}, जहाँ एक {a:नन्हा\|नन्ही} {animal} कोरे काग़ज़ को देखकर {a:आह भर रहा था\|आह भर रही थी}। | {name} carried the paints to the park, where a little {animal} was staring at a blank sheet of paper with a big sigh. |
| hi.sharing.p3 | needs native-speaker review | "काश मैं इंद्रधनुष बना {a:पाता\|पाती}," {animalObl} ने कहा, "पर मेरे पास तो एक भी रंग नहीं है।" | "I wish I could paint a rainbow," said the {animal}, "but I don't have any paints at all." |
| hi.sharing.p4 | needs native-speaker review | {name} ने चमकते डिब्बे को देखा। बाँटना थोड़ा मुश्किल लगा। फिर {p:उसने\|उसने\|उन्होंने} ढक्कन खोला और कहा, "चलो, साथ मिलकर रंग भरते हैं!" | {name} looked at the shiny box. Sharing felt a little bit hard. Then {they} opened the lid and said, "Let's paint together!" |
| hi.sharing.p5 | needs native-speaker review | सर्र-सर्र चले ब्रश! {animalObl} ने एक बड़ा गोल सूरज बनाया, और {name} ने सूरज के पास {colour} रंग की नदी बनाई। | Swish, swish went the brushes! The {animal} painted a big round sun, and {name} painted a {colour} river right beside it. |
| hi.sharing.p6 | needs native-speaker review | और दोस्त देखने आए: एक पिल्ला, बत्तख़ के दो बच्चे और एक शर्मीली गिलहरी। जल्दी ही सबके पास बाँटने के लिए एक-एक ब्रश था। | More friends came to look: a puppy, two ducklings and a shy squirrel. Soon everyone had a brush to share. |
| hi.sharing.p7 | needs native-speaker review | जब {colour} रंग की शीशी ख़ाली होने लगी, तो {name} ने रंग में थोड़ा पानी मिला दिया, ताकि सबके लिए काफ़ी हो जाए। | When the {colour} paint began to run low, {name} mixed in a little water, so there was enough for everyone. |
| hi.sharing.p8 | needs native-speaker review | फिर खाने का समय हुआ। {animalObl} के पास बेर थे और {name} के पास गरम रोटियाँ। सबने तब तक बाँटा, जब तक हर थाली भर न गई। | Then it was time for lunch. The {animal} had berries and {name} had warm rotis, and everyone shared until every plate was full. |
| hi.sharing.p9 | needs native-speaker review | दोस्तों ने बड़ी पेंटिंग पुराने पेड़ पर टाँग दी, ताकि पूरा {city} देख सके। यह शहर की सबसे चमकीली तस्वीर थी। | The friends hung the giant painting on the old tree for all of {city} to see. It was the brightest picture in town. |
| hi.sharing.p10 | needs native-speaker review | सोते समय {name} का रंगों का डिब्बा लगभग ख़ाली था, पर {p:उसका\|उसका\|उनका} दिल भरा हुआ था। {name} ने सोचा, बाँटने से अच्छी चीज़ें बढ़ती हैं। | At bedtime, {name}'s paint box was nearly empty, but {their} heart was full. Sharing, {name} decided, makes good things grow. |
| hi.ui.coverSubtitle | needs native-speaker review | {age} साल {p:की\|के\|के} {name} के लिए ख़ास कहानी | A story made for {name}, age {age} |
| hi.ui.theEnd | needs native-speaker review | समाप्त | The end |
| hi.ui.draftLabel | needs native-speaker review | मसौदा अनुवाद | Draft translation |
| hi.animal.fox | needs native-speaker review | लोमड़ी | fox (grammatical gender: feminine) |
| hi.animal.elephant | needs native-speaker review | हाथी | elephant (grammatical gender: masculine) |
| hi.animal.rabbit | needs native-speaker review | खरगोश | rabbit (grammatical gender: masculine) |
| hi.animal.owl | needs native-speaker review | उल्लू | owl (grammatical gender: masculine) |
| hi.animal.turtle | needs native-speaker review | कछुआ | turtle (grammatical gender: masculine; oblique कछुए) |
| hi.animal.cat | needs native-speaker review | बिल्ली | cat (grammatical gender: feminine) |
| hi.colour.red | needs native-speaker review | लाल | red (oblique form, used before रंग) |
| hi.colour.orange | needs native-speaker review | नारंगी | orange (oblique form, used before रंग) |
| hi.colour.yellow | needs native-speaker review | पीले | yellow (oblique form, used before रंग) |
| hi.colour.green | needs native-speaker review | हरे | green (oblique form, used before रंग) |
| hi.colour.teal | needs native-speaker review | फ़िरोज़ी | teal (oblique form, used before रंग) |
| hi.colour.blue | needs native-speaker review | नीले | blue (oblique form, used before रंग) |
| hi.colour.purple | needs native-speaker review | बैंगनी | purple (oblique form, used before रंग) |
| hi.colour.pink | needs native-speaker review | गुलाबी | pink (oblique form, used before रंग) |
