/*
 * s09-datacenter-outage.js — "When the Lights Stay On but Nothing Works" (archetype C).
 *
 * Looks like an equipment fault: the primary data centre overheats → failover
 * fails (replication lag, an undocumented dependency, an expired licence) → the
 * cooling setpoints were changed remotely in the building management system →
 * the recovery point objective is breached → a contractor's default-password
 * account was exposed for weeks → the building owner controls the evidence →
 * the answer is sabotage AND negligence.
 */
(function () {
  "use strict";

  const BK = window.BK;
  const { L, q, ch, inj, dec, fac, act, avr, kpi, line, pb, ir, io } = BK.scenarios.h;

  BK.scenarios.register({
    id: "s09-datacenter-outage",
    version: 1,
    category: "availability",
    archetype: "benign-lookalike",
    emblem: "datacenter",
    title: L(["When the Lights Stay On but Nothing Works", "När lamporna lyser men inget fungerar"]),
    summary: L([
      "The primary data centre overheats on a quiet night and the disaster-recovery site fails to take over. It looks like bad luck and bad maintenance. Part of it is.",
      "Den primära datahallen överhettas en lugn natt och reservplatsen tar inte över. Det ser ut som otur och dåligt underhåll. En del av det är det."
    ]),
    learningObjectives: [
      { id: "lo1", text: L(["Run a failover decision under time pressure", "Fatta beslut om övergång till reservmiljö under tidspress"]), teaser: L(["Big decisions on a short clock", "Stora beslut med kort tid"]) },
      { id: "lo2", text: L(["Treat facilities and building systems as part of the attack surface", "Behandla fastighet och fastighetssystem som en del av angreppsytan"]), teaser: L(["Parts of the house you rarely think about", "Delar av huset man sällan tänker på"]) },
      { id: "lo3", text: L(["Handle data loss beyond the recovery point objective", "Hantera dataförlust utöver målet för återställningspunkt"]), teaser: L(["Living with what cannot be recovered", "Att leva med det som inte går att få tillbaka"]) },
      { id: "lo4", text: L(["Keep two explanations open: fault and attack", "Hålla två förklaringar öppna: fel och angrepp"]), teaser: L(["Keeping more than one explanation open", "Att hålla mer än en förklaring öppen"]) }
    ],
    mitre: ["T0831", "T0886", "T1078", "T1133"],
    frameworks: {
      nistCsf: ["GV.SC", "ID.AM", "ID.RA", "PR.IR", "PR.AA", "DE.CM", "RS.MA", "RS.AN", "RC.RP"],
      iso27001: ["A.5.19", "A.5.22", "A.5.24", "A.5.29", "A.5.30", "A.7.11", "A.8.14", "A.8.13", "A.8.20"]
    },
    minStages: 3,
    maxStages: 7,
    constraints: { startWindow: "night", sectors: ["finance", "healthcare", "public", "telecom", "technology", "transport"] },
    actor: { types: ["unknown"], motivation: L(["Unclear: opportunistic access to an exposed building system", "Oklar: opportunistisk åtkomst till ett exponerat fastighetssystem"]), capability: "low" },
    variables: {
      tempPeak: { min: 38, max: 52 },
      lagMinutes: { min: 35, max: 240, step: 5 },
      systems: { min: 12, max: 140, scaleBy: "size" },
      transactions: { min: 800, max: 90000, step: 50, scaleBy: "size" },
      licenceDays: { min: 3, max: 40 },
      yearsUntested: { min: 2, max: 4 }
    },
    roles: ["incidentCommander", "cio", "itOps", "networkLead", "facilities", "serviceOwner", "ciso", "supplierManager", "legal", "comms", "ceo"],

    groundTruth: {
      rootCause: L([
        "The building management system was reachable from the internet through a facilities contractor's remote-access account with its default password. An unknown party logged in several times over weeks and, on the night, raised the cooling setpoints. The failover then failed because replication had lagged for months, a licence server existed only in the primary data centre, and the standby database licence had expired — the failover had not been tested in {{num.yearsUntested}} years.",
        "Fastighetssystemet gick att nå från internet via en fastighetsentreprenörs fjärråtkomstkonto med standardlösenord. En okänd part loggade in flera gånger under några veckor och höjde under natten börvärdena för kylningen. Övergången till reservmiljön misslyckades sedan eftersom replikeringen hade släpat efter i månader, en licensserver bara fanns i den primära datahallen och licensen för reservdatabasen hade gått ut – övergången hade inte testats på {{num.yearsUntested}} år."
      ]),
      attackerTimeline: [
        { at: -40320, text: L(["First login to the building management system with the contractor's default password.", "Första inloggningen i fastighetssystemet med entreprenörens standardlösenord."]) },
        { at: -20160, text: L(["Further logins; configuration pages viewed.", "Fler inloggningar; konfigurationssidor visas."]) },
        { at: -45, text: L(["Cooling setpoints raised and alarms suppressed.", "Kylningens börvärden höjs och larm undertrycks."]) },
        { at: 0, text: L(["Temperature alarms reach IT monitoring.", "Temperaturlarm når IT-övervakningen."]) }
      ]
    },

    hiddenFacts: [
      { id: "hf-deps", revealStage: "p2", text: L(["Failover fails because of replication lag, a licence server only in the primary site and an expired standby licence.", "Övergången misslyckas på grund av eftersläpande replikering, en licensserver som bara finns på den primära platsen och en utgången licens för reservmiljön."]) },
      { id: "hf-bms", revealStage: "p3", text: L(["Cooling setpoints were changed remotely through the building management system 45 minutes before the alarms.", "Kylningens börvärden ändrades på distans via fastighetssystemet 45 minuter före larmen."]) },
      { id: "hf-loss", revealStage: "p4", text: L(["{{num.lagMinutes}} minutes of transactions — about {{num.transactions}} — exist only in the overheated primary site.", "{{num.lagMinutes}} minuters transaktioner – ungefär {{num.transactions}} – finns bara i den överhettade primära datahallen."]) },
      { id: "hf-account", revealStage: "p5", text: L(["The building system was reachable through a contractor account with a default password, used by an unknown party for weeks.", "Fastighetssystemet gick att nå via ett entreprenörskonto med standardlösenord, som en okänd part använde i flera veckor."]) }
    ],

    stages: [
      {
        id: "p1",
        mandatory: true,
        clock: 0,
        title: L(["Too hot", "För varmt"]),
        narrative: L([
          "{{time.T+0|day|cap}}, {{time.T+0|clock}}. A quiet night, until temperature alarms from the primary data centre reach IT on-call. Servers in hall A are slowing themselves down to cope with the heat, and some have already shut down.\n\nThe facilities on-call phone goes to voicemail. Every critical service runs in that hall, and the disaster-recovery site has been sitting ready, untouched, for years.",
          "{{time.T+0|day|cap}}, klockan {{time.T+0|clock}}. En lugn natt, tills temperaturlarm från det primära datacentret når IT-jouren. Servrarna i hall A sänker sin egen prestanda för att klara värmen, och några har redan stängt av sig.\n\nFastighetsjourens telefon går till röstbrevlådan. Varje kritisk tjänst körs i den hallen, och reservplatsen har stått redo, orörd, i flera år."
        ]),
        injects: [
          inj("i1-1", 0, "siemAlert", "itOps", "high", "confirmed", [
            "Inlet temperature in hall A rising quickly, now {{num.tempPeak}} °C. Two racks have powered down automatically.",
            "Inloppstemperaturen i hall A stiger snabbt, nu {{num.tempPeak}} °C. Två rack har stängts av automatiskt."
          ], { headline: ["Temperature critical", "Kritisk temperatur"], tests: ["lo1"] }),
          inj("i1-2", 20, "phoneTranscript", "person.facilities", "medium", "unverified", [
            "“The cooling units are running, but the building system shows a much higher setpoint than normal. Maybe a sensor fault. I can be there in an hour.”",
            "”Kylaggregaten går, men fastighetssystemet visar ett mycket högre börvärde än normalt. Kanske ett givarfel. Jag kan vara där om en timme.”"
          ], { fallbackRole: "itOps", tests: ["lo4"] })
        ],
        charts: [{
          id: "c1-temp", type: "line", markers: "injects",
          title: L(["Inlet temperature, hall A", "Inloppstemperatur, hall A"]), unit: L(["°C", "°C"]),
          data: line(["Inlet temperature", "Inloppstemperatur"], -90, 30, 5, (x, ctx) => (x < -45 ? 22 + ctx.rng.float(0, 1) : 22 + (ctx.vars.tempPeak - 22) * (1 - Math.exp(-(x + 45) / 30))))
        }],
        questions: {
          technical: [
            q("How long until critical systems shut down on their own?", "Hur lång tid tar det innan kritiska system stänger av sig själva?", ["itOps", "networkLead"]),
            q("Which systems would you shut down first to reduce heat?", "Vilka system skulle ni stänga av först för att minska värmen?", ["itOps"]),
            q("Is the disaster-recovery site ready to take over?", "Är reservplatsen redo att ta över?", ["itOps", "cio"])
          ],
          executive: [
            q("Who can authorise a failover in the middle of the night?", "Vem kan godkänna en övergång till reservmiljön mitt i natten?", ["cio", "incidentCommander"]),
            q("What does the business lose for every hour of outage?", "Vad förlorar verksamheten för varje timme som systemen ligger nere?", ["serviceOwner", "ceo"]),
            q("Who needs to be woken up?", "Vilka behöver väckas?", ["incidentCommander"])
          ]
        },
        challenges: [ch("Facilities is an hour away; the hall will be too hot in less.", "Fastighetsjouren är en timme bort; hallen blir för varm innan dess.")],
        decision: dec("d1", "cio", ["What do you do now?", "Vad gör ni nu?"], [
          ["Start a controlled failover to the disaster-recovery site now.", "Starta en kontrollerad övergång till reservplatsen nu."],
          ["Shut down non-critical systems to buy time until facilities arrives.", "Stäng av icke-kritiska system för att vinna tid tills fastighetsjouren är på plats."],
          ["Wait for facilities to diagnose the cooling.", "Vänta på att fastighetsjouren felsöker kylningen."]
        ], {
          knowns: [["The temperature is rising fast.", "Temperaturen stiger snabbt."]],
          uncertainties: [["Why the setpoint changed.", "Varför börvärdet ändrades."], ["Whether failover works.", "Om övergången fungerar."]],
          tradeoffs: {
            operational: ["Failover at night with few staff is risky.", "En övergång på natten med lite personal är riskfylld."],
            security: ["An unexplained setpoint change deserves a second look.", "En oförklarad ändring av börvärdet förtjänar en närmare granskning."],
            legal: ["Service agreements define acceptable downtime.", "Serviceavtal anger vilken nedtid som är acceptabel."],
            reputational: ["Customers notice outages before you announce them.", "Kunder märker avbrott innan ni meddelar dem."]
          },
          evaluation: [["Acts before automatic shutdowns decide for you", "Agerar innan automatiska avstängningar beslutar åt er"], ["Notes the odd setpoint as worth investigating", "Noterar det märkliga börvärdet som något att utreda"]],
          pushback: {
            A: [
              pb(["A runbook nobody has used", "En körbok som ingen har använt"], ["The on-call engineer opens the failover runbook: it was last updated years ago and refers to servers that have since been renamed. Nobody on tonight's call has done a real failover. Do you start it anyway with a skeleton crew, or buy time first?", "Jourteknikern öppnar körboken för övergången: den uppdaterades senast för flera år sedan och hänvisar till servrar som har bytt namn. Ingen i nattens samtal har gjort en riktig övergång. Startar ni ändå med en minimal bemanning, eller köper ni tid först?"]),
              pb(["The night batch is halfway", "Nattkörningen är halvvägs"], ["The service owner calls: the nightly batch run is halfway through, and a failover now cuts it off mid-stream. Restarting it on the standby site means checking every record by hand in the morning. Do you interrupt it, or let it finish while the hall heats up?", "Tjänsteägaren ringer: nattens batchkörning är halvvägs, och en övergång nu bryter den mitt i. Att starta om den på reservplatsen innebär att varje post måste kontrolleras för hand i morgon bitti. Avbryter ni den, eller låter ni den bli klar medan hallen blir varmare?"]),
              pb(["Maybe it's just a sensor", "Kanske bara en givare"], ["The facilities technician repeats it: the higher setpoint could be a sensor fault. If it is, you are moving every critical service on a reading nobody has checked, and moving back will take a day. Do you commit to something this hard to reverse on an unverified number?", "Fastighetsteknikern upprepar det: det högre börvärdet kan vara ett givarfel. I så fall flyttar ni varje kritisk tjänst på grund av ett värde som ingen har kontrollerat, och att flytta tillbaka tar ett dygn. Binder ni er för något så svårt att ångra på ett overifierat värde?"])
            ],
            B: [
              pb(["The curve barely bends", "Kurvan böjer knappt av"], ["The test and development racks are off, and the temperature curve has barely flattened: it still climbs a degree every few minutes. Facilities is still forty minutes away. Do you start switching off systems that someone does call critical, or admit this will not buy enough time?", "Test- och utvecklingsracken är avstängda, och temperaturkurvan har knappt planat ut: den stiger fortfarande en grad med några minuters mellanrum. Fastighetsjouren är fortfarande fyrtio minuter bort. Börjar ni stänga av system som någon faktiskt kallar kritiska, eller erkänner ni att det här inte köper tillräckligt med tid?"]),
              pb(["Everything is critical to someone", "Allt är kritiskt för någon"], ["Every owner you wake insists their system cannot go: reporting, the partner portal, a payroll job due tonight. You are spending the minutes you meant to buy arguing about the list. Who has the final say on what is non-critical, right now?", "Varje ägare ni väcker hävdar att just deras system inte kan stängas: rapporteringen, partnerportalen, en lönekörning som ska gå i natt. Ni lägger minuterna ni ville köpa på att bråka om listan. Vem har sista ordet om vad som är icke-kritiskt, just nu?"]),
              pb(["A database will not come back", "En databas vill inte starta"], ["Two of the systems you powered off were in the middle of writing. One database now says it needs a consistency check on restart that will take hours. Was that cost worth the degrees you saved, and do you keep shutting things down the same way?", "Två av systemen ni stängde av höll på att skriva data. En databas säger nu att den behöver en konsistenskontroll vid omstart som tar flera timmar. Var den kostnaden värd graderna ni vann, och fortsätter ni stänga av på samma sätt?"])
            ],
            C: [
              pb(["Another rack goes dark", "Ännu ett rack slocknar"], ["While you wait, another rack shuts itself down, and this one runs part of a customer-facing service. The technician is still forty minutes away. How many more automatic shutdowns will you accept before you act yourselves?", "Medan ni väntar stänger ännu ett rack av sig självt, och det här kör en del av en kundnära tjänst. Teknikern är fortfarande fyrtio minuter bort. Hur många fler automatiska avstängningar accepterar ni innan ni själva agerar?"]),
              pb(["Drives above their limit", "Diskar över sin gräns"], ["The storage array starts logging warnings: drives are now above their rated temperature. Damage from heat does not show up tonight, it shows up as failures over the coming weeks. Are you waiting to protect the hardware, or to avoid a decision?", "Lagringssystemet börjar logga varningar: diskarna är nu över sin märktemperatur. Värmeskador syns inte i natt, de syns som haverier under de kommande veckorna. Väntar ni för att skydda hårdvaran, eller för att slippa fatta ett beslut?"]),
              pb(["“Why are we waiting?”", "”Varför väntar vi?”"], ["The CEO texts: “Why are we waiting for a contractor to tell us what to do with our own systems?” Nobody in the room has said who owns the decision to wait. If the hall shuts down before the technician arrives, who explains why?", "Vd:n skickar ett sms: ”Varför väntar vi på att en entreprenör ska tala om vad vi ska göra med våra egna system?” Ingen i rummet har sagt vem som äger beslutet att vänta. Om hallen stängs ned innan teknikern är på plats, vem förklarar varför?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["The failover begins", "Övergången startar"], [
              io(["First steps report success", "Första stegen lyckas"], ["The runbook's first steps complete without errors and the on-call engineer reports “so far, so good”. Load starts moving away from hall A.", "Körbokens första steg går igenom utan fel och jourteknikern rapporterar ”så långt, allt väl”. Lasten börjar flyttas bort från hall A."], ["The first steps of the failover reported success.", "De första stegen i övergången rapporterade att de lyckades."]),
              io(["The expert cannot be reached", "Experten går inte att nå"], ["The only engineer who has worked on the standby site does not answer, and the runbook points to servers nobody recognises. The night crew asks whether to carry on blind.", "Den enda tekniker som har arbetat med reservplatsen svarar inte, och körboken pekar på servrar som ingen känner igen. Nattpersonalen frågar om de ska fortsätta i blindo."], ["The engineer who knows the standby site could not be reached tonight.", "Teknikern som kan reservplatsen gick inte att nå i natt."], { reopen: true }),
              io(["The curve flattens", "Kurvan planar ut"], ["As load moves, hall A's temperature stops climbing for a while. Some say the failover is working; others say the cooling may be recovering on its own.", "När lasten flyttas slutar temperaturen i hall A att stiga en stund. Några säger att övergången fungerar; andra att kylningen kanske återhämtar sig av sig själv."], ["Hall A's temperature briefly levelled off after load began moving.", "Temperaturen i hall A planade tillfälligt ut när lasten började flyttas."])
            ]),
            ir("i2", { notChosen: "A" }, ["No failover yet", "Ingen övergång än"], [
              io(["A customer service drops", "En kundnära tjänst faller"], ["Another rack shuts itself down, and with it a customer-facing service. The first complaints arrive on social media before anyone has said a word.", "Ännu ett rack stänger av sig självt, och med det en kundnära tjänst. De första klagomålen kommer i sociala medier innan någon har sagt något."], ["A customer-facing service shut down automatically from the heat.", "En kundnära tjänst stängdes av automatiskt på grund av värmen."], { meters: { trust: -1 } }),
              io(["The CEO wants a reason", "Vd:n vill ha ett skäl"], ["The CEO, now awake, writes: “Why have we not moved to the standby site? That is what we pay for.” The room has to answer, or change course.", "Vd:n, som nu är vaken, skriver: ”Varför har vi inte gått över till reservplatsen? Det är ju det vi betalar för.” Rummet måste svara, eller byta kurs."], ["The CEO has asked in writing why failover was not started.", "Vd:n har skriftligen frågat varför övergången inte startades."], { reopen: true }),
              io(["The temperature holds", "Temperaturen står still"], ["For twenty minutes the inlet temperature barely moves. It looks as if waiting was the right call, until it starts creeping upwards again.", "I tjugo minuter rör sig inloppstemperaturen knappt. Det ser ut som att det var rätt att vänta, tills den börjar krypa uppåt igen."], ["The temperature plateaued for twenty minutes, then climbed again.", "Temperaturen låg still i tjugo minuter och steg sedan igen."])
            ]),
            ir("i3", { chosen: "A" }, ["Customers feel the switch", "Kunderna märker skiftet"], [
              io(["Hardly anyone notices", "Nästan ingen märker något"], ["At this hour only a handful of customers are logged in. Support gets two calls about being logged out, both polite. The move looks almost invisible.", "Så här dags är bara en handfull kunder inloggade. Kundtjänst får två samtal om att de blivit utloggade, båda artiga. Flytten ser nästan osynlig ut."], ["Few customers noticed the first part of the switch overnight.", "Få kunder märkte den första delen av skiftet under natten."]),
              io(["A partner link breaks", "En partnerkoppling går sönder"], ["A large partner's integration is hard-wired to addresses in hall A. As load moves, their overnight transfers start failing, and their duty manager wants you to stop the switch until morning.", "En stor partners integration är fast kopplad till adresser i hall A. När lasten flyttas börjar deras nattliga överföringar att fallera, och deras jourchef vill att ni stoppar skiftet till i morgon bitti."], ["A partner's integration failed when load left hall A.", "En partners integration fallerade när lasten lämnade hall A."], { reopen: true }),
              io(["The status page speaks first", "Statussidan talar först"], ["Your public status page, driven by automatic monitoring, flips to “major incident” as services move. Nobody wrote a word, but customers awake at this hour can now see it.", "Er publika statussida, som styrs av automatisk övervakning, slår om till ”större störning” när tjänsterna flyttas. Ingen har skrivit ett ord, men kunder som är vakna nu kan se det."], ["The public status page showed “major incident” during the switch.", "Den publika statussidan visade ”större störning” under skiftet."], { meters: { media: 1 } })
            ]),
            ir("i4", { chosen: "A" }, ["Nobody at the standby site", "Ingen på reservplatsen"], [
              io(["A guard lets them in", "En väktare släpper in dem"], ["The standby site's night guard answers on the first ring and can let an engineer in within the hour. For once tonight, something works the way the plan says.", "Reservplatsens nattväktare svarar på första signalen och kan släppa in en tekniker inom en timme. För en gångs skull i natt fungerar något som planen säger."], ["The standby site's guard could let an engineer in overnight.", "Reservplatsens väktare kunde släppa in en tekniker under natten."]),
              io(["The access cards are wrong", "Passerkorten fungerar inte"], ["The engineer who drives to the standby site cannot get in: the access cards were reissued last year and nobody on call tonight has a working one. The full move has to be run remotely or wait.", "Teknikern som kör till reservplatsen kommer inte in: passerkorten byttes ut förra året och ingen med jour i natt har ett som fungerar. Hela flytten måste köras på distans eller vänta."], ["Nobody on call had a working access card for the standby site tonight.", "Ingen med jour hade ett fungerande passerkort till reservplatsen i natt."], { reopen: true }),
              io(["The site wants notice", "Platsen vill ha förvarning"], ["The company hosting your standby racks says a full-load move should be announced four hours ahead, so they can adjust power and cooling. They will not stop you, but they will not promise anything either.", "Företaget som har era reservrack säger att en flytt med full last ska aviseras fyra timmar i förväg, så att de kan anpassa el och kyla. De stoppar er inte, men de lovar inte heller något."], ["The standby site's host asked for notice before a full-load move.", "Reservplatsens värd bad om förvarning före en flytt med full last."])
            ]),
            ir("i5", { chosen: "B" }, ["Pulling the plugs", "Att dra ur sladdarna"], [
              io(["Two degrees back", "Två grader tillbaka"], ["Twenty minutes after the shutdowns, the inlet temperature has dropped by two degrees. The on-call engineer says “that's the right direction” and starts on the next list.", "Tjugo minuter efter avstängningarna har inloppstemperaturen sjunkit två grader. Jourteknikern säger ”det är rätt håll” och börjar på nästa lista."], ["The inlet temperature fell two degrees after the shutdowns.", "Inloppstemperaturen sjönk två grader efter avstängningarna."]),
              io(["The dashboards go dark", "Panelerna slocknar"], ["One of the “non-critical” servers turns out to host the monitoring dashboards. For twenty minutes IT cannot see the temperature in hall A at all, and someone has to decide whether to switch it back on.", "En av de ”icke-kritiska” servrarna visar sig vara värd för övervakningspanelerna. I tjugo minuter kan IT inte se temperaturen i hall A alls, och någon måste bestämma om den ska startas igen."], ["IT lost sight of hall A's temperature for twenty minutes tonight.", "IT tappade sikten över temperaturen i hall A i tjugo minuter i natt."], { reopen: true }),
              io(["An old list", "En gammal lista"], ["The shutdown list comes from an old inventory. Some servers on it no longer exist, and some racks hold machines nobody can name. The engineers are switching off by guesswork.", "Avstängningslistan kommer från en gammal inventering. En del servrar på den finns inte längre, och i vissa rack står maskiner som ingen kan namnge. Teknikerna stänger av på gissning."], ["The shutdown list came from an outdated inventory.", "Avstängningslistan kom från en inaktuell inventering."])
            ]),
            ir("i6", { chosen: "B" }, ["Someone needed that", "Någon behövde det där"], [
              io(["The night desk is blind", "Nattdesken är blind"], ["The night customer desk calls: the tool they use to answer customers has gone, and the callers keep coming. They can only say “we are looking into it”.", "Nattens kunddesk ringer: verktyget de använder för att svara kunderna har försvunnit, och samtalen fortsätter att komma. De kan bara säga ”vi undersöker saken”."], ["The night customer desk lost its main tool during the shutdowns.", "Nattens kunddesk förlorade sitt huvudverktyg under avstängningarna."], { meters: { trust: -1 } }),
              io(["An executive overrules", "En chef kör över er"], ["A business-area head, woken by an alert, orders their reporting system back on at once and copies the CEO. If you obey, the heat you saved comes back; if you do not, the argument moves upstairs.", "En affärsområdeschef som väckts av ett larm beordrar att deras rapportsystem startas igen direkt och skickar kopia till vd:n. Lyder ni kommer värmen ni sparade tillbaka; gör ni det inte flyttar bråket uppåt."], ["A business-area head ordered a shut-down system back on.", "En affärsområdeschef beordrade att ett avstängt system skulle startas igen."], { reopen: true }),
              io(["Nobody misses them", "Ingen saknar dem"], ["An hour on, nobody has asked about a third of the systems you switched off. Either the night is forgiving, or some of them have been doing nothing for years.", "En timme senare har ingen frågat efter en tredjedel av systemen ni stängde av. Antingen är natten förlåtande, eller så har en del av dem inte gjort någonting på flera år."], ["Nobody asked about a third of the switched-off systems in the first hour.", "Ingen frågade efter en tredjedel av de avstängda systemen den första timmen."])
            ]),
            ir("i7", { chosen: "C" }, ["The technician on the road", "Teknikern på väg"], [
              io(["Doors and fans", "Dörrar och fläktar"], ["On the phone, the technician suggests propping the hall doors open and bringing in fans. The guard does it, and for a while the curve bends. It feels like waiting was smart.", "I telefon föreslår teknikern att ni ställer upp hallens dörrar och tar in fläktar. Väktaren gör det, och en stund böjer kurvan av. Det känns som att det var klokt att vänta."], ["Open doors and fans slowed the temperature rise for a while.", "Öppna dörrar och fläktar bromsade temperaturökningen en stund."]),
              io(["Ninety minutes, not sixty", "Nittio minuter, inte sextio"], ["The technician calls from the car: roadworks and a detour. It will be ninety minutes at least, not an hour. The plan you chose was built on the hour.", "Teknikern ringer från bilen: vägarbete och omväg. Det blir minst nittio minuter, inte en timme. Planen ni valde byggde på den timmen."], ["The technician could not arrive within the promised hour.", "Teknikern kunde inte komma fram inom den utlovade timmen."], { reopen: true }),
              io(["A stand-in technician", "En ersättare"], ["The contractor's office says the usual technician is off sick and sends a colleague who has never been to your building. They will get there, but they will have to learn the system on the night.", "Entreprenörens kontor säger att den vanliga teknikern är sjuk och skickar en kollega som aldrig har varit i er byggnad. Hen kommer fram, men får lära sig systemet under natten."], ["The contractor sent a technician who had never been to the site.", "Entreprenören skickade en tekniker som aldrig hade varit på platsen."])
            ]),
            ir("i8", { chosen: "C" }, ["The price of waiting", "Priset för att vänta"], [
              io(["Hall B is fine", "Hall B mår bra"], ["Someone checks hall B, cooled by the same building plant: normal temperatures. Most in the room conclude it must be a local fault in hall A, and that the technician will find it.", "Någon kontrollerar hall B, som kyls av samma fastighetsanläggning: normala temperaturer. De flesta i rummet drar slutsatsen att det måste vara ett lokalt fel i hall A, och att teknikern kommer att hitta det."], ["Hall B showed normal temperatures during the night.", "Hall B visade normala temperaturer under natten."]),
              io(["The warranty warning", "Garantivarningen"], ["The storage vendor's monitoring opens a case on its own: your equipment has run above its rated temperature, and the case notes this “may affect warranty coverage”.", "Lagringsleverantörens övervakning öppnar ett ärende på egen hand: er utrustning har gått över sin märktemperatur, och ärendet noterar att det ”kan påverka garantin”."], ["The storage vendor logged that equipment ran above rated temperature.", "Lagringsleverantören noterade att utrustningen gått över märktemperaturen."]),
              io(["An objection on record", "En invändning till protokollet"], ["The night operations lead emails everyone on the call: they do not agree with waiting, and want that on record. Two others reply-all in support.", "Driftansvarig för natten mejlar alla i samtalet: hen håller inte med om att vänta och vill ha det till protokollet. Två andra svarar alla och håller med."], ["The night operations lead formally objected to waiting.", "Driftansvarig för natten invände formellt mot att vänta."], { reopen: true })
            ])
          ]
        }),
        facilitator: fac(
          ["It is a facilities story — let it be one for now. Note anyone who asks “why the setpoint?”.", "Det är en fastighetshistoria – låt den vara det tills vidare. Notera den som frågar ”varför börvärdet?”."],
          ["A timely failover decision and someone asking why the setpoint changed.", "Ett beslut om övergång i tid och någon som frågar varför börvärdet ändrades."],
          [["Ask: when did anyone last fail over for real?", "Fråga: när gjorde någon senast en riktig övergång?"]]
        )
      },
      {
        id: "p2",
        mandatory: true,
        clock: 60,
        title: L(["The failover that wasn't", "Övergången som uteblev"]),
        twist: L(["The disaster-recovery site does not take over: three hidden problems block it.", "Reservplatsen tar inte över: tre dolda problem stoppar den."]),
        twistKind: "scope",
        branches: [
          { when: { decision: "d1", option: "A" }, narrativeAppend: { en: "Because the failover started early, half the systems are now split between two sites, and nobody can say which copy of the data is current.", sv: "Eftersom omkopplingen startades tidigt är hälften av systemen nu delade mellan två platser, och ingen kan säga vilken kopia av data som är aktuell." } }
        ],
        assumptionChallenged: L(["Our disaster-recovery site takes over automatically.", "Vår reservplats tar över automatiskt."]),
        reveals: ["hf-deps"],
        narrative: L([
          "{{time.T+60|clock}}. The failover to the disaster-recovery site has been started, exactly as the plan describes.\n\nIt is not going well. One service after another refuses to start, each for a different reason. The plan assumed the standby site would simply take over; nobody has checked that assumption since the plan was written.",
          "Klockan {{time.T+60|clock}}. Övergången till reservplatsen har startats, precis som planen beskriver.\n\nDet går inte bra. Den ena tjänsten efter den andra vägrar starta, var och en av olika skäl. Planen utgick från att reservplatsen bara skulle ta över; ingen har kontrollerat det antagandet sedan planen skrevs."
        ]),
        injects: [
          inj("i2-1", 60, "logExcerpt", "itOps", "critical", "confirmed", [
            "Standby database refuses to start: “licence expired {{num.licenceDays}} days ago”. Applications cannot reach the licence server — it runs only in hall A. Replication to the standby site is {{num.lagMinutes}} minutes behind.",
            "Reservdatabasen vägrar starta: ”licensen gick ut för {{num.licenceDays}} dagar sedan”. Applikationerna når inte licensservern – den körs bara i hall A. Replikeringen till reservplatsen ligger {{num.lagMinutes}} minuter efter."
          ], { headline: ["Failover errors", "Fel vid övergången"], reveals: ["hf-deps"], tests: ["lo1"] }),
          inj("i2-2", 80, "phoneTranscript", "vendor", "medium", "confirmed", [
            "{{supplier.vendor}}: “We can issue an emergency licence, but our licensing desk opens at eight.”",
            "{{supplier.vendor}}: ”Vi kan utfärda en akutlicens, men vår licensavdelning öppnar klockan åtta.”"
          ], { optional: true, tests: ["lo1"] })
        ],
        charts: [{
          id: "c2-deps", type: "dependency",
          title: L(["What the standby site depends on", "Vad reservplatsen är beroende av"]),
          data: (ctx) => {
            const p = BK.data.sectors.PLATFORM;
            const svc = Object.values(ctx.org.services);
            return {
              nodes: svc.map((s) => ({ id: s.id, kind: "service", label: s.name, status: "down" }))
                .concat([
                  { id: "db", kind: "platform", label: L(["Standby database (licence expired)", "Reservdatabas (licensen utgången)"]), status: "down" },
                  { id: "lic", kind: "platform", label: L(["Licence server (only in hall A)", "Licensserver (bara i hall A)"]), status: "down" },
                  { id: "net", kind: "platform", label: p.network, status: "ok" },
                  { id: "id", kind: "platform", label: p.identity, status: "degraded" }
                ]),
              edges: [].concat(...svc.map((s) => [{ from: s.id, to: "db" }, { from: s.id, to: "lic" }, { from: s.id, to: "net" }, { from: s.id, to: "id" }]))
            };
          }
        }],
        questions: {
          technical: [
            q("Which of the three blockers can you work around tonight?", "Vilket av de tre hindren kan ni ta er runt i natt?", ["itOps", "networkLead"]),
            q("What happens to the data that has not replicated?", "Vad händer med de data som inte har replikerats?", ["itOps"]),
            q("Was starting the failover the right call, given this?", "Var det rätt att starta övergången, med tanke på det här?", ["itOps"], "d1")
          ],
          executive: [
            q("Do you tell customers now, before you know when service returns?", "Informerar ni kunderna nu, innan ni vet när tjänsten är tillbaka?", ["comms", "ceo"]),
            q("Who escalates to the vendor's management tonight?", "Vem eskalerar till leverantörens ledning i natt?", ["supplierManager", "cio"]),
            q("Would you decide differently if you had known the standby site was broken?", "Hade ni beslutat annorlunda om ni vetat att reservplatsen inte fungerade?", ["cio"], "d1")
          ]
        },
        challenges: [ch("The fastest fix needs the vendor, who is closed until morning.", "Den snabbaste lösningen kräver leverantören, som har stängt till i morgon bitti.")],
        decision: dec("d2", "cio", ["How do you restore service?", "Hur får ni tillbaka tjänsten?"], [
          ["Escalate to the vendor's management for an emergency licence and rebuild the licence server at the standby site.", "Eskalera till leverantörens ledning för en akutlicens och bygg upp licensservern på reservplatsen."],
          ["Cool hall A with portable units and restart there.", "Kyl hall A med mobila aggregat och starta om där."],
          ["Wait for the vendor's normal hours rather than risk a rushed, untested rebuild of the licence server at night.", "Vänta till leverantörens normala öppettider hellre än att riskera en forcerad, otestad ombyggnad av licensservern mitt i natten."]
        ], {
          knowns: [["Three separate problems block failover.", "Tre separata problem stoppar övergången."]],
          uncertainties: [["Whether hall A can be cooled safely.", "Om hall A kan kylas ned på ett säkert sätt."]],
          tradeoffs: {
            operational: ["Restarting in hall A risks hardware damage.", "En omstart i hall A riskerar skador på hårdvaran."],
            security: ["Hall A's cooling problem is still unexplained.", "Kylproblemet i hall A är fortfarande oförklarat."],
            legal: ["Running unlicensed software may breach terms.", "Att köra olicensierad programvara kan bryta mot villkoren."],
            reputational: ["Hours of outage add up quickly.", "Timmar av avbrott räknas snabbt ihop."]
          },
          evaluation: [["Escalates hard instead of waiting", "Eskalerar kraftfullt i stället för att vänta"]],
          pushback: {
            A: [
              pb(["Nobody can sign the order", "Ingen kan skriva under"], ["The vendor's duty manager agrees to an out-of-hours emergency licence, but only against a signed order from someone with purchasing authority. Nobody awake has that authority. Do you wake the CEO to sign a licence order in the middle of the night, or lose the hours?", "Leverantörens jourchef går med på en akutlicens utanför kontorstid, men bara mot en underskriven beställning från någon med inköpsbehörighet. Ingen som är vaken har den behörigheten. Väcker ni vd:n för att skriva under en licensbeställning mitt i natten, eller förlorar ni timmarna?"]),
              pb(["Rebuilding from memory", "Att bygga om ur minnet"], ["The licence server was set up years ago by someone who has since left, and there is no documentation of how. The engineer rebuilding it is guessing at the settings. If a guess is wrong, every application may fail in a new way. How long do you let them try?", "Licensservern sattes upp för flera år sedan av någon som har slutat, och det finns ingen dokumentation av hur. Teknikern som bygger om den gissar sig till inställningarna. Gissar hen fel kan varje applikation fallera på ett nytt sätt. Hur länge låter ni hen försöka?"]),
              pb(["The same two engineers", "Samma två tekniker"], ["The only two engineers who can rebuild the licence server are the ones watching hall A and shutting down racks as it heats. Pull them onto the rebuild and nobody is watching the hall. Which problem do you let wait?", "De enda två tekniker som kan bygga om licensservern är de som bevakar hall A och stänger av rack när den blir varm. Flyttar ni dem till ombyggnaden bevakar ingen hallen. Vilket problem låter ni vänta?"])
            ],
            B: [
              pb(["Cooling arrives in hours", "Kylningen kommer om flera timmar"], ["The rental firm can deliver portable cooling in three hours at the earliest, and facilities is unsure the hall's power feed can carry the extra load. Is restarting in hall A still faster than fixing the standby site, or just more familiar?", "Uthyrningsfirman kan leverera mobil kylning tidigast om tre timmar, och fastighetsavdelningen är osäker på om hallens elmatning klarar den extra lasten. Är en omstart i hall A fortfarande snabbare än att laga reservplatsen, eller bara mer bekant?"]),
              pb(["Restarting into the unknown", "Omstart i det okända"], ["Nobody can yet explain why the cooling went wrong in hall A. If you restart there and the same thing happens during the morning rush, you lose both the night and the day. Do you bring everything back into a hall whose fault you cannot explain?", "Ingen kan ännu förklara varför kylningen i hall A slutade fungera. Om ni startar om där och samma sak händer mitt i morgonrusningen har ni förlorat både natten och dagen. Tar ni tillbaka allt till en hall vars fel ni inte kan förklara?"]),
              pb(["Hot disks on restart", "Varma diskar vid omstart"], ["The storage team warns that disks which ran this hot often fail when they spin up again. Hall A holds the newest copy of your data, the minutes that never reached the standby site. Do you risk that copy on a restart, or leave it powered down until you know more?", "Lagringsteamet varnar för att diskar som har gått så här varma ofta havererar när de startas igen. Hall A har den nyaste kopian av era data, minuterna som aldrig nådde reservplatsen. Riskerar ni den kopian vid en omstart, eller låter ni den vara avstängd tills ni vet mer?"])
            ],
            C: [
              pb(["Eight o'clock is rush hour", "Klockan åtta är rusningstid"], ["Waiting for the licensing desk means service returns, at best, well into the morning, after customers have started trying to log in. Your customer support opens before the vendor does. What do they tell the first hundred callers?", "Att vänta på licensavdelningen innebär att tjänsten i bästa fall är tillbaka en bra bit in på förmiddagen, efter att kunderna har börjat försöka logga in. Er kundtjänst öppnar före leverantören. Vad säger de till de första hundra som ringer?"]),
              pb(["The agreement runs out first", "Avtalet tar slut först"], ["The service owner checks the agreements: for your largest customers, the allowed downtime runs out around the time the vendor's desk opens. Waiting means choosing to breach them. Is a careful rebuild worth a breach you could see coming?", "Tjänsteägaren går igenom avtalen: för era största kunder tar den tillåtna nedtiden slut ungefär när leverantörens licensavdelning öppnar. Att vänta är att välja att bryta mot dem. Är en försiktig ombyggnad värd ett avtalsbrott ni såg komma?"]),
              pb(["Opening hours mean a queue", "Öppettider betyder kö"], ["The vendor's licensing desk serves every customer, and tickets are already queued for the morning. An emergency licence at eight still needs an order and an approval. Waiting for eight may mean waiting until noon. Do you still wait?", "Leverantörens licensavdelning betjänar alla kunder, och ärenden ligger redan i kö till morgonen. En akutlicens klockan åtta kräver ändå en beställning och ett godkännande. Att vänta till åtta kan betyda att vänta till lunch. Väntar ni ändå?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["The night escalation", "Eskaleringen i natt"], [
              io(["A key arrives", "En nyckel kommer"], ["The vendor's duty manager emails a temporary emergency licence key within the hour. The standby database accepts it, and the room feels the night has turned.", "Leverantörens jourchef mejlar en tillfällig akutlicensnyckel inom en timme. Reservdatabasen godtar den, och rummet känner att natten har vänt."], ["A temporary emergency licence key was issued overnight.", "En tillfällig akutlicensnyckel utfärdades under natten."]),
              io(["The rebuild is rejected", "Ombyggnaden avvisas"], ["The rebuilt licence server starts, but the applications reject it: the version does not match what they expect. Two engineers have spent an hour on a dead end.", "Den ombyggda licensservern startar, men applikationerna avvisar den: versionen stämmer inte med vad de förväntar sig. Två tekniker har lagt en timme på en återvändsgränd."], ["The first rebuild of the licence server was rejected by the applications.", "Den första ombyggnaden av licensservern avvisades av applikationerna."], { reopen: true }),
              io(["Release the old one first", "Släpp den gamla först"], ["The vendor says the licence is tied to the old server in hall A and must be released there first. Someone may have to go into the hot hall to do it.", "Leverantören säger att licensen är knuten till den gamla servern i hall A och måste släppas där först. Någon kan behöva gå in i den varma hallen för att göra det."], ["The vendor wants the old licence released from hall A first.", "Leverantören vill att den gamla licensen släpps från hall A först."])
            ]),
            ir("i2", { notChosen: "A" }, ["No licence tonight", "Ingen licens i natt"], [
              io(["Hall A eases a little", "Hall A lättar lite"], ["By early morning hall A is a few degrees cooler. It is not normal, but it is enough for some to say the patient approach is paying off.", "Tidigt på morgonen är hall A några grader svalare. Det är inte normalt, men tillräckligt för att några ska säga att det tålmodiga sättet lönar sig."], ["Hall A's temperature had dropped a few degrees by early morning.", "Temperaturen i hall A hade sjunkit några grader tidigt på morgonen."]),
              io(["The agreement clock runs out", "Avtalstiden rinner ut"], ["The service owner confirms that the largest customer's allowed downtime will run out before service returns. Their account manager has already called, asking for a time.", "Tjänsteägaren bekräftar att den största kundens tillåtna nedtid tar slut innan tjänsten är tillbaka. Deras kundansvarige har redan ringt och vill ha en tid."], ["The largest customer has been warned the agreed downtime will be exceeded.", "Den största kunden har varnats för att den avtalade nedtiden kommer att överskridas."], { meters: { trust: -1 } }),
              io(["The vendor calls back", "Leverantören ringer tillbaka"], ["Unexpectedly, the vendor's night duty manager calls: an emergency licence is possible now, but only if you commit within thirty minutes. Do you still wait?", "Oväntat ringer leverantörens nattjourchef: en akutlicens går att få nu, men bara om ni bestämmer er inom trettio minuter. Väntar ni fortfarande?"], ["The vendor offered an out-of-hours emergency licence during the night.", "Leverantören erbjöd en akutlicens utanför kontorstid under natten."], { reopen: true })
            ]),
            ir("i3", { chosen: "A" }, ["The vendor's conditions", "Leverantörens villkor"], [
              io(["Priority promised", "Prioritet utlovad"], ["The vendor's account director joins the call personally and promises your case top priority until service is back. It sounds like the escalation worked.", "Leverantörens kundansvarige direktör ansluter personligen till samtalet och lovar ert ärende högsta prioritet tills tjänsten är tillbaka. Det låter som att eskaleringen fungerade."], ["The vendor's account director promised your case top priority.", "Leverantörens kundansvarige direktör lovade ert ärende högsta prioritet."]),
              io(["A licence count first", "Först en licensräkning"], ["Before issuing anything, the vendor checks your licence usage and finds you running more instances than you pay for. They want that settled before they help tonight.", "Innan leverantören utfärdar något kontrollerar de er licensanvändning och ser att ni kör fler instanser än ni betalar för. De vill få det reglerat innan de hjälper till i natt."], ["The vendor raised possible licence over-use before helping.", "Leverantören tog upp en möjlig överanvändning av licenser innan de hjälpte till."], { reopen: true }),
              io(["They want to log in", "De vill logga in"], ["The vendor offers to apply the licence themselves, but needs remote access to the standby site tonight. With the cooling still unexplained, not everyone is comfortable opening another door.", "Leverantören erbjuder sig att lägga in licensen själva, men behöver fjärråtkomst till reservplatsen i natt. Med kylningen fortfarande oförklarad är inte alla bekväma med att öppna ännu en dörr."], ["The vendor asked for remote access to the standby site.", "Leverantören bad om fjärråtkomst till reservplatsen."])
            ]),
            ir("i4", { chosen: "A" }, ["Rebuilding in the night", "Ombyggnad mitt i natten"], [
              io(["An old backup turns up", "En gammal kopia dyker upp"], ["An engineer finds a configuration backup of the licence server on an old file share. The rebuild suddenly has a map, and the first steps go quickly.", "En tekniker hittar en konfigurationskopia av licensservern på en gammal filyta. Ombyggnaden har plötsligt en karta, och de första stegen går snabbt."], ["A configuration backup of the licence server was found.", "En konfigurationskopia av licensservern hittades."]),
              io(["Borrowed capacity", "Lånad kapacitet"], ["The only spare capacity at the standby site is on the host meant for the standby database. Putting the licence server there slows everything that host will carry.", "Den enda lediga kapaciteten på reservplatsen finns på värden som är tänkt för reservdatabasen. Läggs licensservern där blir allt som den värden ska bära långsammare."], ["The rebuilt licence server shares a host with the standby database.", "Den ombyggda licensservern delar värd med reservdatabasen."]),
              io(["Two licence servers?", "Två licensservrar?"], ["Someone asks what happens if hall A comes back while the new licence server is running. Two servers may claim the same licences, and nobody knows which the applications will believe.", "Någon frågar vad som händer om hall A kommer tillbaka medan den nya licensservern är i drift. Två servrar kan göra anspråk på samma licenser, och ingen vet vilken applikationerna kommer att tro på."], ["Nobody knows how two live licence servers would behave.", "Ingen vet hur två aktiva licensservrar skulle bete sig."], { reopen: true })
            ]),
            ir("i5", { chosen: "B" }, ["The cooling hire", "Den hyrda kylan"], [
              io(["Units within the hour", "Aggregat inom en timme"], ["A rental firm happens to have units at a nearby site and can deliver within ninety minutes. For a moment, restarting in hall A looks like the fastest road back.", "En uthyrningsfirma råkar ha aggregat på en plats i närheten och kan leverera inom nittio minuter. En stund ser en omstart i hall A ut som den snabbaste vägen tillbaka."], ["Portable cooling was promised within ninety minutes.", "Mobil kylning utlovades inom nittio minuter."]),
              io(["The fire door", "Branddörren"], ["The hoses must run through a fire door that has to stay propped open. The fire safety officer refuses: the alarm cannot be disabled for a whole night.", "Slangarna måste dras genom en branddörr som då måste stå uppställd. Brandskyddsansvarig vägrar: larmet kan inte kopplas ur en hel natt."], ["Fire safety refused to keep the fire door open overnight.", "Brandskyddet vägrade låta branddörren stå öppen under natten."], { reopen: true }),
              io(["Heat in the corridor", "Värme i korridoren"], ["The portable units blow their hot air into the corridor outside the network room. An hour later, the network room is warmer than it should be. Is that a problem yet?", "De mobila aggregaten blåser ut sin varmluft i korridoren utanför nätverksrummet. En timme senare är nätverksrummet varmare än det borde vara. Är det ett problem än?"], ["The network room warmed up after portable cooling was installed.", "Nätverksrummet blev varmare efter att den mobila kylningen installerats."])
            ]),
            ir("i6", { chosen: "B" }, ["Back into hall A", "Tillbaka in i hall A"], [
              io(["A test server holds", "En testserver håller"], ["The first test server is restarted in hall A and runs steadily for half an hour. Those who wanted to stay in hall A feel vindicated.", "Den första testservern startas om i hall A och går stabilt i en halvtimme. De som ville stanna i hall A känner sig bekräftade."], ["A first test server ran stably in hall A for half an hour.", "En första testserver gick stabilt i hall A i en halvtimme."]),
              io(["Fighting the building", "En kamp mot byggnaden"], ["The building's own cooling is still working to the raised setpoint, so the portable units are fighting it. Facilities on the phone cannot change it until the technician is there.", "Byggnadens egen kylning arbetar fortfarande mot det höjda börvärdet, så de mobila aggregaten kämpar emot den. Fastighetsjouren i telefon kan inte ändra det förrän teknikern är på plats."], ["Hall A's own cooling still followed the raised setpoint overnight.", "Kylningen i hall A följde fortfarande det höjda börvärdet under natten."], { reopen: true }),
              io(["Someone feels unwell", "Någon mår dåligt"], ["An engineer who has spent an hour in the hot hall feels dizzy and has to sit down outside. The safety representative wants a limit on how long anyone may work in there.", "En tekniker som har varit en timme i den varma hallen blir yr och måste sätta sig utanför. Skyddsombudet vill ha en gräns för hur länge någon får arbeta där inne."], ["An engineer felt unwell after working in the hot hall.", "En tekniker mådde dåligt efter att ha arbetat i den varma hallen."])
            ]),
            ir("i7", { chosen: "C" }, ["Using the hours", "Att använda timmarna"], [
              io(["Ready for eight", "Redo till åtta"], ["The team spends the night documenting the licence setup and preparing a signed order. When the desk opens, everything the vendor could ask for is already on the table.", "Teamet ägnar natten åt att dokumentera licensuppsättningen och förbereda en underskriven beställning. När avdelningen öppnar ligger allt leverantören kan tänkas fråga efter redan på bordet."], ["A signed licence order was prepared overnight.", "En underskriven licensbeställning förbereddes under natten."]),
              io(["A customer's morning run fails", "En kunds morgonkörning fallerar"], ["A large customer's early-morning run fails against your systems, and their operations manager calls your CEO directly to ask why nobody warned them.", "En stor kunds körning tidigt på morgonen fallerar mot era system, och deras driftchef ringer er vd direkt och frågar varför ingen varnade dem."], ["A large customer's morning run failed and they called the CEO.", "En stor kunds morgonkörning fallerade och de ringde vd:n."], { meters: { trust: -1 } }),
              io(["A rebuild “just to test”", "En ombyggnad ”bara för att testa”"], ["An engineer admits they have quietly started rebuilding the licence server anyway, “just to see if it works”. Nobody approved it. Stop them, or let them carry on?", "En tekniker erkänner att hen i tysthet ändå har börjat bygga om licensservern, ”bara för att se om det funkar”. Ingen har godkänt det. Stoppar ni hen, eller låter ni hen fortsätta?"], ["An engineer started an unapproved licence server rebuild.", "En tekniker började en ombyggnad av licensservern som inte godkänts."], { reopen: true })
            ]),
            ir("i8", { chosen: "C" }, ["Waiting for the desk", "I väntan på licensavdelningen"], [
              io(["First in the queue", "Först i kön"], ["The vendor's automated system confirms your ticket is first in tomorrow's queue. It is a small thing, but it feels like progress.", "Leverantörens automatiska system bekräftar att ert ärende är först i morgondagens kö. Det är en liten sak, men det känns som ett framsteg."], ["Your ticket was confirmed first in the vendor's morning queue.", "Ert ärende bekräftades först i leverantörens morgonkö."]),
              io(["Planned maintenance", "Planerat underhåll"], ["The vendor's portal shows a notice: planned maintenance on the licensing systems tomorrow morning, “delays may occur”. The morning you waited for may not be there.", "Leverantörens portal visar ett meddelande: planerat underhåll av licenssystemen i morgon förmiddag, ”förseningar kan förekomma”. Morgonen ni väntade på kanske inte finns."], ["The vendor announced maintenance on its licensing systems for the morning.", "Leverantören aviserade underhåll av sina licenssystem under förmiddagen."], { reopen: true }),
              io(["The CEO hears it elsewhere", "Vd:n hör det på annat håll"], ["At breakfast, the CEO learns from a customer how long the outage will last. They ask why the timeline came from outside, not from the team.", "Vid frukosten får vd:n veta av en kund hur länge avbrottet kommer att vara. Vd:n frågar varför tidsplanen kom utifrån och inte från teamet."], ["The CEO first heard the expected outage length from a customer.", "Vd:n hörde först om avbrottets väntade längd från en kund."])
            ])
          ]
        }),
        facilitator: fac(
          ["Three ordinary failures stacked together — the realistic picture of untested DR.", "Tre vardagliga fel staplade på varandra – den realistiska bilden av en otestad reservmiljö."],
          ["Hard escalation to the vendor, workaround for the licence server and honest customer updates.", "Kraftfull eskalering till leverantören, en lösning för licensservern och ärliga uppdateringar till kunderna."],
          [["Ask: which of these would a test have caught?", "Fråga: vilket av de här hade ett test fångat?"]]
        )
      },
      {
        id: "p3",
        mandatory: true,
        clock: 180,
        title: L(["Someone changed the setpoint", "Någon ändrade börvärdet"]),
        twist: L(["The cooling did not fail. Someone changed the setpoints remotely through the building management system.", "Kylningen gick inte sönder. Någon ändrade börvärdena på distans via fastighetssystemet."]),
        twistKind: "cause",
        reconsider: { decision: "d1", pressure: { en: "The cooling did not fail: someone turned it off. Your first move was a response to a fault. Would you make it the same way against an attacker?", sv: "Kylningen gick inte sönder: någon stängde av den. Ert första drag var ett svar på ett fel. Skulle ni göra likadant mot en angripare?" } },
        assumptionChallenged: L(["This is an equipment failure.", "Det här är ett utrustningsfel."]),
        reveals: ["hf-bms"],
        narrative: L([
          "{{time.T+180|clock}}. The facilities technician has finally arrived at the building and opened the building management system's event log.\n\nEveryone assumed a cooling unit had failed, or a sensor had broken. The technician scrolls back through the log, goes quiet, and asks who else has access to the system.",
          "Klockan {{time.T+180|clock}}. Fastighetsteknikern har till slut kommit fram till byggnaden och öppnat fastighetssystemets händelselogg.\n\nAlla antog att ett kylaggregat hade gått sönder, eller att en givare var trasig. Teknikern bläddrar bakåt i loggen, blir tyst och frågar vem mer som har åtkomst till systemet."
        ]),
        injects: [
          inj("i3-1", 180, "logExcerpt", "facilities", "critical", "confirmed", [
            "At {{time.T-45|clock}} the cooling setpoint for hall A was changed from 21 °C to 35 °C and high-temperature alarms were set to “suppressed”. The change was made through the contractor's remote-access account.",
            "Klockan {{time.T-45|clock}} ändrades börvärdet för kylningen i hall A från 21 °C till 35 °C och larmen för hög temperatur sattes till ”undertryckta”. Ändringen gjordes via entreprenörens fjärråtkomstkonto."
          ], { headline: ["Building system event log", "Fastighetssystemets händelselogg"], reveals: ["hf-bms"], tests: ["lo2", "lo4"] }),
          inj("i3-2", 200, "phoneTranscript", "supplier", "medium", "disputed", [
            "The facilities contractor: “None of our technicians were working last night. But I can't rule out that someone checked something from home.”",
            "Fastighetsentreprenören: ”Ingen av våra tekniker arbetade i natt. Men jag kan inte utesluta att någon kollade något hemifrån.”"
          ], { facilitatorNote: ["Disputed: the contractor's staff were not involved, but the contractor cannot prove it. Keep both explanations alive.", "Omstritt: entreprenörens personal var inte inblandad, men entreprenören kan inte bevisa det. Håll båda förklaringarna vid liv."], tests: ["lo4"] })
        ],
        questions: {
          technical: [
            q("How do you secure the building system right now, without losing evidence?", "Hur säkrar ni fastighetssystemet just nu utan att förlora spår?", ["facilities", "ciso"]),
            q("Is the building system connected to your IT network?", "Är fastighetssystemet anslutet till ert IT-nätverk?", ["networkLead", "facilities"]),
            q("Does this change how you continue the recovery?", "Ändrar det här hur ni fortsätter återställningen?", ["itOps"], "d2")
          ],
          executive: [
            q("Is this now a security incident, and who leads it?", "Är det här nu en säkerhetsincident, och vem leder den?", ["ceo", "ciso"]),
            q("Do you report to the police tonight?", "Polisanmäler ni i natt?", ["ciso", "ceo"]),
            q("Would you have pushed for failover so hard if you had known it was deliberate?", "Hade ni drivit på övergången lika hårt om ni vetat att det var avsiktligt?", ["cio"], "d1")
          ]
        },
        challenges: [ch("The building system is managed by facilities and a contractor, not IT.", "Fastighetssystemet förvaltas av fastighetsavdelningen och en entreprenör, inte av IT.")],
        decision: dec("d3", "ciso", ["How do you treat the building system?", "Hur hanterar ni fastighetssystemet?"], [
          ["Disable all remote access to it, preserve its logs and treat it as a security incident.", "Stäng all fjärråtkomst till det, säkra loggarna och behandla det som en säkerhetsincident."],
          ["Change the contractor's password and continue the recovery.", "Byt entreprenörens lösenord och fortsätt återställningen."],
          ["Leave it to facilities and the contractor.", "Överlåt det till fastighetsavdelningen och entreprenören."]
        ], {
          knowns: [["Setpoints and alarms were changed remotely.", "Börvärden och larm ändrades på distans."]],
          uncertainties: [["Who made the change.", "Vem som gjorde ändringen."]],
          tradeoffs: {
            operational: ["Without remote access, facilities must be on site.", "Utan fjärråtkomst måste fastighetspersonalen vara på plats."],
            security: ["A password change may not remove other access.", "Ett lösenordsbyte tar kanske inte bort annan åtkomst."],
            legal: ["Evidence for a possible crime must be preserved.", "Spår av ett möjligt brott måste bevaras."],
            reputational: ["“Hackers turned off the cooling” is a big headline.", "”Hackare stängde av kylningen” är en stor rubrik."]
          },
          evaluation: [["Brings building systems inside security incident handling", "Tar in fastighetssystemen i hanteringen av säkerhetsincidenter"]],
          pushback: {
            A: [
              pb(["Cooling needs remote hands", "Kylningen kräver fjärrhjälp"], ["The technician explains that the cooling units are tuned remotely by the contractor's specialist. With remote access cut, every adjustment needs someone on site, and the specialist is hours away. Hall A is still too warm. Do you keep the access closed while the hall recovers?", "Teknikern förklarar att kylaggregaten finjusteras på distans av entreprenörens specialist. Med fjärråtkomsten stängd kräver varje justering någon på plats, och specialisten är flera timmar bort. Hall A är fortfarande för varm. Håller ni åtkomsten stängd medan hallen återhämtar sig?"]),
              pb(["The contractor feels accused", "Entreprenören känner sig anklagad"], ["The contractor's manager is offended: calling it a security incident implies their staff did it. They threaten to pull the technician off site until that is cleared up. Do you keep the framing and lose the only hands in the building, or soften it?", "Entreprenörens chef är kränkt: att kalla det en säkerhetsincident antyder att deras personal gjorde det. Hen hotar att kalla tillbaka teknikern tills det är utrett. Håller ni fast vid ramen och förlorar de enda händerna i byggnaden, eller tonar ni ned den?"]),
              pb(["Evidence or cooling?", "Spår eller kylning?"], ["To fix the cooling, the technician must change the very settings you just declared evidence. Copying the logs properly first takes time and someone who knows the system, and nobody in IT does. Do you let the technician touch it now, and who decides what is saved first?", "För att laga kylningen måste teknikern ändra just de inställningar ni nyss förklarade som spår. Att först kopiera loggarna ordentligt tar tid och kräver någon som kan systemet, och det kan ingen på IT. Låter ni teknikern röra det nu, och vem avgör vad som säkras först?"])
            ],
            B: [
              pb(["One password among many", "Ett lösenord bland många"], ["The technician scrolls the user list: several other accounts, some shared by the contractor's whole team. You changed one password. Are you sure that was the only way in, and that whoever used it cannot simply use another?", "Teknikern bläddrar i användarlistan: flera andra konton, en del delade av hela entreprenörens team. Ni bytte ett lösenord. Är ni säkra på att det var den enda vägen in, och att den som använde den inte bara kan ta en annan?"]),
              pb(["Where the new password goes", "Vart det nya lösenordet tar vägen"], ["The contractor asks for the new password by email so their staff can keep working. If the change came from inside the contractor, or from someone reading their mail, you have just handed it over again. Who gets the new password, and how?", "Entreprenören ber att få det nya lösenordet per e-post så att personalen kan fortsätta arbeta. Om ändringen kom inifrån entreprenören, eller från någon som läser deras e-post, har ni just lämnat över det igen. Vem får det nya lösenordet, och hur?"]),
              pb(["The log is being tidied", "Loggen städas bort"], ["To get the hall back to normal, the technician is resetting setpoints and clearing the alarm history. Whoever investigates later will ask what the system looked like tonight. Is anyone saving that before it is gone, or is the recovery more important?", "För att få hallen tillbaka till normalläge återställer teknikern börvärdena och rensar larmhistoriken. Den som utreder senare kommer att fråga hur systemet såg ut i natt. Säkrar någon det innan det försvinner, eller är återställningen viktigare?"])
            ],
            C: [
              pb(["Marking their own homework", "De rättar sitt eget prov"], ["The change was made through the contractor's account, and the contractor will now investigate it. Their first answer was that none of their staff were working. Are you comfortable letting them judge their own access?", "Ändringen gjordes via entreprenörens konto, och entreprenören ska nu utreda den. Deras första svar var att ingen av deras anställda arbetade. Är ni bekväma med att låta dem bedöma sin egen åtkomst?"]),
              pb(["Who answers tomorrow?", "Vem svarar i morgon?"], ["The CEO asks who is leading the investigation into the overheating. The honest answer is a contractor you do not manage, reporting to facilities, who report to nobody in this room. If customers ask tomorrow, who speaks for it?", "Vd:n frågar vem som leder utredningen av överhettningen. Det ärliga svaret är en entreprenör ni inte styr, som rapporterar till fastighetsavdelningen, som inte rapporterar till någon i det här rummet. Om kunderna frågar i morgon, vem står för det?"]),
              pb(["It also runs the doors", "Det styr även dörrarna"], ["The technician mentions that the same building system controls the data centre's door locks and fire dampers. If someone could change the cooling, they may be able to change those too. Is this still a facilities matter?", "Teknikern nämner att samma fastighetssystem styr datahallens dörrlås och brandspjäll. Om någon kunde ändra kylningen kan de kanske ändra det också. Är det här fortfarande en fråga för fastighetsavdelningen?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["Remote access cut", "Fjärråtkomsten stängd"], [
              io(["A login bounces", "En inloggning studsar"], ["Minutes after remote access is closed, the building system logs a failed remote login on the contractor's account. Whoever it was, they did not get in.", "Några minuter efter att fjärråtkomsten stängts loggar fastighetssystemet ett misslyckat fjärrinloggningsförsök på entreprenörens konto. Vem det än var kom de inte in."], ["A remote login attempt failed minutes after access was cut.", "Ett fjärrinloggningsförsök misslyckades några minuter efter att åtkomsten stängts."]),
              io(["The cooling stays stuck", "Kylningen sitter fast"], ["The contractor's cooling specialist can only adjust the units remotely, and that door is now closed. Hall A stays too warm, and facilities asks you to reopen access for one hour.", "Entreprenörens kylspecialist kan bara justera aggregaten på distans, och den dörren är nu stängd. Hall A förblir för varm, och fastighetsavdelningen ber er öppna åtkomsten i en timme."], ["The cooling specialist could not adjust hall A remotely tonight.", "Kylspecialisten kunde inte justera hall A på distans i natt."], { reopen: true }),
              io(["The contractor goes quiet", "Entreprenören tystnar"], ["Once told it is a security incident, the contractor's manager stops answering calls. Their technician stays on site but says nothing more than needed. Offended, or careful?", "När entreprenörens chef får höra att det är en säkerhetsincident slutar hen svara i telefon. Teknikern stannar på plats men säger inte mer än nödvändigt. Kränkt, eller försiktig?"], ["The contractor's manager stopped answering calls overnight.", "Entreprenörens chef slutade svara i telefon under natten."])
            ]),
            ir("i2", { notChosen: "A" }, ["The system stays reachable", "Systemet går fortfarande att nå"], [
              io(["Alarms still suppressed", "Larmen fortfarande undertryckta"], ["Hours later, the technician notices that the high-temperature alarms are still set to “suppressed”. Nobody had checked what else the change touched.", "Flera timmar senare märker teknikern att larmen för hög temperatur fortfarande står på ”undertryckta”. Ingen hade kontrollerat vad mer ändringen påverkade."], ["High-temperature alarms were still suppressed hours after the change.", "Larmen för hög temperatur var fortfarande undertryckta flera timmar efter ändringen."], { reopen: true }),
              io(["Cooling comes back", "Kylningen kommer tillbaka"], ["With remote access still open, the contractor's specialist retunes the cooling from home. Within the hour hall A is cooling down, and the recovery can move faster.", "Med fjärråtkomsten fortfarande öppen justerar entreprenörens specialist kylningen hemifrån. Inom en timme börjar hall A svalna, och återställningen kan gå snabbare."], ["The contractor's specialist began retuning hall A's cooling remotely.", "Entreprenörens specialist började justera kylningen i hall A på distans."]),
              io(["The police ask about logs", "Polisen frågar om loggar"], ["The police officer on duty asks whether the building system's logs have been preserved. Nobody in the room can say who was supposed to do that.", "Polisen i tjänst frågar om fastighetssystemets loggar har säkrats. Ingen i rummet kan säga vem som skulle göra det."], ["The police were told nobody had yet preserved the building system's logs.", "Polisen fick veta att ingen ännu hade säkrat fastighetssystemets loggar."])
            ]),
            ir("i3", { chosen: "A" }, ["Securing the logs", "Att säkra loggarna"], [
              io(["Copied and sealed", "Kopierat och förseglat"], ["The technician exports the event log, the CISO's team takes a checksum and locks the copy away. Whatever happens next, tonight's record exists.", "Teknikern exporterar händelseloggen, CISO:ns team tar en kontrollsumma och låser in kopian. Vad som än händer sedan finns nattens underlag kvar."], ["A sealed copy of the building system's event log exists.", "En förseglad kopia av fastighetssystemets händelselogg finns."]),
              io(["Photographs only", "Bara fotografier"], ["A proper export needs the building system vendor's service tool, which nobody on site has. For now the logs are photographed screen by screen with a phone.", "En riktig export kräver fastighetssystemleverantörens serviceverktyg, som ingen på plats har. Tills vidare fotograferas loggarna skärm för skärm med en mobil."], ["Tonight the building logs were captured only as phone photographs.", "I natt säkrades fastighetsloggarna bara som mobilfotografier."], { reopen: true }),
              io(["Who holds the copy?", "Vem har kopian?"], ["Facilities wants to keep the log copy, since it is their system; the CISO wants it in the security team's custody. Each thinks the other is being difficult.", "Fastighetsavdelningen vill behålla loggkopian eftersom det är deras system; CISO:n vill ha den i säkerhetsteamets förvar. Var och en tycker att den andra krånglar."], ["Facilities and security disagree over who keeps the log copy.", "Fastighet och säkerhet är oeniga om vem som ska förvara loggkopian."])
            ]),
            ir("i4", { chosen: "A" }, ["Now it is a security incident", "Nu är det en säkerhetsincident"], [
              io(["The process kicks in", "Processen sätter i gång"], ["The incident process starts smoothly: a security lead is named, the security on-call joins, and roles are clear within minutes. For the first time tonight, it feels organised.", "Incidentprocessen startar smidigt: en säkerhetsansvarig utses, säkerhetsjouren ansluter och rollerna är tydliga inom några minuter. För första gången i natt känns det ordnat."], ["A named security lead now runs the incident.", "En utsedd säkerhetsansvarig leder nu incidenten."]),
              io(["A reporting clock", "En rapporteringsklocka"], ["Legal points out that calling it a security incident means assessing whether you must notify a regulator, and a deadline may already be running. Nobody has the template to hand.", "Juristerna påpekar att det, när det kallas säkerhetsincident, måste bedömas om ni är skyldiga att anmäla till en tillsynsmyndighet, och en tidsfrist kan redan löpa. Ingen har mallen till hands."], ["Legal says a regulatory notification deadline may be running.", "Juristerna säger att en tidsfrist för anmälan till tillsynen kan löpa."], { meters: { regulator: 1 } }),
              io(["“Touch nothing”", "”Rör ingenting”"], ["Your cyber insurer's hotline wants its own response firm to lead, and asks you to touch nothing more in the building system until they arrive in the morning. Facilities says the cooling cannot wait that long.", "Ert cyberförsäkringsbolags jourlinje vill att dess egen incidentfirma leder arbetet och ber er att inte röra något mer i fastighetssystemet tills de är på plats i morgon bitti. Fastighetsavdelningen säger att kylningen inte kan vänta så länge."], ["The insurer asked that the building system be left untouched until morning.", "Försäkringsbolaget bad att fastighetssystemet lämnas orört till morgonen."], { reopen: true })
            ]),
            ir("i5", { chosen: "B" }, ["The new password", "Det nya lösenordet"], [
              io(["No more logins", "Inga fler inloggningar"], ["Over the next hours, the contractor's account shows no further logins. It looks as if the door is shut.", "Under de följande timmarna visar entreprenörens konto inga fler inloggningar. Det ser ut som att dörren är stängd."], ["The contractor's account showed no logins in the hours after the change.", "Entreprenörens konto visade inga inloggningar timmarna efter bytet."]),
              io(["The alarms stop arriving", "Larmen slutar komma"], ["The building system forwarded its alarms to IT using the same account. Since the change, no alarms reach IT at all, and nobody can tell whether hall A is calm or simply silent.", "Fastighetssystemet skickade vidare sina larm till IT med samma konto. Sedan bytet når inga larm alls IT, och ingen kan säga om hall A är lugn eller bara tyst."], ["Alarm forwarding to IT stopped after the password change.", "Vidarebefordringen av larm till IT upphörde efter lösenordsbytet."], { reopen: true }),
              io(["The old one lingers", "Det gamla lever kvar"], ["The technician notices that a second controller only picked up the new password an hour later. For that hour, the old one still worked there. Did anyone use it?", "Teknikern märker att en andra styrenhet tog emot det nya lösenordet först en timme senare. Under den timmen fungerade det gamla fortfarande där. Använde någon det?"], ["The old password still worked on one controller for an hour.", "Det gamla lösenordet fungerade fortfarande på en styrenhet i en timme."])
            ]),
            ir("i6", { chosen: "B" }, ["Back to the recovery", "Tillbaka till återställningen"], [
              io(["Momentum returns", "Farten kommer tillbaka"], ["With the building system set aside, every engineer is back on the recovery, and the standby work picks up speed. The room feels it made the practical choice.", "Med fastighetssystemet åt sidan är alla tekniker tillbaka på återställningen, och arbetet med reservplatsen tar fart. Rummet känner att det gjorde det praktiska valet."], ["All engineers returned to the recovery work.", "Alla tekniker återgick till återställningsarbetet."]),
              io(["The CISO dissents", "CISO:n reserverar sig"], ["The CISO writes to the CEO: a deliberate change through an outside account is a security incident, and handling it as a password problem is a decision they will not share.", "CISO:n skriver till vd:n: en avsiktlig ändring via ett externt konto är en säkerhetsincident, och att hantera det som ett lösenordsproblem är ett beslut hen inte tänker stå bakom."], ["The CISO formally dissented from handling it as a password issue.", "CISO:n reserverade sig formellt mot att hantera det som en lösenordsfråga."], { reopen: true }),
              io(["“Someone hacked the cooling”", "”Någon hackade kylningen”"], ["An engineer's message in a staff chat, “someone hacked the cooling”, has spread through the night shift. Nobody has told staff anything official.", "En teknikers meddelande i en personalchatt, ”någon hackade kylningen”, har spridits genom nattskiftet. Ingen har sagt något officiellt till personalen."], ["Staff were already talking about a hack in internal chat.", "Personalen pratade redan om ett hack i den interna chatten."])
            ]),
            ir("i7", { chosen: "C" }, ["The contractor investigates", "Entreprenören utreder"], [
              io(["“No fault on our side”", "”Inget fel hos oss”"], ["Within the hour, the contractor sends a short written summary: no fault found on their side, and the system is “back to normal”. Facilities is relieved.", "Inom en timme skickar entreprenören en kort skriftlig sammanfattning: inget fel hos dem, och systemet är ”tillbaka i normalläge”. Fastighetsavdelningen är lättad."], ["The contractor reported no fault on its side.", "Entreprenören rapporterade inget fel på sin sida."]),
              io(["Two weeks, billed extra", "Två veckor, extra kostnad"], ["The contractor says a proper investigation will take two weeks and will be billed as extra work. Until then, they have nothing more to say.", "Entreprenören säger att en ordentlig utredning tar två veckor och faktureras som extraarbete. Tills dess har de inget mer att säga."], ["The contractor's investigation will take two weeks and be billed extra.", "Entreprenörens utredning tar två veckor och faktureras extra."], { reopen: true }),
              io(["“A software glitch”", "”Ett mjukvarufel”"], ["The contractor's first explanation is a possible software glitch that changed the values on its own. It is plausible enough that some in the room want to believe it.", "Entreprenörens första förklaring är ett möjligt mjukvarufel som ändrade värdena av sig självt. Det är tillräckligt trovärdigt för att några i rummet vill tro på det."], ["The contractor's first explanation was a possible software glitch.", "Entreprenörens första förklaring var ett möjligt mjukvarufel."])
            ]),
            ir("i8", { chosen: "C" }, ["Facilities in charge", "Fastighet har ansvaret"], [
              io(["Hourly updates", "Uppdateringar varje timme"], ["The facilities manager takes charge confidently and sends IT a short update every hour. It is the calmest the night has been.", "Fastighetschefen tar befälet med säkerhet och skickar IT en kort uppdatering varje timme. Det är det lugnaste natten har varit."], ["Facilities is sending IT hourly updates.", "Fastighetsavdelningen skickar uppdateringar till IT varje timme."]),
              io(["Whose budget?", "Vems budget?"], ["The facilities manager says there is no budget for a security investigation and asks which IT cost centre will pay. Until that is settled, nothing more happens.", "Fastighetschefen säger att det inte finns någon budget för en säkerhetsutredning och frågar vilket kostnadsställe inom IT som ska betala. Tills det är löst händer inget mer."], ["Facilities paused further work until someone agrees to pay.", "Fastighetsavdelningen pausade fortsatt arbete tills någon går med på att betala."], { reopen: true }),
              io(["Property damage, not cyber", "Egendomsskada, inte cyber"], ["Told it is a facilities matter, your insurer provisionally logs the event as property damage. Nobody is sure whether that helps or hurts later.", "När försäkringsbolaget får höra att det är en fastighetsfråga registrerar det händelsen preliminärt som egendomsskada. Ingen vet säkert om det hjälper eller stjälper senare."], ["The insurer provisionally logged the event as property damage.", "Försäkringsbolaget registrerade preliminärt händelsen som egendomsskada."])
            ])
          ]
        }),
        facilitator: fac(
          ["The frame flips. Avoid letting the room jump to “definitely sabotage” — the contractor's role is unclear.", "Ramen vänds. Låt inte gruppen hoppa direkt till ”definitivt sabotage” – entreprenörens roll är oklar."],
          ["Remote access cut, logs preserved and the incident handled as security.", "Fjärråtkomst stängd, loggar säkrade och incidenten hanterad som en säkerhetsfråga."],
          [["Ask: what else does that building system control?", "Fråga: vad mer styr det där fastighetssystemet?"]]
        )
      },
      {
        id: "p4",
        priority: 1,
        clock: 300,
        title: L(["The lost minutes", "De förlorade minuterna"]),
        twist: L(["{{num.lagMinutes}} minutes of transactions exist only in the overheated hall.", "{{num.lagMinutes}} minuters transaktioner finns bara i den överhettade hallen."]),
        twistKind: "impact",
        branches: [
          { when: { decision: "d2", option: "A" }, narrativeAppend: { en: "Because the vendor was escalated in the middle of the night, they granted the emergency licence and sent an invoice at three times the normal rate.", sv: "Eftersom leverantören eskalerades mitt i natten beviljade de nödlicensen och skickade en faktura till tre gånger normalpriset." } }
        ],
        assumptionChallenged: L(["We lose no data on failover.", "Vi förlorar inga data vid en övergång."]),
        reveals: ["hf-loss"],
        narrative: L([
          "{{time.T+300|clock}}. After hours of work, services are partly back at the standby site, and the first customers can log in again.\n\nBut the reconciliation team reports gaps. Some of the very last activity before the outage is missing at the standby site, and the place where it may still exist is a hall nobody can safely enter yet.",
          "Klockan {{time.T+300|clock}}. Efter timmar av arbete är tjänsterna delvis tillbaka på reservplatsen, och de första kunderna kan logga in igen.\n\nMen avstämningsteamet rapporterar luckor. En del av den allra sista aktiviteten före avbrottet saknas på reservplatsen, och det ställe där den kanske fortfarande finns är en hall som ingen ännu kan gå in i på ett säkert sätt."
        ]),
        injects: [
          inj("i4-1", 300, "impactReport", "person.serviceOwner", "high", "confirmed", [
            "About {{num.transactions}} transactions from the last {{num.lagMinutes}} minutes before the outage are missing at the standby site. They may still be on the disks in hall A — if those disks survived the heat.",
            "Ungefär {{num.transactions}} transaktioner från de sista {{num.lagMinutes}} minuterna före avbrottet saknas på reservplatsen. De kan fortfarande finnas på diskarna i hall A – om diskarna klarade värmen."
          ], { fallbackRole: "itOps", reveals: ["hf-loss"], tests: ["lo3"] })
        ],
        charts: [{
          id: "c4-kpi", type: "kpi",
          title: L(["Data loss", "Dataförlust"]),
          data: kpi([
            { id: "lag", label: ["Minutes not replicated", "Minuter som inte replikerats"], value: (v) => v.lagMinutes, tone: "danger" },
            { id: "tx", label: ["Transactions missing", "Saknade transaktioner"], value: (v) => v.transactions, tone: "danger" },
            { id: "rpo", label: ["Recovery point objective (minutes)", "Mål för återställningspunkt (minuter)"], value: (v, ctx) => Math.round(ctx.org.services.primary.rpo * 60), tone: "info" }
          ])
        }],
        questions: {
          technical: [
            q("Can the missing data be recovered from hall A safely?", "Kan de saknade data återvinnas från hall A på ett säkert sätt?", ["itOps"]),
            q("How do you reconcile what customers did with what you now hold?", "Hur stämmer ni av det kunderna gjorde med det ni nu har?", ["serviceOwner", "itOps"]),
            q("Did the recovery path you chose make data loss worse?", "Gjorde den väg för återställningen ni valde dataförlusten värre?", ["itOps"], "d2")
          ],
          executive: [
            q("Who tells affected customers their transactions may be lost?", "Vem talar om för berörda kunder att deras transaktioner kan ha gått förlorade?", ["comms", "serviceOwner"]),
            q("What is your legal and contractual exposure?", "Vilken rättslig och avtalsmässig exponering har ni?", ["ceo", "supplierManager"]),
            q("Does the deliberate cause change who carries the cost?", "Ändrar den avsiktliga orsaken vem som bär kostnaden?", ["ceo"], "d3")
          ]
        },
        challenges: [ch("Your recovery point objective promised less than five minutes of loss.", "Ert mål för återställningspunkt utlovade mindre än fem minuters förlust.")],
        decision: dec("d4", "ceo", ["How do you handle the lost transactions?", "Hur hanterar ni de förlorade transaktionerna?"], [
          ["Inform affected customers proactively and recover what you can from hall A.", "Informera berörda kunder proaktivt och återvinn det ni kan från hall A."],
          ["Recover from hall A first, then decide what to say.", "Återvinn från hall A först och bestäm sedan vad ni ska säga."],
          ["Ask customers to resubmit anything missing.", "Be kunderna skicka in det som saknas på nytt."]
        ], {
          knowns: [["Data beyond the recovery point is missing.", "Data bortom återställningspunkten saknas."]],
          uncertainties: [["Whether hall A's disks are intact.", "Om diskarna i hall A är intakta."]],
          tradeoffs: {
            operational: ["Reconciliation is manual and slow.", "Avstämningen är manuell och långsam."],
            security: ["Recovering from hall A must not destroy evidence.", "Återvinningen från hall A får inte förstöra spår."],
            legal: ["Customers may have claims.", "Kunder kan ha krav."],
            reputational: ["Proactive honesty limits damage.", "Proaktiv ärlighet begränsar skadan."]
          },
          evaluation: [["Tells customers before they discover it", "Berättar för kunderna innan de upptäcker det själva"]],
          pushback: {
            A: [
              pb(["You cannot name them yet", "Ni kan inte peka ut dem än"], ["Reconciliation cannot yet say which customers lost what. A proactive message must go to everyone active in that window, many of whom lost nothing, and support will be flooded. Do you send a broad warning now, or wait until you can reach the right people?", "Avstämningen kan ännu inte säga vilka kunder som förlorade vad. Ett proaktivt meddelande måste gå till alla som var aktiva under perioden, varav många inte förlorade något, och kundtjänst kommer att översvämmas. Skickar ni en bred varning nu, eller väntar ni tills ni når rätt personer?"]),
              pb(["Legal wants every word", "Juristerna vill läsa varje ord"], ["Legal objects: writing that transactions “may be lost” admits you missed what you promised. They want to review every sentence first, which will take until tomorrow. Do you wait for legal, or send without them?", "Juristerna invänder: att skriva att transaktioner ”kan ha gått förlorade” är att erkänna att ni inte höll det ni lovat. De vill granska varje mening först, vilket tar till i morgon. Väntar ni på juristerna, eller skickar ni utan dem?"]),
              pb(["Customers act on the warning", "Kunderna agerar på varningen"], ["After your message, some customers redo their transactions straight away. If hall A's disks turn out to be readable, you will hold both the original and the repeat. How will you tell them apart, and who pays for the doubles?", "Efter ert meddelande gör en del kunder om sina transaktioner direkt. Om diskarna i hall A visar sig gå att läsa har ni både originalet och kopian. Hur skiljer ni dem åt, och vem betalar för dubbletterna?"])
            ],
            B: [
              pb(["A screenshot goes public", "En skärmbild blir offentlig"], ["A customer posts a screenshot of a missing transaction and asks whether anyone else has the same problem. Dozens reply. Your silence while you recover now looks like hiding it. Do you still wait for hall A before you say anything?", "En kund lägger ut en skärmbild av en saknad transaktion och frågar om fler har samma problem. Dussintals svarar. Er tystnad medan ni återvinner ser nu ut som att ni döljer det. Väntar ni fortfarande på hall A innan ni säger något?"]),
              pb(["Recovery takes days", "Återvinningen tar dagar"], ["Getting into hall A safely, copying the disks without destroying evidence and checking what is readable will take days, not hours. “Recover first” means saying nothing for days. Is this still a plan, or a delay?", "Att säkert ta sig in i hall A, kopiera diskarna utan att förstöra spår och kontrollera vad som går att läsa tar dagar, inte timmar. ”Återvinn först” betyder att inte säga något på flera dagar. Är det fortfarande en plan, eller en fördröjning?"]),
              pb(["Support is improvising", "Kundtjänst improviserar"], ["Your support staff have no script. Some are telling callers that “everything is fine now”. When you later tell customers their data may be lost, those calls will be remembered. Who decides what support says today?", "Er kundtjänst har inget manus. En del säger till dem som ringer att ”allt fungerar nu”. När ni senare berättar att data kan ha gått förlorade kommer de samtalen att minnas. Vem bestämmer vad kundtjänst säger i dag?"])
            ],
            C: [
              pb(["Customers cannot tell", "Kunderna kan inte avgöra"], ["Most customers cannot tell which of their actions in those minutes went through. Some resubmit things that were processed, others assume theirs were. Who carries the cost of a double payment or a lost order?", "De flesta kunder kan inte avgöra vilka av deras åtgärder under de minuterna som gick igenom. En del skickar in sådant som redan behandlats, andra tror att deras gick igenom. Vem bär kostnaden för en dubbel betalning eller en förlorad order?"]),
              pb(["“So we do the work?”", "”Ska vi göra jobbet?”"], ["A large customer calls: “You lost our data and now you want us to redo it?” They are asking their lawyers what your contract says about lost transactions. Do you stand by asking customers to fix it themselves?", "En stor kund ringer: ”Ni tappade våra data och nu ska vi göra om det?” De frågar sina jurister vad avtalet säger om förlorade transaktioner. Står ni fast vid att be kunderna lösa det själva?"]),
              pb(["The insurer asks about hall A", "Försäkringsbolaget frågar om hall A"], ["The insurer asks what you did to recover the data before asking customers to redo it. Losses you did not try to recover may not be covered. Do you still skip hall A?", "Försäkringsbolaget frågar vad ni gjorde för att återvinna data innan ni bad kunderna göra om. Förluster ni inte försökte återvinna kanske inte ersätts. Hoppar ni fortfarande över hall A?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["After the customer notice", "Efter kundbeskedet"], [
              io(["Customers say thank you", "Kunderna tackar"], ["Most replies to the notice are calm, and several thank you for being open. Support reports fewer angry calls than feared.", "De flesta svaren på beskedet är lugna, och flera tackar för öppenheten. Kundtjänst rapporterar färre arga samtal än befarat."], ["Early customer replies to the notice were largely positive.", "De första kundsvaren på beskedet var till största delen positiva."], { meters: { trust: 1 } }),
              io(["The wrong customers warned", "Fel kunder varnade"], ["Reconciliation finds the notice went to many customers outside the affected window. Support is flooded by people who lost nothing and now fear they did.", "Avstämningen visar att beskedet gick till många kunder utanför den berörda perioden. Kundtjänst översvämmas av personer som inte förlorade något men nu tror att de gjort det."], ["The first notice reached many customers who lost nothing.", "Det första beskedet nådde många kunder som inte förlorat något."], { reopen: true }),
              io(["A reporter has the notice", "En reporter har beskedet"], ["A reporter has a copy of the notice and asks a single question: was the outage a cyberattack? Nobody has agreed what to say about that yet.", "En reporter har en kopia av beskedet och ställer en enda fråga: var avbrottet en it-attack? Ingen har ännu bestämt vad ni ska säga om det."], ["A reporter holds the customer notice and asks about an attack.", "En reporter har kundbeskedet och frågar om ett angrepp."], { meters: { media: 1 } })
            ]),
            ir("i2", { notChosen: "A" }, ["Customers not yet told", "Kunderna vet inget än"], [
              io(["A customer posts first", "En kund går ut först"], ["A customer posts a screenshot of a missing transaction and asks if others are affected. Replies pour in, and your silence becomes part of the story.", "En kund lägger ut en skärmbild av en saknad transaktion och frågar om fler är drabbade. Svaren strömmar in, och er tystnad blir en del av historien."], ["A customer publicly reported a missing transaction before you said anything.", "En kund rapporterade offentligt en saknad transaktion innan ni sa något."], { reopen: true, meters: { trust: -1, media: 1 } }),
              io(["The disks may be readable", "Diskarna kanske går att läsa"], ["A first careful check of hall A's storage suggests some disks may still be readable. If so, much of the gap could be closed before anyone needs to be told.", "En första försiktig kontroll av lagringen i hall A tyder på att en del diskar kanske fortfarande går att läsa. I så fall kan mycket av luckan täppas till innan någon behöver få veta."], ["A first check suggested some hall A disks may be readable.", "En första kontroll tydde på att en del diskar i hall A kanske går att läsa."]),
              io(["The supervisor asks", "Tillsynen frågar"], ["Your supervisory authority calls about the outage and asks one thing first: have affected customers been informed?", "Er tillsynsmyndighet ringer om avbrottet och frågar först en sak: har berörda kunder informerats?"], ["The supervisor has asked whether affected customers were informed.", "Tillsynsmyndigheten har frågat om berörda kunder informerats."], { meters: { regulator: 1 } })
            ]),
            ir("i3", { chosen: "A" }, ["Writing the notice", "Att skriva beskedet"], [
              io(["Approved in an hour", "Godkänt på en timme"], ["Comms drafts a plain-language notice that the service owner and legal both approve within the hour. It is short, clear and nobody wants to change a word.", "Kommunikation skriver ett lättbegripligt besked som både tjänsteägaren och juristerna godkänner inom en timme. Det är kort, tydligt och ingen vill ändra ett ord."], ["The customer notice was approved within the hour.", "Kundbeskedet godkändes inom en timme."]),
              io(["The contact list is in hall A", "Kontaktlistan finns i hall A"], ["The system holding customer contact details runs only in hall A. The notice can go on the website, but not to the people who need it.", "Systemet med kundernas kontaktuppgifter körs bara i hall A. Beskedet kan läggas ut på webbplatsen, men inte skickas till dem som behöver det."], ["Customer contact details were not reachable outside hall A.", "Kundernas kontaktuppgifter gick inte att nå utanför hall A."], { reopen: true }),
              io(["A promise is demanded", "Ett löfte krävs"], ["A consumer group sees the notice and publicly asks you to promise compensation to everyone affected. The notice says nothing about it.", "En konsumentorganisation ser beskedet och kräver offentligt att ni lovar ersättning till alla drabbade. Beskedet säger ingenting om det."], ["A consumer group publicly asked for a compensation promise.", "En konsumentorganisation begärde offentligt ett löfte om ersättning."], { meters: { media: 1 } })
            ]),
            ir("i4", { chosen: "A" }, ["Into hall A", "In i hall A"], [
              io(["The first shelf copies", "Den första hyllan kopieras"], ["The first disk shelf in hall A copies cleanly, and some missing transactions are found on it. The gap starts to shrink.", "Den första diskhyllan i hall A kopieras utan fel, och en del saknade transaktioner hittas där. Luckan börjar krympa."], ["Some missing transactions were recovered from the first disk shelf.", "En del saknade transaktioner återvanns från den första diskhyllan."]),
              io(["Image first, read later", "Avbild först, läsning sedan"], ["The security team insists every disk is imaged before anyone reads it, to preserve evidence. That adds a day before customers can be told what was recovered.", "Säkerhetsteamet kräver att varje disk avbildas innan någon läser den, för att bevara spår. Det lägger till ett dygn innan kunderna kan få veta vad som återvanns."], ["Every hall A disk must be imaged before it is read.", "Varje disk i hall A måste avbildas innan den läses."], { reopen: true }),
              io(["Not safe to enter yet", "Inte säkert att gå in än"], ["The safety representative will not let anyone into hall A until the air and the power have been checked. Two hours, they say, maybe more.", "Skyddsombudet släpper inte in någon i hall A förrän luften och elen har kontrollerats. Två timmar, säger hen, kanske mer."], ["Entry to hall A was held back for safety checks.", "Tillträdet till hall A hölls tillbaka för säkerhetskontroller."])
            ]),
            ir("i5", { chosen: "B" }, ["The quiet first day", "Den tysta första dagen"], [
              io(["Few complaints", "Få klagomål"], ["The first day passes with only a handful of questions. Most customers have not noticed anything yet, and the decision to wait looks sensible.", "Den första dagen går med bara en handfull frågor. De flesta kunder har inte märkt något än, och beslutet att vänta ser klokt ut."], ["The first day brought only a handful of customer questions.", "Den första dagen kom bara en handfull frågor från kunder."]),
              io(["A question in writing", "En skriftlig fråga"], ["A business customer's auditor finds a gap in their own records and asks you in writing whether data was lost. A formal question needs a true answer, now.", "En företagskunds revisor hittar en lucka i deras egna register och frågar er skriftligt om data har gått förlorade. En formell fråga kräver ett sant svar, nu."], ["A customer's auditor asked in writing whether data was lost.", "En kunds revisor frågade skriftligt om data gått förlorade."], { reopen: true }),
              io(["“Are we keeping it quiet?”", "”Håller vi tyst om det?”"], ["An employee asks on the intranet whether the company is keeping the data loss quiet. The post gets a lot of likes and no answer.", "En anställd frågar på intranätet om företaget håller tyst om dataförlusten. Inlägget får många gillanden och inget svar."], ["Staff asked openly on the intranet about the data loss.", "Personalen frågade öppet på intranätet om dataförlusten."])
            ]),
            ir("i6", { chosen: "B" }, ["Recovering first", "Återvinna först"], [
              io(["Copies by evening", "Kopior till kvällen"], ["By evening, the recovery team has copies of the first disks from hall A, and early checks look readable. The plan seems to hold.", "Till kvällen har återvinningsteamet kopior av de första diskarna från hall A, och de första kontrollerna ser läsbara ut. Planen verkar hålla."], ["The first hall A disks were copied by evening.", "De första diskarna från hall A var kopierade till kvällen."]),
              io(["A specialist's quote", "En specialists offert"], ["The data-recovery specialist quotes a high price and two weeks for the damaged disks. “Recover first” now means saying nothing for a fortnight.", "Specialisten på dataåtervinning lämnar en hög offert och två veckor för de skadade diskarna. ”Återvinn först” betyder nu att inte säga något på två veckor."], ["Recovering the damaged disks was quoted at two weeks.", "Återvinningen av de skadade diskarna offererades till två veckor."], { reopen: true }),
              io(["An old format", "Ett gammalt format"], ["Some recovered records come out in an old format that only a retired tool can read. They may be complete, or they may not; nobody can tell yet.", "En del återvunna poster kommer ut i ett gammalt format som bara ett verktyg som inte längre används kan läsa. De kan vara kompletta, eller inte; ingen kan säga det än."], ["Some recovered records are in a format nobody can yet read.", "En del återvunna poster har ett format som ingen ännu kan läsa."])
            ]),
            ir("i7", { chosen: "C" }, ["Customers resubmit", "Kunderna skickar in på nytt"], [
              io(["Quietly done", "I tysthet klart"], ["Most resubmissions arrive within a day without fuss. On the dashboard, the gap looks almost closed.", "De flesta nya inskick kommer in inom ett dygn utan bråk. På panelen ser luckan nästan stängd ut."], ["Most resubmissions arrived within a day.", "De flesta nya inskick kom in inom ett dygn."]),
              io(["A wave of resubmissions", "En våg av nya inskick"], ["Resubmissions arrive all at once and the standby site, still only partly running, slows down for everyone. Customers who lost nothing now wait too.", "De nya inskicken kommer på en gång och reservplatsen, som fortfarande bara delvis är i drift, blir långsammare för alla. Kunder som inte förlorade något får nu också vänta."], ["The resubmission wave slowed the standby site for everyone.", "Vågen av nya inskick gjorde reservplatsen långsammare för alla."], { reopen: true }),
              io(["Bigger than before?", "Större än förut?"], ["A few resubmitted transactions are larger than anything those customers normally send. They may be genuine, or someone may be using the gap. Nobody can check against the originals.", "Några transaktioner som skickats in på nytt är större än något de kunderna normalt skickar. De kan vara äkta, eller så utnyttjar någon luckan. Ingen kan jämföra med originalen."], ["Some resubmissions were unusually large and cannot be checked.", "Några nya inskick var ovanligt stora och går inte att kontrollera."])
            ]),
            ir("i8", { chosen: "C" }, ["Whose problem is the gap?", "Vems problem är luckan?"], [
              io(["A consumer programme calls", "Ett konsumentprogram ringer"], ["A consumer programme has heard that you asked customers to redo their own transactions, and wants an interview before it airs.", "Ett konsumentprogram har hört att ni bett kunderna göra om sina egna transaktioner och vill ha en intervju innan inslaget sänds."], ["A consumer programme asked for an interview about resubmissions.", "Ett konsumentprogram bad om en intervju om de nya inskicken."], { meters: { media: 1 } }),
              io(["The contracts say otherwise", "Avtalen säger annat"], ["The service owner finds that your customer terms oblige you to reconcile lost transactions yourselves. Legal says a request to resubmit may not meet that duty.", "Tjänsteägaren ser att era kundvillkor förpliktar er att själva stämma av förlorade transaktioner. Juristerna säger att en uppmaning att skicka in på nytt kanske inte uppfyller den plikten."], ["Customer terms oblige you to reconcile lost transactions yourselves.", "Kundvillkoren förpliktar er att själva stämma av förlorade transaktioner."], { reopen: true }),
              io(["A credit note, please", "En kreditnota, tack"], ["A large customer agrees to resubmit without complaint, but asks for a credit note for the work. If you say yes, others will ask too.", "En stor kund går med på att skicka in på nytt utan klagomål, men ber om en kreditnota för arbetet. Säger ni ja kommer fler att fråga."], ["A large customer asked for a credit note for resubmitting.", "En stor kund bad om en kreditnota för att skicka in på nytt."])
            ])
          ]
        }),
        facilitator: fac(
          ["RPO on paper versus RPO in reality.", "Återställningspunkt på papper mot återställningspunkt i verkligheten."],
          ["Proactive customer contact and careful recovery of hall A data.", "Proaktiv kontakt med kunderna och varsam återvinning av data från hall A."],
          [["Ask: who knew replication was behind?", "Fråga: vem visste att replikeringen släpade efter?"]]
        )
      },
      {
        id: "p5",
        priority: 2,
        clock: 600,
        title: L(["A door left open", "En dörr som stod öppen"]),
        twist: L(["The building system was on the internet with a default password — and someone has used it for weeks.", "Fastighetssystemet låg ute på internet med ett standardlösenord – och någon har använt det i flera veckor."]),
        twistKind: "scope",
        reconsider: { decision: "d3", pressure: { en: "The building system has been open with a default password for weeks. If you treated it as a security incident, facilities and the contractor feel accused. If you only changed a password, the way in may still be open.", sv: "Fastighetssystemet har stått öppet med ett standardlösenord i veckor. Om ni behandlade det som en säkerhetsincident känner sig fastighet och entreprenören anklagade. Om ni bara bytte ett lösenord kan vägen in fortfarande vara öppen." } },
        assumptionChallenged: L(["Someone got lucky last night.", "Någon hade tur i natt."]),
        reveals: ["hf-account"],
        narrative: L([
          "{{time.T+600|weekday|cap}} {{time.T+600|daypart}}, {{time.T+600|clock}}. The security team has received the building system's full access history from the facilities contractor.\n\nThe question is no longer whether someone changed the cooling, but how they got in and how long they have been able to. The answer points to a door that has been open for much longer than one night.",
          "{{time.T+600|weekday|cap}} {{time.T+600|daypart}}, klockan {{time.T+600|clock}}. Säkerhetsteamet har fått fastighetssystemets hela åtkomsthistorik från fastighetsentreprenören.\n\nFrågan är inte längre om någon ändrade kylningen, utan hur de kom in och hur länge de har kunnat göra det. Svaret pekar på en dörr som har stått öppen mycket längre än en natt."
        ]),
        injects: [
          inj("i5-1", 600, "forensicFinding", "forensics", "critical", "confirmed", [
            "The contractor's remote-access account uses the manufacturer's default password and is reachable from the internet. Logins from {{asset.attackerIp}} began four weeks ago; configuration pages were browsed several times before last night's change.",
            "Entreprenörens fjärråtkomstkonto använder tillverkarens standardlösenord och går att nå från internet. Inloggningar från {{asset.attackerIp}} började för fyra veckor sedan; konfigurationssidor besöktes flera gånger före nattens ändring."
          ], { reveals: ["hf-account"], tests: ["lo2"] })
        ],
        charts: [{
          id: "c5-logins", type: "bar",
          title: L(["Building-system logins per week", "Inloggningar i fastighetssystemet per vecka"]), unit: L(["logins", "inloggningar"]),
          caption: L(["Weeks before the incident.", "Veckor före incidenten."]),
          data: (ctx) => {
            const weeks = [-8, -7, -6, -5, -4, -3, -2, -1, 0];
            return { categories: weeks, series: [
              { id: "contractor", label: L(["Contractor locations", "Entreprenörens platser"]), values: weeks.map(() => ctx.rng.int(0, 2)) },
              { id: "unknown", label: L(["Unknown address", "Okänd adress"]), values: weeks.map((w) => (w >= -4 ? 1 + ctx.rng.int(0, 3) : 0)) }
            ] };
          }
        }],
        questions: {
          technical: [
            q("Which other building or operational systems are reachable from the internet?", "Vilka andra fastighets- eller driftsystem går att nå från internet?", ["networkLead", "facilities"]),
            q("Could the intruder reach your IT network from the building system?", "Kan inkräktaren nå ert IT-nätverk från fastighetssystemet?", ["networkLead", "ciso"]),
            q("Did cutting remote access close every path?", "Stängde ni alla vägar när ni stängde fjärråtkomsten?", ["ciso"], "d3")
          ],
          executive: [
            q("Who is responsible: you, the contractor or the building owner?", "Vem är ansvarig: ni, entreprenören eller fastighetsägaren?", ["ceo", "supplierManager"]),
            q("Do you report this as a crime?", "Anmäler ni det här som ett brott?", ["ceo", "ciso"]),
            q("Does the long access change your customer message?", "Ändrar den långa åtkomsten ert budskap till kunderna?", ["comms"], "d4")
          ]
        },
        challenges: [ch("Nobody in IT knew the building system was on the internet.", "Ingen på IT visste att fastighetssystemet låg ute på internet.")],
        decision: dec("d5", "ciso", ["How do you close the exposure?", "Hur stänger ni exponeringen?"], [
          ["Take all building systems off the internet, require secure remote access and include them in security monitoring.", "Ta bort alla fastighetssystem från internet, kräv säker fjärråtkomst och ta in dem i säkerhetsövervakningen."],
          ["Change default passwords on building systems.", "Byt standardlösenord på fastighetssystemen."],
          ["Ask the contractor to fix it.", "Be entreprenören att åtgärda det."]
        ], {
          knowns: [["An unknown party had access for four weeks.", "En okänd part hade åtkomst i fyra veckor."]],
          uncertainties: [["What else they changed or saw.", "Vad mer de ändrade eller såg."]],
          tradeoffs: {
            operational: ["Removing remote access slows facilities work.", "Att ta bort fjärråtkomsten saktar ner fastighetsarbetet."],
            security: ["Only passwords leaves systems exposed.", "Att bara byta lösenord lämnar systemen exponerade."],
            legal: ["Contracts may not cover security duties.", "Avtalen kanske inte täcker säkerhetsansvar."],
            reputational: ["The finding will appear in any report.", "Fyndet kommer att synas i varje rapport."]
          },
          evaluation: [["Treats building systems as security assets", "Behandlar fastighetssystem som säkerhetsobjekt"]],
          pushback: {
            A: [
              pb(["Nobody has the list", "Ingen har listan"], ["Facilities cannot list every building system: access control, lifts, fire alarm, power monitoring, each with its own supplier. They find a new one every hour. How do you take “all” of them off the internet when you cannot name them?", "Fastighetsavdelningen kan inte räkna upp alla fastighetssystem: passersystem, hissar, brandlarm, elövervakning, vart och ett med sin egen leverantör. De hittar ett nytt varje timme. Hur tar ni ”alla” från internet när ni inte kan namnge dem?"]),
              pb(["Suppliers want their link", "Leverantörerna vill ha sin länk"], ["The lift and fire-alarm suppliers say their service contracts depend on direct internet access for remote monitoring. Removing it may end their obligation to respond to faults. Do you accept losing remote support, or start making exceptions?", "Hiss- och brandlarmsleverantörerna säger att deras serviceavtal bygger på direkt internetåtkomst för fjärrövervakning. Tar ni bort den kan deras skyldighet att åtgärda fel upphöra. Accepterar ni att förlora fjärrsupporten, eller börjar ni göra undantag?"]),
              pb(["Monitoring nobody can read", "Övervakning som ingen kan läsa"], ["Your security team has never seen building-system logs, and the protocols are unfamiliar. The first weeks will produce alerts nobody can interpret. Is monitoring you cannot understand protection, or a box ticked?", "Ert säkerhetsteam har aldrig sett loggar från fastighetssystem, och protokollen är okända för dem. De första veckorna kommer att ge larm som ingen kan tolka. Är övervakning ni inte förstår ett skydd, eller en bock i en ruta?"])
            ],
            B: [
              pb(["Four weeks inside", "Fyra veckor inne"], ["The unknown address browsed configuration pages for four weeks. A new password tells you nothing about what they changed, added or left behind in that time. Do you trust a system they have been inside for a month just because the password is new?", "Den okända adressen bläddrade bland konfigurationssidor i fyra veckor. Ett nytt lösenord säger ingenting om vad de ändrade, lade till eller lämnade kvar under den tiden. Litar ni på ett system de har varit inne i en månad bara för att lösenordet är nytt?"]),
              pb(["Still on the internet", "Fortfarande på internet"], ["The login page is still reachable from anywhere. The new password can be guessed, phished or end up on a sticky note in the plant room, just like the last one. Is that a fix, or just resetting the clock?", "Inloggningssidan går fortfarande att nå var som helst ifrån. Det nya lösenordet kan gissas, nätfiskas eller hamna på en lapp i teknikrummet, precis som det förra. Är det en åtgärd, eller bara en nollställning av klockan?"]),
              pb(["Who keeps the new passwords?", "Vem har de nya lösenorden?"], ["Facilities counts dozens of devices; some cannot change password without a supplier visit. The contractor asks to keep the new passwords in the shared spreadsheet they always use. Who holds them, and how is that better than before?", "Fastighetsavdelningen räknar till dussintals enheter; på en del kan lösenordet inte bytas utan ett besök av leverantören. Entreprenören vill ha de nya lösenorden i det delade kalkylark de alltid använder. Vem har dem, och hur är det bättre än förut?"])
            ],
            C: [
              pb(["Closing their own door", "De stänger sin egen dörr"], ["It was the contractor's account and its default password that let someone in for four weeks. You are asking the party who left the door open to close it, and to tell you when it is done. How will you check?", "Det var entreprenörens konto och dess standardlösenord som släppte in någon i fyra veckor. Ni ber den som lämnade dörren öppen att stänga den, och att meddela när det är klart. Hur kontrollerar ni det?"]),
              pb(["“That's not in our contract”", "”Det ingår inte i vårt avtal”"], ["The contractor replies that securing remote access is not part of their contract. They offer to quote it as extra work, starting in three weeks. Do you pay and wait, with the system still exposed, or do it yourselves?", "Entreprenören svarar att säkring av fjärråtkomst inte ingår i deras avtal. De erbjuder sig att offerera det som extraarbete, med start om tre veckor. Betalar ni och väntar, med systemet fortfarande exponerat, eller gör ni det själva?"]),
              pb(["An email as proof", "Ett mejl som bevis"], ["The CEO asks whether you are sure the exposure is closed. Your only evidence will be an email from the contractor saying so. Is that enough for you to sign off on, after what happened?", "Vd:n frågar om ni är säkra på att exponeringen är stängd. Ert enda bevis kommer att vara ett mejl från entreprenören som säger det. Räcker det för att ni ska godkänna det, efter det som hänt?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["Off the internet", "Borta från internet"], [
              io(["The scan comes back clean", "Skanningen är ren"], ["An external scan the next morning finds no building systems reachable from the internet. It feels like the problem is closed.", "En extern skanning nästa morgon hittar inga fastighetssystem som går att nå från internet. Det känns som att problemet är löst."], ["An external scan found no building systems reachable from the internet.", "En extern skanning hittade inga fastighetssystem som går att nå från internet."]),
              io(["Suppliers lose their link", "Leverantörerna tappar länken"], ["The lift and fire-alarm suppliers report that their remote monitoring has stopped, and say they can no longer guarantee response times. Facilities asks for an exception today.", "Hiss- och brandlarmsleverantörerna meddelar att deras fjärrövervakning har slutat fungera, och att de inte längre kan garantera inställelsetider. Fastighetsavdelningen begär ett undantag i dag."], ["Lift and fire-alarm suppliers lost their remote monitoring link.", "Hiss- och brandlarmsleverantörerna förlorade sin länk för fjärrövervakning."], { reopen: true }),
              io(["An unknown laptop", "En okänd bärbar dator"], ["The new monitoring flags a laptop on the building network that nobody recognises. It may be a contractor technician, or it may not.", "Den nya övervakningen flaggar en bärbar dator på fastighetsnätet som ingen känner igen. Det kan vara en av entreprenörens tekniker, eller inte."], ["Monitoring flagged an unrecognised laptop on the building network.", "Övervakningen flaggade en okänd bärbar dator på fastighetsnätet."])
            ]),
            ir("i2", { notChosen: "A" }, ["Still on the internet", "Fortfarande på internet"], [
              io(["New login attempts", "Nya inloggningsförsök"], ["The login page is still reachable, and the logs show a fresh run of failed logins against it from addresses you have never seen.", "Inloggningssidan går fortfarande att nå, och loggarna visar en ny serie misslyckade inloggningar mot den från adresser ni aldrig sett."], ["New login attempts hit the building system's login page after the change.", "Nya inloggningsförsök träffade fastighetssystemets inloggningssida efter ändringen."], { reopen: true }),
              io(["The contractor confirms", "Entreprenören bekräftar"], ["The contractor confirms in writing that every device they know of now has a new password. Facilities is satisfied and wants to move on.", "Entreprenören bekräftar skriftligt att varje enhet de känner till nu har ett nytt lösenord. Fastighetsavdelningen är nöjd och vill gå vidare."], ["The contractor confirmed new passwords on all devices it knows of.", "Entreprenören bekräftade nya lösenord på alla enheter den känner till."]),
              io(["Another system turns up", "Ännu ett system dyker upp"], ["While changing passwords, facilities finds that the door access system is also reachable from the internet. Nobody knew, and nobody knows who manages it.", "När lösenorden byts upptäcker fastighetsavdelningen att även passersystemet går att nå från internet. Ingen visste det, och ingen vet vem som förvaltar det."], ["The door access system was also found reachable from the internet.", "Passersystemet visade sig också gå att nå från internet."])
            ]),
            ir("i3", { chosen: "A" }, ["The new way in", "Den nya vägen in"], [
              io(["The gateway works", "Gatewayen fungerar"], ["A secure access gateway with personal two-factor login is up within a day, and the contractor logs in through it without complaint.", "En säker åtkomstgateway med personlig tvåfaktorsinloggning är på plats inom ett dygn, och entreprenören loggar in genom den utan att klaga."], ["A secure remote-access gateway is in use for building systems.", "En säker gateway för fjärråtkomst används för fastighetssystemen."]),
              io(["Shared accounts refused", "Delade konton nekas"], ["The contractor's specialists have always shared one login and refuse personal tokens: “not in our contract”. Until that is settled, nobody from the contractor can work remotely.", "Entreprenörens specialister har alltid delat en inloggning och vägrar personliga dosor: ”ingår inte i vårt avtal”. Tills det är löst kan ingen från entreprenören arbeta på distans."], ["The contractor refused personal login tokens for its specialists.", "Entreprenören vägrade personliga inloggningsdosor för sina specialister."], { reopen: true }),
              io(["An unexpected location", "En oväntad plats"], ["The first login through the new gateway comes from a location nobody expected. The contractor says it may be a subcontractor; it will check.", "Den första inloggningen genom den nya gatewayen kommer från en plats som ingen väntade sig. Entreprenören säger att det kan vara en underleverantör; de ska kontrollera."], ["The first gateway login came from an unexpected location.", "Den första inloggningen via gatewayen kom från en oväntad plats."])
            ]),
            ir("i4", { chosen: "A" }, ["Pulling the plug on the internet", "Att koppla bort internet"], [
              io(["A normal week learned", "En normal vecka inlärd"], ["Within a week, the security team knows what normal building traffic looks like and has tuned out the noise. The new monitoring starts to look useful.", "Inom en vecka vet säkerhetsteamet hur normal fastighetstrafik ser ut och har filtrerat bort bruset. Den nya övervakningen börjar se användbar ut."], ["Security has a baseline for normal building-system traffic.", "Säkerhet har en referensbild av normal trafik i fastighetssystemen."]),
              io(["A lift goes into fault mode", "En hiss går i felläge"], ["When its internet link is cut, one lift controller goes into fault mode and the lift stops between floors, empty. An engineer has to visit before it runs again.", "När internetlänken kapas går en hisstyrning i felläge och hissen stannar mellan två våningar, tom. En tekniker måste komma innan den går igen."], ["One lift went into fault mode when its link was cut.", "En hiss gick i felläge när dess länk kapades."], { reopen: true }),
              io(["Facilities feels sidelined", "Fastighet känner sig åsidosatt"], ["The facilities manager says IT has taken over their systems without asking, and steps back from the incident group. Is that a protest, or relief?", "Fastighetschefen säger att IT har tagit över deras system utan att fråga, och kliver av incidentgruppen. Är det en protest, eller en lättnad?"], ["The facilities manager stepped back from the incident group.", "Fastighetschefen klev av incidentgruppen."])
            ]),
            ir("i5", { chosen: "B" }, ["Changing the passwords", "Att byta lösenorden"], [
              io(["The new ones hold", "De nya håller"], ["An outside tester tries the usual default and common passwords against every device: none of them work any more. It feels like the gap is closed.", "En extern testare provar de vanliga standard- och vardagslösenorden mot varje enhet: inget av dem fungerar längre. Det känns som att luckan är stängd."], ["A tester could not guess any of the new device passwords.", "En testare kunde inte gissa något av de nya lösenorden."]),
              io(["A controller locks itself", "En styrenhet låser sig"], ["After its password change, one controller locks itself and needs a manufacturer visit. Until then, the hall's humidity control runs in a basic fallback mode.", "Efter lösenordsbytet låser sig en styrenhet och kräver ett besök av tillverkaren. Till dess går hallens fuktreglering i ett enkelt reservläge."], ["One controller locked itself after its password change.", "En styrenhet låste sig efter lösenordsbytet."], { reopen: true }),
              io(["A setting greyed out", "En inställning är gråmarkerad"], ["On one device, the password field is greyed out: the manufacturer does not allow it to be changed locally. Facilities is unsure whether it even matters.", "På en enhet är lösenordsfältet gråmarkerat: tillverkaren tillåter inte att det ändras lokalt. Fastighetsavdelningen är osäker på om det ens spelar någon roll."], ["One device's password cannot be changed locally.", "Lösenordet på en enhet går inte att ändra lokalt."])
            ]),
            ir("i6", { chosen: "B" }, ["Is that the fix?", "Är det åtgärden?"], [
              io(["The board signs off", "Styrelsen godkänner"], ["The board accepts the password change as the fix and moves on to the next item. It feels closed, at least on paper.", "Styrelsen godtar lösenordsbytet som åtgärden och går vidare till nästa punkt. Det känns avslutat, åtminstone på papperet."], ["The board accepted the password change as the fix.", "Styrelsen godtog lösenordsbytet som åtgärden."]),
              io(["The auditor disagrees", "Revisorn håller inte med"], ["Your external auditor recommends taking the systems off the internet altogether, and asks in writing why that was not done after an intrusion.", "Er externa revisor rekommenderar att systemen tas bort från internet helt, och frågar skriftligt varför det inte gjordes efter ett intrång."], ["The external auditor asked why the systems stay on the internet.", "Den externa revisorn frågade varför systemen ligger kvar på internet."], { reopen: true, meters: { regulator: 1 } }),
              io(["Still listed", "Fortfarande listad"], ["A security researcher emails: your building system still shows up in a public search engine for exposed devices. Old data, or still true?", "En säkerhetsforskare mejlar: ert fastighetssystem syns fortfarande i en publik sökmotor för exponerade enheter. Gamla uppgifter, eller fortfarande sant?"], ["A researcher reported the system still listed as exposed online.", "En forskare rapporterade att systemet fortfarande listas som exponerat på nätet."])
            ]),
            ir("i7", { chosen: "C" }, ["The contractor's fix", "Entreprenörens åtgärd"], [
              io(["Eager to make amends", "Ivriga att gottgöra"], ["The contractor sends a senior technician the same day, apologises and seems keen to make things right. Facilities says the relationship is back on track.", "Entreprenören skickar en senior tekniker samma dag, ber om ursäkt och verkar angelägen om att ställa allt till rätta. Fastighetsavdelningen säger att relationen är på rätt spår igen."], ["The contractor sent a senior technician the same day.", "Entreprenören skickade en senior tekniker samma dag."]),
              io(["A different port", "En annan port"], ["The contractor's fix turns out to be moving the login page to a different port. It is still on the internet, just harder to find by accident.", "Entreprenörens åtgärd visar sig vara att flytta inloggningssidan till en annan port. Den ligger fortfarande på internet, den är bara svårare att hitta av en slump."], ["The contractor's fix only moved the login page to another port.", "Entreprenörens åtgärd flyttade bara inloggningssidan till en annan port."], { reopen: true }),
              io(["Firewall access, please", "Brandväggsåtkomst, tack"], ["To finish the job, the contractor asks for administrator access to your firewall. It would make their work easier, and give them one more door into your network.", "För att bli klar ber entreprenören om administratörsåtkomst till er brandvägg. Det skulle göra deras arbete enklare, och ge dem ytterligare en dörr in i ert nätverk."], ["The contractor asked for administrator access to your firewall.", "Entreprenören bad om administratörsåtkomst till er brandvägg."])
            ]),
            ir("i8", { chosen: "C" }, ["Handed over", "Överlämnat"], [
              io(["The contractor's insurer", "Entreprenörens försäkringsbolag"], ["The contractor's insurer gets involved and asks for all your incident notes before any work starts. Their questions sound more like building a defence than fixing anything.", "Entreprenörens försäkringsbolag kopplas in och begär alla era incidentanteckningar innan något arbete börjar. Deras frågor låter mer som att bygga ett försvar än att åtgärda något."], ["The contractor's insurer asked for all your incident notes.", "Entreprenörens försäkringsbolag begärde alla era incidentanteckningar."]),
              io(["A subcontractor appears", "En underleverantör dyker upp"], ["The contractor passes the job to a subcontractor you have never heard of, who asks for remote access to start. Nobody in the room has checked who they are.", "Entreprenören lämnar över jobbet till en underleverantör som ni aldrig har hört talas om, och som ber om fjärråtkomst för att börja. Ingen i rummet har kontrollerat vilka de är."], ["The contractor passed the work to an unknown subcontractor.", "Entreprenören lämnade över arbetet till en okänd underleverantör."], { reopen: true }),
              io(["“Several sites”", "”Flera platser”"], ["In passing, the contractor mentions that the same default password was used “at several sites” they look after. They do not say which.", "I förbifarten nämner entreprenören att samma standardlösenord användes ”på flera platser” som de sköter. De säger inte vilka."], ["The contractor said the default password was used at several sites.", "Entreprenören sa att standardlösenordet användes på flera platser."])
            ])
          ]
        }),
        facilitator: fac(
          ["OT and facilities are rarely in the incident plan. Use this.", "OT och fastighetssystem finns sällan med i incidentplanen. Använd det här."],
          ["Building systems taken off the internet, secured remote access, and inclusion in monitoring.", "Fastighetssystemen borttagna från internet, säker fjärråtkomst och övervakning av systemen."],
          [["Ask: who owns the asset list for building systems?", "Fråga: vem äger förteckningen över fastighetssystemen?"]]
        )
      },
      {
        id: "p6",
        priority: 3,
        clock: 1440,
        title: L(["Not your building", "Inte er byggnad"]),
        twist: L(["The building owner controls the building system — and refuses to share its logs.", "Fastighetsägaren styr fastighetssystemet – och vägrar dela loggarna."]),
        twistKind: "authority",
        branches: [
          { when: { decision: "d3", option: "A" }, narrativeAppend: { en: "Because all remote access to the building system was cut, the contractor cannot reach it to fix the cooling, and an engineer has to drive four hours.", sv: "Eftersom all fjärråtkomst till fastighetssystemet kapades kan entreprenören inte nå det för att laga kylningen, och en tekniker måste köra fyra timmar." } }
        ],
        assumptionChallenged: L(["We control everything in our data centre.", "Vi styr allt i vår datahall."]),
        narrative: L([
          "The next day. The police want the building system's logs to investigate the sabotage, and the insurer wants them to assess the claim.\n\nBut the building system is not yours. It belongs to the building owner and serves other tenants too. You rent the space; someone else holds the evidence.",
          "Nästa dag. Polisen vill ha fastighetssystemets loggar för att utreda sabotaget, och försäkringsbolaget vill ha dem för att bedöma skadan.\n\nMen fastighetssystemet är inte ert. Det tillhör fastighetsägaren och betjänar även andra hyresgäster. Ni hyr lokalerna; någon annan har bevisen."
        ]),
        injects: [
          inj("i6-1", 1440, "email", "supplier", "high", "confirmed", [
            "The building owner's lawyer: “The building management system is our property and serves other tenants. We will not release logs without a court order.”",
            "Fastighetsägarens advokat: ”Fastighetssystemet är vår egendom och betjänar andra hyresgäster. Vi lämnar inte ut loggar utan domstolsbeslut.”"
          ], { tests: ["lo2"] }),
          inj("i6-2", 1470, "phoneTranscript", "police", "medium", "confirmed", [
            "{{reg.police|cap}}: “We need the logs to investigate. If the owner refuses, we can request them, but it takes time.”",
            "{{reg.police|cap}}: ”Vi behöver loggarna för att kunna utreda. Om ägaren vägrar kan vi begära ut dem, men det tar tid.”"
          ], { optional: true, pressure: "lawEnforcement", tests: ["lo2"] })
        ],
        questions: {
          technical: [
            q("What evidence do you already hold that does not depend on the owner?", "Vilka spår har ni redan som inte är beroende av ägaren?", ["ciso", "itOps"]),
            q("Are other tenants at risk from the same system?", "Är andra hyresgäster utsatta för risk via samma system?", ["ciso", "facilities"]),
            q("Is the exposure fix you chose within your control?", "Ligger den åtgärd mot exponeringen som ni valde inom er kontroll?", ["ciso"], "d5")
          ],
          executive: [
            q("Do you warn other tenants?", "Varnar ni andra hyresgäster?", ["ceo", "legal"]),
            q("How do you work with an owner who is protecting itself?", "Hur samarbetar ni med en ägare som skyddar sig själv?", ["ceo", "supplierManager"]),
            q("Does this affect the customer commitments you made?", "Påverkar det här de åtaganden ni har gjort mot kunderna?", ["ceo"], "d4")
          ]
        },
        challenges: [ch("Other tenants in the building may be just as exposed and not know it.", "Andra hyresgäster i byggnaden kan vara lika exponerade utan att veta om det.")],
        decision: dec("d6", "ceo", ["How do you deal with the building owner?", "Hur hanterar ni fastighetsägaren?"], [
          ["Escalate jointly with the police, warn other tenants and use your lease rights.", "Eskalera tillsammans med polisen, varna andra hyresgäster och använd era rättigheter enligt hyresavtalet."],
          ["Negotiate quietly for a copy of the logs.", "Förhandla i tysthet om en kopia av loggarna."],
          ["Accept the refusal and rely on your own evidence.", "Acceptera vägran och lita på era egna spår."]
        ], {
          knowns: [["The owner controls the system and its logs.", "Ägaren styr systemet och dess loggar."]],
          uncertainties: [["Whether other tenants were targeted.", "Om andra hyresgäster var måltavlor."]],
          tradeoffs: {
            operational: ["A dispute with the owner is distracting.", "En tvist med ägaren tar uppmärksamhet."],
            security: ["Other tenants may be next.", "Andra hyresgäster kan stå på tur."],
            legal: ["Lease terms decide what you can demand.", "Hyresavtalet avgör vad ni kan kräva."],
            reputational: ["Warning neighbours is the responsible thing.", "Att varna grannarna är det ansvarsfulla."]
          },
          evaluation: [["Considers others affected by the same exposure", "Tar hänsyn till andra som berörs av samma exponering"]],
          pushback: {
            A: [
              pb(["The lease says less", "Hyresavtalet säger mindre"], ["Legal reads the lease: it promises suitable premises, but says nothing about logs or the security of building systems. Using it as a lever may start a dispute that outlasts the investigation. Do you still lead with your lease rights?", "Juristerna läser hyresavtalet: det utlovar ändamålsenliga lokaler men säger ingenting om loggar eller säkerheten i fastighetssystemen. Att använda det som påtryckning kan starta en tvist som varar längre än utredningen. Inleder ni ändå med era rättigheter enligt hyresavtalet?"]),
              pb(["A warning they call defamatory", "En varning de kallar ärekränkande"], ["The owner's lawyer warns that telling other tenants about an unproven attack on its system could harm the owner, and that they will hold you liable. Do you still send the warning, and what exactly will it say?", "Fastighetsägarens advokat varnar för att det kan skada ägaren att berätta för andra hyresgäster om ett obevisat angrepp mot dess system, och att de kommer att hålla er ansvariga. Skickar ni varningen ändå, och vad ska den säga exakt?"]),
              pb(["They still run your cooling", "De sköter fortfarande er kylning"], ["The owner still controls the cooling and the building you depend on. Since your escalation, requests for access and repairs are answered slowly and only in writing. How much friction can you afford with the people who keep your hall cool?", "Ägaren styr fortfarande kylningen och byggnaden ni är beroende av. Sedan er eskalering besvaras förfrågningar om tillträde och reparationer långsamt och bara skriftligt. Hur mycket friktion har ni råd med mot dem som håller er hall sval?"])
            ],
            B: [
              pb(["The neighbours do not know", "Grannarna vet inget"], ["While you negotiate quietly, other tenants keep running on the same building system without knowing what happened. If one of them is hit next week, how will you explain that you knew and said nothing?", "Medan ni förhandlar i tysthet fortsätter andra hyresgäster att vara beroende av samma fastighetssystem utan att veta vad som hänt. Om någon av dem drabbas nästa vecka, hur förklarar ni att ni visste men teg?"]),
              pb(["A copy they chose", "En kopia de har valt"], ["The police ask how you will get the logs. A copy the owner hands over privately, edited by them, may be worthless as evidence. Is a copy they chose to give you evidence at all?", "Polisen frågar hur ni ska få loggarna. En kopia som ägaren lämnar över i det tysta, och som de har bearbetat, kan sakna värde som bevis. Är en kopia som de har valt att ge er överhuvudtaget ett bevis?"]),
              pb(["The price of the logs", "Priset för loggarna"], ["The owner offers the logs in exchange for a confidentiality agreement: no public statements about the building's security, and no claims against them. Do you sign to get the evidence, and give up what you might need later?", "Ägaren erbjuder loggarna mot ett sekretessavtal: inga offentliga uttalanden om säkerheten i byggnaden och inga krav mot dem. Skriver ni under för att få spåren, och avstår från det ni kanske behöver senare?"])
            ],
            C: [
              pb(["The insurer needs their logs", "Försäkringsbolaget behöver loggarna"], ["The insurer says that without the building system's own logs it cannot confirm a third party caused the damage, and may assess the claim as a maintenance failure. Do you still accept the owner's refusal?", "Försäkringsbolaget säger att det utan fastighetssystemets egna loggar inte kan bekräfta att en tredje part orsakade skadan, och kan komma att bedöma det som ett underhållsfel. Accepterar ni fortfarande ägarens vägran?"]),
              pb(["The case may be closed", "Ärendet kan läggas ned"], ["{{reg.police|cap}} tell you that without the owner's logs the investigation is unlikely to get far. Accepting the refusal may mean nobody is ever held to account. Is that a result you can explain to your staff and customers?", "{{reg.police|cap}} säger att utredningen sannolikt inte kommer långt utan ägarens loggar. Att acceptera vägran kan betyda att ingen någonsin ställs till svars. Är det ett resultat ni kan förklara för er personal och era kunder?"]),
              pb(["Same refusal next time", "Samma vägran nästa gång"], ["The owner has shown it will not share logs, and its building system still controls your cooling. Accepting it now sets the rule for the next incident too. Are you willing to live with that for the rest of the lease?", "Ägaren har visat att den inte delar loggar, och dess fastighetssystem styr fortfarande er kylning. Att acceptera nu sätter regeln även för nästa incident. Är ni beredda att leva med det resten av hyrestiden?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["Out in the open", "Öppet läge"], [
              io(["The owner preserves the logs", "Ägaren bevarar loggarna"], ["Faced with the police request, the owner agrees to preserve the logs until a decision on release. It is not a copy, but nothing will be lost.", "Inför polisens begäran går ägaren med på att bevara loggarna tills det finns ett beslut om utlämnande. Det är ingen kopia, men inget kommer att försvinna."], ["The owner agreed to preserve the logs pending the police request.", "Ägaren gick med på att bevara loggarna i väntan på polisens begäran."]),
              io(["Repairs slow down", "Reparationerna går långsamt"], ["Since your escalation, the owner answers only in writing and slowly. A request to service hall A's cooling has been waiting two days for a reply.", "Sedan er eskalering svarar ägaren bara skriftligt och långsamt. En begäran om service av kylningen i hall A har väntat två dagar på svar."], ["The owner now answers your requests only in writing.", "Ägaren besvarar nu era förfrågningar bara skriftligt."], { reopen: true }),
              io(["A neighbour has a story", "En granne har något att berätta"], ["After your warning, another tenant says their server room had unexplained temperature swings last month. Related, or coincidence?", "Efter er varning berättar en annan hyresgäst att deras serverrum hade oförklarade temperatursvängningar förra månaden. Ett samband, eller en slump?"], ["Another tenant reported unexplained temperature changes last month.", "En annan hyresgäst rapporterade oförklarade temperaturförändringar förra månaden."])
            ]),
            ir("i2", { notChosen: "A" }, ["The neighbours unwarned", "Grannarna ovarnade"], [
              io(["A tenant hears elsewhere", "En hyresgäst hör det på annat håll"], ["Another tenant hears about the incident from the police and calls you: why did nobody in the building tell them? They are now asking the owner the same.", "En annan hyresgäst får höra om incidenten från polisen och ringer er: varför sa ingen i huset något? De ställer nu samma fråga till ägaren."], ["Another tenant learned of the incident from someone other than you.", "En annan hyresgäst fick veta om incidenten från någon annan än er."], { reopen: true, meters: { trust: -1 } }),
              io(["An informal export", "En inofficiell export"], ["The owner's facilities manager quietly offers an export of the logs, off the record. It is something, though nobody knows what it would be worth as evidence.", "Ägarens driftchef erbjuder i tysthet en export av loggarna, utanför protokollet. Det är något, även om ingen vet vad den skulle vara värd som bevis."], ["The owner's facilities manager offered an informal log export.", "Ägarens driftchef erbjöd en inofficiell export av loggarna."]),
              io(["The insurer pauses", "Försäkringsbolaget pausar"], ["The insurer puts the claim on hold until it can see the building system's own logs. Your evidence alone does not move it.", "Försäkringsbolaget lägger anspråket på is tills det får se fastighetssystemets egna loggar. Era egna spår räcker inte för att få det att gå vidare."], ["The insurer has paused the claim until it sees the building logs.", "Försäkringsbolaget har pausat anspråket tills det får se fastighetens loggar."])
            ]),
            ir("i3", { chosen: "A" }, ["The police step in", "Polisen kliver in"], [
              io(["A deadline for the owner", "En tidsfrist för ägaren"], ["The police formally request the logs and give the owner a short deadline. The owner's lawyer acknowledges the request the same afternoon.", "Polisen begär formellt ut loggarna och ger ägaren en kort tidsfrist. Ägarens advokat bekräftar begäran samma eftermiddag."], ["The police formally requested the logs with a deadline.", "Polisen begärde formellt ut loggarna med en tidsfrist."]),
              io(["Low priority", "Låg prioritet"], ["The police officer is frank: with no injuries and no ransom, the case is low priority, and a formal request may take weeks. Your escalation has little behind it for now.", "Polisen är uppriktig: utan skadade och utan lösensumma har ärendet låg prioritet, och en formell begäran kan ta veckor. Er eskalering har lite bakom sig just nu."], ["The police said the case is low priority for now.", "Polisen sa att ärendet har låg prioritet tills vidare."], { reopen: true }),
              io(["Your staff first", "Er personal först"], ["Before anything else, the police want to interview your own facilities staff and IT on-call. Some of them ask whether they are suspects.", "Innan något annat vill polisen höra er egen fastighetspersonal och IT-jouren. Några av dem frågar om de är misstänkta."], ["The police asked to interview your own staff first.", "Polisen bad att först få höra er egen personal."])
            ]),
            ir("i4", { chosen: "A" }, ["Warning the neighbours", "Att varna grannarna"], [
              io(["Two tenants act", "Två hyresgäster agerar"], ["Two tenants thank you for the warning and commission their own checks the same day. Your name is spoken well of in the building.", "Två hyresgäster tackar för varningen och beställer egna kontroller samma dag. Ert namn nämns i positiva ordalag i huset."], ["Two tenants started their own checks after your warning.", "Två hyresgäster startade egna kontroller efter er varning."]),
              io(["Forwarded to a journalist", "Vidarebefordrad till en journalist"], ["One tenant forwards your warning to a journalist, who calls to ask whether “hackers control the building”. Your careful words are now someone else's headline.", "En hyresgäst vidarebefordrar er varning till en journalist, som ringer och frågar om ”hackare styr byggnaden”. Era försiktiga ord är nu någon annans rubrik."], ["Your tenant warning reached a journalist.", "Er varning till hyresgästerna nådde en journalist."], { reopen: true, meters: { media: 1 } }),
              io(["“Send us your findings”", "”Skicka era fynd”"], ["A tenant asks you to share your technical findings so they can check their own floor. Legal is unsure how much you can give without making things worse with the owner.", "En hyresgäst ber er dela era tekniska fynd så att de kan kontrollera sin egen våning. Juristerna är osäkra på hur mycket ni kan lämna ut utan att förvärra läget med ägaren."], ["A tenant asked you to share your technical findings.", "En hyresgäst bad er dela era tekniska fynd."])
            ]),
            ir("i5", { chosen: "B" }, ["Behind closed doors", "Bakom stängda dörrar"], [
              io(["A friendly meeting", "Ett vänligt möte"], ["The owner's facilities director agrees to meet and is surprisingly warm. Nothing is signed, but the tone suggests a copy is within reach.", "Ägarens fastighetsdirektör går med på ett möte och är förvånansvärt vänlig. Inget skrivs under, men tonen tyder på att en kopia är inom räckhåll."], ["The owner's facilities director met you and was cooperative in tone.", "Ägarens fastighetsdirektör träffade er och var samarbetsvillig i tonen."]),
              io(["You pay for extraction", "Ni betalar för uttaget"], ["The owner agrees in principle, but only if you pay their system vendor to extract the logs, at an emergency rate and on the vendor's schedule.", "Ägaren går med på det i princip, men bara om ni betalar deras systemleverantör för att ta ut loggarna, till akuttaxa och enligt leverantörens schema."], ["The owner wants you to pay its vendor to extract the logs.", "Ägaren vill att ni betalar dess leverantör för att ta ut loggarna."]),
              io(["The police find out", "Polisen får veta"], ["The police learn from the owner's lawyer that you are negotiating privately, and call to ask why they were not told. They sound less inclined to help.", "Polisen får veta av ägarens advokat att ni förhandlar privat, och ringer för att fråga varför de inte informerades. De låter mindre benägna att hjälpa till."], ["The police learned of your private talks from the owner's lawyer.", "Polisen fick veta om era privata samtal från ägarens advokat."], { reopen: true })
            ]),
            ir("i6", { chosen: "B" }, ["Talks drag on", "Samtalen drar ut"], [
              io(["Positive tone, no logs", "Positiv ton, inga loggar"], ["Two days of talks go well by every measure except one: there are still no logs. The owner keeps saying “very soon”.", "Två dagars samtal går bra i alla avseenden utom ett: det finns fortfarande inga loggar. Ägaren säger hela tiden ”mycket snart”."], ["Two days of talks have produced no logs yet.", "Två dagars samtal har ännu inte gett några loggar."]),
              io(["Their own investigation", "Deras egen utredning"], ["The owner announces that its own security firm will investigate the building system and share “conclusions”, not logs. Your quiet approach has given them time to set the frame.", "Ägaren meddelar att dess eget säkerhetsföretag ska utreda fastighetssystemet och dela ”slutsatser”, inte loggar. Ert tysta förhållningssätt har gett dem tid att sätta ramen."], ["The owner's own firm will investigate and share only conclusions.", "Ägarens eget företag ska utreda och bara dela slutsatser."], { reopen: true }),
              io(["A neighbour asks directly", "En granne frågar rakt ut"], ["A neighbouring tenant noticed the technicians and police cars and asks you outright what happened. Whatever you say will be repeated.", "En hyresgäst i grannlokalen har sett teknikerna och polisbilarna och frågar er rakt ut vad som har hänt. Vad ni än säger kommer att upprepas."], ["A neighbouring tenant asked you directly what happened.", "En hyresgäst i grannlokalen frågade er direkt vad som hade hänt."])
            ]),
            ir("i7", { chosen: "C" }, ["Your own evidence", "Era egna spår"], [
              io(["Enough to show the change", "Tillräckligt för att visa ändringen"], ["Your forensic firm judges that your own network logs and the technician's notes are enough to show the setpoints were changed remotely. The owner's logs feel less essential.", "Er forensiska firma bedömer att era egna nätverksloggar och teknikerns anteckningar räcker för att visa att börvärdena ändrades på distans. Ägarens loggar känns mindre nödvändiga."], ["Your own evidence was judged enough to show a remote change.", "Era egna spår bedömdes räcka för att visa en ändring på distans."]),
              io(["Not enough to show who", "Inte tillräckligt för att visa vem"], ["The forensic firm adds a limit: without the building system's own records, nobody can say who used the account or from where beyond one address.", "Den forensiska firman lägger till en begränsning: utan fastighetssystemets egna register kan ingen säga vem som använde kontot eller varifrån, bortom en enda adress."], ["Your evidence cannot show who was behind the logins.", "Era spår kan inte visa vem som låg bakom inloggningarna."], { reopen: true }),
              io(["The police take a copy", "Polisen tar en kopia"], ["The police copy your evidence and say they will ask the internet provider behind the address. It may lead somewhere, or nowhere.", "Polisen kopierar era spår och säger att de ska fråga internetleverantören bakom adressen. Det kan leda någonstans, eller ingenstans."], ["The police took a copy of your own evidence.", "Polisen tog en kopia av era egna spår."])
            ]),
            ir("i8", { chosen: "C" }, ["Letting it go", "Att släppa det"], [
              io(["Relations normalise", "Relationen normaliseras"], ["With the dispute dropped, the owner's staff answer repair requests the same day again. Life in the building feels normal.", "När tvisten är släppt besvarar ägarens personal återigen reparationsförfrågningar samma dag. Livet i huset känns normalt."], ["The owner answers repair requests promptly again.", "Ägaren besvarar åter reparationsförfrågningar snabbt."]),
              io(["Join our request?", "Vill ni vara med?"], ["Another tenant is preparing a joint request for the logs and asks you to sign. You have just told the owner you accept the refusal.", "En annan hyresgäst förbereder en gemensam begäran om loggarna och ber er skriva under. Ni har just sagt till ägaren att ni accepterar vägran."], ["Another tenant asked you to join a joint request for the logs.", "En annan hyresgäst bad er ansluta till en gemensam begäran om loggarna."], { reopen: true }),
              io(["“Their own equipment”", "”Deras egen utrustning”"], ["You hear that the owner has told other tenants the outage was caused by your own equipment. Nobody has said so to you directly.", "Ni hör att ägaren har sagt till andra hyresgäster att avbrottet orsakades av er egen utrustning. Ingen har sagt det direkt till er."], ["The owner told other tenants your equipment caused the outage.", "Ägaren sa till andra hyresgäster att er utrustning orsakade avbrottet."])
            ])
          ]
        }),
        facilitator: fac(
          ["Shared infrastructure, shared risk. Authority is split.", "Delad infrastruktur, delad risk. Mandatet är delat."],
          ["Joint escalation with the police and a warning to other tenants.", "Gemensam eskalering med polisen och en varning till andra hyresgäster."],
          [["Ask: what does your lease say about building security?", "Fråga: vad säger ert hyresavtal om säkerheten i byggnaden?"]]
        )
      },
      {
        id: "p7",
        priority: 4,
        clock: 4320,
        title: L(["Sabotage and negligence", "Sabotage och försumlighet"]),
        twist: L(["Both are true: someone sabotaged the cooling, and the failover had not been tested in {{num.yearsUntested}} years.", "Båda är sanna: någon saboterade kylningen, och övergången hade inte testats på {{num.yearsUntested}} år."]),
        twistKind: "impact",
        reconsider: { decision: "d4", pressure: { en: "Sabotage and negligence are both true. Customers you told early now ask for compensation. Customers you have not told yet will read it in your report.", sv: "Både sabotage och försumlighet är sant. Kunder som ni informerade tidigt kräver nu ersättning. Kunder som ni ännu inte informerat kommer att läsa det i er rapport." } },
        assumptionChallenged: L(["If it was sabotage, we are not responsible.", "Om det var sabotage är vi inte ansvariga."]),
        narrative: L([
          "Three days later. The board receives the root-cause summary, and the directors read it closely.\n\nIt would be convenient to present the outage as an attack by an unknown third party. It would also be convenient to present it as a maintenance failure. The summary on the table says something less convenient.",
          "Tre dagar senare. Styrelsen får sammanfattningen av grundorsaken, och ledamöterna läser den noggrant.\n\nDet vore bekvämt att framställa avbrottet som ett angrepp från en okänd tredje part. Det vore också bekvämt att framställa det som ett underhållsfel. Sammanfattningen på bordet säger något mindre bekvämt."
        ]),
        injects: [
          inj("i7-1", 4320, "email", "management", "medium", "confirmed", [
            "The audit committee: “The report says the outage was caused by a third party. It also says failover had not been tested in {{num.yearsUntested}} years and a licence had expired. Which of these do you consider the cause?”",
            "Revisionsutskottet: ”Rapporten säger att avbrottet orsakades av en tredje part. Den säger också att övergången inte hade testats på {{num.yearsUntested}} år och att en licens hade gått ut. Vilket av detta betraktar ni som orsaken?”"
          ], { tests: ["lo3", "lo4"] })
        ],
        questions: {
          technical: [
            q("What must be tested, and how often, so this cannot happen again?", "Vad måste testas, och hur ofta, för att det här inte ska kunna hända igen?", ["itOps", "cio"]),
            q("How do you monitor replication lag and licence expiry?", "Hur bevakar ni eftersläpning i replikeringen och licenser som går ut?", ["itOps"]),
            q("Which of your decisions in the first hour would you change?", "Vilka av era beslut under den första timmen skulle ni ändra?", ["cio"], "d1")
          ],
          executive: [
            q("How do you answer the audit committee honestly?", "Hur svarar ni revisionsutskottet ärligt?", ["ceo", "cio"]),
            q("Who owns disaster-recovery readiness?", "Vem äger beredskapen för reservmiljön?", ["ceo", "cio"]),
            q("Does your answer match what you told customers?", "Stämmer ert svar med det ni sa till kunderna?", ["comms"], "d4")
          ]
        },
        challenges: [ch("Blaming the saboteur is easier — and incomplete.", "Att skylla på sabotören är enklare – och ofullständigt.")],
        decision: dec("d7", "ceo", ["What do you present as the cause and the fix?", "Vad lägger ni fram som orsak och åtgärd?"], [
          ["Both: the sabotage, and the untested recovery that turned it into a long outage — with owners and dates for each fix.", "Båda: sabotaget och den otestade reservmiljön som gjorde det till ett långt avbrott – med ansvariga och datum för varje åtgärd."],
          ["The sabotage, with recovery improvements as a side note.", "Sabotaget, med förbättringar av reservmiljön som en sidonotering."],
          ["The untested recovery; the sabotage is a police matter.", "Den otestade reservmiljön; sabotaget är en polisfråga."]
        ], {
          knowns: [["The outage had a deliberate trigger and avoidable amplifiers.", "Avbrottet hade en avsiktlig utlösare och undvikbara förstärkare."]],
          uncertainties: [["Who the saboteur was.", "Vem sabotören var."]],
          tradeoffs: {
            operational: ["Regular failover tests cost time and carry risk.", "Regelbundna tester av övergång kostar tid och innebär risk."],
            security: ["Facilities and IT must share security ownership.", "Fastighet och IT måste dela ägarskapet för säkerheten."],
            legal: ["Regulators look at preparedness, not only the trigger.", "Tillsynsmyndigheter tittar på beredskapen, inte bara på utlösaren."],
            reputational: ["Owning both causes builds credibility.", "Att stå för båda orsakerna bygger trovärdighet."]
          },
          evaluation: [["Owns the internal causes as well as the external one", "Tar ansvar för de interna orsakerna lika väl som för den externa"]],
          pushback: {
            A: [
              pb(["Negligence in writing", "Försumlighet i skrift"], ["Legal warns that writing “untested for {{num.yearsUntested}} years” in a board report weakens the insurance claim and any claim against the contractor. Do you still put both causes on paper, and in those words?", "Juristerna varnar för att formuleringen ”otestad i {{num.yearsUntested}} år” i en styrelserapport försvagar försäkringsanspråket och eventuella krav mot entreprenören. Skriver ni ändå ned båda orsakerna, och med de orden?"]),
              pb(["Tests mean planned outages", "Tester betyder planerade avbrott"], ["The CIO, named as owner of the failover tests, points out that twice-yearly tests mean planned outages, which the business has refused before. Who in this room will defend that downtime when the service owners push back?", "CIO:n, som står som ansvarig för testerna av övergången, påpekar att tester två gånger om året innebär planerade avbrott, vilket verksamheten har sagt nej till förut. Vem i rummet försvarar den nedtiden när tjänsteägarna protesterar?"]),
              pb(["An unnamed saboteur", "En sabotör utan namn"], ["A director asks: if you cannot say who did it, is the sabotage half of the report more than a theory? Next to concrete failures with names and dates, it may read like an excuse. How do you present something you cannot prove yet?", "En ledamot frågar: om ni inte kan säga vem som gjorde det, är sabotagedelen av rapporten mer än en teori? Bredvid konkreta brister med namn och datum kan den läsas som en ursäkt. Hur lägger ni fram något ni ännu inte kan bevisa?"])
            ],
            B: [
              pb(["They already asked", "De har redan frågat"], ["The audit committee has read that failover was untested and a licence had expired, and asked which you consider the cause. A footnote answers a question they did not ask. Do you want them to find the rest themselves?", "Revisionsutskottet har läst att övergången var otestad och att en licens hade gått ut, och frågat vad ni betraktar som orsaken. En fotnot svarar på en fråga de inte ställde. Vill ni att de ska hitta resten själva?"]),
              pb(["The loss came from the length", "Förlusten kom av längden"], ["The insurer's assessor notes that most of the loss came from the length of the outage, not the trigger, and asks why your report treats recovery as minor. If the insurer reads it that way, will the board?", "Försäkringsbolagets värderingsman konstaterar att det mesta av förlusten kom av hur länge avbrottet varade, inte av utlösaren, och frågar varför er rapport behandlar reservmiljön som en bisak. Om försäkringsbolaget läser det så, gör inte styrelsen det också?"]),
              pb(["The night shift reads it", "Nattskiftet läser den"], ["The engineers who spent the night working around the expired licence and the missing licence server read the draft. They say it hides the lesson they paid for, and they will say so if asked. What do you tell them?", "Teknikerna som ägnade natten åt att ta sig runt den utgångna licensen och den saknade licensservern läser utkastet. De säger att det döljer den lärdom de betalade för, och att de kommer att säga det om någon frågar. Vad säger ni till dem?"])
            ],
            C: [
              pb(["Nobody owns the open door", "Ingen äger den öppna dörren"], ["Leaving the sabotage to the police means the building-system fix has no owner in your report. Facilities and the contractor read it as “not our problem”. Who closes the way in, if not you?", "Att lämna sabotaget åt polisen innebär att åtgärden för fastighetssystemet saknar ägare i er rapport. Fastighetsavdelningen och entreprenören läser det som ”inte vårt problem”. Vem stänger vägen in, om inte ni?"]),
              pb(["A security incident by another name", "En säkerhetsincident med ett annat namn"], ["Legal asks whether a deliberate intrusion through a supplier's account should be handled and reported as a security incident, not only as a crime. Calling it a police matter may look like stepping away from that duty. Are you sure it is not yours?", "Juristerna frågar om ett avsiktligt intrång via en leverantörs konto borde hanteras och rapporteras som en säkerhetsincident, inte bara som ett brott. Att kalla det en polisfråga kan se ut som att ni kliver undan det ansvaret. Är ni säkra på att det inte är ert?"]),
              pb(["The team takes all the blame", "Teamet får ta all skuld"], ["Read on its own, the report says the outage was your own staff's fault, while someone deliberately turned off the cooling. The engineers who worked through the night feel singled out. Is that the story you want inside the organisation?", "Läst för sig säger rapporten att avbrottet var er egen personals fel, trots att någon avsiktligt stängde av kylningen. Teknikerna som arbetade hela natten känner sig utpekade. Är det den berättelsen ni vill ha inom organisationen?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["Both causes on paper", "Båda orsakerna på papper"], [
              io(["The committee accepts", "Utskottet godtar"], ["The audit committee accepts the report and asks only for quarterly follow-up on each fix. It looks like honesty was the easy part.", "Revisionsutskottet godtar rapporten och vill bara ha kvartalsvis uppföljning av varje åtgärd. Det ser ut som att ärligheten var den lätta delen."], ["The audit committee accepted the report and wants quarterly follow-up.", "Revisionsutskottet godtog rapporten och vill ha kvartalsvis uppföljning."]),
              io(["The insurer quotes you", "Försäkringsbolaget citerar er"], ["The insurer quotes your own words, “untested for {{num.yearsUntested}} years”, and questions how much of the loss it should cover. Legal asks whether the wording can still change.", "Försäkringsbolaget citerar era egna ord, ”otestad i {{num.yearsUntested}} år”, och ifrågasätter hur mycket av förlusten det ska ersätta. Juristerna frågar om formuleringen fortfarande kan ändras."], ["The insurer cited the untested failover to question the claim.", "Försäkringsbolaget hänvisade till den otestade övergången för att ifrågasätta anspråket."], { reopen: true }),
              io(["A quote reaches the press", "Ett citat når pressen"], ["A line from the report about the untested failover reaches a journalist. Read alone, it sounds like an admission; read with the rest, it sounds like candour.", "En rad ur rapporten om den otestade övergången når en journalist. Läst ensam låter den som ett erkännande; läst i sitt sammanhang låter den som uppriktighet."], ["A journalist has a quote about the untested failover.", "En journalist har ett citat om den otestade övergången."], { meters: { media: 1 } })
            ]),
            ir("i2", { notChosen: "A" }, ["Half the story", "Halva historien"], [
              io(["Sent back for both", "Tillbakaskickad"], ["The audit committee chair returns the report: it names one cause and treats the other as background. They want both, with owners and dates.", "Revisionsutskottets ordförande skickar tillbaka rapporten: den pekar ut en orsak och behandlar den andra som bakgrund. Hen vill ha båda, med ansvariga och datum."], ["The audit committee returned the report asking for both causes.", "Revisionsutskottet skickade tillbaka rapporten och begärde båda orsakerna."], { reopen: true }),
              io(["The board approves", "Styrelsen godkänner"], ["The board approves the report without further questions. The meeting is short, and nobody raises the part the report leaves light.", "Styrelsen godkänner rapporten utan fler frågor. Mötet är kort, och ingen tar upp den del som rapporten behandlar lätt."], ["The board approved the report without further questions.", "Styrelsen godkände rapporten utan fler frågor."]),
              io(["The supervisor wants it all", "Tillsynen vill se allt"], ["Your supervisory authority asks for the full root-cause report, not the board summary. What it reads will be compared with what you told customers.", "Er tillsynsmyndighet begär hela rapporten om grundorsaken, inte styrelsens sammanfattning. Det den läser kommer att jämföras med det ni sa till kunderna."], ["A supervisor has requested the full root-cause report.", "Tillsynsmyndigheten har begärt hela rapporten om grundorsaken."], { meters: { regulator: 1 } })
            ]),
            ir("i3", { chosen: "A" }, ["Owners and dates", "Ansvariga och datum"], [
              io(["Every owner signs up", "Alla ansvariga ställer upp"], ["In the meeting, every named owner accepts their action and date without argument. The plan looks real.", "På mötet accepterar varje utsedd ansvarig sin åtgärd och sitt datum utan diskussion. Planen ser verklig ut."], ["Every named owner accepted their action and date.", "Varje utsedd ansvarig accepterade sin åtgärd och sitt datum."]),
              io(["Not in this year's budget", "Inte i årets budget"], ["The finance director points out that the fixes are not in this year's budget. Either the dates slip, or something else is cut.", "Ekonomichefen påpekar att åtgärderna inte finns i årets budget. Antingen skjuts datumen upp, eller så stryks något annat."], ["The fixes are not funded in this year's budget.", "Åtgärderna är inte finansierade i årets budget."], { reopen: true }),
              io(["The contractor reads its name", "Entreprenören ser sitt namn"], ["The facilities contractor learns it is named in an action and asks to see the full report before it agrees to anything.", "Fastighetsentreprenören får veta att den är namngiven i en åtgärd och vill se hela rapporten innan den går med på något."], ["The contractor asked to see the full report.", "Entreprenören bad att få se hela rapporten."])
            ]),
            ir("i4", { chosen: "A" }, ["The report travels", "Rapporten sprids"], [
              io(["A template for others", "En mall för andra"], ["A peer company asks whether it may use your report as a template for its own reviews. It is quietly flattering.", "Ett företag i branschen frågar om de får använda er rapport som mall för sina egna granskningar. Det är i tysthet smickrande."], ["A peer company asked to use your report as a template.", "Ett företag i branschen bad att få använda er rapport som mall."]),
              io(["“Are we being blamed?”", "”Är det vi som får skulden?”"], ["The team that owned licence renewals reads the report and asks whether they are being blamed. Morale in operations dips just as the fixes need them.", "Teamet som ansvarade för licensförnyelser läser rapporten och frågar om det är de som får skulden. Moralen i driften sjunker precis när åtgärderna behöver dem."], ["The licence team asked whether the report blames them.", "Licensteamet frågade om rapporten lägger skulden på dem."], { reopen: true }),
              io(["A customer wants a copy", "En kund vill ha en kopia"], ["A major customer asks for the full report, as its contract allows. Shared, it shows candour; it also shows every gap.", "En stor kund begär hela rapporten, vilket dess avtal tillåter. Delad visar den uppriktighet; den visar också varje brist."], ["A major customer asked for the full report.", "En stor kund begärde hela rapporten."])
            ]),
            ir("i5", { chosen: "B" }, ["Sabotage up front", "Sabotaget först"], [
              io(["The board is reassured", "Styrelsen är lugnad"], ["The directors seem relieved: an outside attack, under police investigation. The meeting finishes early.", "Ledamöterna verkar lättade: ett angrepp utifrån, som polisen utreder. Mötet slutar tidigt."], ["The board seemed reassured by the sabotage framing.", "Styrelsen verkade lugnad av att sabotaget lyftes fram."]),
              io(["The police object", "Polisen invänder"], ["The police ask you not to call it sabotage in anything that may be shared, as they have not confirmed it. Your headline cause now needs rewording.", "Polisen ber er att inte kalla det sabotage i något som kan spridas, eftersom de inte har bekräftat det. Er huvudorsak behöver nu formuleras om."], ["The police asked you not to call it sabotage publicly yet.", "Polisen bad er att ännu inte kalla det sabotage offentligt."], { reopen: true }),
              io(["“Someone inside?”", "”Någon på insidan?”"], ["A director asks whether the person behind it could have been someone on the inside. Nobody can rule it in or out, and the question hangs in the air.", "En ledamot frågar om personen bakom kan ha varit någon på insidan. Ingen kan bekräfta eller utesluta det, och frågan blir hängande i luften."], ["A director asked whether an insider could be behind it.", "En ledamot frågade om någon på insidan kunde ligga bakom."])
            ]),
            ir("i6", { chosen: "B" }, ["The side note", "Sidonoteringen"], [
              io(["Budget anyway", "Budget ändå"], ["The CIO quietly gets budget for failover tests anyway, side note or not. It looks as if the framing cost nothing.", "CIO:n får i tysthet budget för tester av övergången ändå, sidonotering eller inte. Det ser ut som att framställningen inte kostade något."], ["The CIO secured budget for failover tests.", "CIO:n fick budget för tester av övergången."]),
              io(["The CIO wants it minuted", "CIO:n vill ha det protokollfört"], ["The CIO tells the board that the side note understates the risk, and asks for that view to be minuted. The report's authors and its owner now disagree on the record.", "CIO:n säger till styrelsen att sidonoteringen underskattar risken och ber att den uppfattningen protokollförs. Rapportens författare och dess ägare är nu oeniga till protokollet."], ["The CIO's disagreement with the report was minuted.", "CIO:ns avvikande mening om rapporten protokollfördes."], { reopen: true }),
              io(["Internal audit takes note", "Internrevisionen noterar"], ["Internal audit adds an independent review of disaster-recovery readiness to next year's plan, citing your side note. Helpful, or a slow-moving problem?", "Internrevisionen lägger till en oberoende granskning av beredskapen för reservmiljön i nästa års plan, med hänvisning till er sidonotering. En hjälp, eller ett problem som växer i det tysta?"], ["Internal audit scheduled a review of disaster-recovery readiness.", "Internrevisionen planerade in en granskning av beredskapen för reservmiljön."])
            ]),
            ir("i7", { chosen: "C" }, ["Owning the recovery", "Att äga återställningen"], [
              io(["Focus is welcomed", "Fokus välkomnas"], ["The board appreciates a report about what you can actually fix. The discussion is practical and short.", "Styrelsen uppskattar en rapport om det ni faktiskt kan åtgärda. Diskussionen är praktisk och kort."], ["The board welcomed the focus on fixable causes.", "Styrelsen välkomnade fokuset på orsaker som går att åtgärda."]),
              io(["The police need a contact", "Polisen behöver en kontakt"], ["The police ask for a named contact and your incident notes. Since the report hands the sabotage to them, nobody has been assigned to help.", "Polisen ber om en namngiven kontaktperson och era incidentanteckningar. Eftersom rapporten lämnar sabotaget åt dem har ingen utsetts att hjälpa till."], ["The police asked for a named contact nobody has been given.", "Polisen bad om en namngiven kontakt som ingen har utsetts till."], { reopen: true }),
              io(["The contractor feels cleared", "Entreprenören känner sig friad"], ["The facilities contractor reads the report as clearing it, and tells facilities so. Nobody meant it that way, but nothing in the report says otherwise.", "Fastighetsentreprenören läser rapporten som att den friar dem, och säger det till fastighetsavdelningen. Ingen menade det så, men inget i rapporten säger emot."], ["The contractor read the report as clearing it.", "Entreprenören läste rapporten som att den friar dem."])
            ]),
            ir("i8", { chosen: "C" }, ["Sabotage left aside", "Sabotaget åt sidan"], [
              io(["The committee approves", "Utskottet godkänner"], ["The audit committee approves the recovery plan with few questions. The sabotage barely comes up.", "Revisionsutskottet godkänner återställningsplanen med få frågor. Sabotaget kommer knappt upp."], ["The audit committee approved the recovery plan.", "Revisionsutskottet godkände återställningsplanen."]),
              io(["The owner quotes you", "Ägaren citerar er"], ["The building owner points to your own report as proof the outage was your failure, not theirs, and rejects any claim against them.", "Fastighetsägaren hänvisar till er egen rapport som bevis på att avbrottet var ert misslyckande, inte deras, och avvisar alla krav mot dem."], ["The building owner used your report to reject any claim.", "Fastighetsägaren använde er rapport för att avvisa alla krav."], { reopen: true }),
              io(["Progress, no details", "Framsteg, inga detaljer"], ["The police say the investigation is “progressing” but share nothing more. It may mean a lot, or very little.", "Polisen säger att utredningen ”går framåt” men delar inget mer. Det kan betyda mycket, eller väldigt lite."], ["The police said the investigation is progressing.", "Polisen sa att utredningen går framåt."])
            ])
          ]
        }),
        facilitator: fac(
          ["Close on honesty: the trigger was external, the outage length was home-made.", "Avsluta med ärlighet: utlösaren var extern, avbrottets längd var självförvållad."],
          ["Both causes owned, with regular failover tests and building systems in security scope.", "Båda orsakerna erkända, med regelbundna tester av övergången och fastighetssystemen inom säkerhetsarbetet."],
          [["Ask: if there had been no saboteur, when would this have failed anyway?", "Fråga: om det inte hade funnits någon sabotör, när hade det här ändå fallerat?"]]
        )
      }
    ],

    resolution: {
      type: "partial",
      text: L([
        "Service returns from the standby site within a day; part of the lost data is recovered from hall A. The police investigation is open, and failover tests are now scheduled twice a year.",
        "Tjänsterna kommer tillbaka från reservplatsen inom ett dygn; en del av de förlorade data återvinns från hall A. Polisutredningen pågår, och tester av övergången är nu schemalagda två gånger om året."
      ])
    },

    debrief: {
      keyLessons: [
        L(["An untested disaster-recovery site is a hypothesis, not a capability.", "En otestad reservplats är en hypotes, inte en förmåga."]),
        L(["Building management systems are part of the attack surface.", "Fastighetssystem är en del av angreppsytan."]),
        L(["Keep the “fault” and “attack” explanations open until evidence decides.", "Håll förklaringarna ”fel” och ”angrepp” öppna tills spåren avgör."]),
        L(["Recovery point objectives must be monitored, not assumed.", "Mål för återställningspunkt måste bevakas, inte förutsättas."])
      ],
      assumptionsVsReality: [
        avr(["Failover is automatic.", "Övergången sker automatiskt."], ["Three hidden problems blocked it.", "Tre dolda problem stoppade den."], "p2"),
        avr(["An equipment failure.", "Ett utrustningsfel."], ["Setpoints were changed remotely.", "Börvärdena ändrades på distans."], "p3"),
        avr(["No data loss.", "Ingen dataförlust."], ["Minutes of transactions were missing.", "Flera minuters transaktioner saknades."], "p4"),
        avr(["Someone got lucky.", "Någon hade tur."], ["A default password was used for weeks.", "Ett standardlösenord användes i flera veckor."], "p5")
      ],
      strengthsToLookFor: [
        L(["Timely failover decision", "Ett beslut om övergång i tid"]),
        L(["Questioning the odd setpoint early", "Att tidigt ifrågasätta det märkliga börvärdet"]),
        L(["Proactive customer communication about data loss", "Proaktiv kommunikation till kunderna om dataförlusten"])
      ],
      commonGaps: [
        L(["Assuming the DR site works", "Att anta att reservplatsen fungerar"]),
        L(["Leaving building systems to facilities alone", "Att lämna fastighetssystemen helt åt fastighetsavdelningen"]),
        L(["Blaming only the external cause", "Att enbart skylla på den externa orsaken"])
      ],
      suggestedActions: [
        act(["Test failover end-to-end twice a year.", "Testa övergången från början till slut två gånger om året."], "cio", "high"),
        act(["Take building systems off the internet and into security monitoring.", "Ta bort fastighetssystemen från internet och in i säkerhetsövervakningen."], "ciso", "high"),
        act(["Monitor replication lag and licence expiry with alerts.", "Bevaka eftersläpning i replikeringen och licenser som går ut, med larm."], "itOps", "high"),
        act(["Add security clauses for remote access to facilities contracts.", "Lägg till säkerhetsklausuler om fjärråtkomst i fastighetsavtalen."], "supplierManager", "medium"),
        act(["Document every dependency the standby site needs.", "Dokumentera varje beroende som reservplatsen behöver."], "itOps", "medium")
      ]
    }
  });
})();
