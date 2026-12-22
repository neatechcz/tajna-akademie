# Operace Sardinka • Tajná akademie

## Hra na tabletu

[Otevřít Tajnou akademii na Sites](https://tajna-akademie.soukupvaclav.chatgpt.site) nebo naskenovat [QR kód](Tajna-akademie-QR.png). Web je veřejný, bez přihlášení. Pro pokračování používej stejný prohlížeč na stejném zařízení. Pro přenos již uložených výsledků poslouží záloha v rodičovské části.

Samostatný publikační adresář je `.sites/tajna-akademie`. Při další aktualizaci zachovej identitu v `.openai/hosting.json`. V adresáři `dist` na Sites má být pouze sestavená hra, bez uživatelských záloh. Původní Operace Sardinka má vlastní web.

## První spuštění

Na počítači otevři `dist/index.html` v prohlížeči. Pokud používáš balíček ZIP, nejdřív rozbal celý archiv a pak otevři `index.html`. Pro další hraní používej stejný prohlížeč, stejnou adresu a stejné umístění souborů. Herní data jsou místní. Webová adresa a soubor na disku mají oddělená úložiště.

1. Klepnutím na tučňáka vlevo nahoře vybereš dítě. Červená čepice chodí do první třídy, Tyrkysová šála do třetí. V části **Pro rodiče** je můžeš přejmenovat. Záložky zde vybírají přehled dítěte. Tlačítko **Hrát jako** rovnou otevře jeho mapu.
2. Vyber místo na mapě. Začni Ledovým molem. Tlačítko **Plán mise** ukáže časový rozpis.
3. Na začátku angličtiny klepej na obrázky a poslechni si osm slovíček. **Začít trénink** spustí časomíru. Opakované přehrání zadání nemá vliv na hodnocení. Při zapnutém zvuku se nápověda u obou dětí sama přečte. Ikonou reproduktoru vedle ní si ji lze poslechnout znovu.
4. Výprava trvá 30 aktivních minut. Angličtina zabere 12 minut, matematika 8, čtení 7 a závěrečný únik 3 minuty. Úvody k blokům, pauzy a čas na skryté kartě se nepočítají. Po 75 sekundách bez dotyku či klávesy se hra pozastaví. Pauzu lze stisknout i ručně. Pokud v některém zapnutém předmětu ještě nemáš vyřešený úkol, čas se zastaví jednu sekundu před koncem bloku. Dokonči úkol klidně s nápovědou. Pak bude mise pokračovat.
5. Úkol s nápovědou nebo po opravě má hodnotu 2 XP, samostatně vyřešený úkol 5 XP. Za každých pět úkolů dostaneš jednu sardinku, za dokončenou misi deset navíc. V iglú je můžeš utratit za společné vybavení. V **Deníku** najdeš odznaky a slovníček.
6. V **Moje iglú** najdete také **Společnou přípravu**. Jeden tučňák si poslechne anglický pokyn, druhý vyřeší početní úlohu. Pak můžete hrát původní Operaci Sardinka ve dvou. Bonus nemění přehled školních výsledků.

## Pro rodiče

Aplikace doporučuje další nedokončenou misi. Zadaná mise má při výběru přednost. Dítě může na mapě zvolit i jinou a k zadané se vrátit. Změny skladby předmětů a priority platí pro nově rozehrané mise. Zapnuté předměty si rozdělí 27 minut, poslední tři minuty jsou vyhrazené pro hru.

Každé dítě začíná ve všech třech předmětech na střední obtížnosti. Po pěti samostatných řešeních za sebou se obtížnost v daném předmětu zvýší, po dvou úkolech s pomocí v řadě se sníží. Ruční nastavení má přednost. Opakování v matematice a ve čtení počká, dokud obtížnost uložené otázky neodpovídá aktuální úrovni. První kolo angličtiny probere všech osm slovíček dané mise. Prvňák ukazuje na obrázky. Třeťák od začátku vybírá psaná slova a jejich významy, od střední obtížnosti také doplňuje písmena. Po každém kole následuje zvukové pexeso. V dalších kolech se slovíčka vracejí jiným způsobem. Anglické výrazy z jiných misí se mohou objevit nejdřív po dvanácti úkolech. Uvidíš u nich označení **Opakování** a název původní mise. Správně zodpovězená slova se plánují k opakování s odstupem 1, 3, 7 či 14 dní. Přehled četnosti úspěchů rozlišuje jednotlivé dovednosti.

Údaje zůstávají ve vašem prohlížeči. Před vymazáním dat prohlížeče, přesunem souborů nebo změnou zařízení použij **Pro rodiče → Uložit zálohu**. Na druhém zařízení zvol **Načíst zálohu** a potvrď obnovení. Záloha nahrazuje oba profily. Nevytváří společný online účet ani automatickou synchronizaci. Rodičovská nastavení jsou přístupná bez PINu.

## Hlasy

[Ukázka angličtiny](docs/ukazka-anglictiny.mp3) obsahuje tři slovíčka, pokyn, otázku a dvojici. Hlasy v MP3 byly vygenerovány předem pomocí [Supertonic 3](https://huggingface.co/Supertone/supertonic-3). F4 čte anglicky, F1 česky. Během hraní není potřeba model, placené rozhraní ani mikrofon. Pro proměnlivé české příklady a chybějící zvuky může hra použít hlas prohlížeče.

## Aktualizace a obnova

Na Sites nech při prvním spuštění hru chvíli připojenou k internetu. V podporovaných prohlížečích se na pozadí připraví kompletní verze včetně zvuků. Další verze se kontroluje při otevření, návratu do hry, obnovení připojení a každých 15 minut na viditelné kartě. Při výpadku zůstane funkční poslední kompletní verze. Až je aktualizace připravená, objeví se zpráva v části **Pro rodiče**. Nová verze se použije po zavření všech karet a oken Akademie a dalším otevření. Soubor rozbalený ze ZIP se automaticky neaktualizuje.

Oba profily, rozehrané úlohy, čas, odměny a iglú se ukládají do původního záznamu `sardinka.akademie.v1` po změnách i každou aktivní sekundu. Hra udržuje druhou ověřenou kopii. Při prvním načtení nového vydání navíc uloží dosavadní stav. V **Pro rodiče → Stáhnout stav před aktualizací** lze tuto kopii uložit do souboru a přes **Načíst zálohu** vrátit. Přepíše se tím postup od aktualizace u obou dětí. Při poškození hlavního záznamu se hra pokusí obnovit poslední použitelnou místní kopii. Všechny automatické kopie jsou ve stejném prohlížeči. Vymazáním dat webu o ně přijdeš.

## Údržba

- [Audit hry a ověření oprav z 22. prosince 2026](docs/audit-2026-12-22.md)
- [Jak připravit další učivo](docs/lekce.md)
- [Zdroj ilustrací a zadání pro ImageGen](docs/ilustrace.md)

Použij Node.js 22. Po `npm ci` spustí `npm run dev` vývojový server. Příkaz `npm run build` sestaví přenositelnou složku `dist`. Lokální náhled na stejném počítači spustíš příkazem `npm run preview -- --port 4777 --strictPort`. Pro tablet lze obsah složky dist provozovat na vlastním webovém serveru. Nic se nepublikuje automaticky.

Ověření přes `npm test` a po sestavení `npm run smoke` používá pro druhý příkaz místní Google Chrome. Zrychlená simulace v testu nahrazuje pouze časovač v testovacím prohlížeči. Produkční hra počítá normální sekundy.

Před vydáním spusť i `npm run test:update` a `npm run test:hints`. Při nastavení `URL=http://127.0.0.1:4777/` prověří druhý test také místní kopie nahrávek bez připojení. Volitelně nastav `OLD_DIST` na adresář předchozího vydání. Test simuluje přechod obou profilů, výpadek sítě při aktualizaci, dvě souběžné karty, hraní bez internetu, přehrání dvou jazyků a obnovu poškozeného záznamu. Pro WebKit použij `WEBKIT=1` s nainstalovaným prohlížečem Playwright. Pro nasazení na Sites musí zůstat stejná adresa a kompletní výstup včetně `sw.js` a obou souborů `.pack`. Přesuneš-li web na jinou adresu, prohlížeč nebude mít přístup k původním výsledkům.

Pro opakování rozšířeného auditu slouží následující příkazy.

- `npm run test:content` ověří vzorek 216 000 zadání, rozvrhy, obtížnost a import záloh.
- Při zapnutém náhledu na portu 4777 spusť `npm run test:boundary` a `npm run test:campaign`. První kontroluje přerušení, nečinnost, blok bez odpovědi a poškozenou zálohu. Druhý projde všech šest misí s každým profilem. Oba testy podporují `URL` a `WEBKIT=1` a pracují s novými profily prohlížeče.
- Pro přechod mezi dvěma verzemi, které mají aktivní službu pro hraní bez internetu, použij `ACTIVE_SW=1 OLD_DIST=test-results/release-before-audit npm run test:update`. Před sestavením si do uvedeného adresáře ulož předchozí `dist`. Bez `ACTIVE_SW` se ověřuje i přechod ze staré verze bez této služby.
