function mission(title, intro, words) {
  return {title, intro, words: words.map(([en,cs,emoji]) => ({en,cs,emoji}))}
}

export const lessons = [
  mission('Ledové molo', 'Tuleni hlídají molo. Rozlušti zprávu z vysílačky a proklouzni kolem nich!', [
    ['fish', 'ryba', '🐟'], ['hat', 'čepice', '🧢'], ['penguin', 'tučňák', '🐧'],
    ['seal', 'tuleň', '🦭'], ['boat', 'loď', '⛵'], ['key', 'klíč', '🔑'],
    ['bucket', 'kbelík', '🪣'], ['scarf', 'šála', '🧣']
  ]),
  mission('Rybí trh', 'Ve stánku je ukrytá mapa. Doplň zásoby a zjisti, do které bedny ji schovali.', [
    ['apple', 'jablko', '🍎'], ['banana', 'banán', '🍌'], ['carrot', 'mrkev', '🥕'],
    ['cheese', 'sýr', '🧀'], ['bread', 'chléb', '🍞'], ['egg', 'vejce', '🥚'],
    ['strawberry', 'jahoda', '🍓'], ['tomato', 'rajče', '🍅']
  ]),
  mission('Tajný sklad', 'Trezor ukrývá lodní deník. Vypátrej číselný kód dřív, než se vrátí hlídka.', [
    ['book', 'kniha', '📘'], ['box', 'krabice', '📦'], ['pencil', 'tužka', '✏️'],
    ['chair', 'židle', '🪑'], ['clock', 'hodiny', '🕒'], ['mirror', 'zrcadlo', '🪞'],
    ['bell', 'zvonek', '🔔'], ['door', 'dveře', '🚪']
  ]),
  mission('Ztracená loď', 'Z mlhy se ozývá volání o pomoc. Sleduj mořské stopy a najdi ztracenou loď.', [
    ['whale', 'velryba', '🐋'], ['dolphin', 'delfín', '🐬'], ['turtle', 'želva', '🐢'],
    ['crab', 'krab', '🦀'], ['shark', 'žralok', '🦈'], ['octopus', 'chobotnice', '🐙'],
    ['shell', 'mušle', '🐚'], ['wave', 'vlna', '🌊']
  ]),
  mission('Polární maják', 'Maják zhasl a blíží se bouře. Rozsviť světlo a ukaž lodi cestu do přístavu!', [
    ['sun', 'slunce', '☀️'], ['star', 'hvězda', '⭐'], ['moon', 'měsíc', '🌙'],
    ['cloud', 'mrak', '☁️'], ['snowman', 'sněhulák', '⛄'], ['snowflake', 'vločka', '❄️'],
    ['rainbow', 'duha', '🌈'], ['lightning', 'blesk', '⚡']
  ]),
  mission('Zlatá sardinka', 'Každé zvíře má část hesla. Poskládej ho a dones zlatou sardinku do iglú!', [
    ['dog', 'pes', '🐶'], ['cat', 'kočka', '🐱'], ['mouse', 'myš', '🐭'],
    ['rabbit', 'králík', '🐰'], ['elephant', 'slon', '🐘'], ['tiger', 'tygr', '🐯'],
    ['monkey', 'opice', '🐵'], ['frog', 'žába', '🐸']
  ])
]

