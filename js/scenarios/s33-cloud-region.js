/*
 * s33-cloud-region.js — "The Region Is Gone" (archetype B, disaster recovery).
 *
 * Every cloud service in the primary region fails at once; some suspect an
 * attack → a fire and power failure have taken the provider's whole region
 * down for days, control plane included → the failover plan was never tested
 * and depends on the region that is gone → sign-in and the secondary region
 * both turn out to be problems: identity lives in the dead region and the
 * backups sit outside the EU → reporting a significant disruption → one
 * provider, one region, almost everything.
 */
(function () {
  "use strict";

  const BK = window.BK;
  const { L, q, ch, inj, dec, fac, act, avr, kpi, line, pb, ir, io } = BK.scenarios.h;

  BK.scenarios.register({
    id: "s33-cloud-region",
    version: 1,
    category: "disaster-recovery",
    archetype: "ambiguous-start",
    emblem: "region-down",
    title: L(["The Region Is Gone", "Regionen är borta"]),
    summary: L([
      "Everything in your cloud region stops at once. There is no attacker, only a fire in a building you have never seen. Your recovery plan is about to meet reality for the first time.",
      "Allt i er molnregion stannar på en gång. Det finns ingen angripare, bara en brand i en byggnad ni aldrig har sett. Er återställningsplan är på väg att möta verkligheten för första gången."
    ]),
    learningObjectives: [
      { id: "lo1", text: L(["Decide on failover with incomplete information from a provider", "Besluta om reservdrift med ofullständig information från en leverantör"]), teaser: L(["Waiting or moving", "Att vänta eller flytta"]) },
      { id: "lo2", text: L(["Find the hidden dependencies in a recovery plan", "Hitta de dolda beroendena i en återställningsplan"]), teaser: L(["What the plan forgot", "Vad planen glömde"]) },
      { id: "lo3", text: L(["Balance recovery speed against data protection and contracts", "Väga återställningstakt mot dataskydd och avtal"]), teaser: L(["Fast, but where?", "Snabbt, men var?"]) },
      { id: "lo4", text: L(["Manage concentration risk on a single provider", "Hantera koncentrationsrisk hos en enda leverantör"]), teaser: L(["All the eggs", "Alla äggen"]) }
    ],
    mitre: ["T1499"],
    frameworks: {
      nistCsf: ["GV.SC", "ID.AM", "ID.RA", "PR.IR", "RS.MA", "RS.CO", "RC.RP", "RC.CO"],
      iso27001: ["A.5.19", "A.5.23", "A.5.29", "A.5.30", "A.5.34", "A.7.5", "A.8.13", "A.8.14"]
    },
    minStages: 3,
    maxStages: 6,
    constraints: { startWindow: "business-hours" },
    actor: { types: ["unknown"], motivation: L(["None: a physical failure at the cloud provider", "Ingen: ett fysiskt fel hos molnleverantören"]), capability: "low" },
    variables: {
      services: { min: 6, max: 60, scaleBy: "size" },
      customers: { min: 2000, max: 400000, scaleBy: "size", step: 100 },
      hours: { min: 30, max: 72 }
    },
    roles: ["incidentCommander", "cio", "cloudLead", "itOps", "networkLead", "serviceOwner", "ciso", "dpo", "legal", "comms", "ceo", "supplierManager"],

    groundTruth: {
      rootCause: L([
        "A fire in the electrical room of one of the provider's facilities triggered a power and cooling failure that cascaded across the region. The provider shut the whole region down, including its management services, for {{num.hours}} hours. {{org.name}}'s architecture spread services across zones in that region but treated the region itself as safe. The failover plan had never been tested, relied on the region's own identity and secrets services, and pointed to a backup region outside the EU chosen years earlier for cost.",
        "En brand i elrummet i en av leverantörens anläggningar orsakade ett ström- och kylfel som spred sig över regionen. Leverantören stängde ner hela regionen, inklusive dess administrationstjänster, i {{num.hours}} timmar. {{org.name}}s arkitektur fördelade tjänsterna över zoner i den regionen men behandlade själva regionen som säker. Planen för reservdrift hade aldrig testats, var beroende av regionens egna tjänster för identitet och hemligheter, och pekade på en reservregion utanför EU som valts för flera år sedan av kostnadsskäl."
      ]),
      attackerTimeline: [
        { at: -30, text: L(["Fire in an electrical room at the provider's facility.", "Brand i ett elrum i leverantörens anläggning."]) },
        { at: 0, text: L(["Power and cooling fail across the region.", "Ström och kylning fallerar i hela regionen."]) },
        { at: 120, text: L(["Provider shuts down the region, including management services.", "Leverantören stänger ner regionen, inklusive administrationstjänsterna."]) },
        { at: 2880, text: L(["Region partially restored.", "Regionen delvis återställd."]) }
      ]
    },

    hiddenFacts: [
      { id: "hf-fire", revealStage: "p2", text: L(["An electrical-room fire cascaded into a full regional shutdown, with no restoration estimate.", "En brand i ett elrum spred sig till en fullständig nedstängning av regionen, utan uppskattning av när den återställs."]) },
      { id: "hf-deps", revealStage: "p4", text: L(["Sign-in, secrets and the backup copies depend on the dead region or sit outside the EU.", "Inloggning, hemligheter och säkerhetskopiorna är beroende av den döda regionen eller ligger utanför EU."]) },
      { id: "hf-concentration", revealStage: "p6", text: L(["Nearly every critical service, and the tooling to recover them, runs with one provider in one region.", "Nästan varje kritisk tjänst, och verktygen för att återställa dem, körs hos en leverantör i en region."]) }
    ],

    stages: [
      {
        id: "p1",
        mandatory: true,
        clock: 0,
        title: L(["Everything at once", "Allt på en gång"]),
        narrative: L([
          "{{time.T+0|weekday|cap}}, {{time.T+0|clock}}. Monitoring goes red across the board. {{org.service.primary}}, the customer app, the internal systems: {{num.services}} services stop answering within the same two minutes.\n\nThe cloud provider's status page shows a yellow triangle and the word “investigating”. In the crisis channel, someone asks whether this is the attack everybody has been warning about.",
          "{{time.T+0|weekday|cap}}, klockan {{time.T+0|clock}}. Övervakningen blir röd över hela linjen. {{org.service.primary}}, kundappen, de interna systemen: {{num.services}} tjänster slutar svara inom samma två minuter.\n\nMolnleverantörens statussida visar en gul triangel och ordet ”undersöker”. I krisledningens kanal frågar någon om det här är angreppet som alla har varnat för."
        ]),
        injects: [
          inj("i1-1", 0, "siemAlert", "itOps", "critical", "confirmed", [
            "{{num.services}} services unreachable since {{time.T+0|clock}}. All hosted in the primary region, across all three zones. Management console: timing out.",
            "{{num.services}} tjänster onåbara sedan {{time.T+0|clock}}. Alla ligger i den primära regionen, i alla tre zonerna. Administrationskonsolen: tidsgräns överskriden."
          ], { tests: ["lo1"] }),
          inj("i1-2", 10, "statusPage", "vendor", "medium", "unverified", [
            "We are investigating increased error rates for multiple services in one region. We will provide an update within 60 minutes.",
            "Vi undersöker ökade felfrekvenser för flera tjänster i en region. Vi återkommer med en uppdatering inom 60 minuter."
          ], { headline: ["Investigating: increased error rates", "Undersöker: ökade felfrekvenser"], tests: ["lo1"] }),
          inj("i1-3", 20, "chat", "person.ciso", "medium", "misleading", [
            "“Everything at once across three zones? That's what a coordinated attack looks like. I want the SOC looking for intrusion.”",
            "”Allt på en gång över tre zoner? Det är så ett samordnat angrepp ser ut. Jag vill att SOC letar efter intrång.”"
          ], { optional: true, difficulties: ["intermediate", "advanced", "executive"], facilitatorNote: ["A fair question, but region-wide symptoms point at the provider.", "En rimlig fråga, men symtom i hela regionen pekar på leverantören."], tests: ["lo1"] })
        ],
        charts: [{
          id: "c1-up", type: "line",
          title: L(["Services answering", "Tjänster som svarar"]), unit: L(["services", "tjänster"]),
          caption: L(["Minutes around the failure.", "Minuter kring felet."]),
          data: line(["Services up", "Tjänster uppe"], -20, 30, 5, (x, ctx) => (x < 0 ? ctx.vars.services : 0))
        }],
        questions: {
          technical: [
            q("Is it only your services, or everything in that region?", "Är det bara era tjänster, eller allt i den regionen?", ["cloudLead", "networkLead"]),
            q("What runs outside the primary region today?", "Vad körs utanför den primära regionen i dag?", ["cloudLead"]),
            q("Where is your failover plan, and when was it last used?", "Var finns er plan för reservdrift, och när användes den senast?", ["itOps", "cloudLead"])
          ],
          executive: [
            q("Who decides whether to wait or to fail over?", "Vem bestämmer om ni ska vänta eller gå över till reservdrift?", ["incidentCommander", "cio"]),
            q("What do you tell customers in the first hour?", "Vad säger ni till kunderna under den första timmen?", ["comms", "serviceOwner"]),
            q("Is this a security incident until proven otherwise?", "Är det här en säkerhetsincident tills motsatsen är bevisad?", ["ciso", "incidentCommander"])
          ]
        },
        challenges: [ch("Your own status page is hosted in the same region and is also down.", "Er egen statussida ligger i samma region och är också nere.")],
        decision: dec("d1", "incidentCommander", ["What do you do in the first hour?", "Vad gör ni under den första timmen?"], [
          ["Confirm with the provider and peers whether it is regional, start preparing failover, and tell customers you know.", "Bekräfta med leverantören och andra om det är regionalt, börja förbereda reservdrift och berätta för kunderna att ni vet."],
          ["Treat it as an attack and isolate everything.", "Behandla det som ett angrepp och isolera allt."],
          ["Wait for the provider's 60-minute update: preparing failover on a guess costs money and people you may need later.", "Vänta på leverantörens uppdatering om 60 minuter: att förbereda omkoppling på en gissning kostar pengar och folk som ni kan behöva senare."]
        ], {
          knowns: [["Everything in one region failed at once.", "Allt i en region fallerade på en gång."]],
          uncertainties: [["The cause, and how long it will last.", "Orsaken, och hur länge det varar."]],
          tradeoffs: {
            operational: ["Preparing failover takes people away from diagnosis.", "Att förbereda reservdrift tar folk från felsökningen."],
            security: ["Dismissing an attack too early is a risk; so is isolating a failure.", "Att avfärda ett angrepp för tidigt är en risk; det är också att isolera ett fel."],
            legal: ["Customer contracts promise availability you are not meeting.", "Kundavtalen lovar en tillgänglighet som ni inte levererar."],
            reputational: ["Silence in the first hour is noticed.", "Tystnad under den första timmen märks."]
          },
          evaluation: [["Checks the scope fast and prepares to act without waiting", "Kontrollerar omfattningen snabbt och förbereder sig på att agera utan att vänta"]],
          interrupts: [
            ir("i1", { chosen: "A" }, ["Preparing in the dark", "Förberedelser i blindo"], [
              io(["Peers confirm it", "Andra bekräftar"], ["Contacts at three other companies confirm they lost everything in the same region at the same minute. The room relaxes a little: it is not just you.", "Kontakter på tre andra företag bekräftar att de förlorade allt i samma region samma minut. Rummet slappnar av en aning: det är inte bara ni."], ["Other companies in the same region lost everything at the same minute.", "Andra företag i samma region förlorade allt samma minut."]),
              io(["Quoted in the press", "Citerade i pressen"], ["A trade journalist quotes your customer message as the first confirmation of a major outage, naming you as the source. {{person.ceo.name}} asks why you spoke before the provider did.", "En branschjournalist citerar ert kundmeddelande som den första bekräftelsen på ett stort avbrott, med er som källa. {{person.ceo.name}} frågar varför ni gick ut före leverantören."], ["Your customer message was the first public confirmation of the outage.", "Ert kundmeddelande var den första offentliga bekräftelsen av avbrottet."], { meters: { media: 1 } }),
              io(["Mixed signals", "Blandade signaler"], ["One peer in the same region says its services are fine, though it runs little there. Your engineers wonder aloud whether the problem is in your own setup after all.", "Ett företag i samma region säger att dess tjänster fungerar, även om det kör lite där. Era tekniker undrar högt om problemet trots allt ligger i er egen miljö."], ["One company in the region reports no problems; it runs little there.", "Ett företag i regionen rapporterar inga problem; det kör lite där."])
            ]),
            ir("i2", { notChosen: "A" }, ["Nobody is preparing", "Ingen förbereder"], [
              io(["The quiet seems fine", "Tystnaden verkar fungera"], ["Support reports fewer calls than feared. Many customers seem to assume a wider internet problem rather than something on your side.", "Supporten rapporterar färre samtal än befarat. Många kunder verkar tro att det är ett större internetproblem snarare än något hos er."], ["Many customers assume a wider internet problem, not you.", "Många kunder tror att det är ett större internetproblem, inte ni."]),
              io(["The largest customer posts", "Den största kunden går ut"], ["Your largest customer posts publicly that its service is down and it has heard nothing from you. Other customers start replying under the post.", "Er största kund skriver offentligt att dess tjänst ligger nere och att den inte har hört något från er. Andra kunder börjar svara under inlägget."], ["Your largest customer said publicly it heard nothing from you.", "Er största kund har sagt offentligt att den inte har hört något från er."], { reopen: true, meters: { trust: -1 } }),
              io(["The SOC finds nothing", "SOC hittar ingenting"], ["The SOC's first sweep finds no sign of intrusion on the systems it can reach. But it cannot see inside the cloud services at all, so it cannot rule anything out.", "SOC:s första genomsökning hittar inga tecken på intrång i de system som går att nå. Men det går inte att se in i molntjänsterna alls, så inget kan uteslutas."], ["The SOC's first sweep found nothing, but could not inspect the cloud services.", "SOC:s första genomsökning hittade inget, men kunde inte granska molntjänsterna."])
            ]),
            ir("i3", { chosen: "A" }, ["Spinning up the secondary region", "Den sekundära regionen startas"], [
              io(["It starts at once", "Det startar direkt"], ["A test machine in the secondary region starts within minutes of the request. {{person.cloudLead.name}} reports that the way out looks open.", "En testmaskin i den sekundära regionen startar inom några minuter. {{person.cloudLead.name}} rapporterar att vägen ut ser öppen ut."], ["A test machine started in the secondary region within minutes.", "En testmaskin startade i den sekundära regionen inom några minuter."]),
              io(["The quota is too small", "Kvoten är för liten"], ["Your account may only run a fraction of your services in the secondary region. Raising the limit needs the provider's support, whose queue is in the hundreds.", "Ert konto får bara köra en bråkdel av era tjänster i den sekundära regionen. För att höja gränsen krävs leverantörens support, där kön är flera hundra lång."], ["Your quota in the secondary region covers only a fraction of your services.", "Er kvot i den sekundära regionen räcker bara till en bråkdel av tjänsterna."], { reopen: true }),
              io(["Others got there first", "Andra hann före"], ["New machines in the secondary region now take far longer to start than usual. Other companies seem to have had the same idea at the same time.", "Nya maskiner i den sekundära regionen tar nu mycket längre tid att starta än vanligt. Andra företag verkar ha fått samma idé samtidigt."], ["Starting machines in the secondary region has slowed sharply.", "Det har blivit mycket långsammare att starta maskiner i den sekundära regionen."])
            ]),
            ir("i4", { chosen: "A" }, ["After the customer message", "Efter kundmeddelandet"], [
              io(["Thanks pour in", "Tacken strömmar in"], ["Dozens of customers reply to thank you for saying something so early. {{person.comms.name}} calls it the best response to an outage message they have seen.", "Dussintals kunder svarar och tackar för att ni sa något så tidigt. {{person.comms.name}} säger att det är det bästa gensvar på ett driftmeddelande som hen har sett."], ["Customers thanked you for speaking early.", "Kunderna tackade er för att ni gick ut tidigt."]),
              io(["A fake copy", "En falsk kopia"], ["A copy of your message is circulating with a link to a fake “status page” that asks customers to log in. Several have already forwarded it to support.", "En kopia av ert meddelande sprids med en länk till en falsk ”statussida” som ber kunderna logga in. Flera har redan vidarebefordrat den till supporten."], ["A fake copy of your message with a phishing link is circulating.", "En falsk kopia av ert meddelande med en nätfiskelänk sprids."], { meters: { trust: -1 } }),
              io(["An admission?", "Ett medgivande?"], ["{{person.legal.name}} reads the message twice and warns that it may count as formal notice that you have breached your service levels. Some contracts start counting service credits from that moment.", "{{person.legal.name}} läser meddelandet två gånger och varnar för att det kan räknas som ett formellt besked om att ni har brutit mot servicenivåerna. Vissa avtal börjar räkna kreditering från den stunden."], ["Legal warns your message may count as formal notice of a breach.", "Juridik varnar för att ert meddelande kan räknas som formellt besked om avtalsbrott."])
            ]),
            ir("i5", { chosen: "B" }, ["The isolation holds", "Isoleringen håller"], [
              io(["Probes blocked", "Försök blockerade"], ["The firewall logs show inbound probes being blocked since the isolation. The SOC cannot yet tell them apart from ordinary internet noise, but it feels like proof that you acted in time.", "Brandväggens loggar visar inkommande försök som blockeras sedan isoleringen. SOC kan ännu inte skilja dem från vanligt brus på internet, men det känns som ett bevis på att ni agerade i tid."], ["The isolation blocked inbound probes the SOC cannot yet explain.", "Isoleringen blockerade inkommande försök som SOC ännu inte kan förklara."]),
              io(["On-call cut off", "Jouren avskuren"], ["The isolation also cut the remote access your on-call engineers use from home. The people who know the cloud setup best can no longer reach anything.", "Isoleringen kapade också fjärråtkomsten som era jourtekniker använder hemifrån. De som kan molnmiljön bäst når inte längre något."], ["The isolation cut off on-call engineers working from home.", "Isoleringen skar av jourteknikerna som arbetar hemifrån."], { reopen: true }),
              io(["The forensic firm", "Utredningsfirman"], ["Your incident response retainer has been activated on the attack declaration. The firm's team is on its way, billing by the hour, and asking for cloud logs you cannot reach.", "Ert avtal om incidenthjälp har aktiverats på grund av beslutet om angrepp. Firmans team är på väg, debiterar per timme och ber om molnloggar som ni inte kommer åt."], ["An outside forensic firm has been engaged and is billing by the hour.", "En extern utredningsfirma har anlitats och debiterar per timme."])
            ]),
            ir("i6", { chosen: "B" }, ["An attack, in-house", "Ett angrepp, internt"], [
              io(["Staff stand by", "Personalen avvaktar"], ["Staff follow the instruction to stay off the network without complaint. The office is calm, and the crisis team feels it has the company under control.", "Personalen följer uppmaningen att hålla sig borta från nätverket utan att klaga. Kontoret är lugnt, och krisledningen känner att den har kontroll över företaget."], ["Staff have been told to stay off the network.", "Personalen har uppmanats att hålla sig borta från nätverket."]),
              io(["The word leaks", "Ordet läcker ut"], ["An internal message saying you are under cyber attack has been posted on social media by an employee's relative. A local reporter asks for comment.", "Ett internt meddelande om att ni är utsatta för ett cyberangrepp har lagts ut på sociala medier av en anställds släkting. En lokal reporter ber om en kommentar."], ["Word that you are under cyber attack has leaked publicly.", "Uppgiften att ni är utsatta för ett cyberangrepp har läckt ut."], { meters: { media: 1 } }),
              io(["Hourly calls with the chair", "Samtal med ordföranden varje timme"], ["The board chair has heard “attack” and wants a personal briefing every hour, starting now. Someone from the crisis team must prepare and take each call.", "Styrelseordföranden har hört ”angrepp” och vill ha en personlig genomgång varje timme, med början nu. Någon i krisledningen måste förbereda och ta varje samtal."], ["The board chair wants hourly briefings on the attack.", "Styrelseordföranden vill ha genomgångar om angreppet varje timme."])
            ]),
            ir("i7", { chosen: "C" }, ["Waiting for the update", "I väntan på uppdateringen"], [
              io(["A flicker of life", "Ett livstecken"], ["Two minor services answer again for a few minutes, then go dark. Someone in the room says it must be nearly over.", "Två mindre tjänster svarar igen i några minuter och slocknar sedan. Någon i rummet säger att det måste vara nästan över."], ["Two minor services answered briefly, then went dark again.", "Två mindre tjänster svarade en kort stund och slocknade sedan igen."]),
              io(["The update is late", "Uppdateringen dröjer"], ["The sixty minutes pass. The status page now says only “next update delayed”. You have waited an hour for a message that has not come.", "De sextio minuterna går. Statussidan säger nu bara ”nästa uppdatering försenad”. Ni har väntat en timme på ett besked som inte har kommit."], ["The provider missed its own promised update time.", "Leverantören höll inte sin egen utlovade tid för uppdatering."], { reopen: true }),
              io(["Rumours", "Rykten"], ["The industry chat fills with rumours: one says the region will be back in minutes, another says days. Nobody can source either.", "Branschchatten fylls av rykten: ett säger att regionen är tillbaka om några minuter, ett annat säger dagar. Ingen kan belägga något av dem."], ["Rumours about the outage's length range from minutes to days.", "Ryktena om avbrottets längd varierar från minuter till dagar."])
            ]),
            ir("i8", { chosen: "C" }, ["The cost of the hour", "Vad timmen kostar"], [
              io(["A rested team", "Ett utvilat team"], ["With nothing to prepare, half the cloud team is sent for food and a break. They come back fresh, and {{person.cloudLead.name}} calls it the right call.", "Eftersom det inte finns något att förbereda skickas halva molnteamet i väg för att äta och vila. De kommer tillbaka pigga, och {{person.cloudLead.name}} kallar det ett klokt beslut."], ["Half the cloud team took a break while you waited.", "Halva molnteamet tog en paus medan ni väntade."]),
              io(["Off on a flight", "I väg på ett flyg"], ["Told that nothing was happening yet, the engineer who knows the secondary region best has boarded a flight and will be unreachable for hours.", "Teknikern som kan den sekundära regionen bäst fick höra att inget hände ännu, har gått ombord på ett flyg och går inte att nå på flera timmar."], ["The engineer who knows the secondary region best is in the air for hours.", "Teknikern som kan den sekundära regionen bäst sitter på ett flyg i flera timmar."], { reopen: true }),
              io(["A customer moves on", "En kund går vidare"], ["A major customer, hearing nothing new, starts moving its daily work to a competitor's service “for the time being”.", "En stor kund som inte har hört något nytt börjar flytta sitt dagliga arbete till en konkurrents tjänst ”tills vidare”."], ["A major customer has started using a competitor for the time being.", "En stor kund har börjat använda en konkurrent tills vidare."], { meters: { trust: -1 } })
            ])
          ],
          pushback: {
            A: [
              pb(["Attack still on the table", "Angreppet är inte avskrivet"], ["{{person.ciso.name}} objects to preparing failover: if this is an intrusion, you may be copying a compromised setup into your only clean region. The SOC has not ruled anything out yet. Do you keep preparing, or pause until the attack question is answered?", "{{person.ciso.name}} invänder mot att förbereda reservdrift: om det är ett intrång kan ni kopiera en komprometterad miljö till er enda rena region. SOC har inte uteslutit något ännu. Fortsätter ni förbereda, eller pausar ni tills frågan om angrepp är besvarad?"]),
              pb(["Customers want more", "Kunderna vill veta mer"], ["Within minutes of your message, customers reply asking how long it will last and whether their data is safe. You have no answer to either. Do you promise a time for the next update that you may not be able to keep?", "Inom några minuter efter ert meddelande svarar kunderna och frågar hur länge det varar och om deras data är säker. Ni har inget svar på någon av frågorna. Lovar ni en tid för nästa uppdatering som ni kanske inte kan hålla?"]),
              pb(["Nobody confirms anything", "Ingen bekräftar något"], ["The provider's support line has a queue of hundreds and your account manager does not answer. Without confirmation, you are preparing failover on your own reading of a status page. How long do you wait for confirmation before you act on it anyway?", "Leverantörens supportlinje har en kö på hundratals och er kundansvarige svarar inte. Utan bekräftelse förbereder ni reservdrift utifrån er egen tolkning av en statussida. Hur länge väntar ni på en bekräftelse innan ni agerar ändå?"])
            ],
            B: [
              pb(["Isolating what is already off", "Isolera det som redan är nere"], ["The cloud services are already unreachable. Isolating everything mostly cuts what still works: the office network and the links to the secondary region you may need. Have you just closed your own way out?", "Molntjänsterna är redan onåbara. Att isolera allt kapar mest det som fortfarande fungerar: kontorsnätet och förbindelserna till den sekundära region som ni kan behöva. Har ni just stängt er egen väg ut?"]),
              pb(["Others have it too", "Andra har samma sak"], ["In an industry chat, three other companies report the same outage in the same region at the same minute. An attack that hits them all across three zones at once seems unlikely. Do you lift the isolation, and who says out loud that the call was wrong?", "I en branschchatt rapporterar tre andra företag samma avbrott i samma region samma minut. Ett angrepp som slår mot alla över tre zoner samtidigt verkar osannolikt. Häver ni isoleringen, och vem säger högt att beslutet var fel?"]),
              pb(["“We are under attack”", "”Vi är under angrepp”"], ["{{person.comms.name}} has drafted a statement that you are responding to a cyber attack. Customers will read that as a breach of their data. Do you publish it on what you know now, or say nothing while everything is down?", "{{person.comms.name}} har skrivit ett utkast om att ni hanterar ett cyberangrepp. Kunderna kommer att läsa det som ett intrång i deras data. Publicerar ni det på det ni vet nu, eller säger ni ingenting medan allt ligger nere?"])
            ],
            C: [
              pb(["An hour of silence", "En timme av tystnad"], ["Support lines are flooded, and the head of IT at your largest customer has called {{person.ceo.name}} directly. Your own status page is down. What do you tell them while you wait for someone else's update?", "Supportlinjerna är överbelastade och IT-chefen hos er största kund har ringt {{person.ceo.name}} direkt. Er egen statussida ligger nere. Vad säger ni till dem medan ni väntar på någon annans uppdatering?"]),
              pb(["The update says nothing", "Uppdateringen säger ingenting"], ["The provider's update arrives on time: “We continue to investigate.” No cause, no estimate. You have spent an hour and know nothing more than when you started. Do you wait for the next one?", "Leverantörens uppdatering kommer i tid: ”Vi fortsätter att undersöka.” Ingen orsak, ingen uppskattning. Ni har lagt en timme och vet inte mer än när ni började. Väntar ni på nästa?"]),
              pb(["The team starts anyway", "Teamet börjar ändå"], ["{{person.cloudLead.name}}'s engineers have quietly started copying configuration to the secondary region, because “someone has to”. It is exactly the cost you decided not to take. Do you stop them, or admit the waiting was the wrong call?", "{{person.cloudLead.name}}s tekniker har i tysthet börjat kopiera konfiguration till den sekundära regionen, eftersom ”någon måste”. Det är precis den kostnad ni bestämde er för att inte ta. Stoppar ni dem, eller medger ni att väntan var fel beslut?"])
            ]
          }
        }),
        facilitator: fac(
          ["Region-wide symptoms usually mean the provider. The value is in preparing failover early.", "Symtom i hela regionen betyder oftast leverantören. Värdet ligger i att förbereda reservdriften tidigt."],
          ["Confirm scope, prepare failover in parallel, early customer message.", "Bekräfta omfattningen, förbered reservdrift parallellt, tidigt meddelande till kunderna."],
          [["Ask: what do other companies in the same region see?", "Fråga: vad ser andra företag i samma region?"]]
        )
      },
      {
        id: "p2",
        mandatory: true,
        clock: 120,
        title: L(["A fire", "En brand"]),
        twist: L(["The provider confirms a fire and power failure that has forced a shutdown of the whole region, management services included. There is no estimate. Their message says “at least 24 hours”.", "Leverantören bekräftar en brand och ett strömavbrott som tvingat fram en nedstängning av hela regionen, administrationstjänsterna inräknade. Det finns ingen uppskattning. Deras meddelande säger ”minst 24 timmar”."]),
        twistKind: "cause",
        branches: [
          { when: { decision: "d1", option: "A" }, narrativeAppend: { en: "Because you told customers early that you knew of the outage, they now expect hourly updates you cannot yet give.", sv: "Eftersom ni tidigt berättade för kunderna att ni kände till avbrottet förväntar de sig nu uppdateringar varje timme som ni ännu inte kan ge." } }
        ],
        assumptionChallenged: L(["Three zones mean we cannot lose everything.", "Tre zoner betyder att vi inte kan förlora allt."]),
        reveals: ["hf-fire"],
        narrative: L([
          "{{time.T+120|clock}}. The provider's update is short and sober. Its engineers are not allowed into the building until the fire service gives the all-clear.\n\nYour architecture was built across three zones so that no single failure could take everything down. The design assumed zones fail one at a time. Nobody planned for the region itself to stop.",
          "Klockan {{time.T+120|clock}}. Leverantörens uppdatering är kort och saklig. Dess tekniker får inte gå in i byggnaden förrän räddningstjänsten har gett klartecken.\n\nEr arkitektur byggdes över tre zoner så att inget enskilt fel skulle kunna slå ut allt. Designen förutsatte att zoner fallerar en i taget. Ingen planerade för att själva regionen skulle stanna."
        ]),
        injects: [
          inj("i2-1", 120, "statusPage", "vendor", "critical", "confirmed", [
            "A fire in a facility has caused a loss of power and cooling. As a precaution, all services in the region, including management services, are shut down. We expect this to last at least 24 hours.",
            "En brand i en anläggning har orsakat förlust av ström och kylning. Som en försiktighetsåtgärd är alla tjänster i regionen, inklusive administrationstjänster, nedstängda. Vi räknar med att det varar minst 24 timmar."
          ], { headline: ["Major outage: regional shutdown", "Stort avbrott: regional nedstängning"], reveals: ["hf-fire"], tests: ["lo1"] })
        ],
        questions: {
          technical: [
            q("Can you fail over without the region's management console?", "Kan ni gå över till reservdrift utan regionens administrationskonsol?", ["cloudLead"]),
            q("How old is the newest copy of your data outside the region?", "Hur gammal är den nyaste kopian av er data utanför regionen?", ["itOps", "cloudLead"]),
            q("Did preparing failover in the first hour save time now?", "Sparade förberedelserna för reservdrift under den första timmen tid nu?", ["cloudLead"], "d1")
          ],
          executive: [
            q("Is 24 hours or more acceptable, or do you move?", "Är 24 timmar eller mer acceptabelt, eller flyttar ni?", ["cio", "ceo"]),
            q("What does it cost to fail over and then fail back?", "Vad kostar det att gå över till reservdrift och sedan tillbaka?", ["cio"]),
            q("If you had treated it as an attack, what would you have isolated for nothing?", "Om ni hade behandlat det som ett angrepp, vad hade ni isolerat i onödan?", ["ciso"], "d1")
          ]
        },
        challenges: [ch("The provider's “24 hours” has an asterisk: “subject to fire service assessment”.", "Leverantörens ”24 timmar” har en asterisk: ”förutsatt räddningstjänstens bedömning”.")],
        decision: dec("d2", "cio", ["Do you fail over?", "Går ni över till reservdrift?"], [
          ["Fail over the most critical services now, in priority order, and accept the cost.", "Gå över till reservdrift för de mest kritiska tjänsterna nu, i prioritetsordning, och acceptera kostnaden."],
          ["Wait 24 hours for the provider before deciding.", "Vänta 24 timmar på leverantören innan ni bestämmer er."],
          ["Fail over everything at once.", "Gå över till reservdrift för allt på en gång."]
        ], {
          knowns: [["The region is down for at least a day, with no firm estimate.", "Regionen ligger nere minst ett dygn, utan säker uppskattning."]],
          uncertainties: [["Whether the failover plan works at all.", "Om planen för reservdrift fungerar över huvud taget."]],
          tradeoffs: {
            operational: ["Failover may lose the last hours of data.", "Reservdriften kan förlora de sista timmarnas data."],
            security: ["A rushed failover may skip controls.", "En forcerad reservdrift kan hoppa över kontroller."],
            legal: ["Every hour down eats into contracted availability.", "Varje timme nere äter av avtalad tillgänglighet."],
            reputational: ["Customers compare you to competitors who are back.", "Kunderna jämför er med konkurrenter som är igång igen."]
          },
          evaluation: [["Moves the most critical services first instead of waiting for certainty", "Flyttar de mest kritiska tjänsterna först i stället för att vänta på visshet"]],
          interrupts: [
            ir("i1", { chosen: "A" }, ["The failover begins", "Reservdriften börjar"], [
              io(["The copy checks out", "Kopian håller"], ["The newest data copy outside the region is complete and readable. The team is buoyed: on paper, the first critical service could be running by evening.", "Den nyaste kopian av datan utanför regionen är komplett och läsbar. Teamet får nytt mod: på papperet kan den första kritiska tjänsten vara igång till kvällen."], ["The data copy outside the region checked out complete and readable.", "Kopian av datan utanför regionen visade sig vara komplett och läsbar."]),
              io(["The order is disputed", "Ordningen ifrågasätts"], ["Two service owners escalate to {{person.ceo.name}}, each insisting their service goes first. Work stops while the order is argued over.", "Två tjänsteägare går till {{person.ceo.name}}, och båda kräver att deras tjänst ska gå först. Arbetet står still medan ordningen diskuteras."], ["The failover order has been escalated to the CEO and is disputed.", "Ordningen för reservdriften har lyfts till vd och är omstridd."], { reopen: true }),
              io(["The bill arrives", "Notan kommer"], ["Finance reports that running in two regions is on track to use up the quarter's cloud budget within days. Nobody has said whether that is acceptable.", "Ekonomi rapporterar att driften i två regioner är på väg att förbruka kvartalets molnbudget inom några dagar. Ingen har sagt om det är acceptabelt."], ["Running in two regions is eating the quarter's cloud budget.", "Driften i två regioner äter upp kvartalets molnbudget."])
            ]),
            ir("i2", { notChosen: "A" }, ["The critical service is still dark", "Den kritiska tjänsten är fortfarande mörk"], [
              io(["Formal notice", "Formellt meddelande"], ["Your largest customer sends formal notice that the outage of {{org.service.primary}} has breached the service level, starting the clock on its right to terminate.", "Er största kund skickar ett formellt meddelande om att avbrottet i {{org.service.primary}} bryter mot servicenivån, vilket startar klockan för kundens rätt att säga upp avtalet."], ["Your largest customer has formally started its termination clock.", "Er största kund har formellt startat klockan för uppsägning."], { reopen: true, meters: { trust: -1 } }),
              io(["Competitors are back", "Konkurrenterna är tillbaka"], ["Two competitors hit by the same outage announce that their core services are running again from elsewhere. Your customers forward the announcements to you.", "Två konkurrenter som drabbats av samma avbrott meddelar att deras kärntjänster är igång igen från annat håll. Era kunder vidarebefordrar meddelandena till er."], ["Two competitors have restored their core services elsewhere.", "Två konkurrenter har återställt sina kärntjänster på annat håll."], { meters: { media: 1 } }),
              io(["An informal hint", "En informell antydan"], ["Your account manager says, off the record, that the fire is out and engineers might get in tonight. Nothing is in writing, and the status page has not changed.", "Er kundansvarige säger, inofficiellt, att branden är släckt och att teknikerna kanske kommer in i kväll. Inget finns på papper, och statussidan har inte ändrats."], ["The provider hinted unofficially at access tonight; nothing is in writing.", "Leverantören antydde inofficiellt tillträde i kväll; inget finns på papper."])
            ]),
            ir("i3", { chosen: "A" }, ["Pulling people in", "Folk dras in"], [
              io(["Volunteers arrive", "Frivilliga kommer"], ["Off-duty engineers volunteer to help with the failover, and the room fills up. It feels as if the whole company has rallied behind the decision.", "Lediga tekniker anmäler sig frivilligt för att hjälpa till med reservdriften, och rummet fylls. Det känns som om hela företaget har slutit upp bakom beslutet."], ["Off-duty engineers have volunteered for the failover.", "Lediga tekniker har anmält sig frivilligt till reservdriften."]),
              io(["Nobody watches the provider", "Ingen bevakar leverantören"], ["With everyone on the failover, nobody is following the provider's updates or the SOC's open questions. Two status updates went unread for an hour.", "När alla arbetar med reservdriften följer ingen leverantörens uppdateringar eller SOC:s öppna frågor. Två statusuppdateringar blev olästa i en timme."], ["Provider updates went unread for an hour during the failover rush.", "Leverantörens uppdateringar blev olästa i en timme under reservdriften."], { reopen: true }),
              io(["Working-time limits", "Arbetstidsgränser"], ["HR points out that several people on the failover have already passed their working-time limits for the day, and wants a shift plan before anyone works through the night.", "HR påpekar att flera i reservdriften redan har passerat dagens arbetstidsgränser och vill ha en skiftplan innan någon arbetar hela natten."], ["HR has flagged working-time limits for the failover team.", "HR har flaggat arbetstidsgränser för teamet i reservdriften."])
            ]),
            ir("i4", { chosen: "A" }, ["The provider's view", "Leverantörens syn"], [
              io(["The provider approves", "Leverantören instämmer"], ["Your account manager says failing over the critical services now is exactly what they would advise. It is the first clear signal from the provider all day.", "Er kundansvarige säger att reservdrift för de kritiska tjänsterna nu är precis vad leverantören skulle råda er till. Det är dagens första tydliga signal från leverantören."], ["Your account manager endorsed failing over now.", "Er kundansvarige ställde sig bakom reservdrift nu."]),
              io(["Outside the credits", "Utanför krediteringen"], ["The provider confirms that the cost of running in a second region falls outside any service credit it will offer. Whatever the failover costs is yours alone.", "Leverantören bekräftar att kostnaden för drift i en andra region inte omfattas av någon kreditering. Vad reservdriften än kostar står ni för själva."], ["Failover costs fall outside the provider's service credits.", "Kostnaderna för reservdriften omfattas inte av leverantörens kreditering."]),
              io(["Asked to hold off", "Ombedda att vänta"], ["The provider asks its largest customers to delay moving into the secondary region to protect capacity there. It is a request, not a rule, and you are on the list.", "Leverantören ber sina största kunder att vänta med att flytta in i den sekundära regionen för att skydda kapaciteten där. Det är en begäran, inte en regel, och ni står på listan."], ["The provider asked large customers to delay moving to the secondary region.", "Leverantören bad stora kunder att vänta med att flytta till den sekundära regionen."], { reopen: true })
            ]),
            ir("i5", { chosen: "B" }, ["A day of waiting", "Ett dygns väntan"], [
              io(["Small customers are patient", "Små kunder har tålamod"], ["Many smaller customers reply that a day without service is manageable. Support's tone lightens, and waiting starts to look sensible.", "Många mindre kunder svarar att ett dygn utan tjänsten går att hantera. Tonen i supporten blir lättare, och väntan börjar se förnuftig ut."], ["Many smaller customers say a day without service is manageable.", "Många mindre kunder säger att ett dygn utan tjänsten går att hantera."]),
              io(["On the list", "På listan"], ["A trade outlet publishes a list of companies still fully down after the outage. You are on it, near the top.", "En branschtidning publicerar en lista över företag som fortfarande ligger helt nere efter avbrottet. Ni finns med, nära toppen."], ["A trade outlet lists you among companies still fully down.", "En branschtidning listar er bland företagen som fortfarande ligger helt nere."], { meters: { media: 1 } }),
              io(["In writing, please", "Skriftligt, tack"], ["The board chair asks for the decision to wait in writing, with the reasoning and the name of whoever made it, before the end of the day.", "Styrelseordföranden vill ha beslutet att vänta skriftligt, med motivering och namnet på den som fattade det, före dagens slut."], ["The board chair wants the waiting decision in writing, with a name.", "Styrelseordföranden vill ha beslutet att vänta skriftligt, med namn."])
            ]),
            ir("i6", { chosen: "B" }, ["The business improvises", "Verksamheten improviserar"], [
              io(["Teams cope", "Teamen klarar sig"], ["Sales and support switch to phones and spreadsheets. It is clumsy, but customers are being answered, and nobody is asking for the failover any more.", "Försäljning och support går över till telefon och kalkylark. Det är klumpigt, men kunderna får svar, och ingen frågar längre efter reservdriften."], ["Teams are coping with phones and spreadsheets for now.", "Teamen klarar sig med telefon och kalkylark tills vidare."]),
              io(["Unapproved tools", "Ej godkända verktyg"], ["Several departments have signed up for free online tools to keep working, and are pasting customer details into them. Nobody knows where those services keep the data.", "Flera avdelningar har skaffat gratisverktyg på nätet för att kunna fortsätta arbeta och klistrar in kunduppgifter i dem. Ingen vet var de tjänsterna lagrar datan."], ["Some departments are putting customer data into unapproved online tools.", "En del avdelningar lägger in kunddata i ej godkända verktyg på nätet."]),
              io(["The insurer asks", "Försäkringsbolaget frågar"], ["Your insurer reminds you that the business interruption cover expects reasonable steps to limit the loss, and asks what you are doing besides waiting.", "Ert försäkringsbolag påminner om att avbrottsförsäkringen förutsätter rimliga åtgärder för att begränsa förlusten, och frågar vad ni gör förutom att vänta."], ["Your insurer asked what you are doing to limit the loss besides waiting.", "Försäkringsbolaget frågade vad ni gör för att begränsa förlusten förutom att vänta."], { reopen: true })
            ]),
            ir("i7", { chosen: "C" }, ["Everything moving", "Allt i rörelse"], [
              io(["Momentum", "Fart framåt"], ["The chat fills with progress reports from every team at once. For an hour, it feels as if the whole estate will be back by evening.", "Chatten fylls av lägesrapporter från alla team samtidigt. I en timme känns det som om hela miljön är tillbaka till kvällen."], ["Every team reported quick early progress.", "Alla team rapporterade snabba framsteg i början."]),
              io(["Out of order", "I fel ordning"], ["Services start before the databases they need and fail loudly, retrying in loops that clog the queue for everything else.", "Tjänster startar före databaserna de behöver och fallerar högljutt, med nya försök i slingor som täpper till kön för allt annat."], ["Services started before their databases and are failing in loops.", "Tjänster startade före sina databaser och fallerar i slingor."], { reopen: true }),
              io(["Test systems came too", "Testmiljöerna följde med"], ["Moving everything also moved the test environments, which hold copies of real customer data behind much weaker access controls than production.", "När allt flyttades följde även testmiljöerna med, med kopior av riktig kunddata bakom mycket svagare åtkomstskydd än i produktionen."], ["Test environments with real customer data were moved with weak access controls.", "Testmiljöer med riktig kunddata flyttades med svagt åtkomstskydd."])
            ]),
            ir("i8", { chosen: "C" }, ["Surprises at scale", "Överraskningar i stor skala"], [
              io(["An engineer assigned", "En tekniker tilldelas"], ["The provider notices your mass move and assigns a named engineer to help. It feels like being taken seriously at last.", "Leverantören märker er stora flytt och tilldelar er en namngiven tekniker som hjälp. Det känns som att äntligen bli tagen på allvar."], ["The provider assigned a named engineer to your failover.", "Leverantören har tilldelat er en namngiven tekniker för reservdriften."]),
              io(["Account frozen", "Kontot fryst"], ["The provider's automated fraud checks flag the sudden surge in spending and freeze new resources on your account until someone verifies it.", "Leverantörens automatiska bedrägerikontroller flaggar den plötsliga kostnadsökningen och fryser nya resurser på ert konto tills någon har verifierat det."], ["The provider froze new resources on your account pending a check.", "Leverantören frös nya resurser på ert konto i väntan på en kontroll."], { reopen: true }),
              io(["Licences refuse", "Licenserna vägrar"], ["Several bought-in products will not start in the secondary region: their licences are tied to machines in the region that is down.", "Flera inköpta produkter startar inte i den sekundära regionen: deras licenser är knutna till maskiner i regionen som ligger nere."], ["Some licensed software will not start in the secondary region.", "En del licensierad programvara startar inte i den sekundära regionen."])
            ])
          ],
          pushback: {
            A: [
              pb(["Whose service is critical?", "Vems tjänst är kritisk?"], ["Within minutes, service owners are arguing over the order. The customer app is what customers see; finance says invoicing cannot stop. There is no agreed priority list. Who ranks the services, and on what basis, right now?", "Inom några minuter grälar tjänsteägarna om ordningen. Kundappen är det kunderna ser; ekonomi säger att faktureringen inte får stanna. Det finns ingen överenskommen prioritetslista. Vem rangordnar tjänsterna, och på vilka grunder, just nu?"]),
              pb(["The last hours are lost", "De sista timmarna går förlorade"], ["The newest copy outside the region is several hours old. Failing over means customers lose their latest orders and changes, and when the region returns you will have two versions of the truth. Is being up sooner worth losing that data?", "Den nyaste kopian utanför regionen är flera timmar gammal. Reservdrift innebär att kunderna förlorar sina senaste beställningar och ändringar, och när regionen kommer tillbaka har ni två versioner av sanningen. Är det värt att förlora den datan för att vara uppe tidigare?"]),
              pb(["“Maybe this evening”", "”Kanske i kväll”"], ["An hour into the failover, your account manager calls: unofficially, the fire is out and engineers hope to get in this evening. Nothing is in writing. Do you halt an expensive failover on an informal hint?", "En timme in i reservdriften ringer er kundansvarige: inofficiellt är branden släckt och teknikerna hoppas komma in i kväll. Inget finns på papper. Avbryter ni en dyr reservdrift på grund av en informell antydan?"])
            ],
            B: [
              pb(["The estimate disappears", "Uppskattningen försvinner"], ["The provider's next update no longer mentions 24 hours. It now says “no estimate at this time”. Your decision was built on a number that has just been withdrawn. Do you keep waiting, and until when?", "Leverantörens nästa uppdatering nämner inte längre 24 timmar. Nu står det ”ingen uppskattning för närvarande”. Ert beslut byggde på en siffra som just dragits tillbaka. Fortsätter ni vänta, och i så fall hur länge?"]),
              pb(["The largest customer asks", "Den största kunden frågar"], ["Your largest customer's procurement team calls: their contract allows them to terminate after a long outage, and they want to know your plan. “We are waiting for our provider” is the honest answer. Do you say it?", "Inköpsavdelningen hos er största kund ringer: avtalet låter dem säga upp det efter ett långt avbrott, och de vill veta er plan. ”Vi väntar på vår leverantör” är det ärliga svaret. Säger ni det?"]),
              pb(["Who fails over tomorrow?", "Vem gör omkopplingen i morgon?"], ["Your cloud engineers have been up since the morning, waiting on standby. If you decide to move after 24 hours, the same people will be doing an untried failover after a day and a half awake. Who will actually do the work if waiting fails?", "Era molntekniker har varit vakna sedan morgonen och väntar i beredskap. Om ni bestämmer er för att flytta efter 24 timmar kommer samma personer att göra en oprövad omkoppling efter ett och ett halvt dygn utan sömn. Vem ska faktiskt göra jobbet om väntan inte räcker?"])
            ],
            C: [
              pb(["Everything is queued", "Allt står i kö"], ["Starting everything at once hits the secondary region's limits: half of your requests are queued, and critical and trivial services wait in the same line. You no longer control the order. Do you cancel some, and which?", "Att starta allt på en gång slår i den sekundära regionens gränser: hälften av era förfrågningar står i kö, och kritiska och oviktiga tjänster väntar i samma kö. Ni styr inte längre ordningen. Avbryter ni några, och i så fall vilka?"]),
              pb(["Paying for everything", "Att betala för allt"], ["{{person.ceo.name}} asks why you are paying to run internal tools nobody needs today in a second region, for an outage that might end tomorrow. Nobody approved that spending. Who defends moving everything?", "{{person.ceo.name}} frågar varför ni betalar för att köra interna verktyg som ingen behöver i dag i en andra region, för ett avbrott som kanske är över i morgon. Ingen har godkänt kostnaden. Vem försvarar att allt flyttas?"]),
              pb(["Controls left behind", "Kontroller som lämnas kvar"], ["To move everything at once, engineers are opening firewall rules wide and sharing admin passwords in chat. {{person.ciso.name}} wants it stopped now. Do you slow down and lose hours, or accept a messy, exposed setup?", "För att flytta allt på en gång öppnar teknikerna brandväggsregler brett och delar administratörslösenord i chatten. {{person.ciso.name}} vill att det stoppas nu. Saktar ni ner och förlorar timmar, eller accepterar ni en rörig och exponerad miljö?"])
            ]
          }
        }),
        facilitator: fac(
          ["The decision is about uncertainty: the provider cannot promise. Waiting is also a decision.", "Beslutet handlar om osäkerhet: leverantören kan inte lova något. Att vänta är också ett beslut."],
          ["Prioritised failover of the most critical services now.", "Prioriterad reservdrift för de mest kritiska tjänsterna nu."],
          [["Ask: what would make you regret waiting, and what would make you regret moving?", "Fråga: vad skulle få er att ångra att ni väntade, och vad skulle få er att ångra att ni flyttade?"]]
        )
      },
      {
        id: "p3",
        clock: 300,
        priority: 1,
        title: L(["The runbook", "Driftrutinen"]),
        twist: L(["The failover runbook has never been run. Step 3 says “open the management console”, which is in the dead region. Step 7 retrieves secrets from a vault that also lives there.", "Driftrutinen för reservdrift har aldrig körts. Steg 3 säger ”öppna administrationskonsolen”, som ligger i den döda regionen. Steg 7 hämtar hemligheter från ett valv som också ligger där."]),
        twistKind: "impact",
        reconsider: { decision: "d2", pressure: { en: "The runbook has never been run, and step 3 needs a console in the dead region. Was your failover decision built on a plan you could actually use?", sv: "Driftboken har aldrig körts, och steg 3 kräver en konsol i den döda regionen. Byggde ert beslut om omkoppling på en plan ni faktiskt kunde använda?" } },
        assumptionChallenged: L(["We have a tested disaster recovery plan.", "Vi har en testad plan för katastrofåterställning."]),
        narrative: L([
          "{{time.T+300|clock}}. {{person.cloudLead.name}} opens the disaster recovery runbook. It is well written, with screenshots, and it was approved by the board two years ago as part of an audit.\n\nIt has never actually been run. The team starts at step one, reading aloud, and by step three it is already clear who wrote it and what they assumed would always be there.",
          "Klockan {{time.T+300|clock}}. {{person.cloudLead.name}} öppnar driftrutinen för katastrofåterställning. Den är välskriven, med skärmbilder, och godkändes av styrelsen för två år sedan som en del av en revision.\n\nDen har aldrig faktiskt körts. Teamet börjar vid steg ett och läser högt, och redan vid steg tre står det klart vem som skrev den och vad hen antog att det alltid skulle finnas."
        ]),
        injects: [
          inj("i3-1", 300, "ticket", "person.cloudLead", "high", "confirmed", [
            "DR runbook v1.4. Step 3: “Log in to the management console (primary region).” Step 7: “Retrieve database credentials from the secrets vault (primary region).” Last test: none recorded.",
            "Driftrutin för katastrofåterställning v1.4. Steg 3: ”Logga in i administrationskonsolen (primär region).” Steg 7: ”Hämta databasinloggningar från valvet för hemligheter (primär region).” Senaste test: inget registrerat."
          ], { tests: ["lo2"] })
        ],
        questions: {
          technical: [
            q("Can you reach the secondary region without the primary region's console?", "Kan ni nå den sekundära regionen utan den primära regionens konsol?", ["cloudLead"]),
            q("Where can you get database credentials if the vault is gone?", "Var kan ni få databasinloggningar om valvet är borta?", ["cloudLead", "ciso"]),
            q("Does prioritised failover still make sense with a broken runbook?", "Är prioriterad reservdrift fortfarande vettig med en trasig driftrutin?", ["cio"], "d2")
          ],
          executive: [
            q("Who signed off this plan, and on what evidence?", "Vem godkände den här planen, och på vilka belägg?", ["cio", "ceo"]),
            q("Do you bring in the provider's or an outside team to help?", "Tar ni in leverantörens eller ett externt team för att hjälpa till?", ["supplierManager"]),
            q("Is waiting suddenly more attractive than it was an hour ago?", "Är det plötsligt mer lockande att vänta än för en timme sedan?", ["incidentCommander"], "d2")
          ]
        },
        challenges: [ch("The engineer who wrote the runbook left the company last year.", "Teknikern som skrev driftrutinen slutade på företaget förra året.")],
        decision: dec("d3", "cloudLead", ["How do you proceed?", "Hur går ni vidare?"], [
          ["Rebuild access to the secondary region using break-glass credentials kept offline, and fail over one service at a time.", "Bygg upp åtkomsten till den sekundära regionen med nödinloggningar som förvaras frånkopplade, och gå över till reservdrift en tjänst i taget."],
          ["Improvise all services in parallel to save time.", "Improvisera alla tjänster parallellt för att spara tid."],
          ["Stop and wait for the region to return.", "Stoppa och vänta på att regionen kommer tillbaka."]
        ], {
          knowns: [["The runbook depends on the dead region.", "Driftrutinen är beroende av den döda regionen."]],
          uncertainties: [["Whether break-glass credentials exist and work.", "Om nödinloggningar finns och fungerar."]],
          tradeoffs: {
            operational: ["One service at a time is slow.", "En tjänst i taget går långsamt."],
            security: ["Improvised access tends to leave wide permissions behind.", "Improviserad åtkomst brukar lämna breda behörigheter efter sig."],
            legal: ["Changes made under pressure must still be recorded.", "Ändringar som görs under tryck måste fortfarande dokumenteras."],
            reputational: ["A failed failover is worse than none.", "En misslyckad reservdrift är värre än ingen."]
          },
          evaluation: [["Proceeds carefully on what actually works, recording the gaps", "Går försiktigt vidare med det som faktiskt fungerar och dokumenterar luckorna"]],
          interrupts: [
            ir("i1", { chosen: "A" }, ["Opening the envelope", "Kuvertet öppnas"], [
              io(["They work", "De fungerar"], ["The break-glass credentials from the safe still work. The team reaches the secondary region and starts on the first service, one careful step at a time.", "Nödinloggningarna från kassaskåpet fungerar fortfarande. Teamet når den sekundära regionen och börjar med den första tjänsten, ett försiktigt steg i taget."], ["The offline break-glass credentials worked.", "De frånkopplade nödinloggningarna fungerade."]),
              io(["Out of date", "Inaktuella"], ["The credentials were rotated last year and nobody updated the envelope. The emergency access you planned around does not work.", "Inloggningarna byttes förra året och ingen uppdaterade kuvertet. Nödåtkomsten som ni planerade utifrån fungerar inte."], ["The break-glass credentials in the safe were out of date.", "Nödinloggningarna i kassaskåpet var inaktuella."], { reopen: true }),
              io(["Half a key", "En halv nyckel"], ["One of the two accounts works, but it can only read in the secondary region, not change anything. Nobody knows whether that was by design or a mistake.", "Ett av de två kontona fungerar, men det kan bara läsa i den sekundära regionen, inte ändra något. Ingen vet om det var avsiktligt eller ett misstag."], ["The working break-glass account has read-only rights.", "Det fungerande nödkontot har bara läsrättigheter."])
            ]),
            ir("i2", { notChosen: "A" }, ["No controlled way in", "Ingen kontrollerad väg in"], [
              io(["A shortcut on a laptop", "En genväg på en bärbar dator"], ["An engineer finds a personal admin token cached on a laptop that still reaches the secondary region. It would save hours, and nobody can say who else has one.", "En tekniker hittar en personlig administratörsnyckel sparad på en bärbar dator som fortfarande når den sekundära regionen. Den skulle spara timmar, och ingen kan säga vem mer som har en."], ["A personal admin token on one laptop still reaches the secondary region.", "En personlig administratörsnyckel på en bärbar dator når fortfarande den sekundära regionen."]),
              io(["No record of changes", "Inga ändringar dokumenterade"], ["{{person.ciso.name}} asks for a record of every change made since the outage began. There is none: work so far lives in chat threads and people's memories.", "{{person.ciso.name}} ber om en förteckning över alla ändringar som gjorts sedan avbrottet började. Det finns ingen: arbetet hittills finns i chattrådar och i folks minne."], ["No record exists of the changes made since the outage began.", "Det finns ingen förteckning över ändringarna sedan avbrottet började."], { reopen: true }),
              io(["Others wait too", "Andra väntar också"], ["{{person.cio.name}} hears from a peer in the same region: their runbook failed too, and they have decided to wait it out. It sounds reassuring, for now.", "{{person.cio.name}} hör från en kollega i samma region: deras driftrutin fallerade också, och de har bestämt sig för att vänta. Det låter lugnande, för stunden."], ["A peer company in the same region is also waiting it out.", "Ett annat företag i samma region väntar också ut avbrottet."])
            ]),
            ir("i3", { chosen: "A" }, ["The break-glass alarm", "Nödlarmet"], [
              io(["Cleared in minutes", "Godkänt på några minuter"], ["Using the emergency account triggers the provider's security check, but a call to its security desk clears it in minutes. The process works as designed.", "Användningen av nödkontot utlöser leverantörens säkerhetskontroll, men ett samtal till dess säkerhetsfunktion löser det på några minuter. Processen fungerar som den ska."], ["The provider cleared the break-glass login within minutes.", "Leverantören godkände nödinloggningen inom några minuter."]),
              io(["Locked pending checks", "Låst i väntan på kontroll"], ["The provider locks the emergency account after the first login attempt and puts it in a verification queue that is several hours long.", "Leverantören låser nödkontot efter det första inloggningsförsöket och lägger det i en kö för verifiering som är flera timmar lång."], ["The provider locked the break-glass account pending verification.", "Leverantören låste nödkontot i väntan på verifiering."], { reopen: true }),
              io(["An alert to a former colleague", "Ett larm till en före detta kollega"], ["The automatic alert about the emergency login went to everyone on the old list, including the engineer who left last year. They reply asking whether everything is all right.", "Det automatiska larmet om nödinloggningen gick till alla på den gamla listan, även teknikern som slutade förra året. Hen svarar och frågar om allt är som det ska."], ["Break-glass alerts still go to the engineer who left last year.", "Larmen om nödinloggning går fortfarande till teknikern som slutade förra året."])
            ]),
            ir("i4", { chosen: "A" }, ["Slow and careful", "Långsamt och försiktigt"], [
              io(["The CEO backs it", "Vd står bakom"], ["{{person.ceo.name}} tells the whole crisis team that slow and controlled is the right way, and that nobody will be blamed for the pace. The room breathes out.", "{{person.ceo.name}} säger till hela krisledningen att långsamt och kontrollerat är rätt väg, och att ingen kommer att få skulden för tempot. Rummet andas ut."], ["{{person.ceo.name}} has openly backed the slow, controlled pace.", "{{person.ceo.name}} har öppet ställt sig bakom det långsamma, kontrollerade tempot."]),
              io(["Sales promised a time", "Försäljningen lovade en tid"], ["Sales has told the largest customer that its service will be back “this evening”. At one service at a time, the plan cannot get there.", "Försäljningen har sagt till den största kunden att tjänsten är tillbaka ”i kväll”. Med en tjänst i taget kan planen inte nå dit."], ["Sales promised the largest customer a restore time the plan cannot meet.", "Försäljningen lovade den största kunden en återställningstid som planen inte klarar."], { reopen: true }),
              io(["A peer offers help", "Ett annat företag erbjuder hjälp"], ["A company that has failed over before offers two engineers who know the tooling. They would need admin access to your environment, today.", "Ett företag som har gjort en omkoppling tidigare erbjuder två tekniker som kan verktygen. De skulle behöva administratörsåtkomst till er miljö, i dag."], ["A peer company offered engineers who would need admin access.", "Ett annat företag har erbjudit tekniker som skulle behöva administratörsåtkomst."])
            ]),
            ir("i5", { chosen: "B" }, ["Many hands", "Många händer"], [
              io(["Everyone is close", "Alla är nära"], ["Every team reports being “nearly there”. Not one service is finished, but the status board looks almost green, and {{person.cio.name}} passes the optimism upwards.", "Varje team rapporterar att det är ”nästan klart”. Inte en enda tjänst är färdig, men statustavlan ser nästan grön ut, och {{person.cio.name}} för optimismen vidare uppåt."], ["Every team reports being nearly done; no service is finished.", "Alla team säger att de nästan är klara; ingen tjänst är färdig."]),
              io(["Open to the internet", "Öppen mot internet"], ["An improvised database copy was left reachable from the internet. An automated scanner found it within minutes, and nobody yet knows what it did there.", "En improviserad databaskopia lämnades nåbar från internet. En automatisk skanner hittade den inom några minuter, och ingen vet ännu vad den gjorde där."], ["An improvised database copy was briefly reachable from the internet.", "En improviserad databaskopia var en stund nåbar från internet."], { reopen: true }),
              io(["Overwritten", "Överskrivet"], ["One team's change overwrote another team's working configuration. An hour of work is gone, and the two teams blame each other in the chat.", "Ett teams ändring skrev över ett annat teams fungerande konfiguration. En timmes arbete är borta, och de två teamen skyller på varandra i chatten."], ["One team's change overwrote another's work; an hour was lost.", "Ett teams ändring skrev över ett annats arbete; en timme gick förlorad."])
            ]),
            ir("i6", { chosen: "B" }, ["The SOC is watching", "SOC bevakar"], [
              io(["An intrusion alert", "Ett intrångslarm"], ["The SOC sees dozens of new admin accounts and unfamiliar logins in the secondary region and raises an intrusion alert. It is your own team, but proving that takes time.", "SOC ser dussintals nya administratörskonton och okända inloggningar i den sekundära regionen och slår intrångslarm. Det är ert eget team, men det tar tid att bevisa det."], ["The SOC raised an intrusion alert on your own improvised work.", "SOC slog intrångslarm på ert eget improviserade arbete."], { reopen: true }),
              io(["Accepted for a day", "Accepterat i ett dygn"], ["{{person.ciso.name}} reluctantly accepts the improvised access in writing, for 24 hours only. After that, every account must be reviewed or closed.", "{{person.ciso.name}} godtar motvilligt den improviserade åtkomsten skriftligt, men bara i 24 timmar. Därefter måste varje konto granskas eller stängas."], ["{{person.ciso.name}} accepted the improvised access in writing for 24 hours.", "{{person.ciso.name}} godtog den improviserade åtkomsten skriftligt i 24 timmar."]),
              io(["Contractors on board", "Konsulter ombord"], ["To staff every parallel stream, IT has brought in outside contractors with full admin rights. Nobody has checked who they are beyond the agency's word.", "För att bemanna alla parallella spår har IT tagit in externa konsulter med fullständiga administratörsrättigheter. Ingen har kontrollerat vilka de är utöver förmedlingens ord."], ["Outside contractors now have full admin rights.", "Externa konsulter har nu fullständiga administratörsrättigheter."])
            ]),
            ir("i7", { chosen: "C" }, ["Standing down", "Arbetet stoppas"], [
              io(["A restoration window", "Ett fönster för återställning"], ["The provider says partial restoration of the region may begin within a day. It is vague, but it is the first sign of an end.", "Leverantören säger att delvis återställning av regionen kan börja inom ett dygn. Det är vagt, men det är det första tecknet på ett slut."], ["The provider says partial restoration may begin within a day.", "Leverantören säger att delvis återställning kan börja inom ett dygn."]),
              io(["The team feels overruled", "Teamet känner sig överkört"], ["Two senior cloud engineers say they will not work another night on a recovery that can be stopped halfway again.", "Två seniora molntekniker säger att de inte tänker arbeta ännu en natt med en återställning som kan stoppas halvvägs igen."], ["Two senior engineers refuse further night work on the recovery.", "Två seniora tekniker vägrar arbeta fler nätter med återställningen."], { reopen: true }),
              io(["Credits claimed", "Krav på kreditering"], ["The first customers have started claiming service credits under their contracts. {{person.legal.name}} says the exposure grows with every day you wait.", "De första kunderna har börjat kräva kreditering enligt sina avtal. {{person.legal.name}} säger att exponeringen växer för varje dag ni väntar."], ["Customers have started claiming service credits.", "Kunder har börjat kräva kreditering."])
            ]),
            ir("i8", { chosen: "C" }, ["What waiting leaves", "Vad väntan lämnar efter sig"], [
              io(["Time to fix the runbook", "Tid att laga driftrutinen"], ["{{person.cloudLead.name}} uses the pause to rewrite the broken runbook steps. The team feels it is finally doing something useful.", "{{person.cloudLead.name}} använder pausen till att skriva om de trasiga stegen i driftrutinen. Teamet känner att det äntligen gör något användbart."], ["The team is rewriting the broken runbook steps during the pause.", "Teamet skriver om driftrutinens trasiga steg under pausen."]),
              io(["The data grows older", "Datan blir äldre"], ["{{person.itOps.name}} reminds the room that the newest copy outside the region is not getting any newer. Every hour of waiting adds to what a later failover would lose.", "{{person.itOps.name}} påminner rummet om att den nyaste kopian utanför regionen inte blir nyare. Varje timmes väntan ökar det som en senare reservdrift skulle förlora."], ["Every hour of waiting adds to the data a later failover would lose.", "Varje timmes väntan ökar den data som en senare reservdrift skulle förlora."], { reopen: true }),
              io(["A holding page", "En tillfällig sida"], ["{{person.comms.name}} has put up a holding page on a free outside service so that customers see something. Nobody checked who runs it or what it collects.", "{{person.comms.name}} har lagt upp en tillfällig sida hos en gratis extern tjänst så att kunderna ser något. Ingen har kontrollerat vem som driver den eller vad den samlar in."], ["A holding page runs on a free outside service nobody vetted.", "En tillfällig sida ligger hos en gratis extern tjänst som ingen har granskat."])
            ])
          ],
          pushback: {
            A: [
              pb(["A sealed envelope", "Ett förseglat kuvert"], ["The break-glass credentials are in a sealed envelope in the safe, dated two years ago and signed by the engineer who has since left. Nobody knows whether they were ever rotated. Do you build the whole recovery on an envelope you cannot test without opening it?", "Nödinloggningarna ligger i ett förseglat kuvert i kassaskåpet, daterat för två år sedan och signerat av teknikern som har slutat. Ingen vet om de någonsin har bytts. Bygger ni hela återställningen på ett kuvert som ni inte kan testa utan att öppna det?"]),
              pb(["One a day", "En om dagen"], ["At the pace of the first service, the critical list will not be finished until tomorrow evening. The owners at the bottom of the list are already asking why they must wait. Do you speed up and accept shortcuts, or hold the pace?", "I samma takt som den första tjänsten blir den kritiska listan inte klar förrän i morgon kväll. Ägarna längst ner på listan frågar redan varför de måste vänta. Ökar ni takten och accepterar genvägar, eller håller ni tempot?"]),
              pb(["Two keys to the safe", "Två nycklar till skåpet"], ["Opening the safe needs two signatories, and one of them, {{person.ceo.name}}, cannot be reached. Your own rule stands between you and the emergency access. Do you break your control to use it, and who takes responsibility?", "Kassaskåpet kräver två behöriga för att öppnas, och en av dem, {{person.ceo.name}}, går inte att nå. Er egen regel står mellan er och nödåtkomsten. Bryter ni mot er kontroll för att använda den, och vem tar ansvaret?"])
            ],
            B: [
              pb(["Admins everywhere", "Administratörer överallt"], ["To get around step 7, engineers are creating new accounts with full rights in the secondary region and pasting database passwords into the team chat. {{person.ciso.name}} asks for a list of every account created. Can you produce one?", "För att komma runt steg 7 skapar teknikerna nya konton med fullständiga rättigheter i den sekundära regionen och klistrar in databaslösenord i teamchatten. {{person.ciso.name}} ber om en lista över alla konton som skapats. Kan ni ta fram en?"]),
              pb(["Two copies, one database", "Två kopior, en databas"], ["Two teams have each restored the same customer database, and both copies are now taking writes. Orders are landing in both. Which one is the real one, and who decides before the gap grows?", "Två team har var för sig återställt samma kunddatabas, och båda kopiorna tar nu emot skrivningar. Beställningar hamnar i båda. Vilken är den riktiga, och vem bestämmer innan skillnaden växer?"]),
              pb(["Nobody knows the state", "Ingen vet läget"], ["{{person.cio.name}} asks for status. Nobody can say which services are running where, or who changed what. Each team only knows its own corner. Who is in charge of the parallel effort, by name?", "{{person.cio.name}} ber om en lägesbild. Ingen kan säga vilka tjänster som körs var, eller vem som ändrat vad. Varje team känner bara till sitt eget hörn. Vem leder det parallella arbetet, med namn?"])
            ],
            C: [
              pb(["Two steps from working", "Två steg från att fungera"], ["{{person.cloudLead.name}}'s team says they are two steps away from getting the first service running through a workaround. Stopping now throws away hours of work. Do you overrule the people closest to the problem?", "{{person.cloudLead.name}}s team säger att de är två steg från att få den första tjänsten igång via en nödlösning. Att stoppa nu kastar bort timmars arbete. Kör ni över de som står närmast problemet?"]),
              pb(["A plan the board approved", "En plan som styrelsen godkände"], ["{{person.ceo.name}} asks why a recovery plan approved by the board cannot be used at all. Stopping and waiting says, in effect, that you have no plan. How do you explain that decision upwards?", "{{person.ceo.name}} frågar varför en återställningsplan som styrelsen godkänt inte går att använda alls. Att stoppa och vänta säger i praktiken att ni saknar plan. Hur förklarar ni beslutet uppåt?"]),
              pb(["A competitor is back", "En konkurrent är tillbaka"], ["A competitor hit by the same outage posts that it is now running from another region. Your customers forward the post with one question: why could they and you could not? Is waiting still a choice you can defend?", "En konkurrent som drabbats av samma avbrott meddelar att de nu kör från en annan region. Era kunder vidarebefordrar inlägget med en fråga: varför kunde de men inte ni? Är väntan fortfarande ett val ni kan försvara?"])
            ]
          }
        }),
        facilitator: fac(
          ["Untested plans fail on hidden dependencies. Watch for improvisation without control.", "Otestade planer fallerar på dolda beroenden. Var uppmärksam på improvisation utan kontroll."],
          ["Offline break-glass access, service-by-service failover, record every deviation.", "Frånkopplad nödåtkomst, reservdrift tjänst för tjänst, dokumentera varje avvikelse."],
          [["Ask: what else in your plans assumes the primary region exists?", "Fråga: vad mer i era planer förutsätter att den primära regionen finns?"]]
        )
      },
      {
        id: "p4",
        mandatory: true,
        clock: 600,
        title: L(["Locked out, and abroad", "Utelåsta, och utomlands"]),
        twist: L(["Two discoveries at once. Staff sign-in runs in the dead region, so most people cannot log in to anything, including email. And the secondary region chosen years ago for cost is outside the EU, where your customer contracts forbid processing their personal data.", "Två upptäckter på en gång. Personalens inloggning körs i den döda regionen, så de flesta kan inte logga in någonstans, inte ens i e-posten. Och den sekundära regionen, som valdes för flera år sedan av kostnadsskäl, ligger utanför EU, där era kundavtal förbjuder behandling av deras personuppgifter."]),
        twistKind: "scope",
        reconsider: { decision: "d1", pressure: { en: "Staff cannot sign in to anything, including email. Whatever you told customers in the first hour is all they have heard from you since.", sv: "Personalen kan inte logga in någonstans, inte ens i e-posten. Det ni sa till kunderna under den första timmen är allt de har hört från er sedan dess." } },
        branches: [
          { when: { decision: "d2", option: "A" }, narrativeAppend: { en: "Because the most critical services were failed over first, running in two regions has already used up the quarter's cloud budget.", sv: "Eftersom de mest kritiska tjänsterna kopplades om först har driften i två regioner redan förbrukat kvartalets molnbudget." } }
        ],
        assumptionChallenged: L(["Only customer services are affected, and the backup region is ours to use.", "Bara kundtjänsterna är drabbade, och reservregionen kan vi använda fritt."]),
        reveals: ["hf-deps"],
        narrative: L([
          "{{time.T+600|clock}}. The first critical service is almost ready in the secondary region. Then the service desk reports that staff cannot log in to email, chat or the HR system, even at the office.\n\nAt the same time {{person.dpo.name}} reads the region name in the failover plan for the first time and looks it up. The cheaper region chosen years ago turns out to be on another continent.",
          "Klockan {{time.T+600|clock}}. Den första kritiska tjänsten är nästan klar i den sekundära regionen. Sedan rapporterar servicedesken att personalen inte kan logga in i e-post, chatt eller HR-systemet, inte ens på kontoret.\n\nSamtidigt läser {{person.dpo.name}} regionnamnet i planen för reservdrift för första gången och slår upp det. Den billigare regionen som valdes för flera år sedan visar sig ligga på en annan kontinent."
        ]),
        injects: [
          inj("i4-1", 600, "ticket", "serviceDesk", "critical", "confirmed", [
            "Staff cannot sign in to email, chat, HR or the VPN. The sign-in service and its directory are hosted in the primary region. Cached sessions are expiring one by one.",
            "Personalen kan inte logga in i e-post, chatt, HR eller VPN. Inloggningstjänsten och dess katalog ligger i den primära regionen. Cachade sessioner går ut en efter en."
          ], { reveals: ["hf-deps"], tests: ["lo2"] }),
          inj("i4-2", 640, "executiveMessage", "person.dpo", "high", "confirmed", [
            "“The secondary region is outside the EU. Our contracts with our largest customers forbid processing their personal data there without their consent. Failing over might put us in breach.”",
            "”Den sekundära regionen ligger utanför EU. Våra avtal med de största kunderna förbjuder behandling av deras personuppgifter där utan deras samtycke. Reservdriften kan innebära att vi bryter mot avtalen.”"
          ], { tests: ["lo3"] })
        ],
        charts: [{
          id: "c4-kpi", type: "kpi",
          title: L(["Where things stand", "Läget just nu"]),
          data: kpi([
            { id: "svc", label: ["Services down", "Tjänster nere"], value: (v) => v.services, tone: "danger" },
            { id: "cust", label: ["Customers affected", "Drabbade kunder"], value: (v) => v.customers, tone: "warn" },
            { id: "up", label: ["Services failed over", "Tjänster i reservdrift"], value: 1, tone: "info" }
          ])
        }],
        questions: {
          technical: [
            q("Can you restore staff sign-in somewhere else, and how?", "Kan ni återställa personalens inloggning någon annanstans, och hur?", ["itOps", "cloudLead"]),
            q("Could you fail over to a different EU region instead?", "Skulle ni kunna gå över till en annan region inom EU i stället?", ["cloudLead"]),
            q("Did the break-glass credentials work?", "Fungerade nödinloggningarna?", ["cloudLead"], "d3")
          ],
          executive: [
            q("Do you ask customers for consent, or not fail over their data?", "Ber ni kunderna om samtycke, eller låter ni bli att flytta deras data?", ["legal", "dpo"]),
            q("How do you run the crisis without email and chat?", "Hur leder ni krisen utan e-post och chatt?", ["incidentCommander"]),
            q("Would waiting for the region have avoided this dilemma?", "Hade väntan på regionen undvikit det här dilemmat?", ["cio"], "d2")
          ]
        },
        challenges: [ch("The crisis team is coordinating on personal phones and a group chat.", "Krisledningen samordnar via privata telefoner och en gruppchatt.")],
        decision: dec("d4", "cio", ["How do you continue?", "Hur fortsätter ni?"], [
          ["Restore sign-in first with emergency accounts, rebuild critical services in an EU region from backups, and tell affected customers.", "Återställ inloggningen först med nödkonton, bygg upp kritiska tjänster i en EU-region från säkerhetskopior och berätta för berörda kunder."],
          ["Fail over to the non-EU region anyway and sort out the contracts later.", "Gå över till reservdrift i regionen utanför EU ändå och reda ut avtalen senare."],
          ["Stop the failover and wait for the primary region.", "Avbryt reservdriften och vänta på den primära regionen."]
        ], {
          knowns: [["Sign-in is down, and the planned backup region conflicts with contracts.", "Inloggningen ligger nere, och den planerade reservregionen strider mot avtalen."]],
          uncertainties: [["How long building in a new EU region takes.", "Hur lång tid det tar att bygga i en ny EU-region."]],
          tradeoffs: {
            operational: ["Building in a new region takes longer than the planned failover.", "Att bygga i en ny region tar längre tid än den planerade reservdriften."],
            security: ["Emergency accounts must be controlled and closed afterwards.", "Nödkonton måste kontrolleras och stängas efteråt."],
            legal: ["Processing in the non-EU region may breach contracts and transfer rules.", "Behandling i regionen utanför EU kan bryta mot avtal och regler om överföring."],
            reputational: ["Customers will judge both the outage and how you handled their data.", "Kunderna kommer att bedöma både avbrottet och hur ni hanterade deras data."]
          },
          evaluation: [["Restores the foundations first and respects data commitments under pressure", "Återställer grunden först och respekterar åtagandena om data under tryck"]],
          interrupts: [
            ir("i1", { chosen: "B" }, ["Running outside the EU", "Drift utanför EU"], [
              io(["Nobody asks", "Ingen frågar"], ["Services come back in the non-EU region and support reports relieved customers. Nobody outside has asked where the data is being processed.", "Tjänsterna kommer tillbaka i regionen utanför EU och supporten rapporterar lättade kunder. Ingen utanför har frågat var datan behandlas."], ["Customer data is processed outside the EU; nobody outside has asked yet.", "Kunddata behandlas utanför EU; ingen utanför har frågat ännu."]),
              io(["The customer notices", "Kunden märker det"], ["Your largest customer's security team sees its traffic going to a non-EU region and demands that you stop processing its data there today.", "Säkerhetsteamet hos er största kund ser att trafiken går till en region utanför EU och kräver att ni slutar behandla deras data där i dag."], ["Your largest customer has demanded its data leave the non-EU region.", "Er största kund har krävt att dess data flyttas från regionen utanför EU."], { reopen: true, meters: { trust: -1 } }),
              io(["Logged as a breach", "Registrerat som incident"], ["{{person.dpo.name}} records the transfer as a possible personal data breach and says it may have to be reported. Others in the room think that goes too far.", "{{person.dpo.name}} registrerar överföringen som en möjlig personuppgiftsincident och säger att den kan behöva anmälas. Andra i rummet tycker att det går för långt."], ["The DPO has recorded the transfer as a possible personal data breach.", "Dataskyddsombudet har registrerat överföringen som en möjlig personuppgiftsincident."], { meters: { regulator: 1 } })
            ]),
            ir("i2", { notChosen: "B" }, ["Staying out of the non-EU region", "Utanför regionen utanför EU"], [
              io(["Backed in writing", "Stöd på papper"], ["{{person.dpo.name}} and {{person.legal.name}} confirm in writing that keeping customer data out of the non-EU region was what the contracts required.", "{{person.dpo.name}} och {{person.legal.name}} bekräftar skriftligt att det var vad avtalen krävde att hålla kunddatan borta från regionen utanför EU."], ["Legal and the DPO backed the decision on data location in writing.", "Juridik och dataskyddsombudet har skriftligt stött beslutet om var datan finns."]),
              io(["Not back tonight", "Inte tillbaka i kväll"], ["Your largest customer asks when its service is back. The honest answer is: not tonight. Their reply is short and copies in their own management.", "Er största kund frågar när tjänsten är tillbaka. Det ärliga svaret är: inte i kväll. Svaret de skickar är kort och har deras egen ledning på kopia."], ["Your largest customer has been told service will not return tonight.", "Er största kund har fått beskedet att tjänsten inte är tillbaka i kväll."], { meters: { trust: -1 } }),
              io(["Already there", "Redan där"], ["{{person.dpo.name}} confirms that backup copies of customer data have been replicating to the non-EU region for years. Staying out now does not change where that data already sits.", "{{person.dpo.name}} bekräftar att säkerhetskopior av kunddata har replikerats till regionen utanför EU i flera år. Att hålla sig borta nu ändrar inte var den datan redan ligger."], ["Backup copies of customer data have sat outside the EU for years.", "Säkerhetskopior av kunddata har legat utanför EU i flera år."], { reopen: true })
            ]),
            ir("i3", { chosen: "A" }, ["Sign-in comes back", "Inloggningen kommer tillbaka"], [
              io(["Back on email", "Tillbaka i e-posten"], ["Key staff are back on email and chat through emergency accounts. For the first time in hours, the crisis team can reach everyone it needs.", "Nyckelpersoner är tillbaka i e-post och chatt via nödkonton. För första gången på flera timmar når krisledningen alla den behöver."], ["Key staff are back on email and chat via emergency accounts.", "Nyckelpersoner är tillbaka i e-post och chatt via nödkonton."]),
              io(["Former staff return", "Tidigare anställda är tillbaka"], ["The rebuilt sign-in was restored from an old copy of the directory. Accounts of people who left months ago are active again, and nobody yet knows whether any were used.", "Den återuppbyggda inloggningen återställdes från en gammal kopia av katalogen. Konton för personer som slutade för flera månader sedan är aktiva igen, och ingen vet ännu om något av dem har använts."], ["Restored sign-in re-enabled accounts of former staff.", "Den återställda inloggningen aktiverade konton för tidigare anställda."], { reopen: true }),
              io(["A fake reactivation email", "Ett falskt mejl om återaktivering"], ["Staff receive an email asking them to “reactivate your account after the outage” through a link. It is not from you, and some have already clicked.", "Personalen får ett mejl som ber dem ”återaktivera ditt konto efter avbrottet” via en länk. Det kommer inte från er, och några har redan klickat."], ["A fake account-reactivation email is targeting staff.", "Ett falskt mejl om återaktivering av konton riktar sig mot personalen."])
            ]),
            ir("i4", { chosen: "A" }, ["Customers hear about their data", "Kunderna får höra om sin data"], [
              io(["Thanks for honesty", "Tack för ärligheten"], ["Several customers thank you for being open about where their data has been. One says it is the reason they will stay.", "Flera kunder tackar er för att ni är öppna med var deras data har funnits. En säger att det är skälet till att den stannar."], ["Several customers thanked you for being open about their data.", "Flera kunder tackade er för öppenheten om deras data."]),
              io(["An audit right", "En granskningsrätt"], ["Your largest customer invokes its contractual right to audit where its data has been held, and wants to start next week.", "Er största kund åberopar sin avtalsenliga rätt att granska var dess data har förvarats och vill börja nästa vecka."], ["Your largest customer has invoked its contractual audit right.", "Er största kund har åberopat sin avtalsenliga granskningsrätt."], { reopen: true }),
              io(["A reporter has the letter", "En reporter har brevet"], ["Your notice to customers has been forwarded to a reporter, who asks why your backups have been sitting outside the EU for years.", "Ert meddelande till kunderna har vidarebefordrats till en reporter, som frågar varför era säkerhetskopior har legat utanför EU i flera år."], ["A reporter has your customer notice about data outside the EU.", "En reporter har ert kundmeddelande om data utanför EU."], { meters: { media: 1 } })
            ]),
            ir("i5", { chosen: "B" }, ["Running far away", "Drift långt borta"], [
              io(["Faster than feared", "Snabbare än befarat"], ["The first services come up in the non-EU region quicker than any estimate. The room starts to believe the worst is over.", "De första tjänsterna kommer upp i regionen utanför EU snabbare än någon uppskattning. Rummet börjar tro att det värsta är över."], ["The first services came up quickly in the non-EU region.", "De första tjänsterna kom snabbt upp i regionen utanför EU."]),
              io(["Slow from here", "Långsamt härifrån"], ["Customers can reach the restored services, but every page is slow: the region is on another continent. Timeouts in the app are piling up in support.", "Kunderna når de återställda tjänsterna, men varje sida är långsam: regionen ligger på en annan kontinent. Tidsgränsfel i appen hopar sig hos supporten."], ["Services run slowly from the distant region; timeouts are piling up.", "Tjänsterna går långsamt från den avlägsna regionen; tidsgränsfelen hopar sig."], { meters: { trust: -1 } }),
              io(["Local access laws", "Lokala lagar om åtkomst"], ["{{person.legal.name}} warns that authorities in the non-EU country can demand access to data held there, without telling you or your customers.", "{{person.legal.name}} varnar för att myndigheter i landet utanför EU kan kräva åtkomst till data som finns där, utan att berätta det för er eller era kunder."], ["Legal warns local authorities there can demand access to the data.", "Juridik varnar för att myndigheter där kan kräva åtkomst till datan."], { reopen: true })
            ]),
            ir("i6", { chosen: "B" }, ["Sorting out the contracts", "Att reda ut avtalen"], [
              io(["Consent comes easily", "Samtycket kommer lätt"], ["The first customers asked agree to a temporary transfer by return email. It looks as if “later” may be simpler than feared.", "De första kunderna som tillfrågas godkänner en tillfällig överföring med vändande mejl. Det ser ut som om ”senare” kan bli enklare än befarat."], ["The first customers asked agreed to a temporary transfer.", "De första kunderna som tillfrågades godkände en tillfällig överföring."]),
              io(["Consent refused", "Samtycket nekas"], ["A public-sector customer refuses outright and demands that its data be deleted from the non-EU region, with written confirmation.", "En kund i offentlig sektor vägrar blankt och kräver att dess data raderas från regionen utanför EU, med skriftlig bekräftelse."], ["A public-sector customer refused and demands deletion of its data there.", "En kund i offentlig sektor nekade och kräver att dess data raderas där."], { reopen: true, meters: { trust: -1 } }),
              io(["Whose job is later?", "Vems jobb är senare?"], ["Nobody has been given the task of sorting out the contracts. {{person.legal.name}} says the clean-up is not legal's decision, and {{person.supplierManager.name}} says it is not theirs either.", "Ingen har fått uppdraget att reda ut avtalen. {{person.legal.name}} säger att uppstädningen inte är juridiks beslut, och {{person.supplierManager.name}} säger att den inte heller är hens."], ["Nobody owns sorting out the contracts.", "Ingen äger uppgiften att reda ut avtalen."])
            ]),
            ir("i7", { chosen: "C" }, ["Waiting, locked out", "Väntan, utelåsta"], [
              io(["Signs of life", "Livstecken"], ["The provider reports that some power is back in the region and some storage is coming online. No services yet, but it feels as if the end is close.", "Leverantören rapporterar att en del av strömmen är tillbaka i regionen och att viss lagring kommer igång. Inga tjänster ännu, men det känns som om slutet är nära."], ["The provider reports some power back in the region.", "Leverantören rapporterar att en del av strömmen är tillbaka i regionen."]),
              io(["Lost in the relay", "Fel i stafetten"], ["Coordinating by phone, two teams heard different decisions. One shut its part of the failover down; the other kept going.", "Under samordningen per telefon hörde två team olika beslut. Det ena stängde ner sin del av reservdriften; det andra fortsatte."], ["Two teams acted on different versions of the decision.", "Två team agerade på olika versioner av beslutet."], { reopen: true }),
              io(["Payroll in doubt", "Lönen osäker"], ["With the HR system unreachable, this month's payroll cannot be prepared. Payday is days away, and HR asks how long the wait will last.", "Med HR-systemet onåbart kan månadens lön inte förberedas. Lönedagen är bara några dagar bort, och HR frågar hur länge väntan ska pågå."], ["This month's payroll cannot be prepared while the HR system is down.", "Månadens lön kan inte förberedas medan HR-systemet ligger nere."])
            ]),
            ir("i8", { chosen: "C" }, ["The failover is halted", "Reservdriften stoppas"], [
              io(["The board agrees", "Styrelsen håller med"], ["The board chair calls stopping the failover the responsible choice and puts it in writing. It feels like cover from the top.", "Styrelseordföranden kallar stoppet av reservdriften det ansvarsfulla valet och skriver det. Det känns som stöd från högsta nivå."], ["The board chair backed stopping the failover in writing.", "Styrelseordföranden stödde stoppet av reservdriften skriftligt."]),
              io(["Hours of rework", "Timmar av omarbete"], ["The almost-ready critical service in the secondary region has been shut down. {{person.cloudLead.name}} says starting it again later means redoing most of the night's work.", "Den nästan klara kritiska tjänsten i den sekundära regionen har stängts ner. {{person.cloudLead.name}} säger att en senare omstart innebär att det mesta av nattens arbete måste göras om."], ["The almost-ready service was shut down; restarting means rework.", "Den nästan klara tjänsten stängdes ner; en omstart kräver omarbete."], { reopen: true }),
              io(["Not first in line", "Inte först i kön"], ["Your account manager says the provider will bring customers back in tiers when the region returns, and you are not in the first tier.", "Er kundansvarige säger att leverantören tar tillbaka kunderna i omgångar när regionen återvänder, och att ni inte är med i den första."], ["The provider says you are not in the first restoration tier.", "Leverantören säger att ni inte ingår i den första återställningsomgången."])
            ])
          ],
          pushback: {
            A: [
              pb(["Emergency accounts for all", "Nödkonton till alla"], ["Every team now wants an emergency account to get back to work. Each one is a shared, powerful login outside normal controls. How many do you hand out, and who keeps track of them?", "Varje team vill nu ha ett nödkonto för att komma tillbaka till arbetet. Varje sådant är en delad, kraftfull inloggning utanför de vanliga kontrollerna. Hur många delar ni ut, och vem håller reda på dem?"]),
              pb(["Throwing away the night", "Att kasta bort natten"], ["The first critical service was almost ready in the non-EU region. Now the team must start again in a region nobody has built in. {{person.serviceOwner.name}} asks why it cannot run there if it holds no customer personal data. Do you keep the rule absolute?", "Den första kritiska tjänsten var nästan klar i regionen utanför EU. Nu måste teamet börja om i en region som ingen har byggt i. {{person.serviceOwner.name}} frågar varför den inte kan köras där om den inte innehåller kunders personuppgifter. Håller ni regeln absolut?"]),
              pb(["Telling invites questions", "Att berätta väcker frågor"], ["{{person.legal.name}} warns that telling customers about the region also tells them copies of their data have been sitting outside the EU for years. Some contracts allow termination for that. Do you still tell them now, in the middle of the outage?", "{{person.legal.name}} varnar för att när ni berättar om regionen berättar ni också att kopior av deras data har legat utanför EU i flera år. Vissa avtal tillåter uppsägning av det skälet. Berättar ni ändå nu, mitt i avbrottet?"])
            ],
            B: [
              pb(["The objection in writing", "Invändningen på papper"], ["{{person.dpo.name}} formally objects in writing and asks for the name of whoever takes the decision to be recorded. The room goes quiet. Who signs it?", "{{person.dpo.name}} invänder formellt och skriftligt och begär att namnet på den som fattar beslutet förs till protokollet. Det blir tyst i rummet. Vem skriver under?"]),
              pb(["“Where is our data?”", "”Var finns vår data?”"], ["As services come back, your largest customer's security team asks a direct question: in which region is our data being processed right now? Do you answer truthfully, or say “our secondary region” and hope they do not ask which one?", "När tjänsterna kommer tillbaka ställer säkerhetsteamet hos er största kund en rak fråga: i vilken region behandlas vår data just nu? Svarar ni sanningsenligt, eller säger ni ”vår sekundära region” och hoppas att de inte frågar vilken?"]),
              pb(["Up, but nobody can run it", "Uppe, men ingen kan driva det"], ["Customer services start answering in the non-EU region, but staff still cannot sign in. Support cannot see tickets, and nobody can fix anything that breaks. Did you fix the right thing first?", "Kundtjänsterna börjar svara i regionen utanför EU, men personalen kan fortfarande inte logga in. Supporten ser inga ärenden och ingen kan laga något som går sönder. Lagade ni rätt sak först?"])
            ],
            C: [
              pb(["The last sessions expire", "De sista sessionerna går ut"], ["The few people still signed in, including the cloud team, will lose their sessions within hours. If the region is not back by then, you will not even be able to fail over later. How long can you afford to wait?", "De få som fortfarande är inloggade, bland dem molnteamet, kommer att förlora sina sessioner inom några timmar. Om regionen inte är tillbaka innan dess kan ni inte ens gå över till reservdrift senare. Hur länge har ni råd att vänta?"]),
              pb(["Still no estimate", "Fortfarande ingen uppskattning"], ["The provider still gives no restoration time. Customers have heard nothing from you since the first hour, and now you are stopping the only recovery under way. What do you tell them, and when do you start again?", "Leverantören anger fortfarande ingen tid för återställning. Kunderna har inte hört något från er sedan den första timmen, och nu stoppar ni den enda återställning som pågår. Vad säger ni till dem, och när börjar ni igen?"]),
              pb(["Not all of it is personal data", "Allt är inte personuppgifter"], ["{{person.cloudLead.name}} points out that several critical services hold no customer personal data and could run in the secondary region without breaching anything. Stopping everything treats them all the same. Is that caution, or just giving up?", "{{person.cloudLead.name}} påpekar att flera kritiska tjänster inte innehåller några kunders personuppgifter och kan köras i den sekundära regionen utan att bryta mot något. Att stoppa allt behandlar alla lika. Är det försiktighet, eller att ge upp?"])
            ]
          }
        }),
        facilitator: fac(
          ["Two hidden dependencies at once: identity and data residency. Speed tempts the room to ignore the second.", "Två dolda beroenden samtidigt: identitet och dataplacering. Tempot frestar rummet att ignorera det andra."],
          ["Identity first, EU region rebuild, honest customer contact.", "Identitet först, återuppbyggnad i en EU-region, ärlig kontakt med kunderna."],
          [["Ask: which promise to customers is harder to break, availability or data location?", "Fråga: vilket löfte till kunderna är svårast att bryta, tillgänglighet eller dataplacering?"]]
        )
      },
      {
        id: "p5",
        clock: 1440,
        priority: 2,
        title: L(["A significant disruption", "En betydande störning"]),
        twist: L(["{{reg.supervisor}} contacts you: a disruption of this length to {{org.service.primary}} is a significant incident under {{reg.nis2}}, even with no attacker. The early warning was due within 24 hours.", "{{reg.supervisor}} kontaktar er: en störning av den här längden i {{org.service.primary}} är en betydande incident enligt {{reg.nis2}}, även utan angripare. Den tidiga varningen skulle ha lämnats inom 24 timmar."]),
        twistKind: "authority",
        assumptionChallenged: L(["Reporting duties are for cyber attacks.", "Rapporteringsskyldigheter gäller cyberangrepp."]),
        narrative: L([
          "{{time.T+1440|weekday|cap}}. A day in. Some services run in an EU region, staff can sign in again through emergency accounts, and the provider has started restoring parts of the region.\n\nThe crisis team has been thinking of this as an operational problem caused by a fire. A letter from the supervisory authority suggests that the regulator sees it rather differently.",
          "{{time.T+1440|weekday|cap}}. Ett dygn in. En del tjänster körs i en EU-region, personalen kan logga in igen via nödkonton och leverantören har börjat återställa delar av regionen.\n\nKrisledningen har tänkt på det här som ett driftproblem orsakat av en brand. Ett brev från tillsynsmyndigheten antyder att myndigheten ser det ganska annorlunda."
        ]),
        injects: [
          inj("i5-1", 1440, "regulatorLetter", "regulator", "high", "confirmed", [
            "{{reg.supervisor}}: “We understand {{org.service.primary}} has been unavailable for over 24 hours. Please submit an early warning and incident notification without delay, regardless of the cause.”",
            "{{reg.supervisor}}: ”Vi förstår att {{org.service.primary}} har varit otillgänglig i mer än 24 timmar. Lämna en tidig varning och en incidentanmälan utan dröjsmål, oavsett orsak.”"
          ], { tests: ["lo3"] })
        ],
        questions: {
          technical: [
            q("What data do you need for the report: duration, users, services?", "Vilka uppgifter behöver ni till rapporten: varaktighet, användare, tjänster?", ["itOps", "serviceOwner"]),
            q("Are the emergency accounts still controlled?", "Är nödkontona fortfarande under kontroll?", ["ciso"]),
            q("Did the EU region rebuild work as planned?", "Fungerade återuppbyggnaden i EU-regionen som planerat?", ["cloudLead"], "d4")
          ],
          executive: [
            q("Who files the report, and how do you explain being late?", "Vem lämnar rapporten, och hur förklarar ni förseningen?", ["legal", "ciso"]),
            q("What do you owe customers under their service levels?", "Vad är ni skyldiga kunderna enligt deras servicenivåer?", ["serviceOwner", "legal"]),
            q("Did telling customers about their data help with the regulator?", "Hjälpte det i kontakten med myndigheten att ni berättade för kunderna om deras data?", ["dpo"], "d4")
          ]
        },
        challenges: [ch("Nobody in the crisis team knew outages without an attacker could be reportable.", "Ingen i krisledningen visste att avbrott utan angripare kunde vara rapporteringspliktiga.")],
        noDecision: L(["No vote: the duty exists. Let the room plan the report and how to avoid missing the next deadline.", "Ingen omröstning: skyldigheten finns. Låt rummet planera rapporten och hur nästa tidsfrist ska hållas."]),
        facilitator: fac(
          ["Many assume reporting is only for attacks. Significant disruptions count too.", "Många antar att rapportering bara gäller angrepp. Betydande störningar räknas också."],
          ["File now with an honest timeline; put reporting criteria into the crisis checklist.", "Lämna in nu med en ärlig tidslinje; lägg in rapporteringskriterier i krisledningens checklista."],
          [["Ask: which of your services count as essential under the law?", "Fråga: vilka av era tjänster räknas som samhällsviktiga enligt lagen?"]]
        )
      },
      {
        id: "p6",
        clock: 10080,
        priority: 3,
        title: L(["One basket", "En korg"]),
        twist: L(["A dependency review shows that nearly all critical services, the monitoring, the status page, staff sign-in and the backups' management all depend on the same provider, mostly in one region.", "En genomgång av beroenden visar att nästan alla kritiska tjänster, övervakningen, statussidan, personalens inloggning och hanteringen av säkerhetskopiorna är beroende av samma leverantör, mestadels i en region."]),
        twistKind: "scope",
        reconsider: { decision: "d4", pressure: { en: "{{reg.supervisor}} now calls it a significant incident. Was the way you continued the right trade between speed and the data rules?", sv: "{{reg.supervisor}} kallar det nu en betydande incident. Var ert sätt att fortsätta rätt avvägning mellan snabbhet och reglerna för data?" } },
        branches: [
          { when: { decision: "d4", option: "A" }, narrativeAppend: { en: "Because you rebuilt only in an EU region from backups, customers lost the last twelve hours of data that a non-EU copy still held.", sv: "Eftersom ni bara byggde om i en EU-region från säkerhetskopior förlorade kunderna de senaste tolv timmarnas data, som en kopia utanför EU fortfarande hade." } }
        ],
        assumptionChallenged: L(["This was a rare event at the provider.", "Det här var en ovanlig händelse hos leverantören."]),
        reveals: ["hf-concentration"],
        narrative: L([
          "{{time.T+10080|weekday|cap}}. A week later. The region is fully back and services have moved home. The provider has published a detailed report and offered service credits.\n\n{{person.cio.name}} asks a different question: if the same thing happened next month, what would be different? The answer starts with a diagram that nobody had drawn before.",
          "{{time.T+10080|weekday|cap}}. En vecka senare. Regionen är helt tillbaka och tjänsterna har flyttat hem. Leverantören har publicerat en detaljerad rapport och erbjudit kreditering.\n\n{{person.cio.name}} ställer en annan fråga: om samma sak hände nästa månad, vad skulle vara annorlunda? Svaret börjar med ett diagram som ingen hade ritat tidigare."
        ]),
        injects: [
          inj("i6-1", 10080, "impactReport", "person.cloudLead", "medium", "confirmed", [
            "Critical services in the primary region: 87 percent. Monitoring, status page, sign-in and backup management: same provider, same region. DR tests in three years: 0. Secondary region: outside the EU.",
            "Kritiska tjänster i den primära regionen: 87 procent. Övervakning, statussida, inloggning och hantering av säkerhetskopior: samma leverantör, samma region. Tester av katastrofåterställning på tre år: 0. Sekundär region: utanför EU."
          ], { reveals: ["hf-concentration"], tests: ["lo4"] })
        ],
        questions: {
          technical: [
            q("Which services need a second region, and which can wait?", "Vilka tjänster behöver en andra region, och vilka kan vänta?", ["cloudLead", "cio"]),
            q("How often will you test failover for real?", "Hur ofta ska ni testa reservdrift på riktigt?", ["cloudLead", "itOps"]),
            q("Looking back, how did restoring sign-in first affect everything else?", "När ni ser tillbaka, hur påverkade det allt annat att inloggningen återställdes först?", ["itOps"], "d4")
          ],
          executive: [
            q("Is a second provider worth the cost and complexity?", "Är en andra leverantör värd kostnaden och komplexiteten?", ["cio", "ceo"]),
            q("Who owns recovery testing, and who checks it happens?", "Vem äger återställningstesterna, och vem kontrollerar att de genomförs?", ["cio", "ceo"]),
            q("Which first-day decision mattered most?", "Vilket beslut den första dagen spelade störst roll?", ["incidentCommander"], "d2")
          ]
        },
        challenges: [ch("The finance director points out that a second region roughly doubles hosting costs for critical services.", "Ekonomichefen påpekar att en andra region ungefär fördubblar kostnaden för drift av de kritiska tjänsterna.")],
        decision: dec("d5", "cio", ["What do you change?", "Vad ändrar ni?"], [
          ["A second EU region for critical services and identity, offline break-glass access, monitoring outside the provider, and twice-yearly failover tests.", "En andra EU-region för kritiska tjänster och identitet, frånkopplad nödåtkomst, övervakning utanför leverantören och reservdriftstester två gånger om året."],
          ["Move everything to a second provider.", "Flytta allt till en andra leverantör."],
          ["Accept the risk in a written decision: a second region doubles the cost for an event that happens once a decade.", "Acceptera risken i ett skriftligt beslut: en andra region fördubblar kostnaden för något som händer en gång per decennium."]
        ], {
          knowns: [["Almost everything depends on one provider and one region.", "Nästan allt är beroende av en leverantör och en region."]],
          uncertainties: [["How likely and how long the next outage is.", "Hur sannolikt och hur långt nästa avbrott blir."]],
          tradeoffs: {
            operational: ["Two regions mean more to run and test.", "Två regioner innebär mer att driva och testa."],
            security: ["A second provider doubles the surface to secure.", "En andra leverantör fördubblar ytan som ska skyddas."],
            legal: ["Recovery locations must respect data commitments.", "Återställningsplatser måste respektera åtagandena om data."],
            reputational: ["The next outage will be judged against this one.", "Nästa avbrott kommer att bedömas mot det här."]
          },
          evaluation: [["Reduces concentration where it matters and proves recovery by testing", "Minskar koncentrationen där det spelar roll och bevisar återställningen genom tester"]],
          interrupts: [
            ir("i1", { chosen: "A" }, ["Selling the second region", "Att sälja in den andra regionen"], [
              io(["The board signs off", "Styrelsen godkänner"], ["The board approves the second region and the test schedule without debate. Afterwards, someone notes that nobody asked how a test will be judged a success.", "Styrelsen godkänner den andra regionen och testschemat utan diskussion. Efteråt påpekar någon att ingen frågade hur ett test ska bedömas som lyckat."], ["The board approved the plan without asking how tests will be judged.", "Styrelsen godkände planen utan att fråga hur testerna ska bedömas."]),
              io(["Half the budget", "Halva budgeten"], ["Finance returns the plan with half the money: the second region or the testing programme, not both. {{person.cio.name}} must choose what to drop.", "Ekonomi skickar tillbaka planen med halva summan: den andra regionen eller testprogrammet, inte båda. {{person.cio.name}} måste välja vad som stryks."], ["Only half the budget for the plan has been approved.", "Bara halva budgeten för planen har godkänts."], { reopen: true }),
              io(["A generous offer", "Ett generöst erbjudande"], ["The provider offers to design the second region for free, using its own tooling. It would be fast, and it would tie you even more closely to one provider.", "Leverantören erbjuder sig att utforma den andra regionen gratis, med sina egna verktyg. Det skulle gå fort, och det skulle binda er ännu hårdare till en leverantör."], ["The provider has offered to design the second region for free.", "Leverantören har erbjudit sig att utforma den andra regionen gratis."])
            ]),
            ir("i2", { notChosen: "A" }, ["Still one region", "Fortfarande en region"], [
              io(["Called pragmatic", "Kallat pragmatiskt"], ["The board welcomes avoiding a doubled hosting bill, and {{person.ceo.name}} calls the decision pragmatic. The meeting moves on quickly.", "Styrelsen välkomnar att slippa en fördubblad driftskostnad, och {{person.ceo.name}} kallar beslutet pragmatiskt. Mötet går snabbt vidare."], ["The board has welcomed the decision as pragmatic.", "Styrelsen har välkomnat beslutet som pragmatiskt."]),
              io(["A renewal condition", "Ett villkor för förnyelse"], ["A major customer's contract renewal now requires proof of recovery outside a single region, tested within the last year. You cannot provide it.", "En stor kunds avtalsförnyelse kräver nu bevis på återställning utanför en enda region, testad under det senaste året. Ni kan inte visa det."], ["A major customer's renewal requires tested recovery outside one region.", "En stor kunds förnyelse kräver testad återställning utanför en region."], { reopen: true, meters: { trust: -1 } }),
              io(["The authority asks", "Myndigheten frågar"], ["{{reg.supervisor}} asks for your lessons learned and what you have changed since the outage. Your answer is still being drafted.", "{{reg.supervisor}} ber om era lärdomar och vad ni har ändrat sedan avbrottet. Ert svar håller fortfarande på att skrivas."], ["{{reg.supervisor}} has asked what you changed after the outage.", "{{reg.supervisor}} har frågat vad ni ändrat efter avbrottet."], { meters: { regulator: 1 } })
            ]),
            ir("i3", { chosen: "A" }, ["The first test", "Det första testet"], [
              io(["Customers approve", "Kunderna gillar det"], ["Customers told about the twice-yearly tests welcome them. Two large customers ask to observe the first one.", "Kunderna som får höra om testerna två gånger om året välkomnar dem. Två stora kunder ber om att få följa det första."], ["Customers welcomed the test plan; two want to observe.", "Kunderna välkomnade testplanen; två vill följa testet."]),
              io(["Asked to postpone", "Ombedda att skjuta upp"], ["The first test window falls in a major customer's busiest season. The customer asks you to postpone by six months, and sales agrees on the spot.", "Det första testfönstret hamnar under en stor kunds mest intensiva säsong. Kunden ber er skjuta upp det ett halvår, och försäljningen går med på det direkt."], ["Sales agreed to postpone the first failover test by six months.", "Försäljningen gick med på att skjuta upp det första testet ett halvår."], { reopen: true }),
              io(["Identity costs more", "Identiteten kostar mer"], ["{{person.cloudLead.name}} finds that running staff sign-in in a second region needs a more expensive licence tier, which is not in the budget.", "{{person.cloudLead.name}} upptäcker att personalens inloggning i en andra region kräver en dyrare licensnivå, som inte finns i budgeten."], ["Sign-in in a second region needs a costlier licence tier.", "Inloggning i en andra region kräver en dyrare licensnivå."])
            ]),
            ir("i4", { chosen: "A" }, ["Outside monitoring", "Övervakning utanför"], [
              io(["An easy fit", "Passar enkelt"], ["An independent monitoring service fits the budget and is running within a week. The first dashboard looks reassuringly green.", "En oberoende övervakningstjänst ryms i budgeten och är igång inom en vecka. Den första översikten ser lugnande grön ut."], ["Independent monitoring has been running for a week.", "Oberoende övervakning har varit igång i en vecka."]),
              io(["Broad access", "Bred åtkomst"], ["The monitoring service needs read access to every system you run. {{person.ciso.name}} points out that you have just added a new supplier that sees everything.", "Övervakningstjänsten behöver läsåtkomst till varje system ni driver. {{person.ciso.name}} påpekar att ni just har lagt till en ny leverantör som ser allt."], ["The new monitoring supplier needs read access to everything.", "Den nya övervakningsleverantören behöver läsåtkomst till allt."]),
              io(["Sold before built", "Sålt innan det byggts"], ["Sales is already telling customers that you run in two regions. The second region does not exist yet.", "Försäljningen berättar redan för kunderna att ni kör i två regioner. Den andra regionen finns inte ännu."], ["Sales is already telling customers you run in two regions.", "Försäljningen säger redan till kunderna att ni kör i två regioner."], { reopen: true })
            ]),
            ir("i5", { chosen: "B" }, ["Talking to the new provider", "Samtal med den nya leverantören"], [
              io(["An attractive deal", "Ett lockande erbjudande"], ["The new provider offers a year of free migration credits and a dedicated team. On paper, the move pays for itself.", "Den nya leverantören erbjuder ett års gratis krediter för flytten och ett eget team. På papperet betalar flytten sig själv."], ["The new provider offered a year of free migration credits.", "Den nya leverantören erbjöd ett års gratis krediter för flytten."]),
              io(["The price of leaving", "Priset för att lämna"], ["Your current contract carries exit fees and charges for moving data out. {{person.supplierManager.name}} says they are larger than the first year's savings.", "Ert nuvarande avtal har avgifter för att lämna och för att flytta ut data. {{person.supplierManager.name}} säger att de är större än det första årets besparingar."], ["Leaving the current provider carries exit and data transfer charges.", "Att lämna den nuvarande leverantören medför avgifter för utträde och dataöverföring."], { reopen: true }),
              io(["A reference call", "Ett referenssamtal"], ["A reference customer of the new provider says its migration took twice as long as promised, and the dedicated team was moved on halfway through.", "En referenskund hos den nya leverantören säger att dess flytt tog dubbelt så lång tid som utlovat, och att det egna teamet flyttades till annat halvvägs."], ["A reference customer said its migration took twice as long as promised.", "En referenskund sa att dess flytt tog dubbelt så lång tid som utlovat."])
            ]),
            ir("i6", { chosen: "B" }, ["Announcing the move", "Flytten tillkännages"], [
              io(["The board is impressed", "Styrelsen är imponerad"], ["The board welcomes a bold answer to the outage and asks for a timetable. Nobody asks how the two platforms will be run in the meantime.", "Styrelsen välkomnar ett djärvt svar på avbrottet och ber om en tidsplan. Ingen frågar hur de två plattformarna ska drivas under tiden."], ["The board welcomed the move and wants a timetable.", "Styrelsen välkomnade flytten och vill ha en tidsplan."]),
              io(["A key engineer resigns", "En nyckeltekniker säger upp sig"], ["Your most experienced cloud engineer resigns, saying they do not want to spend years on a migration. Two others are rumoured to be looking.", "Er mest erfarna molntekniker säger upp sig och säger att hen inte vill ägna flera år åt en flytt. Två andra ryktas söka nytt."], ["Your most experienced cloud engineer has resigned.", "Er mest erfarna molntekniker har sagt upp sig."], { reopen: true }),
              io(["Credits on hold", "Krediteringen pausad"], ["After hearing of your plans, the current provider says the service credits it offered for the outage are “under review”.", "Efter att ha hört om era planer säger den nuvarande leverantören att krediteringen den erbjöd för avbrottet är ”under granskning”."], ["The provider has put the offered service credits under review.", "Leverantören har satt den erbjudna krediteringen under granskning."])
            ]),
            ir("i7", { chosen: "C" }, ["The risk acceptance", "Riskacceptansen"], [
              io(["The insurer renews", "Försäkringen förnyas"], ["Your insurer renews the policy without asking about regional outages. The acceptance seems to have cost nothing.", "Försäkringsbolaget förnyar försäkringen utan att fråga om regionala avbrott. Acceptansen verkar inte ha kostat något."], ["The insurer renewed without asking about regional outages.", "Försäkringsbolaget förnyade utan att fråga om regionala avbrott."]),
              io(["An exclusion", "Ett undantag"], ["The insurer renews, but excludes losses from regional cloud outages unless you can show a tested recovery plan.", "Försäkringsbolaget förnyar, men undantar förluster från regionala molnavbrott om ni inte kan visa en testad återställningsplan."], ["The insurer now excludes regional cloud outages without a tested plan.", "Försäkringen undantar nu regionala molnavbrott utan testad plan."], { reopen: true }),
              io(["An owner, please", "En ägare, tack"], ["The external auditor will accept the written risk acceptance only with a named owner and a yearly review. Nobody volunteers to own it.", "Den externa revisorn godtar den skriftliga riskacceptansen bara med en namngiven ägare och omprövning varje år. Ingen anmäler sig som ägare."], ["The auditor requires a named owner and yearly review; none is named.", "Revisorn kräver en namngiven ägare och årlig omprövning; ingen är utsedd."])
            ]),
            ir("i8", { chosen: "C" }, ["Inside the company", "Inom företaget"], [
              io(["The team is relieved", "Teamet är lättat"], ["The cloud team is relieved not to have a second region to build and run. Overtime drops, and the mood lifts.", "Molnteamet är lättat över att slippa bygga och driva en andra region. Övertiden minskar och stämningen stiger."], ["The cloud team is relieved not to build a second region.", "Molnteamet är lättat över att slippa bygga en andra region."]),
              io(["A dissent on record", "En reservation till protokollet"], ["{{person.cloudLead.name}}'s team sends the board a written dissent: they will not be able to recover any faster next time, and want that on record.", "{{person.cloudLead.name}}s team skickar en skriftlig reservation till styrelsen: de kommer inte att kunna återställa snabbare nästa gång och vill ha det till protokollet."], ["The cloud team has put a written dissent before the board.", "Molnteamet har lämnat en skriftlig reservation till styrelsen."], { reopen: true }),
              io(["Another region fails", "En annan region fallerar"], ["A different provider's region somewhere else fails for hours and makes the headlines. A board member forwards the article with one line: “Once a decade?”", "En annan leverantörs region på annat håll fallerar i flera timmar och hamnar i nyheterna. En styrelseledamot vidarebefordrar artikeln med en rad: ”En gång per decennium?”"], ["Another provider's region failed for hours and made headlines.", "En annan leverantörs region fallerade i flera timmar och hamnade i nyheterna."])
            ])
          ],
          pushback: {
            A: [
              pb(["Pulling the plug on purpose", "Att dra ur kontakten med flit"], ["A real failover test means planned disruption twice a year. Sales says customers will not accept outages you choose to cause. Who agrees to take services down on purpose, and what if the test fails?", "Ett riktigt test av reservdrift innebär planerade störningar två gånger om året. Försäljningen säger att kunderna inte accepterar avbrott som ni själva orsakar. Vem går med på att ta ner tjänster med flit, och vad händer om testet misslyckas?"]),
              pb(["Still one provider", "Fortfarande en leverantör"], ["The second region belongs to the same provider, with the same management design and the same contract. A fire stays in one region; a fault in the provider's own systems may not. Have you fixed the concentration, or only the location?", "Den andra regionen tillhör samma leverantör, med samma administrationsupplägg och samma avtal. En brand stannar i en region; ett fel i leverantörens egna system gör det kanske inte. Har ni löst koncentrationen, eller bara platsen?"]),
              pb(["Who runs the tests?", "Vem kör testerna?"], ["The cloud team that could not run the old runbook is the same team now asked to build a second region and test it twice a year. No extra people are budgeted. What do they stop doing to make room?", "Molnteamet som inte kunde köra den gamla driftrutinen är samma team som nu ska bygga en andra region och testa den två gånger om året. Inga fler personer är budgeterade. Vad ska de sluta göra för att få plats?"])
            ],
            B: [
              pb(["Years in two places", "Flera år på två ställen"], ["{{person.cloudLead.name}} estimates that moving {{num.services}} services will take years. Until then you run two half-environments, neither tested. Are you safer during the move than you are today?", "{{person.cloudLead.name}} uppskattar att flytten av {{num.services}} tjänster tar flera år. Fram till dess kör ni två halva miljöer, ingen av dem testad. Är ni säkrare under flytten än i dag?"]),
              pb(["The same eggs, a new basket", "Samma ägg, ny korg"], ["Moving everything to a second provider puts all of it with one provider again, just a different one. Unless you run on both, the next regional failure there looks exactly like this one. What have you actually changed?", "Att flytta allt till en andra leverantör lägger återigen allt hos en leverantör, bara en annan. Om ni inte kör hos båda ser nästa regionala fel där ut precis som det här. Vad har ni egentligen ändrat?"]),
              pb(["A team that knows one platform", "Ett team som kan en plattform"], ["Your cloud engineers know one provider well. They warn that a new platform means new tools, new mistakes and months of retraining while they also run the old one. Do you have the people for this?", "Era molntekniker kan en leverantör väl. De varnar för att en ny plattform innebär nya verktyg, nya misstag och månader av omskolning samtidigt som de driver den gamla. Har ni folket för det här?"])
            ],
            C: [
              pb(["Who signs?", "Vem skriver under?"], ["The board approved the last recovery plan without anyone testing it. Now you are asking it to sign that a day-and-a-half outage is acceptable. Will {{person.ceo.name}} put their name to that, knowing what customers went through?", "Styrelsen godkände den förra återställningsplanen utan att någon testade den. Nu ber ni den skriva under på att ett avbrott på ett och ett halvt dygn är acceptabelt. Sätter {{person.ceo.name}} sitt namn på det, med vetskap om vad kunderna gick igenom?"]),
              pb(["Once a decade?", "En gång per decennium?"], ["Nobody can say where “once a decade” comes from. The provider's report gives no odds, and this is the first such event you know of. Do you sign a risk acceptance built on a number nobody can source?", "Ingen kan säga var ”en gång per decennium” kommer ifrån. Leverantörens rapport anger inga sannolikheter, och det här är den första sådana händelsen ni känner till. Skriver ni under en riskacceptans som bygger på en siffra som ingen kan belägga?"]),
              pb(["The next questionnaire", "Nästa frågeformulär"], ["A major customer's security questionnaire arrives asking whether you can recover outside a single region, and how you tested it. {{reg.supervisor}} may ask the same. Is “we accepted the risk” an answer you are ready to give?", "Ett säkerhetsformulär kommer från en stor kund och frågar om ni kan återställa utanför en enda region, och hur ni har testat det. {{reg.supervisor}} kan ställa samma fråga. Är ”vi accepterade risken” ett svar ni är beredda att ge?"])
            ]
          }
        }),
        facilitator: fac(
          ["End on concentration risk and testing. A plan that has never run is a hope.", "Avsluta med koncentrationsrisk och tester. En plan som aldrig har körts är en förhoppning."],
          ["Second EU region for the critical core, independent monitoring, regular real tests.", "En andra EU-region för den kritiska kärnan, oberoende övervakning, regelbundna riktiga tester."],
          [["Ask: when will you next pull the plug on purpose?", "Fråga: när drar ni ur kontakten med flit nästa gång?"]]
        )
      }
    ],

    resolution: {
      type: "partial",
      text: L([
        "Services return after a long day and a half, data commitments are kept, but the report was late and the recovery plan has to be rebuilt from scratch.",
        "Tjänsterna kommer tillbaka efter ett långt och ett halvt dygn, åtagandena om data hålls, men rapporten var sen och återställningsplanen måste byggas om från grunden."
      ])
    },

    debrief: {
      keyLessons: [
        L(["Zones protect against zone failures, not region failures.", "Zoner skyddar mot zonfel, inte mot regionfel."]),
        L(["An untested recovery plan hides dependencies on the very thing that failed.", "En otestad återställningsplan döljer beroenden av just det som fallerade."]),
        L(["Recovery locations must respect data commitments, even under pressure.", "Återställningsplatser måste respektera åtagandena om data, även under tryck."]),
        L(["Significant disruptions can be reportable without any attacker.", "Betydande störningar kan vara rapporteringspliktiga utan någon angripare."])
      ],
      assumptionsVsReality: [
        avr(["Three zones mean we cannot lose everything.", "Tre zoner betyder att vi inte kan förlora allt."], ["The whole region shut down.", "Hela regionen stängdes ner."], "p2"),
        avr(["Customer services are what's down; the backup region is ours to use.", "Det är kundtjänsterna som ligger nere; reservregionen kan vi använda fritt."], ["Staff sign-in died too, and the backup region conflicts with contracts.", "Personalens inloggning dog också, och reservregionen strider mot avtalen."], "p4"),
        avr(["A rare event at the provider.", "En ovanlig händelse hos leverantören."], ["Almost everything sits with one provider in one region.", "Nästan allt ligger hos en leverantör i en region."], "p6")
      ],
      strengthsToLookFor: [
        L(["Preparing failover in the first hour", "Att förbereda reservdrift under den första timmen"]),
        L(["Restoring identity before applications", "Att återställa identitet före applikationer"]),
        L(["Refusing to move data where contracts forbid it", "Att vägra flytta data dit avtalen förbjuder det"])
      ],
      commonGaps: [
        L(["Waiting for the provider's estimate", "Att vänta på leverantörens uppskattning"]),
        L(["Not knowing where the secondary region is", "Att inte veta var den sekundära regionen ligger"]),
        L(["Missing reporting duties for outages", "Att missa rapporteringsskyldigheter vid avbrott"])
      ],
      suggestedActions: [
        act(["Test failover of critical services and identity twice a year.", "Testa reservdrift av kritiska tjänster och identitet två gånger om året."], "cloudLead", "high"),
        act(["Keep break-glass access and runbooks outside the primary region.", "Förvara nödåtkomst och driftrutiner utanför den primära regionen."], "itOps", "high"),
        act(["Choose recovery regions that meet data commitments.", "Välj återställningsregioner som uppfyller åtagandena om data."], "dpo", "medium"),
        act(["Add outage reporting criteria to the crisis checklist.", "Lägg till rapporteringskriterier för avbrott i krisledningens checklista."], "legal", "medium")
      ]
    }
  });
})();
