# Jak připravit další učivo

Lekce vkládáme do projektu před sestavením hry. Během hraní se nevytvářejí dotazy pro AI a dítě nemusí nic nahrávat. Angličtina obsahuje 48 slovíček a 192 zvukových nahrávek. Každé slovíčko má samostatnou nahrávku, pokyn, otázku a místo ve dvojici.

| Mise | Slovní zásoba | Zpráva pro třeťáka |
| --- | --- | --- |
| Ledové molo | Tučňák, výbava a přístav | Jak odlákat hlídku |
| Rybí trh | Potraviny | Kam se přesunula mapa |
| Tajný sklad | Věci v místnosti | Kde a kdy otevřít trezor |
| Ztracená loď | Život v moři | Kdo připlul dřív |
| Polární maják | Počasí a obloha | Význam barevných signálů |
| Zlatá sardinka | Zvířata | Pořadí částí hesla |

## Co dostanou děti

Obě děti mají stejnou počáteční slovní zásobu. Prvňák ukazuje na obrázky. Třeťák později vybírá také český význam nebo psanou podobu slyšeného slova. Při těžším poslechu je třeba určit, co ve zprávě zaznělo jako první nebo druhé.

V matematice procvičuje prvňák na střední úrovni sčítání a odčítání do deseti, chybějící čísla, porovnávání a slovní úlohy. Těžší úroveň pracuje do dvaceti. Třeťák na střední úrovni počítá do sta, násobí a dělí. Těžší úroveň přidává větší čísla a nákupy na dva kroky.

Prvňák ve čtení skládá slabiky, páruje obrázky a slova a čte krátké věty. Třeťák hledá souvislosti ve zprávách, sleduje pořadí a určuje, na co odkazují zájmena.

## Postup pro úpravu obsahu agentem

1. V souboru `src/content.js` uprav pole `lessons`. Do vybrané mise lze přidat například `['lemon', 'citron', '🍋']`. Používej jednoznačná podstatná jména v jednotném čísle, jedinečné obrázky a odlišné významy. Do objektu `clues` přidej českou nápovědu pod stejným anglickým klíčem. Zachovej pořadí dosavadních misí kvůli uloženému pokroku.
2. Pro čtení jsou v témže souboru `beginnerWords` a `dispatches`. Nové dvouslabičné slovo zapiš ve tvaru `['RO','SA','💧','rosu']` a zkontroluj, že obrázek není zaměnitelný s jiným. Každá příběhová otázka obsahuje postupně zadání, správnou možnost, dvě chybné možnosti, nápovědu a vysvětlení. Pořadí odpovědí se při hraní promíchá.
3. Pro úpravu matematických rozsahů a šablon otevři funkci `arithmetic` v `src/questions.js`. Funkce `question` přijímá pořadí mise a úkolu od nuly, ročník, předmět, obtížnost od 1 do 3 a číselný seed. Stejná kombinace vrátí stejný výsledek pro pokračování po pauze.
4. Po změně anglické slovní zásoby spusť na Macu `node scripts/voice.mjs` s dostupnými příkazy `say` a `ffmpeg`. Vygenerují se chybějící zvuky a aktualizuje se soubor `src/voice.json`. Poslechni si nové pokyny včetně dvojic.
5. Ověř obsah přes `node --test tests/questions.test.mjs` a sestav aplikaci přes `npm run build`. Při přidání celé nové mise rozšiř také sadu ilustrací na mapě, seznam názvů v testech a místní slovní úlohu.

Učivo měň ideálně mezi výpravami. Už uložené odkazy na opakování pracují s pořadím otázek. Změna počtu slovíček může ovlivnit, kterou konkrétní otázku dítě při opakování dostane.

České nahrávky základních pokynů a nápověd se doplní příkazem `node scripts/voice-cs.mjs` s českým hlasem Zuzana. Anglické nahrávky používají hlas Daniel. Novou verzi ověř pro oba ročníky. Při větší změně obsahu si v rodičovském přehledu nejprve ulož zálohu.