// Short oral clues let a new reader use a hint without spelling out the answer.
export const clues = {
  fish:'Má ploutve a šupiny.', hat:'Nosíš ji na hlavě. Vpředu má kšilt.', penguin:'Je to pták ve fraku. Létat neumí.',
  seal:'Má dlouhé vousy a místo nohou ploutve. Odpočívá na ledě.', boat:'Pluje po vodě a má plachtu.',
  key:'Odemkne zámek.', bucket:'Má ucho a nosíme v něm vodu.', scarf:'Omotáš si ji kolem krku.',
  apple:'Kulaté ovoce s jádřincem.', banana:'Podlouhlé ovoce se žlutou slupkou.',
  carrot:'Oranžová zelenina s natí.', cheese:'Vyrábí se z mléka a někdy má díry.',
  bread:'Pečeme ho z těsta a krájíme na krajíce.', egg:'Snáší ho slepice.',
  strawberry:'Červené ovoce s drobnými semínky na povrchu.', tomato:'Červený plod, ze kterého děláme kečup.',
  book:'Má hodně stránek.', box:'Balíme do ní zásilky.', pencil:'Můžeš ji ořezat a psát s ní.',
  chair:'Má opěradlo a sedíme na ní.', clock:'Mají ciferník a ručičky. Ukazují čas.', mirror:'Uvidíš v něm svůj obličej.',
  bell:'Cinká, když s ním zatřeseš.', door:'Mají kliku a můžeš jimi projít.',
  whale:'Obrovský mořský savec, který při výdechu vystříkne oblak páry.',
  dolphin:'Šikovný plavec s dlouhým čenichem, často skáče nad hladinu.',
  turtle:'Nosí krunýř na zádech.', crab:'Chodí bokem a má klepeta.',
  shark:'Dravá ryba s ostrými zuby.', octopus:'Má osm chapadel.',
  shell:'Na pláži najdeš tuhle pevnou schránku.', wave:'Na moři se zvedá a láme o břeh.',
  sun:'Ve dne svítí a hřeje.', star:'Zlatě září na noční obloze a na obrázku má pět cípů.',
  moon:'Na obloze mění tvar od srpku po úplněk.', cloud:'Pluje po obloze a může z něj pršet.',
  snowman:'Postavíš ho ze sněhu a dáš mu nos z mrkve.', snowflake:'Malá ledová hvězdička padající z nebe.',
  rainbow:'Barevný oblouk na obloze po dešti.', lightning:'Při bouřce se zablýskne a pak zahřmí.',
  dog:'Štěká a vrtí ocasem.', cat:'Mňouká a přede.', mouse:'Malý hlodavec s kulatýma ušima.',
  rabbit:'Má dlouhé uši a rád křoupe mrkev.', elephant:'Má dlouhý chobot.',
  tiger:'Velká kočkovitá šelma s pruhy.', monkey:'Skáče po větvích a má ráda banány.',
  frog:'Zeleně se maskuje u rybníka a kváká.'
}

// Two-syllable words for recognition, decoding and first sentences.
export const beginnerWords = [
  ['KO','LO','🚲','kolo'], ['MA','PA','🗺️','mapu'], ['SO','VA','🦉','sovu'],
  ['KO','ZA','🐐','kozu'], ['RY','BA','🐟','rybu'], ['ŽÁ','BA','🐸','žábu'],
  ['ŠÁ','LA','🧣','šálu'], ['RU','KA','✋','ruku'], ['BO','TA','👟','botu'],
  ['PÍR','KO','🪶','pírko'], ['LIŠ','KA','🦊','lišku'], ['MIS','KA','🥣','misku'],
  ['HO','RA','⛰️','horu'], ['BA','LÓN','🎈','balón'], ['MÍ','ČEK','🎾','míček'],
  ['VÁ','ZA','🏺','vázu'], ['MO','ŘE','🌊','moře'], ['PI','LA','🪚','pilu']
].map(([first,last,emoji,object])=>({first,last,emoji,object,name:first+last}))

