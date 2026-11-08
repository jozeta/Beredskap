/*
 * s30-npm-package.js — "The Trusted Package" (archetype D, compromised dependency).
 *
 * The package registry warns that a popular formatting library shipped
 * malicious versions after its maintainer was phished → your dependency bot
 * merged it overnight: the install script stole CI and laptop tokens and the
 * customer portal shipped code that swaps bank details → two customers paid
 * the wrong account → your stolen publish token was used to release a
 * poisoned version of your own SDK: you are now someone else's supplier
 * incident → product security reporting → a dependency tree nobody governs.
 * Fictional package names throughout.
 */
(function () {
  "use strict";

  const BK = window.BK;
  const { L, q, ch, inj, dec, fac, act, avr, line, pb, ir, io } = BK.scenarios.h;

  BK.scenarios.register({
    id: "s30-npm-package",
    version: 1,
    category: "dependency-compromise",
    archetype: "third-party-origin",
    emblem: "npm-package",
    title: L(["The Trusted Package", "Det betrodda paketet"]),
    summary: L([
      "A tiny formatting library used by half the internet has been poisoned. You do not remember ever choosing it. By the end of the day, other companies are asking whether you poisoned them.",
      "Ett litet formateringsbibliotek som halva internet använder har förgiftats. Ni minns inte att ni någonsin valde det. Innan dagen är slut frågar andra företag om ni har förgiftat dem."
    ]),
    learningObjectives: [
      { id: "lo1", text: L(["Find out fast whether a compromised dependency reached your builds", "Snabbt ta reda på om ett komprometterat beroende nått era byggen"]), teaser: L(["What you are made of", "Vad ni är gjorda av"]) },
      { id: "lo2", text: L(["Treat build machines and developer laptops as compromised hosts", "Behandla byggmaskiner och utvecklardatorer som komprometterade"]), teaser: L(["The workshop, not only the product", "Verkstaden, inte bara produkten"]) },
      { id: "lo3", text: L(["Act as a responsible supplier when your own product is affected", "Agera som en ansvarsfull leverantör när er egen produkt är drabbad"]), teaser: L(["When you are the third party", "När ni är tredje part"]) },
      { id: "lo4", text: L(["Govern which code enters your software automatically", "Styra vilken kod som automatiskt kommer in i er programvara"]), teaser: L(["Who decides what comes in", "Vem som bestämmer vad som kommer in"]) }
    ],
    mitre: ["T1195.001", "T1059.007", "T1552", "T1528", "T1659", "T1565"],
    frameworks: {
      nistCsf: ["GV.SC", "ID.AM", "ID.RA", "PR.PS", "DE.CM", "RS.MA", "RS.CO", "RS.MI"],
      iso27001: ["A.5.19", "A.5.21", "A.5.22", "A.5.24", "A.5.26", "A.8.8", "A.8.25", "A.8.28", "A.8.30", "A.8.32"]
    },
    minStages: 3,
    maxStages: 6,
    constraints: { startWindow: "business-hours", startTime: "08:30" },
    actor: { types: ["criminal"], motivation: L(["Financial: payment diversion and stolen tokens for further attacks", "Ekonomisk: omdirigerade betalningar och stulna token för fler angrepp"]), capability: "high" },
    variables: {
      laptops: { min: 4, max: 60, scaleBy: "size" },
      sdkDownloads: { min: 300, max: 40000, scaleBy: "size", step: 10 },
      diverted: { min: 4000, max: 90000, scaleBy: "size", step: 500, currency: true },
      deps: { min: 600, max: 3200, step: 10 }
    },
    roles: ["incidentCommander", "devLead", "ciso", "socLead", "itOps", "cloudLead", "serviceOwner", "comms", "legal", "dpo", "ceo"],

    groundTruth: {
      rootCause: L([
        "The maintainer of “tinyfmt”, a small formatting library with millions of weekly downloads, was phished through a fake registry security notice. The attacker published three versions with an install script that stole environment variables and tokens, and browser code that replaced bank details on payment pages. {{org.name}}'s dependency bot updated the lockfile overnight and auto-merged it. The portal build deployed at 07:00 carried the browser code; CI runners and {{num.laptops}} developer laptops ran the install script. The stolen registry token from CI was then used to publish a poisoned version of the company's own customer SDK.",
        "Den som underhåller ”tinyfmt”, ett litet formateringsbibliotek med miljontals nedladdningar i veckan, lurades via ett falskt säkerhetsmeddelande från paketregistret. Angriparen publicerade tre versioner med ett installationsskript som stal miljövariabler och token, och webbläsarkod som bytte ut bankuppgifter på betalsidor. {{org.name}}s beroenderobot uppdaterade låsfilen under natten och slog ihop ändringen automatiskt. Portalbygget som driftsattes 07.00 innehöll webbläsarkoden; CI-maskiner och {{num.laptops}} utvecklardatorer körde installationsskriptet. Den stulna registertoken från CI användes sedan för att publicera en förgiftad version av företagets egen kund-SDK."
      ]),
      attackerTimeline: [
        { at: -4320, text: L(["Look-alike registry domain registered.", "En efterliknande domän för registret registreras."]) },
        { at: -660, text: L(["Maintainer phished; malicious versions published.", "Underhållaren lurad; skadliga versioner publiceras."]) },
        { at: -300, text: L(["Dependency bot merges the update; CI runs the install script.", "Beroenderoboten slår ihop uppdateringen; CI kör installationsskriptet."]) },
        { at: -90, text: L(["Customer portal deployed with the payment-swapping code.", "Kundportalen driftsätts med koden som byter betalningsuppgifter."]) },
        { at: 300, text: L(["Stolen registry token publishes a poisoned SDK version.", "Den stulna registertoken publicerar en förgiftad SDK-version."]) }
      ]
    },

    hiddenFacts: [
      { id: "hf-bot", revealStage: "p2", text: L(["The bot's overnight lockfile update was merged automatically and ran on every CI runner.", "Robotens nattliga uppdatering av låsfilen slogs ihop automatiskt och kördes på varje CI-maskin."]) },
      { id: "hf-sdk", revealStage: "p4", text: L(["The CI registry token was taken and used to push version 3.8.1 of your SDK.", "Registertoken från CI togs och användes för att publicera version 3.8.1 av er SDK."]) },
      { id: "hf-tree", revealStage: "p6", text: L(["Hundreds of indirect packages run install scripts, and nobody reviews what the bot merges.", "Hundratals indirekta paket kör installationsskript, och ingen granskar vad roboten slår ihop."]) }
    ],

    stages: [
      {
        id: "p1",
        mandatory: true,
        clock: 0,
        title: L(["An advisory before coffee", "En varning före kaffet"]),
        narrative: L([
          "{{time.T+0|weekday|cap}}, {{time.T+0|clock}}. Developer chat channels around the world are lighting up. The package registry has pulled three versions of “tinyfmt”, a tiny library for formatting text, after its maintainer's account was taken over during the night.\n\nNobody at {{org.name}} has heard of tinyfmt. {{person.devLead.name}} is fairly sure you do not use it. Then someone points out that libraries are rarely chosen; they arrive with other libraries.",
          "{{time.T+0|weekday|cap}}, klockan {{time.T+0|clock}}. Utvecklarkanaler över hela världen lyser upp. Paketregistret har dragit tillbaka tre versioner av ”tinyfmt”, ett litet bibliotek för att formatera text, efter att underhållarens konto kapats under natten.\n\nIngen på {{org.name}} har hört talas om tinyfmt. {{person.devLead.name}} är ganska säker på att ni inte använder det. Sedan påpekar någon att bibliotek sällan väljs; de följer med andra bibliotek."
        ]),
        injects: [
          inj("i1-1", 0, "advisory", "csirt", "critical", "confirmed", [
            "Malicious versions of “tinyfmt” (4.2.1–4.2.3) published 23:10–02:40. Install script exfiltrates environment variables and tokens; browser bundle alters payment details on web pages. Treat any system that installed them as compromised.",
            "Skadliga versioner av ”tinyfmt” (4.2.1–4.2.3) publicerade 23.10–02.40. Installationsskriptet för ut miljövariabler och token; webbläsarkoden ändrar betalningsuppgifter på webbsidor. Behandla varje system som installerat dem som komprometterat."
          ], { headline: ["Compromised package: tinyfmt", "Komprometterat paket: tinyfmt"], tests: ["lo1"] }),
          inj("i1-2", 15, "chat", "person.devLead", "medium", "misleading", [
            "“We pin our versions, so even if something pulls tinyfmt in, we'd be on an old one. I think we're fine.”",
            "”Vi låser våra versioner, så även om något drar in tinyfmt skulle vi ligga på en gammal. Jag tror att vi klarar oss.”"
          ], { facilitatorNote: ["Pinning only helps if nothing updates the pins. Something did.", "Låsta versioner hjälper bara om inget uppdaterar låsningen. Något gjorde det."], tests: ["lo1"] })
        ],
        questions: {
          technical: [
            q("How do you find every place tinyfmt is used, including indirect dependencies?", "Hur hittar ni varje ställe där tinyfmt används, även indirekta beroenden?", ["devLead"]),
            q("Did anything install or build new packages overnight?", "Installerade eller byggde något nya paket under natten?", ["devLead", "cloudLead"]),
            q("Which machines would have run an install script?", "Vilka maskiner skulle ha kört ett installationsskript?", ["itOps", "devLead"])
          ],
          executive: [
            q("Is this your incident before you know you are affected?", "Är det här er incident innan ni vet att ni är drabbade?", ["incidentCommander", "ciso"]),
            q("What would it mean for customers if the portal shows wrong bank details?", "Vad skulle det innebära för kunderna om portalen visar fel bankuppgifter?", ["serviceOwner"]),
            q("Who decides to stop deployments?", "Vem bestämmer att driftsättningar ska stoppas?", ["incidentCommander", "devLead"])
          ]
        },
        challenges: [ch("A major release to the customer portal is scheduled for 10:00.", "En stor release av kundportalen är planerad till 10.00.")],
        decision: dec("d1", "incidentCommander", ["What do you do now?", "Vad gör ni nu?"], [
          ["Freeze deployments and builds, and search every lockfile and build log for tinyfmt now.", "Frys driftsättningar och byggen, och sök i varje låsfil och bygglogg efter tinyfmt nu."],
          ["Ask teams to check whether they use tinyfmt directly and report back by lunch.", "Be teamen kontrollera om de använder tinyfmt direkt och rapportera till lunch."],
          ["Go ahead with the 10:00 release, which carries a fix promised to a key customer, while a small team checks the lockfiles in parallel.", "Genomför releasen 10.00, som innehåller en rättning ni lovat en viktig kund, medan ett litet team kontrollerar låsfilerna parallellt."]
        ], {
          knowns: [["A widely used package was poisoned overnight.", "Ett allmänt använt paket förgiftades under natten."]],
          uncertainties: [["Whether it is anywhere in your software.", "Om det finns någonstans i er programvara."]],
          tradeoffs: {
            operational: ["A freeze delays the release the business is waiting for.", "En frysning försenar releasen som verksamheten väntar på."],
            security: ["Checking only direct dependencies misses most of the risk.", "Att bara kontrollera direkta beroenden missar det mesta av risken."],
            legal: ["Shipping known-bad code to customers is hard to defend.", "Att leverera känd skadlig kod till kunder är svårt att försvara."],
            reputational: ["Developers worldwide are watching who reacts well.", "Utvecklare över hela världen ser vem som reagerar bra."]
          },
          evaluation: [["Checks the full dependency tree and build history before trusting assumptions", "Kontrollerar hela beroendeträdet och byggnadshistoriken innan antaganden tas för givna"]],
          pushback: {
            A: [
              pb(["The promised fix", "Den utlovade rättningen"], ["The morning release carries a fix promised to your biggest customer, and their account manager is already asking for a time. Your search may well show you were never affected. How long will you hold the release on a maybe?", "Morgonens release innehåller en rättning som utlovats till er största kund, och deras kundansvarige frågar redan efter en tid. Sökningen kan mycket väl visa att ni aldrig var drabbade. Hur länge håller ni inne releasen på ett kanske?"]),
              pb(["An unrelated hotfix", "En orelaterad snabbrättning"], ["Another team needs to ship a hotfix for an unrelated bug that is hurting customers right now. Your freeze blocks it too. Do you make an exception, who decides, and what stops every team asking for one?", "Ett annat team behöver skicka ut en snabbrättning för ett orelaterat fel som drabbar kunder just nu. Er frysning stoppar den också. Gör ni ett undantag, vem bestämmer, och vad hindrar alla andra team från att be om ett?"]),
              pb(["A search that takes all day", "En sökning som tar hela dagen"], ["{{person.devLead.name}} warns that there are dozens of repositories, some with no active owner, and build logs are kept only briefly. A full search could take all day. Is a freeze that long proportionate for a package nobody has heard of?", "{{person.devLead.name}} varnar för att det finns dussintals kodförråd, en del utan aktiv ägare, och att byggloggar bara sparas en kort tid. En fullständig sökning kan ta hela dagen. Är en så lång frysning rimlig för ett paket som ingen har hört talas om?"])
            ],
            B: [
              pb(["Nobody chose it", "Ingen valde det"], ["Someone has already pointed out that libraries arrive with other libraries. Teams checking for direct use will almost all answer “no”. What will a “no” from them actually tell you?", "Någon har redan påpekat att bibliotek följer med andra bibliotek. Team som letar efter direkt användning kommer nästan alla att svara ”nej”. Vad säger ett ”nej” från dem er egentligen?"]),
              pb(["Until lunch", "Fram till lunch"], ["The advisory says any system that installed the bad versions is compromised. If one did, builds and deployments keep running on it until lunch. What could happen in those hours that you cannot undo?", "Varningen säger att varje system som installerat de skadliga versionerna är komprometterat. Om något gjorde det fortsätter byggen och driftsättningar att köras på det fram till lunch. Vad kan hända under de timmarna som ni inte kan göra ogjort?"]),
              pb(["“Is this mandatory?”", "”Är det här obligatoriskt?”"], ["Two team leads reply that they are mid-sprint and will look after the release, and one asks whether this is mandatory. A request is easy to defer. Do you make it an order, and on whose authority?", "Två teamledare svarar att de är mitt i en sprint och tittar på det efter releasen, och en frågar om det är obligatoriskt. En förfrågan är lätt att skjuta upp. Gör ni det till en order, och med vems mandat?"])
            ],
            C: [
              pb(["Shipping against an advisory", "Leverera trots varningen"], ["{{person.legal.name}} asks: if tinyfmt turns out to be in the release, you will have shipped code that an official advisory told you to treat as compromised, knowingly. Is one customer's fix worth defending that?", "{{person.legal.name}} frågar: om tinyfmt visar sig finnas i releasen har ni medvetet levererat kod som en officiell varning sa att ni skulle behandla som komprometterad. Är en kunds rättning värd att försvara det?"]),
              pb(["A match, half an answer", "En träff, ett halvt svar"], ["Shortly before the release, the small team finds tinyfmt in a lockfile, but cannot yet say which version or which product it ends up in. Do you stop the release at the last minute on half an answer?", "Strax före releasen hittar det lilla teamet tinyfmt i en låsfil, men kan ännu inte säga vilken version eller i vilken produkt det hamnar. Stoppar ni releasen i sista minuten på ett halvt svar?"]),
              pb(["The build installs too", "Bygget installerar också"], ["{{person.devLead.name}} notes that the release build itself installs packages fresh on the build machines. If any of them is a bad version, its install script runs during the very build you approved. Do you still press the button?", "{{person.devLead.name}} påpekar att releasebygget självt installerar paket på nytt på byggmaskinerna. Om något av dem är en skadlig version körs dess installationsskript under just det bygge ni godkände. Trycker ni ändå på knappen?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["The freeze holds", "Frysningen står"], [
              io(["Someone else shipped it", "Någon annan skickade ut det"], ["News breaks that another company deployed this morning and has had to pull its web shop. In the room, the freeze suddenly looks like foresight.", "Det kommer nyheter om att ett annat företag driftsatte i morse och har fått stänga sin webbutik. I rummet ser frysningen plötsligt ut som framsynthet."], ["Another company that deployed this morning has made the news.", "Ett annat företag som driftsatte i morse har hamnat i nyheterna."]),
              io(["The CEO wants the release", "Vd vill ha releasen"], ["{{person.ceo.name}} calls: the biggest customer has escalated the delayed fix, and the release must go out today unless you can show it is affected. Nobody can show that yet.", "{{person.ceo.name}} ringer: den största kunden har eskalerat den försenade rättningen, och releasen ska ut i dag om ni inte kan visa att den är drabbad. Det kan ingen visa ännu."], ["The biggest customer has escalated the delayed fix to the CEO.", "Den största kunden har eskalerat den försenade rättningen till vd."], { reopen: true }),
              io(["Repositories without owners", "Kodförråd utan ägare"], ["The search stalls on a dozen repositories with no active owner. Nobody can say whether they still build anything, or whether anyone would notice if they did.", "Sökningen fastnar på ett dussin kodförråd utan aktiv ägare. Ingen kan säga om de fortfarande bygger något, eller om någon skulle märka det."], ["A dozen repositories have no owner who can vouch for them.", "Ett dussin kodförråd saknar en ägare som kan gå i god för dem."])
            ]),
            ir("i2", { notChosen: "A" }, ["Building as usual", "Byggen som vanligt"], [
              io(["“Not us”", "”Inte vi”"], ["The first answers come back: no team uses tinyfmt directly, and nobody remembers adding it. Some take that as the all-clear.", "De första svaren kommer in: inget team använder tinyfmt direkt, och ingen minns att de lagt till det. En del tar det som klartecken."], ["The first answers said nobody uses tinyfmt directly.", "De första svaren sa att ingen använder tinyfmt direkt."]),
              io(["Another build ran", "Ännu ett bygge kördes"], ["While the checks go on, a scheduled build starts on the CI runners and installs packages fresh. Nobody looked at what it pulled in before it finished.", "Medan kontrollerna pågår startar ett schemalagt bygge på CI-maskinerna och installerar paket på nytt. Ingen tittade på vad det drog in innan det var klart."], ["Another build ran on the CI runners before anyone checked it.", "Ännu ett bygge kördes på CI-maskinerna innan någon kontrollerade det."], { reopen: true }),
              io(["The page looks normal", "Sidan ser normal ut"], ["The portal team opens the payment page in their own browsers and sees nothing odd. Nobody knows whether that means anything.", "Portalteamet öppnar betalsidan i sina egna webbläsare och ser inget konstigt. Ingen vet om det betyder något."], ["The portal team saw nothing odd on the payment page in their own browsers.", "Portalteamet såg inget konstigt på betalsidan i sina egna webbläsare."])
            ]),
            ir("i3", { chosen: "A" }, ["The freeze in practice", "Frysningen i praktiken"], [
              io(["Everyone complies", "Alla följer"], ["Every central pipeline is paused within ten minutes, and the team leads confirm it in the channel. For once, a freeze actually holds.", "Varje central pipeline pausas inom tio minuter, och teamledarna bekräftar det i kanalen. För en gångs skull håller en frysning faktiskt."], ["All central pipelines were paused within ten minutes.", "Alla centrala pipelines pausades inom tio minuter."]),
              io(["A way around", "En väg runt"], ["One team deploys through its own script, outside the central pipeline. Nobody told them about the freeze, and they shipped a small update shortly after it began.", "Ett team driftsätter med ett eget skript, vid sidan av den centrala pipelinen. Ingen hade berättat om frysningen för dem, och de skickade ut en mindre uppdatering strax efter att den började."], ["One team deployed through its own script despite the freeze.", "Ett team driftsatte med ett eget skript trots frysningen."], { reopen: true }),
              io(["Search by hand", "Sökning för hand"], ["The code-hosting search skips large lockfiles, so {{person.devLead.name}} has to clone and search each repository one by one. The answer will take longer than promised.", "Kodtjänstens sökfunktion hoppar över stora låsfiler, så {{person.devLead.name}} måste klona och söka igenom varje kodförråd för sig. Svaret kommer att dröja längre än utlovat."], ["Lockfiles must be searched repository by repository.", "Låsfilerna måste sökas igenom kodförråd för kodförråd."])
            ]),
            ir("i4", { chosen: "A" }, ["Word gets out", "Det sprids"], [
              io(["A public post", "Ett offentligt inlägg"], ["A developer posts in a public forum that {{org.name}} has frozen everything over tinyfmt. Replies ask whether you are affected, and you have no answer yet.", "En utvecklare skriver i ett öppet forum att {{org.name}} har fryst allt på grund av tinyfmt. Svaren frågar om ni är drabbade, och ni har inget svar ännu."], ["It is public that you froze deployments over tinyfmt.", "Det är offentligt att ni frös driftsättningar på grund av tinyfmt."], { meters: { media: 1 } }),
              io(["Peers ask for help", "Andra ber om hjälp"], ["Two other companies' security teams ask to copy your search method. It is flattering, and it costs {{person.devLead.name}} an hour of answering questions.", "Säkerhetsteamen på två andra företag ber att få kopiera er sökmetod. Det är smickrande, och det kostar {{person.devLead.name}} en timme av frågor och svar."], ["Other companies are copying your search method.", "Andra företag kopierar er sökmetod."]),
              io(["“A routine check”", "”En rutinkontroll”"], ["Sales tells the biggest customer that the delay is due to “a routine check”. The phrase is now in an email you cannot take back.", "Säljavdelningen säger till den största kunden att förseningen beror på ”en rutinkontroll”. Formuleringen står nu i ett mejl som inte går att ta tillbaka."], ["Sales told the biggest customer the delay was a routine check.", "Säljavdelningen sa till den största kunden att förseningen var en rutinkontroll."])
            ]),
            ir("i5", { chosen: "B" }, ["The answers come in", "Svaren kommer in"], [
              io(["Answered without looking", "Svar utan att titta"], ["One team lead answers “no” for three teams at once. Asked how they checked, the team lead admits they did not.", "En teamledare svarar ”nej” för tre team på en gång. På frågan hur det kontrollerades medger teamledaren att det inte gjordes."], ["Several “no” answers were given without any check.", "Flera ”nej” gavs utan någon kontroll."]),
              io(["Half are silent", "Hälften tiger"], ["By late morning, half the teams have not answered at all. The request is sitting unread among a hundred other messages.", "Fram emot lunch har hälften av teamen inte svarat alls. Förfrågan ligger oläst bland hundra andra meddelanden."], ["Half the teams had not answered by late morning.", "Hälften av teamen hade inte svarat fram emot lunch."]),
              io(["A junior digs deeper", "En junior gräver djupare"], ["A junior developer runs a full dependency search on their own initiative and asks whether to share the results. Their manager says to stick to what was asked.", "En junior utvecklare kör på eget initiativ en fullständig sökning i beroendeträdet och frågar om resultatet ska delas. Chefen säger att hen ska hålla sig till det som efterfrågades."], ["A junior developer's full dependency search has not been shared.", "En junior utvecklares fullständiga beroendesökning har inte delats."])
            ]),
            ir("i6", { chosen: "B" }, ["Business as usual", "Allt som vanligt"], [
              io(["The release ships", "Releasen går ut"], ["With no freeze ordered, the morning release goes out on schedule. The biggest customer thanks you for keeping your promise.", "Utan någon order om frysning går morgonens release ut enligt plan. Den största kunden tackar för att ni höll ert löfte."], ["The morning release went out on schedule.", "Morgonens release gick ut enligt plan."]),
              io(["The release manager holds", "Releaseansvarig håller emot"], ["The release manager refuses to ship without a clear order either way, and asks in writing whether tinyfmt has been ruled out.", "Releaseansvarig vägrar skicka ut något utan en tydlig order åt något håll, och frågar skriftligt om tinyfmt har uteslutits."], ["The release manager is holding the release until there is a written order.", "Releaseansvarig håller inne releasen tills det finns en skriftlig order."], { reopen: true }),
              io(["Overruled on record", "Överkörd i protokollet"], ["{{person.ciso.name}} had asked for a freeze, and now writes to the incident commander noting that the request was declined.", "{{person.ciso.name}} hade bett om en frysning och skriver nu till incidentledaren och noterar att begäran avslogs."], ["The CISO's request for a freeze is on record as declined.", "CISO:s begäran om frysning finns dokumenterad som avslagen."])
            ]),
            ir("i7", { chosen: "C" }, ["The release goes out", "Releasen går ut"], [
              io(["The customer is happy", "Kunden är nöjd"], ["The biggest customer confirms that the fix works and thanks {{person.ceo.name}} personally. The decision looks sound.", "Den största kunden bekräftar att rättningen fungerar och tackar {{person.ceo.name}} personligen. Beslutet ser klokt ut."], ["The biggest customer received the promised fix and is satisfied.", "Den största kunden fick den utlovade rättningen och är nöjd."]),
              io(["Late anyway", "Sen ändå"], ["The release build fails an unrelated test and goes out an hour late. You took the risk and still missed the promised time.", "Releasebygget fallerar på ett orelaterat test och går ut en timme sent. Ni tog risken och missade ändå den utlovade tiden."], ["The release went out an hour late for an unrelated reason.", "Releasen gick ut en timme sent av ett orelaterat skäl."]),
              io(["A log nobody read", "En logg som ingen läste"], ["The release build installed hundreds of packages. The small team had no time to read its log before the deployment went live.", "Releasebygget installerade hundratals paket. Det lilla teamet hann inte läsa loggen innan driftsättningen gick live."], ["Nobody read the release build's install log before it went live.", "Ingen läste releasebyggets installationslogg innan den gick live."])
            ]),
            ir("i8", { chosen: "C" }, ["Two tracks at once", "Två spår samtidigt"], [
              io(["The checkers are pulled", "Kontrollanterna dras bort"], ["Two of the three people checking lockfiles are pulled in to support the release. The check stalls for an hour.", "Två av de tre som kontrollerar låsfilerna dras in för att stötta releasen. Kontrollen står still i en timme."], ["The lockfile check stalled while its people supported the release.", "Kontrollen av låsfilerna stod still medan personalen stöttade releasen."], { reopen: true }),
              io(["Signed off in writing", "Godkänt skriftligt"], ["The release manager asks for written confirmation that the release is unaffected. The incident commander signs it before the check is finished.", "Releaseansvarig ber om en skriftlig bekräftelse på att releasen inte är drabbad. Incidentledaren skriver under innan kontrollen är klar."], ["The release was signed off in writing before the check finished.", "Releasen godkändes skriftligt innan kontrollen var klar."]),
              io(["Nothing said outside", "Inget sagt utåt"], ["{{person.comms.name}} asks whether to say anything to customers about tinyfmt. With the release going ahead, the answer is no, and customers hear nothing from you.", "{{person.comms.name}} frågar om ni ska säga något till kunderna om tinyfmt. Eftersom releasen genomförs blir svaret nej, och kunderna hör ingenting från er."], ["No customer statement on tinyfmt was made that morning.", "Inget besked om tinyfmt gick ut till kunderna den förmiddagen."])
            ])
          ]
        }),
        facilitator: fac(
          ["The comfortable assumption (“we pin”) is the trap. Push for evidence from lockfiles and build logs.", "Det bekväma antagandet (”vi låser”) är fällan. Driv på för belägg från låsfiler och byggloggar."],
          ["Freeze, search lockfiles and build logs for the bad versions across all repositories.", "Frys, sök i låsfiler och byggloggar efter de skadliga versionerna i alla kodförråd."],
          [["Ask: who or what changed your lockfiles this week?", "Fråga: vem eller vad har ändrat era låsfiler den här veckan?"]]
        )
      },
      {
        id: "p2",
        mandatory: true,
        clock: 60,
        title: L(["The bot merged it", "Roboten slog ihop det"]),
        twist: L(["Your dependency bot updated a lockfile at 02:15 and auto-merged it. tinyfmt 4.2.2 arrived through a logging library. The install script ran on every CI runner and on {{num.laptops}} developer laptops, and the 07:00 portal build carried the browser code.", "Er beroenderobot uppdaterade en låsfil 02.15 och slog ihop den automatiskt. tinyfmt 4.2.2 följde med ett loggbibliotek. Installationsskriptet kördes på varje CI-maskin och på {{num.laptops}} utvecklardatorer, och portalbygget 07.00 innehöll webbläsarkoden."]),
        twistKind: "cause",
        branches: [
          { when: { decision: "d1", option: "A" }, narrativeAppend: { en: "Because deployments were frozen, the fix promised to your biggest customer did not ship at 10:00, and their account manager has called twice.", sv: "Eftersom driftsättningarna frystes skickades inte rättningen som utlovats till er största kund ut klockan 10, och deras kundansvarige har ringt två gånger." } }
        ],
        assumptionChallenged: L(["We pin versions, so we are not affected.", "Vi låser versioner, så vi är inte drabbade."]),
        reveals: ["hf-bot"],
        narrative: L([
          "{{time.T+60|clock}}. {{person.devLead.name}} searches every lockfile in the company for tinyfmt. It appears in fourteen places, never as something anyone chose, always as a dependency of a dependency.\n\nThe version numbers are the problem. Most are old and safe, but one lockfile changed overnight. The change was not made by a person, and nobody reviewed it.",
          "Klockan {{time.T+60|clock}}. {{person.devLead.name}} söker igenom varje låsfil i företaget efter tinyfmt. Det förekommer på fjorton ställen, aldrig som något någon har valt, alltid som ett beroende till ett beroende.\n\nVersionsnumren är problemet. De flesta är gamla och säkra, men en låsfil ändrades under natten. Ändringen gjordes inte av en människa, och ingen granskade den."
        ]),
        injects: [
          inj("i2-1", 60, "logExcerpt", "person.devLead", "critical", "confirmed", [
            "portal-web: lockfile updated by dependency bot 02:15 (“chore: bump log-pretty 2.9 → 2.10”), auto-merged 02:16. Pulls tinyfmt 4.2.2. CI install step: postinstall ran on runners 1–6. Build 07:00 deployed to production.",
            "portal-web: låsfilen uppdaterad av beroenderoboten 02.15 (”chore: bump log-pretty 2.9 → 2.10”), automatiskt sammanslagen 02.16. Drar in tinyfmt 4.2.2. CI-installationssteget: postinstall kördes på maskin 1–6. Bygget 07.00 driftsatt i produktion."
          ], { reveals: ["hf-bot"], tests: ["lo1", "lo2"] }),
          inj("i2-2", 90, "edrAlert", "edr", "high", "confirmed", [
            "Node process spawned outbound connections to {{asset.c2Domain}} during package install on {{num.laptops}} developer laptops between 08:05 and 08:40.",
            "Node-processer öppnade utgående anslutningar till {{asset.c2Domain}} under paketinstallation på {{num.laptops}} utvecklardatorer mellan 08.05 och 08.40."
          ], { tests: ["lo2"] })
        ],
        questions: {
          technical: [
            q("What secrets were in the environment on the CI runners and laptops?", "Vilka hemligheter fanns i miljön på CI-maskinerna och datorerna?", ["devLead", "cloudLead"]),
            q("Do you roll back the portal, or patch forward?", "Rullar ni tillbaka portalen, eller rättar ni framåt?", ["devLead", "serviceOwner"]),
            q("Did freezing deployments stop anything that would have made it worse?", "Stoppade frysningen av driftsättningar något som skulle ha gjort det värre?", ["devLead"], "d1")
          ],
          executive: [
            q("Is the customer portal safe to keep running right now?", "Är kundportalen säker att låta vara igång just nu?", ["serviceOwner", "ciso"]),
            q("What do you tell the developers whose laptops are affected?", "Vad säger ni till utvecklarna vars datorer är drabbade?", ["ciso"]),
            q("If the 10:00 release had gone ahead, what would it have carried?", "Om releasen 10.00 hade genomförts, vad hade den innehållit?", ["incidentCommander"], "d1")
          ]
        },
        challenges: [ch("The CI runners hold the token that publishes your customer SDK to the registry.", "CI-maskinerna har den token som publicerar er kund-SDK till registret.")],
        decision: dec("d2", "ciso", ["How do you respond?", "Hur svarar ni?"], [
          ["Roll the portal back, take the portal offline if needed, revoke every secret CI and the laptops held, and rebuild the runners.", "Rulla tillbaka portalen, ta ner den vid behov, återkalla varje hemlighet som CI och datorerna hade och bygg om CI-maskinerna."],
          ["Patch the portal to remove tinyfmt and keep everything else running.", "Rätta portalen så att tinyfmt försvinner och låt allt annat vara igång."],
          ["Reimage the laptops and leave the CI tokens until you know what was taken.", "Installera om datorerna och låt CI-token vara tills ni vet vad som togs."]
        ], {
          knowns: [["The malicious code ran in CI, on laptops, and is live in the portal.", "Den skadliga koden kördes i CI, på datorer och är live i portalen."]],
          uncertainties: [["Which tokens were taken and whether they have been used.", "Vilka token som togs och om de har använts."]],
          tradeoffs: {
            operational: ["Revoking every CI secret stops all builds for a day.", "Att återkalla varje CI-hemlighet stoppar alla byggen i ett dygn."],
            security: ["A token left active is a door for the attacker's next step.", "En token som lämnas aktiv är en dörr för angriparens nästa steg."],
            legal: ["Customers using the portal now may be paying the wrong account.", "Kunder som använder portalen nu kan betala till fel konto."],
            reputational: ["Taking the portal down is visible; leaving it up is worse.", "Att ta ner portalen syns; att låta den vara uppe är värre."]
          },
          evaluation: [["Treats the build system as compromised, not only the product", "Behandlar byggsystemet som komprometterat, inte bara produkten"]],
          pushback: {
            A: [
              pb(["Nobody can pay", "Ingen kan betala"], ["With the portal offline, customers cannot log in or pay invoices in the middle of a business morning. {{person.serviceOwner.name}} asks whether a rollback alone would do. Can you justify going offline before you know anyone was harmed?", "Med portalen nere kan kunderna varken logga in eller betala fakturor mitt under en arbetsförmiddag. {{person.serviceOwner.name}} frågar om det inte räcker med en tillbakarullning. Kan ni motivera att ta ner den innan ni vet att någon har skadats?"]),
              pb(["A build system with no keys", "Ett byggsystem utan nycklar"], ["Revoking every CI secret also stops the clean portal build you need, until each secret is reissued and the runners rebuilt. {{person.devLead.name}} asks which ones come back first. How do you rebuild with a pipeline that has no keys?", "Att återkalla varje CI-hemlighet stoppar också det rena portalbygge ni behöver, tills varje hemlighet har utfärdats på nytt och CI-maskinerna byggts om. {{person.devLead.name}} frågar vilka som ska tillbaka först. Hur bygger ni om med en kedja som saknar nycklar?"]),
              pb(["Locking out your helpers", "Låser ute era hjälpare"], ["The {{num.laptops}} developers whose laptops ran the script are the people who know the build system best. Revoking their tokens locks them out of chat, mail and code in the middle of the incident. Do you cut off the people you need most?", "De {{num.laptops}} utvecklarna vars datorer körde skriptet är de som kan byggsystemet bäst. Att återkalla deras token stänger ute dem från chatt, mejl och kod mitt under incidenten. Kapar ni de människor ni behöver mest?"])
            ],
            B: [
              pb(["The tokens are still live", "Token är fortfarande giltiga"], ["The patch removes tinyfmt from the portal, but every token the install script read on the CI runners is still valid, including the one that publishes your customer SDK. What stops someone using them?", "Rättningen tar bort tinyfmt ur portalen, men varje token som installationsskriptet läste på CI-maskinerna är fortfarande giltig, även den som publicerar er kund-SDK. Vad hindrar någon från att använda dem?"]),
              pb(["Built on dirty machines", "Byggd på smutsiga maskiner"], ["Patching forward means a new build, on the same CI runners that ran the malicious install script this morning. Can you trust a fix that was built on machines you consider compromised?", "Att rätta framåt kräver ett nytt bygge, på samma CI-maskiner som körde det skadliga installationsskriptet i morse. Kan ni lita på en rättning som byggts på maskiner ni betraktar som komprometterade?"]),
              pb(["Live while you patch", "Uppe medan ni rättar"], ["The patch needs an hour to build and test. During that hour the portal keeps serving code that the advisory says alters payment details. {{person.serviceOwner.name}} asks whether customers are paying right now. What do you answer?", "Rättningen behöver en timme för att byggas och testas. Under den timmen fortsätter portalen att leverera kod som enligt varningen ändrar betalningsuppgifter. {{person.serviceOwner.name}} frågar om kunder betalar just nu. Vad svarar ni?"])
            ],
            C: [
              pb(["What about the portal?", "Och portalen då?"], ["This plan does nothing about the portal, which is live with the code that alters payment details. {{person.serviceOwner.name}} asks who decided it can stay up as it is. Who did, and on what grounds?", "Den här planen gör ingenting åt portalen, som är uppe med koden som ändrar betalningsuppgifter. {{person.serviceOwner.name}} frågar vem som bestämde att den kan vara uppe som den är. Vem gjorde det, och på vilka grunder?"]),
              pb(["“Until you know” never comes", "”Tills ni vet” kommer aldrig"], ["{{person.devLead.name}} says there is no log of what an install script reads; you will never know exactly what was taken from CI. If certainty never arrives, when do you revoke the tokens?", "{{person.devLead.name}} säger att det inte finns någon logg över vad ett installationsskript läser; ni kommer aldrig att veta exakt vad som togs från CI. Om vissheten aldrig kommer, när återkallar ni då token?"]),
              pb(["A day without laptops", "En dag utan datorer"], ["Reimaging {{num.laptops}} laptops will take {{person.itOps.name}}'s team the rest of the day, and those developers know the build system best. Who works on the incident while their machines are being wiped?", "Att installera om {{num.laptops}} datorer tar {{person.itOps.name}}s team resten av dagen, och de utvecklarna kan byggsystemet bäst. Vem arbetar med incidenten medan deras maskiner rensas?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["Everything revoked", "Allt återkallat"], [
              io(["The rollback is clean", "Tillbakarullningen är ren"], ["The rolled-back portal build is checked against its lockfile: no trace of the bad versions. {{person.devLead.name}} calls it the first good news of the day.", "Det tillbakarullade portalbygget kontrolleras mot sin låsfil: inga spår av de skadliga versionerna. {{person.devLead.name}} kallar det dagens första goda nyhet."], ["The rolled-back portal build was verified free of the bad versions.", "Det tillbakarullade portalbygget är kontrollerat och fritt från de skadliga versionerna."]),
              io(["An invoice that cannot wait", "En faktura som inte kan vänta"], ["A large customer calls: with the portal down, they cannot pay an invoice due today and want to know who covers the late fee. {{person.serviceOwner.name}} asks whether the portal can come back up now.", "En stor kund ringer: med portalen nere kan de inte betala en faktura som förfaller i dag, och de vill veta vem som står för förseningsavgiften. {{person.serviceOwner.name}} frågar om portalen kan komma upp igen nu."], ["A large customer could not pay a due invoice while the portal was down.", "En stor kund kunde inte betala en förfallen faktura medan portalen var nere."], { reopen: true, meters: { trust: -1 } }),
              io(["The list may be short", "Listan kan vara ofullständig"], ["While revoking, {{person.cloudLead.name}} finds environment variables on one runner that no inventory lists. You cannot be sure your list of secrets to revoke is complete.", "Under återkallelsen hittar {{person.cloudLead.name}} miljövariabler på en CI-maskin som ingen förteckning tar upp. Ni kan inte vara säkra på att er lista över hemligheter att återkalla är komplett."], ["The inventory of CI secrets is known to be incomplete.", "Förteckningen över CI-hemligheter är känd för att vara ofullständig."])
            ]),
            ir("i2", { notChosen: "A" }, ["The tokens stay valid", "Token förblir giltiga"], [
              io(["No sign of use", "Inga tecken på användning"], ["{{person.socLead.name}} watches the CI tokens for an hour and sees nothing unusual. The room takes the quiet as a sign that nobody is interested in them.", "{{person.socLead.name}} bevakar CI-token i en timme och ser inget ovanligt. Rummet tar tystnaden som ett tecken på att ingen är intresserad av dem."], ["No unusual use of the CI tokens was seen in the first hour.", "Ingen ovanlig användning av CI-token syntes den första timmen."]),
              io(["The advisory changes", "Varningen ändras"], ["The advisory is updated: tokens stolen by the install script are already being used against other organisations' accounts. Treat every token the script could read as burned.", "Varningen uppdateras: token som installationsskriptet stal används redan mot andra organisationers konton. Behandla varje token som skriptet kunde läsa som förbrukad."], ["The advisory now says stolen tokens are being used against other organisations.", "Varningen säger nu att stulna token används mot andra organisationer."], { reopen: true }),
              io(["A login from abroad", "En inloggning från utlandet"], ["A developer's code-hosting account shows a login from an unfamiliar country this morning. The developer says it might be a travel VPN, but is not sure.", "En utvecklares konto på kodtjänsten visar en inloggning från ett okänt land i morse. Utvecklaren säger att det kan vara en rese-VPN, men är inte säker."], ["A developer's code-hosting account had an unexplained login this morning.", "En utvecklares konto på kodtjänsten hade en oförklarad inloggning i morse."])
            ]),
            ir("i3", { chosen: "A" }, ["The portal goes dark", "Portalen släcks"], [
              io(["Phones light up", "Telefonerna går varma"], ["Support's queue triples within the hour as customers find a maintenance page instead of their invoices. The agents have no approved explanation to give.", "Supportens kö tredubblas inom en timme när kunderna möts av en underhållssida i stället för sina fakturor. Handläggarna har ingen godkänd förklaring att ge."], ["Support's queue tripled while the portal was offline.", "Supportens kö tredubblades medan portalen var nere."], { meters: { trust: -1 } }),
              io(["Few notice", "Få märker något"], ["Traffic is low at this hour, and only a handful of customers try the portal while it is down. {{person.serviceOwner.name}} wonders aloud whether it was worth the fuss.", "Trafiken är låg vid den här tiden, och bara en handfull kunder försöker använda portalen medan den är nere. {{person.serviceOwner.name}} undrar högt om det var värt besväret."], ["Few customers tried the portal in its first hour offline.", "Få kunder försökte använda portalen under dess första timme nere."]),
              io(["An old bug returns", "En gammal bugg är tillbaka"], ["The rolled-back version brings back a known bug: some invoices show the wrong due date. It is harmless, but customers are already wary of anything odd on the portal.", "Den tillbakarullade versionen tar tillbaka en känd bugg: en del fakturor visar fel förfallodag. Den är ofarlig, men kunderna är redan misstänksamma mot allt konstigt i portalen."], ["The rolled-back portal shows wrong due dates on some invoices.", "Den tillbakarullade portalen visar fel förfallodag på en del fakturor."])
            ]),
            ir("i4", { chosen: "A" }, ["Rebuilding the workshop", "Verkstaden byggs om"], [
              io(["An ancient image", "En gammal grundavbild"], ["The base image for the CI runners is two years old and needs a day of patching before it can be trusted. Builds stay down until then.", "Grundavbilden för CI-maskinerna är två år gammal och behöver en dags uppdateringar innan den går att lita på. Byggena står still till dess."], ["The rebuilt CI runners need a day of patching before builds resume.", "De ombyggda CI-maskinerna behöver en dags uppdateringar innan byggena kan börja igen."]),
              io(["Back by lunch", "Igång till lunch"], ["{{person.itOps.name}}'s team rebuilds the runners from scratch faster than anyone expected. Builds are running again by lunch.", "{{person.itOps.name}}s team bygger om CI-maskinerna från grunden snabbare än någon väntat sig. Byggena går igen till lunch."], ["The CI runners were rebuilt and running again by lunch.", "CI-maskinerna var ombyggda och igång igen till lunch."]),
              io(["A laptop held back", "En dator hålls kvar"], ["One developer refuses to hand in their laptop: it holds a week of unpushed work for a customer. The developer promises to “be careful” with it.", "En utvecklare vägrar lämna in sin dator: den innehåller en veckas arbete för en kund som inte har checkats in. Utvecklaren lovar att ”vara försiktig” med den."], ["One affected laptop has not been handed in.", "En drabbad dator har inte lämnats in."])
            ]),
            ir("i5", { chosen: "B" }, ["The portal patch", "Rättningen av portalen"], [
              io(["Verified clean", "Kontrollerad och ren"], ["The patched payment page is checked line by line: tinyfmt is gone and the bank details are right. The portal stays up without a visible interruption.", "Den rättade betalsidan kontrolleras rad för rad: tinyfmt är borta och bankuppgifterna stämmer. Portalen är kvar uppe utan något synligt avbrott."], ["The patched payment page was verified free of tinyfmt.", "Den rättade betalsidan är kontrollerad och fri från tinyfmt."]),
              io(["Formatting breaks", "Formateringen går sönder"], ["Removing tinyfmt breaks number formatting on invoices: amounts show without separators. Customers start calling to ask whether the amounts are right.", "När tinyfmt tas bort går sifferformateringen på fakturorna sönder: beloppen visas utan avgränsare. Kunder börjar ringa och fråga om beloppen stämmer."], ["Invoice amounts look odd after the patch, worrying customers.", "Fakturabeloppen ser konstiga ut efter rättningen, vilket oroar kunderna."]),
              io(["Rushed through", "Igenomstressad"], ["The patch was merged with one quick approval and none of the usual tests. {{person.devLead.name}} is not sure what else it changed.", "Rättningen slogs ihop efter ett snabbt godkännande och utan de vanliga testerna. {{person.devLead.name}} är inte säker på vad mer den ändrade."], ["The portal patch shipped without the usual tests.", "Rättningen av portalen gick ut utan de vanliga testerna."], { reopen: true })
            ]),
            ir("i6", { chosen: "B" }, ["Everything else keeps running", "Allt annat rullar på"], [
              io(["Still calling out", "Ringer fortfarande ut"], ["The EDR keeps showing connections to {{asset.c2Domain}} from a few of the affected laptops, which are still in daily use.", "EDR-systemet visar fortsatt anslutningar till {{asset.c2Domain}} från några av de drabbade datorerna, som fortfarande används som vanligt."], ["Some affected laptops kept contacting the attacker's domain.", "Några drabbade datorer fortsatte kontakta angriparens domän."], { reopen: true }),
              io(["Code from dirty laptops", "Kod från smutsiga datorer"], ["Normal work goes on, and developers push code from the affected laptops all morning. Nobody can say which of those commits to trust.", "Det vanliga arbetet fortsätter, och utvecklare checkar in kod från de drabbade datorerna hela förmiddagen. Ingen kan säga vilka av de incheckningarna man kan lita på."], ["Code was pushed from affected laptops after the advisory.", "Kod checkades in från drabbade datorer efter varningen."]),
              io(["Out of scope, in writing", "Utanför, skriftligt"], ["{{person.socLead.name}} asks for written confirmation that the CI runners are out of scope for the response. Somebody has to sign it.", "{{person.socLead.name}} vill ha en skriftlig bekräftelse på att CI-maskinerna ligger utanför insatsen. Någon måste skriva under."], ["The SOC asked for a signed statement that CI is out of scope.", "SOC har begärt ett undertecknat besked om att CI ligger utanför insatsen."])
            ]),
            ir("i7", { chosen: "C" }, ["Reimaging the laptops", "Datorerna installeras om"], [
              io(["Half done by noon", "Hälften klart till lunch"], ["{{person.itOps.name}}'s team has half the laptops wiped and reinstalled by noon. The response looks well in hand.", "{{person.itOps.name}}s team har rensat och installerat om hälften av datorerna till lunch. Insatsen ser ut att vara under kontroll."], ["Half the affected laptops were reinstalled by noon.", "Hälften av de drabbade datorerna var ominstallerade till lunch."]),
              io(["The evidence is gone", "Bevisen är borta"], ["The first laptops were wiped before anyone kept a copy. {{person.socLead.name}} had wanted one image to see what the script actually took.", "De första datorerna rensades innan någon sparade en kopia. {{person.socLead.name}} hade velat ha en avbild för att se vad skriptet faktiskt tog."], ["No image of an affected laptop was kept before wiping.", "Ingen avbild av en drabbad dator sparades innan rensningen."]),
              io(["Personal computers", "Privata datorer"], ["There are not enough spare laptops, so some developers carry on from their personal computers and log in to everything from there.", "Det finns inte tillräckligt med reservdatorer, så en del utvecklare fortsätter från sina privata datorer och loggar in i allt därifrån."], ["Some developers are working from personal computers.", "En del utvecklare arbetar från privata datorer."])
            ]),
            ir("i8", { chosen: "C" }, ["The CI tokens left alone", "CI-token lämnas orörda"], [
              io(["One revoked anyway", "En återkallas ändå"], ["{{person.cloudLead.name}} revokes the cloud deployment token on their own initiative. The rest stay valid, and nobody has a list of which is which.", "{{person.cloudLead.name}} återkallar driftsättningstoken för molnet på eget initiativ. Resten är fortfarande giltiga, och ingen har en lista över vilka som är vilka."], ["Only the cloud deployment token was revoked; the rest remain valid.", "Bara driftsättningstoken för molnet återkallades; resten är giltiga."]),
              io(["A false alarm", "Ett falsklarm"], ["{{person.socLead.name}} sets an alert on token use. Within the hour it fires on a routine scheduled job, and the team learns to wave it away.", "{{person.socLead.name}} lägger ett larm på användning av token. Inom en timme går det på ett schemalagt rutinjobb, och teamet lär sig att vifta bort det."], ["The token-use alert has already produced a false alarm.", "Larmet för tokenanvändning har redan gett ett falsklarm."]),
              io(["The CI service writes", "CI-tjänsten hör av sig"], ["Your CI service sends a notice to all its customers: rotate every secret used in builds since midnight. Leaving the tokens is now against its own advice.", "Er CI-tjänst skickar ett meddelande till alla sina kunder: byt varje hemlighet som använts i byggen sedan midnatt. Att låta token vara går nu emot tjänstens egna råd."], ["Your CI service advised rotating all build secrets used since midnight.", "Er CI-tjänst har rått er att byta alla bygghemligheter som använts sedan midnatt."], { reopen: true })
            ])
          ]
        }),
        facilitator: fac(
          ["The build pipeline is the crown jewel here. Watch whether the room revokes CI tokens.", "Byggkedjan är kronjuvelen här. Se om rummet återkallar CI-token."],
          ["Rollback, full secret revocation for CI and laptops, rebuilt runners.", "Tillbakarullning, fullständig återkallelse av hemligheter för CI och datorer, ombyggda CI-maskiner."],
          [["Ask: what can someone do with your CI's environment variables?", "Fråga: vad kan någon göra med miljövariablerna i er CI?"]]
        )
      },
      {
        id: "p3",
        clock: 300,
        priority: 1,
        title: L(["The wrong account", "Fel konto"]),
        twist: L(["For three hours this morning, the portal's payment page showed customers a different bank account. Two customers have already paid {{num.diverted|currency}} to it.", "I tre timmar i morse visade portalens betalsida kunderna ett annat bankkonto. Två kunder har redan betalat {{num.diverted|currency}} till det."]),
        twistKind: "impact",
        reconsider: { decision: "d2", pressure: { en: "The payment page showed the wrong bank account for three hours. Every minute the portal stays up, you cannot fully trust it. Every minute it is down, no customer can pay you at all.", sv: "Betalsidan visade fel bankkonto i tre timmar. Varje minut portalen är uppe kan ni inte helt lita på den. Varje minut den är nere kan ingen kund betala er alls." } },
        branches: [
          { when: { decision: "d2", option: "A" }, narrativeAppend: { en: "Because the portal was rolled back and taken offline, no customer has been able to pay all morning, and finance asks who approved it.", sv: "Eftersom portalen rullades tillbaka och togs ner har ingen kund kunnat betala på hela förmiddagen, och ekonomi frågar vem som godkände det." } }
        ],
        assumptionChallenged: L(["The browser code was there, but nobody was harmed.", "Webbläsarkoden fanns där, men ingen skadades."]),
        narrative: L([
          "{{time.T+300|clock}}. The portal has been rolled back and the old bank details are showing again. {{person.serviceOwner.name}} asks finance to check this morning's incoming payments, just to be sure.\n\nFinance finds a gap where payments should be. Two customers who paid their invoices this morning confirm that they followed the instructions on the portal, exactly as they always do.",
          "Klockan {{time.T+300|clock}}. Portalen är tillbakarullad och de gamla bankuppgifterna syns igen. {{person.serviceOwner.name}} ber ekonomiavdelningen kontrollera morgonens inbetalningar, för säkerhets skull.\n\nEkonomi hittar ett hål där betalningar borde finnas. Två kunder som betalade sina fakturor i morse bekräftar att de följde instruktionerna i portalen, precis som de alltid gör."
        ]),
        injects: [
          inj("i3-1", 300, "customerComplaint", "customer", "high", "confirmed", [
            "“We paid this morning using the bank details in your portal, like always. Your reminder says you haven't received it. The screenshot is attached.”",
            "”Vi betalade i morse med bankuppgifterna i er portal, som vanligt. Er påminnelse säger att ni inte har fått något. Skärmbilden är bifogad.”"
          ], { tests: ["lo2"] }),
          inj("i3-2", 330, "phoneTranscript", "bank", "high", "confirmed", [
            "Your bank's fraud desk: “If the customers report it to their banks today, a recall is possible. Tomorrow is much harder.”",
            "Bankens bedrägeriavdelning: ”Om kunderna anmäler det till sina banker i dag är en återkallelse möjlig. I morgon är det mycket svårare.”"
          ], { optional: true, tests: ["lo2"] })
        ],
        questions: {
          technical: [
            q("How do you find every customer who saw the page in those three hours?", "Hur hittar ni varje kund som såg sidan under de tre timmarna?", ["devLead", "serviceOwner"]),
            q("Can you prove what the page showed, and to whom?", "Kan ni bevisa vad sidan visade, och för vem?", ["devLead", "socLead"]),
            q("Did rolling back first, rather than patching, shorten the window?", "Kortade det fönstret att rulla tillbaka först, i stället för att rätta?", ["devLead"], "d2")
          ],
          executive: [
            q("Do you contact every customer who visited, or only those who paid?", "Kontaktar ni varje kund som besökte sidan, eller bara dem som betalade?", ["serviceOwner", "comms"]),
            q("Who bears the loss of the diverted payments?", "Vem bär förlusten av de omdirigerade betalningarna?", ["legal", "ceo"]),
            q("What would leaving the portal up with a patch have cost?", "Vad hade det kostat att låta portalen vara uppe med en rättning?", ["serviceOwner"], "d2")
          ]
        },
        challenges: [ch("The portal's logs record sessions but not what the browser displayed.", "Portalens loggar registrerar sessioner men inte vad webbläsaren visade.")],
        decision: dec("d3", "serviceOwner", ["How do you handle the customers?", "Hur hanterar ni kunderna?"], [
          ["Contact every customer who visited the portal this morning, help the two with bank recalls, and do not ask them to bear the loss.", "Kontakta varje kund som besökte portalen i morse, hjälp de två med återkallelser och be dem inte bära förlusten."],
          ["Contact the two who paid today, and the other visitors once you can tell them exactly what they saw and when.", "Kontakta de två som betalade i dag, och övriga besökare när ni kan berätta exakt vad de såg och när."],
          ["Post a general notice on the portal.", "Lägg upp ett allmänt meddelande i portalen."]
        ], {
          knowns: [["Customers were shown false bank details for three hours.", "Kunder visades falska bankuppgifter i tre timmar."]],
          uncertainties: [["How many more customers paid elsewhere and have not noticed.", "Hur många fler kunder som betalat någon annanstans och inte märkt det."]],
          tradeoffs: {
            operational: ["Contacting every visitor is a lot of calls today.", "Att kontakta varje besökare är många samtal i dag."],
            security: ["Waiting lets the window for recalls close.", "Att vänta låter fönstret för återkallelser stängas."],
            legal: ["Your portal gave the instruction; liability is likely yours.", "Er portal gav instruktionen; ansvaret är troligen ert."],
            reputational: ["Customers judge you by how fast you warn them.", "Kunderna bedömer er efter hur snabbt ni varnar dem."]
          },
          evaluation: [["Warns everyone exposed while recalls are still possible", "Varnar alla som exponerats medan återkallelser fortfarande är möjliga"]],
          pushback: {
            A: [
              pb(["Hundreds of calls", "Hundratals samtal"], ["The morning's sessions list hundreds of customers, and the logs cannot show who actually reached the payment page. You will be calling many who were never at risk. Do you narrow the list, and who decides who is left out?", "Morgonens sessioner listar hundratals kunder, och loggarna kan inte visa vilka som faktiskt kom till betalsidan. Ni kommer att ringa många som aldrig var i fara. Smalnar ni av listan, och vem bestämmer vilka som lämnas utanför?"]),
              pb(["A promise before the total", "Ett löfte före slutsumman"], ["{{person.legal.name}} warns that promising customers they will not bear the loss accepts liability before anyone knows how many paid the wrong account. Do you make the promise today, before you know the final sum?", "{{person.legal.name}} varnar för att ett löfte om att kunderna inte ska bära förlusten är att ta på sig ansvaret innan någon vet hur många som betalat till fel konto. Ger ni löftet i dag, innan ni vet slutsumman?"]),
              pb(["Sounds like a scam", "Låter som bedrägeri"], ["Calling customers about changed bank details is exactly what fraudsters do, and two customers have already hung up on your staff. How do they know the call is really from you?", "Att ringa kunder om ändrade bankuppgifter är precis vad bedragare gör, och två kunder har redan lagt på luren för er personal. Hur ska de veta att samtalet verkligen kommer från er?"])
            ],
            B: [
              pb(["Exactly may never come", "Exakt kommer kanske aldrig"], ["The portal's logs record sessions, not what the browser showed. You may never be able to tell the other visitors exactly what they saw. How long do they wait for a precision you cannot get?", "Portalens loggar registrerar sessioner, inte vad webbläsaren visade. Ni kanske aldrig kan berätta exakt för övriga besökare vad de såg. Hur länge ska de vänta på en precision ni inte kan få?"]),
              pb(["The recall window", "Fönstret för återkallelse"], ["The bank's fraud desk said a recall is possible today and much harder tomorrow. A visitor you have not called may have paid this morning without noticing. If they miss the window, who carries that loss?", "Bankens bedrägeriavdelning sa att en återkallelse är möjlig i dag och mycket svårare i morgon. En besökare ni inte ringt kan ha betalat i morse utan att märka något. Om de missar fönstret, vem bär den förlusten?"]),
              pb(["They heard it elsewhere", "De hörde det någon annanstans"], ["A customer who used the portal this morning hears about the problem from another customer and calls in, angry that you knew and said nothing. Do you still hold the others back until you have details?", "En kund som använde portalen i morse får höra om problemet från en annan kund och ringer in, arg över att ni visste och inte sa något. Håller ni ändå övriga inne tills ni har detaljerna?"])
            ],
            C: [
              pb(["Who reads a banner?", "Vem läser en banner?"], ["The exposed customers paid this morning and have no reason to log in again until next month. A notice on the portal reaches the people least at risk. How will the others hear before the recall window closes?", "De exponerade kunderna betalade i morse och har ingen anledning att logga in igen förrän nästa månad. Ett meddelande i portalen når dem som är minst utsatta. Hur ska de andra få veta innan fönstret för återkallelse stängs?"]),
              pb(["Two customers waiting", "Två kunder som väntar"], ["The two customers who paid the wrong account are waiting for a call, not a banner. One says they will go to the press if nobody contacts them today. Who calls them, and what do you offer?", "De två kunderna som betalade till fel konto väntar på ett samtal, inte en banner. En av dem säger att de går till pressen om ingen hör av sig i dag. Vem ringer dem, och vad erbjuder ni?"]),
              pb(["Vague or alarming", "Vagt eller larmande"], ["{{person.comms.name}} cannot write a notice that is vague enough to avoid alarm and clear enough to make anyone check their payments. Which matters more to you, and can you defend that choice later?", "{{person.comms.name}} kan inte skriva ett meddelande som är vagt nog för att inte skapa oro och tydligt nog för att få någon att kontrollera sina betalningar. Vilket väger tyngst för er, och kan ni försvara valet i efterhand?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["Calling every visitor", "Samtal till alla besökare"], [
              io(["A third payment caught", "En tredje betalning fångad"], ["One of the calls reaches a customer who paid this morning without noticing anything wrong. They contact their bank within the hour, while a recall is still possible.", "Ett av samtalen når en kund som betalade i morse utan att märka något. Kunden kontaktar sin bank inom en timme, medan en återkallelse fortfarande är möjlig."], ["A third affected customer was reached in time to request a recall.", "En tredje drabbad kund nåddes i tid för att begära en återkallelse."]),
              io(["“This is a scam”", "”Det här är bedrägeri”"], ["A customer posts on social media that your company is phoning people about bank details, and warns others that it must be fraud. The post is spreading faster than your calls.", "En kund skriver i sociala medier att ert företag ringer runt om bankuppgifter, och varnar andra för att det måste vara bedrägeri. Inlägget sprids snabbare än era samtal."], ["A customer has publicly called your outreach calls a scam.", "En kund har offentligt kallat era samtal för bedrägeri."], { reopen: true, meters: { media: 1 } }),
              io(["Nobody remembers", "Ingen minns"], ["Most customers you reach cannot say whether they opened the payment page this morning, let alone what it showed. Several say they will check and call back.", "De flesta kunder ni når kan inte säga om de öppnade betalsidan i morse, än mindre vad den visade. Flera säger att de ska kontrollera och ringa tillbaka."], ["Most customers reached could not say what they saw on the page.", "De flesta kunder ni nådde kunde inte säga vad de såg på sidan."])
            ]),
            ir("i2", { notChosen: "A" }, ["Not everyone was warned", "Alla varnades inte"], [
              io(["A quiet afternoon", "En lugn eftermiddag"], ["The afternoon passes without a single new complaint. Some in the room conclude that the two customers were the only ones affected.", "Eftermiddagen går utan ett enda nytt klagomål. En del i rummet drar slutsatsen att de två kunderna var de enda som drabbades."], ["No further customer reported a wrong payment that afternoon.", "Ingen ytterligare kund rapporterade en felaktig betalning under eftermiddagen."]),
              io(["Too late for a recall", "För sent för återkallelse"], ["A customer who visited the portal this morning finds a payment to the wrong account after their bank's cut-off. A recall is now much harder, and they ask why nobody called them.", "En kund som besökte portalen i morse upptäcker en betalning till fel konto efter bankens brytpunkt. En återkallelse är nu mycket svårare, och kunden frågar varför ingen ringde."], ["A customer missed the recall window because nobody had called.", "En kund missade fönstret för återkallelse eftersom ingen hade ringt."], { reopen: true, meters: { trust: -1 } }),
              io(["Talk in the forum", "Prat i forumet"], ["Customers start discussing the portal in an industry forum. Some posts are accurate, some are wildly wrong, and none of them come from you.", "Kunder börjar diskutera portalen i ett branschforum. En del inlägg stämmer, en del är helt fel, och inget av dem kommer från er."], ["Customers are discussing the portal incident in an industry forum.", "Kunder diskuterar portalincidenten i ett branschforum."], { meters: { media: 1 } })
            ]),
            ir("i3", { chosen: "A" }, ["Taking the loss", "Att ta förlusten"], [
              io(["The CEO backs it", "Vd står bakom"], ["{{person.ceo.name}} backs the promise publicly, then quietly asks finance for the worst case if far more customers turn out to have paid the wrong account.", "{{person.ceo.name}} ställer sig offentligt bakom löftet, och ber sedan i tysthet ekonomi om värsta fallet om betydligt fler kunder visar sig ha betalat till fel konto."], ["The CEO publicly backed covering customers' losses.", "Vd har offentligt ställt sig bakom att ersätta kundernas förluster."]),
              io(["The insurer's condition", "Försäkringsbolagets villkor"], ["Your insurer warns that promising compensation before a claim is assessed may reduce what it pays out. {{person.legal.name}} asks whether to soften the promise.", "Ert försäkringsbolag varnar för att ett löfte om ersättning innan skadan bedömts kan minska vad det betalar ut. {{person.legal.name}} frågar om löftet ska mildras."], ["The insurer warned that the promise may reduce its payout.", "Försäkringsbolaget varnade för att löftet kan minska ersättningen."], { reopen: true }),
              io(["A public thank-you", "Ett offentligt tack"], ["One of the two customers posts that you called within the hour, explained what happened and promised to cover the loss. Others share the post.", "En av de två kunderna skriver offentligt att ni ringde inom en timme, förklarade vad som hänt och lovade att stå för förlusten. Andra delar inlägget."], ["A customer publicly praised how you handled their loss.", "En kund har offentligt berömt hur ni hanterade förlusten."], { meters: { trust: 1 } })
            ]),
            ir("i4", { chosen: "A" }, ["Helping with recalls", "Hjälp med återkallelser"], [
              io(["A recall accepted", "En återkallelse godtas"], ["One customer's bank accepts the recall request within the hour. The money is not back yet, but the process has started.", "En kunds bank godtar begäran om återkallelse inom en timme. Pengarna är inte tillbaka ännu, men processen har kommit i gång."], ["One recall request has been accepted by the customer's bank.", "En begäran om återkallelse har godtagits av kundens bank."]),
              io(["A police report first", "Polisanmälan först"], ["The banks want a police report before acting on any recall. Nobody has filed one yet, and {{person.legal.name}} says it will take hours.", "Bankerna vill ha en polisanmälan innan de agerar på någon återkallelse. Ingen har gjort en ännu, och {{person.legal.name}} säger att det tar flera timmar."], ["The banks require a police report before processing recalls.", "Bankerna kräver en polisanmälan innan de hanterar återkallelser."]),
              io(["The receiving bank is silent", "Mottagarbanken tiger"], ["The bank that holds the receiving account will not say whether the money is still there. The recall may work, or there may be nothing left to recall.", "Banken där mottagarkontot finns vill inte säga om pengarna finns kvar. Återkallelsen kan lyckas, eller så finns det inget kvar att återkalla."], ["It is unknown whether the diverted money is still in the account.", "Det är okänt om de omdirigerade pengarna finns kvar på kontot."])
            ]),
            ir("i5", { chosen: "B" }, ["The two customers", "De två kunderna"], [
              io(["One starts a recall", "En startar en återkallelse"], ["The first customer is relieved to hear from you and calls their bank straight away to start a recall.", "Den första kunden blir lättad över att höra från er och ringer genast sin bank för att begära en återkallelse."], ["One of the two customers has started a recall.", "En av de två kunderna har begärt en återkallelse."]),
              io(["In writing first", "Skriftligt först"], ["The second customer's finance director wants written confirmation that you will cover the loss before they do anything else.", "Den andra kundens ekonomichef vill ha skriftligt på att ni står för förlusten innan de gör något annat."], ["One customer demands written confirmation that you will cover the loss.", "En kund kräver skriftligt att ni står för förlusten."]),
              io(["Their bank checks you", "Deras bank kontrollerar er"], ["The customer's bank calls to verify that you really are their supplier. Nobody has a process for that call, and it is passed around for an hour.", "Kundens bank ringer för att kontrollera att ni verkligen är deras leverantör. Ingen har en rutin för ett sådant samtal, och det skickas runt i en timme."], ["A bank's verification call went unanswered for an hour.", "En banks kontrollsamtal blev obesvarat i en timme."])
            ]),
            ir("i6", { chosen: "B" }, ["Who saw what", "Vem såg vad"], [
              io(["A shorter list", "En kortare lista"], ["Delivery logs show which sessions loaded the payment script. The list of possibly exposed customers is shorter than feared, though still not exact.", "Leveransloggarna visar vilka sessioner som laddade betalskriptet. Listan över kunder som kan ha exponerats är kortare än befarat, men fortfarande inte exakt."], ["Delivery logs narrowed the list of possibly exposed sessions.", "Leveransloggarna smalnade av listan över sessioner som kan ha exponerats."]),
              io(["A week's work", "En veckas arbete"], ["{{person.devLead.name}} estimates a week to reconstruct exactly what each visitor saw. The recall window will have closed long before then.", "{{person.devLead.name}} räknar med en vecka för att återskapa exakt vad varje besökare såg. Fönstret för återkallelse har stängts långt innan dess."], ["Reconstructing what visitors saw will take about a week.", "Att återskapa vad besökarna såg tar ungefär en vecka."], { reopen: true }),
              io(["Two lists disagree", "Två listor går isär"], ["Two teams produce lists of affected visitors, and the lists differ by dozens of customers. Nobody can say which one is right.", "Två team tar fram listor över drabbade besökare, och listorna skiljer sig åt med dussintals kunder. Ingen kan säga vilken som stämmer."], ["Two lists of exposed visitors disagree by dozens of customers.", "Två listor över exponerade besökare skiljer sig med dussintals kunder."])
            ]),
            ir("i7", { chosen: "C" }, ["The notice goes up", "Meddelandet kommer upp"], [
              io(["Fraudsters copy it", "Bedragare kopierar det"], ["Within hours, a fake email imitating your notice reaches customers, asking them to “confirm” their bank details through a link.", "Inom några timmar når ett falskt mejl som härmar ert meddelande kunderna och ber dem ”bekräfta” sina bankuppgifter via en länk."], ["A phishing email imitating your portal notice is circulating.", "Ett nätfiskemejl som härmar ert portalmeddelande är i omlopp."], { reopen: true, meters: { trust: -1 } }),
              io(["A handful of readers", "En handfull läsare"], ["The portal's statistics show only a few dozen people have seen the notice. Most customers who paid this morning have had no reason to log in again.", "Portalens statistik visar att bara några dussin personer har sett meddelandet. De flesta kunder som betalade i morse har inte haft någon anledning att logga in igen."], ["Only a few dozen people have seen the portal notice.", "Bara några dussin personer har sett meddelandet i portalen."]),
              io(["A journalist reads it", "En journalist läser det"], ["A trade journalist quotes the notice and asks how many customers paid the wrong account. You have not said that anywhere.", "En branschjournalist citerar meddelandet och frågar hur många kunder som betalat till fel konto. Det har ni inte sagt någonstans."], ["A journalist is asking how many customers paid the wrong account.", "En journalist frågar hur många kunder som betalat till fel konto."], { meters: { media: 1 } })
            ]),
            ir("i8", { chosen: "C" }, ["Wording the notice", "Meddelandets ordalydelse"], [
              io(["“No indication of loss”", "”Inga tecken på förlust”"], ["{{person.legal.name}} adds that there is “no indication of financial loss”. Two customers have already lost money, and the sentence is now live.", "{{person.legal.name}} lägger till att det ”inte finns några tecken på ekonomisk förlust”. Två kunder har redan förlorat pengar, och meningen är nu publicerad."], ["The portal notice says there is no indication of financial loss.", "Portalmeddelandet säger att det inte finns tecken på ekonomisk förlust."], { reopen: true }),
              io(["Plain and clear", "Rakt och tydligt"], ["{{person.comms.name}} writes plainly: check any payment you made this morning. Support's phones start ringing within minutes.", "{{person.comms.name}} skriver rakt på sak: kontrollera varje betalning ni gjort i morse. Supportens telefoner börjar ringa inom några minuter."], ["A plain notice set off a wave of calls to support.", "Ett tydligt meddelande utlöste en våg av samtal till supporten."]),
              io(["Hidden on mobile", "Dolt i mobilen"], ["The notice does not show in the mobile view, and most customers pay from their phones. Nobody noticed until a customer mentioned it.", "Meddelandet syns inte i mobilvyn, och de flesta kunder betalar från telefonen. Ingen märkte det förrän en kund nämnde det."], ["The portal notice does not appear on mobile.", "Portalmeddelandet syns inte i mobilen."])
            ])
          ]
        }),
        facilitator: fac(
          ["Supply-chain incidents feel abstract until someone pays the wrong account. Speed matters for recalls.", "Leverantörskedjeincidenter känns abstrakta tills någon betalar till fel konto. Snabbhet avgör återkallelser."],
          ["Contact all visitors today, support recalls, absorb the loss.", "Kontakta alla besökare i dag, stöd återkallelser, ta förlusten."],
          [["Ask: if you were the customer, when would you want to know?", "Fråga: om ni var kunden, när skulle ni vilja veta?"]]
        )
      },
      {
        id: "p4",
        mandatory: true,
        clock: 420,
        title: L(["Version 3.8.1", "Version 3.8.1"]),
        twist: L(["A security researcher emails: version 3.8.1 of your own customer SDK, published to the registry an hour ago, contains the same malicious code. Your SDK has {{num.sdkDownloads|number}} weekly downloads.", "En säkerhetsforskare mejlar: version 3.8.1 av er egen kund-SDK, publicerad i registret för en timme sedan, innehåller samma skadliga kod. Er SDK har {{num.sdkDownloads|number}} nedladdningar i veckan."]),
        twistKind: "scope",
        reconsider: { decision: "d1", pressure: { en: "Your own SDK shipped the same code an hour ago. If you froze builds, your freeze now blocks the clean release. If you kept building, you may have published more than one bad version.", sv: "Er egen SDK skickade ut samma kod för en timme sedan. Om ni frös byggena blockerar frysningen nu den rena releasen. Om ni fortsatte bygga kan ni ha publicerat fler än en dålig version." } },
        assumptionChallenged: L(["We are a victim of a supply-chain attack.", "Vi är offer för en leverantörskedjeattack."]),
        reveals: ["hf-sdk"],
        narrative: L([
          "{{time.T+420|clock}}. The customer calls are under way and the portal is stable. Then an email arrives at the security address from a researcher who tracks poisoned packages.\n\nIt is not about tinyfmt any more. It names a package with your company's name on it, one that your customers install in their own systems to connect to yours.",
          "Klockan {{time.T+420|clock}}. Samtalen med kunderna pågår och portalen är stabil. Sedan kommer ett mejl till säkerhetsadressen från en forskare som bevakar förgiftade paket.\n\nDet handlar inte längre om tinyfmt. Det namnger ett paket med ert företagsnamn på, ett som era kunder installerar i sina egna system för att koppla upp sig mot era."
        ]),
        injects: [
          inj("i4-1", 420, "email", "threatIntel", "critical", "confirmed", [
            "“Your SDK 3.8.1, published 13:42, ships the tinyfmt payload in its install script. It was published with your organisation's registry token, not by your usual release process. Please confirm.”",
            "”Er SDK 3.8.1, publicerad 13.42, innehåller tinyfmt-koden i sitt installationsskript. Den publicerades med er organisations registertoken, inte via er vanliga releaseprocess. Var vänlig bekräfta.”"
          ], { headline: ["Your SDK 3.8.1 appears compromised", "Er SDK 3.8.1 verkar komprometterad"], reveals: ["hf-sdk"], tests: ["lo3"] }),
          inj("i4-2", 450, "authLog", "person.devLead", "critical", "confirmed", [
            "Registry audit: package publish “{{org.shortName|lower}}-sdk@3.8.1” at 13:42 with token ci-publish-01 from {{asset.attackerIp}}. Token last rotated: never.",
            "Registrets granskningslogg: paketpublicering ”{{org.shortName|lower}}-sdk@3.8.1” 13.42 med token ci-publish-01 från {{asset.attackerIp}}. Token senast bytt: aldrig."
          ], { tests: ["lo2", "lo3"] })
        ],
        charts: [{
          id: "c4-dl", type: "line",
          title: L(["Downloads of SDK 3.8.1", "Nedladdningar av SDK 3.8.1"]), unit: L(["downloads per 10 min", "nedladdningar per 10 min"]),
          caption: L(["Minutes since it was published.", "Minuter sedan den publicerades."]),
          data: line(["Downloads", "Nedladdningar"], 0, 60, 10, (x, ctx) => Math.round((ctx.vars.sdkDownloads / 600) * (1 + x / 10)))
        }],
        questions: {
          technical: [
            q("How do you get 3.8.1 removed from the registry, and what replaces it?", "Hur får ni 3.8.1 borttagen ur registret, och vad ersätter den?", ["devLead"]),
            q("Why was the publish token still valid after this morning?", "Varför var publiceringstoken fortfarande giltig efter i morse?", ["devLead", "ciso"]),
            q("Did the decision on CI secrets this morning include this token?", "Omfattade morgonens beslut om CI-hemligheter den här token?", ["ciso"], "d2")
          ],
          executive: [
            q("What do you owe the customers who installed 3.8.1?", "Vad är ni skyldiga de kunder som installerade 3.8.1?", ["ceo", "legal"]),
            q("Who speaks publicly, and how fast?", "Vem talar offentligt, och hur snabbt?", ["comms", "ceo"]),
            q("If every CI token had been revoked at 09:30, would this have happened?", "Om varje CI-token hade återkallats 09.30, hade det här hänt?", ["incidentCommander"], "d2")
          ]
        },
        challenges: [ch("Several customers run automated updates and will have installed it already.", "Flera kunder kör automatiska uppdateringar och har redan installerat den.")],
        decision: dec("d4", "ceo", ["What do you do as a supplier?", "Vad gör ni som leverantör?"], [
          ["Unpublish 3.8.1, release a clean 3.8.2, publish an advisory with indicators, and contact known customers directly.", "Avpublicera 3.8.1, släpp en ren 3.8.2, publicera en säkerhetsvarning med indikatorer och kontakta kända kunder direkt."],
          ["Unpublish 3.8.1 and release 3.8.2 now, and publish the advisory tomorrow once the indicators are verified.", "Avpublicera 3.8.1 och släpp 3.8.2 nu, och publicera säkerhetsvarningen i morgon när indikatorerna är verifierade."],
          ["Wait until you have confirmed the full impact before saying anything.", "Vänta tills ni har bekräftat hela påverkan innan ni säger något."]
        ], {
          knowns: [["Your own package was used to spread the attack.", "Ert eget paket användes för att sprida angreppet."]],
          uncertainties: [["How many customers installed it and what it took from them.", "Hur många kunder som installerade det och vad det tog från dem."]],
          tradeoffs: {
            operational: ["An advisory brings a flood of questions.", "En säkerhetsvarning ger en flod av frågor."],
            security: ["A silent fix leaves customers' stolen tokens active.", "En tyst rättning lämnar kundernas stulna token aktiva."],
            legal: ["Product security rules may require prompt reporting of a severe incident.", "Regler om produktsäkerhet kan kräva snabb rapportering av en allvarlig incident."],
            reputational: ["The developer community rewards openness and punishes silence.", "Utvecklarvärlden belönar öppenhet och straffar tystnad."]
          },
          evaluation: [["Acts as the supplier you would want: fast, open, with indicators", "Agerar som den leverantör ni själva skulle vilja ha: snabbt, öppet, med indikatorer"]],
          pushback: {
            A: [
              pb(["The headline writes itself", "Rubriken skriver sig själv"], ["{{person.comms.name}} warns that an advisory naming your SDK will be read by journalists as well as customers, and “supplier ships malware to customers” writes itself. Do you still publish it under your own name today?", "{{person.comms.name}} varnar för att en säkerhetsvarning som namnger er SDK läses av journalister lika väl som av kunder, och ”leverantör skickar skadlig kod till kunder” skriver sig själv. Publicerar ni den ändå under eget namn i dag?"]),
              pb(["Clean, really?", "Ren, verkligen?"], ["3.8.2 has to be built and published, but the publish token was stolen and your build pipeline is still being cleaned. {{person.devLead.name}} cannot yet vouch that the new release comes from a clean pipeline. Do you ship a fix you cannot fully vouch for?", "3.8.2 måste byggas och publiceras, men publiceringstoken stals och byggkedjan håller fortfarande på att rensas. {{person.devLead.name}} kan ännu inte gå i god för att den nya releasen kommer från en ren kedja. Skickar ni ut en rättning ni inte helt kan gå i god för?"]),
              pb(["Customers you cannot see", "Kunder ni inte ser"], ["The registry does not tell you who downloaded 3.8.1; you can only contact customers you have a contract with. Developers who installed it straight from the registry are invisible to you. Does your direct contact list give you false comfort?", "Registret berättar inte vem som laddade ner 3.8.1; ni kan bara kontakta kunder ni har avtal med. Utvecklare som installerade direkt från registret är osynliga för er. Ger listan över direktkontakter er en falsk trygghet?"])
            ],
            B: [
              pb(["Already installed", "Redan installerad"], ["Several customers run automated updates and already have 3.8.1. Unpublishing it does not remove it from their systems, and without indicators they have no reason to look. What are they supposed to do tonight?", "Flera kunder kör automatiska uppdateringar och har redan 3.8.1. Att avpublicera den tar inte bort den från deras system, och utan indikatorer har de ingen anledning att leta. Vad ska de göra i natt?"]),
              pb(["A version vanishes", "En version försvinner"], ["Developers notice that 3.8.1 has vanished and 3.8.2 appeared with no explanation, and start asking in public forums whether you are hiding something. What do you answer them today, without the advisory?", "Utvecklare märker att 3.8.1 har försvunnit och 3.8.2 dykt upp utan förklaring, och börjar fråga i öppna forum om ni döljer något. Vad svarar ni dem i dag, utan säkerhetsvarningen?"]),
              pb(["One customer asks directly", "En kund frågar rakt ut"], ["A customer's security team has spotted 3.8.2 and asks you directly why 3.8.1 disappeared. If you tell them now, ahead of the advisory, why not everyone else? What do you say?", "En kunds säkerhetsteam har sett 3.8.2 och frågar er rakt ut varför 3.8.1 försvann. Om ni berättar för dem nu, före säkerhetsvarningen, varför inte för alla andra? Vad säger ni?"])
            ],
            C: [
              pb(["Still downloading", "Laddas fortfarande ner"], ["The download chart is still climbing every ten minutes, and 3.8.1 is still on the registry. Every install while you wait is another customer whose tokens are being stolen. What does waiting buy you that is worth that?", "Nedladdningskurvan stiger fortfarande var tionde minut, och 3.8.1 ligger kvar i registret. Varje installation medan ni väntar är ännu en kund vars token stjäls. Vad köper väntan er som är värt det?"]),
              pb(["The researcher won't wait", "Forskaren väntar inte"], ["The researcher replies that the finding will be shared with the registry and other researchers within hours, with or without your confirmation. Do you want the first public word about your SDK to be someone else's?", "Forskaren svarar att fyndet delas med registret och andra forskare inom några timmar, med eller utan er bekräftelse. Vill ni att det första offentliga beskedet om er SDK ska komma från någon annan?"]),
              pb(["Silence on the record", "Tystnad som syns"], ["{{person.legal.name}} points out that you now know your product is shipping malicious code. Every hour of silence from here is something you will have to explain to customers and perhaps to authorities. Who will sign that explanation?", "{{person.legal.name}} påpekar att ni nu vet att er produkt sprider skadlig kod. Varje timme av tystnad härifrån är något ni måste förklara för kunder och kanske för myndigheter. Vem skriver under den förklaringen?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["The advisory is out", "Säkerhetsvarningen är ute"], [
              io(["Customers act on it", "Kunderna agerar"], ["Within an hour, several customers write that they found 3.8.1 using your indicators and have rotated their own tokens. One thanks you for not making them guess.", "Inom en timme skriver flera kunder att de hittat 3.8.1 med hjälp av era indikatorer och har bytt sina egna token. En tackar er för att de slapp gissa."], ["Several customers used your indicators to find and clean up 3.8.1.", "Flera kunder använde era indikatorer för att hitta och städa bort 3.8.1."], { meters: { trust: 1 } }),
              io(["A journalist calls", "En journalist ringer"], ["A reporter from a trade journal calls {{person.comms.name}}: did you ship malware to your own customers today? They are publishing within the hour.", "En reporter från en branschtidning ringer {{person.comms.name}}: skickade ni ut skadlig kod till era egna kunder i dag? De publicerar inom en timme."], ["A trade journalist is writing about your SDK spreading malware.", "En branschjournalist skriver om att er SDK spred skadlig kod."], { meters: { media: 1 } }),
              io(["Doubts about 3.8.2", "Tvivel om 3.8.2"], ["A researcher replies publicly that your new 3.8.2 also looks unusual. {{person.devLead.name}} believes it is a false alarm but cannot prove it yet, and customers are asking which version to trust.", "En forskare svarar offentligt att er nya 3.8.2 också ser konstig ut. {{person.devLead.name}} tror att det är falsklarm men kan inte bevisa det ännu, och kunder frågar vilken version de ska lita på."], ["A researcher publicly questioned whether 3.8.2 is clean.", "En forskare ifrågasatte offentligt om 3.8.2 är ren."], { reopen: true })
            ]),
            ir("i2", { notChosen: "A" }, ["No advisory today", "Ingen säkerhetsvarning i dag"], [
              io(["A silent evening", "En tyst kväll"], ["By evening, not one customer has asked about the SDK. Some in the room take the silence as a sign that few installed it.", "Fram till kvällen har inte en enda kund frågat om SDK:n. En del i rummet tar tystnaden som ett tecken på att få installerade den."], ["No customer had asked about the SDK by the evening.", "Ingen kund hade frågat om SDK:n fram till kvällen."]),
              io(["The researcher goes first", "Forskaren hinner först"], ["The researcher publishes a blog post naming your SDK, with indicators, and notes that you have not responded publicly. Customers are reading it before they hear from you.", "Forskaren publicerar ett blogginlägg som namnger er SDK, med indikatorer, och konstaterar att ni inte har svarat offentligt. Kunderna läser det innan de hör något från er."], ["A researcher's blog post named your SDK before you said anything.", "Ett blogginlägg från en forskare namngav er SDK innan ni sa något."], { reopen: true, meters: { media: 1 } }),
              io(["A customer's own alarm", "En kunds eget larm"], ["A customer's security team reports suspicious use of their own tokens and asks whether it is linked to your SDK. You cannot say yes or no yet.", "En kunds säkerhetsteam rapporterar misstänkt användning av deras egna token och frågar om det hänger ihop med er SDK. Ni kan varken svara ja eller nej ännu."], ["A customer reported suspicious token use that may be linked to your SDK.", "En kund rapporterade misstänkt tokenanvändning som kan hänga ihop med er SDK."])
            ]),
            ir("i3", { chosen: "A" }, ["Pulling 3.8.1", "3.8.1 dras tillbaka"], [
              io(["Only deprecated", "Bara markerad"], ["The registry's rules only let you mark 3.8.1 as deprecated, not remove it, because it has already been downloaded. For now it stays installable, with a warning many tools ignore.", "Registrets regler låter er bara markera 3.8.1 som föråldrad, inte ta bort den, eftersom den redan har laddats ner. Tills vidare går den att installera, med en varning som många verktyg ignorerar."], ["3.8.1 could only be deprecated and remains installable for now.", "3.8.1 kunde bara markeras som föråldrad och går tills vidare att installera."], { reopen: true }),
              io(["Gone in minutes", "Borta på några minuter"], ["The registry's security team removes 3.8.1 within minutes of your request and thanks you for the quick report.", "Registrets säkerhetsteam tar bort 3.8.1 inom några minuter efter er begäran och tackar för den snabba rapporten."], ["The registry removed 3.8.1 quickly at your request.", "Registret tog snabbt bort 3.8.1 på er begäran."]),
              io(["Downstream builds break", "Byggen hos andra går sönder"], ["Customers who pinned 3.8.1 find their builds failing and open angry tickets before they have read your advisory.", "Kunder som låst sig vid 3.8.1 får sina byggen att fallera och öppnar arga ärenden innan de har läst er säkerhetsvarning."], ["Customer builds pinned to 3.8.1 are failing.", "Kundbyggen som är låsta till 3.8.1 fallerar."])
            ]),
            ir("i4", { chosen: "A" }, ["Contacting customers", "Kontakt med kunderna"], [
              io(["Stale contacts", "Inaktuella kontakter"], ["Half the technical contacts in your customer records have left their companies. Your warnings bounce or land in unread inboxes.", "Hälften av de tekniska kontakterna i ert kundregister har slutat på sina företag. Era varningar studsar eller hamnar i olästa inkorgar."], ["Many customer technical contacts on file are out of date.", "Många tekniska kundkontakter i registret är inaktuella."]),
              io(["A customer's lawyer", "En kunds jurist"], ["One customer replies through its lawyer, asking you to preserve every record related to 3.8.1 for possible claims.", "En kund svarar via sin jurist och ber er bevara alla uppgifter som rör 3.8.1 inför möjliga skadeståndsanspråk."], ["A customer has asked you to preserve all records about 3.8.1.", "En kund har bett er bevara alla uppgifter om 3.8.1."]),
              io(["A customer helps", "En kund hjälper till"], ["A customer's security team shares what they saw from 3.8.1, and it matches your indicators. They offer to say so publicly.", "En kunds säkerhetsteam delar vad de såg från 3.8.1, och det stämmer med era indikatorer. De erbjuder sig att säga det offentligt."], ["A customer's findings independently confirmed your indicators.", "En kunds iakttagelser bekräftade era indikatorer oberoende av er."])
            ]),
            ir("i5", { chosen: "B" }, ["A night without indicators", "En natt utan indikatorer"], [
              io(["Verified by dawn", "Verifierat i gryningen"], ["{{person.socLead.name}}'s team works through the night and has the indicators verified by early morning, ready to publish.", "{{person.socLead.name}}s team arbetar hela natten och har indikatorerna verifierade tidigt på morgonen, redo att publiceras."], ["The indicators were verified overnight.", "Indikatorerna verifierades under natten."]),
              io(["One was wrong", "En var fel"], ["Verification shows that one draft indicator, a domain, was wrong. Publishing it last night would have sent customers hunting for the wrong thing.", "Verifieringen visar att en av de preliminära indikatorerna, en domän, var fel. Att publicera den i går kväll hade fått kunderna att leta efter fel sak."], ["One draft indicator turned out to be wrong.", "En preliminär indikator visade sig vara fel."]),
              io(["The registry wants a reason", "Registret vill ha ett skäl"], ["The registry's security team asks why 3.8.1 was removed, and says it will publish its own note today unless you do.", "Registrets säkerhetsteam frågar varför 3.8.1 togs bort, och säger att det publicerar en egen kommentar i dag om inte ni gör det."], ["The registry will publish its own note unless you explain today.", "Registret publicerar en egen kommentar om ni inte förklarar i dag."], { reopen: true })
            ]),
            ir("i6", { chosen: "B" }, ["3.8.2 goes out", "3.8.2 släpps"], [
              io(["Auto-updates take it", "Automatiska uppdateringar tar den"], ["Customers on automatic updates move to 3.8.2 within the hour. It looks like a clean fix, but the install script of 3.8.1 has already run on their systems.", "Kunder med automatiska uppdateringar går över till 3.8.2 inom en timme. Det ser ut som en ren lösning, men installationsskriptet i 3.8.1 har redan körts på deras system."], ["Many customers auto-updated to 3.8.2 after 3.8.1 had already run.", "Många kunder uppdaterades automatiskt till 3.8.2 efter att 3.8.1 redan körts."]),
              io(["Built by hand", "Byggd för hand"], ["With the pipeline still being cleaned, 3.8.2 was built on one developer's machine. Nobody else can reproduce the build to show what is in it.", "Eftersom byggkedjan fortfarande rensas byggdes 3.8.2 på en enskild utvecklares dator. Ingen annan kan återskapa bygget för att visa vad det innehåller."], ["3.8.2 was built on a single developer's machine.", "3.8.2 byggdes på en enskild utvecklares dator."]),
              io(["Support has no answer", "Supporten har inget svar"], ["A customer opens a ticket about strange network calls from 3.8.1's install script. Support has no approved answer and promises a reply “soon”.", "En kund öppnar ett ärende om konstiga nätverksanrop från installationsskriptet i 3.8.1. Supporten har inget godkänt svar och lovar återkomma ”snart”."], ["A customer ticket about 3.8.1 is open with no answer.", "Ett kundärende om 3.8.1 är öppet utan svar."])
            ]),
            ir("i7", { chosen: "C" }, ["Measuring the impact", "Påverkan mäts"], [
              io(["Inflated numbers", "Uppblåsta siffror"], ["Registry statistics suggest many downloads come from mirrors and automated tools. Real installs may be far fewer than the chart shows, and the room relaxes a little.", "Registrets statistik tyder på att många nedladdningar kommer från speglar och automatiska verktyg. De verkliga installationerna kan vara betydligt färre än kurvan visar, och rummet slappnar av lite."], ["Download counts may be inflated by mirrors and bots.", "Nedladdningssiffrorna kan vara uppblåsta av speglar och robotar."]),
              io(["The registry acts alone", "Registret agerar själv"], ["The registry's security team removes 3.8.1 on its own and marks your package as compromised on its public page.", "Registrets säkerhetsteam tar bort 3.8.1 på eget initiativ och markerar ert paket som komprometterat på dess offentliga sida."], ["The registry publicly marked your package as compromised.", "Registret har offentligt markerat ert paket som komprometterat."], { meters: { media: 1 } }),
              io(["Only customers can tell", "Bara kunderna vet"], ["{{person.devLead.name}} points out that you cannot measure the impact without asking customers what ran on their systems, and asking means telling them.", "{{person.devLead.name}} påpekar att ni inte kan mäta påverkan utan att fråga kunderna vad som kördes på deras system, och att fråga innebär att berätta."], ["The full impact cannot be known without asking customers.", "Hela påverkan går inte att veta utan att fråga kunderna."], { reopen: true })
            ]),
            ir("i8", { chosen: "C" }, ["Inside the company", "Inom företaget"], [
              io(["A statement on hold", "Ett uttalande i vänteläge"], ["{{person.comms.name}} has a holding statement ready. {{person.ceo.name}} reads it twice and puts it aside “until we know more”.", "{{person.comms.name}} har ett förberett uttalande klart. {{person.ceo.name}} läser det två gånger och lägger det åt sidan ”tills vi vet mer”."], ["A holding statement is drafted but not approved.", "Ett förberett uttalande är skrivet men inte godkänt."]),
              io(["Sales keeps selling", "Säljarna säljer vidare"], ["Sales runs a demo for a prospect this afternoon and recommends installing the latest version of the SDK.", "Säljavdelningen håller en demo för en tänkbar kund i eftermiddag och rekommenderar att installera den senaste versionen av SDK:n."], ["Sales recommended the latest SDK to a prospect during the wait.", "Säljavdelningen rekommenderade den senaste SDK:n till en tänkbar kund under väntan."], { reopen: true }),
              io(["An employee asks publicly", "En anställd frågar öppet"], ["A developer asks in a public chat whether 3.8.1 is safe to use, from an account that shows your company's name.", "En utvecklare frågar i en öppen chatt om 3.8.1 är säker att använda, från ett konto som visar ert företagsnamn."], ["An employee asked publicly whether 3.8.1 is safe.", "En anställd har frågat offentligt om 3.8.1 är säker."], { meters: { media: 1 } })
            ])
          ]
        }),
        facilitator: fac(
          ["The victim becomes the vector. The tone of the room usually changes here.", "Offret blir smittbäraren. Stämningen i rummet brukar ändras här."],
          ["Unpublish, clean release, public advisory with indicators, direct customer contact.", "Avpublicera, ren release, offentlig säkerhetsvarning med indikatorer, direktkontakt med kunder."],
          [["Ask: what would you want from tinyfmt's maintainer this morning?", "Fråga: vad hade ni velat ha från tinyfmts underhållare i morse?"]]
        )
      },
      {
        id: "p5",
        clock: 1440,
        priority: 2,
        title: L(["Twenty-four hours", "Tjugofyra timmar"]),
        twist: L(["{{reg.csirt}} reminds you that as a manufacturer of a software product, a severe incident affecting its security must be reported within 24 hours of becoming aware, with an update within 72.", "{{reg.csirt}} påminner om att ni som tillverkare av en programvaruprodukt måste rapportera en allvarlig incident som påverkar dess säkerhet inom 24 timmar från kännedom, med en uppdatering inom 72."]),
        twistKind: "authority",
        assumptionChallenged: L(["Reporting is only about personal data.", "Rapportering handlar bara om personuppgifter."]),
        narrative: L([
          "{{time.T+1440|weekday|cap}}. A long night is over. The SDK has been cleaned and re-released, and the advisory is out. {{person.legal.name}} has been reading rules that most of the room has only heard mentioned at conferences.\n\nThe data protection question is familiar. The new question is about the product itself, and the clock for it may have started the moment the researcher's email arrived.",
          "{{time.T+1440|weekday|cap}}. En lång natt är över. SDK:n är rensad och släppt på nytt, och säkerhetsvarningen är publicerad. {{person.legal.name}} har läst regler som de flesta i rummet bara hört nämnas på konferenser.\n\nDataskyddsfrågan är bekant. Den nya frågan gäller själva produkten, och klockan för den kan ha börjat gå i samma stund som forskarens mejl kom."
        ]),
        injects: [
          inj("i5-1", 1440, "regulatorLetter", "csirt", "high", "confirmed", [
            "{{reg.csirt}}: “We have seen your advisory. Manufacturers must give early warning of severe incidents affecting product security within 24 hours, a notification within 72 hours and a final report later. Please confirm your submission.”",
            "{{reg.csirt}}: ”Vi har sett er säkerhetsvarning. Tillverkare ska ge en tidig varning om allvarliga incidenter som påverkar produktsäkerheten inom 24 timmar, en anmälan inom 72 timmar och en slutrapport senare. Bekräfta er inlämning.”"
          ], { tests: ["lo3"] })
        ],
        questions: {
          technical: [
            q("What indicators and timeline can you give in the report today?", "Vilka indikatorer och vilken tidslinje kan ni ge i rapporten i dag?", ["socLead", "devLead"]),
            q("Can you tell which customers installed 3.8.1?", "Kan ni se vilka kunder som installerade 3.8.1?", ["devLead"]),
            q("Did the public advisory make this report easier to write?", "Gjorde den offentliga säkerhetsvarningen den här rapporten lättare att skriva?", ["comms"], "d4")
          ],
          executive: [
            q("Who signs product security reports for the company?", "Vem undertecknar rapporter om produktsäkerhet för företaget?", ["legal", "ceo"]),
            q("Do you also notify {{reg.dpaShort}} about the portal?", "Anmäler ni också portalen till {{reg.dpaShort}}?", ["dpo"]),
            q("Would a quiet fix have left you explaining a missed deadline?", "Hade en tyst rättning lämnat er att förklara en missad tidsfrist?", ["legal"], "d4")
          ]
        },
        challenges: [ch("Nobody in the company has submitted a product security report before.", "Ingen på företaget har lämnat in en rapport om produktsäkerhet tidigare.")],
        noDecision: L(["No vote: the duty is set. Let the room agree who files, what goes in, and how the 72-hour update is prepared.", "Ingen omröstning: skyldigheten är given. Låt rummet komma överens om vem som lämnar in, vad som ska med och hur 72-timmarsuppdateringen förbereds."]),
        facilitator: fac(
          ["Product security reporting is new to most organisations. Treat it like the data protection clock.", "Rapportering om produktsäkerhet är nytt för de flesta organisationer. Behandla det som dataskyddsklockan."],
          ["A named owner files today, with an update plan for 72 hours.", "En namngiven ansvarig lämnar in i dag, med en plan för uppdateringen inom 72 timmar."],
          [["Ask: when exactly did you become aware?", "Fråga: när exakt fick ni kännedom?"]]
        )
      },
      {
        id: "p6",
        clock: 10080,
        priority: 3,
        title: L(["{{num.deps|number}} packages", "{{num.deps|number}} paket"]),
        twist: L(["An audit of the dependency tree finds {{num.deps|number}} third-party packages in the portal alone, hundreds running install scripts, and a bot that has auto-merged over 2,000 updates this year without review.", "En granskning av beroendeträdet hittar {{num.deps|number}} tredjepartspaket bara i portalen, hundratals som kör installationsskript och en robot som har slagit ihop över 2 000 uppdateringar i år utan granskning."]),
        twistKind: "scope",
        reconsider: { decision: "d4", pressure: { en: "Customers who heard it from you first are grateful. Two who read it first in a researcher's blog post have paused their contracts, and ask why you waited.", sv: "Kunder som hörde det från er först är tacksamma. Två som läste det först i en forskares blogginlägg har pausat sina avtal och frågar varför ni väntade." } },
        branches: [
          { when: { decision: "d4", option: "A" }, narrativeAppend: { en: "Because your advisory named the version and the indicators, a trade journal is running the story as: supplier ships malware to its own customers.", sv: "Eftersom er säkerhetsvarning namngav versionen och indikatorerna kör en branschtidning nyheten som: leverantör skickar skadlig kod till sina egna kunder." } }
        ],
        assumptionChallenged: L(["This was one bad package.", "Det här var ett dåligt paket."]),
        reveals: ["hf-tree"],
        narrative: L([
          "{{time.T+10080|weekday|cap}}. A week later. The diverted payments are being recovered and the advisory has been widely praised. {{person.devLead.name}} presents an inventory of what your software is actually made of.\n\nNobody chose most of it. It arrived through dependencies of dependencies, kept up to date by a helpful bot that never sleeps and never asks.",
          "{{time.T+10080|weekday|cap}}. En vecka senare. De omdirigerade betalningarna håller på att återvinnas och säkerhetsvarningen har fått mycket beröm. {{person.devLead.name}} presenterar en förteckning över vad er programvara faktiskt består av.\n\nIngen har valt det mesta av det. Det kom via beroenden till beroenden, hållet uppdaterat av en hjälpsam robot som aldrig sover och aldrig frågar."
        ]),
        injects: [
          inj("i6-1", 10080, "impactReport", "person.devLead", "medium", "confirmed", [
            "Portal dependencies: {{num.deps|number}} (direct 64). Packages with install scripts: 211. Bot updates auto-merged this year: 2,140; human review: none. Software bill of materials: not produced.",
            "Portalens beroenden: {{num.deps|number}} (direkta 64). Paket med installationsskript: 211. Robotuppdateringar automatiskt sammanslagna i år: 2 140; mänsklig granskning: ingen. Förteckning över programvarukomponenter: tas inte fram."
          ], { reveals: ["hf-tree"], tests: ["lo4"] })
        ],
        questions: {
          technical: [
            q("Should install scripts run at all in CI and on laptops?", "Bör installationsskript köras över huvud taget i CI och på datorer?", ["devLead"]),
            q("Would a waiting period before new versions are accepted have saved you?", "Hade en väntetid innan nya versioner accepteras räddat er?", ["devLead"]),
            q("Looking back, which morning decision limited the damage most?", "När ni ser tillbaka, vilket beslut under morgonen begränsade skadan mest?", ["incidentCommander"], "d1")
          ],
          executive: [
            q("Who owns the decision of what code enters your products?", "Vem äger beslutet om vilken kod som kommer in i era produkter?", ["ciso", "devLead"]),
            q("What will customers ask you to prove about your software from now on?", "Vad kommer kunderna att be er bevisa om er programvara från och med nu?", ["serviceOwner", "legal"]),
            q("Did revoking tokens early enough become the deciding factor?", "Blev det avgörande om token återkallades tillräckligt tidigt?", ["ciso"], "d2")
          ]
        },
        challenges: [ch("Developers say turning off auto-merge will leave them hopelessly behind on security patches.", "Utvecklarna säger att avstängd automatisk sammanslagning gör att de hamnar hopplöst efter med säkerhetsrättningar.")],
        decision: dec("d5", "devLead", ["What do you change?", "Vad ändrar ni?"], [
          ["A cooling-off period for new versions, install scripts off by default, short-lived publish tokens and a software bill of materials.", "En karenstid för nya versioner, installationsskript avstängda som standard, kortlivade publiceringstoken och en förteckning över programvarukomponenter."],
          ["Turn off the bot and update manually.", "Stäng av roboten och uppdatera manuellt."],
          ["Keep the bot, but require a human review for any update that adds install scripts or a new maintainer.", "Behåll roboten, men kräv mänsklig granskning av varje uppdatering som lägger till installationsskript eller en ny ansvarig."]
        ], {
          knowns: [["Unreviewed third-party code enters builds every day.", "Ogranskad tredjepartskod kommer in i byggen varje dag."]],
          uncertainties: [["Which of today's packages is next.", "Vilket av dagens paket som blir nästa."]],
          tradeoffs: {
            operational: ["Cooling-off periods delay real security fixes by days.", "Karenstider försenar verkliga säkerhetsrättningar med dagar."],
            security: ["Manual updates fall behind and leave known holes open.", "Manuella uppdateringar halkar efter och lämnar kända hål öppna."],
            legal: ["Customers and regulators increasingly expect a bill of materials.", "Kunder och tillsynsmyndigheter förväntar sig allt oftare en komponentförteckning."],
            reputational: ["Being the vector once is forgiven; twice is not.", "Att vara smittbärare en gång förlåts; två gånger gör det inte."]
          },
          evaluation: [["Governs incoming code without stopping updates", "Styr inkommande kod utan att stoppa uppdateringar"]],
          pushback: {
            A: [
              pb(["A critical fix waits", "En kritisk rättning väntar"], ["A critical vulnerability is announced in a library the portal uses, and the fix sits in the cooling-off queue for days while exploits circulate. Who can override the waiting period, and how do you stop that override becoming the next way in?", "En kritisk sårbarhet offentliggörs i ett bibliotek som portalen använder, och rättningen ligger i karenstiden i flera dagar medan attackkod sprids. Vem kan häva väntetiden, och hur hindrar ni att det undantaget blir nästa väg in?"]),
              pb(["Builds start failing", "Byggen börjar fallera"], ["{{person.devLead.name}} tried it: with install scripts off, dozens of packages fail to build, including the one the payment page uses. Each needs an exception. How many exceptions before the rule means nothing?", "{{person.devLead.name}} har provat: med installationsskript avstängda går dussintals paket inte att bygga, även det som betalsidan använder. Varje paket kräver ett undantag. Hur många undantag innan regeln inte betyder något?"]),
              pb(["A list nobody reads", "En lista som ingen läser"], ["A bill of materials listing {{num.deps|number}} packages is easy to produce and hard to use. {{person.ciso.name}} asks who will read it, and what they will do differently at the next advisory. Do you have an answer?", "En komponentförteckning med {{num.deps|number}} paket är lätt att ta fram och svår att använda. {{person.ciso.name}} frågar vem som ska läsa den, och vad de ska göra annorlunda vid nästa varning. Har ni ett svar?"])
            ],
            B: [
              pb(["Hopelessly behind", "Hopplöst efter"], ["The bot merged over 2,000 updates this year. By hand, the team will manage a fraction of that, and known holes will stay open for months. Which security fixes do you choose to skip first?", "Roboten slog ihop över 2 000 uppdateringar i år. För hand klarar teamet en bråkdel av det, och kända hål kommer att stå öppna i månader. Vilka säkerhetsrättningar väljer ni att hoppa över först?"]),
              pb(["The same install command", "Samma installationskommando"], ["A developer updating by hand runs the same install command and pulls in the same dependencies of dependencies, install scripts included. A logging library update would have brought tinyfmt either way. What does removing the bot actually change?", "En utvecklare som uppdaterar för hand kör samma installationskommando och drar in samma beroenden till beroenden, installationsskript inräknade. En uppdatering av ett loggbibliotek hade fört med sig tinyfmt ändå. Vad ändrar det egentligen att ta bort roboten?"]),
              pb(["The bot comes back", "Roboten kommer tillbaka"], ["Two senior developers say they will not spend their weeks clicking through version bumps, and one team quietly turns the bot back on in its own repository. How do you enforce a rule your best people think is wrong?", "Två seniora utvecklare säger att de inte tänker lägga sina veckor på att klicka igenom versionshöjningar, och ett team slår i tysthet på roboten igen i sitt eget kodförråd. Hur upprätthåller ni en regel som era bästa medarbetare tycker är fel?"])
            ],
            C: [
              pb(["Would it have caught tinyfmt?", "Hade den fångat tinyfmt?"], ["The update that brought tinyfmt in was a routine bump of a logging library, by its usual maintainer. The danger sat two levels down. Will your reviewer ever see that, or only the bump?", "Uppdateringen som förde in tinyfmt var en rutinmässig höjning av ett loggbibliotek, av dess vanliga ansvarige. Faran låg två nivåer ner. Kommer er granskare någonsin att se det, eller bara höjningen?"]),
              pb(["211 already inside", "211 redan inne"], ["211 packages in the portal already run install scripts. Your rule only reviews updates that add new ones. Are you comfortable with the ones that are already inside, unreviewed?", "211 paket i portalen kör redan installationsskript. Er regel granskar bara uppdateringar som lägger till nya. Är ni bekväma med dem som redan finns inne, ogranskade?"]),
              pb(["Who actually reviews?", "Vem granskar egentligen?"], ["The reviews land on developers who have never been asked to judge a dependency before. Clicking “approve” on lockfile changes nobody can read is not a review. Who is trained to do it, and how much time do they get?", "Granskningarna hamnar hos utvecklare som aldrig tidigare ombetts bedöma ett beroende. Att klicka ”godkänn” på låsfilsändringar som ingen kan läsa är ingen granskning. Vem är utbildad för det, och hur mycket tid får de?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["The new guardrails", "De nya skyddsräckena"], [
              io(["The next one is stopped", "Nästa stoppas"], ["Two months later another popular package is poisoned. The bad version is pulled from the registry while still in your cooling-off period, and never reaches a build.", "Två månader senare förgiftas ännu ett populärt paket. Den skadliga versionen dras tillbaka från registret medan den fortfarande ligger i er karenstid, och når aldrig ett bygge."], ["The cooling-off period kept a later poisoned version out of your builds.", "Karenstiden höll en senare förgiftad version borta från era byggen."]),
              io(["Patched too late", "Rättat för sent"], ["A critical vulnerability in a library the portal uses is exploited in the wild while its fix waits in the cooling-off queue. Nobody used the override, because nobody was sure who could.", "En kritisk sårbarhet i ett bibliotek som portalen använder utnyttjas i det vilda medan rättningen väntar i karenstiden. Ingen hävde väntetiden, eftersom ingen visste säkert vem som fick."], ["A critical fix waited in the cooling-off queue while exploits circulated.", "En kritisk rättning väntade i karenstiden medan attackkod spreds."], { reopen: true }),
              io(["Exceptions everywhere", "Undantag överallt"], ["Within a month, a third of the packages that need install scripts have exceptions. Each one was reasonable. Together, nobody is sure what the rule still covers.", "Inom en månad har en tredjedel av paketen som behöver installationsskript fått undantag. Vart och ett var rimligt. Tillsammans vet ingen säkert vad regeln fortfarande omfattar."], ["Many packages have exceptions to the install-script rule.", "Många paket har undantag från regeln om installationsskript."])
            ]),
            ir("i2", { notChosen: "A" }, ["A narrower fix", "En smalare åtgärd"], [
              io(["A calm month", "En lugn månad"], ["A month passes without a single dependency incident. The team says the new process works and asks to close the action list.", "En månad går utan en enda incident med beroenden. Teamet säger att den nya processen fungerar och vill stänga åtgärdslistan."], ["A month passed without a dependency incident.", "En månad gick utan någon incident med beroenden."]),
              io(["Poisoned again", "Förgiftat igen"], ["Another widely used package is poisoned. Its bad version is already in one of your lockfiles, arriving two levels down through an update that looked routine.", "Ännu ett allmänt använt paket förgiftas. Den skadliga versionen finns redan i en av era låsfiler, inkommen två nivåer ner via en uppdatering som såg rutinmässig ut."], ["A second poisoned package reached a lockfile under the new process.", "Ett andra förgiftat paket nådde en låsfil trots den nya processen."], { reopen: true }),
              io(["The backlog grows", "Kön växer"], ["Dependency updates pile up waiting for someone to look at them, some carrying security fixes. Nobody can say which ones matter most.", "Uppdateringar av beroenden hopar sig i väntan på att någon ska titta på dem, och en del innehåller säkerhetsrättningar. Ingen kan säga vilka som är viktigast."], ["A backlog of pending dependency updates is growing.", "En kö av väntande uppdateringar av beroenden växer."])
            ]),
            ir("i3", { chosen: "A" }, ["Short-lived publish tokens", "Kortlivade publiceringstoken"], [
              io(["Expired mid-release", "Utgick mitt i releasen"], ["The first release under the new tokens fails halfway when the token expires mid-publish. The release slips a day while the process is fixed.", "Den första releasen med de nya token avbryts halvvägs när token går ut mitt i publiceringen. Releasen glider en dag medan processen rättas."], ["A release slipped a day when a short-lived token expired mid-publish.", "En release försenades en dag när en kortlivad token gick ut mitt i publiceringen."]),
              io(["Ready for the tender", "Redo för upphandlingen"], ["A large customer's tender asks for a software bill of materials. For the first time, you can attach one the same day.", "En stor kunds upphandling kräver en förteckning över programvarukomponenter. För första gången kan ni bifoga en samma dag."], ["You supplied a bill of materials in a customer tender.", "Ni lämnade en komponentförteckning i en kunds upphandling."]),
              io(["An old token lives", "En gammal token lever"], ["An audit finds a long-lived publish token on a forgotten build server, still valid and never rotated.", "En granskning hittar en långlivad publiceringstoken på en bortglömd byggserver, fortfarande giltig och aldrig bytt."], ["A forgotten long-lived publish token was found still valid.", "En bortglömd långlivad publiceringstoken visade sig fortfarande vara giltig."], { reopen: true })
            ]),
            ir("i4", { chosen: "A" }, ["On developers' laptops", "På utvecklarnas datorer"], [
              io(["Pushed everywhere", "Utrullat överallt"], ["{{person.itOps.name}} pushes the setting to every developer laptop: install scripts are off by default there too.", "{{person.itOps.name}} rullar ut inställningen till varje utvecklardator: installationsskript är avstängda som standard även där."], ["Install scripts are off by default on developer laptops.", "Installationsskript är avstängda som standard på utvecklardatorerna."]),
              io(["Switched back on", "Påslaget igen"], ["Some developers switch install scripts back on locally because their builds fail without them. Nobody can see how many have done it.", "En del utvecklare slår på installationsskript igen lokalt eftersom deras byggen fallerar utan dem. Ingen kan se hur många som har gjort det."], ["Some developers re-enabled install scripts locally, unseen.", "En del utvecklare har slagit på installationsskript lokalt, utan insyn."], { reopen: true }),
              io(["New hires stuck", "Nyanställda fastnar"], ["New developers cannot set up their environment on day one: half the setup guide relied on install scripts.", "Nya utvecklare kan inte sätta upp sin miljö första dagen: halva installationsguiden byggde på installationsskript."], ["New hires cannot set up their environment without workarounds.", "Nyanställda kan inte sätta upp sin miljö utan nödlösningar."])
            ]),
            ir("i5", { chosen: "B" }, ["Updating by hand", "Uppdatering för hand"], [
              io(["A catch", "En fångst"], ["Reviewing updates by hand, a developer notices that a package changed maintainer overnight and skips the update. A week later, that version is reported as poisoned.", "När en utvecklare går igenom uppdateringar för hand märker hen att ett paket bytt ansvarig under natten och hoppar över uppdateringen. En vecka senare rapporteras versionen som förgiftad."], ["A manual review skipped an update later reported as poisoned.", "En manuell granskning hoppade över en uppdatering som senare rapporterades som förgiftad."]),
              io(["The pen test report", "Penetrationstestet"], ["A penetration test finds the portal running a library with a known flaw that was fixed months ago. The update was waiting in the manual queue.", "Ett penetrationstest visar att portalen kör ett bibliotek med en känd brist som rättades för flera månader sedan. Uppdateringen låg och väntade i den manuella kön."], ["A pen test found a known, long-fixed flaw still in the portal.", "Ett penetrationstest hittade en känd, sedan länge rättad brist kvar i portalen."], { reopen: true }),
              io(["One person's job", "En persons jobb"], ["In practice, every manual update falls to one developer, who goes on leave next month. Nobody else has done one yet.", "I praktiken hamnar varje manuell uppdatering hos en enda utvecklare, som går på ledighet nästa månad. Ingen annan har gjort någon ännu."], ["Manual dependency updates depend on a single developer.", "Manuella uppdateringar av beroenden hänger på en enda utvecklare."])
            ]),
            ir("i6", { chosen: "B" }, ["Lockfiles still move", "Låsfilerna rör sig ändå"], [
              io(["Forty at once", "Fyrtio på en gång"], ["A developer's routine install updates forty indirect packages in a single commit. It is merged after a glance, just as the bot's changes used to be.", "En utvecklares rutininstallation uppdaterar fyrtio indirekta paket i en enda incheckning. Den slås ihop efter en snabb blick, precis som robotens ändringar brukade göras."], ["A single human commit updated forty indirect packages unreviewed.", "En enda manuell incheckning uppdaterade fyrtio indirekta paket utan granskning."], { reopen: true }),
              io(["Locked in CI", "Låst i CI"], ["The team makes CI install strictly from the lockfile and fail on any change. Surprise updates stop appearing.", "Teamet låter CI installera strikt från låsfilen och fallera vid varje ändring. Oväntade uppdateringar slutar dyka upp."], ["CI now installs strictly from the lockfile.", "CI installerar nu strikt från låsfilen."]),
              io(["A notice nobody saw", "En varning som ingen såg"], ["A library maintainer emails a security notice. Without the bot raising it, nobody sees it for two weeks.", "En biblioteksansvarig mejlar ut en säkerhetsvarning. Utan roboten som lyfter fram den ser ingen den på två veckor."], ["A security notice went unseen for two weeks without the bot.", "En säkerhetsvarning förblev osedd i två veckor utan roboten."])
            ]),
            ir("i7", { chosen: "C" }, ["The first flagged updates", "De första flaggade uppdateringarna"], [
              io(["A real one stopped", "En riktig stoppad"], ["A reviewer rejects an update that added a new maintainer. Days later, that version is reported as suspicious.", "En granskare avvisar en uppdatering som lade till en ny ansvarig. Några dagar senare rapporteras versionen som misstänkt."], ["A reviewer rejected an update later reported as suspicious.", "En granskare avvisade en uppdatering som senare rapporterades som misstänkt."]),
              io(["Approved in a minute", "Godkänd på en minut"], ["Flagged updates are approved in under a minute on average. Nobody can recall the last one that was rejected.", "Flaggade uppdateringar godkänns i genomsnitt på under en minut. Ingen minns när någon senast avvisades."], ["Flagged updates are approved in under a minute on average.", "Flaggade uppdateringar godkänns i genomsnitt på under en minut."], { reopen: true }),
              io(["Thirty in a week", "Trettio på en vecka"], ["The bot flags thirty updates in the first week, nearly all harmless. The queue grows faster than the reviewers can clear it.", "Roboten flaggar trettio uppdateringar första veckan, nästan alla ofarliga. Kön växer snabbare än granskarna hinner beta av den."], ["Flagged updates are piling up faster than they are reviewed.", "Flaggade uppdateringar hopar sig snabbare än de granskas."])
            ]),
            ir("i8", { chosen: "C" }, ["The bot's own access", "Robotens egen åtkomst"], [
              io(["It can merge anywhere", "Den kan slå ihop överallt"], ["{{person.ciso.name}} notices that the bot's token can merge into any repository, including the SDK's. Nobody ever restricted it.", "{{person.ciso.name}} upptäcker att robotens token kan slå ihop ändringar i vilket kodförråd som helst, även SDK:ns. Ingen har någonsin begränsat den."], ["The bot's token can merge into every repository, including the SDK.", "Robotens token kan slå ihop ändringar i alla kodförråd, även SDK:ns."], { reopen: true }),
              io(["A built-in rule", "En inbyggd regel"], ["The bot's maintainers release a feature that enforces exactly your new rule. Setting it up takes an afternoon.", "Robotens utvecklare släpper en funktion som upprätthåller precis er nya regel. Att sätta upp den tar en eftermiddag."], ["The bot now enforces the review rule itself.", "Roboten upprätthåller nu själv granskningsregeln."]),
              io(["A transfer, not new", "En överlåtelse, inte ny"], ["A package changes hands through an ownership transfer, which the registry does not mark as a new maintainer. Your rule lets it through without review.", "Ett paket byter ägare genom en överlåtelse, som registret inte markerar som en ny ansvarig. Er regel släpper igenom den utan granskning."], ["Ownership transfers slip past the new-maintainer rule.", "Ägaröverlåtelser slinker förbi regeln om nya ansvariga."])
            ])
          ]
        }),
        facilitator: fac(
          ["End on governance: automated trust is a design decision nobody made consciously.", "Avsluta med styrning: automatiskt förtroende är ett designbeslut som ingen fattade medvetet."],
          ["Cooling-off, no install scripts by default, short-lived tokens, SBOM.", "Karenstid, inga installationsskript som standard, kortlivade token, komponentförteckning."],
          [["Ask: who approved the bot's right to change your product at 02:15?", "Fråga: vem godkände robotens rätt att ändra er produkt 02.15?"]]
        )
      }
    ],

    resolution: {
      type: "partial",
      text: L([
        "The portal is clean, most diverted payments are recovered and your advisory helps others, but your SDK spread the attack to customers for an hour.",
        "Portalen är ren, de flesta omdirigerade betalningar återvinns och er säkerhetsvarning hjälper andra, men er SDK spred angreppet till kunder under en timme."
      ])
    },

    debrief: {
      keyLessons: [
        L(["You rarely choose your riskiest code; it arrives as dependencies of dependencies.", "Ni väljer sällan er mest riskfyllda kod; den kommer som beroenden till beroenden."]),
        L(["A poisoned build means every secret the build machines held is gone.", "Ett förgiftat bygge innebär att varje hemlighet som byggmaskinerna hade är borta."]),
        L(["When your product spreads an attack, act like the supplier you would want: fast and open.", "När er produkt sprider ett angrepp, agera som den leverantör ni själva skulle vilja ha: snabbt och öppet."]),
        L(["Product security incidents can carry their own reporting duties.", "Incidenter som rör produktsäkerhet kan ha egna rapporteringsskyldigheter."])
      ],
      assumptionsVsReality: [
        avr(["We pin versions, so we are safe.", "Vi låser versioner, så vi är säkra."], ["A bot updated the pin overnight.", "En robot uppdaterade låsningen under natten."], "p2"),
        avr(["We are a victim.", "Vi är ett offer."], ["Our SDK became a vector for others.", "Vår SDK blev en smittbärare för andra."], "p4"),
        avr(["One bad package.", "Ett dåligt paket."], ["Thousands of unreviewed packages and updates.", "Tusentals ogranskade paket och uppdateringar."], "p6")
      ],
      strengthsToLookFor: [
        L(["Freezing deployments while checking lockfiles", "Att frysa driftsättningar medan låsfilerna kontrolleras"]),
        L(["Revoking every CI secret, including publish tokens", "Att återkalla varje CI-hemlighet, även publiceringstoken"]),
        L(["A public advisory with indicators", "En offentlig säkerhetsvarning med indikatorer"])
      ],
      commonGaps: [
        L(["Checking only direct dependencies", "Att bara kontrollera direkta beroenden"]),
        L(["Rotating laptop credentials but not CI tokens", "Att byta inloggningar på datorer men inte CI-token"]),
        L(["Missing product security reporting duties", "Att missa skyldigheter att rapportera om produktsäkerhet"])
      ],
      suggestedActions: [
        act(["Disable install scripts by default in CI and on developer machines.", "Stäng av installationsskript som standard i CI och på utvecklardatorer."], "devLead", "high"),
        act(["Use short-lived, scoped tokens for publishing packages.", "Använd kortlivade, avgränsade token för att publicera paket."], "devLead", "high"),
        act(["Introduce a cooling-off period and review for dependency bot updates.", "Inför en karenstid och granskning för beroenderobotens uppdateringar."], "ciso", "medium"),
        act(["Prepare a product security incident reporting procedure.", "Ta fram en rutin för rapportering av produktsäkerhetsincidenter."], "legal", "medium")
      ]
    }
  });
})();
