/*
 * s28-quiet-dba.js — "Small Exports" (archetype B, insider data theft).
 *
 * Customers say a competitor knows their renewal dates and prices → database
 * audit logs show a trusted administrator exporting small slices weekly for
 * eight months → evidence and employment law limit what you may do, and the
 * administrator holds the keys → a payment trail links them to a contractor
 * working for the competitor, and the pricing engine's code went too → they
 * resign before you act → four others have the same unmonitored access.
 */
(function () {
  "use strict";

  const BK = window.BK;
  const { L, q, ch, inj, dec, fac, act, avr, kpi, line, pb, ir, io } =BK.scenarios.h;

  BK.scenarios.register({
    id: "s28-quiet-dba",
    version: 1,
    category: "insider-data-theft",
    archetype: "ambiguous-start",
    emblem: "quiet-dba",
    title: L(["Small Exports", "Små exporter"]),
    summary: L([
      "A competitor seems to know your customers' renewal dates. Nothing was hacked. Someone with every right to read the data has been reading it very carefully.",
      "En konkurrent verkar känna till era kunders förnyelsedatum. Inget har hackats. Någon med full rätt att läsa datan har läst den mycket noggrant."
    ]),
    learningObjectives: [
      { id: "lo1", text: L(["Investigate a trusted insider without alerting them or breaking the law", "Utreda en betrodd insider utan att varna hen eller bryta mot lagen"]), teaser: L(["Looking closely at someone you trust", "Att granska någon man litar på"]) },
      { id: "lo2", text: L(["Preserve evidence that will stand up later", "Säkra bevis som håller senare"]), teaser: L(["What you will need afterwards", "Vad ni kommer att behöva efteråt"]) },
      { id: "lo3", text: L(["Remove privileged access cleanly at the right moment", "Ta bort privilegierad åtkomst rent i rätt ögonblick"]), teaser: L(["Choosing the moment", "Att välja ögonblicket"]) },
      { id: "lo4", text: L(["Find the control gap, not only the person", "Hitta luckan i kontrollerna, inte bara personen"]), teaser: L(["More than one door", "Fler än en dörr"]) }
    ],
    mitre: ["T1078", "T1213", "T1074", "T1567.002", "T1005"],
    frameworks: {
      nistCsf: ["PR.AA", "PR.DS", "DE.CM", "DE.AE", "RS.AN", "RS.MA", "GV.RR"],
      iso27001: ["A.5.15", "A.5.18", "A.5.28", "A.6.1", "A.6.4", "A.6.5", "A.8.2", "A.8.15", "A.8.16"]
    },
    minStages: 3,
    maxStages: 6,
    constraints: { startWindow: "business-hours" },
    actor: { types: ["insider"], motivation: L(["Financial: paid by a contractor working for a competitor", "Ekonomisk: betald av en konsult som arbetar för en konkurrent"]), capability: "medium" },
    variables: {
      rows: { min: 2000, max: 90000, scaleBy: "size", step: 100 },
      exports: { min: 20, max: 60 },
      lostAccounts: { min: 3, max: 30, scaleBy: "size" }
    },
    roles: ["incidentCommander", "ciso", "socLead", "itOps", "hr", "legal", "dpo", "ceo", "serviceOwner", "securityOfficer", "comms"],

    groundTruth: {
      rootCause: L([
        "A senior database administrator with eleven years at {{org.name}} was paid by a consultancy working for a competitor. For eight months they ran small weekly queries on the customer and contract tables, about {{num.rows|number}} rows in total, saved them to a staging folder and uploaded them to personal cloud storage. They also copied the pricing engine's source code. Database audit logging existed but nobody reviewed it, and four other administrators had the same unmonitored access.",
        "En senior databasadministratör med elva år på {{org.name}} fick betalt av en konsultfirma som arbetade för en konkurrent. I åtta månader körde hen små veckovisa frågor mot kund- och avtalstabellerna, totalt omkring {{num.rows|number}} rader, sparade dem i en mellanlagringsmapp och laddade upp dem till privat molnlagring. Hen kopierade också källkoden till prissättningsmotorn. Det fanns granskningsloggar för databasen men ingen gick igenom dem, och fyra andra administratörer hade samma obevakade åtkomst."
      ]),
      attackerTimeline: [
        { at: -345600, text: L(["First small export of the contract table.", "Första lilla exporten av avtalstabellen."]) },
        { at: -172800, text: L(["Pricing engine repository cloned to a personal device.", "Prissättningsmotorns kodförråd klonas till en privat enhet."]) },
        { at: -20160, text: L(["Competitor begins approaching customers before renewal.", "Konkurrenten börjar kontakta kunder inför förnyelse."]) },
        { at: 0, text: L(["Customer complaints reach account management.", "Kundklagomål når kundansvariga."]) },
        { at: 4320, text: L(["The administrator resigns with immediate effect.", "Administratören säger upp sig med omedelbar verkan."]) }
      ]
    },

    hiddenFacts: [
      { id: "hf-exports", revealStage: "p2", text: L(["Weekly queries under one administrator's own account, saved to a staging folder and then uploaded.", "Veckovisa frågor under en administratörs eget konto, sparade i en mellanlagringsmapp och sedan uppladdade."]) },
      { id: "hf-money", revealStage: "p4", text: L(["The administrator is paid monthly by a consultancy retained by the competitor.", "Administratören får månatlig betalning från en konsultfirma som anlitas av konkurrenten."]) },
      { id: "hf-peers", revealStage: "p6", text: L(["Four other administrators can query the same tables with no review of their activity.", "Fyra andra administratörer kan göra frågor mot samma tabeller utan att deras aktivitet granskas."]) }
    ],

    stages: [
      {
        id: "p1",
        mandatory: true,
        clock: 0,
        title: L(["A well-informed competitor", "En välinformerad konkurrent"]),
        narrative: L([
          "{{time.T+0|weekday|cap}}, {{time.T+0|clock}}. {{person.serviceOwner.name}} has had three similar calls in two weeks. Each customer was approached by the same competitor a month before their contract renewal, with an offer just below their current price.\n\nOne customer is blunt about it: the competitor knew their renewal date, their volume and their discount. That information exists in one place, and it is your contract database.",
          "{{time.T+0|weekday|cap}}, klockan {{time.T+0|clock}}. {{person.serviceOwner.name}} har fått tre liknande samtal på två veckor. Varje kund kontaktades av samma konkurrent en månad före sin avtalsförnyelse, med ett erbjudande strax under det nuvarande priset.\n\nEn kund säger det rakt ut: konkurrenten kände till deras förnyelsedatum, volym och rabatt. Den informationen finns på ett enda ställe, och det är er avtalsdatabas."
        ]),
        injects: [
          inj("i1-1", 0, "customerComplaint", "customer", "high", "confirmed", [
            "“They knew our renewal date to the day, our volumes and our discount. Either you told them or someone in your company did. Which is it?”",
            "”De visste vårt förnyelsedatum på dagen, våra volymer och vår rabatt. Antingen har ni berättat det för dem eller så har någon på ert företag gjort det. Vilket är det?”"
          ], { tests: ["lo1"] }),
          inj("i1-2", 30, "chat", "person.itOps", "medium", "misleading", [
            "“No alerts, no strange sign-ins, the firewall is clean. If data left, it wasn't through a hack. Maybe a salesperson took a list when they left?”",
            "”Inga larm, inga konstiga inloggningar, brandväggen är ren. Om data har läckt så var det inte genom ett intrång. Kanske tog en säljare med sig en lista när hen slutade?”"
          ], { facilitatorNote: ["Plausible and partly right: no hack. But the access may be current, not past.", "Rimligt och delvis rätt: inget intrång. Men åtkomsten kan vara pågående, inte avslutad."], tests: ["lo4"] })
        ],
        questions: {
          technical: [
            q("Who can read renewal dates, volumes and discounts today?", "Vem kan läsa förnyelsedatum, volymer och rabatter i dag?", ["itOps", "ciso"]),
            q("Do you log who queries the contract database, and does anyone read those logs?", "Loggar ni vem som gör frågor mot avtalsdatabasen, och läser någon de loggarna?", ["socLead", "itOps"]),
            q("How do you look without the people you are looking at noticing?", "Hur tittar ni utan att de ni tittar på märker det?", ["ciso"])
          ],
          executive: [
            q("Is three phone calls enough to open an investigation?", "Räcker tre telefonsamtal för att inleda en utredning?", ["incidentCommander", "ceo"]),
            q("Who is told, and who is deliberately not told?", "Vem får veta, och vem får medvetet inte veta?", ["incidentCommander", "legal"]),
            q("What do you say to the customer who asked “which is it”?", "Vad säger ni till kunden som frågade ”vilket är det”?", ["serviceOwner", "comms"])
          ]
        },
        challenges: [ch("The crisis team's usual technical lead is a database administrator.", "Krisledningens vanliga tekniska ansvarige är en databasadministratör.")],
        decision: dec("d1", "incidentCommander", ["How do you start?", "Hur börjar ni?"], [
          ["Open a confidential investigation with a small team: security, legal, HR. Pull database audit logs quietly.", "Inled en konfidentiell utredning med ett litet team: säkerhet, juridik, HR. Ta fram databasens granskningsloggar i tysthet."],
          ["Announce an internal review so everyone knows it is being taken seriously.", "Tillkännage en intern granskning så att alla vet att det tas på allvar."],
          ["Treat it as a commercial matter and let sales win the customers back.", "Behandla det som en kommersiell fråga och låt säljavdelningen vinna tillbaka kunderna."]
        ], {
          knowns: [["Contract details only held in one database reached a competitor.", "Avtalsuppgifter som bara finns i en databas har nått en konkurrent."]],
          uncertainties: [["Whether the access is still going on.", "Om åtkomsten fortfarande pågår."]],
          tradeoffs: {
            operational: ["A small team means some senior people are kept out.", "Ett litet team innebär att vissa seniora personer hålls utanför."],
            security: ["Announcing a review warns whoever is doing it.", "Att tillkännage en granskning varnar den som gör det."],
            legal: ["Employee investigations need a lawful, proportionate basis.", "Utredningar av anställda kräver en laglig och proportionerlig grund."],
            reputational: ["Customers are already asking whether you leak.", "Kunderna frågar redan om ni läcker."]
          },
          evaluation: [["Keeps the circle small and starts from the data's own logs", "Håller kretsen liten och utgår från datans egna loggar"]],
          pushback: {
            A: [
              pb(["Left out of the room", "Utanför rummet"], ["The crisis team's usual technical lead, a database administrator, asks why they were not invited to a meeting about the contract database. Leaving them out signals suspicion; letting them in may tell the wrong person. What do you say to them?", "Krisledningens vanliga tekniska ansvarige, en databasadministratör, frågar varför hen inte blev inbjuden till ett möte om avtalsdatabasen. Att hålla hen utanför signalerar misstanke; att släppa in hen kan informera fel person. Vad säger ni till hen?"]),
              pb(["Who pulls the logs?", "Vem tar fram loggarna?"], ["Pulling database audit logs needs someone with administrator rights on that database. The people who can do it quietly are the same people whose access you need to look at. Who runs the query, and how do you know it is not noticed?", "För att ta fram databasens granskningsloggar krävs någon med administratörsrättigheter i den databasen. De som kan göra det i tysthet är samma personer vars åtkomst ni behöver granska. Vem kör frågan, och hur vet ni att det inte märks?"]),
              pb(["The customer wants an answer", "Kunden vill ha ett svar"], ["The customer who asked “which is it” calls back: unless they hear what you are doing by the end of the week, they will start talking to the competitor. A confidential investigation means you can tell them almost nothing. What do you say?", "Kunden som frågade ”vilket är det” ringer tillbaka: om de inte får höra vad ni gör innan veckan är slut börjar de prata med konkurrenten. En konfidentiell utredning innebär att ni nästan inte kan säga något. Vad säger ni?"])
            ],
            B: [
              pb(["Sales feel accused", "Säljarna känner sig anklagade"], ["Within an hour of the announcement, two senior salespeople ask HR whether they are suspected, and one asks for a union representative. The review is meant to show seriousness. Do you narrow it, or let everyone feel under suspicion?", "Inom en timme efter tillkännagivandet frågar två seniora säljare HR om de är misstänkta, och en ber om ett fackligt ombud. Granskningen ska visa att ni tar det på allvar. Smalnar ni av den, eller låter ni alla känna sig misstänkta?"]),
              pb(["Nothing preserved yet", "Inget är säkrat än"], ["{{person.ciso.name}} points out that nobody has preserved a single log yet. Everyone with access to the contract database and its logs has just been told you are coming. Do you rush to secure evidence now, and who do you trust to do it?", "{{person.ciso.name}} påpekar att ingen har säkrat en enda logg ännu. Alla med åtkomst till avtalsdatabasen och dess loggar har just fått veta att ni kommer. Skyndar ni er att säkra bevis nu, och vem litar ni på att göra det?"]),
              pb(["The customer reads it", "Kunden läser det"], ["The announcement reaches the customer who complained. They reply: “So you admit someone inside leaked our data. Have you told the regulator?” You have made an internal suspicion public before knowing what it is. What is your answer?", "Tillkännagivandet når kunden som klagade. Hen svarar: ”Så ni erkänner att någon internt har läckt våra uppgifter. Har ni anmält det till tillsynsmyndigheten?” Ni har gjort en intern misstanke offentlig innan ni vet vad den gäller. Vad svarar ni?"])
            ],
            C: [
              pb(["The DPO objects", "Dataskyddsombudet invänder"], ["{{person.dpo.name}} points out that contract records hold named contacts, so this may be a personal data breach with a notification deadline. Calling it commercial does not stop that clock. Who decides it is not a breach, before anyone has looked?", "{{person.dpo.name}} påpekar att avtalsposterna innehåller namngivna kontaktpersoner, så det här kan vara en personuppgiftsincident med en anmälningsfrist. Att kalla det en kommersiell fråga stoppar inte den klockan. Vem bestämmer att det inte är en incident, innan någon har tittat?"]),
              pb(["A fourth call", "Ett fjärde samtal"], ["{{person.serviceOwner.name}} reports a fourth customer approached this week, with the exact renewal date again. The discounts sales are offering to win them back are already cutting margin. How many discounts do you give before you look for where the data comes from?", "{{person.serviceOwner.name}} rapporterar en fjärde kund som kontaktats den här veckan, med exakt förnyelsedatum igen. Rabatterna som säljarna erbjuder för att vinna tillbaka dem äter redan av marginalen. Hur många rabatter ger ni innan ni letar efter var datan kommer ifrån?"]),
              pb(["A discount is not an answer", "En rabatt är inget svar"], ["The customer who asked “which is it” turns down the improved offer. They want to know in writing whether their data is safe with you. Sales cannot answer that. What do you write?", "Kunden som frågade ”vilket är det” tackar nej till det förbättrade erbjudandet. Hen vill veta skriftligt om deras uppgifter är säkra hos er. Det kan säljarna inte svara på. Vad skriver ni?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["The quiet investigation", "Den tysta utredningen"], [
              io(["The logs exist", "Loggarna finns"], ["{{person.socLead.name}} confirms that database audit logging was switched on years ago and never turned off. A copy can be taken tonight without touching the database itself.", "{{person.socLead.name}} bekräftar att databasens granskningsloggning slogs på för flera år sedan och aldrig stängdes av. En kopia kan tas i natt utan att röra själva databasen."], ["A quiet copy of the database audit logs is being taken.", "En kopia av databasens granskningsloggar tas i tysthet."]),
              io(["Word gets out", "Det läcker ut"], ["Someone in the small team mentioned the investigation to a trusted colleague over lunch. You do not know who else that colleague has told.", "Någon i det lilla teamet nämnde utredningen för en betrodd kollega över lunchen. Ni vet inte vem mer den kollegan har berättat för."], ["Word of the investigation reached at least one person outside the team.", "Uppgifter om utredningen har nått minst en person utanför teamet."], { reopen: true }),
              io(["The technical lead asks", "Den tekniska ansvarige frågar"], ["The crisis team's usual technical lead, a database administrator, asks why there was a meeting about the contract database without them. They sound more puzzled than worried.", "Krisledningens vanliga tekniska ansvarige, en databasadministratör, frågar varför det hölls ett möte om avtalsdatabasen utan hen. Hen låter mer förbryllad än orolig."], ["A database administrator noticed being left out of a meeting.", "En databasadministratör har märkt att hen hölls utanför ett möte."])
            ]),
            ir("i2", { notChosen: "A" }, ["Nobody reads the logs", "Ingen läser loggarna"], [
              io(["Another customer called", "Ännu en kund kontaktad"], ["{{person.serviceOwner.name}} reports another customer approached this week, again with the exact renewal date and discount.", "{{person.serviceOwner.name}} rapporterar ännu en kund som kontaktats den här veckan, återigen med exakt förnyelsedatum och rabatt."], ["Another customer was approached with exact renewal details this week.", "Ännu en kund kontaktades den här veckan med exakta förnyelseuppgifter."], { meters: { trust: -1 } }),
              io(["The DPO wants the logs", "Dataskyddsombudet vill ha loggarna"], ["{{person.dpo.name}} asks in writing for the contract database's access logs before anyone decides this is not a personal data breach.", "{{person.dpo.name}} begär skriftligt avtalsdatabasens åtkomstloggar innan någon bestämmer att det här inte är en personuppgiftsincident."], ["The DPO has asked in writing for the database access logs.", "Dataskyddsombudet har skriftligt begärt databasens åtkomstloggar."], { reopen: true }),
              io(["One customer stays", "En kund stannar"], ["Sales win back one of the approached customers with a deeper discount. Some in the room take it as proof the problem is commercial.", "Säljarna vinner tillbaka en av de kontaktade kunderna med en större rabatt. Några i rummet ser det som ett bevis på att problemet är kommersiellt."], ["One approached customer renewed after a deeper discount.", "En kontaktad kund förnyade efter en större rabatt."])
            ]),
            ir("i3", { chosen: "A" }, ["Keeping it small", "Att hålla det litet"], [
              io(["HR wants a mandate", "HR vill ha ett mandat"], ["{{person.hr.name}} says HR cannot take part in an investigation of unnamed staff without a written mandate from the CEO, saying what is in scope and what is not.", "{{person.hr.name}} säger att HR inte kan delta i en utredning av icke namngiven personal utan ett skriftligt mandat från vd, som anger vad som ingår och inte."], ["HR wants a written mandate before joining the investigation.", "HR vill ha ett skriftligt mandat innan HR går med i utredningen."]),
              io(["The CEO wants everyone", "Vd vill ha med alla"], ["The CEO wants to brief the whole management team, as always: “we don't keep secrets from each other here”.", "Vd vill informera hela ledningsgruppen, som vanligt: ”vi har inga hemligheter för varandra här”."], ["The CEO asked to brief the whole management team.", "Vd har bett att få informera hela ledningsgruppen."], { reopen: true }),
              io(["A cover story", "En täckhistoria"], ["The team describes its meetings as a “licence audit”. It works so far, though two colleagues have already offered to help with the audit.", "Teamet beskriver sina möten som en ”licensrevision”. Det fungerar hittills, även om två kollegor redan har erbjudit sig att hjälpa till med revisionen."], ["The investigation is running under a licence-audit cover story.", "Utredningen pågår under täckmanteln av en licensrevision."])
            ]),
            ir("i4", { chosen: "A" }, ["Pulling the logs quietly", "Loggarna tas fram i tysthet"], [
              io(["More than expected", "Mer än väntat"], ["The audit log copy is far larger than expected. Reading it fully will take days, and the small team has to choose where to look first.", "Kopian av granskningsloggarna är mycket större än väntat. Att läsa den fullt ut tar flera dagar, och det lilla teamet måste välja var det ska börja leta."], ["The audit logs are too large to read fully in a day.", "Granskningsloggarna är för stora för att läsas fullt ut på en dag."]),
              io(["Logs, not email", "Loggar, inte mejl"], ["{{person.legal.name}} allows the team to read system and database logs, but not anyone's email or chat, without a much stronger reason than three phone calls.", "{{person.legal.name}} tillåter teamet att läsa system- och databasloggar, men inte någons mejl eller chatt, utan ett betydligt starkare skäl än tre telefonsamtal."], ["Legal limited the investigation to system logs, not email or chat.", "Juristen har begränsat utredningen till systemloggar, inte mejl eller chatt."], { reopen: true }),
              io(["An early lead", "Ett tidigt spår"], ["Near the top of the logs, the team finds a large customer export from a salesperson's account shortly before that person left last year. It looks like an answer.", "Högt upp i loggarna hittar teamet en stor kundexport från en säljares konto strax innan den personen slutade förra året. Det ser ut som ett svar."], ["An old export from a former salesperson's account was found.", "En gammal export från en tidigare säljares konto har hittats."])
            ]),
            ir("i5", { chosen: "B" }, ["After the announcement", "Efter tillkännagivandet"], [
              io(["A flood of tips", "En flod av tips"], ["Staff send in a dozen tips. Most are about colleagues they simply dislike, and each one has to be read.", "Personalen skickar in ett dussin tips. De flesta handlar om kollegor de helt enkelt inte gillar, och vart och ett måste läsas."], ["The review has received a dozen tips, mostly personal grievances.", "Granskningen har fått ett dussin tips, mest personliga konflikter."]),
              io(["No alerts", "Inga larm"], ["In the days after the announcement, no security alert fires anywhere. Some in the room take it as a sign the leak is in the past.", "Under dagarna efter tillkännagivandet går inga säkerhetslarm någonstans. Några i rummet ser det som ett tecken på att läckan hör till det förflutna."], ["No security alerts have fired since the announcement.", "Inga säkerhetslarm har gått sedan tillkännagivandet."]),
              io(["The union wants rules", "Facket vill ha regler"], ["The union asks for the review's scope and rules in writing before any member is interviewed, and advises members not to answer questions until then.", "Facket begär granskningens omfattning och regler skriftligt innan någon medlem intervjuas, och råder medlemmarna att inte svara på frågor innan dess."], ["The union asked for the review's scope in writing before interviews.", "Facket har begärt granskningens omfattning skriftligt före intervjuer."], { reopen: true })
            ]),
            ir("i6", { chosen: "B" }, ["Everyone knows", "Alla vet"], [
              io(["Sales volunteers", "Säljarna ställer upp"], ["Sales offers up its laptops for checking to clear its name. Other departments now feel pressure to do the same, and some are angry about it.", "Säljavdelningen erbjuder sina datorer för kontroll för att rentvå sig. Andra avdelningar känner nu press att göra samma sak, och en del är arga över det."], ["Sales offered its laptops for checking; others feel pressured.", "Säljarna har erbjudit sina datorer för kontroll; andra känner sig pressade."]),
              io(["The board approves", "Styrelsen gillar det"], ["The board chair praises the open approach as “exactly the culture we want”. It feels like the right call.", "Styrelseordföranden berömmer det öppna greppet som ”precis den kultur vi vill ha”. Det känns som rätt beslut."], ["The board chair praised the open review.", "Styrelseordföranden har berömt den öppna granskningen."]),
              io(["A trade journalist", "En branschjournalist"], ["A trade journalist has heard about the review and asks whether it concerns a leak of customer data.", "En branschjournalist har hört talas om granskningen och frågar om den gäller en läcka av kunddata."], ["A trade journalist asked whether the review concerns a data leak.", "En branschjournalist har frågat om granskningen gäller en dataläcka."], { meters: { media: 1 } })
            ]),
            ir("i7", { chosen: "C" }, ["Sales takes the lead", "Säljarna tar ledningen"], [
              io(["The cost of winning back", "Priset för att vinna tillbaka"], ["This week's retention discounts already cost more than one account team's quarterly target. Finance asks who approved them.", "Veckans rabatter för att behålla kunder kostar redan mer än ett kundteams kvartalsmål. Ekonomi frågar vem som godkände dem."], ["This week's retention discounts exceeded a quarterly sales target.", "Veckans rabatter för att behålla kunder överskred ett kvartalsmål."]),
              io(["Their contract number", "Deras avtalsnummer"], ["A customer forwards the competitor's offer. It quotes the customer's own internal contract number, which only appears in your systems.", "En kund vidarebefordrar konkurrentens erbjudande. Det anger kundens eget interna avtalsnummer, som bara förekommer i era system."], ["A competitor's offer quoted a customer's internal contract number.", "Ett erbjudande från konkurrenten angav en kunds interna avtalsnummer."], { reopen: true }),
              io(["A confident plan", "En självsäker plan"], ["The sales director says the team has a plan to win every approached customer back within a month. The room relaxes a little.", "Försäljningsdirektören säger att teamet har en plan för att vinna tillbaka varje kontaktad kund inom en månad. Rummet slappnar av lite."], ["The sales director promised to win back approached customers within a month.", "Försäljningsdirektören har lovat att vinna tillbaka kontaktade kunder inom en månad."])
            ]),
            ir("i8", { chosen: "C" }, ["Not a security matter", "Inte en säkerhetsfråga"], [
              io(["The CISO's note", "Säkerhetschefens anteckning"], ["{{person.ciso.name}}, asked not to spend time on it, records in writing that nobody has checked who can read the contract database.", "{{person.ciso.name}}, som ombetts att inte lägga tid på saken, noterar skriftligt att ingen har kontrollerat vem som kan läsa avtalsdatabasen."], ["The CISO noted in writing that database access was never checked.", "Säkerhetschefen har skriftligt noterat att åtkomsten till databasen aldrig kontrollerats."]),
              io(["A former colleague", "En tidigare kollega"], ["Sales is sure a salesperson who left last year took the list, and wants a lawyer's letter sent to them today.", "Säljarna är säkra på att en säljare som slutade förra året tog med sig listan, och vill att ett advokatbrev skickas till hen i dag."], ["Sales wants a legal letter sent to a former colleague.", "Säljarna vill att ett advokatbrev skickas till en tidigare kollega."], { reopen: true }),
              io(["The auditor asks", "Revisorn frågar"], ["The external auditor, in for a routine visit, asks why customer complaints about leaked contract terms are logged as sales issues.", "Den externa revisorn, som är på ett rutinbesök, frågar varför kundklagomål om läckta avtalsvillkor registreras som försäljningsärenden."], ["The external auditor asked why the complaints are logged as sales issues.", "Den externa revisorn har frågat varför klagomålen registreras som försäljningsärenden."])
            ])
          ]
        }),
        facilitator: fac(
          ["Insider cases are lost early by talking too widely. Watch who wants to tell everyone.", "Insiderärenden förloras tidigt genom att man pratar för brett. Se vem som vill berätta för alla."],
          ["Need-to-know team, legal and HR from the start, logs before interviews.", "Ett team på behovsbasis, juridik och HR från början, loggar före intervjuer."],
          [["Ask: if the person doing this sat in this room, what would they learn today?", "Fråga: om personen som gör det här satt i det här rummet, vad skulle hen få veta i dag?"]]
        )
      },
      {
        id: "p2",
        mandatory: true,
        clock: 1440,
        title: L(["Every Thursday", "Varje torsdag"]),
        twist: L(["The audit logs show one account: a senior database administrator's own, running small queries on the contract tables every Thursday evening for eight months. {{num.exports}} exports so far.", "Granskningsloggarna visar ett konto: en senior databasadministratörs eget, som kört små frågor mot avtalstabellerna varje torsdagskväll i åtta månader. {{num.exports}} exporter hittills."]),
        twistKind: "cause",
        branches: [
          { when: { decision: "d1", option: "A" }, narrativeAppend: { en: "Because the investigation was kept confidential, two more Thursday exports went out while you prepared.", sv: "Eftersom utredningen hölls konfidentiell gick ytterligare två torsdagsexporter ut medan ni förberedde er." } }
        ],
        assumptionChallenged: L(["A former salesperson took a list.", "En tidigare säljare tog med sig en lista."]),
        reveals: ["hf-exports"],
        narrative: L([
          "{{time.T+1440|weekday|cap}}. {{person.socLead.name}} has spent the night reading database audit logs that nobody had opened in two years. They were switched on for an audit and then forgotten.\n\nThe pattern is patient and very regular. The queries are small enough to look like routine maintenance, and they come from someone who has every right to run them.",
          "{{time.T+1440|weekday|cap}}. {{person.socLead.name}} har ägnat natten åt att läsa databasens granskningsloggar, som ingen hade öppnat på två år. De slogs på inför en revision och glömdes sedan bort.\n\nMönstret är tålmodigt och mycket regelbundet. Frågorna är tillräckligt små för att se ut som rutinunderhåll, och de kommer från någon som har full rätt att köra dem."
        ]),
        injects: [
          inj("i2-1", 1440, "logExcerpt", "person.socLead", "high", "confirmed", [
            "Contract DB audit: account {{asset.adminAccount}}. Thursdays 21:00–21:20. SELECT on customers, contracts, discounts; 200–600 rows each. Output written to D:\\staging\\tmp. {{num.exports}} occurrences since February.",
            "Granskningslogg för avtalsdatabasen: konto {{asset.adminAccount}}. Torsdagar 21.00–21.20. SELECT mot kunder, avtal, rabatter; 200–600 rader per gång. Utdata skrivs till D:\\staging\\tmp. {{num.exports}} tillfällen sedan februari."
          ], { reveals: ["hf-exports"], tests: ["lo1"] }),
          inj("i2-2", 1500, "networkEvidence", "soc", "high", "confirmed", [
            "Proxy: uploads from {{asset.dbServer}} to a personal cloud storage service on Thursday nights, 1–4 MB each. The server has no business reason to reach that service.",
            "Proxy: uppladdningar från {{asset.dbServer}} till en privat molnlagringstjänst på torsdagsnätter, 1–4 MB per gång. Servern har inget verksamhetsskäl att nå den tjänsten."
          ], { tests: ["lo1"] })
        ],
        charts: [{
          id: "c2-rows", type: "line",
          title: L(["Rows exported per week", "Exporterade rader per vecka"]), unit: L(["rows", "rader"]),
          caption: L(["Weeks before the first complaint.", "Veckor före det första klagomålet."]),
          data: line(["Rows", "Rader"], -36, 0, 2, (x, ctx) => (x < -34 ? 0 : Math.round(ctx.vars.rows / 18) + ((x * 37) % 120)), "weeks")
        }],
        questions: {
          technical: [
            q("How do you preserve the logs so they stand up later, without the administrator seeing?", "Hur säkrar ni loggarna så att de håller senare, utan att administratören ser det?", ["socLead", "itOps"]),
            q("What else could this account reach, and what might it have changed?", "Vad mer kunde det här kontot nå, och vad kan det ha ändrat?", ["ciso", "itOps"]),
            q("Was keeping the circle small the right call, given who it turned out to be?", "Var det rätt att hålla kretsen liten, med tanke på vem det visade sig vara?", ["incidentCommander"], "d1")
          ],
          executive: [
            q("Do you confront them now, or watch?", "Konfronterar ni hen nu, eller bevakar ni?", ["hr", "legal"]),
            q("Is this a personal data breach, and when did the clock start?", "Är det här en personuppgiftsincident, och när började klockan gå?", ["dpo", "legal"]),
            q("If you had announced a review yesterday, what would have happened to these logs?", "Om ni hade tillkännagett en granskning i går, vad hade hänt med de här loggarna?", ["ciso"], "d1")
          ]
        },
        challenges: [ch("The administrator is on call tonight and has full access to the logging system.", "Administratören har beredskap i natt och full åtkomst till loggsystemet.")],
        decision: dec("d2", "legal", ["What do you do with what you know?", "Vad gör ni med det ni vet?"], [
          ["Preserve evidence first, involve the police, then remove access in one coordinated step.", "Säkra bevisen först, ta in polisen, och ta sedan bort åtkomsten i ett samordnat steg."],
          ["Confront the administrator today and ask for an explanation.", "Konfrontera administratören i dag och be om en förklaring."],
          ["Keep watching for a few weeks to see who receives the data.", "Fortsätt bevaka i några veckor för att se vem som tar emot datan."]
        ], {
          knowns: [["One administrator has exported contract data weekly for months.", "En administratör har exporterat avtalsdata varje vecka i månader."]],
          uncertainties: [["Who receives it, and what else they took.", "Vem som tar emot den, och vad mer hen har tagit."]],
          tradeoffs: {
            operational: ["The administrator runs systems you depend on tonight.", "Administratören driver system ni är beroende av i natt."],
            security: ["Watching longer means more data leaves.", "Att bevaka längre innebär att mer data försvinner."],
            legal: ["Evidence gathered carelessly may be unusable.", "Bevis som samlats in slarvigt kan bli oanvändbara."],
            reputational: ["Every week of watching is another week of customers approached.", "Varje vecka av bevakning är ytterligare en vecka då kunder kontaktas."]
          },
          evaluation: [["Secures evidence and plans the access removal before anyone is confronted", "Säkrar bevisen och planerar borttagandet av åtkomst innan någon konfronteras"]],
          pushback: {
            A: [
              pb(["Another Thursday", "Ännu en torsdag"], ["Preserving the evidence properly and getting the police involved will take days. The next Thursday export is due before you are ready. Do you let one more export leave to protect the case, or act early and risk it?", "Att säkra bevisen ordentligt och få in polisen tar flera dagar. Nästa torsdagsexport kommer innan ni är klara. Låter ni ytterligare en export gå ut för att skydda ärendet, eller agerar ni tidigare och riskerar det?"]),
              pb(["On call tonight", "Beredskap i natt"], ["The administrator is on call tonight with full access to the logging system you are trying to preserve. Changing the rota at short notice could tip them off. Do you let them work the shift, or pull them and explain why?", "Administratören har beredskap i natt med full åtkomst till loggsystemet som ni försöker säkra. Att ändra schemat med kort varsel kan varna hen. Låter ni hen ta passet, eller tar ni bort hen och förklarar varför?"]),
              pb(["The police set the pace", "Polisen styr tempot"], ["The police take the report but say it will be assigned to an investigator “within the coming weeks”. Your plan puts removing access after their involvement. Who decides when access goes: you, or a queue at the police?", "Polisen tar emot anmälan men säger att den kommer att tilldelas en utredare ”inom de närmaste veckorna”. Er plan lägger borttagandet av åtkomst efter polisens inblandning. Vem bestämmer när åtkomsten tas bort: ni, eller en kö hos polisen?"])
            ],
            B: [
              pb(["The hour after", "Timmen efter"], ["The meeting ends and the administrator walks back to their desk with every right they had this morning. You have told them what you know, and nothing has been locked down. What can they do in the next hour, and who is watching?", "Mötet tar slut och administratören går tillbaka till sin plats med alla rättigheter hen hade i morse. Ni har berättat vad ni vet, och inget har låsts. Vad kan hen göra under den närmaste timmen, och vem bevakar?"]),
              pb(["“Routine maintenance”", "”Rutinunderhåll”"], ["{{person.hr.name}} warns that the administrator can bring a union representative and simply say the queries were routine maintenance. Without preserved evidence, that is hard to contradict. What do you do if that is the whole explanation?", "{{person.hr.name}} varnar för att administratören kan ta med ett fackligt ombud och helt enkelt säga att frågorna var rutinunderhåll. Utan säkrade bevis är det svårt att motbevisa. Vad gör ni om det är hela förklaringen?"]),
              pb(["The logs are still live", "Loggarna är fortfarande levande"], ["{{person.socLead.name}} has read the audit logs but not yet made a preserved copy. Confronting the administrator today tells them exactly which records matter. Do you still hold the meeting today, or delay it until the copy exists?", "{{person.socLead.name}} har läst granskningsloggarna men ännu inte gjort en säkrad kopia. Att konfrontera administratören i dag talar om för hen exakt vilka poster som spelar roll. Håller ni ändå mötet i dag, eller skjuter ni upp det tills kopian finns?"])
            ],
            C: [
              pb(["How many customers?", "Hur många kunder?"], ["Another customer was approached this week. {{person.serviceOwner.name}} asks how many more you are willing to lose to see who receives the data. Can you give that a number?", "Ännu en kund har kontaktats den här veckan. {{person.serviceOwner.name}} frågar hur många fler ni är beredda att förlora för att se vem som tar emot datan. Kan ni sätta en siffra på det?"]),
              pb(["Proportionate watching", "Proportionerlig bevakning"], ["{{person.legal.name}} warns that weeks of monitoring a named employee needs a documented, proportionate basis, and nobody has written one. Evidence gathered without it may be unusable. Who signs off on the watching, and on what grounds?", "{{person.legal.name}} varnar för att flera veckors övervakning av en namngiven anställd kräver en dokumenterad och proportionerlig grund, och ingen har skrivit någon. Bevis som samlas in utan den kan bli oanvändbara. Vem godkänner bevakningen, och på vilka grunder?"]),
              pb(["Knowingly letting it go", "Att medvetet släppa iväg det"], ["{{person.dpo.name}} points out that every export you watch is personal data you knowingly allowed to leave. The regulator will ask why you did not stop it once you knew. How will you answer?", "{{person.dpo.name}} påpekar att varje export ni bevakar är personuppgifter som ni medvetet lät lämna företaget. Tillsynsmyndigheten kommer att fråga varför ni inte stoppade det när ni visste. Hur svarar ni?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "B" }, ["The confrontation", "Konfrontationen"], [
              io(["“Routine maintenance”", "”Rutinunderhåll”"], ["With a union representative beside them, the administrator calmly says the queries were routine maintenance and offers to walk you through them. Nobody in the room can contradict it on the spot.", "Med ett fackligt ombud bredvid sig säger administratören lugnt att frågorna var rutinunderhåll och erbjuder sig att gå igenom dem. Ingen i rummet kan motsäga det på stående fot."], ["The administrator explained the queries as routine maintenance.", "Administratören har förklarat frågorna som rutinunderhåll."]),
              io(["Back at the desk", "Tillbaka vid skrivbordet"], ["The administrator returns to their desk with every right they had this morning. Within the hour, they sign in to the logging system. Nobody can yet say what they looked at.", "Administratören går tillbaka till sin plats med alla rättigheter hen hade i morse. Inom en timme loggar hen in i loggsystemet. Ingen kan ännu säga vad hen tittade på."], ["The administrator signed in to the logging system after the meeting.", "Administratören loggade in i loggsystemet efter mötet."], { reopen: true }),
              io(["A day to think", "Ett dygn att tänka"], ["The administrator says almost nothing and asks for a day to consult the union before answering any questions.", "Administratören säger nästan ingenting och ber om ett dygn för att rådgöra med facket innan hen svarar på några frågor."], ["The administrator asked for a day before answering.", "Administratören bad om ett dygn innan hen svarar."])
            ]),
            ir("i2", { notChosen: "B" }, ["They do not know yet", "Hen vet inget än"], [
              io(["Another Thursday", "Ännu en torsdag"], ["Thursday evening comes while you prepare. The same small query runs at the usual time, and another upload leaves for the cloud service.", "Torsdagskvällen kommer medan ni förbereder er. Samma lilla fråga körs vid den vanliga tiden, och ännu en uppladdning går iväg till molntjänsten."], ["One more Thursday export left while you prepared.", "Ytterligare en torsdagsexport gick ut medan ni förberedde er."], { meters: { trust: -1 } }),
              io(["A careful question", "En försiktig fråga"], ["The administrator asks a colleague, casually, whether something is going on with the contract database. The colleague did not know what to say.", "Administratören frågar en kollega, i förbifarten, om något är på gång med avtalsdatabasen. Kollegan visste inte vad hen skulle svara."], ["The administrator asked a colleague whether something was going on.", "Administratören har frågat en kollega om något är på gång."], { reopen: true }),
              io(["A clean copy", "En ren kopia"], ["{{person.socLead.name}} finishes a hashed copy of the audit logs, stored away from the database server and outside any administrator's reach. It feels like the case is safe.", "{{person.socLead.name}} gör klart en hashad kopia av granskningsloggarna, lagrad skild från databasservern och utom räckhåll för alla administratörer. Det känns som att ärendet är säkrat."], ["A preserved, hashed copy of the audit logs is stored off the server.", "En säkrad, hashad kopia av granskningsloggarna ligger utanför servern."])
            ]),
            ir("i3", { chosen: "A" }, ["Calling the police", "Polisen kopplas in"], [
              io(["A keen investigator", "En engagerad utredare"], ["The police cyber unit takes the report seriously and asks for the logs in a specific format, with a record of who handled them.", "Polisens it-brottsenhet tar anmälan på allvar och begär loggarna i ett visst format, med en förteckning över vem som hanterat dem."], ["The police asked for the logs in a specific format with handling records.", "Polisen har begärt loggarna i ett visst format med uppgift om hantering."]),
              io(["Is it a crime?", "Är det ett brott?"], ["The officer taking the report asks whether copying data the person was allowed to read is a crime at all, and suggests it may be a civil matter.", "Polisen som tar emot anmälan frågar om det alls är ett brott att kopiera data som personen hade rätt att läsa, och antyder att det kan vara en civilrättslig fråga."], ["The first police contact doubted that it was a crime.", "Den första kontakten hos polisen tvivlade på att det var ett brott."], { reopen: true }),
              io(["Change nothing", "Ändra ingenting"], ["The police ask you to leave everything as it is for now, so they can follow where the data goes. Your own plan was to remove access soon.", "Polisen ber er att låta allt vara som det är tills vidare, så att de kan följa vart datan tar vägen. Er egen plan var att ta bort åtkomsten snart."], ["The police asked you not to change anything for now.", "Polisen har bett er att inte ändra något tills vidare."])
            ]),
            ir("i4", { chosen: "A" }, ["Preserving the evidence", "Bevisen säkras"], [
              io(["Two witnesses", "Två vittnen"], ["{{person.legal.name}} wants two people present for every copy made, with signatures. It makes the evidence stronger and doubles the time it takes.", "{{person.legal.name}} vill att två personer är närvarande vid varje kopia, med underskrifter. Det gör bevisningen starkare och fördubblar tiden det tar."], ["Every evidence copy now needs two witnesses.", "Varje kopia av bevis kräver nu två vittnen."]),
              io(["Still in staging", "Kvar i mellanlagringen"], ["The SOC finds the staging folder still holds the last export file. Copying it the wrong way could change its timestamps.", "SOC upptäcker att mellanlagringsmappen fortfarande innehåller den senaste exportfilen. Att kopiera den på fel sätt kan ändra dess tidsstämplar."], ["A recent export file still sits in the staging folder.", "En nyligen gjord exportfil ligger kvar i mellanlagringsmappen."]),
              io(["A careless calendar", "En slarvig kalender"], ["A meeting called “evidence and police” was booked in a shared calendar the administrator can see. It has been renamed, but nobody knows if they saw it.", "Ett möte med rubriken ”bevis och polis” bokades i en delad kalender som administratören kan se. Det har döpts om, men ingen vet om hen såg det."], ["A revealing meeting title was briefly visible to the administrator.", "En avslöjande mötesrubrik var en stund synlig för administratören."], { reopen: true })
            ]),
            ir("i5", { chosen: "B" }, ["Before the meeting", "Före mötet"], [
              io(["An invitation", "En kallelse"], ["HR says the administrator may bring a union representative, so the earliest time is late afternoon. The administrator now has a meeting invitation with no subject.", "HR säger att administratören får ta med ett fackligt ombud, så den tidigaste tiden är sen eftermiddag. Administratören har nu en mötesinbjudan utan ämne."], ["The administrator received a meeting invitation with no subject.", "Administratören har fått en mötesinbjudan utan ämne."]),
              io(["The CEO sits in", "Vd är med"], ["The CEO insists on attending. {{person.legal.name}} warns that the CEO's presence turns a conversation into something the union will call a disciplinary hearing.", "Vd insisterar på att vara med. {{person.legal.name}} varnar för att vd:s närvaro gör ett samtal till något som facket kommer att kalla ett disciplinärt förhör."], ["The CEO insisted on attending the confrontation.", "Vd har insisterat på att vara med vid konfrontationen."]),
              io(["Off sick", "Sjukanmäld"], ["The administrator calls in sick on the morning of the meeting. Their account is still active, and they can still connect from home.", "Administratören sjukanmäler sig på morgonen samma dag som mötet. Kontot är fortfarande aktivt, och hen kan fortfarande ansluta hemifrån."], ["The administrator called in sick on the day of the meeting.", "Administratören sjukanmälde sig samma dag som mötet."], { reopen: true })
            ]),
            ir("i6", { chosen: "B" }, ["What they said", "Vad hen sa"], [
              io(["A partial admission", "Ett delvis erkännande"], ["The administrator admits to “a few exports to analyse at home” and calls it poor judgement. They say nothing about uploads to cloud storage.", "Administratören medger ”några exporter för att analysera hemma” och kallar det dåligt omdöme. Hen säger ingenting om uppladdningar till molnlagring."], ["The administrator admitted taking some exports home for analysis.", "Administratören har medgett att hen tog hem några exporter för analys."]),
              io(["“Is this retaliation?”", "”Är det här en repressalie?”"], ["The administrator says they have complained about sloppy access practices for years, and asks whether this meeting is payback.", "Administratören säger att hen i åratal har klagat på slarviga behörighetsrutiner, och frågar om det här mötet är en hämnd."], ["The administrator called the meeting retaliation for past complaints.", "Administratören har kallat mötet en repressalie för tidigare klagomål."], { reopen: true }),
              io(["Eager to help", "Ivrig att hjälpa"], ["The administrator seems relaxed and offers to help find “whoever did this”. Some in the room wonder if they have the wrong person.", "Administratören verkar avslappnad och erbjuder sig att hjälpa till att hitta ”den som gjort det här”. Några i rummet undrar om de har fel person."], ["The administrator offered to help with the investigation.", "Administratören har erbjudit sig att hjälpa till med utredningen."])
            ]),
            ir("i7", { chosen: "C" }, ["Watching the uploads", "Uppladdningarna bevakas"], [
              io(["A locked door", "En låst dörr"], ["The uploads go to a personal storage account. The provider says it will only name the owner, or anyone the files are shared with, under a court order.", "Uppladdningarna går till ett privat lagringskonto. Leverantören säger att den bara uppger ägaren, eller vem filerna delas med, efter ett domstolsbeslut."], ["The cloud provider will identify the account owner only on court order.", "Molnleverantören uppger kontots ägare endast efter domstolsbeslut."]),
              io(["The pattern shifts", "Mönstret ändras"], ["This week the query runs an hour later than usual and is twice the size. Nobody can say why.", "Den här veckan körs frågan en timme senare än vanligt och är dubbelt så stor. Ingen kan säga varför."], ["The latest export was larger and later than usual.", "Den senaste exporten var större och senare än vanligt."], { reopen: true }),
              io(["In control", "Under kontroll"], ["The next upload goes exactly as predicted, and the team watches it happen in real time. It feels like you are a step ahead.", "Nästa uppladdning sker precis som väntat, och teamet ser den hända i realtid. Det känns som att ni ligger ett steg före."], ["The team is tracking each upload as it happens.", "Teamet följer varje uppladdning medan den sker."])
            ]),
            ir("i8", { chosen: "C" }, ["The cost of watching", "Priset för att bevaka"], [
              io(["A time limit", "En tidsgräns"], ["{{person.legal.name}}'s written assessment allows watching for a short, fixed period only. After that, you must act or stop.", "{{person.legal.name}}s skriftliga bedömning tillåter bevakning bara under en kort, fast period. Därefter måste ni agera eller sluta."], ["Legal approved watching for a limited period only.", "Juristen har godkänt bevakning bara under en begränsad period."]),
              io(["A customer leaves", "En kund lämnar"], ["A large customer signs with the competitor, approached with its exact renewal date. The room knew why, and was watching.", "En stor kund skriver avtal med konkurrenten, efter att ha kontaktats med sitt exakta förnyelsedatum. Rummet visste varför, och bevakade."], ["A large customer moved to the competitor while you watched.", "En stor kund gick över till konkurrenten medan ni bevakade."], { meters: { trust: -1 } }),
              io(["Worth the wait", "Värt att vänta"], ["An investigator {{person.legal.name}} knows says, informally, that a few weeks of lawful watching is often what reveals the buyer. The room feels its patience is justified.", "En utredare som {{person.legal.name}} känner säger informellt att några veckors laglig bevakning ofta är det som avslöjar köparen. Rummet känner att tålamodet är befogat."], ["An investigator said informally that watching could reveal the recipient.", "En utredare har informellt sagt att bevakning kan avslöja mottagaren."])
            ])
          ]
        }),
        facilitator: fac(
          ["The trusted insider is the twist. Evidence and timing matter more than speed now.", "Den betrodda insidern är vändningen. Bevis och tajming betyder nu mer än fart."],
          ["Preserve, involve police, plan a single coordinated removal of access.", "Säkra, ta in polisen, planera ett enda samordnat borttagande av åtkomsten."],
          [["Ask: what can this person do in the ten minutes after they learn you know?", "Fråga: vad kan den här personen göra under tio minuter efter att hen fått veta att ni vet?"]]
        )
      },
      {
        id: "p3",
        clock: 2880,
        priority: 1,
        title: L(["The keys they hold", "Nycklarna hen har"]),
        twist: L(["Removing the administrator's access is not one switch: they hold the break-glass account, the backup encryption keys and the only working copy of the database runbooks.", "Att ta bort administratörens åtkomst är inte en enda knapp: hen har nödkontot, krypteringsnycklarna till säkerhetskopiorna och den enda fungerande kopian av databasens driftrutiner."]),
        twistKind: "impact",
        reconsider: { decision: "d1", pressure: { en: "The leak runs every Thursday from a senior administrator's own account. If you announced a review, they knew to stop. If you investigated quietly, colleagues will ask why they were not told.", sv: "Läckan sker varje torsdag från en senior administratörs eget konto. Om ni tillkännagav en granskning visste hen att sluta. Om ni utredde i tysthet kommer kollegorna att fråga varför de inte fick veta." } },
        assumptionChallenged: L(["We can just disable their account.", "Vi kan bara stänga av hens konto."]),
        narrative: L([
          "{{time.T+2880|weekday|cap}}. {{person.itOps.name}} has been asked, without being told why, to list everything that would stop working if one particular administrator disappeared tomorrow.\n\nThe list takes all afternoon. It covers far more than a single user account, and several items have only ever been known to that one person.",
          "{{time.T+2880|weekday|cap}}. {{person.itOps.name}} har ombetts, utan att få veta varför, att lista allt som skulle sluta fungera om en viss administratör försvann i morgon.\n\nListan tar hela eftermiddagen. Den omfattar betydligt mer än ett enskilt användarkonto, och flera punkter har bara någonsin varit kända av just den personen."
        ]),
        injects: [
          inj("i3-1", 2880, "impactReport", "person.itOps", "high", "confirmed", [
            "Held only by this administrator: break-glass database account, backup encryption key passphrase, replication credentials, and the up-to-date failover runbook (on a personal drive).",
            "Bara den här administratören har: nödkontot till databasen, lösenfrasen till säkerhetskopiornas krypteringsnyckel, replikeringsinloggningen och den aktuella rutinen för reservdrift (på en personlig enhet)."
          ], { tests: ["lo3"] })
        ],
        questions: {
          technical: [
            q("In what order do you rotate keys so nothing breaks and nothing is left open?", "I vilken ordning byter ni nycklar så att inget går sönder och inget lämnas öppet?", ["itOps", "ciso"]),
            q("Can you recover the backup key without the administrator?", "Kan ni återskapa säkerhetskopieringsnyckeln utan administratören?", ["itOps"]),
            q("Does the plan to preserve evidence first still hold with these dependencies?", "Håller planen att säkra bevisen först fortfarande med de här beroendena?", ["ciso"], "d2")
          ],
          executive: [
            q("What is the risk if they sabotage on the way out?", "Vad är risken om hen saboterar på vägen ut?", ["ceo", "ciso"]),
            q("Who does the removal, and who is in the room when it happens?", "Vem gör borttagandet, och vem är i rummet när det sker?", ["hr", "securityOfficer"]),
            q("Did involving the police change your timing?", "Ändrade det tidpunkten att ni tog in polisen?", ["legal"], "d2")
          ]
        },
        challenges: [ch("The administrator has booked a week of leave starting Monday.", "Administratören har bokat en veckas semester från och med måndag.")],
        decision: dec("d3", "ciso", ["How do you remove access?", "Hur tar ni bort åtkomsten?"], [
          ["Prepare every key change in advance, then remove all access in one window while HR holds the meeting.", "Förbered varje nyckelbyte i förväg och ta sedan bort all åtkomst i ett enda fönster medan HR håller mötet."],
          ["Disable the user account now and deal with the keys afterwards.", "Stäng av användarkontot nu och ta hand om nycklarna efteråt."],
          ["Wait until the leave starts and do it while they are away.", "Vänta tills semestern börjar och gör det medan hen är borta."]
        ], {
          knowns: [["The administrator alone holds several critical secrets.", "Administratören ensam har flera kritiska hemligheter."]],
          uncertainties: [["Whether they have planted anything to protect themselves.", "Om hen har placerat ut något för att skydda sig själv."]],
          tradeoffs: {
            operational: ["Rotating backup keys can break restores if done wrong.", "Att byta säkerhetskopieringsnycklar kan förstöra återställningar om det görs fel."],
            security: ["A half removal leaves exactly the access an angry insider would use.", "Ett halvt borttagande lämnar just den åtkomst en arg insider skulle använda."],
            legal: ["The meeting must follow employment law and the union agreement.", "Mötet måste följa arbetsrätten och kollektivavtalet."],
            reputational: ["A botched removal becomes a second incident.", "Ett misslyckat borttagande blir en andra incident."]
          },
          evaluation: [["Removes every kind of access at once, prepared in advance", "Tar bort alla slags åtkomst på en gång, förberett i förväg"]],
          pushback: {
            A: [
              pb(["Every helper is a risk", "Varje medhjälpare är en risk"], ["Preparing new break-glass, backup and replication credentials needs several engineers, and each will wonder why. One of them sits next to the administrator. How many people do you tell, and what?", "För att förbereda nya inloggningar för nödkontot, säkerhetskopiorna och replikeringen behövs flera tekniker, och var och en kommer att undra varför. En av dem sitter bredvid administratören. Hur många berättar ni för, och vad?"]),
              pb(["Untested restores", "Otestade återställningar"], ["{{person.itOps.name}} warns that the backup key cannot be rotated and tested without the passphrase holder noticing. If the window goes wrong, you may lose the ability to restore older backups. Do you accept that risk to keep the operation secret?", "{{person.itOps.name}} varnar för att säkerhetskopieringsnyckeln inte kan bytas och testas utan att den som har lösenfrasen märker det. Om fönstret går fel kan ni förlora möjligheten att återställa äldre säkerhetskopior. Accepterar ni den risken för att hålla operationen hemlig?"]),
              pb(["Before Monday", "Före måndag"], ["The leave starts Monday. {{person.hr.name}} says a proper meeting needs notice to the union, so the earliest window is the last working day. Do you rush the preparation to fit, or let the leave start with nothing done?", "Semestern börjar på måndag. {{person.hr.name}} säger att ett korrekt möte kräver att facket underrättas i förväg, så det tidigaste fönstret är sista arbetsdagen. Forcerar ni förberedelserna för att hinna, eller låter ni semestern börja utan att något är gjort?"])
            ],
            B: [
              pb(["The phone call", "Telefonsamtalet"], ["Minutes after the account is disabled, the administrator calls the service desk asking why they cannot log in. They still know the break-glass and replication credentials. What does the service desk say, and what do you do in the next ten minutes?", "Några minuter efter att kontot stängts av ringer administratören servicedesken och frågar varför hen inte kan logga in. Hen kan fortfarande inloggningarna till nödkontot och replikeringen. Vad säger servicedesken, och vad gör ni under de närmaste tio minuterna?"]),
              pb(["No runbook tonight", "Ingen driftrutin i natt"], ["The only current failover runbook is on the administrator's personal drive, and they were your on-call cover tonight. If the database fails, nobody has the procedure. Who covers the night, and with what?", "Den enda aktuella rutinen för reservdrift ligger på administratörens personliga enhet, och hen hade beredskap i natt. Om databasen fallerar har ingen rutinen. Vem tar natten, och med vad?"]),
              pb(["A suspension without a meeting", "En avstängning utan möte"], ["{{person.hr.name}} says disabling someone's access without a meeting is a suspension in practice, and the union will ask on what grounds. You cannot mention the police without risking the case. What do you tell them?", "{{person.hr.name}} säger att stänga av någons åtkomst utan ett möte i praktiken är en avstängning, och facket kommer att fråga på vilka grunder. Ni kan inte nämna polisen utan att riskera ärendet. Vad säger ni till dem?"])
            ],
            C: [
              pb(["One more Thursday", "En torsdag till"], ["There is a Thursday before the leave starts. Waiting means accepting at least one more export of contract data, knowingly. Is the cleaner timing worth that, and how do you explain it to the regulator later?", "Det hinner bli en torsdag innan semestern börjar. Att vänta innebär att medvetet acceptera minst en export till av avtalsdata. Är den smidigare tidpunkten värd det, och hur förklarar ni det för tillsynsmyndigheten senare?"]),
              pb(["Paged on holiday", "Uppringd på semestern"], ["Administrators on leave still get called when something breaks, and this one is the only person who knows several systems. The first time operations calls, they will notice access is gone. What is your plan when that call happens?", "Administratörer på semester blir ändå uppringda när något går sönder, och den här är den enda som kan flera av systemen. Första gången driften ringer kommer hen att märka att åtkomsten är borta. Vad är er plan när det samtalet kommer?"]),
              pb(["Not told, not heard", "Inte informerad, inte hörd"], ["{{person.legal.name}} warns that removing access while the employee is away and cannot respond may breach the union agreement's procedure. Do you inform them by phone during their leave, or risk the removal being challenged?", "{{person.legal.name}} varnar för att ta bort åtkomst medan den anställde är borta och inte kan svara kan bryta mot kollektivavtalets ordning. Informerar ni hen per telefon under semestern, eller riskerar ni att borttagandet ifrågasätts?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "B" }, ["Account disabled", "Kontot avstängt"], [
              io(["The service desk call", "Samtalet till servicedesken"], ["Minutes later the administrator calls the service desk to ask why they cannot sign in. The desk says it is a technical fault, and the administrator goes quiet.", "Några minuter senare ringer administratören servicedesken och frågar varför hen inte kan logga in. Servicedesken säger att det är ett tekniskt fel, och administratören blir tyst."], ["The administrator knows their user account was disabled.", "Administratören vet att hens användarkonto har stängts av."]),
              io(["A quiet night", "En lugn natt"], ["Overnight, nothing happens on the disabled account: no sign-in attempts, no calls. Some in the room feel the hard part is done.", "Under natten händer ingenting på det avstängda kontot: inga inloggningsförsök, inga samtal. Några i rummet känner att det svåra är gjort."], ["No sign-in attempts on the disabled account the first night.", "Inga inloggningsförsök på det avstängda kontot den första natten."]),
              io(["The union objects", "Facket invänder"], ["{{person.hr.name}} reports that the union calls this a suspension without a meeting and demands the grounds in writing today.", "{{person.hr.name}} rapporterar att facket kallar det här en avstängning utan möte och kräver skälen skriftligt i dag."], ["The union has demanded the grounds for the access removal.", "Facket har krävt skälen för att åtkomsten togs bort."], { reopen: true })
            ]),
            ir("i2", { notChosen: "B" }, ["Access still open", "Åtkomsten är kvar"], [
              io(["A normal shift", "Ett vanligt pass"], ["The administrator works the on-call shift and fixes a replication fault at midnight, quickly and well. Nothing in their behaviour looks unusual.", "Administratören tar beredskapspasset och åtgärdar ett replikeringsfel vid midnatt, snabbt och bra. Inget i hens beteende ser ovanligt ut."], ["The administrator handled an overnight incident as usual.", "Administratören hanterade en incident under natten som vanligt."]),
              io(["An engineer asks", "En tekniker frågar"], ["An engineer helping to prepare new credentials asks in the team chat why the break-glass account is being changed. The administrator is in that chat.", "En tekniker som hjälper till att förbereda nya inloggningar frågar i teamets chatt varför nödkontot ska bytas. Administratören är med i den chatten."], ["An engineer asked in team chat why credentials are being changed.", "En tekniker har frågat i teamets chatt varför inloggningar byts."], { reopen: true }),
              io(["An old runbook", "En gammal driftrutin"], ["{{person.itOps.name}} finds an older failover runbook in a shared folder. It is out of date, but it is a start, and the team begins updating it.", "{{person.itOps.name}} hittar en äldre rutin för reservdrift i en delad mapp. Den är inaktuell, men det är en början, och teamet börjar uppdatera den."], ["An older failover runbook was found and is being updated.", "En äldre rutin för reservdrift har hittats och uppdateras."])
            ]),
            ir("i3", { chosen: "A" }, ["Preparing the window", "Fönstret förbereds"], [
              io(["A test restore works", "En teståterställning fungerar"], ["A test restore with a new backup key works on a small backup. It feels like the hardest part is solved.", "En teståterställning med en ny säkerhetskopieringsnyckel fungerar på en liten säkerhetskopia. Det känns som att det svåraste är löst."], ["A test restore with a new backup key worked on a small backup.", "En teståterställning med en ny nyckel fungerade på en liten säkerhetskopia."]),
              io(["One more secret", "Ännu en hemlighet"], ["{{person.itOps.name}} finds a credential nobody listed: a service account for the reporting server whose password only the administrator knows.", "{{person.itOps.name}} hittar en inloggning som ingen listat: ett tjänstekonto för rapportservern vars lösenord bara administratören känner till."], ["An unlisted service credential known only to the administrator was found.", "En olistad tjänsteinloggning som bara administratören känner till har hittats."], { reopen: true }),
              io(["Meeting accepted", "Mötet accepterat"], ["HR books the meeting for the last working day before the leave, with a routine-sounding subject. The administrator accepts within a minute.", "HR bokar mötet till sista arbetsdagen före semestern, med ett rutinmässigt ämne. Administratören accepterar inom en minut."], ["The administrator accepted a meeting on the last working day.", "Administratören har accepterat ett möte sista arbetsdagen."])
            ]),
            ir("i4", { chosen: "A" }, ["Timing the window", "Att tajma fönstret"], [
              io(["A change freeze", "Ett ändringsstopp"], ["A change freeze agreed with a major customer covers the planned window. Changing keys then needs that customer's approval, and a reason.", "Ett ändringsstopp som avtalats med en stor kund täcker det planerade fönstret. Att byta nycklar då kräver kundens godkännande, och ett skäl."], ["A customer change freeze covers the planned window.", "Ett ändringsstopp hos en kund täcker det planerade fönstret."], { reopen: true }),
              io(["Watching live", "Bevakning i realtid"], ["The SOC sets up live watching on the administrator's user and remote-access accounts until the window. If they move, the SOC will see it.", "SOC sätter upp bevakning i realtid av administratörens användar- och fjärråtkomstkonton fram till fönstret. Om hen gör något kommer SOC att se det."], ["The SOC is watching the administrator's user and remote-access accounts.", "SOC bevakar administratörens användar- och fjärråtkomstkonton."]),
              io(["The rehearsal", "Generalrepetitionen"], ["A dry run of the removal takes three hours, not one. HR's meeting was planned to last thirty minutes.", "En provkörning av borttagandet tar tre timmar, inte en. HR:s möte var planerat att ta trettio minuter."], ["The rehearsed access removal takes three hours.", "Det repeterade borttagandet av åtkomst tar tre timmar."])
            ]),
            ir("i5", { chosen: "B" }, ["The other keys", "De andra nycklarna"], [
              io(["Replication stops", "Replikeringen stannar"], ["Disabling the account breaks a replication job that ran under it. The reporting database stops updating, and nobody else knows how the job was set up.", "När kontot stängs av går ett replikeringsjobb som körde under det sönder. Rapportdatabasen slutar uppdateras, och ingen annan vet hur jobbet var uppsatt."], ["Disabling the account stopped a replication job.", "Avstängningen av kontot stoppade ett replikeringsjobb."]),
              io(["Backups on hold", "Säkerhetskopior pausade"], ["{{person.itOps.name}} starts changing the backup key at once and asks whether tonight's backup should be paused until it is done.", "{{person.itOps.name}} börjar byta säkerhetskopieringsnyckeln direkt och frågar om nattens säkerhetskopiering ska pausas tills det är klart."], ["Tonight's backup is paused while the backup key is changed.", "Nattens säkerhetskopiering är pausad medan nyckeln byts."]),
              io(["A helpful colleague", "En hjälpsam kollega"], ["Fixing a fault late in the evening, a colleague sees the disabled account, assumes it was a mistake and re-enables it for an hour.", "En kollega som åtgärdar ett fel sent på kvällen ser det avstängda kontot, antar att det är ett misstag och aktiverar det igen under en timme."], ["A colleague briefly re-enabled the account, believing it a mistake.", "En kollega aktiverade kontot en stund igen i tron att det var ett misstag."], { reopen: true })
            ]),
            ir("i6", { chosen: "B" }, ["Explaining the lockout", "Att förklara avstängningen"], [
              io(["“Has someone been fired?”", "”Har någon fått sparken?”"], ["The database team concludes the administrator has been dismissed and asks their manager whether their own jobs are safe.", "Databasteamet drar slutsatsen att administratören har fått sparken och frågar sin chef om deras egna jobb är säkra."], ["The database team believes the administrator was dismissed.", "Databasteamet tror att administratören har blivit uppsagd."]),
              io(["Nothing written down", "Inget nedskrivet"], ["{{person.legal.name}} asks for a written record of who decided to disable the account, and why, for any later employment case. Nobody wrote anything down.", "{{person.legal.name}} ber om en skriftlig redogörelse för vem som beslutade att stänga av kontot, och varför, inför ett eventuellt arbetsrättsligt ärende. Ingen skrev ner något."], ["The decision to disable the account was not documented at the time.", "Beslutet att stänga av kontot dokumenterades inte när det fattades."]),
              io(["The manager escalates", "Chefen eskalerar"], ["The administrator's manager, never told in advance, demands to know who disabled their most senior engineer and takes it to the CEO.", "Administratörens chef, som aldrig informerades i förväg, kräver att få veta vem som stängt av hens mest seniora tekniker och tar det till vd."], ["The administrator's manager was not told and has escalated.", "Administratörens chef informerades inte och har eskalerat."], { reopen: true })
            ]),
            ir("i7", { chosen: "C" }, ["Until the leave", "Fram till semestern"], [
              io(["Leave postponed?", "Semestern skjuts upp?"], ["The administrator mentions in a team meeting that they may postpone the leave because of a project deadline.", "Administratören nämner på ett teammöte att hen kanske skjuter upp semestern på grund av en projektdeadline."], ["The administrator mentioned possibly postponing the leave.", "Administratören har nämnt att semestern kanske skjuts upp."], { reopen: true }),
              io(["A generous handover", "En generös överlämning"], ["Before the leave, the administrator sends the team a detailed handover note. It is helpful, thorough and friendly.", "Före semestern skickar administratören en detaljerad överlämning till teamet. Den är hjälpsam, grundlig och vänlig."], ["The administrator sent a detailed handover note for the leave.", "Administratören har skickat en detaljerad överlämning inför semestern."]),
              io(["Time to prepare", "Tid att förbereda"], ["With days to spare, new credentials are prepared and tested, ready to switch the moment the leave starts. It feels well in hand.", "Med några dagars marginal förbereds och testas nya inloggningar, redo att bytas så fort semestern börjar. Det känns väl under kontroll."], ["New credentials are prepared and waiting for the leave to start.", "Nya inloggningar är förberedda och väntar på att semestern ska börja."])
            ]),
            ir("i8", { chosen: "C" }, ["Holiday plans", "Semesterplaner"], [
              io(["Remote access on leave", "Fjärråtkomst på semestern"], ["The administrator asks IT to make sure remote access works from their holiday home, “in case something breaks”.", "Administratören ber IT se till att fjärråtkomsten fungerar från semesterbostaden, ”ifall något går sönder”."], ["The administrator asked for remote access to work during the leave.", "Administratören har bett om fungerande fjärråtkomst under semestern."]),
              io(["Naming a cover", "En ersättare utses"], ["Someone must cover on call during the leave. Whoever you name will need the administrator to brief them on credentials before Monday.", "Någon måste ta beredskapen under semestern. Den ni utser behöver få inloggningarna genomgångna av administratören före måndag."], ["A cover for the leave week must be named before Monday.", "En ersättare för semesterveckan måste utses före måndag."]),
              io(["The CEO asks why", "Vd frågar varför"], ["The CEO asks in writing why the person exporting customer data still has full access days after you knew.", "Vd frågar skriftligt varför den som exporterar kunddata fortfarande har full åtkomst flera dagar efter att ni fick veta."], ["The CEO asked in writing why access is still open.", "Vd har skriftligt frågat varför åtkomsten fortfarande är öppen."], { reopen: true })
            ])
          ]
        }),
        facilitator: fac(
          ["Single points of knowledge make insiders dangerous. The removal is an operation, not a click.", "Kunskap som bara finns hos en person gör insiders farliga. Borttagandet är en operation, inte ett klick."],
          ["A prepared, simultaneous removal of all access, timed with the HR meeting.", "Ett förberett, samtidigt borttagande av all åtkomst, samordnat med HR-mötet."],
          [["Ask: who else here holds a secret only they know?", "Fråga: vem mer här har en hemlighet som bara hen känner till?"]]
        )
      },
      {
        id: "p4",
        mandatory: true,
        clock: 4320,
        title: L(["Resigned this morning", "Sa upp sig i morse"]),
        twist: L(["Before you act, the administrator resigns with immediate effect. The police have meanwhile traced monthly payments to them from a consultancy retained by the competitor, and the pricing engine's source code was copied too.", "Innan ni hinner agera säger administratören upp sig med omedelbar verkan. Polisen har under tiden spårat månatliga betalningar till hen från en konsultfirma som anlitas av konkurrenten, och källkoden till prissättningsmotorn kopierades också."]),
        twistKind: "scope",
        reconsider: { decision: "d2", pressure: { en: "The administrator resigned this morning, before you acted. Was your plan the right one, or only the slowest?", sv: "Administratören sa upp sig i morse, innan ni agerade. Var er plan den rätta, eller bara den långsammaste?" } },
        branches: [
          { when: { decision: "d2", option: "A" }, narrativeAppend: { en: "Because the police were brought in first, you were asked not to change any access yet, and the administrator's next shift starts tonight.", sv: "Eftersom polisen kopplades in först ombads ni att inte ändra någon åtkomst ännu, och administratörens nästa pass börjar i kväll." } }
        ],
        assumptionChallenged: L(["It is about a customer list.", "Det handlar om en kundlista."]),
        reveals: ["hf-money"],
        narrative: L([
          "{{time.T+4320|weekday|cap}}, {{time.T+4320|clock}}. The resignation arrives by email at eight, short and polite. The administrator's badge was used to leave the building at 07:40, and their laptop is on their desk, wiped.\n\nAt ten, the police investigator calls {{person.legal.name}}. The bank records they requested have come back, and the version-control logs say something about another kind of data.",
          "{{time.T+4320|weekday|cap}}, klockan {{time.T+4320|clock}}. Uppsägningen kommer via mejl klockan åtta, kort och artig. Administratörens passerkort användes för att lämna byggnaden 07.40, och datorn ligger på skrivbordet, raderad.\n\nKlockan tio ringer polisens utredare till {{person.legal.name}}. Bankuppgifterna de begärt har kommit, och versionshanteringens loggar säger något om en annan sorts data."
        ]),
        injects: [
          inj("i4-1", 4320, "email", "employee", "medium", "confirmed", [
            "“I hereby resign with immediate effect for personal reasons. My laptop is on my desk. I wish everyone well.”",
            "”Jag säger härmed upp mig med omedelbar verkan av personliga skäl. Min dator ligger på skrivbordet. Jag önskar alla lycka till.”"
          ], { headline: ["Resignation", "Uppsägning"], tests: ["lo3"] }),
          inj("i4-2", 4380, "phoneTranscript", "police", "high", "confirmed", [
            "The investigator: “Monthly payments for nine months from a consultancy that works for your competitor. And your code repository shows a full clone of the pricing engine in the spring, to a device we haven't seen.”",
            "Utredaren: ”Månatliga betalningar i nio månader från en konsultfirma som arbetar för er konkurrent. Och ert kodförråd visar en fullständig kloning av prissättningsmotorn i våras, till en enhet vi inte har sett.”"
          ], { reveals: ["hf-money"], tests: ["lo2"] }),
          inj("i4-3", 4440, "chat", "person.itOps", "high", "unverified", [
            "“The break-glass account was used at 06:55 this morning. We don't know for what yet.”",
            "”Nödkontot användes 06.55 i morse. Vi vet inte till vad ännu.”"
          ], { optional: true, difficulties: ["advanced", "executive"], tests: ["lo3"] })
        ],
        charts: [{
          id: "c4-kpi", type: "kpi",
          title: L(["What left", "Vad som försvann"]),
          data: kpi([
            { id: "rows", label: ["Contract rows exported", "Exporterade avtalsrader"], value: (v) => v.rows, tone: "danger" },
            { id: "exp", label: ["Weekly exports", "Veckovisa exporter"], value: (v) => v.exports, tone: "warn" },
            { id: "lost", label: ["Customers approached by the competitor", "Kunder som kontaktats av konkurrenten"], value: (v) => v.lostAccounts, tone: "danger" }
          ])
        }],
        questions: {
          technical: [
            q("What do you rotate in the next hour, now that the planned window is gone?", "Vad byter ni under den närmaste timmen, nu när det planerade fönstret är borta?", ["itOps", "ciso"]),
            q("What did the break-glass account do this morning?", "Vad gjorde nödkontot i morse?", ["socLead"]),
            q("Did preparing the key changes in advance pay off today?", "Lönade det sig i dag att förbereda nyckelbytena i förväg?", ["itOps"], "d3")
          ],
          executive: [
            q("Is the source code a bigger loss than the customer data?", "Är källkoden en större förlust än kunddatan?", ["ceo", "serviceOwner"]),
            q("Do you pursue the competitor, and who decides?", "Går ni vidare mot konkurrenten, och vem bestämmer?", ["legal", "ceo"]),
            q("Would confronting the administrator on day two have changed anything?", "Hade det ändrat något att konfrontera administratören dag två?", ["hr"], "d2")
          ]
        },
        challenges: [ch("Two engineers ask whether they are suspected too.", "Två tekniker frågar om de också är misstänkta.")],
        decision: dec("d4", "ceo", ["What now?", "Vad gör ni nu?"], [
          ["Rotate everything immediately, notify the regulator and affected customers, and support the police case.", "Byt allt omedelbart, anmäl till tillsynsmyndigheten och berätta för berörda kunder, och stöd polisens utredning."],
          ["Rotate everything and keep it quiet while the police work.", "Byt allt och håll det tyst medan polisen arbetar."],
          ["Take the competitor to court now, publicly, before the customers they won settle in.", "Stäm konkurrenten nu, offentligt, innan kunderna de vann hinner rota sig."]
        ], {
          knowns: [["Paid insider, months of exports, source code taken.", "En betald insider, månader av exporter, källkod tagen."]],
          uncertainties: [["Whether anything was changed or planted on the way out.", "Om något ändrades eller placerades ut på vägen ut."]],
          tradeoffs: {
            operational: ["Full rotation will disrupt services for a day.", "Ett fullständigt byte stör tjänsterna i ett dygn."],
            security: ["Any credential not rotated is still theirs.", "Varje inloggning som inte byts är fortfarande hens."],
            legal: ["Notification duties run regardless of the police case.", "Anmälningsskyldigheten gäller oavsett polisutredningen."],
            reputational: ["Customers approached by the competitor deserve to know why.", "Kunder som kontaktats av konkurrenten förtjänar att få veta varför."]
          },
          evaluation: [["Closes every door and meets disclosure duties while preserving the case", "Stänger varje dörr och uppfyller informationsplikten samtidigt som ärendet bevaras"]],
          pushback: {
            A: [
              pb(["Down on the same day", "Nere samma dag"], ["Full rotation will disrupt services for about a day. The customers you are notifying will read your letter while your systems are down. Do you rotate everything at once, or stagger it and leave some doors open longer?", "Ett fullständigt byte stör tjänsterna i ungefär ett dygn. Kunderna ni informerar kommer att läsa ert brev medan era system ligger nere. Byter ni allt på en gång, eller sprider ni ut det och lämnar vissa dörrar öppna längre?"]),
              pb(["The police ask you to wait", "Polisen ber er vänta"], ["The investigator asks you to hold customer notifications for a week so the consultancy is not warned. Your notification duties do not pause for the police. Whose request wins, and who tells the other?", "Utredaren ber er vänta en vecka med att informera kunderna så att konsultfirman inte varnas. Er anmälningsskyldighet pausas inte för polisen. Vems begäran vinner, och vem säger det till den andra?"]),
              pb(["Naming the competitor", "Att namnge konkurrenten"], ["Customers will ask the obvious question: does the competitor now have our data? Saying yes, while the police case is open, could be defamation if it does not hold; saying less looks evasive. How much do you put in writing?", "Kunderna kommer att ställa den självklara frågan: har konkurrenten nu våra uppgifter? Att säga ja, medan polisutredningen pågår, kan bli förtal om det inte håller; att säga mindre ser undanglidande ut. Hur mycket skriver ni?"])
            ],
            B: [
              pb(["The DPO will not sign", "Dataskyddsombudet skriver inte under"], ["{{person.dpo.name}} says plainly that the contact details in the exported rows are personal data, and the notification deadline has nothing to do with the police case. Keeping quiet is a decision the DPO will not sign. Who overrules them?", "{{person.dpo.name}} säger rakt ut att kontaktuppgifterna i de exporterade raderna är personuppgifter, och anmälningsfristen har ingenting med polisutredningen att göra. Att hålla tyst är ett beslut som dataskyddsombudet inte skriver under. Vem kör över hen?"]),
              pb(["The customer goes first", "Kunden hinner före"], ["One of the approached customers says they will report the leak to the regulator themselves if they hear nothing this week. If the regulator learns of it from a customer, what does your silence look like?", "En av de kontaktade kunderna säger att hen själv anmäler läckan till tillsynsmyndigheten om hen inte hör något den här veckan. Om myndigheten får veta det från en kund, hur ser er tystnad ut då?"]),
              pb(["The team works it out", "Teamet räknar ut det"], ["The engineers rotating every credential overnight can see whose access is being removed. Two of them have already asked whether they are suspected. What do you tell the staff doing the work, and how long will “quiet” last?", "Teknikerna som byter varje inloggning under natten kan se vems åtkomst som tas bort. Två av dem har redan frågat om de är misstänkta. Vad säger ni till personalen som gör jobbet, och hur länge håller ”tyst”?"])
            ],
            C: [
              pb(["Showing your hand", "Att visa korten"], ["{{person.legal.name}} warns that the evidence so far links the administrator to a consultancy, not directly to the competitor. A public lawsuit now tells the consultancy everything the police know. Do you risk the criminal case for a faster civil one?", "{{person.legal.name}} varnar för att bevisen hittills kopplar administratören till en konsultfirma, inte direkt till konkurrenten. En offentlig stämning nu berättar för konsultfirman allt polisen vet. Riskerar ni brottsutredningen för en snabbare tvistemålsprocess?"]),
              pb(["Customers read it in the news", "Kunderna läser det i nyheterna"], ["A public lawsuit means the customers whose data was taken will learn about it from the press before they hear from you. Several of them are deciding on renewals this month. Who calls them first?", "En offentlig stämning innebär att kunderna vars uppgifter togs får veta det från pressen innan de hör något från er. Flera av dem ska besluta om förnyelse den här månaden. Vem ringer dem först?"]),
              pb(["Lawyers before locks", "Jurister före lås"], ["The lawsuit says nothing about the administrator's credentials, and the engineers who should be rotating them are writing statements for the lawyers. Which comes first today, and who decides?", "Stämningen säger ingenting om administratörens inloggningar, och teknikerna som borde byta dem skriver nu redogörelser åt juristerna. Vad kommer först i dag, och vem bestämmer?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["After telling them", "Efter beskedet"], [
              io(["Customers say thanks", "Kunderna tackar"], ["Several of the approached customers thank you for telling them before they heard it elsewhere. One says it will renew if you show what changes.", "Flera av de kontaktade kunderna tackar för att ni berättade innan de hörde det någon annanstans. En säger att den förnyar om ni visar vad som ändras."], ["Several notified customers thanked you for telling them first.", "Flera informerade kunder tackade för att ni berättade först."], { meters: { trust: 1 } }),
              io(["The police are unhappy", "Polisen är missnöjd"], ["The investigator calls {{person.legal.name}}: the customer letters may already have reached the consultancy, and the police wish they had been asked first.", "Utredaren ringer {{person.legal.name}}: kundbreven kan redan ha nått konsultfirman, och polisen hade velat bli tillfrågad först."], ["The police said your notifications may have warned the consultancy.", "Polisen har sagt att era meddelanden kan ha varnat konsultfirman."], { reopen: true }),
              io(["Rotation breaks something", "Bytet förstör något"], ["A billing job that used an old shared credential fails after the rotation. The customer portal shows errors for several hours, on the same day customers read your letter.", "Ett faktureringsjobb som använde en gammal delad inloggning slutar fungera efter bytet. Kundportalen visar fel i flera timmar, samma dag som kunderna läser ert brev."], ["The rotation broke a customer-facing service for several hours.", "Bytet slog ut en kundnära tjänst i flera timmar."], { meters: { trust: -1 } })
            ]),
            ir("i2", { notChosen: "A" }, ["Customers not told", "Kunderna får inte veta"], [
              io(["A customer reports it", "En kund anmäler"], ["One of the approached customers reports the leak to the regulator itself. The regulator calls to ask why it heard about it from a customer first.", "En av de kontaktade kunderna anmäler läckan till tillsynsmyndigheten själv. Myndigheten ringer och frågar varför den fick höra om det från en kund först."], ["The regulator learned of the leak from a customer, not from you.", "Tillsynsmyndigheten fick veta om läckan från en kund, inte från er."], { reopen: true, meters: { regulator: 1 } }),
              io(["The competitor denies", "Konkurrenten förnekar"], ["The competitor's lawyers send a short letter: the company has never received or used your data and rejects any suggestion otherwise.", "Konkurrentens jurister skickar ett kort brev: företaget har aldrig tagit emot eller använt era uppgifter och avvisar alla påståenden om motsatsen."], ["The competitor's lawyers denied any knowledge of your data.", "Konkurrentens jurister har förnekat all kännedom om era uppgifter."]),
              io(["The DPO dissents", "Dataskyddsombudet reserverar sig"], ["{{person.dpo.name}} records formal dissent: the exported rows hold personal data, and the notification deadline does not wait for the police.", "{{person.dpo.name}} lämnar en formell reservation: de exporterade raderna innehåller personuppgifter, och anmälningsfristen väntar inte på polisen."], ["The DPO has recorded written dissent on not notifying.", "Dataskyddsombudet har skriftligt reserverat sig mot att inte anmäla."])
            ]),
            ir("i3", { chosen: "A" }, ["The customer letters", "Kundbreven"], [
              io(["“Which of our fields?”", "”Vilka av våra uppgifter?”"], ["Customers ask exactly which of their details left. You know which tables were queried, but per-customer detail will take weeks to work out.", "Kunderna frågar exakt vilka av deras uppgifter som försvann. Ni vet vilka tabeller som frågades, men att ta fram detaljer per kund tar veckor."], ["Customers want per-customer detail you cannot yet provide.", "Kunderna vill ha detaljer per kund som ni ännu inte kan ge."]),
              io(["In the trade press", "I branschpressen"], ["A trade journalist quotes your customer letter almost in full and asks for an interview about how a trusted insider went unnoticed.", "En branschjournalist citerar ert kundbrev nästan i sin helhet och ber om en intervju om hur en betrodd insider kunde gå obemärkt förbi."], ["Your customer letter has been quoted in the trade press.", "Ert kundbrev har citerats i branschpressen."], { meters: { media: 1 } }),
              io(["A calm regulator", "En lugn tillsynsmyndighet"], ["The regulator acknowledges the notification and asks only for a follow-up report in a month. Some in the room feel the hard part is over.", "Tillsynsmyndigheten bekräftar anmälan och ber bara om en uppföljande rapport om en månad. Några i rummet känner att det svåra är över."], ["The regulator asked for a follow-up report in a month.", "Tillsynsmyndigheten har begärt en uppföljande rapport om en månad."])
            ]),
            ir("i4", { chosen: "A" }, ["Supporting the case", "Stöd till utredningen"], [
              io(["Evidence requests", "Begäran om bevis"], ["The police collect the wiped laptop and ask for written statements from everyone on the database team. The team loses a day to it.", "Polisen hämtar den raderade datorn och begär skriftliga redogörelser från alla i databasteamet. Teamet förlorar en dag på det."], ["The police took the wiped laptop and asked for team statements.", "Polisen har tagit den raderade datorn och begärt redogörelser från teamet."]),
              io(["The insurer objects", "Försäkringsbolaget invänder"], ["The cyber insurer says it should have been consulted before customers were notified, and that this may affect cover.", "Cyberförsäkringsbolaget säger att det borde ha konsulterats innan kunderna informerades, och att det kan påverka ersättningen."], ["The insurer said notifying without consulting it may affect cover.", "Försäkringsbolaget har sagt att anmälan utan samråd kan påverka ersättningen."], { reopen: true }),
              io(["A smooth rotation", "Ett smidigt byte"], ["The overnight rotation finishes early with no outages reported. The engineers are proud of it, and they should be.", "Bytet under natten blir klart tidigt utan rapporterade avbrott. Teknikerna är stolta över det, och det med rätta."], ["The rotation finished overnight with no outages reported.", "Bytet blev klart under natten utan rapporterade avbrott."])
            ]),
            ir("i5", { chosen: "B" }, ["Quietly rotating", "Byte i tysthet"], [
              io(["An unexplained outage", "Ett oförklarat avbrott"], ["The rotation causes a short outage. Customers ask what happened, and the honest answer is the thing you decided not to say.", "Bytet orsakar ett kort avbrott. Kunderna frågar vad som hände, och det ärliga svaret är just det ni beslutat att inte säga."], ["Customers asked about an outage you cannot fully explain.", "Kunder har frågat om ett avbrott som ni inte fullt ut kan förklara."], { meters: { trust: -1 } }),
              io(["The police are pleased", "Polisen är nöjd"], ["The investigator thanks you for keeping it quiet: it gives the police time with the consultancy. It feels like the right call.", "Utredaren tackar för att ni håller tyst: det ger polisen tid med konsultfirman. Det känns som rätt beslut."], ["The police said your silence helps their investigation.", "Polisen har sagt att er tystnad hjälper utredningen."]),
              io(["A forum post", "Ett foruminlägg"], ["An engineer posts on a private online forum that “someone senior in databases just walked out, and we're changing every password”.", "En tekniker skriver på ett privat nätforum att ”någon senior inom databaser just gick, och vi byter alla lösenord”."], ["An engineer hinted at the case on a private online forum.", "En tekniker har antytt händelsen på ett privat nätforum."], { reopen: true })
            ]),
            ir("i6", { chosen: "B" }, ["Keeping it quiet", "Att hålla tyst"], [
              io(["The board chair asks", "Styrelseordföranden frågar"], ["The board chair, briefed privately, asks why customers whose data was taken are not being told.", "Styrelseordföranden, som informerats i förtroende, frågar varför kunder vars uppgifter tagits inte får veta det."], ["The board chair asked why affected customers are not told.", "Styrelseordföranden har frågat varför berörda kunder inte informeras."], { reopen: true }),
              io(["Still approached", "Fortfarande kontaktade"], ["Two more customers are approached by the competitor this week, with exact details. You still say nothing to them.", "Ytterligare två kunder kontaktas av konkurrenten den här veckan, med exakta uppgifter. Ni säger fortfarande ingenting till dem."], ["Two more customers were approached after the resignation.", "Ytterligare två kunder kontaktades efter uppsägningen."], { meters: { trust: -1 } }),
              io(["Nobody connects it", "Ingen kopplar ihop det"], ["So far, nobody outside the crisis team has linked the resignation to the leak. Silence seems to be holding.", "Hittills har ingen utanför krisledningen kopplat ihop uppsägningen med läckan. Tystnaden verkar hålla."], ["Nobody outside has linked the resignation to the leak so far.", "Ingen utanför har hittills kopplat ihop uppsägningen med läckan."])
            ]),
            ir("i7", { chosen: "C" }, ["The lawsuit", "Stämningen"], [
              io(["A threatened counter-claim", "Ett hotat motkrav"], ["Within days, the competitor's lawyers threaten a defamation counter-claim unless the public accusation is withdrawn.", "Inom några dagar hotar konkurrentens jurister med ett motkrav för förtal om inte den offentliga anklagelsen dras tillbaka."], ["The competitor threatened a defamation counter-claim.", "Konkurrenten har hotat med ett motkrav för förtal."], { reopen: true }),
              io(["Two stories in one", "Två nyheter i en"], ["Business media run the lawsuit as “Firm accuses rival of theft”. Your own data leak is in the second paragraph.", "Affärspressen skriver om stämningen under rubriken ”Företag anklagar konkurrent för stöld”. Er egen dataläcka står i andra stycket."], ["The press is covering the lawsuit and your data leak together.", "Pressen skriver om stämningen och er dataläcka tillsammans."], { meters: { media: 1 } }),
              io(["Customers rally", "Kunderna sluter upp"], ["Two customers say publicly that they back you against the competitor. The move looks bold and right.", "Två kunder säger offentligt att de står på er sida mot konkurrenten. Draget ser modigt och riktigt ut."], ["Two customers publicly backed your lawsuit.", "Två kunder har offentligt ställt sig bakom er stämning."])
            ]),
            ir("i8", { chosen: "C" }, ["Courtroom first", "Domstolen först"], [
              io(["The cost estimate", "Kostnadsberäkningen"], ["The outside law firm's estimate for taking the case to trial alarms the board, which asks whether this was approved.", "Den externa advokatbyråns beräkning för att driva målet till rättegång skrämmer styrelsen, som frågar om det här var godkänt."], ["The board was alarmed by the lawsuit's estimated cost.", "Styrelsen har reagerat på den beräknade kostnaden för stämningen."], { reopen: true }),
              io(["Sworn statements", "Edsvurna utsagor"], ["Legal says an urgent order stopping the competitor from using the data is possible, but needs sworn statements from staff by tomorrow.", "Juristen säger att ett brådskande förbud mot att konkurrenten använder datan är möjligt, men kräver edsvurna utsagor från personal till i morgon."], ["An urgent court order needs sworn staff statements by tomorrow.", "Ett brådskande domstolsbeslut kräver edsvurna utsagor från personal till i morgon."]),
              io(["Staff are proud", "Personalen är stolt"], ["Inside the company the public stand plays well. Staff say it is good to see management fight back.", "Internt tas den offentliga hållningen emot väl. Personalen säger att det är bra att se ledningen slå tillbaka."], ["The public lawsuit was well received by staff.", "Den offentliga stämningen togs emot väl av personalen."])
            ])
          ]
        }),
        facilitator: fac(
          ["The insider moved first. The team's preparation decides how bad today is.", "Insidern hann före. Teamets förberedelser avgör hur illa dagen blir."],
          ["Immediate full rotation, regulator and customer notification, cooperation with police.", "Omedelbart fullständigt byte, anmälan till tillsynsmyndighet och kunder, samarbete med polisen."],
          [["Ask: which credential would you use, if you were them, tonight?", "Fråga: vilken inloggning skulle ni använda i natt, om ni var hen?"]]
        )
      },
      {
        id: "p5",
        clock: 5760,
        priority: 2,
        title: L(["Two engineers", "Två tekniker"]),
        twist: L(["The break-glass account was used to delete a month of database audit logs at 06:55. The only remaining copy is the one the SOC preserved on day two.", "Nödkontot användes 06.55 för att radera en månad av databasens granskningsloggar. Den enda kopia som finns kvar är den som SOC säkrade dag två."]),
        twistKind: "impact",
        assumptionChallenged: L(["The logs will be there when we need them.", "Loggarna finns kvar när vi behöver dem."]),
        narrative: L([
          "{{time.T+5760|weekday|cap}}. The rotation is done and services are stable. {{person.socLead.name}} has finally traced what the break-glass account did on the administrator's last morning.\n\nThe answer explains why someone with eleven years of access would choose that account, at that hour, as their final act before walking out of the building.",
          "{{time.T+5760|weekday|cap}}. Bytet är klart och tjänsterna är stabila. {{person.socLead.name}} har till slut spårat vad nödkontot gjorde under administratörens sista morgon.\n\nSvaret förklarar varför någon med elva års åtkomst valde just det kontot, vid den tiden, som sin sista handling innan hen lämnade byggnaden."
        ]),
        injects: [
          inj("i5-1", 5760, "forensicFinding", "forensics", "high", "confirmed", [
            "Break-glass account, 06:55: audit log table truncated for the last 30 days. Earlier records are intact. The SOC's preserved export from day two covers the deleted period.",
            "Nödkontot, 06.55: granskningsloggtabellen tömd för de senaste 30 dagarna. Äldre poster är intakta. SOC:s säkrade export från dag två täcker den raderade perioden."
          ], { tests: ["lo2"] })
        ],
        questions: {
          technical: [
            q("How do you make audit logs impossible for administrators to delete?", "Hur gör ni granskningsloggar omöjliga för administratörer att radera?", ["socLead", "itOps"]),
            q("What chain of custody do you have for the preserved copy?", "Vilken spårbarhet har ni för den säkrade kopian?", ["socLead", "legal"]),
            q("Did rotating everything immediately stop anything else?", "Stoppade det något mer att byta allt omedelbart?", ["itOps"], "d4")
          ],
          executive: [
            q("What would the police case look like without that preserved copy?", "Hur skulle polisärendet se ut utan den säkrade kopian?", ["legal"]),
            q("How do you talk to the team that worked beside this person for eleven years?", "Hur pratar ni med teamet som arbetade bredvid den här personen i elva år?", ["hr", "comms"]),
            q("Did telling customers change how they see you?", "Ändrade det kundernas syn på er att ni berättade?", ["serviceOwner"], "d4")
          ]
        },
        challenges: [ch("The team asks why nobody noticed the weekly queries for eight months.", "Teamet frågar varför ingen märkte de veckovisa frågorna under åtta månader.")],
        noDecision: L(["No vote here. Let the room take stock of what the early evidence decision saved, and how the team is supported.", "Ingen omröstning här. Låt rummet konstatera vad det tidiga beslutet om bevis räddade, och hur teamet får stöd."]),
        facilitator: fac(
          ["The early preservation decision is the hero of this stage. Make sure the room notices.", "Det tidiga beslutet att säkra bevis är hjälten i det här skedet. Se till att rummet märker det."],
          ["Recognise the value of early preservation; plan tamper-proof logging.", "Uppmärksamma värdet av tidig säkring; planera manipuleringssäker loggning."],
          [["Ask: who reviews the people who review the logs?", "Fråga: vem granskar dem som granskar loggarna?"]]
        )
      },
      {
        id: "p6",
        clock: 10080,
        priority: 3,
        title: L(["Four more", "Fyra till"]),
        twist: L(["An access review finds four other administrators who can query the same tables at any hour, with no alert and nobody reading the logs.", "En behörighetsgranskning hittar fyra andra administratörer som när som helst kan göra frågor mot samma tabeller, utan larm och utan att någon läser loggarna."]),
        twistKind: "scope",
        reconsider: { decision: "d3", pressure: { en: "Four more administrators can query the same tables. Was the way you removed one person's access a model, or a warning?", sv: "Ytterligare fyra administratörer kan ställa frågor mot samma tabeller. Var ert sätt att ta bort en persons åtkomst ett föredöme, eller en varning?" } },
        branches: [
          { when: { decision: "d4", option: "A" }, narrativeAppend: { en: "Because affected customers were told, one has invoked the confidentiality clause in their contract and is claiming damages.", sv: "Eftersom berörda kunder informerades har en av dem åberopat sekretessklausulen i sitt avtal och kräver skadestånd." } }
        ],
        assumptionChallenged: L(["We had one bad apple.", "Vi hade ett ruttet äpple."]),
        reveals: ["hf-peers"],
        narrative: L([
          "{{time.T+10080|weekday|cap}}. Two weeks on. The police case continues and the competitor's lawyers have gone quiet. The crisis team meets to close the incident.\n\n{{person.ciso.name}} asks for ten more minutes. The question is not the person who left, but everyone who still could do the same thing tomorrow without anyone noticing.",
          "{{time.T+10080|weekday|cap}}. Två veckor senare. Polisutredningen fortsätter och konkurrentens jurister har blivit tysta. Krisledningen träffas för att avsluta incidenten.\n\n{{person.ciso.name}} ber om tio minuter till. Frågan är inte personen som slutade, utan alla som fortfarande skulle kunna göra samma sak i morgon utan att någon märker det."
        ]),
        injects: [
          inj("i6-1", 10080, "impactReport", "person.ciso", "medium", "confirmed", [
            "Accounts able to read all customer and contract tables: 5 (one now removed). Query alerts: none. Log reviews in two years: one, for the external audit.",
            "Konton som kan läsa alla kund- och avtalstabeller: 5 (varav ett nu borttaget). Larm på frågor: inga. Logggranskningar på två år: en, inför den externa revisionen."
          ], { reveals: ["hf-peers"], tests: ["lo4"] })
        ],
        questions: {
          technical: [
            q("Do administrators need to read customer data to do their job?", "Behöver administratörer läsa kunddata för att göra sitt jobb?", ["itOps", "ciso"]),
            q("Which alert would have caught the Thursday pattern in week two?", "Vilket larm hade fångat torsdagsmönstret vecka två?", ["socLead"]),
            q("Looking back, what did the decision on how to remove access teach you?", "När ni ser tillbaka, vad lärde ni er av beslutet om hur åtkomsten skulle tas bort?", ["ciso"], "d3")
          ],
          executive: [
            q("How do you add oversight without telling loyal staff they are suspects?", "Hur inför ni tillsyn utan att säga till lojala medarbetare att de är misstänkta?", ["hr", "ciso"]),
            q("Who owns the review of privileged activity from now on?", "Vem äger granskningen av privilegierad aktivitet från och med nu?", ["ciso"]),
            q("Which early decision mattered most?", "Vilket tidigt beslut spelade störst roll?", ["incidentCommander"], "d1")
          ]
        },
        challenges: [ch("The administrators' manager says monitoring them will make the best people leave.", "Administratörernas chef säger att övervakning kommer att få de bästa att sluta.")],
        decision: dec("d5", "ciso", ["What do you change?", "Vad ändrar ni?"], [
          ["Least privilege on data, alerts on unusual queries, tamper-proof logs reviewed monthly, and two-person control for break-glass.", "Minsta möjliga behörighet till data, larm på ovanliga frågor, manipuleringssäkra loggar som granskas varje månad och tvåpersonskontroll för nödkontot."],
          ["Background checks for all administrators.", "Bakgrundskontroller för alla administratörer."],
          ["A reminder of the confidentiality agreement.", "En påminnelse om sekretessavtalet."]
        ], {
          knowns: [["Others have the same unmonitored access.", "Andra har samma obevakade åtkomst."]],
          uncertainties: [["Whether any of them has done anything wrong.", "Om någon av dem har gjort något fel."]],
          tradeoffs: {
            operational: ["Removing data access from administrators slows some work.", "Att ta bort administratörers åtkomst till data bromsar en del arbete."],
            security: ["Checks on people do not replace controls on data.", "Kontroller av personer ersätter inte kontroller av data."],
            legal: ["Monitoring must be proportionate and disclosed to staff.", "Övervakning måste vara proportionerlig och berättas för personalen."],
            reputational: ["Customers will ask what has changed.", "Kunderna kommer att fråga vad som har ändrats."]
          },
          evaluation: [["Controls the data and the logs, not just the people", "Kontrollerar datan och loggarna, inte bara människorna"]],
          pushback: {
            A: [
              pb(["“Are we suspects?”", "”Är vi misstänkta?”"], ["Two of the four remaining administrators ask whether the new alerts and reviews mean they are under suspicion. Their manager has already warned that monitoring will make the best people leave. How do you introduce the controls without losing them?", "Två av de fyra kvarvarande administratörerna frågar om de nya larmen och granskningarna betyder att de är misstänkta. Deras chef har redan varnat för att övervakning får de bästa att sluta. Hur inför ni kontrollerna utan att förlora dem?"]),
              pb(["Three in the morning", "Klockan tre på natten"], ["With least privilege, an on-call administrator fixing a broken database at night must ask for data access first. {{person.itOps.name}} asks who approves that at three in the morning, and how long recovery waits. What is the answer?", "Med minsta möjliga behörighet måste en administratör i beredskap som lagar en trasig databas på natten först begära åtkomst till datan. {{person.itOps.name}} frågar vem som godkänner det klockan tre på natten, och hur länge återställningen får vänta. Vad är svaret?"]),
              pb(["Who reads the alerts?", "Vem läser larmen?"], ["The audit logs were already switched on for two years and nobody read them. {{person.socLead.name}} says the SOC has no capacity for monthly reviews or a new stream of query alerts. What makes this different from last time?", "Granskningsloggarna var redan påslagna i två år och ingen läste dem. {{person.socLead.name}} säger att SOC inte har kapacitet för månatliga granskningar eller ett nytt flöde av larm på frågor. Vad gör det här annorlunda mot förra gången?"])
            ],
            B: [
              pb(["Eleven clean years", "Elva år utan anmärkning"], ["The administrator who left had eleven years of service, and the payments started less than a year ago. A background check at hiring, or even last year, would have found nothing. What exactly would a check catch?", "Administratören som slutade hade elva års anställning, och betalningarna började för mindre än ett år sedan. En bakgrundskontroll vid anställningen, eller till och med förra året, hade inte hittat något. Vad exakt skulle en kontroll fånga?"]),
              pb(["The law and the union", "Lagen och facket"], ["{{person.legal.name}} warns that checks on current staff need a lawful basis and may be limited by law and the union agreement. The union has already asked why only administrators. Do you push ahead, and on what basis?", "{{person.legal.name}} varnar för att kontroller av befintlig personal kräver laglig grund och kan begränsas av lag och kollektivavtal. Facket har redan frågat varför bara administratörerna. Kör ni vidare, och på vilken grund?"]),
              pb(["Same access tomorrow", "Samma åtkomst i morgon"], ["Background checks take weeks. Meanwhile four administrators can still query every customer and contract table at any hour, with no alert. What changes on the systems tomorrow?", "Bakgrundskontroller tar veckor. Under tiden kan fyra administratörer fortfarande göra frågor mot varje kund- och avtalstabell när som helst, utan larm. Vad ändras i systemen i morgon?"])
            ],
            C: [
              pb(["They signed it too", "Hen skrev också under"], ["The administrator who left had signed the same confidentiality agreement, and it did not stop eight months of exports. Who exactly will a reminder stop?", "Administratören som slutade hade skrivit under samma sekretessavtal, och det stoppade inte åtta månader av exporter. Vem exakt kommer en påminnelse att stoppa?"]),
              pb(["“What has changed?”", "”Vad har ändrats?”"], ["Customers deciding on renewals ask what you have changed since the leak. The honest answer is “we reminded staff of their agreement”. Will they renew on that?", "Kunder som ska besluta om förnyelse frågar vad ni har ändrat sedan läckan. Det ärliga svaret är ”vi påminde personalen om deras avtal”. Kommer de att förnya på det?"]),
              pb(["Accused, and nothing fixed", "Anklagade, och inget lagat"], ["The administrators read the reminder as aimed at them. Their manager says you have managed to make loyal staff feel suspected while leaving the access exactly as it was. Is that the worst of both, and do you go further?", "Administratörerna läser påminnelsen som riktad mot dem. Deras chef säger att ni har lyckats få lojal personal att känna sig misstänkt och samtidigt lämnat åtkomsten precis som den var. Är det det sämsta av två världar, och går ni längre?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["The new controls", "De nya kontrollerna"], [
              io(["The first alert", "Det första larmet"], ["In the first week, a query alert fires on one administrator's account late at night. After a tense hour it turns out to be an approved reporting job.", "Under den första veckan går ett larm på en administratörs konto sent en kväll. Efter en spänd timme visar det sig vara ett godkänt rapportjobb."], ["The first query alert was a legitimate job, after a tense hour.", "Det första larmet gällde ett legitimt jobb, efter en spänd timme."]),
              io(["An administrator resigns", "En administratör säger upp sig"], ["One of the four administrators resigns, saying they will not work somewhere that treats them as a suspect. Their manager says others are thinking the same.", "En av de fyra administratörerna säger upp sig och säger att hen inte vill arbeta där man behandlas som misstänkt. Chefen säger att fler tänker likadant."], ["One remaining administrator resigned over the new controls.", "En av de kvarvarande administratörerna sa upp sig på grund av de nya kontrollerna."], { reopen: true }),
              io(["A customer renews", "En kund förnyar"], ["A large customer that was approached by the competitor renews, citing the new controls as the reason it is staying.", "En stor kund som kontaktats av konkurrenten förnyar och anger de nya kontrollerna som skälet till att den stannar."], ["A key customer renewed, citing the new controls.", "En viktig kund förnyade och hänvisade till de nya kontrollerna."], { meters: { trust: 1 } })
            ]),
            ir("i2", { notChosen: "A" }, ["The same open access", "Samma öppna åtkomst"], [
              io(["A late-night query", "En fråga sent på kvällen"], ["A spot check finds that another administrator ran a large query on the contract tables late one evening. No alert fired, and nobody can yet say why it was run.", "En stickprovskontroll visar att en annan administratör körde en stor fråga mot avtalstabellerna sent en kväll. Inget larm gick, och ingen kan ännu säga varför den kördes."], ["An unexplained late-night query by another administrator is unresolved.", "En oförklarad fråga sent på kvällen av en annan administratör är ännu inte utredd."], { reopen: true }),
              io(["The auditor's finding", "Revisorns anmärkning"], ["The external auditor records standing administrator access to customer data, with no review of its use, as a significant finding.", "Den externa revisorn noterar administratörers stående åtkomst till kunddata, utan granskning av hur den används, som en väsentlig anmärkning."], ["The external auditor recorded standing admin data access as a finding.", "Den externa revisorn har gjort en anmärkning om administratörers stående åtkomst till data."]),
              io(["Morale holds", "Stämningen håller"], ["The administrators' manager reports that the team is relieved not to be monitored, and that morale has held. Nobody asks what has changed on the systems.", "Administratörernas chef rapporterar att teamet är lättat över att inte övervakas, och att stämningen har hållit. Ingen frågar vad som har ändrats i systemen."], ["The administrators' manager reports morale held after the decision.", "Administratörernas chef rapporterar att stämningen höll efter beslutet."])
            ]),
            ir("i3", { chosen: "A" }, ["Least privilege in practice", "Minsta behörighet i praktiken"], [
              io(["A forgotten vendor", "En glömd leverantör"], ["Mapping who can read the data turns up a database vendor's support account with the same read access, unused for a year and never reviewed.", "Kartläggningen av vem som kan läsa datan hittar ett supportkonto hos en databasleverantör med samma läsrättigheter, oanvänt i ett år och aldrig granskat."], ["A vendor support account with full read access was found.", "Ett supportkonto hos en leverantör med full läsåtkomst har hittats."]),
              io(["Month-end breaks", "Månadsbokslutet går sönder"], ["Finance's month-end reports relied on administrators pulling data for them. Under the new rules, the first month-end run fails.", "Ekonomis månadsrapporter byggde på att administratörer tog fram data åt dem. Med de nya reglerna misslyckas den första körningen vid månadsskiftet."], ["Month-end reporting failed under the new access rules.", "Månadsrapporteringen misslyckades med de nya behörighetsreglerna."], { reopen: true }),
              io(["The auditor approves", "Revisorn godkänner"], ["The external auditor says the plan answers its concern before it is even written down. It feels like the end of the matter.", "Den externa revisorn säger att planen besvarar dess farhåga innan den ens har skrivits ner. Det känns som att saken är avslutad."], ["The auditor said the plan addresses its concern.", "Revisorn har sagt att planen bemöter dess farhåga."])
            ]),
            ir("i4", { chosen: "A" }, ["Two-person break-glass", "Tvåpersonskontroll för nödkontot"], [
              io(["No second person", "Ingen andra person"], ["During a weekend outage, the second approver for the break-glass account cannot be reached for an hour. The database stays down while you wait.", "Under ett avbrott en helg går den andra godkännaren för nödkontot inte att nå på en timme. Databasen ligger nere medan ni väntar."], ["A weekend outage waited an hour for the second break-glass approver.", "Ett helgavbrott väntade en timme på nödkontots andra godkännare."], { reopen: true }),
              io(["Phase it in", "Inför det stegvis"], ["The quote for tamper-proof log storage is far above budget. The board asks to phase it in over a year.", "Offerten på manipuleringssäker logglagring ligger långt över budget. Styrelsen vill införa den stegvis under ett år."], ["The board asked to phase in tamper-proof logging over a year.", "Styrelsen vill införa manipuleringssäker loggning stegvis under ett år."]),
              io(["Admins help design", "Administratörerna hjälper till"], ["Two of the four remaining administrators volunteer to help design the new controls. It looks like the team is on board.", "Två av de fyra kvarvarande administratörerna erbjuder sig att hjälpa till att utforma de nya kontrollerna. Det ser ut som att teamet är med."], ["Two administrators volunteered to help design the controls.", "Två administratörer har erbjudit sig att hjälpa till att utforma kontrollerna."])
            ]),
            ir("i5", { chosen: "B" }, ["The checks", "Kontrollerna"], [
              io(["A side business", "En sidoverksamhet"], ["One check finds that an administrator runs a small IT consultancy on the side, never disclosed. It may mean nothing, but nobody can unsee it.", "En kontroll visar att en administratör driver en liten it-konsultfirma vid sidan av, som aldrig redovisats. Det kanske inte betyder något, men ingen kan låtsas att de inte sett det."], ["A check found an administrator's undisclosed side business.", "En kontroll har hittat en administratörs oredovisade sidoverksamhet."], { reopen: true }),
              io(["All clean", "Allt rent"], ["All four checks come back clean. Some in the room say the problem is closed.", "Alla fyra kontrollerna kommer tillbaka utan anmärkning. Några i rummet säger att problemet är löst."], ["All four background checks came back clean.", "Alla fyra bakgrundskontrollerna kom tillbaka utan anmärkning."]),
              io(["A customer's question", "En kunds fråga"], ["A customer's security team asks what controls now exist on access to their data. Background checks are not on their list.", "En kunds säkerhetsteam frågar vilka kontroller som nu finns för åtkomsten till deras data. Bakgrundskontroller finns inte på deras lista."], ["A customer's security team asked about data access controls.", "En kunds säkerhetsteam har frågat om kontroller av dataåtkomst."], { meters: { trust: -1 } })
            ]),
            ir("i6", { chosen: "B" }, ["People, not systems", "Människor, inte system"], [
              io(["Check everyone?", "Kontrollera alla?"], ["HR asks whether, to be fair, every employee with access to customer data should be checked too. That is hundreds of people.", "HR frågar om det, för att vara rättvist, inte borde gälla alla anställda med åtkomst till kunddata. Det är hundratals personer."], ["HR proposed extending checks to all staff with data access.", "HR har föreslagit att kontrollerna utvidgas till all personal med dataåtkomst."], { reopen: true }),
              io(["The insurer's list", "Försäkringsbolagets lista"], ["At renewal, the insurer asks for evidence of technical access controls and log review. Background checks are not on its list.", "Vid förnyelsen begär försäkringsbolaget bevis på tekniska behörighetskontroller och logggranskning. Bakgrundskontroller finns inte på listan."], ["The insurer asked for evidence of technical access controls.", "Försäkringsbolaget har begärt bevis på tekniska behörighetskontroller."]),
              io(["The board is satisfied", "Styrelsen är nöjd"], ["The board accepts background checks as the main response and moves on to the next item.", "Styrelsen godtar bakgrundskontroller som det huvudsakliga svaret och går vidare till nästa punkt."], ["The board accepted background checks as the main response.", "Styrelsen har godtagit bakgrundskontroller som det huvudsakliga svaret."])
            ]),
            ir("i7", { chosen: "C" }, ["The reminder", "Påminnelsen"], [
              io(["A refusal to sign", "En vägran att skriva under"], ["HR asks every administrator to sign the agreement again. One refuses until someone explains what they are suspected of.", "HR ber varje administratör att skriva under avtalet på nytt. En vägrar tills någon förklarar vad hen misstänks för."], ["One administrator will not re-sign without an explanation.", "En administratör skriver inte under igen utan en förklaring."], { reopen: true }),
              io(["An old agreement", "Ett gammalt avtal"], ["{{person.legal.name}} rereads the confidentiality agreement and finds it predates current data rules and barely mentions customer data.", "{{person.legal.name}} läser om sekretessavtalet och finner att det är äldre än dagens dataregler och knappt nämner kunddata."], ["The confidentiality agreement barely covers customer data.", "Sekretessavtalet täcker knappt kunddata."]),
              io(["Case closed", "Ärendet avslutat"], ["The reminder goes out and the incident is formally closed the same afternoon. Everyone is ready to move on.", "Påminnelsen skickas ut och incidenten avslutas formellt samma eftermiddag. Alla är redo att gå vidare."], ["The incident was formally closed after the reminder.", "Incidenten avslutades formellt efter påminnelsen."])
            ]),
            ir("i8", { chosen: "C" }, ["Nothing changes on the systems", "Inget ändras i systemen"], [
              io(["No capacity", "Ingen kapacitet"], ["{{person.socLead.name}} formally asks for resources to review database logs. The request is turned down because “the reminder covers it”.", "{{person.socLead.name}} begär formellt resurser för att granska databasloggarna. Begäran avslås eftersom ”påminnelsen täcker det”."], ["The SOC's request for log review capacity was refused.", "SOC:s begäran om resurser för logggranskning har avslagits."], { reopen: true }),
              io(["The police ask", "Polisen frågar"], ["The police investigator asks, for the case file, what has changed so that it cannot happen again.", "Polisens utredare frågar, för förundersökningens räkning, vad som har ändrats så att det inte kan hända igen."], ["The police asked what controls changed, for the case file.", "Polisen har frågat vilka kontroller som ändrats, för utredningens räkning."]),
              io(["A renewal anyway", "En förnyelse ändå"], ["A key customer renews after a price cut, without asking a single question about security.", "En viktig kund förnyar efter en prissänkning, utan att ställa en enda fråga om säkerhet."], ["A key customer renewed after a price cut, without asking about security.", "En viktig kund förnyade efter en prissänkning, utan frågor om säkerhet."])
            ])
          ]
        }),
        facilitator: fac(
          ["End on systems: the insider exploited a design that trusted administrators with everything.", "Avsluta med systemen: insidern utnyttjade en design som anförtrodde administratörerna allt."],
          ["Least privilege, query alerts, protected logs, two-person break-glass.", "Minsta behörighet, larm på frågor, skyddade loggar, tvåpersonskontroll för nödåtkomst."],
          [["Ask: what is the Thursday pattern in your environment that nobody is watching?", "Fråga: vilket är torsdagsmönstret i er miljö som ingen bevakar?"]]
        )
      }
    ],

    resolution: {
      type: "partial",
      text: L([
        "Access is removed and the evidence holds, but the competitor has the pricing logic and several customers have already moved.",
        "Åtkomsten är borttagen och bevisen håller, men konkurrenten har prissättningslogiken och flera kunder har redan gått över."
      ])
    },

    debrief: {
      keyLessons: [
        L(["Insider cases are lost by talking too widely too early.", "Insiderärenden förloras genom att man pratar för brett för tidigt."]),
        L(["Preserve evidence before you confront anyone; insiders know where the logs are.", "Säkra bevisen innan ni konfronterar någon; insiders vet var loggarna finns."]),
        L(["Removing a privileged insider is an operation: every kind of access, prepared, at once.", "Att ta bort en privilegierad insider är en operation: all slags åtkomst, förberett, på en gång."]),
        L(["Logs nobody reads are not a control.", "Loggar som ingen läser är ingen kontroll."])
      ],
      assumptionsVsReality: [
        avr(["A former salesperson took a list.", "En tidigare säljare tog med sig en lista."], ["A trusted administrator exported data every week.", "En betrodd administratör exporterade data varje vecka."], "p2"),
        avr(["It is about a customer list.", "Det handlar om en kundlista."], ["A paid insider also took the pricing engine's code.", "En betald insider tog också prissättningsmotorns kod."], "p4"),
        avr(["One bad apple.", "Ett ruttet äpple."], ["Four others have the same unmonitored access.", "Fyra andra har samma obevakade åtkomst."], "p6")
      ],
      strengthsToLookFor: [
        L(["A small need-to-know team from the start", "Ett litet team på behovsbasis från början"]),
        L(["Preserving logs before interviews", "Att säkra loggar före intervjuer"]),
        L(["Planning the access removal as one coordinated step", "Att planera borttagandet av åtkomst som ett samordnat steg"])
      ],
      commonGaps: [
        L(["Confronting the suspect too early", "Att konfrontera den misstänkte för tidigt"]),
        L(["Forgetting break-glass accounts and keys", "Att glömma nödkonton och nycklar"]),
        L(["Ending with the person instead of the control gap", "Att sluta med personen i stället för luckan i kontrollerna"])
      ],
      suggestedActions: [
        act(["Remove standing administrator access to customer data; grant it just in time.", "Ta bort administratörers stående åtkomst till kunddata; ge den bara vid behov."], "ciso", "high"),
        act(["Send database audit logs to tamper-proof storage and alert on unusual queries.", "Skicka databasens granskningsloggar till manipuleringssäker lagring och larma på ovanliga frågor."], "socLead", "high"),
        act(["Put break-glass accounts under two-person control.", "Lägg nödkonton under tvåpersonskontroll."], "itOps", "medium"),
        act(["Write an insider investigation procedure with HR and legal.", "Skriv en rutin för insiderutredningar tillsammans med HR och juridik."], "hr", "medium")
      ]
    }
  });
})();