// The first option is the answer before the question engine shuffles the cards.
export const dispatches = [
  {
    text:'Tuleň na molu nespustí oči z vody. Jen když zazvoní zvonek, otočí se k chatě. Hned za ním je truhla.',
    tasks:[
      ['Co hlídá tuleň?','vodu','les','střechu','Kam se pořád dívá?','Nespustí oči z vody, tedy hlídá vodu.'],
      ['Kam se podívá po zazvonění?','k chatě','k lodi','k síti','Hledej slovo „otočí“.','Zvonek obrátí jeho pozornost k chatě.'],
      ['Jak odvedeš tuleně od hlídání vody?','zazvoním','skočím do vody','zamávám z lodi','Co přiměje tuleně otočit se?','Po zazvonění se tuleň zadívá na chatu.']
    ]
  },
  {
    text:'Ráno byla mapa v bedně s jablky. Než otevřeli trh, prodavačka ji dala do košíku. Ten pak schovala pod pult.',
    tasks:[
      ['Kde byla mapa ráno?','v bedně','v košíku','na pultu','Stačí první věta.','Ráno ležela mezi jablky v bedně.'],
      ['Co označuje slovo „ten“?','košík','pult','trh','Kterou věc mohla prodavačka schovat?','Pod pult schovala košík s mapou.'],
      ['Kde budeš hledat mapu po otevření trhu?','pod pultem','v jablkách','na pultu','Sleduj cestu košíku.','Mapa putovala do košíku a s ním pod pult.']
    ]
  },
  {
    text:'Vlevo od dveří tikají hodiny, vpravo leží kniha. Trezor je za tím, co se dá číst. Otvírá se v poledne.',
    tasks:[
      ['Co leží vpravo?','kniha','hodiny','zvonek','Hledej slovo „vpravo“.','Vpravo od dveří leží kniha.'],
      ['Kde hledat trezor?','za knihou','za hodinami','za dveřmi','V čem čteš příběhy?','Číst můžeme knihu. Trezor je za ní.'],
      ['V kolik se trezor otevře?','ve dvanáct','v deset','v osm','Kdy je polovina dne?','Poledne je ve dvanáct hodin.']
    ]
  },
  {
    text:'Loď se ztratila v mlze. Krab ji zahlédl za útesem. Delfín tam doplaval jako první a velryba dorazila až za ním.',
    tasks:[
      ['Kdo zahlédl loď za útesem?','krab','žralok','velryba','Podívej se na druhou větu.','Loď za útesem zahlédl krab.'],
      ['Kdo doplaval k lodi jako první?','delfín','želva','velryba','Hledej sloveso „doplaval“.','Jako první doplaval delfín.'],
      ['Kdo připlaval po delfínovi?','velryba','krab','želva','Hledej slova „až za ním“.','Slovo „ním“ odkazuje na delfína. Po něm dorazila velryba.']
    ]
  },
  {
    text:'Když maják svítí modře, je cesta volná. Žluté světlo znamená čekat. Teď se na hladině třpytí žlutý pruh.',
    tasks:[
      ['Co se třpytí na hladině?','žlutý pruh','modrý pruh','červené světlo','Čti poslední větu.','Na hladině je žlutý pruh.'],
      ['Kdy smí loď pokračovat?','při modré','při žluté','v úplné tmě','Hledej spojení „cesta volná“.','Modré světlo znamená volnou cestu.'],
      ['Co má teď kapitán udělat?','počkat','vyplout','změnit kurz','Jakou barvu odráží voda?','Na vodě je žlutý pruh. Žlutá znamená čekat.']
    ]
  },
  {
    text:'Myš má první část hesla, žába poslední. Mezi nimi čeká tygr. Každý smí říct svůj díl jen jednou.',
    tasks:[
      ['Kdo řekne poslední část?','žába','myš','tygr','Čti první větu.','Poslední díl má žába.'],
      ['Kdo bude mluvit hned po myši?','tygr','žába','slon','Kdo čeká uprostřed?','Pořadí je myš, tygr a žába.'],
      ['Kolikrát může tygr zopakovat už vyslovený díl?','ani jednou','jednou','dvakrát','Kolik pokusů už využil?','Každý mluví jen jednou, takže nic opakovat nesmí.']
    ]
  }
]


export const englishIntro={
  1:'Klepni na obrázky a poslechni si slovíčka. Ve hře budeš vybírat obrázky podle hlasu.',
  3:'Poslechni si slovíčka. Pak budeš vybírat obrázky, hledat překlady a poznávat anglická slova.'
}

