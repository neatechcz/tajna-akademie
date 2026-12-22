# Operace Sardinka • Tajná akademie

## Hra na tabletu

[Otevřít Tajnou akademii na Sites](https://tajna-akademie.soukupvaclav.chatgpt.site) nebo naskenovat [QR kód](Tajna-akademie-QR.png). Web je veřejný, bez přihlášení. Pro pokračování používej stejný prohlížeč na stejném zařízení. Pro přenos již uložených výsledků poslouží záloha v rodičovské části.

Samostatný publikační adresář je `.sites/tajna-akademie`. Při další aktualizaci zachovej identitu v `.openai/hosting.json`. V adresáři `dist` na Sites má být pouze sestavená hra, bez uživatelských záloh. Původní Operace Sardinka má vlastní web.

## První spuštění

Na počítači otevři `dist/index.html` v prohlížeči. Pokud používáš balíček ZIP, nejdřív rozbal celý archiv a pak otevři `index.html`. Pro další hraní používej stejný prohlížeč, stejnou adresu a stejné umístění souborů. Herní data jsou místní. Webová adresa a soubor na disku mají oddělená úložiště.

1. Klepnutím na tučňáka vlevo nahoře vybereš dítě. Červená čepice chodí do první třídy, Tyrkysová šála do třetí. V **Pro rodiče** je můžeš přejmenovat.
2. Vyber místo na mapě. Začni Ledovým molem. Tlačítko **Plán mise** ukáže časový rozpis.
3. Na začátku angličtiny klepej na obrázky a poslechni si osm slovíček. **Začít trénink** spustí časomíru. Opakované přehrání nahrávky nemá vliv na hodnocení.
4. Výprava trvá 30 aktivních minut. Angličtina zabere 12 minut, matematika 8, čtení 7 a závěrečný únik 3 minuty. Úvody k blokům, pauzy a čas na skryté kartě se nepočítají. Po 75 sekundách bez dotyku či klávesy se hra pozastaví. Pauzu lze stisknout i ručně.
5. Úkol s nápovědou nebo po opravě má hodnotu 2 XP, samostatně vyřešený úkol 5 XP. Za každých pět úkolů dostaneš jednu sardinku, za dokončenou misi deset navíc. V iglú je můžeš utratit za společné vybavení. V **Deníku** najdeš odznaky a slovníček.
6. V **Moje iglú** najdete také **Společnou přípravu**. Jeden tučňák si poslechne anglický pokyn, druhý vyřeší početní úlohu. Pak můžete hrát původní Operaci Sardinka ve dvou. Bonus nemění přehled školních výsledků.

## Pro rodiče

Aplikace doporučuje další nedokončenou misi. Zadaná mise má při výběru přednost. Dítě může na mapě zvolit i jinou a k zadané se vrátit. Změny skladby předmětů a priority platí pro nově rozehrané mise. Zapnuté předměty si rozdělí 27 minut, poslední tři minuty jsou vyhrazené pro hru.

Každé dítě začíná ve všech třech předmětech na střední obtížnosti. Po pěti samostatných řešeních za sebou se obtížnost v daném předmětu zvýší, po dvou úkolech s pomocí v řadě se sníží. Ruční nastavení má přednost. Procvičování vrací problematické úlohy po několika dalších pokusech a anglická slovíčka s odstupem 1, 3, 7 či 14 dní. Přehled četnosti úspěchů rozlišuje jednotlivé dovednosti.

Údaje zůstávají ve vašem prohlížeči. Před vymazáním dat prohlížeče, přesunem souborů nebo změnou zařízení použij **Pro rodiče → Uložit zálohu**. Na druhém zařízení zvol **Načíst zálohu** a potvrď obnovení. Záloha nahrazuje oba profily. Nevytváří společný online účet ani automatickou synchronizaci. Rodičovská nastavení jsou přístupná bez PINu.

Obsah je předem připravený. V aplikaci neběží generativní AI a mikrofon není potřeba. Všechny anglické nahrávky i základní české pokyny jsou součástí balíčku. Pro čtení dalších českých vysvětlení se používá hlas prohlížeče, pokud je dostupný.

## Údržba

- [Jak připravit další učivo](docs/lekce.md)
- [Zdroj ilustrací a zadání pro ImageGen](docs/ilustrace.md)

Použij Node.js 22. Po `npm ci` spustí `npm run dev` vývojový server. Příkaz `npm run build` sestaví přenositelnou složku `dist`. Lokální náhled na stejném počítači spustíš příkazem `npm run preview -- --port 4777 --strictPort`. Pro tablet lze obsah složky dist provozovat na vlastním webovém serveru. Nic se nepublikuje automaticky.

Ověření přes `npm test` a po sestavení `npm run smoke` používá pro druhý příkaz místní Google Chrome. Zrychlená simulace v testu nahrazuje pouze časovač v testovacím prohlížeči. Produkční hra počítá normální sekundy.
