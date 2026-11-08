/*
 * s29-cloud-cryptomining.js — "The Electricity Bill" (archetype A, cryptomining / cloud abuse).
 *
 * The cloud bill jumps forty-fold overnight: GPU machines in a region you never
 * use → an access key committed to a public repository by a contractor → the
 * provider threatens to suspend the account that also runs production → the
 * miner was noise: the same key read the cluster's secrets and a customer-data
 * bucket → the provider wants a forensic report before any credit → the same
 * mistake sits in three more repositories.
 */
(function () {
  "use strict";

  const BK = window.BK;
  const { L, q, ch, inj, dec, fac, act, avr, kpi, line, pb, ir, io } = BK.scenarios.h;

  BK.scenarios.register({
    id: "s29-cloud-cryptomining",
    version: 1,
    category: "cryptomining",
    archetype: "obvious-incident-hidden-secondary",
    emblem: "cryptominer",
    title: L(["The Electricity Bill", "Elräkningen"]),
    summary: L([
      "The cloud bill has jumped forty-fold overnight. Someone is mining cryptocurrency on your account. It looks like a billing problem. It is the loudest part of a quieter one.",
      "Molnräkningen har fyrtiofaldigats över en natt. Någon bryter kryptovaluta på ert konto. Det ser ut som ett faktureringsproblem. Det är den mest högljudda delen av ett tystare."
    ]),
    learningObjectives: [
      { id: "lo1", text: L(["Contain cloud abuse fast without destroying evidence", "Stoppa missbruk i molnet snabbt utan att förstöra bevis"]), teaser: L(["Stopping the meter", "Att stoppa mätaren"]) },
      { id: "lo2", text: L(["Look past the obvious impact to what the access allowed", "Se förbi den uppenbara skadan till vad åtkomsten tillät"]), teaser: L(["What the noise covers", "Vad bruset döljer"]) },
      { id: "lo3", text: L(["Work with a cloud provider that can suspend you", "Samarbeta med en molnleverantör som kan stänga av er"]), teaser: L(["When your landlord holds the keys", "När hyresvärden har nycklarna"]) },
      { id: "lo4", text: L(["Keep secrets out of code and detect it when they are not", "Hålla hemligheter borta från kod och upptäcka när de inte är det"]), teaser: L(["Things left in plain sight", "Saker som lämnats i öppen dager"]) }
    ],
    mitre: ["T1552", "T1078.004", "T1496", "T1610", "T1530", "T1098"],
    frameworks: {
      nistCsf: ["ID.AM", "PR.AA", "PR.DS", "PR.PS", "DE.CM", "DE.AE", "RS.MI", "RS.AN"],
      iso27001: ["A.5.17", "A.5.19", "A.5.23", "A.8.2", "A.8.4", "A.8.9", "A.8.16", "A.8.28"]
    },
    minStages: 3,
    maxStages: 6,
    constraints: { startWindow: "weekend" },
    actor: { types: ["criminal"], motivation: L(["Financial: free computing power, then whatever else the key opens", "Ekonomisk: gratis datorkraft, sedan allt annat nyckeln öppnar"]), capability: "medium" },
    variables: {
      spend: { min: 8000, max: 180000, scaleBy: "size", step: 1000, currency: true },
      gpus: { min: 40, max: 400, scaleBy: "size", step: 10 },
      records: { min: 3000, max: 250000, scaleBy: "size", step: 100 }
    },
    roles: ["incidentCommander", "cloudLead", "devLead", "ciso", "socLead", "cfo", "cio", "ceo", "dpo", "legal", "supplierManager", "comms"],

    groundTruth: {
      rootCause: L([
        "A contractor building a reporting tool committed a cloud access key to a public code repository. Within hours an automated scanner found it. The attacker used it to start {{num.gpus}} GPU machines for cryptocurrency mining in a region {{org.name}} never used, and to deploy mining containers in a test cluster. The same key could read the cluster's secrets. The attacker copied database credentials and read a bucket holding about {{num.records|number}} customer records. Three other repositories held similar keys.",
        "En konsult som byggde ett rapportverktyg checkade in en åtkomstnyckel till molnet i ett öppet kodförråd. Inom några timmar hittades den av en automatisk skanner. Angriparen använde den för att starta {{num.gpus}} GPU-maskiner för kryptobrytning i en region som {{org.name}} aldrig använde, och för att driftsätta brytningscontainrar i ett testkluster. Samma nyckel kunde läsa klustrets hemligheter. Angriparen kopierade databasinloggningar och läste en bucket med omkring {{num.records|number}} kundposter. Tre andra kodförråd innehöll liknande nycklar."
      ]),
      attackerTimeline: [
        { at: -1440, text: L(["Access key committed to a public repository.", "Åtkomstnyckeln checkas in i ett öppet kodförråd."]) },
        { at: -1200, text: L(["Automated scanner finds the key; first API calls.", "En automatisk skanner hittar nyckeln; första API-anropen."]) },
        { at: -900, text: L(["Cluster secrets listed and copied.", "Klustrets hemligheter listas och kopieras."]) },
        { at: -600, text: L(["Customer-data bucket read with the copied credentials.", "Bucketen med kunddata läses med de kopierade inloggningarna."]) },
        { at: -480, text: L(["GPU machines and mining containers started.", "GPU-maskiner och brytningscontainrar startas."]) }
      ]
    },

    hiddenFacts: [
      { id: "hf-key", revealStage: "p2", text: L(["The key came from a contractor's reporting project, published in a public repository yesterday.", "Nyckeln kom från en konsults rapportprojekt, publicerat i ett öppet kodförråd i går."]) },
      { id: "hf-secrets", revealStage: "p4", text: L(["Hours before the miners started, the key listed cluster secrets and a customer bucket was read.", "Timmar innan brytningen startade listade nyckeln klustrets hemligheter och en kundbucket lästes."]) },
      { id: "hf-repos", revealStage: "p6", text: L(["Similar live keys sit in three further repositories, one of them public.", "Liknande aktiva nycklar finns i ytterligare tre kodförråd, varav ett är öppet."]) }
    ],

    stages: [
      {
        id: "p1",
        mandatory: true,
        clock: 0,
        title: L(["The budget alert", "Budgetlarmet"]),
        narrative: L([
          "{{time.T+0|weekday|cap}}, {{time.T+0|clock}}. A budget alert reaches {{person.cfo.name}}'s phone during breakfast. The cloud account has spent {{num.spend|currency}} since midnight, more than a normal month.\n\n{{person.cloudLead.name}} logs in from home and finds {{num.gpus}} large GPU machines running at full load in a region on the other side of the world. Nobody at {{org.name}} has ever used that region.",
          "{{time.T+0|weekday|cap}}, klockan {{time.T+0|clock}}. Ett budgetlarm når {{person.cfo.name}}s telefon vid frukosten. Molnkontot har förbrukat {{num.spend|currency}} sedan midnatt, mer än en vanlig månad.\n\n{{person.cloudLead.name}} loggar in hemifrån och hittar {{num.gpus}} stora GPU-maskiner som går för fullt i en region på andra sidan jorden. Ingen på {{org.name}} har någonsin använt den regionen."
        ]),
        injects: [
          inj("i1-1", 0, "siemAlert", "siem", "critical", "confirmed", [
            "Budget alert: spend since 00:00 is {{num.spend|currency}} (forecast for month: 41× normal). Top cost: GPU instances, region not in use by policy.",
            "Budgetlarm: förbrukning sedan 00.00 är {{num.spend|currency}} (prognos för månaden: 41 gånger det normala). Största kostnad: GPU-instanser, region som enligt riktlinjerna inte används."
          ], { tests: ["lo1"] }),
          inj("i1-2", 20, "chat", "person.devLead", "medium", "misleading", [
            "“Could be the data science team testing something big over the weekend? I'd ask before killing anything.”",
            "”Kan vara analysteamet som testar något stort över helgen? Jag skulle fråga innan vi dödar något.”"
          ], { facilitatorNote: ["Worth one phone call, not an hour. Nobody uses that region.", "Värt ett telefonsamtal, inte en timme. Ingen använder den regionen."], tests: ["lo1"] })
        ],
        charts: [{
          id: "c1-spend", type: "line",
          title: L(["Cloud spend per hour", "Molnkostnad per timme"]), unit: L(["cost per hour", "kostnad per timme"]),
          caption: L(["Hours around midnight.", "Timmar kring midnatt."]),
          data: line(["Spend", "Kostnad"], -12, 8, 1, (x, ctx) => (x < -8 ? ctx.vars.spend / 900 : ctx.vars.spend / 9), "hours")
        }],
        questions: {
          technical: [
            q("How do you stop the machines without losing what they can tell you?", "Hur stoppar ni maskinerna utan att förlora det de kan berätta?", ["cloudLead", "socLead"]),
            q("Which identity started them, and from where?", "Vilken identitet startade dem, och varifrån?", ["cloudLead", "socLead"]),
            q("Can you block that region entirely for the account?", "Kan ni blockera hela regionen för kontot?", ["cloudLead"])
          ],
          executive: [
            q("Who can authorise shutting things down on a Saturday morning?", "Vem kan godkänna att saker stängs ner en lördagsmorgon?", ["incidentCommander", "cio"]),
            q("Is this a billing problem or a security incident?", "Är det här ett faktureringsproblem eller en säkerhetsincident?", ["ciso", "cfo"]),
            q("Who calls the cloud provider, and what do you ask for?", "Vem ringer molnleverantören, och vad ber ni om?", ["supplierManager", "cloudLead"])
          ]
        },
        challenges: [ch("The cost is rising by roughly a month's budget every hour.", "Kostnaden ökar med ungefär en månadsbudget i timmen.")],
        decision: dec("d1", "incidentCommander", ["What do you do first?", "Vad gör ni först?"], [
          ["Disable the identity that started them, snapshot one machine, then stop the rest.", "Spärra identiteten som startade dem, ta en ögonblicksbild av en maskin och stoppa sedan resten."],
          ["Delete every machine in that region immediately.", "Radera alla maskiner i regionen omedelbart."],
          ["Ask the cloud team and contractors first: deleting a project's machines without asking could wipe legitimate work.", "Fråga molnteamet och konsulterna först: att radera ett projekts maskiner utan att fråga kan sudda ut legitimt arbete."]
        ], {
          knowns: [["Unfamiliar GPU machines run in an unused region.", "Okända GPU-maskiner körs i en region som inte används."]],
          uncertainties: [["How the attacker got in and what else they did.", "Hur angriparen kom in och vad mer hen gjorde."]],
          tradeoffs: {
            operational: ["Every hour costs real money.", "Varje timme kostar riktiga pengar."],
            security: ["Deleting first destroys the evidence of how they got in.", "Att radera först förstör bevisen för hur de kom in."],
            legal: ["The provider will want evidence before discussing credit.", "Leverantören vill ha belägg innan den diskuterar kreditering."],
            reputational: ["Nobody outside knows yet.", "Ingen utanför vet ännu."]
          },
          evaluation: [["Cuts off the access first and keeps one sample of evidence", "Kapar åtkomsten först och behåller ett exempel som bevis"]],
          pushback: {
            A: [
              pb(["The snapshot is slow", "Ögonblicksbilden tar tid"], ["The GPU machine has large disks, and the snapshot will take most of an hour. Until you stop the rest, the meter keeps running at a month's budget per hour. Do you skip the evidence and stop everything now?", "GPU-maskinen har stora diskar, och ögonblicksbilden kommer att ta nästan en timme. Tills ni stoppar resten fortsätter mätaren att ticka med en månadsbudget i timmen. Hoppar ni över bevisen och stoppar allt nu?"]),
              pb(["Disabling tips them off", "Spärren varnar dem"], ["{{person.socLead.name}} points out that the moment the identity is disabled, whoever is behind it knows you have noticed. An hour of watching might show what else it touches. Do you trade a running bill for that visibility, or cut it off blind?", "{{person.socLead.name}} påpekar att i samma stund som identiteten spärras vet den som ligger bakom att ni har märkt det. En timmes bevakning kan visa vad mer den rör. Byter ni en tickande räkning mot den insynen, eller kapar ni i blindo?"]),
              pb(["Whose identity is it?", "Vems identitet är det?"], ["The identity is not a person's login; it looks like something a system uses. Nobody on the call can say what else depends on it, and it is Saturday morning. Do you disable something you cannot name the owner of?", "Identiteten är ingen persons inloggning; den ser ut att användas av ett system. Ingen i samtalet kan säga vad mer som är beroende av den, och det är lördagsmorgon. Spärrar ni något vars ägare ni inte kan namnge?"])
            ],
            B: [
              pb(["They come back", "De kommer tillbaka"], ["Twenty minutes after the deletion, new GPU machines start in the same region. Whatever started them was never touched. Do you delete again and keep chasing, or stop and find out who is starting them?", "Tjugo minuter efter raderingen startar nya GPU-maskiner i samma region. Det som startade dem har ingen rört. Raderar ni igen och fortsätter jaga, eller stannar ni och tar reda på vem som startar dem?"]),
              pb(["Nothing to show", "Inget att visa"], ["{{person.cloudLead.name}} notes that the machines took their disks with them. When the provider asks how they were used, you will have a bill and no evidence. Are you ready to argue about the money with nothing to show?", "{{person.cloudLead.name}} konstaterar att maskinerna tog sina diskar med sig. När leverantören frågar hur de användes har ni en räkning och inga bevis. Är ni beredda att diskutera pengarna utan något att visa upp?"]),
              pb(["No reply yet", "Inget svar ännu"], ["{{person.devLead.name}} is still waiting for the data science team to call back. If any of those machines was theirs, it is gone now. Who answers for it if you were wrong, and do you tell them before they find out?", "{{person.devLead.name}} väntar fortfarande på att analysteamet ska ringa tillbaka. Om någon av maskinerna var deras är den borta nu. Vem står för det om ni hade fel, och säger ni det till dem innan de upptäcker det själva?"])
            ],
            C: [
              pb(["Nobody answers", "Ingen svarar"], ["It is Saturday: the contractors do not pick up, and the data science lead is travelling. Meanwhile the bill grows by roughly a month's budget every hour. How long do you wait for an answer before you act without one?", "Det är lördag: konsulterna svarar inte, och analysteamets chef är på resande fot. Under tiden växer räkningen med ungefär en månadsbudget i timmen. Hur länge väntar ni på ett svar innan ni agerar utan?"]),
              pb(["The CFO wants it off", "Ekonomichefen vill stänga"], ["{{person.cfo.name}} says every minute of asking is money the company will never see again, and asks who authorised spending it. Do you defend the wait, or switch everything off without answers?", "{{person.cfo.name}} säger att varje minut av frågande är pengar som företaget aldrig får tillbaka, och frågar vem som godkände att de spenderas. Försvarar ni väntan, eller stänger ni av allt utan svar?"]),
              pb(["Nobody claims them", "Ingen vill kännas vid dem"], ["Everyone you have reached says the machines are not theirs, and policy says nobody uses that region. You are waiting for a yes that may never come. Is “nobody has said no yet” still a reason to wait?", "Alla ni har nått säger att maskinerna inte är deras, och enligt riktlinjerna använder ingen den regionen. Ni väntar på ett ja som kanske aldrig kommer. Är ”ingen har sagt nej ännu” fortfarande ett skäl att vänta?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["After the key is cut", "Efter spärren"], [
              io(["The snapshot holds", "Ögonblicksbilden håller"], ["The snapshot finishes and the machine's disk is preserved: mining software, its configuration and a payout address. {{person.cloudLead.name}} says this is exactly what the provider will want to see.", "Ögonblicksbilden blir klar och maskinens disk är säkrad: brytningsprogrammet, dess inställningar och en utbetalningsadress. {{person.cloudLead.name}} säger att det är precis vad leverantören kommer att vilja se."], ["A disk snapshot of one mining machine is preserved as evidence.", "En ögonblicksbild av en brytningsmaskins disk är säkrad som bevis."]),
              io(["The snapshot crawls", "Ögonblicksbilden segar"], ["After fifty minutes the snapshot is barely a third done, and the other machines are still running. {{person.cfo.name}} says the wait has cost another month's budget and wants everything stopped now.", "Efter femtio minuter är ögonblicksbilden knappt till en tredjedel klar, och de andra maskinerna går fortfarande. {{person.cfo.name}} säger att väntan har kostat ännu en månadsbudget och vill att allt stoppas nu."], ["Waiting for the snapshot cost roughly another month's budget.", "Väntan på ögonblicksbilden kostade ungefär ännu en månadsbudget."], { reopen: true }),
              io(["Something else broke", "Något annat gick sönder"], ["Minutes after the identity is disabled, an automated job somewhere starts failing and sending error emails. Nobody on the call can say what it is or who owns it.", "Några minuter efter spärren börjar ett automatiskt jobb någonstans fallera och skicka felmejl. Ingen i samtalet kan säga vad det är eller vem som äger det."], ["Disabling the identity also broke an automated job nobody could name at first.", "Spärren slog också ut ett automatiskt jobb som ingen först kunde namnge."])
            ]),
            ir("i2", { notChosen: "A" }, ["The identity stays live", "Identiteten är kvar"], [
              io(["Still in use", "Fortfarande i bruk"], ["{{person.socLead.name}} checks the audit log: the identity that started the machines made new API calls only minutes ago. Whoever holds it is active right now, and nothing you have done touches it.", "{{person.socLead.name}} kontrollerar granskningsloggen: identiteten som startade maskinerna gjorde nya API-anrop för bara några minuter sedan. Den som har den är aktiv just nu, och inget ni har gjort påverkar den."], ["The attacking identity was still active while you acted.", "Angriparens identitet var fortfarande aktiv medan ni agerade."], { reopen: true }),
              io(["Nothing preserved", "Inget säkrat"], ["{{person.cloudLead.name}} realises that no copy of any machine has been kept. When the provider asks how the machines were used, the only record so far is the bill.", "{{person.cloudLead.name}} inser att ingen kopia av någon maskin har sparats. När leverantören frågar hur maskinerna användes är räkningen hittills det enda underlaget."], ["No copy of any mining machine was kept in the first hours.", "Ingen kopia av någon brytningsmaskin sparades under de första timmarna."]),
              io(["No reaction", "Ingen reaktion"], ["Nothing suggests the attacker has noticed you. {{person.devLead.name}} takes the quiet as a sign that this really is just someone after free computing power.", "Inget tyder på att angriparen har märkt er. {{person.devLead.name}} tar tystnaden som ett tecken på att det verkligen bara är någon som vill åt gratis datorkraft."], ["The attacker showed no visible reaction to your response.", "Angriparen visade ingen synlig reaktion på era åtgärder."])
            ]),
            ir("i3", { chosen: "A" }, ["Stopping the machines", "Maskinerna stoppas"], [
              io(["The meter drops", "Mätaren sjunker"], ["Within minutes of the stop, the hourly cost falls to almost nothing. {{person.cfo.name}} sends a thumbs-up to the whole group and asks whether everyone can go back to their weekend.", "Inom några minuter efter stoppet sjunker timkostnaden till nästan ingenting. {{person.cfo.name}} skickar en tumme upp till hela gruppen och frågar om alla kan återgå till helgen."], ["The hourly cost fell sharply once the machines were stopped.", "Timkostnaden sjönk kraftigt när maskinerna stoppades."]),
              io(["Two will not stop", "Två vägrar stanna"], ["Two of the machines hang in “stopping” for over an hour and are still billed at full rate. The provider's weekend support offers only a ticket queue.", "Två av maskinerna hänger sig i läget ”stoppas” i över en timme och debiteras fortfarande fullt. Leverantörens helgsupport erbjuder bara en ärendekö."], ["Two machines hung while stopping and kept running up costs for an hour.", "Två maskiner hängde sig vid stoppet och drog kostnader i ytterligare en timme."]),
              io(["Stopped, not gone", "Stoppade, inte borta"], ["{{person.cloudLead.name}} notes that stopped machines keep their large disks, which are still billed and still hold whatever the attacker left on them. Nobody has decided whether they are evidence or waste.", "{{person.cloudLead.name}} påpekar att stoppade maskiner behåller sina stora diskar, som fortfarande kostar pengar och fortfarande innehåller det angriparen lämnade kvar. Ingen har bestämt om de är bevis eller skräp."], ["The stopped machines' disks remain, billed, with no decision on keeping them.", "De stoppade maskinernas diskar finns kvar och kostar, utan beslut om de ska sparas."])
            ]),
            ir("i4", { chosen: "A" }, ["The CIO hears of it", "Beskedet når IT-chefen"], [
              io(["Full backing", "Fullt stöd"], ["{{person.cio.name}} calls in from a family lunch and backs every step, including disabling an identity nobody could name: “Better a broken job than an open door.”", "{{person.cio.name}} ringer in från en familjelunch och står bakom varje steg, även spärren av en identitet som ingen kunde namnge: ”Hellre ett trasigt jobb än en öppen dörr.”"], ["The CIO endorsed the containment steps, including the disabled identity.", "IT-chefen ställde sig bakom åtgärderna, även den spärrade identiteten."]),
              io(["Turn it back on", "Slå på den igen"], ["{{person.cio.name}} is furious that a system identity was disabled without asking: it might run something critical before Monday. {{person.cio.name}} wants it re-enabled until its owner is found.", "{{person.cio.name}} är rasande över att en systemidentitet spärrades utan att någon frågade: den kan köra något kritiskt före måndag. {{person.cio.name}} vill att den slås på igen tills ägaren är hittad."], ["The CIO demanded the identity be re-enabled until its owner is found.", "IT-chefen krävde att identiteten slås på igen tills ägaren hittats."], { reopen: true }),
              io(["Log every step", "Logga varje steg"], ["{{person.cio.name}} asks for every action to be written down with a time and a name before anyone does anything more. It slows the team down, and nobody is sure who should keep the log.", "{{person.cio.name}} vill att varje åtgärd skrivs ner med tid och namn innan någon gör något mer. Det bromsar teamet, och ingen vet säkert vem som ska föra loggen."], ["Every action must now be logged with a time and a name.", "Varje åtgärd ska nu loggas med tid och namn."])
            ]),
            ir("i5", { chosen: "B" }, ["After the mass deletion", "Efter massraderingen"], [
              io(["The bill flattens", "Räkningen planar ut"], ["The cost curve flattens within minutes. {{person.cfo.name}} calls it the quickest decision of the year, and someone suggests writing the incident up as a billing error.", "Kostnadskurvan planar ut inom några minuter. {{person.cfo.name}} kallar det årets snabbaste beslut, och någon föreslår att incidenten skrivs ihop som ett faktureringsfel."], ["The spending stopped rising within minutes of the deletion.", "Kostnaden slutade stiga inom några minuter efter raderingen."]),
              io(["A second project", "Ett andra projekt"], ["The deletion only covered the project the team was looking at. {{person.cloudLead.name}} now finds more GPU machines running in the same region under another project in the account, untouched.", "Raderingen omfattade bara det projekt teamet tittade på. {{person.cloudLead.name}} hittar nu fler GPU-maskiner i samma region under ett annat projekt i kontot, helt orörda."], ["More mining machines ran under a second project the deletion missed.", "Fler brytningsmaskiner körde i ett andra projekt som raderingen missade."], { reopen: true }),
              io(["Your name in the log", "Ert namn i loggen"], ["The mass deletion was run from {{person.cloudLead.name}}'s own admin account. The audit log now mixes hundreds of your actions with the attacker's, and sorting them out will take time.", "Massraderingen kördes från {{person.cloudLead.name}}s eget administratörskonto. Granskningsloggen blandar nu hundratals av era åtgärder med angriparens, och det kommer att ta tid att sortera ut dem."], ["Your deletions are interleaved with the attacker's actions in the audit log.", "Era raderingar är insprängda bland angriparens åtgärder i granskningsloggen."])
            ]),
            ir("i6", { chosen: "B" }, ["The bill lags behind", "Räkningen släpar efter"], [
              io(["Alerts keep firing", "Larmen fortsätter"], ["Billing data runs hours behind, so budget alerts keep reaching {{person.cfo.name}}'s phone long after the deletion. Nobody can prove from the bill that the spending has really stopped.", "Faktureringsdatan ligger flera timmar efter, så budgetlarmen fortsätter att nå {{person.cfo.name}}s telefon långt efter raderingen. Ingen kan visa med räkningen att kostnaden verkligen har stannat."], ["Billing lags by hours; the bill cannot yet confirm the spending stopped.", "Faktureringen släpar flera timmar; räkningen kan ännu inte bekräfta att kostnaden stannat."]),
              io(["Forecast revised", "Prognosen sänks"], ["By late morning the monthly forecast drops back towards normal. Finance is relieved, and the number spreads through the company as proof that the problem is solved.", "Fram emot lunch sjunker månadsprognosen tillbaka mot det normala. Ekonomiavdelningen andas ut, och siffran sprids i företaget som bevis på att problemet är löst."], ["The monthly forecast fell back towards normal after the deletion.", "Månadsprognosen sjönk tillbaka mot det normala efter raderingen."]),
              io(["The group chat empties", "Gruppchatten tystnar"], ["With the machines gone, half the responders log off for the weekend. When {{person.socLead.name}} posts a question an hour later, almost nobody answers.", "När maskinerna är borta loggar hälften av de inblandade ut för helgen. När {{person.socLead.name}} ställer en fråga en timme senare svarar nästan ingen."], ["Several responders went offline for the weekend after the deletion.", "Flera av de inblandade gick offline för helgen efter raderingen."])
            ]),
            ir("i7", { chosen: "C" }, ["The data science lead calls", "Analysteamets chef ringer"], [
              io(["One might be ours", "En kan vara vår"], ["The data science lead calls back from an airport: one of the machines in that region might be a colleague's weekend training run, but there is no way to tell which from a phone.", "Analysteamets chef ringer tillbaka från en flygplats: en av maskinerna i regionen kan vara en kollegas träningskörning över helgen, men det går inte att se vilken från en telefon."], ["The data science lead said one machine in the region might be theirs.", "Analysteamets chef sa att en maskin i regionen kanske är deras."]),
              io(["Please wait for Monday", "Vänta till måndag"], ["The data science lead asks you not to touch anything until the team can check on Monday: losing a weekend run would cost them a week. {{person.cfo.name}} asks what Monday will cost.", "Analysteamets chef ber er att inte röra något förrän teamet kan kontrollera på måndag: att förlora en helgkörning skulle kosta dem en vecka. {{person.cfo.name}} frågar vad måndag kommer att kosta."], ["The data science team asked that nothing be touched before Monday.", "Analysteamet bad att inget rörs före måndag."], { reopen: true }),
              io(["Not until tonight", "Inte förrän i kväll"], ["The data science lead is travelling without a laptop and can only check this evening. Until then, the answer is “probably not ours”.", "Analysteamets chef är på resa utan dator och kan kontrollera först i kväll. Fram till dess är svaret ”förmodligen inte våra”."], ["The data science team cannot confirm anything before this evening.", "Analysteamet kan inte bekräfta något före i kväll."])
            ]),
            ir("i8", { chosen: "C" }, ["While you wait", "Medan ni väntar"], [
              io(["A quota request", "En kvotbegäran"], ["{{person.cloudLead.name}} spots a pending request, made within the last hour, to raise the GPU quota in a second region nobody uses. The provider has not approved it yet.", "{{person.cloudLead.name}} upptäcker en väntande begäran, gjord den senaste timmen, om att höja GPU-kvoten i ytterligare en region som ingen använder. Leverantören har inte godkänt den ännu."], ["Someone requested more GPU quota in a second region while you waited.", "Någon begärde mer GPU-kvot i en andra region medan ni väntade."], { reopen: true }),
              io(["The cost levels off", "Kostnaden planar ut"], ["The hourly cost stops climbing and holds steady. Some on the call take that as a sign that there is time to wait for proper answers.", "Timkostnaden slutar stiga och ligger stilla. En del i samtalet tar det som ett tecken på att det finns tid att vänta på ordentliga svar."], ["The hourly cost held steady during the wait.", "Timkostnaden låg stilla under väntan."]),
              io(["Rumours spread", "Rykten sprids"], ["All the asking around has put the question in several group chats. By lunch, people across the company are guessing, and one rumour says the company has been hacked.", "Allt frågande har spridit frågan till flera gruppchattar. Till lunch gissar folk i hela företaget, och ett rykte säger att företaget har blivit hackat."], ["Rumours of a hack are spreading inside the company.", "Rykten om ett intrång sprids inom företaget."])
            ])
          ]
        }),
        facilitator: fac(
          ["The meter is loud and urgent; the access behind it matters more.", "Mätaren är högljudd och brådskande; åtkomsten bakom den betyder mer."],
          ["Kill the credential, preserve a sample, then stop the machines.", "Döda inloggningen, säkra ett exempel och stoppa sedan maskinerna."],
          [["Ask: if you delete them now, how will you know how they got in?", "Fråga: om ni raderar dem nu, hur ska ni då veta hur de kom in?"]]
        )
      },
      {
        id: "p2",
        mandatory: true,
        clock: 120,
        title: L(["Yesterday's commit", "Gårdagens incheckning"]),
        twist: L(["The machines were started with an access key belonging to a contractor's reporting project. The key was committed to a public code repository yesterday afternoon and found within hours.", "Maskinerna startades med en åtkomstnyckel som hör till en konsults rapportprojekt. Nyckeln checkades in i ett öppet kodförråd i går eftermiddag och hittades inom några timmar."]),
        twistKind: "cause",
        branches: [
          { when: { decision: "d1", option: "B" }, narrativeAppend: { en: "Because every machine in the region was deleted, a data team's legitimate weekend job was wiped along with the miners.", sv: "Eftersom varje maskin i regionen raderades suddades ett datateams legitima helgjobb ut tillsammans med utvinningen." } }
        ],
        assumptionChallenged: L(["Someone hacked into our cloud account.", "Någon har hackat sig in i vårt molnkonto."]),
        reveals: ["hf-key"],
        narrative: L([
          "{{time.T+120|clock}}. The cloud audit log names the culprit, and it is not a person. Every machine was started with one access key, created four months ago for a small reporting project.\n\n{{person.devLead.name}} searches the public code-hosting site for the key's first characters. The result appears in seconds, in a repository with the contractor's name on it.",
          "Klockan {{time.T+120|clock}}. Molnplattformens granskningslogg pekar ut den skyldige, och det är ingen person. Varje maskin startades med en och samma åtkomstnyckel, skapad för fyra månader sedan för ett litet rapportprojekt.\n\n{{person.devLead.name}} söker på den öppna kodtjänsten efter nyckelns första tecken. Träffen dyker upp på några sekunder, i ett kodförråd med konsultens namn på."
        ]),
        injects: [
          inj("i2-1", 120, "authLog", "person.cloudLead", "high", "confirmed", [
            "Cloud audit: RunInstances × {{num.gpus}}, CreateCluster, ListSecrets — all by access key AKIA…7Q2 (“reporting-tool”). First use 23:40 yesterday from {{asset.attackerIp}}. Key created four months ago; never rotated.",
            "Molnets granskningslogg: RunInstances × {{num.gpus}}, CreateCluster, ListSecrets – alla med åtkomstnyckel AKIA…7Q2 (”reporting-tool”). Första användning 23.40 i går från {{asset.attackerIp}}. Nyckeln skapad för fyra månader sedan; aldrig bytt."
          ], { reveals: ["hf-key"], tests: ["lo1", "lo4"] }),
          inj("i2-2", 150, "threatIntel", "threatIntel", "medium", "confirmed", [
            "Keys published in public repositories are typically found by automated scanners within minutes to hours. Mining is the most common first use; credential theft is the most common second.",
            "Nycklar som publiceras i öppna kodförråd hittas vanligen av automatiska skannrar inom minuter till timmar. Kryptobrytning är den vanligaste första användningen; stöld av inloggningsuppgifter den vanligaste andra."
          ], { tests: ["lo2"] })
        ],
        questions: {
          technical: [
            q("What could that key do besides start machines?", "Vad kunde den nyckeln göra förutom att starta maskiner?", ["cloudLead", "ciso"]),
            q("How do you get the key out of the repository's history, not only the latest version?", "Hur får ni bort nyckeln ur kodförrådets historik, inte bara ur den senaste versionen?", ["devLead"]),
            q("Did snapshotting a machine before stopping the rest pay off?", "Lönade det sig att ta en ögonblicksbild av en maskin innan resten stoppades?", ["socLead"], "d1")
          ],
          executive: [
            q("Is this the contractor's fault, yours, or both?", "Är det här konsultens fel, ert, eller båda?", ["supplierManager", "legal"]),
            q("What does your contract with the contractor say about credentials?", "Vad säger ert avtal med konsulten om inloggningsuppgifter?", ["legal", "supplierManager"]),
            q("If you had deleted everything this morning, would you know this now?", "Om ni hade raderat allt i morse, hade ni vetat det här nu?", ["incidentCommander"], "d1")
          ]
        },
        challenges: [ch("The key also has permissions nobody remembers granting.", "Nyckeln har också behörigheter som ingen minns att de gav.")],
        decision: dec("d2", "cloudLead", ["How do you deal with the key?", "Hur hanterar ni nyckeln?"], [
          ["Delete the key, review everything it did since creation, and scan for other keys.", "Radera nyckeln, gå igenom allt den gjort sedan den skapades och sök efter andra nycklar."],
          ["Rotate the key and give the contractor the new one.", "Byt nyckeln och ge konsulten den nya."],
          ["Delete the key and close the incident once the machines are gone.", "Radera nyckeln och avsluta incidenten när maskinerna är borta."]
        ], {
          knowns: [["A long-lived, broad key was public for hours.", "En långlivad nyckel med breda behörigheter var offentlig i timmar."]],
          uncertainties: [["Everything the key was used for besides mining.", "Allt nyckeln användes till förutom kryptobrytning."]],
          tradeoffs: {
            operational: ["A full review of four months of activity takes days.", "En fullständig genomgång av fyra månaders aktivitet tar dagar."],
            security: ["Closing at “machines gone” assumes the attacker only wanted mining.", "Att avsluta vid ”maskinerna borta” förutsätter att angriparen bara ville bryta krypto."],
            legal: ["Contract terms decide who pays for the bill.", "Avtalsvillkoren avgör vem som betalar räkningen."],
            reputational: ["Nobody outside knows yet.", "Ingen utanför vet ännu."]
          },
          evaluation: [["Asks what else the key could do before closing", "Frågar vad mer nyckeln kunde göra innan ärendet avslutas"]],
          pushback: {
            A: [
              pb(["Four months of logs", "Fyra månaders loggar"], ["{{person.socLead.name}} estimates days to review four months of activity, and the oldest weeks of logs may already be gone. Management wants an answer today. Do you narrow the review to the last few days to get one?", "{{person.socLead.name}} räknar med flera dagar för att gå igenom fyra månaders aktivitet, och de äldsta veckornas loggar kan redan vara borta. Ledningen vill ha ett svar i dag. Smalnar ni av genomgången till de senaste dagarna för att få ett?"]),
              pb(["The report tool stops", "Rapportverktyget stannar"], ["Deleting the key stops the contractor's reporting tool, which feeds Monday's management report. The contractor asks for a replacement key today. Do you give them one before the review is finished?", "När nyckeln raderas stannar konsultens rapportverktyg, som matar måndagens ledningsrapport. Konsulten ber om en ny nyckel i dag. Ger ni dem en innan genomgången är klar?"]),
              pb(["Not your repositories", "Inte era kodförråd"], ["The contractor says their other repositories are their own property and declines to let you scan them. Your contract is silent on it. Do you push them on a Saturday, or scan only what you own and accept the gap?", "Konsulten säger att deras andra kodförråd är deras egendom och vill inte låta er söka igenom dem. Avtalet säger ingenting om saken. Pressar ni dem en lördag, eller söker ni bara i det ni äger och accepterar luckan?"])
            ],
            B: [
              pb(["Same key, new name", "Samma nyckel, nytt namn"], ["The new key has exactly the same broad permissions as the old one, including the right to list cluster secrets. Nobody has asked why a reporting tool needs them. Are you handing out the same risk under a new name?", "Den nya nyckeln har exakt samma breda behörigheter som den gamla, inklusive rätten att lista klustrets hemligheter. Ingen har frågat varför ett rapportverktyg behöver dem. Delar ni ut samma risk under ett nytt namn?"]),
              pb(["Where will it live?", "Var ska den ligga?"], ["The contractor asks where to put the new key, because their tool reads it from a configuration file in the repository. That is how the first one leaked. Do you trust the same process with the second?", "Konsulten frågar var den nya nyckeln ska ligga, eftersom deras verktyg läser den från en konfigurationsfil i kodförrådet. Det var så den första läckte. Litar ni på samma process med den andra?"]),
              pb(["Legal says wait", "Juristen säger vänta"], ["{{person.legal.name}} asks you to hold: handing the contractor fresh credentials before anyone has settled what went wrong could weaken your position on who pays the bill. Do you keep the contractor working, or cut them off until it is settled?", "{{person.legal.name}} ber er avvakta: att ge konsulten nya inloggningsuppgifter innan någon har rett ut vad som gick fel kan försvaga er position om vem som betalar räkningen. Låter ni konsulten fortsätta arbeta, eller stänger ni ute dem tills det är utrett?"])
            ],
            C: [
              pb(["One line in the log", "En rad i loggen"], ["{{person.cloudLead.name}} points at one line in the audit log: the key called ListSecrets in the test cluster. Mining does not need secrets. Can you close an incident with a line in the log that nobody has explained?", "{{person.cloudLead.name}} pekar på en rad i granskningsloggen: nyckeln anropade ListSecrets i testklustret. Kryptobrytning behöver inga hemligheter. Kan ni avsluta en incident med en rad i loggen som ingen har förklarat?"]),
              pb(["The CISO won't sign", "CISO skriver inte under"], ["{{person.ciso.name}} refuses to sign the closure: a broad key that was public for hours and never rotated could have done far more than start machines. Who overrules the CISO, and on what evidence?", "{{person.ciso.name}} vägrar skriva under avslutet: en bred nyckel som var offentlig i timmar och aldrig byttes kan ha gjort mycket mer än att starta maskiner. Vem kör över CISO, och med vilka belägg?"]),
              pb(["Still in the history", "Finns kvar i historiken"], ["The key is deleted, but the commit is still public in the repository's history and has already been copied by others. Whatever else sits in that repository is exposed too. Who checks that, if the incident is closed?", "Nyckeln är raderad, men incheckningen finns kvar öppet i kodförrådets historik och har redan kopierats av andra. Allt annat som ligger i det kodförrådet är också exponerat. Vem kontrollerar det, om incidenten är avslutad?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["Reviewing the key's history", "Genomgången av nyckelns historik"], [
              io(["The first pass is clean", "Första genomgången är ren"], ["{{person.socLead.name}}'s first pass, over compute and identity events only, finds nothing beyond the machine launches and the calls already known. The rest of the logs are still being exported. Someone says this may be as bad as it gets.", "{{person.socLead.name}}s första genomgång, som bara omfattar beräknings- och identitetshändelser, hittar inget utöver maskinstarterna och de anrop som redan är kända. Resten av loggarna håller fortfarande på att exporteras. Någon menar att värre än så blir det nog inte."], ["A first pass over compute and identity events found nothing new.", "En första genomgång av beräknings- och identitetshändelser hittade inget nytt."]),
              io(["The logs run short", "Loggarna räcker inte"], ["The audit log export only reaches back ninety days. The key's first weeks of life can no longer be reviewed, and nobody can say what it was used for then.", "Exporten av granskningsloggen går bara nittio dagar bakåt. Nyckelns första veckor går inte längre att granska, och ingen kan säga vad den användes till då."], ["The key's first weeks of activity can no longer be reviewed.", "Nyckelns första veckor av aktivitet går inte längre att granska."]),
              io(["The contractor says no", "Konsulten säger nej"], ["The contractor's lawyer writes that their other repositories are their property and may not be scanned. Without them, your hunt for other keys covers only what you own.", "Konsultens jurist skriver att deras övriga kodförråd är deras egendom och inte får genomsökas. Utan dem täcker ert sökande efter andra nycklar bara det ni själva äger."], ["The contractor has refused a scan of its own repositories for now.", "Konsulten har tills vidare vägrat låta sina egna kodförråd genomsökas."], { reopen: true })
            ]),
            ir("i2", { notChosen: "A" }, ["The history stays unread", "Historiken förblir oläst"], [
              io(["Thanks from the top", "Tack från ledningen"], ["{{person.ceo.name}} sends a note thanking the team for sorting it out before Monday. Inside the company, the story is now “a billing scare, handled”.", "{{person.ceo.name}} skickar ett tack till teamet för att det löstes före måndag. Internt är berättelsen nu ”en faktureringsskräck, hanterad”."], ["Management sees the incident as a billing scare that has been handled.", "Ledningen ser incidenten som en faktureringsskräck som är hanterad."]),
              io(["A researcher writes", "En forskare hör av sig"], ["A security researcher emails: they saw your key in the public repository yesterday and ask whether you have checked everything it could reach, not only the machines.", "En säkerhetsforskare mejlar: hen såg er nyckel i det öppna kodförrådet i går och undrar om ni har kontrollerat allt den kunde nå, inte bara maskinerna."], ["An outside researcher has asked what else the leaked key could reach.", "En extern forskare har frågat vad mer den läckta nyckeln kunde nå."], { reopen: true }),
              io(["Still in the copies", "Kvar i kopiorna"], ["The contractor has removed the file, but the commit lives on in copies of the repository that others made overnight. Nobody can say who made them or why.", "Konsulten har tagit bort filen, men incheckningen lever kvar i kopior av kodförrådet som andra gjorde under natten. Ingen kan säga vem som gjorde dem eller varför."], ["Copies of the leaked commit remain public, made by unknown accounts.", "Kopior av den läckta incheckningen finns kvar öppet, gjorda av okända konton."])
            ]),
            ir("i3", { chosen: "A" }, ["The secrets scan", "Sökningen efter hemligheter"], [
              io(["Thousands of hits", "Tusentals träffar"], ["The first scan of your repositories returns thousands of hits, almost all test strings and example values. Sorting real secrets from the noise will take days.", "Den första sökningen i era kodförråd ger tusentals träffar, nästan alla teststrängar och exempelvärden. Att skilja riktiga hemligheter från bruset kommer att ta flera dagar."], ["The first secrets scan produced thousands of mostly false hits.", "Den första sökningen efter hemligheter gav tusentals mestadels falska träffar."]),
              io(["The busy ones are clean", "De aktiva är rena"], ["A quick scan of the ten most active repositories finds no other cloud keys. Several people want to call the hunt finished.", "En snabb sökning i de tio mest aktiva kodförråden hittar inga andra molnnycklar. Flera vill förklara letandet avslutat."], ["A quick scan of the most active repositories found no other cloud keys.", "En snabb sökning i de mest aktiva kodförråden hittade inga andra molnnycklar."]),
              io(["The old server", "Den gamla servern"], ["Dozens of archived repositories sit on a legacy code server that nobody still has a working login for. They cannot be scanned until someone finds a way in.", "Dussintals arkiverade kodförråd ligger på en gammal kodserver som ingen längre har en fungerande inloggning till. De går inte att söka igenom förrän någon hittar ett sätt att komma in."], ["Archived repositories on a legacy server cannot be scanned for now.", "Arkiverade kodförråd på en gammal server går inte att söka igenom just nu."])
            ]),
            ir("i4", { chosen: "A" }, ["Who made the key?", "Vem skapade nyckeln?"], [
              io(["Someone who left", "Någon som har slutat"], ["The review shows the key was created by an engineer who left the company two months ago. Nobody inherited the reporting project, or knew the key existed.", "Genomgången visar att nyckeln skapades av en tekniker som slutade för två månader sedan. Ingen tog över rapportprojektet, eller visste att nyckeln fanns."], ["The key's creator has left, and nobody inherited responsibility for it.", "Den som skapade nyckeln har slutat, och ingen har tagit över ansvaret."]),
              io(["An admin template", "En administratörsmall"], ["The key was created through an approved ticket, with permissions copied from an administrator template “to save time”. The approval is signed by someone sitting in the room.", "Nyckeln skapades via ett godkänt ärende, med behörigheter kopierade från en administratörsmall ”för att spara tid”. Godkännandet är signerat av någon som sitter i rummet."], ["The key's broad permissions were approved in a ticket, copied from an admin template.", "Nyckelns breda behörigheter godkändes i ett ärende, kopierade från en administratörsmall."]),
              io(["A shared login", "En delad inloggning"], ["The key was created from a shared administrator login that five people use. There is no way to tell which of them did it.", "Nyckeln skapades från en delad administratörsinloggning som fem personer använder. Det går inte att avgöra vem av dem som gjorde det."], ["The key was created from a shared admin login used by several people.", "Nyckeln skapades från en delad administratörsinloggning som flera använder."])
            ]),
            ir("i5", { chosen: "B" }, ["Handing over the new key", "Den nya nyckeln lämnas över"], [
              io(["Sent by email", "Skickad med mejl"], ["The contractor asked for the new key by email, and someone replied with it in plain text before anyone objected. It now sits in two mailboxes outside your control.", "Konsulten bad om den nya nyckeln per mejl, och någon svarade med den i klartext innan någon hann invända. Den ligger nu i två brevlådor utanför er kontroll."], ["The replacement key was sent to the contractor in a plain email.", "Den nya nyckeln skickades till konsulten i ett vanligt mejl."], { reopen: true }),
              io(["The tool is back", "Verktyget är igång"], ["The reporting tool runs again within the hour. The contractor thanks you, Monday's management report is safe, and the incident feels finished.", "Rapportverktyget är igång igen inom en timme. Konsulten tackar, måndagens ledningsrapport är räddad och incidenten känns avslutad."], ["The contractor's reporting tool is running again on the new key.", "Konsultens rapportverktyg går igen med den nya nyckeln."]),
              io(["Who receives it?", "Vem tar emot den?"], ["The developer who built the tool has moved to another assignment, and nobody at the contractor can say who should receive the new key or where it will be stored.", "Utvecklaren som byggde verktyget har gått till ett annat uppdrag, och ingen hos konsulten kan säga vem som ska ta emot den nya nyckeln eller var den ska förvaras."], ["Nobody at the contractor owns the new key.", "Ingen hos konsulten äger den nya nyckeln."])
            ]),
            ir("i6", { chosen: "B" }, ["The old key's last hours", "Den gamla nyckelns sista timmar"], [
              io(["Left active", "Lämnad aktiv"], ["Two hours after the rotation, {{person.cloudLead.name}} notices that the procedure only created a new key: the leaked one was never switched off and still accepts calls.", "Två timmar efter bytet märker {{person.cloudLead.name}} att rutinen bara skapade en ny nyckel: den läckta stängdes aldrig av och tar fortfarande emot anrop."], ["The leaked key stayed active for two hours after the rotation.", "Den läckta nyckeln var aktiv i två timmar efter bytet."]),
              io(["A clean cut", "Ett rent snitt"], ["The old key is deactivated within minutes and the tool switches over without a hitch. Everyone on the call agrees the problem is closed.", "Den gamla nyckeln inaktiveras inom några minuter och verktyget byter utan problem. Alla i samtalet är överens om att problemet är löst."], ["The old key was deactivated within minutes of the rotation.", "Den gamla nyckeln inaktiverades inom några minuter efter bytet."]),
              io(["Someone keeps trying", "Någon fortsätter försöka"], ["After the rotation, the audit log shows failed calls with the old key every few minutes from {{asset.attackerIp}}. Someone still expects it to work.", "Efter bytet visar granskningsloggen misslyckade anrop med den gamla nyckeln med några minuters mellanrum från {{asset.attackerIp}}. Någon räknar fortfarande med att den ska fungera."], ["Failed calls with the old key keep arriving from an outside address.", "Misslyckade anrop med den gamla nyckeln fortsätter komma från en extern adress."])
            ]),
            ir("i7", { chosen: "C" }, ["The closure report", "Avslutsrapporten"], [
              io(["Signed and closed", "Påskriven och stängd"], ["{{person.cio.name}} signs the closure and the on-call rota goes back to normal. Most of the team switches off their phones and goes back to the weekend.", "{{person.cio.name}} skriver under avslutet och jourschemat går tillbaka till det vanliga. De flesta i teamet stänger av telefonen och återgår till helgen."], ["The incident team was stood down when the incident was closed.", "Incidentteamet avvecklades när incidenten avslutades."]),
              io(["The checklist question", "Frågan i checklistan"], ["Internal audit's closure checklist asks: “Was any data accessed? Yes / No.” Nobody can tick either box with evidence.", "Internrevisionens checklista för avslut frågar: ”Har några data lästs? Ja / Nej.” Ingen kan kryssa i någon av rutorna med belägg."], ["Nobody could say with evidence whether data was accessed.", "Ingen kunde med belägg säga om data hade lästs."], { reopen: true }),
              io(["Your insurer asks", "Ert försäkringsbolag frågar"], ["Your own cyber insurer, told about the bill, asks for the root cause and the full scope before considering a claim. The closure note has neither.", "Ert eget cyberförsäkringsbolag, som fått höra om räkningen, vill ha grundorsak och full omfattning innan det överväger ett ersättningsanspråk. Avslutsnoteringen har ingetdera."], ["Your cyber insurer wants root cause and scope before any claim.", "Ert cyberförsäkringsbolag vill ha grundorsak och omfattning före ett anspråk."])
            ]),
            ir("i8", { chosen: "C" }, ["After the closure", "Efter avslutet"], [
              io(["The contractor wants in", "Konsulten vill in igen"], ["With the incident closed, the contractor asks for a new key so the reporting tool can run before Monday. Nobody owns the question, and it lands on {{person.cloudLead.name}}'s desk.", "När incidenten är avslutad ber konsulten om en ny nyckel så att rapportverktyget kan köras före måndag. Ingen äger frågan, och den hamnar på {{person.cloudLead.name}}s bord."], ["The contractor is asking for new access, and nobody owns the decision.", "Konsulten ber om ny åtkomst, och ingen äger beslutet."]),
              io(["Logs roll off", "Loggarna rensas"], ["With the incident closed, nobody extends log retention. The routine clean-up keeps deleting the oldest audit logs every night.", "När incidenten är avslutad är det ingen som förlänger lagringstiden för loggar. Den vanliga rensningen fortsätter att radera de äldsta granskningsloggarna varje natt."], ["Log retention was not extended when the incident was closed.", "Lagringstiden för loggar förlängdes inte när incidenten avslutades."]),
              io(["A quiet night", "En lugn natt"], ["The first hours after the closure pass without a single alert. {{person.devLead.name}} says it proves the attacker took the miners and left.", "De första timmarna efter avslutet går utan ett enda larm. {{person.devLead.name}} säger att det bevisar att angriparen tog sin brytning och försvann."], ["The first hours after closing passed without a single alert.", "De första timmarna efter avslutet gick utan ett enda larm."])
            ])
          ]
        }),
        facilitator: fac(
          ["Cause found; now the trap is to stop at the obvious use of the key.", "Orsaken hittad; nu är fällan att stanna vid den uppenbara användningen av nyckeln."],
          ["Delete the key, review its full history, and hunt for siblings.", "Radera nyckeln, gå igenom hela dess historik och leta efter liknande nycklar."],
          [["Ask: if you had this key, what would you do before mining?", "Fråga: om ni hade den här nyckeln, vad skulle ni göra före kryptobrytningen?"]]
        )
      },
      {
        id: "p3",
        clock: 300,
        priority: 1,
        title: L(["Notice of abuse", "Meddelande om missbruk"]),
        twist: L(["The cloud provider has flagged the account for abuse. Unless you confirm containment within 24 hours, it will suspend the whole account, including production.", "Molnleverantören har flaggat kontot för missbruk. Om ni inte bekräftar att det är stoppat inom ett dygn kommer hela kontot att stängas av, inklusive produktionen."]),
        twistKind: "authority",
        reconsider: { decision: "d1", pressure: { en: "The provider will suspend the whole account unless you confirm containment. If you took a snapshot first, you have the evidence and the bill ran on. If you deleted everything, you stopped it and have little to show them.", sv: "Leverantören stänger av hela kontot om ni inte bekräftar att det är under kontroll. Om ni tog en ögonblicksbild först har ni bevisen och fakturan fortsatte ticka. Om ni raderade allt stoppade ni det och har lite att visa dem." } },
        assumptionChallenged: L(["Our cloud provider is on our side.", "Vår molnleverantör står på vår sida."]),
        narrative: L([
          "{{time.T+300|clock}}. The machines are stopped and the key deleted. The team is starting to relax when an automated email arrives from the cloud provider's trust and safety team.\n\nIt is polite and firm. The provider's systems noticed the mining before you did, and its rules allow it to protect its platform from accounts that misbehave, whether or not the owner meant it.",
          "Klockan {{time.T+300|clock}}. Maskinerna är stoppade och nyckeln raderad. Teamet börjar slappna av när ett automatiskt mejl kommer från molnleverantörens avdelning för förtroende och säkerhet.\n\nDet är artigt och bestämt. Leverantörens system märkte kryptobrytningen innan ni gjorde det, och dess regler tillåter den att skydda plattformen mot konton som missköter sig, oavsett om ägaren menade det eller inte."
        ]),
        injects: [
          inj("i3-1", 300, "supplierNotice", "vendor", "high", "confirmed", [
            "{{supplier.cloud}} Trust & Safety: “Activity consistent with unauthorised cryptocurrency mining was detected. Confirm containment and root cause within 24 hours, or the account will be suspended.”",
            "{{supplier.cloud}} Trust & Safety: ”Aktivitet som stämmer med obehörig kryptobrytning har upptäckts. Bekräfta att den stoppats och ange grundorsak inom 24 timmar, annars stängs kontot av.”"
          ], { tests: ["lo3"] })
        ],
        questions: {
          technical: [
            q("What evidence of containment will the provider accept?", "Vilka belägg för att det är stoppat accepterar leverantören?", ["cloudLead"]),
            q("Is production in the same account as the test cluster, and why?", "Ligger produktionen i samma konto som testklustret, och varför?", ["cloudLead", "cio"]),
            q("Did the full review of the key's history find anything yet?", "Har den fullständiga genomgången av nyckelns historik hittat något ännu?", ["socLead"], "d2")
          ],
          executive: [
            q("What happens to the business if the account is suspended tomorrow?", "Vad händer med verksamheten om kontot stängs av i morgon?", ["cio", "cfo"]),
            q("Who has a relationship with the provider that can help?", "Vem har en relation till leverantören som kan hjälpa?", ["supplierManager"]),
            q("Would closing the incident at “machines gone” have satisfied the provider?", "Hade det räckt för leverantören om ni avslutat incidenten vid ”maskinerna borta”?", ["cloudLead"], "d2")
          ]
        },
        challenges: [ch("The provider's support line routes weekend abuse cases to email only.", "Leverantörens support skickar missbruksärenden på helger enbart till e-post.")],
        decision: dec("d3", "cio", ["How do you answer the provider?", "Hur svarar ni leverantören?"], [
          ["A clear written report: what happened, what you stopped, what you are still checking, with a named contact.", "En tydlig skriftlig rapport: vad som hände, vad ni stoppat, vad ni fortfarande kontrollerar, med en namngiven kontakt."],
          ["A short confirmation that the machines are gone.", "En kort bekräftelse på att maskinerna är borta."],
          ["Escalate through your account manager to stop the deadline.", "Eskalera via er kundansvarige för att stoppa tidsfristen."]
        ], {
          knowns: [["The provider can suspend the whole account.", "Leverantören kan stänga av hela kontot."]],
          uncertainties: [["What the provider will consider sufficient.", "Vad leverantören kommer att anse vara tillräckligt."]],
          tradeoffs: {
            operational: ["A thorough report takes hours you also need for the investigation.", "En grundlig rapport tar timmar som ni också behöver för utredningen."],
            security: ["Overstating containment is risky if more is found later.", "Att överdriva hur väl det stoppats är riskabelt om mer hittas senare."],
            legal: ["The provider's terms bind you either way.", "Leverantörens villkor binder er oavsett."],
            reputational: ["A suspension would be visible to every customer.", "En avstängning skulle synas för varje kund."]
          },
          evaluation: [["Gives the provider honest evidence and keeps the investigation open", "Ger leverantören ärliga belägg och håller utredningen öppen"]],
          pushback: {
            A: [
              pb(["Open questions invite scrutiny", "Öppna frågor lockar granskning"], ["{{person.legal.name}} warns that every open question you list is something the provider can hold you to, and a reason to look wider at your account. Do you still write down what you are still checking, or keep to what you know?", "{{person.legal.name}} varnar för att varje öppen fråga ni listar är något leverantören kan hålla er till, och ett skäl att granska kontot bredare. Skriver ni ändå ner det ni fortfarande kontrollerar, eller håller ni er till det ni vet?"]),
              pb(["The one who knows the logs", "Den som kan loggarna"], ["Only {{person.cloudLead.name}} understands the audit logs well enough to write the report, and it will take most of the afternoon. That is the afternoon the investigation needs. Who writes it instead, and how good will it be?", "Bara {{person.cloudLead.name}} förstår granskningsloggarna tillräckligt väl för att skriva rapporten, och det tar större delen av eftermiddagen. Det är samma eftermiddag som utredningen behöver. Vem skriver den i stället, och hur bra blir den?"]),
              pb(["A named contact, all weekend", "En namngiven kontakt, hela helgen"], ["The named contact must answer the provider through the night and the weekend. Nobody volunteers. Do you name a manager who cannot answer technical questions, or an engineer the investigation cannot spare?", "Den namngivna kontakten måste svara leverantören under natten och helgen. Ingen anmäler sig frivilligt. Anger ni en chef som inte kan svara på tekniska frågor, eller en tekniker som utredningen inte klarar sig utan?"])
            ],
            B: [
              pb(["They asked for root cause", "De bad om grundorsak"], ["The provider's notice asks for containment and root cause. A one-line reply covers neither, and the automated system answers with a reminder of the deadline. Do you send it anyway, and what happens when the clock runs out?", "Leverantörens meddelande ber om bekräftelse på stopp och grundorsak. Ett svar på en rad täcker ingetdera, och det automatiska systemet svarar med en påminnelse om tidsfristen. Skickar ni det ändå, och vad händer när tiden tar slut?"]),
              pb(["Gone is not contained", "Borta är inte stoppat"], ["{{person.socLead.name}} points out that “the machines are gone” is not the same as “the attacker is gone”: nobody has finished checking what else the key did. If more turns up, your confirmation is on record. Do you put your name to it?", "{{person.socLead.name}} påpekar att ”maskinerna är borta” inte är samma sak som ”angriparen är borta”: ingen har gått igenom klart vad mer nyckeln gjorde. Om mer dyker upp finns er bekräftelse på papper. Sätter ni ert namn under den?"]),
              pb(["Betting production", "Satsar produktionen"], ["{{person.cfo.name}} asks what happens to revenue if the provider finds a short email insufficient and suspends the whole account, production included. Is saving a few hours worth that bet?", "{{person.cfo.name}} frågar vad som händer med intäkterna om leverantören tycker att ett kort mejl är otillräckligt och stänger av hela kontot, produktionen inräknad. Är några sparade timmar värda den insatsen?"])
            ],
            C: [
              pb(["Back on Monday", "Tillbaka på måndag"], ["Your account manager's automatic reply says they are back on Monday. The 24 hours run out before then. Do you keep waiting for a person, or write to trust and safety now with what you have?", "Er kundansvariges autosvar säger att hen är tillbaka på måndag. Dygnet går ut före dess. Fortsätter ni vänta på en människa, eller skriver ni till förtroende och säkerhet nu med det ni har?"]),
              pb(["Sales can't stop it", "Säljarna kan inte stoppa det"], ["The account manager calls back but says trust and safety is independent: sales cannot stop an abuse process, only ask them to read your reply. You have spent an hour and still owe them evidence. What do you send?", "Kundansvarige ringer tillbaka men säger att förtroende och säkerhet är fristående: säljsidan kan inte stoppa ett missbruksärende, bara be dem läsa ert svar. Ni har lagt en timme och är fortfarande skyldiga dem belägg. Vad skickar ni?"]),
              pb(["Looks like dodging", "Ser ut som undanflykt"], ["{{person.supplierManager.name}} warns that going around trust and safety to stop their deadline can look like avoiding scrutiny, and such things get noted. Do you want your first contact with them to be a request for an exception?", "{{person.supplierManager.name}} varnar för att gå runt förtroende och säkerhet för att stoppa deras tidsfrist kan se ut som att undvika granskning, och sådant noteras. Vill ni att er första kontakt med dem ska vara en begäran om undantag?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["After the full report", "Efter den fullständiga rapporten"], [
              io(["Suspension paused", "Avstängningen pausad"], ["A person from trust and safety replies within the hour: the report is clear, the suspension is paused, and they expect updates on the open points.", "En person på förtroende och säkerhet svarar inom en timme: rapporten är tydlig, avstängningen är pausad och de förväntar sig uppdateringar om de öppna punkterna."], ["The provider paused the suspension and expects updates on open points.", "Leverantören pausade avstängningen och väntar sig uppdateringar om öppna punkter."]),
              io(["Thirty questions", "Trettio frågor"], ["The provider answers with a questionnaire: thirty questions, with evidence required for every point you listed as still being checked, all due before the original deadline.", "Leverantören svarar med ett frågeformulär: trettio frågor, med krav på belägg för varje punkt ni angav att ni fortfarande kontrollerar, och allt ska in före den ursprungliga tidsfristen."], ["The provider demands evidence for every open point before its deadline.", "Leverantören kräver belägg för varje öppen punkt före sin tidsfrist."]),
              io(["Only a robot answers", "Bara en robot svarar"], ["An automated acknowledgement arrives, and nothing else. The account page still shows the suspension countdown. Nobody can tell whether a person has read the report.", "En automatisk bekräftelse kommer, och inget mer. Kontosidan visar fortfarande nedräkningen till avstängning. Ingen kan avgöra om en människa har läst rapporten."], ["At first the provider only acknowledged the report automatically.", "Till en början bekräftade leverantören bara rapporten automatiskt."])
            ]),
            ir("i2", { notChosen: "A" }, ["No full report sent", "Ingen fullständig rapport"], [
              io(["Not sufficient", "Inte tillräckligt"], ["Trust and safety replies that it has received neither a root cause nor evidence of containment. The deadline stands, and production is in the same account.", "Förtroende och säkerhet svarar att de varken har fått någon grundorsak eller några belägg för att det är stoppat. Tidsfristen står fast, och produktionen ligger i samma konto."], ["The provider found your response insufficient; the deadline stands.", "Leverantören fann ert svar otillräckligt; tidsfristen står fast."], { reopen: true }),
              io(["Marked as contained", "Markerat som stoppat"], ["The provider's case page changes to “containment confirmed”. Nobody asked you for evidence. The room starts to relax.", "Leverantörens ärendesida ändras till ”Stoppat – bekräftat”. Ingen bad er om belägg. Rummet börjar slappna av."], ["The provider marked the case as contained on thin evidence.", "Leverantören markerade ärendet som stoppat på tunt underlag."]),
              io(["Production stutters", "Produktionen hackar"], ["Production starts returning occasional throttling errors. It could be the provider tightening controls on a flagged account, or an ordinary weekend hiccup. Nobody at the provider answers the question.", "Produktionen börjar ge enstaka fel om strypt kapacitet. Det kan vara leverantören som skärper kontrollerna på ett flaggat konto, eller ett vanligt helgfel. Ingen hos leverantören svarar på frågan."], ["Production saw unexplained throttling while the account was flagged.", "Produktionen drabbades av oförklarad strypning medan kontot var flaggat."])
            ]),
            ir("i3", { chosen: "A" }, ["The wording", "Formuleringarna"], [
              io(["Legal trims it", "Juristen stryker"], ["Just before sending, {{person.legal.name}} deletes the list of open questions “to limit exposure”. What remains reads like a confirmation that everything is contained.", "Strax innan rapporten skickas stryker {{person.legal.name}} listan med öppna frågor ”för att begränsa exponeringen”. Det som återstår läses som en bekräftelse på att allt är under kontroll."], ["The report was sent without its list of open questions.", "Rapporten skickades utan sin lista med öppna frågor."], { reopen: true }),
              io(["Signed as written", "Undertecknad som den är"], ["{{person.ciso.name}} signs the report as written, open questions included, and adds a direct phone number. It is the first thing all day that has felt properly done.", "{{person.ciso.name}} skriver under rapporten som den är, med de öppna frågorna, och lägger till ett direktnummer. Det är det första under dagen som känns ordentligt gjort."], ["The CISO signed the report, open questions and a direct number included.", "CISO skrev under rapporten, med öppna frågor och ett direktnummer."]),
              io(["Quoted back", "Citerad tillbaka"], ["Trust and safety replies by quoting one line of your report: the key called ListSecrets in the test cluster. They ask what those secrets protect, and nobody has an answer ready.", "Förtroende och säkerhet svarar genom att citera en rad ur er rapport: nyckeln anropade ListSecrets i testklustret. De frågar vad hemligheterna skyddar, och ingen har ett svar till hands."], ["The provider has asked what the listed cluster secrets protect.", "Leverantören har frågat vad de listade klusterhemligheterna skyddar."])
            ]),
            ir("i4", { chosen: "A" }, ["The provider wants a look", "Leverantören vill titta själv"], [
              io(["Read access granted", "Läsbehörighet beviljad"], ["Trust and safety asks for a read-only role in your account to verify the report. You grant it, and their investigators start looking around.", "Förtroende och säkerhet ber om en roll med läsbehörighet i ert konto för att kontrollera rapporten. Ni beviljar den, och deras utredare börjar titta sig omkring."], ["The provider's investigators have read-only access to your account.", "Leverantörens utredare har läsbehörighet i ert konto."]),
              io(["Legal says no", "Juristen säger nej"], ["{{person.legal.name}} refuses to let the provider into the account without a written agreement. Trust and safety notes the refusal and says it will rely on your report alone.", "{{person.legal.name}} vägrar släppa in leverantören i kontot utan ett skriftligt avtal. Förtroende och säkerhet noterar vägran och säger att de får förlita sig enbart på er rapport."], ["You declined the provider's request for direct access to your account.", "Ni avböjde leverantörens begäran om direkt åtkomst till kontot."]),
              io(["The warning you missed", "Varningen ni missade"], ["The provider mentions that its systems flagged the account overnight, before your budget alert, and emailed a warning. It went to an address nobody has read since a reorganisation.", "Leverantören nämner att dess system flaggade kontot under natten, före ert budgetlarm, och mejlade en varning. Den gick till en adress som ingen har läst sedan en omorganisation."], ["The provider's overnight warning went to an unmonitored address.", "Leverantörens varning under natten gick till en adress som ingen bevakar."])
            ]),
            ir("i5", { chosen: "B" }, ["A one-line confirmation", "En bekräftelse på en rad"], [
              io(["The CISO objects", "CISO invänder"], ["{{person.ciso.name}} writes to the incident commander: “the machines are gone” is not a statement of containment, and the objection should be on record.", "{{person.ciso.name}} skriver till incidentledaren: ”maskinerna är borta” är inget besked om att det är stoppat, och invändningen ska finnas dokumenterad."], ["The CISO formally objected to the short confirmation.", "CISO har formellt invänt mot den korta bekräftelsen."]),
              io(["Responsibility shifts", "Ansvaret flyttas"], ["The provider's automated reply thanks you and notes that, with containment confirmed, any further abuse on the account is the customer's sole responsibility.", "Leverantörens automatiska svar tackar och noterar att när stoppet nu är bekräftat är allt fortsatt missbruk på kontot kundens eget ansvar."], ["The provider now holds you solely responsible for any further abuse.", "Leverantören håller nu er ensamt ansvariga för fortsatt missbruk."]),
              io(["An executive signature", "En chefs underskrift"], ["The provider asks for the confirmation to be re-sent on company letterhead, signed by an executive. {{person.cio.name}} hesitates to sign a sentence nobody has checked.", "Leverantören ber att bekräftelsen skickas på nytt på företagets brevpapper, undertecknad av en chef. {{person.cio.name}} tvekar inför att skriva under en mening som ingen har kontrollerat."], ["The provider wants the confirmation signed by an executive.", "Leverantören vill att bekräftelsen undertecknas av en chef."])
            ]),
            ir("i6", { chosen: "B" }, ["Who speaks for the account?", "Vem talar för kontot?"], [
              io(["Only the owner counts", "Bara ägaren gäller"], ["The provider replies that only the registered account owner can confirm containment. That is {{person.cfo.name}}, who signed the contract and is now on a flight until evening.", "Leverantören svarar att bara kontots registrerade ägare kan bekräfta att det är stoppat. Det är {{person.cfo.name}}, som skrev under avtalet och nu sitter på ett flyg till i kväll."], ["Only the registered owner can confirm, and was unreachable when it mattered.", "Bara den registrerade ägaren kan bekräfta, och gick inte att nå när det gällde."], { reopen: true }),
              io(["Accepted from anyone", "Godtas från vem som helst"], ["The provider updates the case without checking who sent the confirmation. It is a relief, and a little unsettling: anyone could have sent it.", "Leverantören uppdaterar ärendet utan att kontrollera vem som skickade bekräftelsen. Det är en lättnad, och lite oroande: vem som helst kunde ha skickat den."], ["The provider accepted the confirmation without checking the sender.", "Leverantören godtog bekräftelsen utan att kontrollera avsändaren."]),
              io(["Two answers on file", "Två svar i ärendet"], ["It turns out {{person.socLead.name}} had also answered the provider, with a longer and more worried account. The provider asks which of your two answers is correct.", "Det visar sig att {{person.socLead.name}} också har svarat leverantören, med en längre och mer oroad beskrivning. Leverantören frågar vilket av era två svar som stämmer."], ["The provider received two different answers from you.", "Leverantören har fått två olika svar från er."])
            ]),
            ir("i7", { chosen: "C" }, ["The account manager calls", "Kundansvarige ringer"], [
              io(["A conditional extension", "En villkorad förlängning"], ["The account manager gets a senior engineer from trust and safety on the line. The deadline is extended by 24 hours, on condition that a written report arrives first.", "Kundansvarige får en senior tekniker från förtroende och säkerhet i luren. Tidsfristen förlängs med ett dygn, på villkor att en skriftlig rapport kommer in först."], ["The deadline was extended by a day, on condition of a written report.", "Tidsfristen förlängdes ett dygn, på villkor att en skriftlig rapport kommer in."]),
              io(["A sales pitch", "Ett säljsamtal"], ["The account manager uses the call to offer a premium support plan that includes weekend abuse handling. {{person.cfo.name}} cannot tell whether it is help or an upsell.", "Kundansvarige använder samtalet till att erbjuda ett utökat supportavtal som omfattar missbruksärenden på helger. {{person.cfo.name}} kan inte avgöra om det är hjälp eller merförsäljning."], ["The provider offered a paid premium support plan mid-incident.", "Leverantören erbjöd ett betalt utökat supportavtal mitt i incidenten."]),
              io(["Wrong department", "Fel avdelning"], ["The escalation lands with the provider's billing team, which opens a credit case instead. The abuse deadline is untouched, and nobody has written to trust and safety.", "Eskaleringen hamnar hos leverantörens faktureringsavdelning, som i stället öppnar ett krediteringsärende. Tidsfristen för missbruket är orörd, och ingen har skrivit till förtroende och säkerhet."], ["The escalation opened a billing case; the abuse deadline is unchanged.", "Eskaleringen öppnade ett faktureringsärende; tidsfristen för missbruket är oförändrad."], { reopen: true })
            ]),
            ir("i8", { chosen: "C" }, ["Escalating upwards", "Eskalering uppåt"], [
              io(["The CEO joins in", "Vd kopplas in"], ["Hearing that you are escalating to the provider, {{person.ceo.name}} wants a personal briefing every hour. Each one takes {{person.cloudLead.name}} away from the investigation.", "När {{person.ceo.name}} hör att ni eskalerar till leverantören vill vd ha en personlig genomgång varje timme. Varje gång dras {{person.cloudLead.name}} bort från utredningen."], ["The CEO requires hourly briefings that pull a key investigator away.", "Vd kräver genomgångar varje timme, som drar en nyckelperson från utredningen."]),
              io(["A sharper reminder", "En skarpare påminnelse"], ["Trust and safety sends a second notice: fewer hours left, and production resources may be throttled before a full suspension. The escalation has not reached them.", "Förtroende och säkerhet skickar ett andra meddelande: färre timmar kvar, och produktionens resurser kan strypas före en fullständig avstängning. Eskaleringen har inte nått dem."], ["The provider warned it may throttle production before suspending.", "Leverantören varnade för att den kan strypa produktionen före en avstängning."], { reopen: true }),
              io(["An old contact", "En gammal kontakt"], ["{{person.supplierManager.name}} reaches a former colleague who now works at the provider. Off the record: escalations rarely help, a clear report always does.", "{{person.supplierManager.name}} når en tidigare kollega som nu arbetar hos leverantören. Inofficiellt: eskaleringar hjälper sällan, en tydlig rapport gör det alltid."], ["An informal contact at the provider advised sending a clear report.", "En informell kontakt hos leverantören rådde er att skicka en tydlig rapport."])
            ])
          ]
        }),
        facilitator: fac(
          ["Cloud providers have their own authority. Shared accounts make one mistake everyone's problem.", "Molnleverantörer har sin egen befogenhet. Delade konton gör ett misstag till allas problem."],
          ["An honest, evidence-based report with open questions stated.", "En ärlig rapport byggd på belägg, med öppna frågor angivna."],
          [["Ask: what would you need to see, if you were the provider?", "Fråga: vad skulle ni behöva se, om ni var leverantören?"]]
        )
      },
      {
        id: "p4",
        mandatory: true,
        clock: 600,
        title: L(["Before the miners", "Före brytningen"]),
        twist: L(["The mining started at 01:20. Hours earlier, the same key listed the test cluster's secrets, copied a database credential, and read a storage bucket holding about {{num.records|number}} customer records.", "Brytningen startade 01.20. Flera timmar tidigare listade samma nyckel testklustrets hemligheter, kopierade en databasinloggning och läste en lagringsbucket med omkring {{num.records|number}} kundposter."]),
        twistKind: "scope",
        reconsider: { decision: "d2", pressure: { en: "Hours before the miners, the same key listed secrets and copied a database credential. Was your handling of the key wide enough?", sv: "Timmar före utvinningen listade samma nyckel hemligheter och kopierade en databasinloggning. Var er hantering av nyckeln tillräckligt bred?" } },
        branches: [
          { when: { decision: "d3", option: "A" }, narrativeAppend: { en: "Because your report listed what you were still checking, the provider has extended its review to the whole account.", sv: "Eftersom er rapport listade det ni fortfarande kontrollerade har leverantören utvidgat sin granskning till hela kontot." } }
        ],
        assumptionChallenged: L(["The attacker wanted free computing power.", "Angriparen ville ha gratis datorkraft."]),
        reveals: ["hf-secrets"],
        narrative: L([
          "{{time.T+600|clock}}. The full review of the key's history is back. {{person.socLead.name}} lays the timeline out on the table, starting at the moment the key was first used.\n\nThe mining is at the end of the story, not the beginning. Before it, there are several quiet hours of activity that never showed up on any bill, because reading data costs almost nothing.",
          "Klockan {{time.T+600|clock}}. Den fullständiga genomgången av nyckelns historik är klar. {{person.socLead.name}} lägger ut tidslinjen på bordet, med början i det ögonblick nyckeln först användes.\n\nKryptobrytningen ligger i slutet av berättelsen, inte i början. Före den finns flera tysta timmar av aktivitet som aldrig syntes på någon räkning, eftersom det nästan inte kostar något att läsa data."
        ]),
        injects: [
          inj("i4-1", 600, "forensicFinding", "forensics", "critical", "confirmed", [
            "23:40 first use. 23:52 ListSecrets in the test cluster (14 secrets, incl. a read replica credential). 00:30–01:05 GetObject × 9,200 on the customer-exports bucket. 01:20 mining starts.",
            "23.40 första användning. 23.52 ListSecrets i testklustret (14 hemligheter, bland annat inloggning till en läsreplik). 00.30–01.05 GetObject × 9 200 mot bucketen för kundexporter. 01.20 brytningen startar."
          ], { reveals: ["hf-secrets"], tests: ["lo2"] }),
          inj("i4-2", 640, "executiveMessage", "person.dpo", "high", "confirmed", [
            "“A bucket of customer exports was read by an attacker. That is a personal data breach. Awareness was this morning; the 72 hours started then.”",
            "”En bucket med kundexporter har lästs av en angripare. Det är en personuppgiftsincident. Kännedomen kom i morse; 72-timmarsfristen började då.”"
          ], { tests: ["lo2"] })
        ],
        charts: [{
          id: "c4-kpi", type: "kpi",
          title: L(["What the key did", "Vad nyckeln gjorde"]),
          data: kpi([
            { id: "gpu", label: ["GPU machines started", "Startade GPU-maskiner"], value: (v) => v.gpus, tone: "warn" },
            { id: "sec", label: ["Cluster secrets read", "Lästa klusterhemligheter"], value: 14, tone: "danger" },
            { id: "rec", label: ["Customer records exposed", "Exponerade kundposter"], value: (v) => v.records, tone: "danger" }
          ])
        }],
        questions: {
          technical: [
            q("Which of the 14 secrets do you rotate first?", "Vilken av de 14 hemligheterna byter ni först?", ["cloudLead", "devLead"]),
            q("Was the copied database credential used anywhere?", "Har den kopierade databasinloggningen använts någonstans?", ["socLead"]),
            q("Is your report to the provider still accurate?", "Stämmer er rapport till leverantören fortfarande?", ["cloudLead"], "d3")
          ],
          executive: [
            q("Who do you notify, and what do you tell customers?", "Vem anmäler ni till, och vad säger ni till kunderna?", ["dpo", "legal"]),
            q("Does the contractor's role change your notification?", "Ändrar konsultens roll er anmälan?", ["legal"]),
            q("Did you promise the provider anything you now have to correct?", "Lovade ni leverantören något som ni nu måste rätta?", ["cio"], "d3")
          ]
        },
        challenges: [ch("The bucket was meant to be emptied every week; the clean-up job broke in the spring.", "Bucketen skulle tömmas varje vecka; städjobbet slutade fungera i våras.")],
        decision: dec("d4", "ciso", ["What now?", "Vad gör ni nu?"], [
          ["Rotate all 14 secrets, check where the database credential was used, notify the regulator, and update the provider.", "Byt alla 14 hemligheter, kontrollera var databasinloggningen använts, anmäl till tillsynsmyndigheten och uppdatera leverantören."],
          ["Rotate the database credential only; the others were for testing.", "Byt bara databasinloggningen; de andra var för test."],
          ["Wait to notify until you know whether the records were copied out.", "Vänta med anmälan tills ni vet om posterna kopierades ut."]
        ], {
          knowns: [["Secrets and customer data were read before the mining started.", "Hemligheter och kunddata lästes innan brytningen startade."]],
          uncertainties: [["Whether the credentials have been used against production.", "Om inloggningsuppgifterna har använts mot produktionen."]],
          tradeoffs: {
            operational: ["Rotating all secrets breaks several test services today.", "Att byta alla hemligheter slår ut flera testtjänster i dag."],
            security: ["“Test” secrets often open production doors.", "”Test”-hemligheter öppnar ofta dörrar till produktionen."],
            legal: ["Reading is enough for a breach; the clock is running.", "Läsning räcker för en incident; klockan går."],
            reputational: ["Customers will hear of it; better from you.", "Kunderna kommer att få höra om det; bättre från er."]
          },
          evaluation: [["Treats the data access as the real incident and the mining as a symptom", "Behandlar dataåtkomsten som den verkliga incidenten och brytningen som ett symtom"]],
          pushback: {
            A: [
              pb(["Everything breaks at once", "Allt går sönder samtidigt"], ["Rotating all 14 secrets at once will take down the test environment and integrations other teams rely on. {{person.devLead.name}} asks to stagger it over the week instead. Do you accept a slower rotation while the attacker still holds the old ones?", "Att byta alla 14 hemligheter på en gång slår ut testmiljön och integrationer som andra team är beroende av. {{person.devLead.name}} ber att få sprida ut det över veckan i stället. Accepterar ni ett långsammare byte medan angriparen fortfarande har de gamla?"]),
              pb(["Correcting the provider", "Rätta leverantören"], ["Updating the provider means admitting that what you told them earlier was incomplete, while their suspension deadline is still running. Do you tell them now, knowing it may restart their review of the whole account?", "Att uppdatera leverantören innebär att erkänna att det ni sa tidigare var ofullständigt, medan deras tidsfrist för avstängning fortfarande löper. Berättar ni nu, trots att det kan starta om deras granskning av hela kontot?"]),
              pb(["A form with gaps", "Ett formulär med luckor"], ["The regulator's form asks how many people are affected and what data. You know the bucket was read, but not which records or whether anything left the account. Do you file with gaps, and how do you word them?", "Tillsynsmyndighetens formulär frågar hur många som berörs och vilka uppgifter. Ni vet att bucketen lästes, men inte vilka poster eller om något lämnade kontot. Anmäler ni med luckor, och hur formulerar ni dem?"])
            ],
            B: [
              pb(["Test according to whom?", "Test enligt vem?"], ["{{person.devLead.name}} cannot say for certain which of the other 13 secrets are used only in test; several have no owner listed. The attacker holds all of them. Do you leave them active on a guess?", "{{person.devLead.name}} kan inte säga säkert vilka av de andra 13 hemligheterna som bara används i test; flera saknar angiven ägare. Angriparen har dem alla. Låter ni dem vara aktiva på en gissning?"]),
              pb(["“All rotated”?", "”Allt bytt”?"], ["The provider asks you to confirm that all compromised credentials have been rotated before it lifts the abuse flag. Thirteen of them have not. What do you write back?", "Leverantören ber er bekräfta att alla komprometterade inloggningsuppgifter har bytts innan den tar bort missbruksflaggan. Tretton av dem har inte det. Vad svarar ni?"]),
              pb(["Even one is costly", "Redan en kostar"], ["The database credential is shared by four internal services, and rotating it alone takes them all down until each is reconfigured. If one secret costs that much, was “too costly” ever the real reason to skip the other 13?", "Databasinloggningen delas av fyra interna tjänster, och bara att byta den slår ut alla tills var och en har konfigurerats om. Om en hemlighet kostar så mycket, var ”för dyrt” någonsin det verkliga skälet att hoppa över de andra 13?"])
            ],
            C: [
              pb(["The clock already started", "Klockan har redan börjat"], ["{{person.dpo.name}} says reading the data is already a breach and the 72 hours started this morning; proof of copying is not the test. Who signs off on missing the deadline if the answer takes days?", "{{person.dpo.name}} säger att läsningen redan är en personuppgiftsincident och att 72 timmar började gå i morse; bevis på kopiering är inte kriteriet. Vem tar ansvar för en missad tidsfrist om svaret tar flera dagar?"]),
              pb(["The logs cannot tell", "Loggarna kan inte svara"], ["{{person.socLead.name}} explains that the storage logs show the reads, but not where the data went afterwards. You may never know whether it was copied out. If certainty never comes, when do you notify?", "{{person.socLead.name}} förklarar att lagringsloggarna visar läsningarna, men inte vart datan tog vägen sedan. Ni kanske aldrig får veta om den kopierades ut. Om visshet aldrig kommer, när anmäler ni då?"]),
              pb(["A customer asks", "En kund frågar"], ["A customer emails to ask why they received a phishing message quoting their order details. It may have nothing to do with this. Can you keep waiting while customers start asking, and what do you tell this one?", "En kund mejlar och frågar varför de fått ett nätfiskemejl som citerar deras orderuppgifter. Det kanske inte har med det här att göra. Kan ni fortsätta vänta medan kunder börjar fråga, och vad svarar ni den här?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["Rotate and notify", "Byte och anmälan"], [
              io(["A calm regulator", "En lugn tillsynsmyndighet"], ["The regulator acknowledges the notification the same evening, notes that it came early, and asks for a follow-up once you know more.", "Tillsynsmyndigheten bekräftar anmälan samma kväll, noterar att den kom tidigt och ber om en uppföljning när ni vet mer."], ["The regulator acknowledged the early notice and expects a follow-up.", "Tillsynsmyndigheten bekräftade den tidiga anmälan och väntar sig en uppföljning."]),
              io(["A customer feature breaks", "En kundfunktion går sönder"], ["One of the “test” secrets turns out to feed a production integration. When it is rotated, customer exports stop working, and support starts receiving complaints.", "En av ”test”-hemligheterna visar sig mata en integration i produktionen. När den byts slutar kundexporterna att fungera, och supporten börjar få klagomål."], ["Rotating the secrets broke an export feature customers use.", "Bytet av hemligheterna slog ut en exportfunktion som kunderna använder."], { meters: { trust: -1 } }),
              io(["One odd connection", "En udda anslutning"], ["Tracing the database credential turns up one connection to the read replica late last night from an address nobody recognises. It could be the attacker, or a monitoring tool that moved.", "Spårningen av databasinloggningen hittar en anslutning till läsrepliken sent i går kväll från en adress som ingen känner igen. Det kan vara angriparen, eller ett övervakningsverktyg som har flyttats."], ["One connection to the read replica last night remains unexplained.", "En anslutning till läsrepliken i går kväll är fortfarande oförklarad."])
            ]),
            ir("i2", { notChosen: "A" }, ["No notice yet", "Ingen anmälan ännu"], [
              io(["Nothing left the account", "Inget lämnade kontot"], ["A first look at outbound traffic shows no large transfer out of the account overnight. Several people take it as proof that nothing was copied.", "En första titt på utgående trafik visar ingen stor överföring från kontot under natten. Flera tar det som bevis för att inget kopierades."], ["A first look found no large outbound transfer overnight.", "En första titt hittade ingen stor utgående överföring under natten."]),
              io(["The DPO puts it in writing", "Dataskyddsombudet skriver ner det"], ["{{person.dpo.name}} records formally that the 72 hours are running and that not notifying yet is the room's decision, taken against advice.", "{{person.dpo.name}} antecknar formellt att 72-timmarsfristen löper och att beslutet att inte anmäla ännu är rummets, fattat mot inrådan."], ["The DPO formally recorded disagreement with delaying the notification.", "Dataskyddsombudet har formellt antecknat sin invändning mot att vänta med anmälan."], { reopen: true }),
              io(["Records for sale?", "Kunddata till salu?"], ["A threat intelligence feed mentions a fresh set of customer records offered for sale. Nothing links it to you, and it may be unrelated.", "Ett hotunderrättelseflöde nämner en färsk samling kundposter som bjuds ut till försäljning. Inget kopplar den till er, och den kan sakna samband."], ["Customer records are offered for sale; any link to you is unknown.", "Kundposter bjuds ut till försäljning; om de har koppling till er är okänt."])
            ]),
            ir("i3", { chosen: "A" }, ["The number in the notice", "Siffran i anmälan"], [
              io(["The count may be wrong", "Antalet kan vara fel"], ["After filing, {{person.devLead.name}} notices that the bucket also held older export files. The number of people in your notification may be too low, or too high: nobody can say yet.", "Efter anmälan märker {{person.devLead.name}} att bucketen också innehöll äldre exportfiler. Antalet personer i er anmälan kan vara för lågt, eller för högt: ingen kan säga det ännu."], ["The number of affected people in the notification may be wrong.", "Antalet berörda personer i anmälan kan vara fel."]),
              io(["The provider is grateful", "Leverantören är tacksam"], ["Trust and safety thanks you for the correction and notes it in the case. For now there is no new deadline, and the tone is warmer than before.", "Förtroende och säkerhet tackar för rättelsen och noterar den i ärendet. Tills vidare kommer ingen ny tidsfrist, och tonen är varmare än tidigare."], ["The provider welcomed your corrected report.", "Leverantören välkomnade er rättade rapport."]),
              io(["Staff find out", "Personalen får veta"], ["Someone shares the regulator notification in a wide internal channel by mistake. Within an hour, staff are asking whether their own data was in the bucket.", "Någon delar av misstag anmälan till tillsynsmyndigheten i en bred intern kanal. Inom en timme frågar anställda om deras egna uppgifter fanns i bucketen."], ["The notification leaked internally, and staff are asking about their own data.", "Anmälan läckte internt, och anställda frågar om sina egna uppgifter."])
            ]),
            ir("i4", { chosen: "A" }, ["The contractor's role", "Konsultens roll"], [
              io(["Processor or not?", "Biträde eller inte?"], ["The regulator asks whether the contractor was acting as your data processor when the key leaked. {{person.legal.name}} cannot tell from the contract.", "Tillsynsmyndigheten frågar om konsulten agerade som ert personuppgiftsbiträde när nyckeln läckte. {{person.legal.name}} kan inte avgöra det utifrån avtalet."], ["The regulator asked whether the contractor was your processor; the contract is unclear.", "Tillsynsmyndigheten frågade om konsulten var ert biträde; avtalet är oklart."]),
              io(["Two stories", "Två berättelser"], ["The contractor files its own notification, with a timeline that differs from yours in several places. The regulator asks which version is right.", "Konsulten lämnar in en egen anmälan, med en tidslinje som skiljer sig från er på flera punkter. Tillsynsmyndigheten frågar vilken version som stämmer."], ["The contractor filed its own notice with a different timeline.", "Konsulten har lämnat en egen anmälan med en annan tidslinje."]),
              io(["The contractor goes quiet", "Konsulten tystnar"], ["On its lawyer's advice, the contractor stops answering technical questions. The parts of the timeline only it could explain stay blank for now.", "På inrådan av sin jurist slutar konsulten svara på tekniska frågor. De delar av tidslinjen som bara konsulten kan förklara förblir tomma tills vidare."], ["The contractor has stopped answering technical questions for now.", "Konsulten har tills vidare slutat svara på tekniska frågor."])
            ]),
            ir("i5", { chosen: "B" }, ["The other thirteen", "De andra tretton"], [
              io(["Owners found", "Ägare hittade"], ["{{person.devLead.name}} tracks down owners for nine of the thirteen secrets, and all nine say “test only”. The other four still have no owner.", "{{person.devLead.name}} letar upp ägare till nio av de tretton hemligheterna, och alla nio säger ”bara test”. De övriga fyra saknar fortfarande ägare."], ["Nine of the 13 unrotated secrets have owners who say test only.", "Nio av de 13 obytta hemligheterna har ägare som säger att de bara är för test."]),
              io(["An unknown login attempt", "Ett okänt inloggningsförsök"], ["Monitoring shows a login attempt to the test cluster with one of the unrotated secrets, from an address nobody recognises. It could be the attacker, or a forgotten script.", "Övervakningen visar ett inloggningsförsök mot testklustret med en av de obytta hemligheterna, från en adress som ingen känner igen. Det kan vara angriparen, eller ett bortglömt skript."], ["An unrecognised login attempt used one of the unrotated secrets.", "Ett okänt inloggningsförsök använde en av de obytta hemligheterna."], { reopen: true }),
              io(["Who signs the risk?", "Vem tar risken?"], ["{{person.ciso.name}} asks for a signed risk acceptance before the thirteen stay active. Nobody in the room wants to put their name on it.", "{{person.ciso.name}} kräver ett undertecknat riskbeslut innan de tretton får vara kvar. Ingen i rummet vill sätta sitt namn under det."], ["Leaving 13 secrets active needs a signed risk acceptance nobody has given.", "Att låta 13 hemligheter vara aktiva kräver ett riskbeslut som ingen har skrivit under."])
            ]),
            ir("i6", { chosen: "B" }, ["Rotating the one", "Bytet av den enda"], [
              io(["Old sessions linger", "Gamla sessioner lever kvar"], ["The read replica keeps connections opened with the old credential alive until they close on their own. Some may have been open since last night.", "Läsrepliken håller anslutningar som öppnats med den gamla inloggningen vid liv tills de stängs av sig själva. En del kan ha varit öppna sedan i går kväll."], ["Connections opened with the old credential stayed open after the rotation.", "Anslutningar öppnade med den gamla inloggningen var kvar efter bytet."]),
              io(["Short memory", "Kort minne"], ["Checking where the credential was used, the database team finds that the replica keeps connection logs for only 24 hours. Anything older cannot be traced.", "När databasteamet kontrollerar var inloggningen använts visar det sig att repliken bara sparar anslutningsloggar i ett dygn. Allt äldre går inte att spåra."], ["The read replica keeps connection logs for only 24 hours.", "Läsrepliken sparar anslutningsloggar i bara ett dygn."]),
              io(["Two more, quietly", "Två till, i tysthet"], ["Uneasy, {{person.cloudLead.name}} quietly rotates two more of the secrets without telling anyone. A test service breaks, and at first nobody knows why.", "Orolig byter {{person.cloudLead.name}} i tysthet två hemligheter till utan att säga något. En testtjänst går sönder, och först vet ingen varför."], ["Two further secrets were rotated without a decision, breaking a test service.", "Ytterligare två hemligheter byttes utan beslut, och en testtjänst gick sönder."])
            ]),
            ir("i7", { chosen: "C" }, ["Waiting for certainty", "I väntan på visshet"], [
              io(["A week at best", "En vecka i bästa fall"], ["An outside forensic firm quotes a week, at best, to say whether the records left the account. The 72 hours run out long before that.", "En extern forensikfirma räknar med en vecka, i bästa fall, för att kunna säga om posterna lämnade kontot. De 72 timmarna går ut långt innan dess."], ["A forensic answer on copying is at least a week away.", "Ett forensiskt svar om kopiering ligger minst en vecka bort."], { reopen: true }),
              io(["Inside the network", "Inom nätverket"], ["The storage logs show that the reads came from addresses inside the provider's own network. Some take that to mean the data never left; others say it only shows where the reading was done.", "Lagringsloggarna visar att läsningarna kom från adresser inne i leverantörens eget nätverk. En del tolkar det som att datan aldrig lämnade det; andra säger att det bara visar varifrån läsningen gjordes."], ["The bucket reads came from inside the provider's network.", "Läsningarna av bucketen kom inifrån leverantörens nätverk."]),
              io(["Minuted", "Till protokollet"], ["A board member hears about the incident and asks whether the regulator has been told. When the answer is “not yet”, the board member asks for it to be minuted.", "En styrelseledamot får höra om incidenten och frågar om tillsynsmyndigheten har informerats. När svaret blir ”inte än” ber ledamoten att det förs till protokollet."], ["A board member had the delay in notifying recorded in the minutes.", "En styrelseledamot har fått dröjsmålet med anmälan protokollfört."])
            ]),
            ir("i8", { chosen: "C" }, ["Meanwhile", "Under tiden"], [
              io(["Nobody rotated", "Ingen bytte"], ["With everyone focused on the notification question, nobody owns rotating the secrets. By evening, none of the fourteen has been changed.", "När alla fokuserar på frågan om anmälan äger ingen bytet av hemligheterna. Till kvällen har ingen av de fjorton bytts."], ["By evening, none of the 14 secrets had been rotated.", "Till kvällen hade ingen av de 14 hemligheterna bytts."], { reopen: true }),
              io(["A support script", "Ett manus för supporten"], ["Customer support is given a script saying there is “no indication that customer data was affected”. It has already been read to a dozen callers.", "Kundsupporten får ett manus som säger att det ”inte finns några tecken på att kunduppgifter påverkats”. Det har redan lästs upp för ett dussin som ringt."], ["Support has told callers there is no sign customer data was affected.", "Supporten har sagt till kunder att inget tyder på att kunduppgifter påverkats."]),
              io(["Counsel is calm", "Advokaten är lugn"], ["Outside counsel says waiting for the facts is defensible if every step is documented. The room relaxes; {{person.dpo.name}} does not.", "Den externa advokaten säger att det går att försvara att vänta på fakta om varje steg dokumenteras. Rummet slappnar av; det gör inte {{person.dpo.name}}."], ["Outside counsel called the wait defensible if documented.", "Extern advokat kallade väntan försvarbar om den dokumenteras."])
            ])
          ]
        }),
        facilitator: fac(
          ["The classic twist: loud abuse hides quiet theft. See who wanted to close on day one.", "Den klassiska vändningen: högljutt missbruk döljer tyst stöld. Se vem som ville avsluta första dagen."],
          ["Rotate everything, trace the credential, notify, correct the provider report.", "Byt allt, spåra inloggningen, anmäl, rätta rapporten till leverantören."],
          [["Ask: what costs nothing on the bill but everything to the customer?", "Fråga: vad kostar ingenting på räkningen men allt för kunden?"]]
        )
      },
      {
        id: "p5",
        clock: 2880,
        priority: 2,
        title: L(["Who pays", "Vem betalar"]),
        twist: L(["The provider will consider crediting the bill only with an independent forensic report. The contractor's insurer says the key was your account, so the loss is yours.", "Leverantören överväger att kreditera räkningen endast mot en oberoende forensisk rapport. Konsultens försäkringsbolag säger att nyckeln tillhörde ert konto, så förlusten är er."]),
        twistKind: "impact",
        assumptionChallenged: L(["The provider will waive a bill caused by fraud.", "Leverantören avskriver en räkning som orsakats av bedrägeri."]),
        narrative: L([
          "{{time.T+2880|weekday|cap}}. The technical work is mostly done. What remains is a bill of {{num.spend|currency}} and a growing pile of emails between finance, procurement, the provider and the contractor.\n\nEverybody agrees that something went wrong. Nobody agrees that it was their fault, and each party has a document that supports its own view.",
          "{{time.T+2880|weekday|cap}}. Det tekniska arbetet är i stort sett klart. Det som återstår är en räkning på {{num.spend|currency}} och en växande hög mejl mellan ekonomi, inköp, leverantören och konsulten.\n\nAlla är överens om att något gick fel. Ingen är överens om att det var deras fel, och varje part har ett dokument som stöder den egna uppfattningen."
        ]),
        injects: [
          inj("i5-1", 2880, "email", "insurer", "medium", "confirmed", [
            "The contractor's insurer: “The access key was created in, and owned by, your cloud account, with permissions you granted. We do not accept liability for its misuse.”",
            "Konsultens försäkringsbolag: ”Åtkomstnyckeln skapades i, och ägdes av, ert molnkonto, med behörigheter som ni gav. Vi tar inget ansvar för att den missbrukades.”"
          ], { headline: ["Claim: unauthorised cloud usage", "Skadeanmälan: obehörig molnanvändning"], tests: ["lo3"] })
        ],
        questions: {
          technical: [
            q("Who granted the key its broad permissions, and why?", "Vem gav nyckeln dess breda behörigheter, och varför?", ["cloudLead"]),
            q("What would an independent forensic report need from you?", "Vad skulle en oberoende forensisk rapport behöva från er?", ["socLead"]),
            q("Did rotating everything break anything you have not fixed yet?", "Slog bytet av allt ut något som ni ännu inte har lagat?", ["devLead"], "d4")
          ],
          executive: [
            q("Is the bill worth fighting over, compared to the breach?", "Är räkningen värd att strida om, jämfört med intrånget?", ["cfo", "ceo"]),
            q("What will you change in contractor contracts?", "Vad kommer ni att ändra i konsultavtalen?", ["supplierManager", "legal"]),
            q("How did notifying early affect the provider's attitude?", "Hur påverkade den tidiga anmälan leverantörens inställning?", ["cio"], "d4")
          ]
        },
        challenges: [ch("The contractor's developer has posted publicly that “the client gave me an admin key”.", "Konsultens utvecklare har skrivit offentligt att ”kunden gav mig en administratörsnyckel”.")],
        noDecision: L(["No vote: the money follows contracts. Let the room plan the forensic report and the contract changes.", "Ingen omröstning: pengarna följer avtalen. Låt rummet planera den forensiska rapporten och avtalsändringarna."]),
        facilitator: fac(
          ["The financial fight is a distraction from the lesson: broad, long-lived keys are your responsibility.", "Striden om pengarna är en distraktion från lärdomen: breda, långlivade nycklar är ert ansvar."],
          ["Commission the report, accept the shared responsibility, and fix the contracts.", "Beställ rapporten, acceptera det delade ansvaret och rätta avtalen."],
          [["Ask: who in your company can create a key like this today?", "Fråga: vem på ert företag kan skapa en sådan nyckel i dag?"]]
        )
      },
      {
        id: "p6",
        clock: 10080,
        priority: 3,
        title: L(["Three more keys", "Tre nycklar till"]),
        twist: L(["A secrets scan of every repository finds three more live cloud keys, one of them in a public repository published by your own team last year.", "En genomsökning efter hemligheter i alla kodförråd hittar ytterligare tre aktiva molnnycklar, varav en i ett öppet kodförråd som ert eget team publicerade förra året."]),
        twistKind: "scope",
        reconsider: { decision: "d3", pressure: { en: "The provider will credit the bill only with an independent report. Was the answer you gave them the right foundation?", sv: "Leverantören krediterar fakturan bara mot en oberoende rapport. Var svaret ni gav dem rätt grund att stå på?" } },
        branches: [
          { when: { decision: "d4", option: "A" }, narrativeAppend: { en: "Because all 14 secrets were rotated at once, the test environment and two integrations were down for a day.", sv: "Eftersom alla 14 hemligheter byttes på en gång var testmiljön och två integrationer nere en dag." } }
        ],
        assumptionChallenged: L(["The contractor made a one-off mistake.", "Konsulten gjorde ett enstaka misstag."]),
        reveals: ["hf-repos"],
        narrative: L([
          "{{time.T+10080|weekday|cap}}. A week later. {{person.devLead.name}} has run a secrets scanner across every code repository the company owns, internal and public, including old ones nobody thinks about.\n\nThe contractor's mistake was not unique. The scan also shows how long some of these keys have been sitting in plain sight, waiting for the same automated scanners to find them.",
          "{{time.T+10080|weekday|cap}}. En vecka senare. {{person.devLead.name}} har kört en sökning efter hemligheter i alla kodförråd som företaget äger, interna och öppna, även gamla som ingen tänker på.\n\nKonsultens misstag var inte unikt. Sökningen visar också hur länge några av nycklarna har legat i öppen dager och väntat på att samma automatiska skannrar ska hitta dem."
        ]),
        injects: [
          inj("i6-1", 10080, "impactReport", "person.devLead", "high", "confirmed", [
            "Secrets scan: 3 live cloud keys (1 in a public repository, 14 months old), 11 database passwords, 6 API tokens. Secret scanning on commit: not enabled. Keys older than 90 days: 62 percent.",
            "Sökning efter hemligheter: 3 aktiva molnnycklar (1 i ett öppet kodförråd, 14 månader gammal), 11 databaslösenord, 6 API-token. Kontroll av hemligheter vid incheckning: inte påslagen. Nycklar äldre än 90 dagar: 62 procent."
          ], { reveals: ["hf-repos"], tests: ["lo4"] })
        ],
        questions: {
          technical: [
            q("How do you stop secrets reaching repositories in the first place?", "Hur stoppar ni att hemligheter hamnar i kodförråd från början?", ["devLead"]),
            q("Can you replace long-lived keys with short-lived credentials?", "Kan ni ersätta långlivade nycklar med kortlivade inloggningar?", ["cloudLead"]),
            q("Looking back, did deleting the first key without hunting for others leave a gap?", "När ni ser tillbaka, lämnade det en lucka att radera den första nyckeln utan att leta efter andra?", ["cloudLead"], "d2")
          ],
          executive: [
            q("Who owns cloud credentials across teams and contractors?", "Vem äger molninloggningar över team och konsulter?", ["cio", "ciso"]),
            q("Should production live in its own account?", "Bör produktionen ligga i ett eget konto?", ["cio", "cloudLead"]),
            q("Which decision on the first morning mattered most?", "Vilket beslut den första morgonen spelade störst roll?", ["incidentCommander"], "d1")
          ]
        },
        challenges: [ch("The public key from last year belongs to a demo nobody remembers building.", "Den öppna nyckeln från förra året hör till en demo som ingen minns att de byggde.")],
        decision: dec("d5", "cio", ["What do you change?", "Vad ändrar ni?"], [
          ["Secret scanning on every commit, short-lived credentials, separate production accounts and region restrictions.", "Kontroll av hemligheter vid varje incheckning, kortlivade inloggningar, separata produktionskonton och regionbegränsningar."],
          ["A rule that keys must be rotated yearly.", "En regel om att nycklar ska bytas varje år."],
          ["Ban contractors from having cloud access.", "Förbjud konsulter att ha molnåtkomst."]
        ], {
          knowns: [["Several live secrets sit in repositories, some public.", "Flera aktiva hemligheter ligger i kodförråd, en del öppna."]],
          uncertainties: [["Whether any of the other keys has already been found.", "Om någon av de andra nycklarna redan har hittats."]],
          tradeoffs: {
            operational: ["Short-lived credentials need pipeline changes.", "Kortlivade inloggningar kräver ändringar i pipelines."],
            security: ["Yearly rotation still leaves a key public for months.", "Årligt byte lämnar fortfarande en nyckel offentlig i månader."],
            legal: ["Contractors will still need access somehow.", "Konsulter kommer fortfarande att behöva åtkomst på något sätt."],
            reputational: ["A second incident from the same cause would be hard to explain.", "En andra incident med samma orsak vore svår att förklara."]
          },
          evaluation: [["Makes secrets in code detectable and keys short-lived by default", "Gör hemligheter i kod upptäckbara och nycklar kortlivade som standard"]],
          pushback: {
            A: [
              pb(["No room on the roadmap", "Inget utrymme i planen"], ["{{person.devLead.name}} estimates that short-lived credentials and separate accounts will take a large share of every team's time for months. The approved roadmap has no room for it. What do you drop to pay for it?", "{{person.devLead.name}} uppskattar att kortlivade inloggningar och separata konton tar en stor del av varje teams tid i månader. Den godkända planen har inget utrymme för det. Vad stryker ni för att betala för det?"]),
              pb(["Worth it for a test cluster?", "Värt det för ett testkluster?"], ["Moving production to its own account means migrating services that have run together for years, with downtime. {{person.cfo.name}} asks whether that is proportionate after an incident in a test cluster. How do you justify it?", "Att flytta produktionen till ett eget konto innebär att migrera tjänster som körts tillsammans i åratal, med driftstopp. {{person.cfo.name}} frågar om det är rimligt efter en incident i ett testkluster. Hur motiverar ni det?"]),
              pb(["The bypass request", "Begäran om undantag"], ["A pilot of commit scanning in two teams flagged dozens of test strings as secrets, and developers have already asked for a way to skip it. Does a control people learn to bypass make you safer, or only feel safer?", "Ett försök med kontroll vid incheckning i två team flaggade dussintals teststrängar som hemligheter, och utvecklarna har redan bett om ett sätt att hoppa över den. Gör en kontroll som folk lär sig att kringgå er säkrare, eller känns det bara så?"])
            ],
            B: [
              pb(["Fourteen months public", "Fjorton månader offentlig"], ["The key in the public repository is 14 months old. Under a yearly rule it would have been rotated once and still sat public for months. What exactly does the rule fix?", "Nyckeln i det öppna kodförrådet är 14 månader gammal. Med en årlig regel hade den bytts en gång och ändå legat offentligt i månader. Vad är det egentligen regeln löser?"]),
              pb(["A rule without an owner", "En regel utan ägare"], ["62 percent of keys are already older than 90 days, and nobody owns rotating them. A rule without an owner or a check is a document. Who enforces it, and how will you know it is followed?", "62 procent av nycklarna är redan äldre än 90 dagar, och ingen äger bytet av dem. En regel utan ägare eller kontroll är ett dokument. Vem ser till att den följs, och hur får ni veta att den gör det?"]),
              pb(["Rotation day", "Bytesdagen"], ["{{person.cloudLead.name}} warns that rotating every key by hand once a year means one day a year when integrations break across the company. Teams are already asking for exceptions. Do you grant them?", "{{person.cloudLead.name}} varnar för att byta varje nyckel för hand en gång om året innebär en dag om året då integrationer går sönder i hela företaget. Teamen ber redan om undantag. Beviljar ni dem?"])
            ],
            C: [
              pb(["Your own team did it too", "Ert eget team gjorde det också"], ["The public key from last year was committed by your own team, not a contractor. A ban on contractors would not have stopped it. Who is this rule really protecting you from?", "Den öppna nyckeln från förra året checkades in av ert eget team, inte av en konsult. Ett förbud mot konsulter hade inte stoppat den. Vem skyddar regeln er egentligen mot?"]),
              pb(["The work stops", "Arbetet stannar"], ["{{person.supplierManager.name}} says much of this year's cloud work is delivered by contractors; the reporting tool and two migrations stop the day the ban takes effect. Who does that work instead, and by when?", "{{person.supplierManager.name}} säger att mycket av årets molnarbete levereras av konsulter; rapportverktyget och två migreringar stannar samma dag som förbudet börjar gälla. Vem gör det arbetet i stället, och när?"]),
              pb(["Borrowed logins", "Lånade inloggningar"], ["Contractors who still have to deliver will be lent colleagues' credentials “just for today”. That access is invisible and owned by nobody. Would you detect it, and is it better than what you had?", "Konsulter som fortfarande måste leverera kommer att få låna kollegors inloggningar ”bara för i dag”. Den åtkomsten är osynlig och ägs av ingen. Skulle ni upptäcka det, och är det bättre än det ni hade?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["The new controls", "De nya kontrollerna"], [
              io(["Two keys stopped", "Två nycklar stoppade"], ["In its first month, commit scanning blocks two cloud keys before they ever reach a repository. The teams that wrote them had no idea.", "Under sin första månad stoppar kontrollen vid incheckning två molnnycklar innan de alls når ett kodförråd. Teamen som skrev in dem hade ingen aning."], ["Commit scanning has already blocked two keys from being committed.", "Kontrollen vid incheckning har redan stoppat två nycklar från att checkas in."]),
              io(["The migration bites", "Flytten svider"], ["The first step of moving production to its own account takes customer-facing services down for two hours on a weekday. {{person.cfo.name}} asks whether the cure is worse than the disease.", "Första steget i flytten av produktionen till ett eget konto tar ner tjänsterna för kunderna i två timmar en vardag. {{person.cfo.name}} frågar om botemedlet är värre än sjukdomen."], ["Moving production caused a two-hour outage for customers.", "Flytten av produktionen orsakade ett två timmar långt avbrott för kunderna."], { meters: { trust: -1 } }),
              io(["Quietly switched off", "Tyst avstängd"], ["An audit finds that one team switched off commit scanning in its pipeline weeks ago, after too many false alarms. Nobody noticed, and the overview still shows it as enabled.", "En granskning visar att ett team stängde av kontrollen vid incheckning i sin pipeline för flera veckor sedan, efter för många falsklarm. Ingen märkte det, och översikten visar fortfarande att den är påslagen."], ["One team had quietly switched off commit scanning.", "Ett team hade i tysthet stängt av kontrollen vid incheckning."], { reopen: true })
            ]),
            ir("i2", { notChosen: "A" }, ["A narrower fix", "En smalare åtgärd"], [
              io(["The board is satisfied", "Styrelsen är nöjd"], ["The board accepts the new rule and asks for nothing more. The incident is reported internally as closed, lessons learned.", "Styrelsen godtar den nya regeln och begär inget mer. Incidenten rapporteras internt som avslutad, med lärdomarna dragna."], ["The board considers the matter closed.", "Styrelsen ser saken som avslutad."]),
              io(["Another key goes public", "Ännu en nyckel blir offentlig"], ["Six weeks later a developer pushes a fresh cloud key to a public repository. An outside scanner finds it within the hour, and nothing on your side notices.", "Sex veckor senare checkar en utvecklare in en ny molnnyckel i ett öppet kodförråd. En extern skanner hittar den inom en timme, och inget på er sida märker det."], ["A new key reached a public repository after the change, unnoticed by you.", "En ny nyckel hamnade i ett öppet kodförråd efter ändringen, utan att ni märkte det."], { reopen: true }),
              io(["Exceptions pile up", "Undantagen hopar sig"], ["Teams start asking for exceptions to the new rule, and managers quietly grant some. Nobody keeps a list, so nobody can say how many there are.", "Teamen börjar be om undantag från den nya regeln, och chefer beviljar en del i tysthet. Ingen för någon lista, så ingen kan säga hur många de är."], ["Exceptions to the new rule are granted without any record.", "Undantag från den nya regeln beviljas utan att något registreras."])
            ]),
            ir("i3", { chosen: "A" }, ["Short-lived credentials", "Kortlivade inloggningar"], [
              io(["Deploys break", "Driftsättningar går sönder"], ["The first pipelines moved to short-lived credentials fail two days running: tokens expire mid-deploy. Teams ask whether they can keep one long-lived key “just for now”.", "De första pipelines som flyttas till kortlivade inloggningar fallerar två dagar i rad: token går ut mitt i driftsättningen. Teamen frågar om de får behålla en långlivad nyckel ”bara så länge”."], ["Short-lived credentials broke deployments for two days.", "Kortlivade inloggningar slog ut driftsättningar i två dagar."]),
              io(["The contractor adapts", "Konsulten ställer om"], ["The contractor moves its reporting tool to short-lived credentials in a single afternoon, and says it should have been built that way from the start.", "Konsulten flyttar sitt rapportverktyg till kortlivade inloggningar på en enda eftermiddag, och säger att det borde ha byggts så från början."], ["The contractor's tool now uses short-lived credentials.", "Konsultens verktyg använder nu kortlivade inloggningar."]),
              io(["A key behind the key", "En nyckel bakom nyckeln"], ["A review finds that one team built a helper that fetches short-lived credentials using a long-lived key stored in a configuration file. The old problem is back, one step removed.", "En granskning visar att ett team har byggt ett hjälpverktyg som hämtar kortlivade inloggningar med en långlivad nyckel i en konfigurationsfil. Det gamla problemet är tillbaka, ett steg bort."], ["One team's helper relies on a long-lived key in a configuration file.", "Ett teams hjälpverktyg bygger på en långlivad nyckel i en konfigurationsfil."], { reopen: true })
            ]),
            ir("i4", { chosen: "A" }, ["Paying for it", "Att betala för det"], [
              io(["Half the budget", "Halva budgeten"], ["The board approves half of what the plan costs. Separating production into its own account is pushed to next year.", "Styrelsen godkänner hälften av vad planen kostar. Att flytta produktionen till ett eget konto skjuts till nästa år."], ["Separating production was postponed to next year for lack of budget.", "Separeringen av produktionen sköts till nästa år i brist på budget."], { reopen: true }),
              io(["Blocked region, blocked team", "Blockerad region, blockerat team"], ["The new region restriction stops a data science experiment that legitimately ran in one of the blocked regions. The team asks for an exception within a day.", "Den nya regionbegränsningen stoppar ett experiment i analysteamet som av goda skäl kördes i en av de blockerade regionerna. Teamet ber om ett undantag inom ett dygn."], ["The region block stopped a legitimate team, which now wants an exception.", "Regionspärren stoppade ett legitimt team, som nu vill ha ett undantag."]),
              io(["A denied launch", "En nekad start"], ["Weeks later, the audit log shows an attempt to start GPU machines in a blocked region, denied by the new rule. Nobody yet knows which credential tried.", "Några veckor senare visar granskningsloggen ett försök att starta GPU-maskiner i en blockerad region, nekat av den nya regeln. Ingen vet ännu vilken inloggning som försökte."], ["The region block denied an attempt to start GPU machines.", "Regionspärren nekade ett försök att starta GPU-maskiner."])
            ]),
            ir("i5", { chosen: "B" }, ["The first rotation", "Det första bytet"], [
              io(["Eleven months away", "Elva månader bort"], ["The rotation date goes into the calendar, eleven months from now. Until then the rule changes nothing, and the keys found this week are the only ones rotated.", "Bytesdagen läggs in i kalendern, elva månader fram i tiden. Till dess ändrar regeln ingenting, och nycklarna som hittades den här veckan är de enda som bytts."], ["The next scheduled key rotation is eleven months away.", "Nästa planerade nyckelbyte ligger elva månader bort."]),
              io(["The auditor ticks the box", "Revisorn bockar av"], ["The external auditor sees the new rule and marks “key rotation policy” as compliant. Last year's finding is closed.", "Den externa revisorn ser den nya regeln och markerar ”riktlinje för nyckelbyte” som uppfylld. Förra årets anmärkning stängs."], ["The auditor marked key rotation as compliant.", "Revisorn markerade nyckelbyte som uppfyllt."]),
              io(["Back in public", "Offentlig igen"], ["The demo project's pipeline writes its configuration back to the repository. After the rotation, the new key appears in the same public repository as the old one.", "Demoprojektets pipeline skriver tillbaka sin konfiguration till kodförrådet. Efter bytet dyker den nya nyckeln upp i samma öppna kodförråd som den gamla."], ["The rotated demo key was republished to the same public repository.", "Den bytta demonyckeln publicerades på nytt i samma öppna kodförråd."], { reopen: true })
            ]),
            ir("i6", { chosen: "B" }, ["What the rule leaves out", "Det regeln missar"], [
              io(["The contractor renews", "Konsulten förnyas"], ["The contractor's agreement is renewed with the same broad cloud access as before, because the new rule only covers how often keys change.", "Konsultens avtal förnyas med samma breda molnåtkomst som tidigare, eftersom den nya regeln bara gäller hur ofta nycklar byts."], ["The contractor's renewed agreement keeps the same broad access.", "Konsultens förnyade avtal behåller samma breda åtkomst."]),
              io(["The insurer's questionnaire", "Försäkringsbolagets enkät"], ["Your cyber insurer's renewal form asks whether commits are scanned for secrets. The honest answer is no, and the premium offer goes up.", "Ert cyberförsäkringsbolags förnyelseformulär frågar om incheckningar kontrolleras efter hemligheter. Det ärliga svaret är nej, och premieofferten går upp."], ["The insurer raised its premium because commits are not scanned.", "Försäkringsbolaget höjde premien eftersom incheckningar inte kontrolleras."]),
              io(["Developers volunteer", "Utvecklare ställer upp"], ["A group of developers offers to set up commit scanning in their own teams, outside the decision. {{person.cio.name}} must choose between letting them and sticking to the rule.", "En grupp utvecklare erbjuder sig att införa kontroll vid incheckning i sina egna team, vid sidan av beslutet. {{person.cio.name}} måste välja mellan att låta dem och att hålla sig till regeln."], ["Developers have offered to set up commit scanning themselves.", "Utvecklare har erbjudit sig att själva införa kontroll vid incheckning."])
            ]),
            ir("i7", { chosen: "C" }, ["The contractor responds", "Konsulten svarar"], [
              io(["They walk away", "De går"], ["The contractor ends the collaboration the same week and takes its people with it. The reporting tool now runs with nobody who understands it.", "Konsulten avslutar samarbetet samma vecka och tar med sig sitt folk. Rapportverktyget körs nu utan någon som förstår det."], ["The contractor has left, and nobody maintains the reporting tool.", "Konsulten har lämnat, och ingen förvaltar rapportverktyget."]),
              io(["A contract claim", "Ett avtalsanspråk"], ["The contractor's lawyer says the ban breaches the framework agreement and demands compensation for lost work. {{person.legal.name}} thinks they may have a point.", "Konsultens jurist hävdar att förbudet bryter mot ramavtalet och kräver ersättning för förlorat arbete. {{person.legal.name}} tror att de kan ha en poäng."], ["The contractor claims the ban breaches your agreement.", "Konsulten hävdar att förbudet bryter mot ert avtal."]),
              io(["Same person, new badge", "Samma person, ny passerbricka"], ["One of the contractor's developers applies to join you as an employee. If hired, they would get the same cloud access under a different title.", "En av konsultens utvecklare söker anställning hos er. Om personen anställs får den samma molnåtkomst under en annan titel."], ["A contractor developer has applied for an in-house role.", "En utvecklare hos konsulten har sökt en tjänst hos er."])
            ]),
            ir("i8", { chosen: "C" }, ["Without contractors", "Utan konsulter"], [
              io(["A cloud of its own", "Ett eget moln"], ["A business unit opens its own cloud account on a company card so its agency can keep working. It sits entirely outside your controls.", "En affärsenhet öppnar ett eget molnkonto på ett företagskort så att dess byrå kan fortsätta arbeta. Det ligger helt utanför era kontroller."], ["A business unit runs a cloud account outside central control.", "En affärsenhet har ett molnkonto utanför central kontroll."], { reopen: true }),
              io(["The review looks clean", "Granskningen ser ren ut"], ["The quarterly access review shows zero contractor accounts in the cloud. It is presented to the board as proof that the problem is solved.", "Kvartalets behörighetsgranskning visar noll konsultkonton i molnet. Den presenteras för styrelsen som bevis på att problemet är löst."], ["The access review showed no contractor cloud accounts.", "Behörighetsgranskningen visade inga konsultkonton i molnet."]),
              io(["Overtime", "Övertid"], ["{{person.cloudLead.name}}'s team is covering the contractors' work with evenings and weekends. Two people have asked about moving to other teams.", "{{person.cloudLead.name}}s team täcker upp för konsulternas arbete med kvällar och helger. Två personer har frågat om att byta team."], ["The internal cloud team is covering contractor work with overtime.", "Det interna molnteamet täcker upp för konsulternas arbete med övertid."])
            ])
          ]
        }),
        facilitator: fac(
          ["End on prevention: scanning, short-lived credentials, account separation.", "Avsluta med förebyggande: genomsökning, kortlivade inloggningar, separerade konton."],
          ["Commit scanning, short-lived credentials, separated accounts, region limits.", "Kontroll vid incheckning, kortlivade inloggningar, separerade konton, regionbegränsningar."],
          [["Ask: how long would a public key of yours live before you noticed?", "Fråga: hur länge skulle en av era nycklar ligga öppen innan ni märkte det?"]]
        )
      }
    ],

    resolution: {
      type: "partial",
      text: L([
        "The mining is stopped and the keys rotated, but customer records were read, the bill is disputed for months, and three more keys were waiting to be found.",
        "Kryptobrytningen är stoppad och nycklarna bytta, men kundposter lästes, räkningen är omstridd i månader och ytterligare tre nycklar väntade på att hittas."
      ])
    },

    debrief: {
      keyLessons: [
        L(["Cryptomining is often the loudest symptom, not the whole incident.", "Kryptobrytning är ofta det mest högljudda symtomet, inte hela incidenten."]),
        L(["Cut the credential first and keep evidence; deleting machines first loses the story.", "Kapa inloggningen först och behåll bevis; att radera maskinerna först förlorar berättelsen."]),
        L(["Ask what else the access allowed, especially reads that cost nothing.", "Fråga vad mer åtkomsten tillät, särskilt läsningar som inte kostar något."]),
        L(["Secrets in code are found in hours; scan for them and keep keys short-lived.", "Hemligheter i kod hittas inom timmar; sök efter dem och håll nycklar kortlivade."])
      ],
      assumptionsVsReality: [
        avr(["Someone hacked the cloud account.", "Någon hackade molnkontot."], ["A key was published in a public repository.", "En nyckel publicerades i ett öppet kodförråd."], "p2"),
        avr(["The attacker wanted computing power.", "Angriparen ville ha datorkraft."], ["Secrets and customer data were read first.", "Hemligheter och kunddata lästes först."], "p4"),
        avr(["A one-off contractor mistake.", "Ett enstaka misstag av en konsult."], ["Three more live keys sat in repositories.", "Ytterligare tre aktiva nycklar låg i kodförråd."], "p6")
      ],
      strengthsToLookFor: [
        L(["Disabling the key before deleting machines", "Att spärra nyckeln innan maskinerna raderas"]),
        L(["Reviewing everything the key did", "Att gå igenom allt nyckeln gjorde"]),
        L(["Being honest with the provider about open questions", "Att vara ärlig mot leverantören om öppna frågor"])
      ],
      commonGaps: [
        L(["Closing once the bill stops rising", "Att avsluta när räkningen slutar stiga"]),
        L(["Forgetting the provider can suspend the account", "Att glömma att leverantören kan stänga av kontot"]),
        L(["Not scanning for other secrets", "Att inte söka efter andra hemligheter"])
      ],
      suggestedActions: [
        act(["Enable secret scanning on every commit and on public repositories.", "Slå på kontroll av hemligheter vid varje incheckning och för öppna kodförråd."], "devLead", "high"),
        act(["Replace long-lived access keys with short-lived credentials.", "Ersätt långlivade åtkomstnycklar med kortlivade inloggningar."], "cloudLead", "high"),
        act(["Separate production into its own account and block unused regions.", "Lägg produktionen i ett eget konto och blockera regioner som inte används."], "cio", "medium"),
        act(["Add credential handling terms to contractor agreements.", "Lägg till villkor för hantering av inloggningsuppgifter i konsultavtalen."], "supplierManager", "medium")
      ]
    }
  });
})();
