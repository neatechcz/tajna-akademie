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

// Four reading steps shared by both grades. The second and third overlap so
// that the youngest learners can advance without a sudden jump in vocabulary.
export const clues = {
  fish:['I have fins.','I swim. I have scales.','I swim with fins and breathe under water.','I can breathe where you need to hold your breath. Look for my fins.'],
  hat:['I go on your head.','I sit above your eyes.','I keep the sun out of your eyes.','On a sunny day, my little roof shades your eyes wherever you go.'],
  penguin:['I am a black and white bird.','I am a bird. I swim in cold water.','I have wings, but I swim instead of flying.','I look dressed for a party. My wings take me through water instead of air.'],
  seal:['I have whiskers and flippers.','I swim and rest on ice. I have whiskers.','I slide on ice and use my flippers to swim.','I have whiskers like a cat, but flippers take me through the sea.'],
  boat:['I have a sail.','I float. People ride in me.','I carry people across the water when the wind blows.','I can cross the sea without swimming. The wind fills my sail.'],
  key:['I open a lock.','I am small. Turn me in a lock.','I fit in your pocket and can open a locked door.','My teeth never bite. Turn me once and the lock opens.'],
  bucket:['I carry water.','I have a handle. Fill me with sand.','Take me to the beach to carry sand or water.','Pack me with wet sand, turn me over and lift me to build a tower.'],
  scarf:['I go around your neck.','I am long. I keep your neck warm.','Wrap me around your neck on a cold day.','I have two ends and no sleeves. I keep the wind off your neck.'],

  apple:['I grow on a tree. I have a core.','I am round and crunchy. I grow on a tree.','My skin can be green or red. My seeds hide in the middle.','Take a bite and hear a crunch. When you finish, a core is left.'],
  banana:['I am long and yellow.','I am yellow and curved. Peel me first.','Pull back my yellow skin to find a soft fruit.','I grow in a bunch and bend like a smile. My coat turns spotty as I ripen.'],
  carrot:['I am an orange root.','I grow under the ground. I am orange.','My green top sticks up, but my orange part grows below.','Pull my green leaves to find a crunchy root hiding in the soil.'],
  cheese:['I come from milk.','I am made from milk. I can have holes.','Milk turns into me. I can melt on a pizza.','I start as a liquid, but you can cut me into slices. Heat makes me melt.'],
  bread:['I am made of flour.','I come from the oven. You can toast me.','Cut two slices of me to make a sandwich.','A baker lets me rise before I go into the oven. I come out with a crust.'],
  egg:['A hen lays me.','My shell breaks. I am yellow inside.','A hen lays me. Crack my shell to find a yellow centre.','I have no door, but a chick can break its way out of me.'],
  strawberry:['I am red with seeds outside.','I am red. My tiny seeds are on the outside.','I have a green cap and tiny dots all over my red skin.','Most fruit hides its seeds inside. Look for tiny dots on my red coat instead.'],
  tomato:['I make ketchup.','I am round and red. I grow on a vine.','I am a juicy red fruit often used in a salad or sauce.','People call me a vegetable, but I am a fruit. Cook me to make a red pasta sauce.'],

  book:['I have pages.','Open me and read a story.','I have a cover and many leaves made of paper.','My spine has no bones. Turn my pages to find out what happens next.'],
  box:['Put things inside me. I have a lid.','I have corners. Put a gift inside me.','I can hold a present and travel in the post.','I may arrive covered in tape. Open my cardboard sides to unpack a surprise.'],
  pencil:['You write with me.','I can draw. I have a sharp tip.','I get shorter as you draw and sharpen me.','I leave a trail on paper. An eraser can make it disappear.'],
  chair:['Sit on me.','I have a back and legs. Sit on me.','I stand by a table and give you a place to sit.','I have a back but no head. My legs stay still while yours take a rest.'],
  clock:['I tell the time.','I have hands. I tell you when to go.','My hands move around a face with numbers.','I have a face but no eyes. One of my hands goes around once every hour.'],
  mirror:['You see your face in me.','Smile at me. I smile back.','Look at me and see a copy of every move you make.','I show you someone who always copies you, even when you wink.'],
  bell:['I go ding!','Shake me to make a ringing sound.','I ring to tell you that a lesson is over.','I have no voice, but one little shake can make everyone turn and listen.'],
  door:['Open me to go in.','Turn my handle. Walk through me.','I swing open to let you into a room.','I hang on hinges between two rooms. You might knock on me before entering.'],

  whale:['I am huge. I have a blowhole.','I am very big. I breathe through a hole on top.','I am a giant of the sea. Look for my spout as I breathe.','I live in the sea, but I need air. The largest animal on Earth is one of my kind.'],
  dolphin:['I jump out of the sea. I have a long nose.','I make clicks. I leap above the waves.','I have a long beak and often jump beside boats.','I use echoes to find my way. You might see my curved fin as I race beside a boat.'],
  turtle:['I have a hard shell and four legs.','I swim with a hard shell on my back.','I carry my armour in the sea and lay eggs on the beach.','I start life under warm sand. I carry a hard shield on my back as I swim away.'],
  crab:['I have two claws.','I walk sideways. I can pinch.','I move across the sand sideways with two claws in front.','I carry a pair of pincers, and I often reach my goal by walking sideways.'],
  shark:['I have a big fin and sharp teeth.','I have many sharp teeth. My fin cuts the water.','I am a hunter with several rows of teeth and a fin on my back.','If I lose a tooth, another moves into place. My fin may appear above the water.'],
  octopus:['I have eight arms.','I have eight arms. I can hide in ink.','I can change colour and hold things with eight arms.','I can escape in a cloud of ink. Count my arms and you will find four pairs.'],
  shell:['I am a hard home on the beach.','Find me in the sand. I was a sea animal’s home.','I am a hard little home left empty on the shore.','My owner grew a hard house and left it behind. You might collect it on the beach.'],
  wave:['I am moving water.','I rise and fall. I break on the beach.','Wind makes me grow. I roll towards the shore.','I travel across the sea and turn to white foam when I reach the sand.'],

  sun:['I shine in the day.','I give you light and warmth in the day.','I rise in the east and make your shadow appear.','I am far away, yet you can feel my heat. When I set, your shadow fades.'],
  star:['I twinkle at night.','I am a tiny light in the night sky.','I shine far away at night. Draw me with five points.','From Earth I look like a tiny point of light. Sailors can use me to find their way.'],
  moon:['I change shape at night.','I can look round or like a thin smile at night.','I travel around Earth and sometimes look like a crescent.','I borrow my light from the sun. My shape seems to change over a month.'],
  cloud:['Rain falls from me.','I float in the sky. I can bring rain.','I look soft and white, but I can turn grey before rain.','I am made of tiny drops that float together. I can hide a mountain top.'],
  snowman:['I am made of snow. I have a nose.','Build me in winter. Give me a carrot nose.','Roll big white balls to build me. I melt in warm weather.','You can give me a hat and a long orange nose. I get smaller when spring arrives.'],
  snowflake:['I am a tiny piece of snow.','I am cold and small. I fall in winter.','I have six arms and melt when I land on your warm hand.','I grow in a cold cloud. My six icy arms may vanish as soon as you catch me.'],
  rainbow:['I have many colours in the sky.','Look for my colours after the rain.','I bend across the sky when sunlight meets rain.','I look like a colourful bridge in the sky, but you can never walk across me.'],
  lightning:['I flash in a storm.','I light up the sky in a storm.','You see my flash before you hear thunder.','I draw a bright crooked line across the sky. The sound of thunder follows me.'],

  dog:['I bark.','I bark and wag my tail.','Throw a stick and I may bring it back to you.','I can follow a smell for a long way. Some of us guide people who cannot see.'],
  cat:['I say meow.','I purr and have soft paws.','I have whiskers and purr when I feel happy.','My soft paws let me sneak up on a mouse. I may purr when you stroke me.'],
  mouse:['I am tiny. I squeak.','I am small and have a long thin tail.','I squeak and can squeeze through a tiny hole in a wall.','A cat might wait outside my hole. My round ears and thin tail are easy to spot.'],
  rabbit:['I have long ears.','I hop. My ears are long and my tail is short.','I hop on strong back legs and live in a burrow.','My ears are much longer than my fluffy tail. I can disappear into a tunnel underground.'],
  elephant:['I have a long trunk.','I am big. I spray water with my long nose.','I have huge ears and use my trunk to pick things up.','I am the largest animal on land. My nose can lift a branch or pick up a single leaf.'],
  tiger:['I am orange with black stripes.','I have black stripes and big paws.','I am a big wild cat with black stripes on orange fur.','My stripes help me hide in tall grass. Unlike many smaller cats, I enjoy a swim.'],
  monkey:['I climb trees and have a long tail.','I swing from branch to branch. I like fruit.','I have hands like yours and a long tail to help me balance.','I can peel fruit with my fingers while sitting high above the ground in a tree.'],
  frog:['I am green. I croak.','I jump near a pond and catch flies.','I begin life with a tail. Later I hop on strong back legs.','As a baby I swim like a little fish. Later I lose my tail and jump out of the pond.']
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