// A second dispatch after the first three questions stays inside the same mission.
export const followUps=[
  {
    text:'Zatímco se tuleň dívá k chatě, Ema otevře truhlu. Uvnitř leží modrý klíč a šála. Klíč dá Otovi, šálu si nechá.',
    tasks:[
      ['Kdo otevře truhlu?','Ema','Ota','tuleň','Podívej se na konec první věty.','Truhlu otevře Ema.'],
      ['Co dostane Ota?','klíč','šálu','truhlu','Co dala Ema Otovi?','Ema dá Otovi modrý klíč.'],
      ['Komu zůstane šála?','Emě','Otovi','tuleňovi','Co si Ema nechala pro sebe?','Ema předala klíč a šálu si nechala.']
    ]
  },
  {
    text:'V košíku na trhu leží mapa stočená do ruličky. Na jedné straně je obrázek skladu. Na druhé straně je číslo sedm.',
    tasks:[
      ['Jaký obrázek je na mapě?','sklad','loď','maják','Čti druhou větu.','Na mapě je obrázek skladu.'],
      ['Jaké číslo je na druhé straně?','sedm','šest','osm','Hledej číslo v poslední větě.','Na druhé straně je číslo sedm.'],
      ['Kde ležela stočená mapa?','v košíku','v bedně','ve skladu','Vrať se k první větě.','Mapa leží v košíku na trhu.']
    ]
  },
  {
    text:'V trezoru ve skladu je lodní deník. Na poslední stránce stojí, že loď odplula v pátek. Domů se měla vrátit v neděli.',
    tasks:[
      ['Co je v trezoru?','lodní deník','mapa','zvonek','Stačí první věta.','V trezoru je lodní deník.'],
      ['Kdy loď odplula?','v pátek','v sobotu','v neděli','Hledej slovo „odplula“.','Loď odplula v pátek.'],
      ['Kdy se měla loď vrátit?','v neděli','v pátek','v pondělí','Čti poslední větu.','Návrat byl v plánu na neděli.']
    ]
  },
  {
    text:'Delfín najde u lodi prázdný člun. Ve vodě plave červená vesta. Velryba ji vytáhne na břeh.',
    tasks:[
      ['Kdo objeví člun?','delfín','velryba','krab','Kdo je v první větě?','Člun najde delfín.'],
      ['Jakou barvu má vesta?','červenou','modrou','zelenou','Najdi slovo před slovem „vesta“.','Ve vodě plave červená vesta.'],
      ['Co velryba vytáhne na břeh?','vestu','loď','člun','Ke které věci odkazuje slovo „ji“?','Slovo „ji“ označuje vestu.']
    ]
  },
  {
    text:'Strážce majáku nejdřív vymění žárovku. Potom rozsvítí modré světlo. Teprve pak dá kapitán pokyn k odjezdu.',
    tasks:[
      ['Co vymění strážce?','žárovku','dveře','hodiny','Stačí první věta.','Strážce vymění žárovku.'],
      ['Jakou barvou se maják rozsvítí?','modrou','žlutou','červenou','Čti druhou větu.','Strážce rozsvítí modré světlo.'],
      ['Kdo dá pokyn k odjezdu?','kapitán','strážce','námořník','Čti poslední větu.','Po rozsvícení dá kapitán pokyn k odjezdu.']
    ]
  },
  {
    text:'Po vyslovení hesla se dveře otevřou. Slon odnese zlatou sardinku k iglú. Tam ji předá myši, která ji schová pod polštář.',
    tasks:[
      ['Co otevře dveře?','heslo','klíč','zvonek','Stačí první věta.','Dveře se otevřou po vyslovení hesla.'],
      ['Kdo přinese sardinku k iglú?','slon','myš','tygr','Čti druhou větu.','Slon odnese sardinku k iglú.'],
      ['Kde je nakonec sardinka?','pod polštářem','za dveřmi','v bedně','Čti poslední větu.','Myš schová sardinku pod polštář.']
    ]
  }
]
export const finishPrompt='Čas stojí. Dokonči úkol, klidně s nápovědou.'
