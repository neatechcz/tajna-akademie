# Jak připravit další učivo

Lekce vkládáme do projektu před sestavením hry. Během hraní se nevytvářejí dotazy pro AI a dítě nemusí nic nahrávat. Angličtina obsahuje 48 slovíček a 192 zvukových nahrávek pro úkoly. Čtyři samostatné pokyny zůstávají dostupné pro starší uložené úlohy. Každé slovíčko má samostatnou nahrávku, pokyn, otázku a místo ve dvojici.

| Mise | Slovní zásoba | Zpráva pro třeťáka |
| --- | --- | --- |
| Ledové molo | Tučňák, výbava a přístav | Jak odlákat hlídku |
| Rybí trh | Potraviny | Kam se přesunula mapa |
| Tajný sklad | Věci v místnosti | Kde a kdy otevřít trezor |
| Ztracená loď | Život v moři | Kdo připlul dřív |
| Polární maják | Počasí a obloha | Význam barevných signálů |
| Zlatá sardinka | Zvířata | Pořadí částí hesla |

## Co dostanou děti

Obě děti mají stejnou počáteční slovní zásobu. Prvňák ukazuje na obrázky. Třeťák už v prvním kole vybírá také český význam nebo psanou podobu slyšeného slova. Od střední obtížnosti doplňuje chybějící písmena. Při těžším poslechu je třeba určit, co ve zprávě zaznělo jako první nebo druhé. Všechny nápovědy jsou bez předčítání. Anglické hádanky doprovázejí původní animované obrázky. [Galerie pro kontrolu lekcí](animovane-napovedy.html) ukáže detail i celou scénu a funguje mimo hru. Každé slovo má čtyři varianty podle obtížnosti čtení. První třída používá první až třetí variantu, třetí třída druhou až čtvrtou. Při doplňování písmen hledá dítě odpovídající písmeno v jiném slově. Po dvou chybách dostane další indicii. Překlad a označení správné volby uvidí v angličtině až po vyřešení. V matematice a čtení zůstávají nápovědy česky.

První kolo obsahuje každé cílové slovo právě jednou. Pokyny s dvojicí slov se pro sousední cíle volí tak, aby nezazněla dvakrát za sebou stejná věta. V dalších kolech se mění úlohy a mezi dvěma výskyty téhož cíle jsou nejméně čtyři jiné otázky. Vložená opakování z dřívějších misí nepřeskakují pozice v kole. Tato pravidla upravují `src/tasks.js` a `src/questions.js`.

V matematice procvičuje prvňák na střední úrovni sčítání a odčítání do deseti, chybějící čísla, porovnávání a slovní úlohy. Těžší úroveň pracuje do dvaceti. Třeťák na střední úrovni počítá do sta, násobí a dělí. Těžší úroveň přidává větší čísla a nákupy na dva kroky.

Prvňák ve čtení skládá slabiky, páruje obrázky a slova a čte krátké věty. Třeťák hledá souvislosti ve zprávách, sleduje pořadí a určuje, na co odkazují zájmena. Každá mise má dvě zprávy po třech otázkách. Po 18 nových úlohách čtení se zprávy vystřídají. Cílené opakování starší úlohy má vlastní označení.

## Postup pro úpravu obsahu agentem

1. V souboru `src/content.js` uprav pole `lessons`. Každá současná mise má osm slov. Příkladem položky je `['lemon', 'citron', '🍋']`. Používej jednoznačná podstatná jména v jednotném čísle, jedinečné obrázky a odlišné významy. Pod stejným anglickým klíčem v `clues` přidej čtyři různé anglické indicie ve vzestupné obtížnosti. Neuváděj v nich cílové slovo. Do `src/clue-art.jsx` přidej pod stejným klíčem scénu a výřez v `details`. Výřez se používá při výběru z obrázků do druhé chyby. Zkontroluj také statickou podobu s vypnutým pohybem. Zachovej pořadí dosavadních misí kvůli uloženému pokroku.
2. Pro čtení jsou v témže souboru `beginnerWords`, `dispatches` a `followUps`. U obou sad zpráv drž stejné pořadí misí jako v `lessons`. Nové dvouslabičné slovo zapiš ve tvaru `['RO','SA','💧','rosu']` a zkontroluj, že obrázek není zaměnitelný s jiným. Každá příběhová otázka obsahuje postupně zadání, správnou možnost, dvě chybné možnosti, nápovědu a vysvětlení. Pořadí odpovědí se při hraní promíchá.
3. Pro úpravu matematických rozsahů a šablon otevři funkci `arithmetic` v `src/questions.js`. Funkce `question` přijímá pořadí mise a úkolu od nuly, ročník, předmět, obtížnost od 1 do 3 a číselný seed. Stejná kombinace vrátí stejný výsledek pro pokračování po pauze.
4. Po změně slovní zásoby nebo pokynů spusť `npm run voices`. Aktualizují se oba seznamy nahrávek a doplní chybějící zvuky. Poslechni si nové pokyny včetně dvojic. Změny samotných nápověd nevyžadují generování nahrávek.
5. Ověř obsah přes `npm test` a `npm run test:content` a sestav aplikaci přes `npm run build`. Při přidání celé nové mise rozšiř také sadu ilustrací na mapě, seznam názvů v testech a místní slovní úlohu.

Učivo měň ideálně mezi výpravami. Už uložené odkazy na opakování pracují s pořadím otázek. Změna počtu slovíček může ovlivnit, kterou konkrétní otázku dítě při opakování dostane.

## Příprava hlasů

Anglické nahrávky vytváří místně [Supertonic 3](https://huggingface.co/Supertone/supertonic-3) s [licencí OpenRAIL-M](https://huggingface.co/Supertone/supertonic-3/blob/main/LICENSE). Pro češtinu slouží [Piper, hlas Jirka medium](https://huggingface.co/rhasspy/piper-voices/tree/main/cs/cs_CZ/jirka/medium) trénovaný z českých nahrávek s licencí CC0. U nahrávek zachovej sdělení o syntetických hlasech. Vydává se hotové audio. Modely zůstávají u tvůrce lekcí.

Před prvním generováním potřebuješ nástroje uv a FFmpeg s podporou libmp3lame. Při prvním běhu se stáhne model. Pro běžné sestavení hry ze stávajících MP3 není Python ani stažení modelu potřeba.

```sh
uv venv --python 3.12 test-results/tts/env
uv pip install --python test-results/tts/env/bin/python supertonic==1.3.1 piper-tts==1.9.2
npm run voices
```

Hlas F4 používá pro angličtinu tempo 0,87 s krátkou pauzou před druhým krokem. Český hlas Jirka má parametr délky řeči 0,86 a krátké mezery mezi nahrávkami. Celá čísla do 500 a běžné malé příklady se generují jako souvislé úseky. Pro jiný anglický pokus použij například `npm run voices -- --lang en --line "fish" --seed 1`. Příkaz `npm run voices -- --lang cs --all` přegeneruje češtinu, `npm run voices -- --all` obě sady. Při vlastní instalaci nastav cestu k Pythonu v proměnné `TTS_PYTHON`. Jednotlivé MP3 jsou v adresářích `public/sounds/en` a `public/sounds/cs`. Pro vysvětlení po správné odpovědi kombinuje `src/narration.js` anglické a české úseky.

Novou verzi ověř pro oba ročníky. Při větší změně obsahu si v rodičovském přehledu nejprve ulož zálohu do souboru.

Po změně slov nebo ilustrací obnov soubor galerie přes `npm run gallery` a zkontroluj náhledy přes `npm run test:scenes`.
