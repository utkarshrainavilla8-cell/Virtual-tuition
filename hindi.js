// Hindi + English mix. Hindi is in Devanagari so the phone's Hindi voice says it properly; physics terms stay in English.
let LANG = 'hi';
const T = (en, hi) => LANG === 'hi' ? hi : en;
const HI = {
// [notes explanation, everyday example, step by step, watch it happen]
ways: {
charge: [
"Charge, matter की एक basic property है। Charge की वजह से दो bodies एक दूसरे को attract या repel कर सकती हैं। कोई charge क्या produce करेगा, यह उसकी motion पर depend करता है। Rest पर रखा charge सिर्फ़ electric field बनाता है। Constant velocity से चलता charge electric field और magnetic field दोनों बनाता है। Accelerate होता charge electromagnetic waves भी निकालता है। इस chapter में हम rest वाले charges पढ़ते हैं, और इस study को electrostatics कहते हैं।",
"झील में एक नाव के बारे में सोचिए। खड़ी नाव बस वहीं रहती है। लगातार चलती नाव अपने पीछे एक steady निशान छोड़ती है। आगे पीछे हिलाई गई नाव दूर तक लहरें भेजती है। इसी तरह, जिस charge को हिलाया जाए वह waves भेजता है, जैसे radio waves और light।",
"Step one: charge वह चीज़ है जो electrons और protons जैसे particles के पास होती है। Step two: अगर charge हिल नहीं रहा, तो उसके आसपास सिर्फ़ electric field होता है। Step three: अगर वह steady velocity से चले, तो magnetic field भी आ जाता है। Step four: अगर उसकी velocity बदले, तो वह electromagnetic waves भेजता है। Electrostatics सिर्फ़ step two की बात करता है।",
"Board को देखिए। पहले charge rest पर है, और आपको सिर्फ़ electric field lines दिखती हैं। अब वह steady चलता है, और magnetic field के circles आ जाते हैं। आख़िर में वह oscillate करता है, और rings बाहर की तरफ़ जाती हैं। ये rings ही electromagnetic waves हैं।"],
types: [
"Charge दो तरह के होते हैं, positive और negative। Positive charge की electric field lines हर direction में radially outward निकलती हैं। कोई body positive तब होती है जब वह electrons खो देती है, इसलिए उसे electron deficient कहते हैं। Negative charge में field lines radially inward आती हैं। Body negative तब होती है जब उसे extra electrons मिलते हैं, यानी उसके पास excess electrons हैं। Charging में सिर्फ़ electrons एक body से दूसरी body में जाते हैं।",
"एक fountain और एक drain के बारे में सोचिए। Positive charge fountain जैसा है, जिससे पानी चारों तरफ़ बाहर निकलता है। Negative charge drain जैसा है, जिसमें पानी चारों तरफ़ से अंदर आता है। Field lines सच में पानी नहीं हैं, पर directions मिलती हैं।",
"Neutral atom में protons और electrons बराबर होते हैं। दो electrons निकाल दीजिए, तो दो protons बिना partner के रह जाते हैं। इसलिए body positive हो गई। अब उल्टा, neutral atom में दो electrons जोड़ दीजिए। अब दो extra electrons हैं, इसलिए वह negative है।",
"Board पर नीले electrons को देखिए। जब electrons निकलते हैं, charge positive हो जाता है और arrows बाहर की तरफ़ होते हैं। बराबर numbers हों तो कोई net charge नहीं होता और कोई field lines नहीं होतीं। जब extra electrons आते हैं, charge negative हो जाता है और arrows अंदर की तरफ़ होते हैं।"],
properties: [
"Charge की पाँच important properties हैं। पहली, charge additive है। किसी system का total charge सारे charges का उनके sign के साथ algebraic sum होता है। दूसरी, charge conserved रहता है। Charge न बनाया जा सकता है न ख़त्म, सिर्फ़ एक body से दूसरी में भेजा जा सकता है। तीसरी, charge quantised है। हर charge, e का पूरा number गुना होता है, जहाँ e है one point six into ten to the power minus nineteen coulomb। चौथी, like charges repel करते हैं और unlike charges attract करते हैं। पाँचवीं, charge invariant है, यानी speed बदलने से उसकी value नहीं बदलती।",
"पैसों के बारे में सोचिए। आपके पास पाँच रुपये हैं और आपको दो रुपये देने हैं, तो total तीन रुपये हुआ। यह additivity है। आप दोस्त को एक रुपया दें, तो दोनों के पास मिलाकर पैसे उतने ही रहते हैं। यह conservation है। आप सबसे छोटे सिक्के से कम नहीं दे सकते, वैसे ही charge एक e से कम नहीं हो सकता। यह quantisation है।",
"Additive मतलब sign के साथ जोड़ो, तो plus पाँच और minus दो मिलकर plus तीन होते हैं। Conserved मतलब पहले का total बाद के total के बराबर। Quantised मतलब एक electron या दो electrons हो सकते हैं, पर डेढ़ कभी नहीं। Like signs दूर धकेलते हैं और unlike signs पास खींचते हैं। Invariant मतलब तेज़ electron और धीमे electron का charge same होता है।",
"हर tab को बारी बारी से देखिए। पहले में charges जुड़ते हैं। दूसरे में electrons इधर उधर जाते हैं पर total fixed रहता है। तीसरे में पूरे electrons गिने जाते हैं। चौथे में दो balls एक दूसरे को दूर धकेलती हैं। पाँचवें में तेज़ चलता charge भी same value रखता है।"],
materials: [
"Materials तीन तरह के होते हैं। Conductors, जैसे silver और copper, में बहुत सारे free electrons होते हैं, इसलिए charge आसानी से बहता है। Insulators, जैसे wood और plastic, में लगभग कोई free electron नहीं होता, इसलिए charge जहाँ रखो वहीं रहता है। Semiconductors, जैसे silicon और germanium, इन दोनों के बीच में होते हैं। इनमें electrons का flow control किया जा सकता है, इसीलिए computer chips इनसे बनती हैं।",
"स्कूल के students के बारे में सोचिए। Conductor में वे खुले playground में हैं और कहीं भी भाग सकते हैं। Insulator में उन्हें अपनी bench पर ही बैठना है। Semiconductor में एक gate है, और आप तय करते हैं कि कितने निकलें।",
"Free electrons वे electrons हैं जो किसी एक atom से बँधे नहीं होते। बहुत सारे free electrons मतलब conductor। लगभग कोई नहीं मतलब insulator। थोड़े से, जिनकी गिनती आप बदल सकते हैं, मतलब semiconductor।",
"अब electric field on कर दिया गया है। ऊपर वाली bar में electrons लगातार drift करते हैं। बीच वाली bar में वे अपनी जगह पर ही हिलते हैं। नीचे वाली bar में कुछ electrons चलते हैं। Temperature बढ़ने पर और ज़्यादा electrons चलने लगते हैं।"],
friction: [
"Friction से charging में दो bodies को आपस में रगड़ा जाता है। उनके molecules बहुत पास आ जाते हैं, इसलिए electrons एक substance से दूसरे पर जा सकते हैं। जो body electrons खोती है वह positive हो जाती है, और जो electrons पाती है वह negative। जैसे, glass rod को silk से रगड़ने पर glass positive और silk negative हो जाता है। दोनों charges बराबर और opposite होते हैं।",
"आपने यह देखा होगा। सूखे बालों में plastic की कंघी रगड़िए, और वह कागज़ के छोटे टुकड़े उठा लेती है। Electrons आपके बालों से कंघी पर चले गए। इसलिए कंघी negative और आपके बाल positive हो गए।",
"दो neutral bodies से शुरू करें। उन्हें आपस में रगड़ें। कुछ electrons एक से दूसरी पर चले जाते हैं। देने वाली body में electrons कम पड़ गए, इसलिए वह positive है। लेने वाली के पास extra electrons हैं, इसलिए वह negative है। दोनों charges जोड़ें तो अभी भी zero मिलता है।",
"नीले dots को देखिए, ये electrons हैं। कपड़ा रगड़ता है तो ये glass rod छोड़कर silk पर बैठ जाते हैं। Rod पर बचे हर plus sign के लिए कपड़े पर एक electron है।"],
induction: [
"Induction में neutral conductor को charged body से बिना छुए charge किया जाता है। Insulating stands पर दो neutral metal spheres रखिए, जो एक दूसरे को छू रहे हों। Right वाले sphere के पास positive rod लाइए। Electrons rod की तरफ़ खिंचते हैं, इसलिए right sphere negative और left वाला positive हो जाता है। अब rod को वहीं रखते हुए spheres को अलग कीजिए। फिर rod हटा दीजिए। दोनों spheres पर opposite charges बने रहते हैं।",
"Playground में बच्चे और एक ice cream की गाड़ी सोचिए। गाड़ी एक तरफ़ आती है तो बच्चे उस तरफ़ भागते हैं, भले ही किसी ने उन्हें छुआ नहीं। गाड़ी charged rod है और बच्चे electrons हैं। अब बीच में gate बंद कर दें, तो गाड़ी जाने के बाद भी हर हिस्से में उतने ही बच्चे रहते हैं।",
"One: दो neutral spheres एक दूसरे को छूते हैं। Two: positive rod को पास लाइए, पर छुइए मत। Three: electrons rod के पास वाली side पर आ जाते हैं। Four: spheres को अलग कीजिए। Five: rod हटा लीजिए। पास वाला sphere negative और दूर वाला positive रहता है।",
"अपने notes की चारों figures को चलते हुए देखिए। Rod आने पर signs पर ध्यान दीजिए। फिर spheres को अलग होते देखिए, और देखिए कि rod हटने के बाद भी charges बने रहते हैं।"],
conduction: [
"Conduction, जिसे charging by contact भी कहते हैं, में charged body दूसरी body को सीधे छूती है। Charge एक से दूसरी में बहता है, और दोनों पर same type का charge आ जाता है। दो identical metal spheres में total charge बराबर बँटता है। जैसे, छह coulomb वाला sphere दो coulomb वाले sphere को छूता है। Total आठ coulomb है, इसलिए हर एक को चार coulomb मिलते हैं।",
"दो एक जैसी टंकियाँ सोचिए जो नीचे एक pipe से जुड़ी हैं। एक में छह बाल्टी पानी है और दूसरी में दो। Pipe खोलिए, और दोनों चार पर आ जाती हैं। Identical spheres भी charge ऐसे ही बाँटते हैं।",
"Step one, दोनों charges को sign के साथ जोड़िए। Step two, दो से divide कीजिए, क्योंकि spheres identical हैं। Step three, यही हर sphere का charge है। Sign का ध्यान रखिए। जैसे, plus छह और minus दो से हर एक पर plus दो आता है।",
"Spheres को पास आते देखिए। छूते समय charge एक से दूसरे में जाता है। फिर वे बराबर values के साथ अलग होते हैं। आप दोनों values बदलकर फिर से Touch दबा सकते हैं।"],
coulomb: [
"Coulomb's law दो point charges के बीच का force बताता है। Force दोनों charges के product के directly proportional, और उनके बीच की दूरी के square के inversely proportional होता है। यह दोनों को जोड़ने वाली line पर लगता है। Vacuum में F बराबर k q one q two by r squared होता है, जहाँ k है nine into ten to the power nine। किसी medium में force को dielectric constant से divide करते हैं। Vector form में पहले charge पर force, दूसरे पर लगे force के बराबर और opposite होता है।",
"एक lamp की रोशनी के बारे में सोचिए। दोगुनी दूरी पर वही रोशनी चार गुना area पर फैलती है, इसलिए चार गुना कम लगती है। Distance double होने पर electric force भी एक चौथाई रह जाता है। और एक charge को double करें, तो force double हो जाता है।",
"Step one, दोनों charges को multiply कीजिए। Step two, distance के square से divide कीजिए। Step three, nine into ten to the power nine से multiply कीजिए, coulomb और metre लेकर। Charges के sign same हों तो वे दूर धकेलते हैं। Sign अलग हों तो पास खींचते हैं। पानी में answer को eighty से divide कीजिए।",
"Distance को eighty centimetre से forty होते देखिए। Distance आधी हुई, इसलिए arrows चार गुना लंबे हो जाते हैं। दोनों arrows हमेशा बराबर रहते हैं, चाहे एक charge बड़ा हो।"],
superposition: [
"जब बहुत सारे charges हों, तो एक charge पर total force बाकी सब charges के forces का vector sum होता है। हर force को Coulomb's law से निकालते हैं, जैसे बाकी charges हैं ही नहीं। फिर उन्हें vectors की तरह जोड़ते हैं, size और direction दोनों के साथ। यही principle of superposition है।",
"सोचिए दो दोस्त रस्सी से एक box खींच रहे हैं। एक east की तरफ़ खींचता है और दूसरा north की तरफ़। Box north east की तरफ़ जाता है। हर दोस्त ऐसे खींचता है जैसे दूसरा है ही नहीं, और box total के हिसाब से चलता है।",
"Step one, charge one पर charge two का force बनाइए। Step two, charge three का force बनाइए। Step three, दूसरे arrow को पहले की नोक पर रख दीजिए। Step four, शुरू से आख़िरी नोक तक का arrow ही net force है।",
"Charge three को charge one के चारों तरफ़ घूमते देखिए। दोनों पतले arrows और मोटा resultant साथ साथ बदलते हैं। Dashed lines दिखाती हैं कि दोनों arrows कैसे जोड़े गए।"],
square: [
"यह रहा numerical। एक square के कोनों पर चार charges हैं, और centre में plus q charge है। A और B पर plus q है, जबकि C और D पर minus q। चारों कोने centre से बराबर दूरी पर हैं, इसलिए चारों forces का size same है। A centre charge को C की तरफ़ धकेलता है, और C भी उसे C की तरफ़ खींचता है। B उसे D की तरफ़ धकेलता है, और D उसे D की तरफ़ खींचता है। तो C की तरफ़ दो F और D की तरफ़ दो F हैं, ninety degree पर। Resultant है two root two F, सीधा नीचे, side D C की तरफ़।",
"सोचिए आप कमरे के बीच में खड़े हैं। कोने A पर खड़ा दोस्त आपको C की तरफ़ धकेलता है। C पर खड़ा दोस्त भी आपको C की तरफ़ खींचता है। B और D भी यही करते हैं, D की तरफ़। आप C और D की तरफ़ बराबर खिंचते हैं, इसलिए दोनों के बीच से सीधे नीचे जाते हैं।",
"Step one, कोने से centre की दूरी है a by root two। Step two, एक force है two k q squared by a squared। Step three, हर direction mark कीजिए, positive कोने के लिए repel और negative के लिए attract। Step four, हर diagonal के दोनों arrows जोड़िए। Step five, दोनों diagonals को Pythagoras से जोड़िए।",
"Charges को एक एक करके रखते हुए देखिए। हर एक के बाद उसका force arrow आता है और resultant बदलता है। जब चारों रख दिए जाते हैं, तो resultant सीधा नीचे होता है।"],
field: [
"Electric field किसी charge के आसपास की वह जगह है जहाँ दूसरे charge पर force लगेगा। किसी point पर field intensity, वहाँ रखे unit positive test charge पर लगने वाला force है। यह vector है, और force की direction में होता है। Point charge Q के लिए E बराबर k Q by r squared। वहाँ रखे charge q पर force F बराबर q E लगता है। Field की SI unit है newton per coulomb।",
"अलाव की गर्मी के बारे में सोचिए। कोई पास न खड़ा हो, तब भी गर्मी वहाँ होती है। आप अंदर जाते हैं तो महसूस होती है, और दूर जाने पर कम हो जाती है। Charge के आसपास field मौजूद रहता है, और test charge उसे महसूस करता है।",
"किसी point पर एक छोटा positive test charge रखिए। उस पर लगने वाला force नापिए। Force को test charge से divide कीजिए। यही उस point का field है। Force की direction ही field की direction है।",
"Test charge को घूमते और दूर जाते देखिए। Arrow हमेशा source charge से आने वाली line पर रहता है। दूर जाने पर arrow छोटा होता है, और पास आने पर लंबा।"],
fieldlines: [
"Electric field line एक imaginary curve है जिसका किसी भी point पर tangent, वहाँ के net field की direction बताता है। Board पर positive charge रखिए, और lines radially outward जाती हैं। अब negative charge रखिए, और lines मुड़कर उसमें घुस जाती हैं। Field lines positive charge से शुरू होकर negative charge पर ख़त्म होती हैं। अकेले charge के लिए वे infinity पर शुरू या ख़त्म होती हैं। Charge free region में वे continuous curves होती हैं। वे कभी closed loop नहीं बनातीं, और दो lines कभी cross नहीं करतीं।",
"Magnet के आसपास लोहे के बुरादे के बारे में सोचिए, जो एक pattern दिखाते हैं जो वरना नहीं दिखता। Field lines भी उसी तरह electric field की picture हैं। जहाँ lines घनी हैं, वहाँ field strong है। जहाँ lines दूर दूर हैं, वहाँ field weak है।",
"One, lines plus से निकलती हैं और minus में जाती हैं। Two, arrow बताता है कि positive test charge किस तरफ़ धकेला जाएगा। Three, दो lines cross नहीं कर सकतीं, क्योंकि एक point पर field की दो directions नहीं हो सकतीं। Four, electrostatics में lines closed loop नहीं बनातीं।",
"Board साफ़ कर दिया गया है। पहले positive charge रखा जाता है, और lines बाहर फैलती हैं। अब negative charge रखा जाता है, और lines उसकी तरफ़ मुड़ती हैं। फिर उसे positive कर दिया जाता है, और दोनों की lines एक दूसरे से दूर हट जाती हैं।"],
dipole: [
"Electric dipole दो बराबर और opposite charges का pair है जिनके बीच छोटी दूरी है, जिसे two l लिखते हैं। इसकी strength dipole moment p से नापी जाती है। p बराबर होता है किसी एक charge गुना दोनों के बीच की दूरी। Dipole moment एक vector है, और यह negative charge से positive charge की तरफ़ होता है। इसकी SI unit coulomb metre है। Dipole का total charge zero होता है, पर उसका field zero नहीं होता।",
"एक छोटे bar magnet के दो opposite सिरे सोचिए। Dipole इसका electric version है, एक plus सिरा और एक minus सिरा। पानी का molecule dipole का एक real example है।",
"Plus q और minus q लीजिए। उन्हें थोड़ी दूरी पर रखिए। q को उस दूरी से multiply कीजिए, यही p है। इसका arrow minus से plus की तरफ़ बनाइए। ध्यान दीजिए कि बीच की field lines उल्टी तरफ़ चलती हैं, plus से minus की ओर।",
"दोनों charges को दूर और पास होते देखिए। दूरी बढ़ने पर p का arrow बड़ा होता है। जब charges बहुत पास आते हैं, तो दूर का field बहुत कमज़ोर हो जाता है।"],
axial: [
"Dipole का axis वह line है जो दोनों charges से होकर जाती है। Axis पर एक point P लीजिए, centre से r दूरी पर। P, plus q के पास है, r minus l दूरी पर, और minus q से दूर, r plus l पर। इसलिए plus q का field बड़ा होता है। दोनों fields opposite हैं, इसलिए हम घटाते हैं। Short dipole के लिए E बराबर two k p by r cube, p की direction में।",
"दो असमान खिलाड़ियों के बीच रस्साकशी सोचिए। पास वाला charge ज़्यादा ज़ोर से धकेलता है, दूर वाला कम ज़ोर से खींचता है। Point P को सिर्फ़ difference महसूस होता है, और पास वाला charge जीत जाता है।",
"Step one, plus q का field लिखिए, दूरी r minus l लेकर। Step two, minus q का field लिखिए, r plus l लेकर। Step three, पहले में से दूसरा घटाइए। Step four, जब r, l से बहुत बड़ा हो, तो l squared को छोड़ दीजिए। बचता है two k p by r cube।",
"Point P को dipole से दूर जाते देखिए। दोनों arrows छोटे होते हैं, और उनका difference भी। बहुत दूर, exact value और short dipole formula लगभग बराबर हो जाते हैं।"],
equator: [
"Perpendicular bisector को equatorial line भी कहते हैं। इस पर कोई point P दोनों charges से बराबर दूरी पर होता है, जो है root of r squared plus l squared। इसलिए दोनों fields का size बराबर है। उनके perpendicular components एक दूसरे को cancel कर देते हैं। Dipole के parallel वाले components जुड़ जाते हैं। Net field है two E cos theta। Short dipole के लिए यह k p by r cube है, p के opposite। यह उसी दूरी पर axial field का आधा है।",
"दो दोस्त आपको बराबर ज़ोर से खींचते हैं, एक ऊपर left की तरफ़, दूसरा नीचे left की तरफ़। ऊपर और नीचे का खिंचाव cancel हो जाता है। दोनों का left वाला खिंचाव बचता है। इसलिए आप सिर्फ़ left जाते हैं, यानी plus side से minus side की ओर।",
"Step one, दोनों दूरियाँ बराबर हैं, इसलिए दोनों fields बराबर हैं। Step two, हर field को दो हिस्सों में तोड़िए। Step three, ऊपर और नीचे वाले हिस्से cancel हो जाते हैं। Step four, sideways हिस्से जुड़कर two E cos theta देते हैं। Step five, cos theta है l divided by charge तक की दूरी।",
"Dashed हिस्सों को देखिए। Vertical वाले बराबर और opposite हैं, इसलिए ग़ायब हो जाते हैं। Horizontal वाले मिलकर resultant बनाते हैं, जो plus से minus की तरफ़ है।"],
particle: [
"Electric field E में charge q पर force F बराबर q E लगता है। Newton के second law से force, mass times acceleration के भी बराबर है। इसलिए acceleration है q E by m। Positive charge field की direction में accelerate करता है, और negative charge उल्टी तरफ़। Neutral particle पर कोई असर नहीं होता। Electron, proton से बहुत हल्का है, इसलिए उसका acceleration बहुत ज़्यादा है।",
"यह gravity में गिरती ball जैसा है। Gravity mass को खींचती है, और electric field charge को धकेलता है। फ़र्क यह है कि charge के दो sign होते हैं, इसलिए कुछ particles आगे जाते हैं और कुछ पीछे।",
"Step one, force निकालिए, q times E। Step two, force को mass से divide कीजिए, यही acceleration है। Step three, motion की equations लगाइए, जैसे s बराबर half a t squared।",
"तीनों particles को release होते देखिए। Proton field की direction में चलता है। Electron field के उल्टी तरफ़ चलता है, और बहुत तेज़। Neutron बिल्कुल नहीं हिलता। Screen की speeds छोटी करके दिखाई गई हैं ताकि आप देख सकें।"],
torque: [
"एक dipole को uniform electric field में theta angle पर रखिए। Plus charge पर field की direction में force q E लगता है, और minus charge पर उतना ही force उल्टी तरफ़। Net force zero है, पर दोनों forces एक line पर नहीं लगते, इसलिए dipole घूमता है। Torque है force times perpendicular distance, जिससे p E sine theta मिलता है। Zero degree पर dipole stable equilibrium में है। One hundred and eighty degree पर unstable equilibrium में। Ninety degree पर torque maximum है, p E के बराबर।",
"दोनों हाथों से steering wheel घुमाने के बारे में सोचिए। एक हाथ ऊपर धकेलता है और दूसरा नीचे खींचता है। Wheel कहीं जाता नहीं, बस घूमता है। Dipole पर दोनों forces भी उसे ऐसे ही घुमाते हैं।",
"दोनों forces बराबर और opposite हैं, इसलिए dipole कहीं खिसकता नहीं। दोनों force lines के बीच की दूरी two l sine theta है। Force times दूरी है q E into two l sine theta। q into two l बराबर p है, इसलिए torque p E sine theta है।",
"Dipole को बड़े angle से छोड़ते हुए देखिए। वह झूलकर field की direction में रुक जाता है, यही stable equilibrium है। जब वह field के बिल्कुल उल्टा हो तो रुका रह सकता है, पर ज़रा सा धक्का उसे घुमा देता है।"],
density: [
"अक्सर charge किसी body पर लगातार फैला होता है, तब हम charge density use करते हैं। Wire के लिए linear charge density lambda, यानी charge per unit length। Surface के लिए surface charge density sigma, यानी charge per unit area। Volume के अंदर volume charge density rho, यानी charge per unit volume।",
"लोगों को गिनने के बारे में सोचिए। Line में आप पूछते हैं, per metre कितने। मैदान में, per square metre कितने। ऊँची building में, per cubic metre कितने। Charge भी इन्हीं तीन तरीकों से नापा जाता है।",
"पहले shape देखिए। Line है तो charge को length से divide कीजिए। Sheet है तो area से divide कीजिए। Solid है तो volume से divide कीजिए।",
"उसी charge को लंबे wire पर फैलते देखिए। Dots दूर दूर हो जाते हैं, इसलिए lambda कम हो जाता है। फिर यही idea sheet और block पर देखिए।"],
ring: [
"Radius R का एक ring लीजिए जिस पर charge Q बराबर फैला है। Centre पर opposite टुकड़ों के fields cancel हो जाते हैं, इसलिए field zero है। Axis पर centre से x दूरी वाले point पर sideways हिस्से cancel होते हैं और सिर्फ़ axis वाले हिस्से जुड़ते हैं। Result है k Q x, divided by R squared plus x squared की power three by two। Ring से बहुत दूर वह point charge जैसा लगता है।",
"सोचिए दोस्त आपके चारों तरफ़ circle में खड़े होकर बराबर ज़ोर से धकेल रहे हैं। Centre पर धक्के cancel हो जाते हैं। अब circle के ऊपर सीधे चढ़िए। हर धक्के में एक ऊपर वाला हिस्सा है, और वे हिस्से जुड़ जाते हैं।",
"Centre पर ring के हर टुकड़े का ठीक सामने एक partner है, इसलिए वे cancel होते हैं। अब axis पर चलिए। Sideways हिस्से अभी भी cancel होते हैं, पर आगे वाले हिस्से जुड़ते हैं। बहुत दूर से पूरा ring charge Q का एक dot लगता है।",
"Point P को axis पर चलते देखिए। Field zero से शुरू होता है, R by root two पर maximum होता है, और फिर घटता है।"],
flux: [
"Electric flux यह बताता है कि किसी surface से कितनी field lines गुज़रती हैं। Flux बराबर E A cos theta, जहाँ theta, field और area vector के बीच का angle है। Area vector surface के perpendicular होता है। Theta zero हो तो flux maximum है, E A के बराबर। Theta ninety degree हो तो field सिर्फ़ surface के साथ साथ फिसलता है, इसलिए flux zero है। Theta one hundred and eighty degree हो तो field area vector के opposite है, और flux minus E A है।",
"बारिश में एक hoop पकड़ने के बारे में सोचिए। उसका मुँह बारिश की तरफ़ करें, तो सबसे ज़्यादा बूँदें गुज़रती हैं। उसे तिरछा करके किनारे पर कर दें, तो कोई बूँद नहीं गुज़रती। Hoop surface है और बारिश field है।",
"Surface से सीधा बाहर एक arrow बनाइए, यही area vector है। इस arrow और field के बीच का angle निकालिए। उसका cosine लेकर E और A से multiply कीजिए। Zero degree पर plus one, ninety पर zero, और one hundred and eighty पर minus one।",
"Disc को धीरे धीरे घूमते देखिए। उससे गुज़रने वाली चमकती field lines गिनिए। Ninety degree पर उनकी गिनती zero हो जाती है, और उसके बाद flux negative हो जाता है।"],
gauss: [
"Gauss theorem कहता है कि किसी closed surface से total electric flux, उसके अंदर के net charge divided by epsilon naught के बराबर होता है। सिर्फ़ surface के अंदर वाले charges गिने जाते हैं। बाहर का charge lines अंदर भेजता है और वे फिर बाहर निकल जाती हैं, इसलिए उसका total flux zero है। Surface की shape और size से answer नहीं बदलता। इस imaginary closed surface को Gaussian surface कहते हैं।",
"पानी के अंदर कुछ नलों के चारों तरफ़ एक बंद जाली सोचिए। जाली से बाहर बहने वाला पानी सिर्फ़ अंदर के नलों पर depend करता है। बाहर के नल का पानी एक तरफ़ से घुसकर दूसरी तरफ़ निकल जाता है, इसलिए total में कुछ नहीं जोड़ता।",
"एक closed surface सोचिए। सिर्फ़ उसके अंदर के charges देखिए। उन्हें sign के साथ जोड़िए। Epsilon naught से divide कीजिए। यही total flux है।",
"एक charge को surface के अंदर बाहर जाते देखिए। Flux तभी बदलता है जब charge boundary पार करता है। अंदर ही इधर उधर करने से कुछ नहीं बदलता।"],
cube: [
"Gauss theorem से, closed surface से total flux, अंदर के charge divided by epsilon naught के बराबर है। जब charge q cube के centre पर हो, तो पूरा charge अंदर है, इसलिए flux q by epsilon naught है, और छह faces में से हर एक को उसका छठा हिस्सा मिलता है। जब charge किसी face के centre पर हो, तो उसका आधा field ही cube में जाता है, इसलिए flux q by two epsilon naught है। Edge के बीच में चार cubes charge को बाँटते हैं, इसलिए flux q by four epsilon naught है। Corner पर आठ cubes बाँटते हैं, इसलिए flux q by eight epsilon naught है।",
"एक cake और कुछ tables सोचिए। अगर पूरा cake एक table पर है, तो उसे सारा मिलता है। अगर cake वहाँ है जहाँ दो tables मिलती हैं, तो हर एक को आधा। जहाँ चार tables मिलती हैं, वहाँ हर एक को चौथाई। जहाँ आठ डिब्बे एक कोने पर मिलते हैं, वहाँ हर एक को आठवाँ हिस्सा। Charge cake है और cubes tables हैं।",
"Step one, पूछिए कि charge को पूरा अंदर लेने के लिए कितने identical cubes चाहिए। Step two, centre के लिए एक cube, face के लिए दो, edge के लिए चार और corner के लिए आठ। Step three, symmetry से हर cube को बराबर हिस्सा मिलता है। Step four, q by epsilon naught को उस number से divide कीजिए।",
"Charge को बारी बारी से हर जगह जाते देखिए। चमकती lines वे हैं जो हमारे cube में जाती हैं। फिर पड़ोसी cubes आकर charge को चारों तरफ़ से घेर लेते हैं। Cubes गिनिए, और आपको fraction मिल जाएगा।"],
applications: [
"जब charge symmetrically फैला हो, तो Gauss theorem से field निकालना आसान हो जाता है। तीन cases में से एक चुनिए। Charged conducting sphere के लिए उसके चारों तरफ़ sphere को Gaussian surface लीजिए। Infinitely long straight wire के लिए उसके चारों तरफ़ cylinder लीजिए। Infinite plane sheet के लिए sheet को पार करता cylinder लीजिए। हर case में field, surface के काम वाले हिस्से को ninety degree पर काटता है। इसलिए वह area vector के parallel है, और cos zero बराबर one।",
"प्याज़ की परतों के बारे में सोचिए। आप जो surface चुनते हैं वह charge की shape के हिसाब से होती है, उसके चारों तरफ़ एक परत जैसी। काम वाले हिस्से का हर point charge से बराबर दूरी पर है। इसलिए field का size हर जगह same है, और E को integral से बाहर निकाल सकते हैं।",
"Step one, charge जैसी symmetry वाली surface चुनिए। Step two, देखिए field lines उसे ninety degree पर कहाँ काटती हैं। Step three, flux है E times वह area। Step four, उसे enclosed charge by epsilon naught के बराबर रखिए। Step five, E के लिए solve कीजिए।",
"तीनों cases एक के बाद एक देखिए। हर बार surface खुद बनती है, view एक crossing point पर zoom होता है, ninety degree angle दिखाता है, और वापस zoom out होता है।"],
spheres: [
"अब दो non conducting spheres को compare कीजिए। Charged hollow sphere, conducting sphere जैसा behave करता है। अंदर field zero है, surface पर k Q by R squared, और बाहर k Q by r squared। Uniformly charged solid sphere में charge पूरे volume में फैला होता है। Centre पर field zero है। Surface तक वह r के proportion में बढ़ता है, और फिर one by r squared से घटता है।",
"सोचिए आप एक बहुत गहरी खान में earth के centre की तरफ़ जा रहे हैं। बिल्कुल centre पर आपको कोई gravity महसूस नहीं होगी, क्योंकि आसपास का mass आपको हर तरफ़ से बराबर खींचता है। Solid charged sphere का centre भी ऐसा ही है।",
"Ball के अंदर radius r का एक Gaussian sphere बनाइए। सिर्फ़ उसके अंदर का charge गिना जाता है, और वह r cube से बढ़ता है। Area r squared से बढ़ता है। इसलिए field r से बढ़ता है। जब r zero है, तो अंदर कुछ नहीं, इसलिए field zero है।",
"Probe को centre से बाहर जाते देखिए। Solid sphere में field सीधी line में ऊपर चढ़ता है। Hollow sphere में वह zero रहता है और फिर surface पर अचानक उछलता है। बाहर, दोनों एक जैसे हैं।"]
},
cases: {
'cube-centre': "Charge centre पर है। Cube पूरा charge enclose करता है, इसलिए total flux q by epsilon naught है। Symmetry से छहों faces में से हर एक को q by six epsilon naught मिलता है।",
'cube-face': "Charge एक face के centre पर है। उसे पूरा enclose करने के लिए एक और identical cube चाहिए। इसलिए हमारे cube को आधा मिलता है, यानी q by two epsilon naught। जिस face पर charge रखा है, उससे कोई flux नहीं जाता।",
'cube-edge': "Charge एक edge के बीच में है। उसे घेरने के लिए चार identical cubes चाहिए। इसलिए हमारे cube को q by four epsilon naught मिलता है।",
'cube-corner': "Charge एक corner पर है। उसे घेरने के लिए आठ identical cubes चाहिए। इसलिए हमारे cube को q by eight epsilon naught मिलता है। Corner से दूर वाले तीनों faces में से हर एक को q by twenty four epsilon naught मिलता है।",
axialD: "Point P axis पर centre O से r दूरी पर है, और हर charge O से l दूरी पर है। Plus q के field में दूरी r minus l है, और वह plus q से दूर की तरफ़ है। Minus q के field में दूरी r plus l है, और वह minus q की तरफ़ है। दोनों fields opposite हैं, इसलिए net field उनका difference है। अब common denominator लीजिए, जो है r squared minus l squared का whole square। ऊपर expand करने पर r squared और l squared वाले terms cancel होते हैं और four r l बचता है। p बराबर q times two l है, इसलिए मिलता है two k p r divided by r squared minus l squared का whole square। Short dipole में l बहुत छोटा है, इसलिए field two k p by r cube है, p की direction में।",
equatorD: "Point P perpendicular bisector पर O से r दूरी पर है, इसलिए हर charge P से root of r squared plus l squared दूर है। दोनों दूरियाँ बराबर हैं, इसलिए दोनों fields का size same है, k q divided by r squared plus l squared। हर field को दो हिस्सों में तोड़िए, और dipole के perpendicular वाले हिस्से cancel हो जाते हैं। Dipole के parallel वाले हिस्से जुड़कर two E cos theta बनते हैं। Triangle से cos theta है l divided by root of r squared plus l squared। अब E की value और cos theta की value रखिए। p बराबर q times two l है, इसलिए net field k p divided by r squared plus l squared की power three by two है। Short dipole में l बहुत छोटा है, इसलिए field k p by r cube है, p के opposite।",
sphere: "Charged conducting sphere। Gaussian surface उसके चारों तरफ़ radius r का एक sphere है। Field radial है, इसलिए हर जगह surface से ninety degree पर मिलता है। Flux है E times four pi r squared, और यह q by epsilon naught के बराबर है। इसलिए E बराबर k q by r squared। Conductor के अंदर field zero है।",
wire: "Linear charge density lambda वाला infinitely long straight wire। Gaussian surface radius r और length l का एक cylinder है। Field curved surface को ninety degree पर काटता है। दोनों flat सिरों पर वह सिर्फ़ साथ साथ फिसलता है, इसलिए उनसे कोई flux नहीं। E times two pi r l बराबर lambda l by epsilon naught। इसलिए E बराबर two k lambda by r।",
sheet: "Surface charge density sigma वाली infinite plane sheet। Gaussian surface sheet को पार करता एक cylinder है। Field दोनों flat सिरों को ninety degree पर काटता है, और curved side के साथ साथ चलता है। इसलिए two E A बराबर sigma A by epsilon naught। E बराबर sigma by two epsilon naught, और यह distance पर depend नहीं करता।",
cancel: "ध्यान से देखिए। दो fields का size बराबर है, और direction बिल्कुल opposite है। इसलिए वे एक दूसरे को cancel कर देते हैं। Vector sum zero आता है। याद रखिए, fields मौजूद हैं, पर उनका net electric field zero है।"
},
notes: {
induction: "आपके page पर induction को temporary method लिखा है। Charge का shift तभी तक temporary है जब तक spheres touch कर रहे हों। Rod हटाने से पहले उन्हें अलग कर दें (या एक को earth कर दें), तो charge बना रहता है।",
conduction: "बराबर बँटवारा सिर्फ़ identical spheres में होता है। अलग size के spheres charge बराबर नहीं बाँटते।",
square: "छपे हुए question में arrows centre से चारों कोनों तक हैं। वे diagonals दिखाते हैं, force की direction नहीं।",
ring: "अपने page पर इसे ठीक करें: $E = {kQ|R^2}$ surface पर और ${kQ|r^2}$ बाहर, ये charged spherical shell के formulas हैं, ring के नहीं।",
flux: "अपने page पर इसे ठीक करें: case 3 में θ = 180° है (cos 180° = −1)। cos 120° तो −0.5 होता है, −1 नहीं।",
spheres: "अपने page पर इसे ठीक करें: uniformly charged solid sphere के centre पर E = 0 होता है, ${kQ|R^2}$ नहीं।"
},
formulas: {
charge: "Rest पर → E<br>Steady velocity → E और B<br>Accelerating → E, B और EM waves",
types: "Positive: electrons निकाले गए<br>Negative: electrons जोड़े गए",
induction: "Charged body से कोई contact नहीं। Rod के पास वाले sphere पर opposite sign आता है।",
fieldlines: "Tangent से field की direction मिलती है। घनी lines मतलब strong field।"
}
};
