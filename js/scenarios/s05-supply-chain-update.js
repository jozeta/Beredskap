/*
 * s05-supply-chain-update.js — "Trusted Update, Untrusted Code" (archetype D).
 *
 * A vendor's signed update is followed by EDR alerts → it is on every host that
 * took the update → the vendor denies (misleading) → a national CSIRT advisory
 * confirms the vendor's build system was compromised → your network was used to
 * pivot into a customer → removing the agent breaks operations → the customer
 * and the regulator take the lead → a second-stage payload is found → even
 * older versions were tainted → you cannot easily replace the vendor.
 *
 * Ground truth: the vendor's build pipeline was compromised months ago; a
 * dormant loader was inserted into signed releases and activated with 7.4.2.
 */
(function () {
  "use strict";

  const BK = window.BK;
  const { L, q, ch, inj, dec, fac, act, avr, kpi, line, pb, ir, io } = BK.scenarios.h;

  BK.scenarios.register({
    id: "s05-supply-chain-update",
    version: 1,
    category: "supply-chain",
    archetype: "third-party-origin",
    emblem: "supply-chain",
    title: L(["Trusted Update, Untrusted Code", "Betrodd uppdatering, opålitlig kod"]),
    summary: L([
      "A routine weekend update from a trusted vendor sets off alerts on Monday morning. The vendor says it is a false positive. The truth arrives from outside — and it is worse than anyone wanted.",
      "En rutinmässig helguppdatering från en betrodd leverantör utlöser larm på måndagsmorgonen. Leverantören säger att det är ett falsklarm. Sanningen kommer utifrån – och den är värre än någon önskade."
    ]),
    learningObjectives: [
      { id: "lo1", text: L(["Weigh a vendor's assurances against your own evidence", "Väga en leverantörs försäkringar mot era egna spår"]), teaser: L(["Trusting others, checking yourself", "Att lita på andra och kontrollera själv"]) },
      { id: "lo2", text: L(["Contain compromised trusted software across the estate", "Begränsa komprometterad betrodd programvara i hela miljön"]), teaser: L(["When the familiar becomes uncertain", "När det välbekanta blir osäkert"]) },
      { id: "lo3", text: L(["Manage obligations to customers you may have exposed", "Hantera skyldigheter mot kunder som ni kan ha exponerat"]), teaser: L(["Duties to those who depend on you", "Ansvaret mot dem som är beroende av er"]) },
      { id: "lo4", text: L(["Decide under dependency on a single critical supplier", "Fatta beslut när ni är beroende av en enda kritisk leverantör"]), teaser: L(["Depending on one partner", "Att vara beroende av en enda partner"]) }
    ],
    mitre: ["T1195.002", "T1554", "T1072", "T1071", "T1199", "T1003", "T1021"],
    frameworks: {
      nistCsf: ["GV.SC", "ID.RA", "ID.AM", "DE.CM", "DE.AE", "RS.MA", "RS.AN", "RS.MI", "RS.CO", "RC.RP"],
      iso27001: ["A.5.5", "A.5.6", "A.5.7", "A.5.19", "A.5.20", "A.5.21", "A.5.22", "A.5.24", "A.5.26", "A.8.7", "A.8.32"]
    },
    minStages: 4,
    maxStages: 9,
    constraints: { startWindow: "monday-morning", sectors: ["technology", "logistics", "manufacturing", "finance", "public"] },
    actor: { types: ["state", "unknown"], motivation: L(["Long-term access to downstream customers of a software vendor", "Långsiktig åtkomst till programvaruleverantörens kunder i ledet"]), capability: "high" },
    variables: {
      hostsWithAgent: { min: 120, max: 6000, step: 10, scaleBy: "size" },
      beaconing: { min: 12, max: 300, scaleBy: "size" },
      secondStage: { min: 3, max: 40, scaleBy: "size" },
      replaceMonths: { min: 9, max: 18 }
    },
    roles: ["incidentCommander", "ciso", "cio", "socLead", "itOps", "networkLead", "supplierManager", "serviceOwner", "legal", "comms", "ceo"],

    groundTruth: {
      rootCause: L([
        "Months ago an advanced actor compromised the build pipeline of {{supplier.vendor}} and inserted a dormant loader into signed releases. Version 7.4.2 activated it. On selected victims the loader fetched a second stage that harvested credentials; in your network it used a trusted connection to reach a customer.",
        "För flera månader sedan komprometterade en avancerad aktör byggmiljön hos {{supplier.vendor}} och lade in en vilande laddare i signerade versioner. Version 7.4.2 aktiverade den. Hos utvalda offer hämtade laddaren ett andra steg som samlade in inloggningsuppgifter; i ert nätverk använde den en betrodd förbindelse för att nå en kund."
      ]),
      attackerTimeline: [
        { at: -172800, text: L(["Vendor build pipeline compromised.", "Leverantörens byggmiljö komprometteras."]) },
        { at: -129600, text: L(["Dormant loader first shipped in a signed release (7.3.8).", "Den vilande laddaren levereras första gången i en signerad version (7.3.8)."]) },
        { at: -720, text: L(["Version 7.4.2 pushed by auto-update; loader activates.", "Version 7.4.2 skickas ut via automatisk uppdatering; laddaren aktiveras."]) },
        { at: -300, text: L(["Beaconing to command-and-control begins.", "Anrop till styrservern börjar."]) },
        { at: 900, text: L(["Second stage deployed on selected hosts; credentials harvested.", "Andra steget installeras på utvalda datorer; inloggningsuppgifter samlas in."]) },
        { at: 1200, text: L(["Trusted connection used to reach a customer's network.", "En betrodd förbindelse används för att nå en kunds nätverk."]) }
      ]
    },

    hiddenFacts: [
      { id: "hf-build", revealStage: "p3", text: L(["The vendor's build system was compromised; the signed update itself carries the malware.", "Leverantörens byggmiljö var komprometterad; den signerade uppdateringen bär själv på skadekoden."]) },
      { id: "hf-pivot", revealStage: "p4", text: L(["The attacker used your trusted connection to reach a customer's network.", "Angriparen använde er betrodda förbindelse för att nå en kunds nätverk."]) },
      { id: "hf-second", revealStage: "p7", text: L(["A second-stage credential stealer runs on {{num.secondStage}} hosts.", "Ett andra steg som stjäl inloggningsuppgifter körs på {{num.secondStage}} datorer."]) },
      { id: "hf-earlier", revealStage: "p8", text: L(["Earlier versions back to 7.3.8 also contained the dormant loader.", "Även tidigare versioner tillbaka till 7.3.8 innehöll den vilande laddaren."]) }
    ],

    stages: [
      {
        id: "p1",
        mandatory: true,
        clock: 0,
        title: L(["Monday morning alerts", "Larm på måndagsmorgonen"]),
        narrative: L([
          "{{time.T+0|day|cap}}, {{time.T+0|clock}}. Over the weekend {{supplier.vendor}} pushed version 7.4.2 of its IT-management agent, as it does every month. The agent runs on almost every computer you own and is trusted completely.\n\nThis morning the {{env.edr}} console is filling with alerts that all point at the agent's process. The update is properly signed by the vendor. Blocking it would also switch off patching and remote support everywhere.",
          "{{time.T+0|day|cap}}, klockan {{time.T+0|clock}}. Under helgen skickade {{supplier.vendor}} ut version 7.4.2 av sin agent för IT-förvaltning, som de gör varje månad. Agenten körs på nästan varje dator ni har och är helt betrodd.\n\nI morse fylls {{env.edr}}-konsolen av larm som alla pekar på agentens process. Uppdateringen är korrekt signerad av leverantören. Att blockera den skulle också stänga av patchning och fjärrsupport överallt."
        ]),
        injects: [
          inj("i1-1", 0, "edrAlert", "edr", "high", "confirmed", [
            "The management agent (version 7.4.2, validly signed) launched a script interpreter and connected to {{asset.c2Domain}}. Seen on {{num.beaconing}} hosts so far.",
            "Förvaltningsagenten (version 7.4.2, giltigt signerad) startade en skripttolk och anslöt till {{asset.c2Domain}}. Hittills sett på {{num.beaconing}} datorer."
          ], { headline: ["{{env.edrAlert|cap}}: signed agent behaving unusually", "{{env.edrAlert|cap}}: signerad agent beter sig ovanligt"], tests: ["lo2"] }),
          inj("i1-2", 30, "chat", "person.itOps", "medium", "unverified", [
            "“This agent does inventory and patching on every machine. If we block it, we lose patching and remote support for {{num.hostsWithAgent}} computers.”",
            "”Den här agenten sköter inventering och patchning på varje dator. Om vi blockerar den förlorar vi patchning och fjärrsupport för {{num.hostsWithAgent}} datorer.”"
          ], { tests: ["lo4"] }),
          inj("i1-3", 45, "networkEvidence", "itOps", "medium", "confirmed", [
            "{{asset.c2Domain}} was registered three weeks ago and resolves to a cloud host. No other customer of yours has traffic to it.",
            "{{asset.c2Domain}} registrerades för tre veckor sedan och pekar på en molnserver. Ingen annan del av er verksamhet har trafik dit."
          ], { optional: true, tests: ["lo1"] })
        ],
        charts: [{
          id: "c1-alerts", type: "line", markers: "injects",
          title: L(["Agent alerts per 15 minutes", "Agentlarm per kvart"]), unit: L(["alerts", "larm"]),
          data: line(["Alerts", "Larm"], -240, 60, 15, (x, ctx) => (x < -300 ? 0 : Math.max(0, (ctx.vars.beaconing / 6) * (1 - Math.exp(-(x + 300) / 120)) + ctx.rng.int(-3, 3))))
        }],
        questions: {
          technical: [
            q("Can you block the destination without disabling the agent?", "Kan ni blockera mottagaren utan att stänga av agenten?", ["networkLead", "socLead"]),
            q("What can the agent do on a machine — and therefore what can an attacker?", "Vad kan agenten göra på en dator – och därmed en angripare?", ["itOps", "ciso"]),
            q("How do you check whether the update itself is what changed?", "Hur kontrollerar ni om det är själva uppdateringen som har förändrats?", ["socLead", "itOps"])
          ],
          executive: [
            q("Who contacts the vendor, and what do you ask for?", "Vem kontaktar leverantören, och vad ber ni om?", ["supplierManager", "ciso"]),
            q("What does losing the agent mean for the business today?", "Vad innebär det för verksamheten i dag att förlora agenten?", ["cio", "serviceOwner"]),
            q("Do you trust a signed update by default?", "Litar ni på en signerad uppdatering som utgångspunkt?", ["ciso", "cio"])
          ]
        },
        challenges: [ch("The agent is the tool you would normally use to fix this kind of problem.", "Agenten är det verktyg ni normalt skulle använda för att lösa den här typen av problem.")],
        decision: dec("d1", "incidentCommander", ["What do you do first?", "Vad gör ni först?"], [
          ["Block the destination domain at the firewall and isolate the hosts that alerted.", "Blockera domänen i brandväggen och isolera de datorer som larmat."],
          ["Stop the agent service on every machine now.", "Stoppa agenttjänsten på alla datorer nu."],
          ["Ask the vendor and wait for their analysis.", "Fråga leverantören och invänta deras analys."]
        ], {
          knowns: [["The signed agent contacts a three-week-old domain.", "Den signerade agenten kontaktar en tre veckor gammal domän."]],
          uncertainties: [["Whether the update or something else is responsible.", "Om det är uppdateringen eller något annat som ligger bakom."]],
          tradeoffs: {
            operational: ["Stopping the agent removes patching and remote support.", "Att stoppa agenten tar bort patchning och fjärrsupport."],
            security: ["Waiting lets the agent keep talking to the attacker.", "Att vänta låter agenten fortsätta prata med angriparen."],
            legal: ["Your contract may limit what you can do to the vendor's software.", "Ert avtal kan begränsa vad ni får göra med leverantörens programvara."],
            reputational: ["Overreacting to a vendor false positive damages the relationship.", "Att överreagera på ett falsklarm skadar leverantörsrelationen."]
          },
          evaluation: [["Contains based on own evidence without waiting for the vendor", "Begränsar utifrån egna spår utan att vänta på leverantören"]],
          interrupts: [
            ir("i1", { chosen: "C" }, ["Waiting on the vendor", "I väntan på leverantören"], [
              io(["A reassuring first reply", "Ett lugnande första svar"], ["The vendor's first-line support calls back within half an hour: it “looks like a known issue” and they will confirm later today. Several people in the room visibly relax.", "Leverantörens första linjens support ringer tillbaka inom en halvtimme: det ”ser ut som ett känt problem” och de bekräftar senare i dag. Flera i rummet slappnar synbart av."], ["The vendor's first-line support called it a likely known issue.", "Leverantörens första linjens support kallade det ett troligen känt problem."]),
              io(["The alerts double", "Larmen fördubblas"], ["While you wait, the number of hosts calling out to {{asset.c2Domain}} doubles. The vendor has not replied, and the SOC asks how much longer the room intends to watch.", "Medan ni väntar fördubblas antalet datorer som anropar {{asset.c2Domain}}. Leverantören har inte svarat, och SOC frågar hur länge till rummet tänker titta på."], ["The alert count doubled while you waited for the vendor.", "Antalet larm fördubblades medan ni väntade på leverantören."], { reopen: true }),
              io(["The case is reassigned", "Ärendet flyttas"], ["The vendor's portal shows your case moved to another team, with a request for “more diagnostic data”. Nobody can say whether that means they take it seriously or are just following procedure.", "Leverantörens portal visar att ert ärende har flyttats till ett annat team, med en begäran om ”mer diagnostikdata”. Ingen kan säga om det betyder att de tar det på allvar eller bara följer rutinen."], ["The vendor moved your case to another team and asked for more data.", "Leverantören flyttade ert ärende till ett annat team och bad om mer data."])
            ]),
            ir("i2", { notChosen: "C" }, ["Acting without the vendor", "Att agera utan leverantören"], [
              io(["It goes quiet", "Det blir tyst"], ["Within minutes, nothing in your network reaches {{asset.c2Domain}} any more. The SOC cannot tell whether you cut the agent off or whether it simply stopped trying.", "Inom några minuter når ingenting i ert nätverk {{asset.c2Domain}} längre. SOC kan inte avgöra om ni stängde ute agenten eller om den helt enkelt slutade försöka."], ["Calls to the domain stopped after your action; nobody knows why.", "Anropen till domänen upphörde efter er åtgärd; ingen vet varför."]),
              io(["Laptops outside the office", "Datorer utanför kontoret"], ["IT operations reports that laptops at home and on the road were not covered by what you just did. Several of them are still calling out right now.", "IT-driften rapporterar att bärbara datorer hemma och på resa inte omfattades av det ni just gjorde. Flera av dem anropar ut just nu."], ["Laptops off the office network were not covered by your first action.", "Bärbara datorer utanför kontorsnätet omfattades inte av er första åtgärd."], { reopen: true }),
              io(["The vendor objects", "Leverantören protesterar"], ["The vendor's account manager writes, copying your CIO: acting against their agent without consulting them is “premature and outside normal practice”. They ask you to reverse it.", "Leverantörens kundansvarige skriver, med er CIO på kopia: att ingripa mot deras agent utan att rådfråga dem är ”förhastat och utanför normal praxis”. De ber er att ta tillbaka det."], ["The vendor has formally objected to your action against its agent.", "Leverantören har formellt protesterat mot er åtgärd mot dess agent."])
            ]),
            ir("i3", { chosen: "A" }, ["The block in place", "Blockeringen på plats"], [
              io(["The firewall holds", "Brandväggen håller"], ["The firewall logs show every attempt to reach {{asset.c2Domain}} being dropped. The network team calls it contained and asks whether the isolated machines can go back on the network by lunch.", "Brandväggsloggarna visar att varje försök att nå {{asset.c2Domain}} stoppas. Nätverksteamet kallar det begränsat och frågar om de isolerade datorerna kan kopplas in igen till lunch."], ["The firewall is dropping every attempt to reach the domain.", "Brandväggen stoppar varje försök att nå domänen."]),
              io(["A shared address", "En delad adress"], ["To be safe, the network team also blocked the address behind the domain. It is a shared cloud address, and a service your finance team uses sits behind it too. Today's payment file cannot be sent.", "För säkerhets skull blockerade nätverksteamet även adressen bakom domänen. Det är en delad molnadress, och en tjänst som ekonomiavdelningen använder ligger också bakom den. Dagens betalfil kan inte skickas."], ["Blocking the address also cut finance off from a service it uses.", "Blockeringen av adressen stängde också ute ekonomi från en tjänst de använder."], { reopen: true }),
              io(["A second name", "Ett andra namn"], ["Just before isolation, a few of the alerting machines looked up a second, unfamiliar domain. The SOC cannot tell whether it is related or just noise.", "Strax före isoleringen slog några av de larmande datorerna upp ytterligare en okänd domän. SOC kan inte avgöra om den hänger ihop med detta eller bara är brus."], ["Some alerting machines looked up a second unfamiliar domain before isolation.", "Några larmande datorer slog upp en andra okänd domän före isoleringen."])
            ]),
            ir("i4", { chosen: "A" }, ["Machines in isolation", "Datorer i isolering"], [
              io(["A server on the list", "En server på listan"], ["One of the alerting machines is not a laptop but a server behind a customer-facing service. Isolating it has taken that service offline, and its owner wants it back within the hour.", "En av de larmande datorerna är ingen bärbar dator utan en server bakom en kundnära tjänst. Isoleringen har tagit ner tjänsten, och dess ägare vill ha tillbaka den inom en timme."], ["Isolating an alerting server took a customer-facing service offline.", "Isoleringen av en larmande server tog ner en kundnära tjänst."], { reopen: true }),
              io(["Ready for analysis", "Redo för analys"], ["Because the alerting machines were isolated rather than wiped, the SOC can examine them at leisure. The analysts are pleased: nothing has been lost.", "Eftersom de larmande datorerna isolerades i stället för att raderas kan SOC undersöka dem i lugn och ro. Analytikerna är nöjda: ingenting har gått förlorat."], ["The isolated machines are preserved and available for analysis.", "De isolerade datorerna är bevarade och tillgängliga för analys."]),
              io(["Back online by phone", "Uppkopplade via mobilen"], ["Two users whose laptops were isolated, told nothing about why, connected through their phones' hotspots to keep working. Nobody knows whether the agent called out from there.", "Två användare vars datorer isolerades, utan att få veta varför, kopplade upp sig via mobilen för att kunna fortsätta arbeta. Ingen vet om agenten anropade ut därifrån."], ["Two isolated users reconnected through their phones' hotspots.", "Två isolerade användare kopplade upp sig via mobilens surfzon."])
            ]),
            ir("i5", { chosen: "B" }, ["The stop command", "Stoppkommandot"], [
              io(["It starts again", "Den startar igen"], ["On some machines the agent's own watchdog service restarted it within minutes of being stopped. IT operations cannot yet say how many.", "På en del datorer startade agentens egen övervakningstjänst om den inom några minuter efter stoppet. IT-driften kan ännu inte säga hur många."], ["The agent restarted itself on some machines after being stopped.", "Agenten startade om sig själv på en del datorer efter stoppet."], { reopen: true }),
              io(["Flat lines", "Platta kurvor"], ["Every machine that could be reached reports the agent stopped, and the alert stream goes flat. The CIO asks how quickly it can be switched back on if this turns out to be nothing.", "Varje dator som gick att nå rapporterar att agenten är stoppad, och larmflödet planar ut. CIO:n frågar hur snabbt den kan slås på igen om det visar sig vara ingenting."], ["The agent is stopped on every reachable machine; alerts went flat.", "Agenten är stoppad på varje nåbar dator; larmen planade ut."]),
              io(["Stopped by itself", "Stoppad av sig själv"], ["IT operations admits the stop was sent through the agent's own console. Nobody can say whether the agent did what it was told, or only reported that it did.", "IT-driften medger att stoppet skickades via agentens egen konsol. Ingen kan säga om agenten gjorde det den blev tillsagd, eller bara rapporterade att den gjorde det."], ["The stop command was sent through the agent's own console.", "Stoppkommandot skickades via agentens egen konsol."])
            ]),
            ir("i6", { chosen: "B" }, ["A business without the agent", "En verksamhet utan agenten"], [
              io(["A site without IT", "Ett kontor utan IT"], ["A branch office with no IT staff of its own reports a broken machine that would normally be fixed remotely. Now someone has to drive there, three hours each way.", "Ett lokalkontor utan egen IT-personal rapporterar en trasig dator som normalt hade lagats på distans. Nu måste någon åka dit, tre timmar enkel resa."], ["A remote site is waiting for an on-site visit to fix a machine.", "Ett lokalkontor väntar på ett besök på plats för att laga en dator."]),
              io(["A release on hold", "En lansering på vänt"], ["A business unit planned a release tonight that the agent was supposed to roll out. The unit's head goes to the CEO and asks for the agent back for one night only.", "En verksamhet hade planerat en lansering i kväll som agenten skulle rulla ut. Verksamhetens chef går till vd och ber att få tillbaka agenten bara för en natt."], ["A planned business release was postponed because the agent was stopped.", "En planerad lansering sköts upp eftersom agenten stoppades."], { reopen: true }),
              io(["Nobody notices", "Ingen märker något"], ["The help desk braced for chaos and gets a calm morning: most users have not noticed anything. Some in the room take it as a sign the agent can stay off as long as needed.", "Servicedesken väntade sig kaos men får en lugn förmiddag: de flesta användare har inte märkt något. Några i rummet ser det som ett tecken på att agenten kan vara avstängd hur länge som helst."], ["Most users have not noticed the agent being stopped, so far.", "De flesta användare har hittills inte märkt att agenten stoppats."])
            ]),
            ir("i7", { chosen: "C" }, ["What the vendor asks for", "Det leverantören ber om"], [
              io(["Let us in", "Släpp in oss"], ["The vendor's support asks for remote access to one of the alerting machines to investigate, through the agent itself. IT operations is ready to say yes.", "Leverantörens support ber om fjärråtkomst till en av de larmande datorerna för att undersöka den, via agenten själv. IT-driften är redo att säga ja."], ["The vendor has asked for remote access to an alerting machine.", "Leverantören har bett om fjärråtkomst till en larmande dator."]),
              io(["Touch nothing", "Rör ingenting"], ["The vendor asks you not to change anything on the alerting machines so it can see them “as they are”. The SOC points out that this also means letting them keep calling out.", "Leverantören ber er att inte ändra något på de larmande datorerna så att den kan se dem ”som de är”. SOC påpekar att det också innebär att de får fortsätta anropa ut."], ["The vendor asked you to leave the alerting machines untouched.", "Leverantören bad er att lämna de larmande datorerna orörda."], { reopen: true }),
              io(["All green", "Allt grönt"], ["The vendor's public status page shows all systems normal and says nothing about the new version. Several people in the room take that as confirmation it is nothing.", "Leverantörens publika statussida visar att allt fungerar normalt och säger ingenting om den nya versionen. Flera i rummet tar det som en bekräftelse på att det inte är något."], ["The vendor's status page shows nothing unusual.", "Leverantörens statussida visar inget ovanligt."])
            ]),
            ir("i8", { chosen: "C" }, ["Meanwhile, inside", "Under tiden, internt"], [
              io(["Someone acts anyway", "Någon agerar ändå"], ["While the room waits, a network engineer, on their own initiative, blocks {{asset.c2Domain}} in one office's firewall. Calls out from that office stop. Nobody authorised it.", "Medan rummet väntar blockerar en nätverkstekniker på eget initiativ {{asset.c2Domain}} i ett kontors brandvägg. Anropen från det kontoret upphör. Ingen har godkänt det."], ["A network engineer blocked the domain at one office without approval.", "En nätverkstekniker blockerade domänen på ett kontor utan godkännande."], { reopen: true }),
              io(["A known issue", "Ett känt problem"], ["Users report slow machines and a black window flashing at login. The help desk is telling them it is a known update issue, repeating the vendor's words.", "Användare rapporterar sega datorer och ett svart fönster som blinkar till vid inloggning. Servicedesken säger till dem att det är ett känt uppdateringsproblem och upprepar leverantörens ord."], ["The help desk is telling users it is a known update issue.", "Servicedesken säger till användarna att det är ett känt uppdateringsproblem."]),
              io(["Data ageing out", "Data som rensas bort"], ["The SOC notices that the {{env.edr}} console keeps detailed process data only for a limited time, and the earliest alerts will soon age out. Keeping them needs extra storage, approved now.", "SOC märker att {{env.edr}}-konsolen bara sparar detaljerad processdata en begränsad tid, och de tidigaste larmen rensas snart bort. Att behålla dem kräver extra lagring, godkänd nu."], ["Detailed data from the earliest alerts is close to ageing out.", "Detaljerad data från de tidigaste larmen är nära att rensas bort."])
            ])
          ],
          pushback: {
            A: [
              pb(["More hosts alert", "Fler datorer larmar"], ["Since the isolation, new hosts keep appearing in the alert list, and each one you isolate is someone who cannot work. Your rule was “hosts that alerted”. Do you keep isolating one by one, chasing the alerts, or widen the containment before you know how far this goes?", "Sedan isoleringen dyker nya datorer hela tiden upp i larmlistan, och varje dator ni isolerar är någon som inte kan arbeta. Er regel var ”datorer som larmat”. Fortsätter ni isolera en i taget och jaga larmen, eller vidgar ni begränsningen innan ni vet hur långt det sträcker sig?"]),
              pb(["A team that cannot work", "Ett team som inte kan arbeta"], ["Several isolated laptops belong to a customer-facing team, and their manager calls: is this a drill? Nobody can serve customers this morning. Do you release some machines on business grounds, knowing they alerted?", "Flera av de isolerade datorerna tillhör ett kundnära team, och deras chef ringer: är det här en övning? Ingen kan ta hand om kunderna i förmiddag. Släpper ni några datorer av verksamhetsskäl, trots att de har larmat?"]),
              pb(["Blind to what it does", "Blinda för vad den gör"], ["The SOC lead points out that the block and the isolation also stopped you seeing what the agent was trying to do. Analysts want one alerting host reconnected under observation. Do you let a suspect machine talk to the attacker again to learn more?", "SOC-chefen påpekar att blockeringen och isoleringen också hindrar er från att se vad agenten försökte göra. Analytikerna vill koppla upp en larmande dator igen under bevakning. Låter ni en misstänkt dator prata med angriparen igen för att lära er mer?"])
            ],
            B: [
              pb(["Patching stops tonight", "Patchningen stannar i natt"], ["The help desk queue has doubled within an hour: nobody can be helped remotely, and tonight's scheduled security patches will not install anywhere. Do you accept a weaker estate to stop a threat you have not yet confirmed?", "Kön i servicedesken har fördubblats på en timme: ingen kan få hjälp på distans, och nattens planerade säkerhetspatchar installeras ingenstans. Accepterar ni en svagare miljö för att stoppa ett hot som ni ännu inte har bekräftat?"]),
              pb(["Machines you did not reach", "Datorer ni inte nådde"], ["IT operations reports that the stop command did not reach laptops that are off the network, at home or travelling. Those machines still run the agent and will until someone touches them. How do you find and deal with the ones you missed?", "IT-driften rapporterar att stoppkommandot inte nådde bärbara datorer som är utanför nätverket, hemma eller på resa. De datorerna kör fortfarande agenten och gör det tills någon tar hand om dem. Hur hittar och hanterar ni dem ni missade?"]),
              pb(["The vendor notices", "Leverantören märker det"], ["The vendor's account manager calls: their console shows your agents dropping offline across the estate, and they warn that tampering with the agent may void support under the contract. Do you explain your suspicion to them, or keep them in the dark?", "Leverantörens kundansvarige ringer: deras konsol visar att era agenter går offline i hela miljön, och de varnar för att ingrepp i agenten kan upphäva supporten enligt avtalet. Förklarar ni er misstanke för dem, eller håller ni dem ovetande?"])
            ],
            C: [
              pb(["Four business hours", "Fyra arbetstimmar"], ["The vendor's portal replies automatically: priority cases are answered within four business hours. Meanwhile the alert count keeps rising. How long are you prepared to let a suspicious agent keep talking out while you wait?", "Leverantörens portal svarar automatiskt: prioriterade ärenden besvaras inom fyra arbetstimmar. Under tiden fortsätter antalet larm att öka. Hur länge är ni beredda att låta en misstänkt agent fortsätta anropa ut medan ni väntar?"]),
              pb(["Minute the decision", "Protokollför beslutet"], ["Your SOC lead says in front of everyone that waiting means watching an attack in progress, and asks for the decision and the name behind it to be minuted. Who in this room owns the wait if it goes wrong?", "Er SOC-chef säger inför alla att väntan innebär att se på medan ett angrepp pågår, och ber att beslutet och namnet bakom det ska protokollföras. Vem i rummet äger väntan om det går fel?"]),
              pb(["They see a different picture", "De ser en annan bild"], ["The vendor's support only sees its own telemetry, not your {{env.edr}} alerts. Unless you send them your evidence, they will analyse a different picture, and sharing your logs with a third party needs approval. Do you hand over your evidence, and what do you do while they look?", "Leverantörens support ser bara sin egen telemetri, inte era larm i {{env.edr}}. Om ni inte skickar era spår analyserar de en annan bild, och att dela loggar med en tredje part kräver godkännande. Lämnar ni över era spår, och vad gör ni medan de tittar?"])
            ]
          }
        }),
        facilitator: fac(
          ["Trust is the theme. The group should feel the pull to wait for the vendor.", "Förtroende är temat. Gruppen ska känna dragningen att vänta på leverantören."],
          ["Domain blocked, alerting hosts isolated, vendor contacted — without waiting for the vendor's answer.", "Domänen blockerad, larmande datorer isolerade och leverantören kontaktad – utan att vänta på leverantörens svar."],
          [["Ask: what evidence would the vendor need to convince you it is safe?", "Fråga: vilka bevis skulle leverantören behöva för att övertyga er om att det är säkert?"]]
        )
      },
      {
        id: "p2",
        mandatory: true,
        clock: 120,
        title: L(["“A false positive”", "”Ett falsklarm”"]),
        twist: L(["It is on every machine that took the update — and the vendor says you are wrong.", "Det finns på varje dator som tog emot uppdateringen – och leverantören säger att ni har fel."]),
        twistKind: "scope",
        branches: [
          { when: { decision: "d1", option: "B" }, narrativeAppend: { en: "Because the agent was stopped on every machine, overnight patching and the help desk's remote support stopped with it.", sv: "Eftersom agenten stoppades på varje dator upphörde även nattens uppdateringar och servicedeskens fjärrsupport." } }
        ],
        assumptionChallenged: L(["A handful of hosts are affected.", "Ett fåtal datorer är drabbade."]),
        narrative: L([
          "{{time.T+120|clock}}. The SOC has spent two hours checking every machine that took the weekend's update, comparing files with the previous version.\n\nThe vendor's support team has also replied to your ticket, quickly and confidently. Their answer and your own findings do not agree, and the room has to decide whom to believe.",
          "Klockan {{time.T+120|clock}}. SOC har ägnat två timmar åt att kontrollera varje dator som tog emot helgens uppdatering och jämfört filerna med föregående version.\n\nLeverantörens support har också svarat på ert ärende, snabbt och självsäkert. Deras svar och era egna fynd stämmer inte överens, och rummet måste avgöra vem det ska tro på."
        ]),
        injects: [
          inj("i2-1", 120, "forensicFinding", "soc", "high", "confirmed", [
            "Every host with version 7.4.2 contains the same extra component. Only some have started beaconing, but all have it. Hosts still on 7.4.1 are clean of this component.",
            "Varje dator med version 7.4.2 innehåller samma extra komponent. Bara en del har börjat anropa ut, men alla har den. Datorer som fortfarande har 7.4.1 saknar komponenten."
          ], { tests: ["lo1", "lo2"] }),
          inj("i2-2", 140, "email", "vendor", "medium", "misleading", [
            "{{supplier.vendor}} support: “Our builds are signed and scanned. This is a known false positive with some EDR products after our new telemetry feature. No action is required. Please do not remove the agent.”",
            "{{supplier.vendor}} support: ”Våra versioner är signerade och genomsökta. Det här är ett känt falsklarm hos vissa EDR-produkter efter vår nya telemetrifunktion. Ingen åtgärd krävs. Ta inte bort agenten.”"
          ], { headline: ["Re: Case 88213", "Sv: Ärende 88213"], facilitatorNote: ["Misleading in good faith: the vendor does not yet know it has been compromised. Note whether the group lets the reassurance override its own evidence.", "Vilseledande i god tro: leverantören vet ännu inte att den har blivit komprometterad. Notera om gruppen låter beskedet väga tyngre än de egna spåren."], tests: ["lo1"] })
        ],
        charts: [{
          id: "c2-versions", type: "donut",
          title: L(["Agent versions in your estate", "Agentversioner i er miljö"]),
          data: (ctx) => {
            const total = ctx.vars.hostsWithAgent;
            const v742 = Math.round(total * 0.82);
            return { segments: [
              { id: "742", label: L(["7.4.2 (extra component)", "7.4.2 (extra komponent)"]), value: v742 },
              { id: "741", label: L(["7.4.1", "7.4.1"]), value: Math.round(total * 0.15) },
              { id: "old", label: L(["Older", "Äldre"]), value: total - v742 - Math.round(total * 0.15) }
            ] };
          }
        }],
        questions: {
          technical: [
            q("What does an extra component on every 7.4.2 host prove, and what doesn't it?", "Vad bevisar en extra komponent på varje dator med 7.4.2, och vad bevisar den inte?", ["socLead", "ciso"]),
            q("Can you stop further updates from the vendor reaching your machines?", "Kan ni stoppa att fler uppdateringar från leverantören når era datorer?", ["itOps", "networkLead"]),
            q("Does your first containment cover hosts that have not beaconed yet?", "Täcker er första begränsning de datorer som ännu inte har anropat ut?", ["socLead"], "d1")
          ],
          executive: [
            q("Whose word counts more: your SOC's or the vendor's?", "Vems ord väger tyngst: er SOC:s eller leverantörens?", ["ciso", "cio"]),
            q("Who else should hear about this — other customers, the national CSIRT?", "Vem mer bör få veta – andra kunder, den nationella CSIRT-enheten?", ["ciso", "legal"]),
            q("Knowing it is everywhere, would you still act as you did this morning?", "När ni vet att det finns överallt – skulle ni fortfarande agera som i morse?", ["incidentCommander"], "d1")
          ]
        },
        challenges: [ch("The vendor's account manager is a long-standing, trusted contact.", "Leverantörens kundansvarige är en långvarig och betrodd kontakt.")],
        decision: dec("d2", "ciso", ["How do you respond to the vendor's denial?", "Hur bemöter ni leverantörens förnekande?"], [
          ["Act on your own evidence: block the agent's network access everywhere and report to {{reg.csirt}}.", "Agera på era egna spår: blockera agentens nätverksåtkomst överallt och rapportera till {{reg.csirt}}."],
          ["Escalate to the vendor's security team and wait for their answer before wider action.", "Eskalera till leverantörens säkerhetsteam och invänta deras svar före bredare åtgärder."],
          ["Accept the vendor's explanation and tune the EDR rule.", "Godta leverantörens förklaring och justera EDR-regeln."]
        ], {
          knowns: [["Every 7.4.2 host has the same extra component.", "Varje dator med 7.4.2 har samma extra komponent."]],
          uncertainties: [["Whether the vendor knows more than it says.", "Om leverantören vet mer än den säger."]],
          tradeoffs: {
            operational: ["Blocking the agent everywhere stops management of the estate.", "Att blockera agenten överallt stoppar förvaltningen av miljön."],
            security: ["Tuning the rule would blind you to the attack.", "Att justera regeln skulle göra er blinda för angreppet."],
            legal: ["Reporting may be required under {{reg.nis2}}.", "Rapportering kan krävas enligt {{reg.nis2}}."],
            reputational: ["Being wrong about a vendor is recoverable; being wrong about an attack is not.", "Att ha fel om en leverantör går att reparera; att ha fel om ett angrepp gör det inte."]
          },
          evaluation: [["Trusts own evidence over reassurance", "Litar mer på egna spår än på lugnande besked"], ["Shares with the national CSIRT early", "Delar information med den nationella CSIRT-enheten tidigt"]],
          interrupts: [
            ir("i1", { chosen: "A" }, ["Standing on your evidence", "Att stå på egna spår"], [
              io(["No new beaconing", "Inga nya anrop"], ["Since the block, no new host has been seen calling out. Senior managers start asking whether the problem is solved and when the agent can be switched back on.", "Sedan blockeringen har ingen ny dator setts anropa ut. Ledningen börjar fråga om problemet är löst och när agenten kan slås på igen."], ["No new beaconing has been seen since the block.", "Inga nya anrop har setts sedan blockeringen."]),
              io(["Support “under review”", "Supporten ”ses över”"], ["The vendor's account team writes that blocking the agent breaches the terms of use and that your support is “under review”. Operations asks whether you are prepared to run without vendor support.", "Leverantörens kundteam skriver att blockeringen av agenten bryter mot användarvillkoren och att er support ”ses över”. Driften frågar om ni är beredda att klara er utan leverantörens support."], ["The vendor says your support is under review because of the block.", "Leverantören säger att er support ses över på grund av blockeringen."], { reopen: true }),
              io(["The CSIRT wants a sample", "CSIRT vill ha ett prov"], ["{{reg.csirt|cap}} thanks you for the report and asks for a sample of the extra component. They will not say whether anyone else has reported anything similar.", "{{reg.csirt|cap}} tackar för rapporten och ber om ett prov på den extra komponenten. De vill inte säga om någon annan har rapporterat något liknande."], ["{{reg.csirt|cap}} has asked for a sample and says nothing more yet.", "{{reg.csirt|cap}} har bett om ett prov och säger inget mer ännu."])
            ]),
            ir("i2", { notChosen: "A" }, ["The agent keeps talking", "Agenten fortsätter prata"], [
              io(["More hosts wake up", "Fler datorer vaknar"], ["Over the next hour, more 7.4.2 hosts start calling out, and every one of them carries the component. Your SOC lead asks, in front of everyone, what it would take to act.", "Under den närmaste timmen börjar fler datorer med 7.4.2 anropa ut, och varenda en bär på komponenten. Er SOC-chef frågar inför alla vad som krävs för att ni ska agera."], ["More 7.4.2 hosts started beaconing after the vendor's reply.", "Fler datorer med 7.4.2 började anropa ut efter leverantörens svar."], { reopen: true }),
              io(["An objection on file", "En invändning till protokollet"], ["Your SOC lead sends a short email to the incident commander: they disagree with the decision and want their objection recorded. The email is polite and very clear.", "Er SOC-chef skickar ett kort mejl till incidentledaren: hen håller inte med om beslutet och vill att invändningen protokollförs. Mejlet är artigt och mycket tydligt."], ["The SOC lead's written objection to the decision is on file.", "SOC-chefens skriftliga invändning mot beslutet är protokollförd."]),
              io(["The vendor sounds busy", "Leverantören låter upptagen"], ["Further questions to the vendor get an automatic reply: the support team is handling “an unusually high number of cases” and asks for patience. It could mean anything.", "Fler frågor till leverantören får ett automatiskt svar: supporten hanterar ”ett ovanligt stort antal ärenden” och ber om tålamod. Det kan betyda vad som helst."], ["The vendor's support reports an unusually high volume of cases.", "Leverantörens support rapporterar ett ovanligt stort antal ärenden."])
            ]),
            ir("i3", { chosen: "A" }, ["Blocking everywhere", "Blockering överallt"], [
              io(["A way around", "En väg runt"], ["The network team finds that the agent could also reach out through the proxy used for software downloads, which the block did not cover. Some traffic got through for two hours.", "Nätverksteamet upptäcker att agenten också kunde nå ut via proxyn för programnedladdningar, som blockeringen inte omfattade. En del trafik tog sig igenom under två timmar."], ["Agent traffic slipped through a download proxy for two hours.", "Agenttrafik slank igenom via en nedladdningsproxy i två timmar."], { reopen: true }),
              io(["A borrowed tool", "Ett lånat verktyg"], ["To keep users going, the service desk has started using a free remote-support tool from the internet. The SOC never approved it, and nobody knows who else can reach it.", "För att hålla igång användarna har servicedesken börjat använda ett gratis fjärrsupportverktyg från internet. SOC har aldrig godkänt det, och ingen vet vem mer som kan nå det."], ["The service desk began using an unapproved remote-support tool.", "Servicedesken började använda ett ej godkänt fjärrsupportverktyg."]),
              io(["A quiet question", "En diskret fråga"], ["A senior engineer at the vendor calls you privately, off the record, and asks for the details of the extra component, “out of curiosity”. They will not say why.", "En erfaren tekniker hos leverantören ringer er privat, inofficiellt, och ber om detaljerna kring den extra komponenten, ”av nyfikenhet”. Hen vill inte säga varför."], ["A vendor engineer privately asked for details of the component.", "En tekniker hos leverantören bad privat om detaljer kring komponenten."])
            ]),
            ir("i4", { chosen: "A" }, ["Your report to the CSIRT", "Er rapport till CSIRT"], [
              io(["The vendor hears of it", "Leverantören får höra"], ["{{reg.csirt|cap}} has contacted the vendor about your report. The vendor's account manager calls, hurt, asking why you went to the authorities before coming to them properly.", "{{reg.csirt|cap}} har kontaktat leverantören om er rapport. Leverantörens kundansvarige ringer, sårad, och frågar varför ni gick till myndigheterna innan ni pratade ordentligt med dem."], ["The vendor knows you reported it to {{reg.csirt}}.", "Leverantören vet att ni har rapporterat till {{reg.csirt}}."]),
              io(["Which kind of report?", "Vilken sorts rapport?"], ["Legal reads what you sent and asks whether it also counts as a formal incident report under {{reg.nis2}}. If it does, the deadline for the follow-up report is already running.", "Juristen läser det ni skickade och frågar om det också räknas som en formell incidentrapport enligt {{reg.nis2}}. Om så är fallet löper redan fristen för uppföljningsrapporten."], ["Legal is unsure whether your report started formal reporting deadlines.", "Juristen är osäker på om er rapport startade formella rapporteringsfrister."], { reopen: true }),
              io(["A screenshot travels", "En skärmbild sprids"], ["A screenshot of your report, with your company's name on it, is circulating in an industry chat group. Nobody knows who shared it.", "En skärmbild av er rapport, med ert företagsnamn synligt, sprids i en chattgrupp i branschen. Ingen vet vem som delade den."], ["Your report is circulating in an industry chat group.", "Er rapport sprids i en chattgrupp i branschen."], { meters: { media: 1 } })
            ]),
            ir("i5", { chosen: "B" }, ["The vendor's security team", "Leverantörens säkerhetsteam"], [
              io(["Taken seriously", "Tagna på allvar"], ["The vendor's head of security joins a call within the hour, takes careful notes and promises an answer by tomorrow. For the first time today, it feels like being taken seriously.", "Leverantörens säkerhetschef ansluter till ett samtal inom en timme, antecknar noga och lovar ett svar till i morgon. För första gången i dag känns det som att bli tagen på allvar."], ["The vendor's head of security promised an answer by tomorrow.", "Leverantörens säkerhetschef lovade ett svar till i morgon."]),
              io(["Run our script", "Kör vårt skript"], ["The security team sends a diagnostic script and asks you to run it on every 7.4.2 machine, through the agent. Nobody can read what it does in the time they give you.", "Säkerhetsteamet skickar ett diagnostikskript och ber er köra det på varje dator med 7.4.2, via agenten. Ingen hinner läsa vad det gör inom den tid de ger er."], ["The vendor asked you to run its script on all 7.4.2 machines.", "Leverantören bad er köra dess skript på alla datorer med 7.4.2."], { reopen: true }),
              io(["Same words, higher up", "Samma ord, högre upp"], ["The security team's reply repeats the support answer almost word for word: a known false positive, no action required. This time it is signed by someone more senior.", "Säkerhetsteamets svar upprepar supportens besked nästan ord för ord: ett känt falsklarm, ingen åtgärd krävs. Den här gången är det undertecknat av någon med högre befattning."], ["The vendor's security team repeated the false-positive explanation.", "Leverantörens säkerhetsteam upprepade förklaringen om falsklarm."])
            ]),
            ir("i6", { chosen: "B" }, ["While you wait", "Medan ni väntar"], [
              io(["More machines update", "Fler datorer uppdateras"], ["Machines still on 7.4.1 pick up 7.4.2 overnight as normal, because nobody paused the rollout. The share of machines with the component keeps growing.", "Datorer som fortfarande har 7.4.1 hämtar 7.4.2 under natten som vanligt, eftersom ingen pausade utrullningen. Andelen datorer med komponenten fortsätter att växa."], ["More machines updated to 7.4.2 while you waited.", "Fler datorer uppdaterades till 7.4.2 medan ni väntade."], { reopen: true }),
              io(["The insurer asks", "Försäkringsbolaget frågar"], ["Your cyber insurer, told informally, says it expects notice of “any suspected incident” within a set time, and asks whether this is one.", "Ert cyberförsäkringsbolag, som fått höra det informellt, säger att det förväntar sig besked om ”varje misstänkt incident” inom en viss tid och frågar om det här är en."], ["Your insurer has asked whether this is a suspected incident.", "Ert försäkringsbolag har frågat om det här är en misstänkt incident."]),
              io(["One analyst overnight", "En analytiker i natt"], ["The SOC has been working since Monday morning. To rest the team, overnight monitoring is down to one analyst while you wait for the vendor.", "SOC har arbetat sedan måndag morgon. För att teamet ska få vila är nattbevakningen nere i en analytiker medan ni väntar på leverantören."], ["Overnight monitoring is down to one analyst.", "Nattbevakningen är nere i en analytiker."])
            ]),
            ir("i7", { chosen: "C" }, ["The rule is tuned", "Regeln är justerad"], [
              io(["Green again", "Grönt igen"], ["Within the hour the {{env.edr}} console is green. Management sends a note thanking everyone for staying calm and not overreacting.", "Inom en timme är {{env.edr}}-konsolen grön. Ledningen skickar ett tack till alla för att de höll huvudet kallt och inte överreagerade."], ["The EDR console has been green since the rule was tuned.", "EDR-konsolen har varit grön sedan regeln justerades."]),
              io(["Another sensor", "En annan sensor"], ["A separate network sensor flags the same traffic to {{asset.c2Domain}} under a rule nobody tuned. The SOC asks whether to tune that one too.", "En separat nätverkssensor flaggar samma trafik till {{asset.c2Domain}} enligt en regel som ingen har justerat. SOC frågar om den också ska justeras."], ["A network sensor still flags traffic to {{asset.c2Domain}}.", "En nätverkssensor flaggar fortfarande trafik till {{asset.c2Domain}}."], { reopen: true }),
              io(["Wider than meant", "Bredare än tänkt"], ["The SOC finds that the exclusion also covers the folder where the agent keeps its plug-ins. Anything placed there will now be ignored, on every machine.", "SOC upptäcker att undantaget också omfattar mappen där agenten har sina tillägg. Allt som läggs där ignoreras nu, på varje dator."], ["The tuning also hides activity in the agent's plug-in folder.", "Justeringen döljer också aktivitet i agentens mapp för tillägg."])
            ]),
            ir("i8", { chosen: "C" }, ["Trusting the vendor", "Att lita på leverantören"], [
              io(["A thank-you", "Ett tack"], ["The vendor's account manager thanks you warmly for your trust and offers a discount on next year's renewal “for the trouble”.", "Leverantörens kundansvarige tackar varmt för ert förtroende och erbjuder rabatt på nästa års förnyelse ”för besväret”."], ["The vendor offered a renewal discount after you accepted its explanation.", "Leverantören erbjöd rabatt på förnyelsen efter att ni godtagit förklaringen."]),
              io(["One analyst keeps watching", "En analytiker fortsätter titta"], ["An unconvinced SOC analyst has kept the old rule running on a test machine and sends you its alerts every hour, unasked.", "En analytiker på SOC som inte är övertygad har låtit den gamla regeln köra på en testdator och skickar er larmen varje timme, utan att ha blivit ombedd."], ["An analyst still collects alerts with the old rule on a test machine.", "En analytiker samlar fortfarande larm med den gamla regeln på en testdator."], { reopen: true }),
              io(["The auditor's visit", "Revisorns besök"], ["Your auditor, in for a routine visit, asks to see the reasoning behind any detection exception made this week.", "Er revisor, som är på ett rutinbesök, ber att få se motiveringen bakom alla undantag i detekteringen som gjorts den här veckan."], ["Your auditor has asked for the rationale behind this week's exception.", "Er revisor har bett om motiveringen till veckans undantag."])
            ])
          ],
          pushback: {
            A: [
              pb(["A week of this?", "En vecka av det här?"], ["Within the hour, remote sites report they cannot install software and the help desk queue is growing. You are blocking a tool your own vendor calls safe, with no end date. How long can you keep this up on your own evidence alone?", "Inom en timme rapporterar fjärrkontoren att de inte kan installera programvara, och kön i servicedesken växer. Ni blockerar ett verktyg som er egen leverantör kallar säkert, utan slutdatum. Hur länge kan ni hålla fast vid det enbart på era egna spår?"]),
              pb(["“Please do not remove”", "”Ta inte bort agenten”"], ["The supplier manager reminds you that the vendor wrote “please do not remove the agent”, and fears support will lapse and a long partnership will sour. Do you risk the relationship on your SOC's reading of the evidence?", "Leverantörsansvarig påminner om att leverantören skrev ”ta inte bort agenten” och befarar att supporten upphör och att ett långt samarbete surnar. Riskerar ni relationen på er SOC:s tolkning av spåren?"]),
              pb(["Are you the only one?", "Är ni ensamma?"], ["{{reg.csirt|cap}} acknowledges your report and asks whether others are seeing the same. You do not know, and the vendor says they are not. If the vendor is right, you have flagged a trusted supplier to the whole sector. Does being alone make you wrong, or first?", "{{reg.csirt|cap}} bekräftar er rapport och frågar om andra ser samma sak. Ni vet inte, och leverantören säger att ingen gör det. Om leverantören har rätt har ni pekat ut en betrodd leverantör för hela sektorn. Gör det att ni är ensamma att ni har fel, eller bara att ni är först?"])
            ],
            B: [
              pb(["The count keeps rising", "Antalet fortsätter öka"], ["The vendor's security team has acknowledged your escalation but gives no time for an answer. Meanwhile more 7.4.2 hosts have started beaconing, and every one of them carries the component. How many more do you watch start before you act?", "Leverantörens säkerhetsteam har bekräftat er eskalering men anger ingen tid för svar. Under tiden har fler datorer med 7.4.2 börjat anropa ut, och varenda en bär på komponenten. Hur många fler ser ni börja innan ni agerar?"]),
              pb(["Your analysts feel overruled", "Analytikerna känner sig överkörda"], ["Your SOC found the component on every 7.4.2 host, and now their finding waits for the vendor's word. One analyst asks whether there is any point collecting more evidence if the vendor decides anyway. What do you tell the team whose findings you just put on hold?", "Er SOC hittade komponenten på varje dator med 7.4.2, och nu väntar deras fynd på leverantörens besked. En analytiker frågar om det är någon idé att samla fler spår om leverantören ändå avgör. Vad säger ni till teamet vars fynd ni just har parkerat?"]),
              pb(["Terms on your evidence", "Villkor för era spår"], ["The vendor's security team asks for samples of the component and your logs, under a confidentiality agreement that would stop you sharing them with anyone else, including {{reg.csirt}}. Do you accept terms that put the vendor in control of your evidence?", "Leverantörens säkerhetsteam ber om prov på komponenten och era loggar, under ett sekretessavtal som skulle hindra er från att dela dem med någon annan, även {{reg.csirt}}. Godtar ni villkor som ger leverantören kontroll över era spår?"])
            ],
            C: [
              pb(["No such feature", "Ingen sådan funktion"], ["Your SOC reads the release notes for 7.4.2 and finds no mention of a new telemetry feature. The vendor's explanation now rests on something you cannot find. Do you still tune the rule, or ask them to show you the feature first?", "Er SOC läser versionsinformationen för 7.4.2 och hittar inget om en ny telemetrifunktion. Leverantörens förklaring vilar nu på något ni inte kan hitta. Justerar ni ändå regeln, eller ber ni dem först visa funktionen?"]),
              pb(["Who signs the change?", "Vem skriver under ändringen?"], ["The SOC lead refuses to make the tuning change without a written instruction: “I will not be the one who switched off the alarm.” Who signs the change, by name, and are they ready to defend it if the vendor is wrong?", "SOC-chefen vägrar att göra justeringen utan en skriftlig instruktion: ”Jag tänker inte vara den som stängde av larmet.” Vem skriver under ändringen, med namn, och är den personen beredd att försvara den om leverantören har fel?"]),
              pb(["Silence everywhere", "Tystnad överallt"], ["Tuning the rule silences alerts on the agent's process across the whole estate, including the hosts still on 7.4.1 that will update soon. From now on nothing about this agent will alert anywhere. What would have to happen for you to notice if you were wrong?", "Att justera regeln tystar larmen för agentens process i hela miljön, även på de datorer som fortfarande har 7.4.1 och snart uppdateras. Från och med nu larmar ingenting om den här agenten någonstans. Vad skulle behöva hända för att ni ska märka om ni hade fel?"])
            ]
          }
        }),
        facilitator: fac(
          ["The central test of the scenario: reassurance versus evidence.", "Scenariots centrala prov: lugnande besked mot spår."],
          ["Network access for the agent blocked estate-wide and the national CSIRT informed.", "Agentens nätverksåtkomst blockerad i hela miljön och den nationella CSIRT-enheten informerad."],
          [["Ask: if you tune the rule and you are wrong, who explains it?", "Fråga: om ni justerar regeln och har fel, vem förklarar det då?"]]
        )
      },
      {
        id: "p3",
        mandatory: true,
        clock: 360,
        title: L(["The advisory", "Varningen"]),
        twist: L(["The vendor's own build system was compromised. The signed update is the malware.", "Leverantörens egen byggmiljö var komprometterad. Den signerade uppdateringen är skadekoden."]),
        twistKind: "cause",
        reconsider: { decision: "d2", pressure: { en: "The vendor's own build system was compromised: the signed update was the malware. If you accepted their “false positive”, you lost a day. If you acted on your own evidence, you were right, and their lawyers have written to you anyway.", sv: "Leverantörens eget byggsystem var komprometterat: den signerade uppdateringen var den skadliga koden. Om ni godtog deras ”falsklarm” förlorade ni ett dygn. Om ni agerade på egna belägg hade ni rätt, och deras jurister har skrivit till er ändå." } },
        assumptionChallenged: L(["Signed software from a trusted vendor is safe.", "Signerad programvara från en betrodd leverantör är säker."]),
        reveals: ["hf-build"],
        narrative: L([
          "{{time.T+360|clock}}. {{reg.csirt|cap}} publishes an advisory to its members, and calls you directly because yours was one of the first reports.\n\nThe advisory settles the argument with the vendor. It also turns a single company's alert into a national incident, and every customer of {{supplier.vendor}} is now asking the same questions you asked this morning.",
          "Klockan {{time.T+360|clock}}. {{reg.csirt|cap}} publicerar en varning till sina medlemmar och ringer er direkt, eftersom er rapport var en av de första.\n\nVarningen avgör tvisten med leverantören. Den gör också ett enskilt företags larm till en nationell incident, och varje kund till {{supplier.vendor}} ställer nu samma frågor som ni ställde i morse."
        ]),
        injects: [
          inj("i3-1", 360, "advisory", "csirt", "critical", "confirmed", [
            "Advisory: version 7.4.2 of {{supplier.vendor}}'s management agent contains a malicious loader inserted in the vendor's build process. The release is validly signed. Disconnect affected agents from the network and await guidance. Several organisations are affected.",
            "Varning: version 7.4.2 av förvaltningsagenten från {{supplier.vendor}} innehåller en skadlig laddare som har lagts in i leverantörens byggprocess. Versionen är giltigt signerad. Koppla bort berörda agenter från nätverket och invänta vägledning. Flera organisationer är drabbade."
          ], { headline: ["Supply-chain compromise in signed release", "Intrång i leveranskedjan i signerad version"], reveals: ["hf-build"], tests: ["lo1", "lo2"] }),
          inj("i3-2", 400, "phoneTranscript", "vendor", "medium", "confirmed", [
            "{{supplier.vendor}}'s CEO: “We are investigating with external experts. We were not aware. We ask customers to stay calm and await our clean release.”",
            "Vd för {{supplier.vendor}}: ”Vi utreder med externa experter. Vi kände inte till det här. Vi ber kunderna att vara lugna och invänta vår rena version.”"
          ], { tests: ["lo4"] })
        ],
        questions: {
          technical: [
            q("If the signature can't be trusted, what can you trust about any of this vendor's software?", "Om signaturen inte går att lita på, vad kan ni då lita på i leverantörens programvara?", ["ciso", "itOps"]),
            q("What did the loader do while it was active?", "Vad gjorde laddaren medan den var aktiv?", ["socLead"]),
            q("Did your response to the vendor's denial go far enough?", "Gick ert svar på leverantörens förnekande tillräckligt långt?", ["ciso"], "d2")
          ],
          executive: [
            q("What do you tell your own customers today?", "Vad säger ni till era egna kunder i dag?", ["comms", "ceo"]),
            q("Does this trigger a reporting duty for you?", "Utlöser det här en rapporteringsskyldighet för er?", ["legal", "ciso"]),
            q("Would you handle the vendor relationship differently, looking back?", "Skulle ni hantera leverantörsrelationen annorlunda, så här i efterhand?", ["supplierManager", "ciso"], "d2")
          ]
        },
        challenges: [ch("Removing the agent means rebuilding how you manage every computer.", "Att ta bort agenten innebär att bygga om hur ni förvaltar varje dator.")],
        decision: dec("d3", "cio", ["How do you deal with the agent across the estate?", "Hur hanterar ni agenten i hela miljön?"], [
          ["Uninstall it everywhere and manage machines another way for now.", "Avinstallera den överallt och förvalta datorerna på annat sätt tills vidare."],
          ["Keep it installed but cut all its network access until a verified clean version exists.", "Låt den vara installerad men stäng all dess nätverksåtkomst tills en verifierat ren version finns."],
          ["Roll back to 7.4.1 everywhere.", "Gå tillbaka till 7.4.1 överallt."]
        ], {
          knowns: [["The signed release 7.4.2 is malicious.", "Den signerade versionen 7.4.2 är skadlig."]],
          uncertainties: [["Whether earlier versions are clean.", "Om tidigare versioner är rena."]],
          tradeoffs: {
            operational: ["Uninstalling takes weeks of manual work.", "Avinstallation tar veckor av manuellt arbete."],
            security: ["Rolling back trusts an older build from the same compromised pipeline.", "En återgång litar på en äldre version från samma komprometterade byggmiljö."],
            legal: ["Licence terms may restrict modifications.", "Licensvillkor kan begränsa ändringar."],
            reputational: ["Customers will ask what you did once you knew.", "Kunderna kommer att fråga vad ni gjorde när ni väl visste."]
          },
          evaluation: [["Does not assume older versions are clean", "Utgår inte från att äldre versioner är rena"]],
          interrupts: [
            ir("i1", { chosen: "C" }, ["Back on 7.4.1", "Tillbaka på 7.4.1"], [
              io(["Quiet on 7.4.1", "Tyst på 7.4.1"], ["The rolled-back machines show no alerts at all. Operations calls it a success and wants to close the incident for the workstations.", "De datorer som gått tillbaka visar inga larm alls. Driften kallar det en framgång och vill stänga incidenten för arbetsstationerna."], ["Rolled-back machines have shown no alerts so far.", "Datorer som gått tillbaka har inte visat några larm hittills."]),
              io(["They upgrade themselves", "De uppgraderar sig själva"], ["At the next check-in, a share of the rolled-back machines pull 7.4.2 again, because auto-update was still on. The SOC sees the same component reappear.", "Vid nästa kontakt hämtar en del av datorerna som gått tillbaka 7.4.2 igen, eftersom automatisk uppdatering fortfarande var på. SOC ser samma komponent dyka upp igen."], ["Some rolled-back machines re-installed 7.4.2 before auto-update was stopped.", "Vissa datorer som gått tillbaka installerade 7.4.2 igen innan automatisk uppdatering stängdes av."], { reopen: true }),
              io(["Which 7.4.1?", "Vilken 7.4.1?"], ["{{reg.csirt|cap}} asks how you checked that your 7.4.1 package is trustworthy. Nobody in the room can point to anything except the vendor's own signature.", "{{reg.csirt|cap}} frågar hur ni har kontrollerat att ert 7.4.1-paket går att lita på. Ingen i rummet kan peka på något annat än leverantörens egen signatur."], ["Nobody can show that 7.4.1 is trustworthy beyond the vendor's signature.", "Ingen kan visa att 7.4.1 går att lita på utöver leverantörens signatur."])
            ]),
            ir("i2", { notChosen: "C" }, ["No rollback", "Ingen återgång"], [
              io(["The guidance agrees", "Vägledningen håller med"], ["{{reg.csirt|cap}} publishes follow-up guidance that matches what you did. The CIO forwards it to the management team with a single word: “Good.”", "{{reg.csirt|cap}} publicerar en uppföljande vägledning som stämmer med det ni gjorde. CIO:n vidarebefordrar den till ledningsgruppen med ett enda ord: ”Bra.”"], ["{{reg.csirt|cap}}'s follow-up guidance matches your approach.", "{{reg.csirt|cap}}:s uppföljande vägledning stämmer med ert tillvägagångssätt."]),
              io(["A peer rolled back", "En annan gick tillbaka"], ["A board member hears that another company in your sector rolled back to 7.4.1 and was running normally within hours. They ask why you chose the slow, painful route.", "En styrelseledamot hör att ett annat företag i er bransch gick tillbaka till 7.4.1 och var i normal drift inom några timmar. Hen frågar varför ni valde den långsamma och smärtsamma vägen."], ["The board knows a peer rolled back and was running within hours.", "Styrelsen vet att en annan gick tillbaka och var i drift inom några timmar."], { reopen: true }),
              io(["Machines you did not reach", "Datorer ni inte nådde"], ["The SOC reports that a group of laptops that were switched off today never received the change. They will come online again tomorrow with the agent as it was.", "SOC rapporterar att en grupp bärbara datorer som var avstängda i dag aldrig fick ändringen. De kommer att gå online igen i morgon med agenten som den var."], ["A group of laptops that were switched off missed the change.", "En grupp bärbara datorer som var avstängda missade ändringen."])
            ]),
            ir("i3", { chosen: "A" }, ["Removing the agent", "Att ta bort agenten"], [
              io(["Halfway out", "Halvvägs borta"], ["On some machines the vendor's uninstaller stops halfway and leaves the service registered but broken. Nobody can tell whether the component is still there.", "På en del datorer stannar leverantörens avinstallationsprogram halvvägs och lämnar tjänsten registrerad men trasig. Ingen kan avgöra om komponenten finns kvar."], ["Uninstalling failed halfway on some machines.", "Avinstallationen stannade halvvägs på en del datorer."], { reopen: true }),
              io(["Good progress", "Goda framsteg"], ["By evening, IT operations reports the agent gone from most office machines. A progress chart goes to management, and the mood in the building lifts.", "På kvällen rapporterar IT-driften att agenten är borta från de flesta kontorsdatorer. Ett diagram över framstegen går till ledningen, och stämningen i huset lättar."], ["Most office machines had the agent removed by evening.", "De flesta kontorsdatorer hade fått agenten borttagen till kvällen."]),
              io(["A clause in the contract", "En klausul i avtalet"], ["The vendor's legal team writes that removing the agent across the estate during the contract term breaches a minimum-deployment clause, and reserves its rights.", "Leverantörens jurister skriver att avinstallation i hela miljön under avtalstiden bryter mot en klausul om minsta installationsomfång, och förbehåller sig sina rättigheter."], ["The vendor says mass removal breaches a contract clause.", "Leverantören hävdar att avinstallationen bryter mot en avtalsklausul."])
            ]),
            ir("i4", { chosen: "A" }, ["Managing without it", "Förvaltning utan den"], [
              io(["How many machines?", "Hur många datorer?"], ["Without the agent's inventory, IT operations' own count of machines differs noticeably from the agent's last report. Nobody knows which number is right.", "Utan agentens inventering skiljer sig IT-driftens egen räkning av datorer märkbart från agentens senaste rapport. Ingen vet vilken siffra som stämmer."], ["Your count of machines no longer matches the agent's last inventory.", "Er räkning av datorer stämmer inte längre med agentens senaste inventering."]),
              io(["A built-in alternative", "Ett inbyggt alternativ"], ["A team proposes the remote-management tool built into the operating system instead. It works today, and it gives the same broad rights to whoever controls it.", "Ett team föreslår operativsystemets inbyggda fjärrhanteringsverktyg i stället. Det fungerar redan i dag, och det ger samma breda rättigheter till den som styr det."], ["Teams propose a built-in remote tool with similarly broad rights.", "Team föreslår ett inbyggt fjärrverktyg med lika breda rättigheter."]),
              io(["Volunteers", "Frivilliga"], ["Staff across the company volunteer to help visit machines, and the help desk sets up a rota. It looks like everyone pulling together, though most volunteers have no admin training.", "Medarbetare i hela företaget anmäler sig frivilligt för att besöka datorer, och servicedesken gör ett schema. Det ser ut som att alla hjälps åt, men de flesta frivilliga saknar administratörsutbildning."], ["Untrained volunteers are helping remove the agent by hand.", "Frivilliga utan utbildning hjälper till att ta bort agenten för hand."])
            ]),
            ir("i5", { chosen: "B" }, ["Cut off, still installed", "Avskuren men installerad"], [
              io(["Trying other doors", "Den provar andra dörrar"], ["After the block, the SOC sees the agent on several machines trying unusual ports and odd lookups. As far as anyone can see, nothing got through.", "Efter blockeringen ser SOC agenten på flera datorer prova ovanliga portar och udda uppslag. Så långt någon kan se har ingenting kommit igenom."], ["Blocked agents tried other ways out; none succeeded so far.", "Blockerade agenter provade andra vägar ut; ingen lyckades hittills."]),
              io(["Servers that won't start", "Servrar som inte startar"], ["After a routine reboot, several servers hang at startup, waiting for the agent to reach its console. Two production systems are down until someone fixes them by hand.", "Efter en rutinmässig omstart hänger sig flera servrar vid uppstart i väntan på att agenten ska nå sin konsol. Två produktionssystem ligger nere tills någon åtgärdar dem för hand."], ["Some servers hang at startup when the agent cannot reach its console.", "Vissa servrar hänger sig vid uppstart när agenten inte når sin konsol."], { reopen: true }),
              io(["No more alerts", "Inga fler larm"], ["With the network cut, the {{env.edr}} console shows no further alerts on the agent. A manager asks whether that means the machines are now safe.", "När nätverket är avstängt visar {{env.edr}}-konsolen inga fler larm om agenten. En chef frågar om det betyder att datorerna nu är säkra."], ["No further agent alerts since its network access was cut.", "Inga fler agentlarm sedan nätverksåtkomsten stängdes."])
            ]),
            ir("i6", { chosen: "B" }, ["Waiting for a clean version", "I väntan på en ren version"], [
              io(["A hotfix offer", "Ett erbjudande om snabbfix"], ["The vendor offers a hotfix script that it says removes the malicious part while keeping the agent. It is delivered through the agent's console and needs the network open for an hour.", "Leverantören erbjuder ett snabbfixskript som enligt den tar bort den skadliga delen men behåller agenten. Det levereras via agentens konsol och kräver att nätverket öppnas i en timme."], ["The vendor offers a hotfix that needs the agent's network reopened.", "Leverantören erbjuder en snabbfix som kräver att agentens nätverk öppnas."]),
              io(["A how-to on the intranet", "En instruktion på intranätet"], ["A technically minded employee, having read the advisory, uninstalled the agent from their own laptop and posted a how-to on the intranet. Dozens have followed it.", "En tekniskt kunnig medarbetare har läst varningen, avinstallerat agenten från sin egen dator och lagt ut en instruktion på intranätet. Dussintals har följt den."], ["Staff have been uninstalling the agent themselves using an intranet guide.", "Medarbetare har avinstallerat agenten själva med hjälp av en guide på intranätet."], { reopen: true }),
              io(["The auditors ask", "Revisorerna frågar"], ["Your external auditors ask whether keeping a known-malicious program installed on every machine is compatible with your own security policy.", "Era externa revisorer frågar om det är förenligt med er egen säkerhetspolicy att ha ett känt skadligt program installerat på varje dator."], ["Auditors have questioned keeping known-malicious software installed.", "Revisorerna har ifrågasatt att känd skadlig programvara får ligga kvar."])
            ]),
            ir("i7", { chosen: "C" }, ["Pushing the rollback", "Att genomföra återgången"], [
              io(["Refused downgrade", "Nedgradering nekad"], ["On many machines the agent refuses to install an older version without a special setting from the vendor. The vendor's support says that setting is “for partners only”.", "På många datorer vägrar agenten installera en äldre version utan en särskild inställning från leverantören. Leverantörens support säger att den inställningen är ”endast för partner”."], ["Many machines refused the downgrade without a vendor-only setting.", "Många datorer nekade nedgraderingen utan en inställning som bara leverantören har."], { reopen: true }),
              io(["A mixed estate", "En blandad miljö"], ["After the rollback, IT finds three kinds of machines: some on 7.4.1, some still on 7.4.2 because they were offline, and a few on older builds. Nobody is sure which rules apply to which.", "Efter återgången hittar IT tre sorters datorer: en del med 7.4.1, en del fortfarande med 7.4.2 eftersom de var avstängda, och några med äldre versioner. Ingen vet säkert vilka regler som gäller för vilka."], ["The estate now runs a mix of agent versions.", "Miljön kör nu en blandning av agentversioner."]),
              io(["Defaults restored", "Standardinställningar tillbaka"], ["Rolling back restored 7.4.1's default settings, which include remote access for the vendor's help desk. It is switched on again on every rolled-back machine.", "Återgången återställde standardinställningarna i 7.4.1, där fjärråtkomst för leverantörens support ingår. Den är påslagen igen på varje dator som gått tillbaka."], ["Rollback re-enabled the vendor's remote support access by default.", "Återgången slog på leverantörens fjärrsupport igen som standard."])
            ]),
            ir("i8", { chosen: "C" }, ["Living on 7.4.1", "Att leva med 7.4.1"], [
              io(["Business as usual", "Som vanligt"], ["Patching and remote support work again, and the service desk clears its backlog by evening. Several managers say this is how incidents should be handled.", "Patchning och fjärrsupport fungerar igen, och servicedesken betar av sin kö till kvällen. Flera chefer säger att det är så här incidenter ska hanteras."], ["Normal management resumed on the rolled-back machines.", "Normal förvaltning återupptogs på de datorer som gått tillbaka."]),
              io(["Guidance goes the other way", "Vägledningen pekar åt andra hållet"], ["{{reg.csirt|cap}} updates its guidance: affected agents should stay disconnected until the vendor confirms which builds are safe. Your rollback did the opposite.", "{{reg.csirt|cap}} uppdaterar sin vägledning: berörda agenter ska förbli bortkopplade tills leverantören bekräftar vilka versioner som är säkra. Er återgång gjorde det motsatta."], ["{{reg.csirt|cap}} advises keeping affected agents disconnected for now.", "{{reg.csirt|cap}} råder att berörda agenter förblir bortkopplade tills vidare."], { reopen: true }),
              io(["A satisfied customer", "En nöjd kund"], ["A large customer asks what you did after the advisory. Your account manager says “we rolled back”, and the customer seems satisfied.", "En stor kund frågar vad ni gjorde efter varningen. Er kundansvarige säger ”vi gick tillbaka till förra versionen”, och kunden verkar nöjd."], ["A large customer was told you rolled back and seemed satisfied.", "En stor kund fick höra att ni gått tillbaka och verkade nöjd."])
            ])
          ],
          pushback: {
            A: [
              pb(["Uninstalled by what?", "Avinstallerad med vad?"], ["The fastest way to remove the agent from {{num.hostsWithAgent}} machines is the agent itself. Doing it without it means visiting machines one by one for weeks. Do you use the compromised tool one last time, or accept weeks of exposure while you go by hand?", "Det snabbaste sättet att ta bort agenten från {{num.hostsWithAgent}} datorer är agenten själv. Utan den måste ni besöka datorerna en och en i veckor. Använder ni det komprometterade verktyget en sista gång, eller accepterar ni veckor av exponering medan ni gör det för hand?"]),
              pb(["The evidence goes with it", "Spåren försvinner med den"], ["The SOC warns that uninstalling removes the agent's files and local logs, the very evidence of what the loader did on each machine. The advisory said to await guidance. Do you keep some machines untouched as evidence, and which ones?", "SOC varnar för att avinstallationen tar bort agentens filer och lokala loggar, just de spår som visar vad laddaren gjorde på varje dator. Varningen sa att ni skulle invänta vägledning. Låter ni vissa datorer vara orörda som bevis, och i så fall vilka?"]),
              pb(["Service owners say no", "Systemägarna säger nej"], ["The owners of several production systems say their servers are patched and supported only through the agent. They will not accept removal until something else is in place. Do you override them and own what breaks?", "Ägarna till flera produktionssystem säger att deras servrar bara patchas och supportas via agenten. De godtar inte att den tas bort förrän något annat finns på plats. Kör ni över dem och tar ansvar för det som går sönder?"])
            ],
            B: [
              pb(["Laptops outside the firewall", "Datorer utanför brandväggen"], ["Your network blocks live in your own firewalls. Laptops on home networks and hotel Wi-Fi are outside them, and the agent on those machines can still reach the internet. How do you contain machines that are not on your network?", "Era nätverksblockeringar sitter i era egna brandväggar. Bärbara datorer på hemnätverk och hotellnät är utanför dem, och agenten på de datorerna når fortfarande internet. Hur begränsar ni datorer som inte är på ert nätverk?"]),
              pb(["No date for clean", "Inget datum för en ren version"], ["The vendor cannot say when a verified clean release will exist. Until then every machine is unmanaged yet still carries the malicious code. How long can you live in this halfway state, and who decides when it ends?", "Leverantören kan inte säga när en verifierat ren version finns. Fram till dess är varje dator oförvaltad men bär ändå på den skadliga koden. Hur länge kan ni leva i det här mellanläget, och vem avgör när det upphör?"]),
              pb(["“Is it still installed?”", "”Är den fortfarande installerad?”"], ["A large customer read the advisory and asks whether the malicious agent is still in your environment. The honest answer is yes, just disconnected. How do you explain that to a customer who expected to hear “removed”?", "En stor kund har läst varningen och frågar om den skadliga agenten fortfarande finns i er miljö. Det ärliga svaret är ja, bara bortkopplad. Hur förklarar ni det för en kund som väntade sig att höra ”borttagen”?"])
            ],
            C: [
              pb(["Same pipeline, older build", "Samma byggmiljö, äldre version"], ["The advisory says the vendor's build process was compromised but not since when. Version 7.4.1 came out of the same pipeline a month earlier. What makes a build trustworthy just because it is older?", "Varningen säger att leverantörens byggprocess var komprometterad, men inte sedan när. Version 7.4.1 kom ur samma byggmiljö en månad tidigare. Vad gör en version pålitlig bara för att den är äldre?"]),
              pb(["Reopening the channel", "Att öppna kanalen igen"], ["Rolling back uses the agent's own update mechanism, the channel the attacker used. To push 7.4.1 everywhere you must let the agent talk again. Do you reopen the compromised channel in order to roll back?", "En återgång använder agentens egen uppdateringsfunktion, den kanal som angriparen använde. För att skicka ut 7.4.1 överallt måste ni låta agenten kommunicera igen. Öppnar ni den komprometterade kanalen för att kunna gå tillbaka?"]),
              pb(["It wants to update itself", "Den vill uppdatera sig själv"], ["The vendor's support warns that rolled-back agents will try to upgrade themselves at the next check-in unless auto-update is switched off centrally, in a console you no longer trust. Who checks, machine by machine, that the rollback held?", "Leverantörens support varnar för att agenter som gått tillbaka försöker uppgradera sig själva vid nästa kontakt, om inte automatisk uppdatering stängs av centralt, i en konsol som ni inte längre litar på. Vem kontrollerar, dator för dator, att återgången höll?"])
            ]
          }
        }),
        facilitator: fac(
          ["Many groups jump to “roll back”. Ask what that assumes.", "Många grupper hoppar direkt till ”gå tillbaka”. Fråga vad det förutsätter."],
          ["All network access for the agent cut, no blind rollback, and evidence preserved for the investigation.", "All nätverksåtkomst för agenten stängd, ingen blind återgång och spår säkrade för utredningen."],
          [["Ask: when did the pipeline become untrustworthy?", "Fråga: när slutade byggmiljön gå att lita på?"]]
        )
      },
      {
        id: "p4",
        mandatory: true,
        clock: 1440,
        title: L(["A stepping stone", "En språngbräda"]),
        twist: L(["Your network was used as a stepping stone into one of your customers.", "Ert nätverk användes som språngbräda in till en av era kunder."]),
        twistKind: "scope",
        assumptionChallenged: L(["We are a victim, not a launch pad.", "Vi är ett offer, inte en startpunkt för angrepp."]),
        reveals: ["hf-pivot"],
        narrative: L([
          "Tuesday, {{time.T+1440|clock}}. The security manager of one of your largest customers calls, and the tone is cold.\n\nTheir SOC has found intruder activity that arrived through the dedicated connection between their network and yours. They have already pulled the plug on the link. Your company is no longer only a victim of the supply-chain attack; to this customer, you are part of it.",
          "Tisdag, klockan {{time.T+1440|clock}}. Säkerhetschefen hos en av era största kunder ringer, och tonen är kall.\n\nDeras SOC har hittat aktivitet från en inkräktare som kom via den dedikerade förbindelsen mellan deras nätverk och ert. De har redan kopplat bort förbindelsen. Ert företag är inte längre bara ett offer för leverantörsattacken; för den här kunden är ni en del av den."
        ]),
        injects: [
          inj("i4-1", 1440, "forensicFinding", "forensics", "critical", "confirmed", [
            "On Monday night a compromised management server of yours used the trusted site-to-site connection to sign in to the customer's jump host with a service account you share with them.",
            "Under måndagsnatten använde en av era komprometterade förvaltningsservrar den betrodda förbindelsen för att logga in på kundens hoppserver med ett tjänstekonto som ni delar med dem."
          ], { headline: ["Pivot into a customer network", "Förflyttning in i en kunds nätverk"], reveals: ["hf-pivot"], tests: ["lo3"] }),
          inj("i4-2", 1470, "email", "customer", "high", "confirmed", [
            "“We have disconnected the link to you. We need your full logs, a timeline and the name of your incident lead within four hours.”",
            "”Vi har kopplat bort förbindelsen till er. Vi behöver era fullständiga loggar, en tidslinje och namnet på er incidentledare inom fyra timmar.”"
          ], { tests: ["lo3"] })
        ],
        charts: [{
          id: "c4-blast", type: "blast",
          title: L(["How far the compromise reached", "Hur långt intrånget nådde"]),
          data: () => ({
            center: { label: L(["Agent 7.4.2", "Agent 7.4.2"]), status: "compromised" },
            rings: [
              { label: L(["Your estate", "Er miljö"]), nodes: [{ label: L(["Workstations", "Arbetsstationer"]), status: "compromised" }, { label: L(["Servers", "Servrar"]), status: "compromised" }] },
              { label: L(["Management", "Förvaltning"]), nodes: [{ label: L(["Management server", "Förvaltningsserver"]), status: "compromised" }, { label: L(["Shared service account", "Delat tjänstekonto"]), status: "compromised" }] },
              { label: L(["Customer", "Kund"]), nodes: [{ label: L(["Customer jump host", "Kundens hoppserver"]), status: "compromised" }, { label: L(["Customer network", "Kundens nätverk"]), status: "unknown" }] }
            ]
          })
        }],
        questions: {
          technical: [
            q("Which other connections and shared accounts could be used the same way?", "Vilka andra förbindelser och delade konton kan användas på samma sätt?", ["networkLead", "itOps"]),
            q("What exactly can you give the customer within four hours?", "Vad exakt kan ni ge kunden inom fyra timmar?", ["socLead", "itOps"]),
            q("Did keeping the agent installed leave this path open?", "Lämnade beslutet att behålla agenten installerad den här vägen öppen?", ["cio"], "d3")
          ],
          executive: [
            q("Who leads the relationship with the customer now — security or the account manager?", "Vem leder relationen med kunden nu – säkerhet eller kundansvarig?", ["ceo", "ciso"]),
            q("What are your contractual and legal obligations to this customer?", "Vilka avtalsmässiga och rättsliga skyldigheter har ni mot kunden?", ["legal"]),
            q("Would you have told this customer earlier, if you could do it again?", "Skulle ni ha informerat kunden tidigare, om ni kunde göra om det?", ["ceo"], "d2")
          ]
        },
        challenges: [ch("The customer is angry, scared and demanding everything at once.", "Kunden är arg, rädd och kräver allt på en gång.")],
        decision: dec("d4", "ceo", ["How do you work with the affected customer?", "Hur samarbetar ni med den drabbade kunden?"], [
          ["Full transparency: share logs, appoint a joint incident lead and disable every shared account.", "Full öppenhet: dela loggar, utse en gemensam incidentledare och spärra alla delade konton."],
          ["Share a summary through legal while protecting your position.", "Dela en sammanfattning via juristen och skydda er egen position."],
          ["Wait for your own investigation before sharing anything.", "Vänta på er egen utredning innan ni delar något."]
        ], {
          knowns: [["Your connection was used to reach the customer.", "Er förbindelse användes för att nå kunden."]],
          uncertainties: [["How far the attacker got inside the customer.", "Hur långt in hos kunden angriparen kom."]],
          tradeoffs: {
            operational: ["Supporting the customer takes your best people.", "Att stötta kunden tar era bästa medarbetare."],
            security: ["The customer can only defend itself with your data.", "Kunden kan bara försvara sig med era uppgifter."],
            legal: ["Admissions may affect liability.", "Medgivanden kan påverka ansvaret."],
            reputational: ["Customers judge partners by how they behave in a crisis.", "Kunder bedömer partner efter hur de beter sig i en kris."]
          },
          evaluation: [["Shares what the customer needs to defend itself", "Delar det kunden behöver för att försvara sig"], ["Disables shared trust paths", "Spärrar delade förtroendevägar"]],
          interrupts: [
            ir("i1", { chosen: "A" }, ["Open books", "Öppna kort"], [
              io(["The customer can hunt", "Kunden kan söka"], ["With your account name and times, the customer's SOC finishes a first sweep: nothing found beyond the jump host so far. Their security manager thanks you, and the tone on the calls warms.", "Med ert kontonamn och era tidpunkter gör kundens SOC en första genomsökning: inget hittat bortom hoppservern hittills. Deras säkerhetschef tackar er, och tonen i samtalen blir varmare."], ["The customer's first sweep found nothing beyond the jump host.", "Kundens första genomsökning hittade inget bortom hoppservern."], { meters: { trust: 1 } }),
              io(["Another customer's data", "En annan kunds uppgifter"], ["The customer's analysts point out that your logs contain names and addresses from another of your customers. Your lawyer asks who approved sending them unredacted.", "Kundens analytiker påpekar att era loggar innehåller namn och adresser från en annan av era kunder. Er jurist frågar vem som godkände att de skickades omaskerade."], ["Your shared logs exposed another customer's details to this one.", "Era delade loggar exponerade en annan kunds uppgifter för den här kunden."], { reopen: true, meters: { regulator: 1 } }),
              io(["Two incident leads", "Två incidentledare"], ["The customer's security manager, now joint lead, countermands one of your containment steps on a call. Your incident commander is not sure who is in charge any more.", "Kundens säkerhetschef, nu gemensam incidentledare, upphäver en av era begränsningsåtgärder under ett samtal. Er incidentledare är inte längre säker på vem som bestämmer."], ["The customer's security manager has overruled one of your containment steps.", "Kundens säkerhetschef har kört över en av era begränsningsåtgärder."])
            ]),
            ir("i2", { notChosen: "A" }, ["Holding back", "Att hålla inne"], [
              io(["A path you did not mention", "En väg ni inte nämnde"], ["The customer finds on its own that the same shared service account also had access to a second system of theirs. You had not mentioned it, and they ask what else you are holding back.", "Kunden upptäcker själv att samma delade tjänstekonto också hade åtkomst till ytterligare ett av deras system. Ni hade inte nämnt det, och de frågar vad mer ni håller inne med."], ["The customer found a second access path for the shared account on its own.", "Kunden hittade själv en andra åtkomstväg för det delade kontot."], { reopen: true, meters: { trust: -1 } }),
              io(["Over your heads", "Över era huvuden"], ["The customer's CEO calls yours directly, and their security manager says they have told {{reg.supervisor}} that you are slow to cooperate.", "Kundens vd ringer er vd direkt, och deras säkerhetschef säger att de har meddelat {{reg.supervisor}} att ni är långsamma med att samarbeta."], ["The customer has told {{reg.supervisor}} that you are slow to cooperate.", "Kunden har meddelat {{reg.supervisor}} att ni är långsamma med att samarbeta."], { meters: { regulator: 1 } }),
              io(["They manage without you", "De klarar sig utan er"], ["The customer builds its own timeline from its logs and says it no longer needs yours. Nobody can tell whether that is relief or the end of the relationship.", "Kunden bygger en egen tidslinje utifrån sina loggar och säger att de inte längre behöver era. Ingen kan avgöra om det är en lättnad eller slutet på relationen."], ["The customer built its own timeline without your logs.", "Kunden byggde en egen tidslinje utan era loggar."])
            ]),
            ir("i3", { chosen: "A" }, ["Every shared account disabled", "Alla delade konton spärrade"], [
              io(["An account nobody knew", "Ett konto ingen kände till"], ["Disabling shared accounts uncovers one more that nobody can explain: created years ago, still active, with access to the customer. The person who created it has left.", "Spärrningen av delade konton avslöjar ytterligare ett som ingen kan förklara: skapat för flera år sedan, fortfarande aktivt, med åtkomst till kunden. Personen som skapade det har slutat."], ["An old, unexplained shared account with customer access was found.", "Ett gammalt, oförklarat delat konto med åtkomst till kunden hittades."]),
              io(["Your own jobs fail", "Era egna jobb fallerar"], ["Some of the shared accounts also ran your own internal jobs. Your overnight billing run fails, and finance wants one account back on before tonight.", "En del av de delade kontona körde också era egna interna jobb. Nattens faktureringskörning fallerar, och ekonomi vill ha tillbaka ett konto före i kväll."], ["Disabling shared accounts broke your own overnight billing run.", "Spärrningen av delade konton slog ut er egen nattliga faktureringskörning."], { reopen: true }),
              io(["Nothing unexpected", "Inget oväntat"], ["The account review finds nothing beyond the account used to reach the customer and the integration accounts you already knew. The relief in the room is obvious.", "Kontogenomgången hittar inget utöver kontot som användes för att nå kunden och de integrationskonton ni redan kände till. Lättnaden i rummet är tydlig."], ["The review found no unknown shared accounts.", "Genomgången hittade inga okända delade konton."])
            ]),
            ir("i4", { chosen: "A" }, ["Logs in the customer's hands", "Loggar i kundens händer"], [
              io(["Forty questions", "Fyrtio frågor"], ["The customer sends back forty detailed questions about your logs, all due tomorrow. Answering them will take your best analysts off your own investigation.", "Kunden skickar tillbaka fyrtio detaljerade frågor om era loggar, alla med svar senast i morgon. Att besvara dem tar era bästa analytiker från er egen utredning."], ["The customer sent forty detailed questions about your logs.", "Kunden skickade fyrtio detaljerade frågor om era loggar."]),
              io(["Lawyers on copy", "Jurister på kopia"], ["The customer's lawyers are now copied on every technical email. Your own lawyer warns that every answer your engineers write is becoming evidence.", "Kundens jurister står nu på kopia i varje tekniskt mejl. Er egen jurist varnar för att varje svar era tekniker skriver håller på att bli bevismaterial."], ["The customer's lawyers are copied on all technical exchanges.", "Kundens jurister står på kopia i allt tekniskt utbyte."], { reopen: true }),
              io(["Praise in public", "Beröm offentligt"], ["The customer's security manager says at an industry meeting that one supplier “handled it like a partner”. Your name is not given, but people guess.", "Kundens säkerhetschef säger på ett branschmöte att en leverantör ”skötte det som en partner”. Ert namn nämns inte, men folk gissar."], ["The customer has praised your openness in public, without naming you.", "Kunden har berömt er öppenhet offentligt, utan att nämna er."], { meters: { trust: 1 } })
            ]),
            ir("i5", { chosen: "B" }, ["The legal summary", "Juristens sammanfattning"], [
              io(["A measured reply", "Ett avvägt svar"], ["The customer's general counsel thanks your lawyer for a “measured” summary and proposes that the two legal teams lead contact from now on.", "Kundens chefsjurist tackar er jurist för en ”avvägd” sammanfattning och föreslår att de två juristteamen leder kontakten från och med nu."], ["The customer's lawyers want the legal teams to lead contact.", "Kundens jurister vill att juristteamen leder kontakten."]),
              io(["The wrong hour", "Fel timme"], ["Your SOC reads the summary after it was sent and finds the times were rounded, putting the sign-in an hour later than the logs show. The customer will search the wrong window.", "Er SOC läser sammanfattningen efter att den skickats och ser att tiderna avrundats, så att inloggningen hamnar en timme senare än loggarna visar. Kunden kommer att söka i fel tidsfönster."], ["The summary sent to the customer has a sign-in time an hour off.", "Sammanfattningen till kunden anger en inloggningstid som är en timme fel."], { reopen: true }),
              io(["A text message", "Ett sms"], ["One of your network engineers, frustrated, texts the account name to a contact at the customer. Legal finds out an hour later.", "En av era nätverkstekniker skickar, frustrerad, kontonamnet i ett sms till en kontakt hos kunden. Juristen får veta det en timme senare."], ["An engineer sent the account name to the customer privately.", "En tekniker skickade kontonamnet privat till kunden."])
            ]),
            ir("i6", { chosen: "B" }, ["Protecting your position", "Att skydda er position"], [
              io(["Counsel approves", "Juristerna gillar det"], ["Your insurer's breach lawyers say the cautious summary was exactly right and that anything more could have affected your cover.", "Ert försäkringsbolags jurister säger att den försiktiga sammanfattningen var helt rätt och att mer hade kunnat påverka ert försäkringsskydd."], ["Your insurer's lawyers endorsed the cautious summary.", "Försäkringsbolagets jurister godkände den försiktiga sammanfattningen."]),
              io(["Other customers ask", "Andra kunder frågar"], ["Two other customers with similar connections to you ask whether their links are at risk too. Legal wants to send them the same summary.", "Två andra kunder med liknande förbindelser till er frågar om även deras förbindelser är i fara. Juristen vill skicka samma sammanfattning till dem."], ["Other connected customers are asking whether they are at risk.", "Andra uppkopplade kunder frågar om de är i fara."], { reopen: true }),
              io(["By hand", "För hand"], ["The customer says the link stays down until it gets raw logs. The daily data exchange between you moves to encrypted email, by hand.", "Kunden säger att förbindelsen förblir nere tills de får råa loggar. Det dagliga datautbytet mellan er flyttas till krypterad e-post, för hand."], ["Data exchange with the customer has moved to manual encrypted email.", "Datautbytet med kunden sker nu manuellt via krypterad e-post."])
            ]),
            ir("i7", { chosen: "C" }, ["Saying nothing", "Att inte säga något"], [
              io(["The deadline passes", "Fristen går ut"], ["The four hours pass and the customer sends nothing more. Some in the room think they have accepted the wait.", "De fyra timmarna går och kunden hör inte av sig mer. Några i rummet tror att de har godtagit väntan."], ["The customer has gone silent since its deadline passed.", "Kunden har varit tyst sedan dess frist gick ut."]),
              io(["A formal demand", "Ett formellt krav"], ["The customer's lawyers send a formal demand citing the contract's incident-cooperation clause, with a 24-hour deadline.", "Kundens advokater skickar ett formellt krav med hänvisning till avtalets klausul om samarbete vid incidenter, med en frist på 24 timmar."], ["The customer has formally invoked the contract's cooperation clause.", "Kunden har formellt åberopat avtalets samarbetsklausul."], { reopen: true }),
              io(["You have it now", "Nu har ni det"], ["Your investigators confirm the exact sign-in time and account sooner than expected. You now hold what the customer asked for; the question is whether to send it.", "Era utredare bekräftar exakt inloggningstid och konto tidigare än väntat. Nu har ni det kunden bad om; frågan är om ni ska skicka det."], ["Your investigators have confirmed the exact sign-in time and account.", "Era utredare har bekräftat exakt inloggningstid och konto."])
            ]),
            ir("i8", { chosen: "C" }, ["Your own investigation", "Er egen utredning"], [
              io(["Their logs for yours", "Deras loggar mot era"], ["Your investigators need the customer's jump-host logs to finish. The customer replies that it will share when you do.", "Era utredare behöver kundens loggar från hoppservern för att bli klara. Kunden svarar att den delar när ni gör det."], ["The customer will only share its logs if you share yours.", "Kunden delar bara sina loggar om ni delar era."], { reopen: true }),
              io(["Nothing before the report", "Inget före rapporten"], ["Your external investigators say their first full report will take five days, and advise that no partial findings be shared before then.", "Era externa utredare säger att den första fullständiga rapporten tar fem dagar och avråder från att dela delresultat innan dess."], ["Your investigators advise against sharing anything before their report.", "Era utredare avråder från att dela något före rapporten."]),
              io(["A rumour", "Ett rykte"], ["A rumour in your sector says your company “was hacked and attacked a customer”. Your comms team has nothing it is allowed to say.", "Ett rykte i er bransch säger att ert företag ”blev hackat och attackerade en kund”. Er kommunikationsavdelning har inget den får säga."], ["A rumour that you attacked a customer is circulating in your sector.", "Ett rykte om att ni attackerade en kund sprids i er bransch."], { meters: { media: 1 } })
            ])
          ],
          pushback: {
            A: [
              pb(["Integrations go dark", "Integrationerna slocknar"], ["Disabling every shared account also stops the integrations the customer relies on, including data feeds between you that run every night. Their operations team calls asking why. Do you keep them all disabled, or let some back on before you know which are safe?", "Att spärra alla delade konton stoppar också de integrationer som kunden är beroende av, bland annat dataflöden mellan er som körs varje natt. Deras driftteam ringer och frågar varför. Håller ni alla spärrade, eller släpper ni på några innan ni vet vilka som är säkra?"]),
              pb(["What the logs also contain", "Vad loggarna också innehåller"], ["Your lawyer warns that full logs include details about other customers and your own staff, and cannot be shared unredacted. Cleaning them properly will take longer than four hours. Do you send everything now, or slow down to redact?", "Er jurist varnar för att de fullständiga loggarna innehåller uppgifter om andra kunder och er egen personal och inte kan delas utan maskering. Att rensa dem ordentligt tar längre tid än fyra timmar. Skickar ni allt nu, eller saktar ni ner för att maskera?"]),
              pb(["Whose incident lead?", "Vems incidentledare?"], ["The customer wants their own security manager as joint incident lead, with a say over your containment steps. Your incident commander would answer to someone outside the company. Do you give another organisation a vote in your response?", "Kunden vill ha sin egen säkerhetschef som gemensam incidentledare, med inflytande över era begränsningsåtgärder. Er incidentledare skulle få svara inför någon utanför företaget. Ger ni en annan organisation röst i er egen hantering?"])
            ],
            B: [
              pb(["“This is not a timeline”", "”Det här är ingen tidslinje”"], ["The customer's security manager replies to the legal summary within minutes: “We asked for logs. This is not a timeline.” They copy their CEO and yours. Do you hold the line your lawyer drew, or overrule your own lawyer?", "Kundens säkerhetschef svarar på juristens sammanfattning inom några minuter: ”Vi bad om loggar. Det här är ingen tidslinje.” De sätter sin och er vd på kopia. Håller ni fast vid juristens linje, eller kör ni över er egen jurist?"]),
              pb(["They cannot hunt without it", "De kan inte söka utan den"], ["The summary leaves out the account name and exact times. Without them the customer's SOC cannot search its own network for the intruder. If the attacker is still inside them, your caution is their exposure. What exactly are you protecting by holding it back?", "Sammanfattningen utelämnar kontonamnet och exakta tider. Utan dem kan kundens SOC inte söka efter inkräktaren i sitt eget nätverk. Om angriparen fortfarande är inne hos dem är er försiktighet deras exponering. Vad exakt skyddar ni genom att hålla inne med det?"]),
              pb(["Legal needs longer", "Juristen behöver längre tid"], ["Your lawyer says a reviewed summary cannot be ready within the four hours the customer set. Going through legal means missing their deadline. Do you send something unreviewed, or let the deadline pass?", "Er jurist säger att en granskad sammanfattning inte hinner bli klar inom de fyra timmar som kunden satte. Att gå via juristen innebär att ni missar deras tidsfrist. Skickar ni något ogranskat, eller låter ni fristen passera?"])
            ],
            C: [
              pb(["Every connection is hostile", "Varje förbindelse är fientlig"], ["The customer says that without your logs they must assume the worst, and will treat every connection from you as hostile, including the ones that deliver your service to them. Is your investigation worth losing that service?", "Kunden säger att de utan era loggar måste anta det värsta och kommer att behandla varje förbindelse från er som fientlig, även de som levererar er tjänst till dem. Är er utredning värd att förlora den tjänsten?"]),
              pb(["Days, not hours", "Dagar, inte timmar"], ["Your investigators say a full picture will take days. The customer asked for four hours. What will you say when the deadline passes and you have shared nothing at all?", "Era utredare säger att en fullständig bild tar dagar. Kunden bad om fyra timmar. Vad säger ni när fristen har gått ut och ni inte har delat någonting alls?"]),
              pb(["Your staff want to talk", "Er personal vill prata"], ["Your account manager for this customer begs to be allowed to say something; the people on the other side are contacts of many years and keep calling. Do you forbid your own staff from talking to the customer, and for how long?", "Er kundansvarige för den här kunden ber att få säga något; personerna på andra sidan är kontakter sedan många år och ringer hela tiden. Förbjuder ni er egen personal att prata med kunden, och i så fall hur länge?"])
            ]
          }
        }),
        facilitator: fac(
          ["From victim to vector. Watch for defensiveness.", "Från offer till smittbärare. Se upp med försvarsinställning."],
          ["Logs shared fast, joint incident leadership and all shared accounts and connections reviewed.", "Loggar delade snabbt, gemensam incidentledning och alla delade konton och förbindelser granskade."],
          [["Ask: if you were the customer, what would you need in four hours?", "Fråga: om ni var kunden, vad skulle ni behöva inom fyra timmar?"]]
        )
      },
      {
        id: "p5",
        priority: 1,
        clock: 1560,
        title: L(["Running without the agent", "Att klara sig utan agenten"]),
        twist: L(["Cutting the agent off has stopped patching, inventory and remote support for {{num.hostsWithAgent}} machines.", "Att stänga av agenten har stoppat patchning, inventering och fjärrsupport för {{num.hostsWithAgent}} datorer."]),
        twistKind: "impact",
        branches: [
          { when: { decision: "d3", option: "A" }, narrativeAppend: { en: "Because the agent was uninstalled everywhere, you have no inventory of what runs where, and the auditors want one tomorrow.", sv: "Eftersom agenten avinstallerades överallt har ni ingen förteckning över vad som körs var, och revisorerna vill ha en i morgon." } }
        ],
        assumptionChallenged: L(["We can do without the agent for a while.", "Vi klarar oss utan agenten ett tag."]),
        narrative: L([
          "{{time.T+1560|clock}}. The agent has been blocked on every machine, which stopped the malware but also stopped everything the agent did.\n\nThe service desk is overwhelmed with requests nobody can solve remotely, field staff cannot get laptops fixed, and a critical browser update is due this week. Security and operations are pulling in opposite directions.",
          "Klockan {{time.T+1560|clock}}. Agenten har blockerats på varje dator, vilket stoppade skadekoden men också allt som agenten gjorde.\n\nServicedesken är överbelastad av ärenden som ingen kan lösa på distans, fältpersonalen kan inte få sina datorer lagade och en kritisk webbläsaruppdatering måste ut den här veckan. Säkerhet och drift drar åt olika håll."
        ]),
        injects: [
          inj("i5-1", 1560, "impactReport", "person.serviceOwner", "high", "confirmed", [
            "Remote support is down, software installation is manual, and nobody knows exactly which machines exist. Field staff cannot get laptops fixed.",
            "Fjärrsupporten fungerar inte, programinstallation sker manuellt och ingen vet exakt vilka datorer som finns. Fältpersonal kan inte få sina bärbara datorer lagade."
          ], { fallbackRole: "itOps", tests: ["lo4"] }),
          inj("i5-2", 1590, "advisory", "csirt", "high", "confirmed", [
            "A critical browser vulnerability is being exploited. Patch within 72 hours.",
            "En kritisk sårbarhet i webbläsare utnyttjas aktivt. Patcha inom 72 timmar."
          ], { optional: true, tests: ["lo4"] })
        ],
        charts: [{
          id: "c5-kpi", type: "kpi",
          title: L(["Operational impact", "Verksamhetspåverkan"]),
          data: kpi([
            { id: "hosts", label: ["Machines without management", "Datorer utan förvaltning"], value: (v) => v.hostsWithAgent, tone: "warn" },
            { id: "beacon", label: ["Machines that beaconed", "Datorer som anropat ut"], value: (v) => v.beaconing, tone: "danger" }
          ])
        }],
        questions: {
          technical: [
            q("How do you patch urgently without the compromised tool?", "Hur patchar ni akut utan det komprometterade verktyget?", ["itOps"]),
            q("What would a safe, temporary management channel look like?", "Hur skulle en säker, tillfällig förvaltningskanal se ut?", ["itOps", "ciso"]),
            q("Was cutting the agent off the right way to contain it?", "Var det rätt sätt att begränsa agenten att stänga av den?", ["cio"], "d3")
          ],
          executive: [
            q("Which business processes come first for manual support?", "Vilka verksamhetsprocesser får manuell support först?", ["serviceOwner", "cio"]),
            q("Do you bring in extra staff or a third party to cope?", "Tar ni in extra personal eller en tredje part för att klara det?", ["cio", "ceo"]),
            q("Does the customer situation change your priorities here?", "Ändrar situationen hos kunden era prioriteringar här?", ["ceo"], "d4")
          ]
        },
        challenges: [ch("An unpatched critical vulnerability is now a risk created by your own containment.", "En opatchad kritisk sårbarhet är nu en risk som er egen begränsning har skapat.")],
        decision: dec("d5", "cio", ["How do you keep operating?", "Hur håller ni verksamheten igång?"], [
          ["Stand up a temporary, separately built management channel for urgent patches only.", "Bygg upp en tillfällig, separat förvaltningskanal endast för akuta patchar."],
          ["Patch the critical vulnerability manually on prioritised machines.", "Patcha den kritiska sårbarheten manuellt på prioriterade datorer."],
          ["Re-enable the agent briefly to push the patch, then cut it again.", "Aktivera agenten kortvarigt för att skicka ut patchen och stäng sedan av den igen."]
        ], {
          knowns: [["The agent cannot be trusted.", "Agenten går inte att lita på."]],
          uncertainties: [["How long until a verified clean version exists.", "Hur lång tid det tar innan en verifierat ren version finns."]],
          tradeoffs: {
            operational: ["Manual patching reaches only part of the estate.", "Manuell patchning når bara en del av miljön."],
            security: ["Re-enabling the agent reopens the attacker's channel.", "Att aktivera agenten öppnar angriparens kanal igen."],
            legal: ["Unpatched systems may breach your own policies.", "Opatchade system kan bryta mot era egna policyer."],
            reputational: ["A second incident during this one would be hard to explain.", "En andra incident mitt i den här vore svår att förklara."]
          },
          evaluation: [["Does not reopen the compromised channel", "Öppnar inte den komprometterade kanalen igen"]],
          interrupts: [
            ir("i1", { chosen: "C" }, ["The window opens", "Fönstret öppnas"], [
              io(["Patched in minutes", "Patchat på några minuter"], ["The agent pushes the browser patch to most machines within twenty minutes, and the SOC sees no calls out during the window. Operations asks why you did not do this days ago.", "Agenten skickar ut webbläsarpatchen till de flesta datorer inom tjugo minuter, och SOC ser inga anrop ut under fönstret. Driften frågar varför ni inte gjorde så för flera dagar sedan."], ["The patch went out through the agent; no calls out were seen in the window.", "Patchen gick ut via agenten; inga anrop ut sågs under fönstret."]),
              io(["It calls out", "Den anropar ut"], ["During the window, several hosts contact {{asset.c2Domain}} again within seconds of their network opening. The SOC cannot say what was exchanged.", "Under fönstret kontaktar flera datorer {{asset.c2Domain}} igen inom några sekunder efter att nätverket öppnats. SOC kan inte säga vad som utväxlades."], ["Hosts called out to the attacker's domain during the reopened window.", "Datorer anropade angriparens domän under det öppnade fönstret."], { reopen: true }),
              io(["The customer hears", "Kunden får höra"], ["The affected customer learns that you switched the agent back on, even briefly. Their security manager pauses all talk of restoring the connection.", "Den drabbade kunden får veta att ni slog på agenten igen, om än kortvarigt. Deras säkerhetschef pausar alla samtal om att återställa förbindelsen."], ["The customer has paused talks about restoring the connection.", "Kunden har pausat samtalen om att återställa förbindelsen."], { meters: { trust: -1 } })
            ]),
            ir("i2", { notChosen: "C" }, ["Patching without the agent", "Att patcha utan agenten"], [
              io(["An attempt is blocked", "Ett försök blockeras"], ["{{env.edr|cap}} blocks an exploit attempt against the browser on an unpatched laptop. This time it worked; the SOC is not sure it will next time.", "{{env.edr|cap}} blockerar ett försök att utnyttja webbläsaren på en opatchad bärbar dator. Den här gången fungerade det; SOC är inte säker på att det gör det nästa gång."], ["An exploit attempt hit an unpatched machine and was blocked.", "Ett angreppsförsök träffade en opatchad dator och blockerades."]),
              io(["Behind schedule", "Efter tidplanen"], ["By evening, fewer than half of the prioritised machines are patched, and the pace is falling as staff tire. The plan you chose will not make the deadline.", "På kvällen är mindre än hälften av de prioriterade datorerna patchade, och takten sjunker när personalen tröttnar. Planen ni valde kommer inte att hinna före tidsfristen."], ["Patching is behind schedule; under half of priority machines are done.", "Patchningen ligger efter; under hälften av de prioriterade datorerna är klara."], { reopen: true }),
              io(["Staff patch themselves", "Personalen patchar själv"], ["Some field staff, tired of waiting, have updated their browsers themselves. Nobody knows where they got the installers or which machines they were.", "En del fältpersonal har tröttnat på att vänta och uppdaterat sina webbläsare själva. Ingen vet var de hämtade installationsfilerna eller vilka datorer det gäller."], ["Some staff patched their own machines from unchecked sources.", "En del personal patchade sina egna datorer från okontrollerade källor."])
            ]),
            ir("i3", { chosen: "A" }, ["Building the new channel", "Att bygga den nya kanalen"], [
              io(["Live by morning", "Igång till morgonen"], ["Working through the night, IT operations has a minimal patch channel live on a first group of machines by morning. It works, and the team is exhausted but proud.", "IT-driften har arbetat hela natten och har en enkel patchkanal igång på en första grupp datorer till morgonen. Den fungerar, och teamet är utmattat men stolt."], ["A minimal new patch channel is live on a first group of machines.", "En enkel ny patchkanal är igång på en första grupp datorer."]),
              io(["Bought, not built", "Köpt, inte byggd"], ["The fastest option turns out to be a cloud patching service on a free trial. It could be live in hours, but nobody has reviewed the provider or its terms.", "Det snabbaste alternativet visar sig vara en patchtjänst i molnet på gratis provperiod. Den kan vara igång inom några timmar, men ingen har granskat leverantören eller villkoren."], ["The fastest option is an unreviewed cloud patching service on trial.", "Det snabbaste alternativet är en ogranskad molntjänst för patchning på prov."], { reopen: true }),
              io(["Not every machine", "Inte alla datorer"], ["The new channel only supports the main desktop platform. Servers and a handful of specialist machines will still need patching by hand.", "Den nya kanalen stöder bara den vanligaste skrivbordsplattformen. Servrar och några specialdatorer måste fortfarande patchas för hand."], ["The new channel does not cover servers or specialist machines.", "Den nya kanalen omfattar inte servrar eller specialdatorer."])
            ]),
            ir("i4", { chosen: "A" }, ["Getting it approved", "Att få det godkänt"], [
              io(["The customer notices", "Kunden lägger märke till det"], ["The affected customer's security manager hears about the separate channel and says it is the first thing you have done that makes reconnecting thinkable.", "Den drabbade kundens säkerhetschef får höra om den separata kanalen och säger att det är det första ni har gjort som gör en återanslutning tänkbar."], ["The customer called the separate channel a step towards reconnecting.", "Kunden kallade den separata kanalen ett steg mot återanslutning."], { meters: { trust: 1 } }),
              io(["The change board objects", "Ändringsnämnden invänder"], ["Your change advisory board refuses to approve a new tool with admin rights on every machine without its normal two-week review.", "Er ändringsnämnd vägrar godkänna ett nytt verktyg med administratörsrättigheter på varje dator utan sin vanliga granskning på två veckor."], ["The change board wants its normal review before the channel goes live.", "Ändringsnämnden vill göra sin vanliga granskning innan kanalen tas i bruk."], { reopen: true }),
              io(["Locked files", "Låsta filer"], ["Installing the new channel's client fails on machines where the old agent's files are still locked. Each one needs a technician to clear it first.", "Installationen av den nya kanalens klient misslyckas på datorer där den gamla agentens filer fortfarande är låsta. Varje dator kräver att en tekniker rensar först."], ["The new client fails to install where the old agent's files are locked.", "Den nya klienten går inte att installera där den gamla agentens filer är låsta."])
            ]),
            ir("i5", { chosen: "B" }, ["Patching by hand", "Att patcha för hand"], [
              io(["Sticks in pockets", "Minnen i fickan"], ["To go faster, technicians are carrying the patch between machines on USB sticks. The SOC points out that this is also how malware travels.", "För att gå fortare bär teknikerna patchen mellan datorerna på USB-minnen. SOC påpekar att det också är så skadlig kod sprids."], ["Technicians are moving the patch between machines on USB sticks.", "Tekniker flyttar patchen mellan datorer på USB-minnen."]),
              io(["The wrong installer", "Fel installationsfil"], ["A batch of machines was patched with the installer for a different browser channel. They report as patched, but the vulnerable component is unchanged.", "En grupp datorer patchades med installationsfilen för en annan utgåva av webbläsaren. De rapporteras som patchade, men den sårbara komponenten är oförändrad."], ["A batch of machines was patched with the wrong installer.", "En grupp datorer patchades med fel installationsfil."], { reopen: true }),
              io(["Headquarters done", "Huvudkontoret klart"], ["Headquarters is fully patched by lunchtime, and the progress chart looks excellent. Every remaining machine is at a remote site.", "Huvudkontoret är helt patchat till lunch, och diagrammet över framstegen ser utmärkt ut. Alla återstående datorer finns på andra orter."], ["Headquarters is patched; all remaining machines are at remote sites.", "Huvudkontoret är patchat; alla återstående datorer finns på andra orter."])
            ]),
            ir("i6", { chosen: "B" }, ["The people doing it", "De som gör jobbet"], [
              io(["Long shifts", "Långa pass"], ["Technicians have been working fourteen-hour shifts. Staff representatives ask to see the plan for rest before anyone starts another one.", "Teknikerna har arbetat fjortontimmarspass. Personalens företrädare vill se planen för vila innan någon börjar ett nytt pass."], ["Staff representatives have raised technicians' working hours.", "Personalens företrädare har tagit upp teknikernas arbetstider."]),
              io(["Bring your laptop", "Ta med datorn"], ["Field staff are asked to bring their laptops to the office. Many come, the queue at reception becomes a social event, and a day of field work is lost.", "Fältpersonalen ombeds ta med sina datorer till kontoret. Många kommer, kön i receptionen blir en social tillställning, och en dag av fältarbete går förlorad."], ["Field staff are bringing laptops to the office for patching.", "Fältpersonal tar med sina datorer till kontoret för patchning."]),
              io(["Skipping the queue", "Före i kön"], ["A senior executive insists that their team's machines are patched first, ahead of the priority list. IT complies, and the list is now quietly different.", "En högre chef kräver att hens teams datorer patchas först, före prioriteringslistan. IT gör som hen säger, och listan ser nu i tysthet annorlunda ut."], ["The priority list was changed at an executive's request.", "Prioriteringslistan ändrades på begäran av en högre chef."], { reopen: true })
            ]),
            ir("i7", { chosen: "C" }, ["Before switching it on", "Innan den slås på"], [
              io(["The vendor offers", "Leverantören erbjuder sig"], ["The vendor offers to push the browser patch for you through its own console during the window, “to make sure it works”.", "Leverantören erbjuder sig att skicka ut webbläsarpatchen åt er via sin egen konsol under fönstret, ”för att vara säker på att det fungerar”."], ["The vendor offered to push the patch through its own console.", "Leverantören erbjöd sig att skicka ut patchen via sin egen konsol."]),
              io(["Record everything", "Spela in allt"], ["The SOC agrees only if every outbound connection is recorded during the window. Setting that up takes most of the day, and the patch deadline moves closer.", "SOC går med på det bara om varje utgående förbindelse spelas in under fönstret. Att ordna det tar större delen av dagen, och patchfristen närmar sig."], ["The window is delayed until full traffic recording is ready.", "Fönstret skjuts upp tills full inspelning av trafiken är klar."]),
              io(["Strongly advised against", "Starkt avrått"], ["Asked informally, {{reg.csirt}} replies that it “strongly advises” against reconnecting affected agents, and asks to be told if you do.", "{{reg.csirt|cap}} svarar på en informell fråga att den ”starkt avråder” från att koppla upp berörda agenter igen, och ber att få veta om ni gör det."], ["{{reg.csirt|cap}} advised against reconnecting the agent.", "{{reg.csirt|cap}} avrådde från att koppla upp agenten igen."], { reopen: true })
            ]),
            ir("i8", { chosen: "C" }, ["After the window", "Efter fönstret"], [
              io(["Never closed", "Aldrig stängt"], ["After the window, the machines at one remote site stay connected: their local firewall rule was never restored. Nobody notices for six hours.", "Efter fönstret förblir datorerna på ett av kontoren uppkopplade: deras lokala brandväggsregel återställdes aldrig. Ingen märker det på sex timmar."], ["One site's agents stayed connected for six hours after the window.", "Agenterna på ett kontor förblev uppkopplade sex timmar efter fönstret."], { reopen: true }),
              io(["The right patch", "Rätt patch"], ["Spot checks with the browser's own update checker confirm the correct patch on every sampled machine.", "Stickprov med webbläsarens egen uppdateringskontroll bekräftar rätt patch på varje kontrollerad dator."], ["Sampled machines show the correct browser patch.", "Kontrollerade datorer har rätt webbläsarpatch."]),
              io(["Who said yes?", "Vem sa ja?"], ["The minutes do not show who approved the window. The CIO and the CISO each believe the other one did.", "Protokollet visar inte vem som godkände fönstret. CIO:n och CISO:n tror båda att den andra gjorde det."], ["It is unclear who approved re-enabling the agent.", "Det är oklart vem som godkände att agenten aktiverades igen."])
            ])
          ],
          pushback: {
            A: [
              pb(["Days to build", "Dagar att bygga"], ["IT operations says a separately built channel needs new servers, firewall rules and testing: several days, most of the patching window. Do you accept the delay, or cut corners on a tool that will have admin rights everywhere?", "IT-driften säger att en separat byggd kanal kräver nya servrar, brandväggsregler och tester: flera dagar, större delen av tiden för patchningen. Accepterar ni fördröjningen, eller tar ni genvägar med ett verktyg som får administratörsrättigheter överallt?"]),
              pb(["Deploy it with what?", "Installera den med vad?"], ["To put the new channel's client on thousands of machines you need a way to reach them, and the only one you had is the blocked agent. How do you deploy a management tool without a management tool?", "För att få ut den nya kanalens klient på tusentals datorer behöver ni ett sätt att nå dem, och det enda ni hade är den blockerade agenten. Hur installerar ni ett förvaltningsverktyg utan ett förvaltningsverktyg?"]),
              pb(["A new target", "Ett nytt mål"], ["The SOC warns that a new channel with admin rights on every machine, built in a hurry by tired people, is exactly what an attacker would look for next. Who reviews its security, and who signs off before it goes live?", "SOC varnar för att en ny kanal med administratörsrättigheter på varje dator, byggd i all hast av trötta människor, är precis vad en angripare letar efter härnäst. Vem granskar dess säkerhet, och vem godkänner den innan den tas i bruk?"])
            ],
            B: [
              pb(["Laptops in the field", "Datorer ute i fält"], ["Two days in, manual patching has reached only part of the estate. Field staff's laptops are rarely in the office. When the patch deadline passes, which machines are you knowingly leaving exposed?", "Efter två dagar har den manuella patchningen bara nått en del av miljön. Fältpersonalens datorer är sällan på kontoret. När tidsfristen för patchen går ut, vilka datorer lämnar ni medvetet exponerade?"]),
              pb(["No one answers the phone", "Ingen svarar i telefon"], ["The service desk lead says their team is already overwhelmed, and manual patching means stopping all other support. Who tells the business that nobody will answer their calls this week?", "Chefen för servicedesken säger att teamet redan är överbelastat, och manuell patchning innebär att all annan support stoppas. Vem säger till verksamheten att ingen kommer att svara när de ringer den här veckan?"]),
              pb(["Prioritised from what list?", "Prioriterade utifrån vilken lista?"], ["Your priority list is built from an inventory the agent produced, and it is out of date: nobody knows exactly which machines exist. How do you prioritise machines you cannot see?", "Er prioriteringslista bygger på en inventering som agenten tog fram, och den är inaktuell: ingen vet exakt vilka datorer som finns. Hur prioriterar ni datorer som ni inte kan se?"])
            ],
            C: [
              pb(["Briefly is long enough", "Kort är länge nog"], ["The agent needs only seconds to call out once its network is open. A “brief” window is plenty of time for the attacker. How many minutes of reopened channel are you willing to accept, and how would you know what happened in them?", "Agenten behöver bara några sekunder för att anropa ut när nätverket väl är öppet. Ett ”kort” fönster är gott om tid för angriparen. Hur många minuter med en öppnad kanal är ni beredda att acceptera, och hur skulle ni veta vad som hände under dem?"]),
              pb(["The customer says no", "Kunden säger nej"], ["The customer whose network was reached through yours hears that you plan to switch the agent back on. They say any reconnection of it ends the talks about restoring the link. Do you go ahead anyway?", "Kunden vars nätverk nåddes via ert hör att ni planerar att slå på agenten igen. De säger att varje återanslutning av den avslutar samtalen om att återställa förbindelsen. Genomför ni det ändå?"]),
              pb(["Is it your patch?", "Är det er patch?"], ["If the agent is compromised, so is anything it installs. How will you prove afterwards that what it pushed to every machine was the browser patch you sent, and nothing else?", "Om agenten är komprometterad är allt den installerar det också. Hur ska ni i efterhand bevisa att det den skickade ut till varje dator var webbläsarpatchen ni skickade, och ingenting annat?"])
            ]
          }
        }),
        facilitator: fac(
          ["Containment has a cost. Help the room weigh security against operations honestly.", "Begränsning har ett pris. Hjälp gruppen att ärligt väga säkerhet mot drift."],
          ["A separate temporary channel for urgent patches; the compromised agent stays off.", "En separat tillfällig kanal för akuta patchar; den komprometterade agenten förblir avstängd."],
          [["Ask: is there any way to use the agent that the attacker could not?", "Fråga: finns det något sätt att använda agenten som angriparen inte kan?"]]
        )
      },
      {
        id: "p6",
        priority: 2,
        clock: 2880,
        title: L(["Other people's decisions", "Andras beslut"]),
        twist: L(["The customer and the regulator now set the terms — not you.", "Kunden och tillsynsmyndigheten sätter nu villkoren – inte ni."]),
        twistKind: "authority",
        reconsider: { decision: "d4", pressure: { en: "The customer and the regulator now set the terms. What you shared with the customer in the first hours is what they will judge you on.", sv: "Kunden och tillsynsmyndigheten bestämmer nu villkoren. Det ni delade med kunden under de första timmarna är vad de kommer att bedöma er efter." } },
        assumptionChallenged: L(["We decide how fast we recover and reconnect.", "Vi bestämmer hur snabbt vi återställer och kopplar upp igen."]),
        narrative: L([
          "Wednesday. Two letters arrive within an hour of each other: one from the affected customer's lawyers, and one from {{reg.supervisor}}.\n\nBoth ask for things you have not prepared: independent evidence, formal reports and explanations of how you choose and monitor your suppliers. The incident is now being judged by people outside the company.",
          "Onsdag. Två brev kommer inom en timme från varandra: ett från den drabbade kundens jurister och ett från {{reg.supervisor}}.\n\nBåda begär saker ni inte har förberett: oberoende bevis, formella rapporter och förklaringar av hur ni väljer och följer upp era leverantörer. Incidenten bedöms nu av människor utanför företaget."
        ]),
        injects: [
          inj("i6-1", 2880, "regulatorLetter", "regulator", "high", "confirmed", [
            "{{reg.supervisor|cap}} requests an incident report under {{reg.nis2}}, including how you manage risks from ICT suppliers.",
            "{{reg.supervisor|cap}} begär en incidentrapport enligt {{reg.nis2}}, inklusive hur ni hanterar risker med IT-leverantörer."
          ], { pressure: "regulator", substitute: { source: "management", content: ["The board asks for a written account of how supplier risks were managed before the incident.", "Styrelsen ber om en skriftlig redogörelse för hur leverantörsriskerna hanterades före incidenten."] }, tests: ["lo4"] }),
          inj("i6-2", 2910, "email", "customer", "high", "confirmed", [
            "The customer's lawyers: “Our client will not restore the connection until an independent party confirms your environment is clean. Our client reserves the right to terminate the agreement.”",
            "Kundens advokater: ”Vår klient återställer inte förbindelsen förrän en oberoende part har bekräftat att er miljö är ren. Vår klient förbehåller sig rätten att säga upp avtalet.”"
          ], { tests: ["lo3"] })
        ],
        questions: {
          technical: [
            q("What would an independent “clean” confirmation require?", "Vad skulle en oberoende bekräftelse på att miljön är ren kräva?", ["ciso", "socLead"]),
            q("How do you document supplier risk management you may not have had?", "Hur dokumenterar ni en hantering av leverantörsrisker som ni kanske inte hade?", ["ciso"]),
            q("Did the way you shared with the customer help you now?", "Hjälper sättet ni delade information med kunden er nu?", ["ciso"], "d4")
          ],
          executive: [
            q("Do you appoint an independent assessor, and who pays?", "Anlitar ni en oberoende granskare, och vem betalar?", ["ceo", "legal"]),
            q("How honest is your report to the regulator about supplier controls?", "Hur ärlig är er rapport till tillsynsmyndigheten om leverantörskontrollerna?", ["ciso", "legal"]),
            q("Would you still choose the same posture with the customer?", "Skulle ni fortfarande välja samma hållning gentemot kunden?", ["ceo"], "d4")
          ]
        },
        challenges: [ch("An independent assessment takes weeks; the customer relationship may not last that long.", "En oberoende granskning tar veckor; kundrelationen kanske inte håller så länge.")],
        decision: dec("d6", "ceo", ["How do you meet the external demands?", "Hur möter ni de externa kraven?"], [
          ["Commission an independent assessment now and report candidly to the regulator.", "Beställ en oberoende granskning nu och rapportera öppet till tillsynsmyndigheten."],
          ["Offer the customer your own internal assessment first.", "Erbjud kunden er egen interna bedömning först."],
          ["Let legal handle both and limit what you share.", "Låt juristen hantera båda och begränsa vad ni delar."]
        ], {
          knowns: [["The customer requires independent confirmation.", "Kunden kräver en oberoende bekräftelse."]],
          uncertainties: [["Whether the regulator will see your supplier controls as adequate.", "Om tillsynsmyndigheten kommer att se era leverantörskontroller som tillräckliga."]],
          tradeoffs: {
            operational: ["Assessors need access and time from your team.", "Granskare behöver åtkomst och tid från ert team."],
            security: ["Independent eyes find what you missed.", "Oberoende ögon hittar det ni har missat."],
            legal: ["Candour now limits harm later.", "Öppenhet nu begränsar skadan senare."],
            reputational: ["Defensiveness costs the customer anyway.", "En försvarsinställning kostar kunden i vilket fall."]
          },
          evaluation: [["Accepts external scrutiny constructively", "Tar emot extern granskning konstruktivt"]],
          interrupts: [
            ir("i1", { chosen: "A" }, ["Inviting scrutiny", "Att bjuda in granskning"], [
              io(["The customer softens", "Kunden mjuknar"], ["The customer's lawyers welcome the independent assessment and agree to discuss reconnection once its first findings are in. It is the first friendly letter all week.", "Kundens advokater välkomnar den oberoende granskningen och går med på att diskutera återanslutning när de första resultaten finns. Det är veckans första vänliga brev."], ["The customer will discuss reconnection once the assessment reports.", "Kunden diskuterar återanslutning när granskningen har rapporterat."], { meters: { trust: 1 } }),
              io(["Assessor rejected", "Granskaren avvisas"], ["The customer's lawyers reject the firm you chose: it has done paid work for you before and is “not independent”. The assessment you commissioned may not count.", "Kundens advokater avvisar den firma ni valde: den har gjort betalda uppdrag åt er tidigare och är ”inte oberoende”. Granskningen ni beställde kanske inte räknas."], ["The customer has rejected your chosen assessor as not independent.", "Kunden har avvisat er valda granskare som inte oberoende."], { reopen: true }),
              io(["Candour invites questions", "Öppenhet väcker frågor"], ["{{reg.supervisor|cap}} thanks you for the candid report and sends twelve follow-up questions about your supplier controls. Nobody can tell whether that is routine or the start of something bigger.", "{{reg.supervisor|cap}} tackar för den öppna rapporten och skickar tolv följdfrågor om era leverantörskontroller. Ingen kan avgöra om det är rutin eller början på något större."], ["{{reg.supervisor|cap}} has sent detailed follow-up questions on supplier controls.", "{{reg.supervisor|cap}} har skickat detaljerade följdfrågor om leverantörskontrollerna."], { meters: { regulator: 1 } })
            ]),
            ir("i2", { notChosen: "A" }, ["No independent eyes", "Inga oberoende ögon"], [
              io(["A deadline from the customer", "En frist från kunden"], ["The customer's lawyers write again: commission an independent assessment within ten working days or they will begin terminating the agreement.", "Kundens advokater skriver igen: beställ en oberoende granskning inom tio arbetsdagar, annars börjar de säga upp avtalet."], ["The customer has set a deadline for an independent assessment.", "Kunden har satt en frist för en oberoende granskning."], { reopen: true, meters: { trust: -1 } }),
              io(["The regulator notices", "Tillsynsmyndigheten märker det"], ["{{reg.supervisor|cap}} replies that your report says little about how you manage supplier risk, and asks for the missing parts by a fixed date.", "{{reg.supervisor|cap}} svarar att er rapport säger lite om hur ni hanterar leverantörsrisker och begär de saknade delarna till ett bestämt datum."], ["{{reg.supervisor|cap}} has asked for the missing parts of your report.", "{{reg.supervisor|cap}} har begärt de delar som saknas i er rapport."], { meters: { regulator: 1 } }),
              io(["Accepted, for now", "Godtaget, tills vidare"], ["The customer's security team says they can live with what you have sent “as a first step”. Their lawyers have not replied, and nobody knows whether they agree.", "Kundens säkerhetsteam säger att de kan leva med det ni har skickat ”som ett första steg”. Deras advokater har inte svarat, och ingen vet om de håller med."], ["The customer's security team accepted your response as a first step.", "Kundens säkerhetsteam godtog ert svar som ett första steg."])
            ]),
            ir("i3", { chosen: "A" }, ["The assessors arrive", "Granskarna kommer"], [
              io(["A narrow scope", "En snäv omfattning"], ["The assessors propose a scope limited to the agent and the customer link. It is fast and cheaper, and leaves the rest of your network outside.", "Granskarna föreslår en omfattning som bara gäller agenten och kundförbindelsen. Det går fort och är billigare, men resten av nätverket hamnar utanför."], ["The proposed scope covers only the agent and the customer link.", "Den föreslagna omfattningen gäller bara agenten och kundförbindelsen."], { reopen: true }),
              io(["A good first week", "En bra första vecka"], ["The assessors' first days run smoothly and your staff find them easy to work with. Their interim notes contain nothing alarming so far.", "Granskarnas första dagar går smidigt, och er personal tycker att de är lätta att arbeta med. Deras preliminära anteckningar innehåller hittills inget oroande."], ["The assessors' interim notes contain nothing alarming so far.", "Granskarnas preliminära anteckningar innehåller hittills inget oroande."]),
              io(["Admin accounts of their own", "Egna administratörskonton"], ["The assessors ask for administrator accounts of their own. Your SOC is uneasy about handing out more privileged accounts right now.", "Granskarna ber om egna administratörskonton. Er SOC känner sig obekväm med att dela ut fler privilegierade konton just nu."], ["The assessors have asked for their own administrator accounts.", "Granskarna har bett om egna administratörskonton."])
            ]),
            ir("i4", { chosen: "A" }, ["Writing it candidly", "Att skriva öppet"], [
              io(["An old assessment", "En gammal bedömning"], ["Preparing the report, the CISO finds a two-year-old risk assessment that rated this vendor “critical, not reviewed”, with no follow-up. It has to go in.", "När rapporten förbereds hittar CISO:n en två år gammal riskbedömning som klassade leverantören som ”kritisk, ej granskad”, utan uppföljning. Den måste med."], ["A past risk assessment flagged the vendor as critical and unreviewed.", "En tidigare riskbedömning klassade leverantören som kritisk och ogranskad."], { meters: { regulator: 1 } }),
              io(["Soften two paragraphs", "Mjuka upp två stycken"], ["A board member asks to read the report to {{reg.supervisor}} before it goes, and wants two paragraphs about supplier controls softened.", "En styrelseledamot vill läsa rapporten till {{reg.supervisor}} innan den skickas och vill att två stycken om leverantörskontrollerna mjukas upp."], ["A board member wants the regulator report softened.", "En styrelseledamot vill att rapporten till tillsynsmyndigheten mjukas upp."], { reopen: true }),
              io(["Peers want a copy", "Andra vill ha en kopia"], ["Security heads at other companies ask whether they can reuse the structure of your report for their own. Comms sees a chance to be seen as leading.", "Säkerhetschefer på andra företag frågar om de kan använda upplägget i er rapport för sina egna. Kommunikationsavdelningen ser en chans att framstå som föregångare."], ["Peers have asked to reuse the structure of your report.", "Andra företag har bett att få använda upplägget i er rapport."])
            ]),
            ir("i5", { chosen: "B" }, ["Your own assessment", "Er egen bedömning"], [
              io(["An awkward finding", "Ett obekvämt fynd"], ["Your internal team finds that the firewall rules for the customer link had not been reviewed in three years. It is an honest finding, and an awkward one to send.", "Ert interna team upptäcker att brandväggsreglerna för kundförbindelsen inte hade granskats på tre år. Det är ett ärligt fynd, och obekvämt att skicka."], ["Your review found the customer link's rules unreviewed for years.", "Er granskning visade att kundförbindelsens regler varit ogranskade i åratal."]),
              io(["Done in two days", "Klart på två dagar"], ["The internal assessment is finished in two days and reads well. The CEO is pleased with the speed.", "Den interna bedömningen är klar på två dagar och ser bra ut. Vd är nöjd med tempot."], ["The internal assessment was finished in two days.", "Den interna bedömningen blev klar på två dagar."]),
              io(["Not my signature", "Inte min underskrift"], ["Asked to sign the internal assessment, the network lead refuses: they built the customer link and will not certify their own work.", "När nätverksansvarig ombeds skriva under den interna bedömningen vägrar hen: hen byggde kundförbindelsen och tänker inte intyga sitt eget arbete."], ["The network lead refused to sign the internal assessment.", "Nätverksansvarig vägrade skriva under den interna bedömningen."], { reopen: true })
            ]),
            ir("i6", { chosen: "B" }, ["The customer's reply", "Kundens svar"], [
              io(["Their own assessor", "Deras egen granskare"], ["The customer says it will send its own assessor to your premises next week, whatever you offer.", "Kunden säger att den skickar en egen granskare till era lokaler nästa vecka, oavsett vad ni erbjuder."], ["The customer plans to send its own assessor next week.", "Kunden planerar att skicka en egen granskare nästa vecka."]),
              io(["Comments on every page", "Kommentarer på varje sida"], ["The customer's lawyers return your assessment with comments on every page, calling several conclusions “unsupported”.", "Kundens advokater skickar tillbaka er bedömning med kommentarer på varje sida och kallar flera slutsatser ”ogrundade”."], ["The customer's lawyers called parts of your assessment unsupported.", "Kundens advokater kallade delar av er bedömning ogrundade."], { reopen: true }),
              io(["A copy for the regulator", "En kopia till myndigheten"], ["{{reg.supervisor|cap}} asks for a copy of whatever you sent the customer.", "{{reg.supervisor|cap}} begär en kopia av det ni skickade till kunden."], ["{{reg.supervisor|cap}} has asked for a copy of your assessment.", "{{reg.supervisor|cap}} har begärt en kopia av er bedömning."], { meters: { regulator: 1 } })
            ]),
            ir("i7", { chosen: "C" }, ["Through the lawyers", "Via juristerna"], [
              io(["Under privilege", "Under sekretess"], ["External counsel puts all investigation material under legal privilege. It protects you, and it means your technical teams can no longer share findings freely, even internally.", "Externa jurister lägger allt utredningsmaterial under advokatsekretess. Det skyddar er, och det innebär att era tekniska team inte längre kan dela fynd fritt, inte ens internt."], ["Investigation material is now handled under legal privilege.", "Utredningsmaterialet hanteras nu under advokatsekretess."]),
              io(["Polite and firm", "Artigt och bestämt"], ["The lawyers' letter to the customer is polished and firm, and the customer's lawyers answer in kind. Nothing gets worse this week.", "Juristernas brev till kunden är välformulerat och bestämt, och kundens advokater svarar i samma ton. Ingenting blir värre den här veckan."], ["Letters between the lawyers are polite; nothing escalated this week.", "Breven mellan juristerna är artiga; inget har trappats upp den här veckan."]),
              io(["A claim nobody checked", "Ett påstående ingen kontrollerat"], ["The legal reply states that “no customer data was accessed”. Nobody technical has confirmed that, and the CISO only sees it after it was sent.", "Juristernas svar säger att ”inga kunduppgifter har kommits åt”. Ingen tekniker har bekräftat det, och CISO:n ser det först efter att det skickats."], ["A legal reply claimed no customer data was accessed, unconfirmed.", "Ett juridiskt svar påstod obekräftat att inga kunduppgifter kommits åt."], { reopen: true })
            ]),
            ir("i8", { chosen: "C" }, ["Saying less", "Att säga mindre"], [
              io(["An insider post", "Ett inlägg inifrån"], ["An anonymous post from someone claiming to work for you says management is “hiding behind lawyers”. It is being shared.", "Ett anonymt inlägg från någon som påstår sig arbeta hos er säger att ledningen ”gömmer sig bakom jurister”. Det delas vidare."], ["An anonymous insider post accuses management of hiding behind lawyers.", "Ett anonymt inlägg inifrån anklagar ledningen för att gömma sig bakom jurister."], { meters: { media: 1 } }),
              io(["The first invoice", "Den första fakturan"], ["Counsel's first invoice arrives. It already exceeds what the independent assessment you did not commission would have cost.", "Juristernas första faktura kommer. Den överstiger redan vad den oberoende granskning ni inte beställde skulle ha kostat."], ["Legal fees already exceed the cost of an independent assessment.", "Juristkostnaderna överstiger redan kostnaden för en oberoende granskning."]),
              io(["Accepted, with a condition", "Godtaget, med ett villkor"], ["{{reg.supervisor|cap}} accepts your lawyers as its contact, but asks that every technical answer be confirmed in writing by a named person in your organisation.", "{{reg.supervisor|cap}} godtar era jurister som kontakt, men begär att varje tekniskt svar bekräftas skriftligen av en namngiven person i er organisation."], ["{{reg.supervisor|cap}} wants technical answers confirmed by a named person.", "{{reg.supervisor|cap}} vill att tekniska svar bekräftas av en namngiven person."])
            ])
          ],
          pushback: {
            A: [
              pb(["Who does the work?", "Vem gör jobbet?"], ["Assessors need admin access and your best people for weeks, the same people running the clean-up and manual support. Which of that work stops while the assessment runs?", "Granskarna behöver administratörsåtkomst och era bästa medarbetare i veckor, samma personer som sköter saneringen och den manuella supporten. Vilket av det arbetet stannar medan granskningen pågår?"]),
              pb(["Controls on paper", "Kontroller på papper"], ["Reporting candidly on supplier risk means describing controls you never documented and may not have had. Legal reminds you the report could become public. Are you ready to write that down for {{reg.supervisor}}?", "Att rapportera öppet om leverantörsrisker innebär att beskriva kontroller som ni aldrig dokumenterade och kanske inte hade. Juristen påminner om att rapporten kan bli offentlig. Är ni beredda att skriva ner det till {{reg.supervisor}}?"]),
              pb(["Their assessor, your bill", "Deras granskare, er räkning"], ["The customer's lawyers reject your chosen assessor as not independent enough and want to pick one themselves, at your cost. Do you let the party threatening to end the agreement choose who examines you?", "Kundens advokater avvisar er valda granskare som inte tillräckligt oberoende och vill välja en själva, på er bekostnad. Låter ni den part som hotar att säga upp avtalet välja vem som granskar er?"])
            ],
            B: [
              pb(["“We said independent”", "”Vi skrev oberoende”"], ["The customer's lawyers reply within the hour: their letter said independent, and an internal review is not what they asked for. It reads as stalling. Is the time you hoped to save worth the goodwill it costs?", "Kundens advokater svarar inom en timme: deras brev sa oberoende, och en intern granskning är inte vad de bad om. Det uppfattas som förhalning. Är tiden ni hoppades vinna värd den goodwill det kostar?"]),
              pb(["Marking your own homework", "Att rätta sitt eget prov"], ["Your internal assessment would be written by the team that runs the network the attacker passed through. Would you accept their “clean” verdict if you were the customer?", "Er interna bedömning skulle skrivas av det team som driver nätverket som angriparen tog sig igenom. Skulle ni godta deras besked om att allt är rent om ni var kunden?"]),
              pb(["Two deadlines, one team", "Två frister, ett team"], ["The regulator's request is unchanged by what you offer the customer. The internal assessment needs the same people who must write the incident report. Which deadline slips?", "Tillsynsmyndighetens begäran påverkas inte av vad ni erbjuder kunden. Den interna bedömningen kräver samma personer som ska skriva incidentrapporten. Vilken frist får glida?"])
            ],
            C: [
              pb(["The CISO's name on it", "CISO:ns namn på den"], ["The CISO objects: legal will write a report about technical supplier controls they do not understand, and the CISO will be the one questioned on it. Who answers the regulator's follow-up questions in the room?", "CISO:n invänder: juristen kommer att skriva en rapport om tekniska leverantörskontroller som hen inte förstår, och det är CISO:n som får svara på frågorna. Vem svarar på tillsynsmyndighetens följdfrågor när det väl gäller?"]),
              pb(["Cooperation goes cold", "Samarbetet kallnar"], ["The customer's security team, who had been talking directly with yours, are now told to go through lawyers. They say the working relationship is over. Was limiting what you share worth losing that?", "Kundens säkerhetsteam, som har pratat direkt med ert, hänvisas nu till juristerna. De säger att samarbetet är över. Var det värt att förlora det för att begränsa vad ni delar?"]),
              pb(["An inspection instead", "En inspektion i stället"], ["{{reg.supervisor|cap}} replies that a minimal answer will be followed by an on-site inspection. Limiting what you share may mean they come to look for themselves. Do you still keep it narrow?", "{{reg.supervisor|cap}} svarar att ett minimalt svar kommer att följas av en inspektion på plats. Att begränsa vad ni delar kan innebära att de kommer och tittar själva. Håller ni ändå svaret snävt?"])
            ]
          }
        }),
        facilitator: fac(
          ["Authority moves outside. Watch whether the group fights it or works with it.", "Mandatet flyttar utanför. Se om gruppen kämpar emot eller samarbetar."],
          ["Independent assessment commissioned and candid regulatory reporting.", "Oberoende granskning beställd och öppen rapportering till tillsynsmyndigheten."],
          [["Ask: what would rebuild the customer's trust fastest?", "Fråga: vad skulle bygga upp kundens förtroende snabbast?"]]
        )
      },
      {
        id: "p7",
        priority: 3,
        clock: 4320,
        title: L(["A second stage", "Ett andra steg"]),
        twist: L(["On {{num.secondStage}} machines the loader fetched a credential stealer that keeps running without the agent.", "På {{num.secondStage}} datorer hämtade laddaren ett program som stjäl inloggningsuppgifter och som fortsätter köras utan agenten."]),
        twistKind: "scope",
        branches: [
          { when: { decision: "d4", option: "A" }, narrativeAppend: { en: "Because you shared full logs with the customer, their lawyers have used them to put a figure on their claim against you.", sv: "Eftersom ni delade fullständiga loggar med kunden har deras jurister använt dem för att sätta en summa på sitt krav mot er." } }
        ],
        assumptionChallenged: L(["Cutting off the agent removed the attacker.", "Att stänga av agenten tog bort angriparen."]),
        reveals: ["hf-second"],
        narrative: L([
          "Thursday. The external forensic team has finished its first full sweep of the network, beyond the machines that ran the agent.\n\nMost of the estate is clean. On a smaller group of machines, they found something the agent left behind, and it does not need the agent to keep working.",
          "Torsdag. Det externa forensikteamet har gjort sin första fullständiga genomsökning av nätverket, även utanför de datorer som körde agenten.\n\nDet mesta av miljön är rent. På en mindre grupp datorer hittade de något som agenten lämnade efter sig, och det behöver inte agenten för att fortsätta fungera."
        ]),
        injects: [
          inj("i7-1", 4320, "forensicFinding", "irRetainer", "critical", "confirmed", [
            "A second-stage program on {{num.secondStage}} machines — mostly administrators' workstations and management servers — captured credentials and runs on its own schedule, independent of the agent.",
            "Ett program i andra steget på {{num.secondStage}} datorer – främst administratörernas arbetsstationer och förvaltningsservrar – har fångat inloggningsuppgifter och körs enligt eget schema, oberoende av agenten."
          ], { reveals: ["hf-second"], tests: ["lo2"] })
        ],
        charts: [{
          id: "c7-kpi", type: "kpi",
          title: L(["Second-stage findings", "Fynd i andra steget"]),
          data: kpi([
            { id: "second", label: ["Machines with the credential stealer", "Datorer med programmet som stjäl uppgifter"], value: (v) => v.secondStage, tone: "danger" },
            { id: "beacon", label: ["Machines that beaconed", "Datorer som anropat ut"], value: (v) => v.beaconing, tone: "warn" }
          ])
        }],
        questions: {
          technical: [
            q("Which credentials must you assume are stolen, and in what order do you reset them?", "Vilka inloggningsuppgifter måste ni anta är stulna, och i vilken ordning byter ni dem?", ["itOps", "ciso"]),
            q("Can these machines be cleaned, or must they be rebuilt?", "Kan de här datorerna rensas, eller måste de byggas om?", ["itOps", "socLead"]),
            q("What did cutting the agent off miss?", "Vad missade ni genom att bara stänga av agenten?", ["socLead"], "d3")
          ],
          executive: [
            q("Does this change what you tell the customer and the regulator?", "Ändrar det här vad ni säger till kunden och tillsynsmyndigheten?", ["ceo", "legal"]),
            q("Do you extend the independent assessment's scope?", "Utökar ni den oberoende granskningens omfattning?", ["ciso", "ceo"]),
            q("Would you have commissioned the assessment differently?", "Skulle ni ha beställt granskningen på ett annat sätt?", ["ceo"], "d6")
          ]
        },
        challenges: [ch("Administrator credentials were stolen — including those used for the clean-up.", "Administratörernas inloggningsuppgifter har stulits – även de som används i saneringen.")],
        decision: dec("d7", "ciso", ["How do you treat the affected machines and credentials?", "Hur hanterar ni de drabbade datorerna och inloggningsuppgifterna?"], [
          ["Rebuild affected machines from clean images and reset all privileged credentials from a clean workstation.", "Bygg om drabbade datorer från rena avbilder och byt alla privilegierade inloggningsuppgifter från en ren arbetsstation."],
          ["Clean the machines with EDR tools and reset the credentials seen in use.", "Rensa datorerna med EDR-verktyg och byt de inloggningsuppgifter som setts användas."],
          ["Monitor the machines for a week to learn more.", "Bevaka datorerna en vecka för att lära er mer."]
        ], {
          knowns: [["Credentials were captured on administrative machines.", "Inloggningsuppgifter fångades på administrativa datorer."]],
          uncertainties: [["Which captured credentials have already been used.", "Vilka fångade uppgifter som redan har använts."]],
          tradeoffs: {
            operational: ["Rebuilding admin machines slows the whole response.", "Att bygga om administratörsdatorer saktar ner hela hanteringen."],
            security: ["Cleaning in place leaves doubt.", "Rensning på plats lämnar tvivel kvar."],
            legal: ["Evidence must be preserved before rebuilds.", "Spår måste säkras före ombyggnad."],
            reputational: ["A second wave would be devastating.", "En andra våg vore förödande."]
          },
          evaluation: [["Resets credentials from a known-clean workstation", "Byter inloggningsuppgifter från en arbetsstation som är känd som ren"]],
          interrupts: [
            ir("i1", { chosen: "A" }, ["Rebuild and reset", "Bygga om och byta"], [
              io(["The resets hold", "Bytena håller"], ["Two days after the resets, nobody has used any of the old privileged credentials. The team starts to believe the worst is over.", "Två dagar efter bytena har ingen använt någon av de gamla privilegierade uppgifterna. Teamet börjar tro att det värsta är över."], ["No old privileged credential has been used since the reset.", "Ingen gammal privilegierad uppgift har använts sedan bytet."]),
              io(["A knock at the door", "Någon knackar på"], ["An hour after the reset, someone outside tries one of the old administrator passwords against your remote access. It fails. You now know they had it, and that they are still trying.", "En timme efter bytet försöker någon utifrån använda ett av de gamla administratörslösenorden mot er fjärråtkomst. Det misslyckas. Nu vet ni att de hade det, och att de fortfarande försöker."], ["An old administrator password was tried from outside after the reset.", "Ett gammalt administratörslösenord prövades utifrån efter bytet."]),
              io(["Not so clean", "Inte så ren"], ["The forensic team reports that the workstation used for the resets was on the list of affected machines. Every password set from it must be treated as known to the attacker.", "Forensikteamet rapporterar att arbetsstationen som användes för bytena fanns på listan över drabbade datorer. Varje lösenord som satts från den måste behandlas som känt av angriparen."], ["Resets made from one affected workstation must be redone.", "Byten som gjordes från en drabbad arbetsstation måste göras om."], { reopen: true })
            ]),
            ir("i2", { notChosen: "A" }, ["The keys stay out there", "Nycklarna är kvar ute"], [
              io(["A night-time sign-in", "En inloggning i natt"], ["A privileged account that was not reset signs in to a management server at night, from a machine nobody recognises. The session lasts four minutes.", "Ett privilegierat konto som inte byttes loggar in på en förvaltningsserver i natt, från en dator som ingen känner igen. Sessionen varar i fyra minuter."], ["An unreset privileged account was used at night from an unknown machine.", "Ett privilegierat konto som inte bytts användes i natt från en okänd dator."], { reopen: true }),
              io(["The assessor's memo", "Granskarens promemoria"], ["The independent assessor's interim memo states that machines not rebuilt cannot be confirmed clean. The customer receives a copy the same afternoon.", "Den oberoende granskarens delrapport konstaterar att datorer som inte byggts om inte kan bekräftas som rena. Kunden får en kopia samma eftermiddag."], ["The assessor says machines not rebuilt cannot be confirmed clean.", "Granskaren säger att datorer som inte byggts om inte kan bekräftas som rena."], { meters: { trust: -1 } }),
              io(["Two quiet days", "Två lugna dagar"], ["For two days, nothing is seen on the affected machines. Some call it proof the stealer is dormant; others say it only proves you cannot see it.", "I två dagar syns ingenting på de drabbade datorerna. Vissa kallar det ett bevis på att programmet är vilande; andra säger att det bara bevisar att ni inte kan se det."], ["The affected machines have been quiet for two days.", "De drabbade datorerna har varit tysta i två dagar."])
            ]),
            ir("i3", { chosen: "A" }, ["Rebuilding", "Ombyggnaden"], [
              io(["Faster than feared", "Snabbare än befarat"], ["The first batch of machines is rebuilt by afternoon, and their users report everything works. The team estimates the rest within days.", "Den första omgången datorer är ombyggd till eftermiddagen, och användarna säger att allt fungerar. Teamet räknar med att resten är klart inom några dagar."], ["The first batch of rebuilt machines is back in use.", "Den första omgången ombyggda datorer används igen."]),
              io(["Tools nobody can reinstall", "Verktyg ingen kan installera om"], ["Several administrators' machines carry specialist tools nobody has installers for any more. Rebuilding them means losing those tools.", "Flera administratörers datorer har specialverktyg som ingen längre har installationsfiler till. Att bygga om dem innebär att verktygen försvinner."], ["Some admin machines carry tools that cannot be reinstalled.", "Vissa administratörsdatorer har verktyg som inte går att installera om."]),
              io(["The image includes it", "Avbilden innehåller den"], ["The standard build image still includes the vendor's agent, as it has for years. Rebuilt machines come back with it installed.", "Standardavbilden innehåller fortfarande leverantörens agent, som den har gjort i åratal. Ombyggda datorer kommer tillbaka med den installerad."], ["The standard rebuild image includes the vendor's agent.", "Standardavbilden för ombyggnad innehåller leverantörens agent."], { reopen: true })
            ]),
            ir("i4", { chosen: "A" }, ["Resetting everything", "Att byta allt"], [
              io(["Locked out abroad", "Utelåsta på resa"], ["The reset locks out two administrators who are travelling. Until they are back, two systems have nobody who can manage them.", "Bytet låser ute två administratörer som är på resa. Tills de är tillbaka finns det ingen som kan förvalta två system."], ["Two travelling administrators are locked out after the reset.", "Två administratörer på resa är utelåsta efter bytet."]),
              io(["The sealed envelope", "Det förseglade kuvertet"], ["The emergency account, kept in a sealed envelope, turns out to have had the same password for years. Nobody knows who has seen it.", "Nödkontot, som förvaras i ett förseglat kuvert, visar sig ha haft samma lösenord i åratal. Ingen vet vem som har sett det."], ["The emergency account's password had not changed in years.", "Nödkontots lösenord hade inte bytts på flera år."], { reopen: true }),
              io(["A laptop from the box", "En dator direkt ur kartongen"], ["The SOC sets up a brand-new laptop straight from the box for the resets, and the forensic team confirms it is untouched.", "SOC tar fram en helt ny dator direkt ur kartongen för bytena, och forensikteamet bekräftar att den är orörd."], ["Resets are being made from a brand-new, verified laptop.", "Bytena görs från en helt ny, kontrollerad dator."])
            ]),
            ir("i5", { chosen: "B" }, ["Cleaning in place", "Rensning på plats"], [
              io(["A clean bill", "Friskförklarade"], ["{{env.edr|cap}} reports all affected machines clean within an hour. The dashboard is green.", "{{env.edr|cap}} rapporterar alla drabbade datorer som rena inom en timme. Översikten är grön."], ["{{env.edr|cap}} reports the affected machines as clean.", "{{env.edr|cap}} rapporterar de drabbade datorerna som rena."]),
              io(["It comes back", "Det kommer tillbaka"], ["On one machine the program reappears the morning after cleaning, started by a scheduled task the tool did not remove.", "På en dator dyker programmet upp igen morgonen efter rensningen, startat av en schemalagd uppgift som verktyget inte tog bort."], ["The stealer reappeared on one machine after cleaning.", "Programmet dök upp igen på en dator efter rensningen."], { reopen: true }),
              io(["Servers crawl", "Servrarna segar"], ["The deep scan slows the management servers to a crawl for hours, holding up other recovery work.", "Den djupa genomsökningen gör förvaltningsservrarna extremt långsamma i flera timmar och försenar annat återställningsarbete."], ["Deep scans slowed the management servers for hours.", "Djupa genomsökningar gjorde förvaltningsservrarna långsamma i timmar."])
            ]),
            ir("i6", { chosen: "B" }, ["The credentials you kept", "Uppgifterna ni behöll"], [
              io(["A call to the service desk", "Ett samtal till servicedesken"], ["Someone phones the service desk claiming to be an administrator locked out by the resets, and asks for a temporary password. Nobody recognises the voice.", "Någon ringer servicedesken, påstår sig vara en administratör som blivit utelåst av bytena och ber om ett tillfälligt lösenord. Ingen känner igen rösten."], ["Someone posing as an administrator asked the service desk for a password.", "Någon som utgav sig för att vara administratör bad servicedesken om ett lösenord."]),
              io(["Half old, half new", "Hälften gamla, hälften nya"], ["Some administrators have new passwords and others old ones. Scripts that use both fail at random, and operations asks to simply reset everyone.", "En del administratörer har nya lösenord och andra gamla. Skript som använder båda fallerar slumpmässigt, och driften ber att få byta för alla."], ["Mixed old and new credentials are breaking admin scripts.", "Blandade gamla och nya uppgifter får administratörsskript att fallera."], { reopen: true }),
              io(["Unused so far", "Oanvända hittills"], ["Neither the reset credentials nor the ones left unchanged have been seen in use since. Some take that as proof the right ones were reset.", "Varken de bytta uppgifterna eller de som lämnades orörda har setts användas sedan dess. Några tar det som bevis på att rätt uppgifter byttes."], ["No suspicious use of any credential has been seen so far.", "Ingen misstänkt användning av några uppgifter har setts hittills."])
            ]),
            ir("i7", { chosen: "C" }, ["Watching", "Att bevaka"], [
              io(["Useful intelligence", "Användbar underrättelse"], ["On the first day, monitoring reveals the program's schedule and the address it reports to. The analysts are excited by what they are learning.", "Redan första dagen visar bevakningen programmets schema och adressen det rapporterar till. Analytikerna är entusiastiska över vad de lär sig."], ["Monitoring has revealed the stealer's schedule and reporting address.", "Bevakningen har avslöjat programmets schema och rapportadress."]),
              io(["Something leaves", "Något lämnar"], ["Monitoring shows the program sending a small encrypted file out every night. You can see it go; you cannot see what is in it.", "Bevakningen visar att programmet skickar ut en liten krypterad fil varje natt. Ni kan se den lämna; ni kan inte se vad den innehåller."], ["The stealer sends an encrypted file out every night.", "Programmet skickar ut en krypterad fil varje natt."], { reopen: true }),
              io(["Share it live", "Dela det direkt"], ["{{reg.csirt|cap}} asks you to share what you learn in real time with other affected organisations.", "{{reg.csirt|cap}} ber er dela det ni lär er i realtid med andra drabbade organisationer."], ["{{reg.csirt|cap}} wants your monitoring findings shared in real time.", "{{reg.csirt|cap}} vill att era fynd från bevakningen delas i realtid."])
            ]),
            ir("i8", { chosen: "C" }, ["A week of waiting", "En veckas väntan"], [
              io(["Assurance in writing", "Försäkran i skrift"], ["The customer learns that known-infected machines are being left running and demands written confirmation that none of them can reach its network.", "Kunden får veta att kända smittade datorer får fortsätta köra och kräver skriftlig bekräftelse på att ingen av dem kan nå deras nätverk."], ["The customer has demanded written assurance about the infected machines.", "Kunden har krävt skriftlig försäkran om de smittade datorerna."]),
              io(["The insurer's warning", "Försäkringsbolagets varning"], ["Your insurer says that leaving known-compromised machines running on purpose may affect cover for anything that follows.", "Ert försäkringsbolag säger att det kan påverka försäkringsskyddet för allt som följer om kända komprometterade datorer medvetet får fortsätta köra."], ["Your insurer warned that deliberate monitoring may affect cover.", "Försäkringsbolaget varnade för att medveten bevakning kan påverka skyddet."], { reopen: true }),
              io(["“Why am I watched?”", "”Varför bevakas jag?”"], ["Users of the affected machines have been told nothing. One asks the service desk why their machine is “being watched”.", "Användarna av de drabbade datorerna har inte fått veta något. En av dem frågar servicedesken varför hens dator ”bevakas”."], ["Users of affected machines have noticed they are being monitored.", "Användare av drabbade datorer har märkt att de bevakas."])
            ])
          ],
          pushback: {
            A: [
              pb(["Where the images lived", "Var avbilderna fanns"], ["Your clean images are stored on a management server, one of the machines where the stealer was found. How clean is an image that sat on a compromised server, and what do you rebuild from instead?", "Era rena avbilder ligger på en förvaltningsserver, en av de datorer där programmet som stjäl uppgifter hittades. Hur ren är en avbild som har legat på en komprometterad server, och vad bygger ni om från i stället?"]),
              pb(["Everything at once?", "Allt på en gång?"], ["Resetting every privileged credential also breaks service accounts across the estate, and nightly jobs will fail. Do you reset everything at once and accept outages, or in waves and leave stolen credentials valid for longer?", "Att byta alla privilegierade inloggningsuppgifter slår också ut tjänstekonton i hela miljön, och nattliga jobb kommer att fallera. Byter ni allt på en gång och accepterar avbrott, eller i omgångar och låter stulna uppgifter gälla längre?"]),
              pb(["Image first", "Säkra först"], ["Legal and the independent assessor insist every affected machine is imaged for evidence before it is rebuilt, which adds days. The attacker's credentials stay useful while you wait. Do you rebuild now, or preserve first?", "Juristen och den oberoende granskaren kräver att varje drabbad dator kopieras som bevis innan den byggs om, vilket lägger till flera dagar. Angriparens uppgifter förblir användbara medan ni väntar. Bygger ni om nu, eller säkrar ni först?"])
            ],
            B: [
              pb(["The tool that missed it", "Verktyget som missade det"], ["Your EDR ran on these machines the whole time and did not find this program; the external forensic team did. Why trust the same tool to declare them clean?", "Er EDR körde på de här datorerna hela tiden och hittade inte programmet; det gjorde det externa forensikteamet. Varför lita på samma verktyg för att förklara dem rena?"]),
              pb(["Stolen but unused", "Stulna men oanvända"], ["“Seen in use” only covers what your logs show. Credentials that were captured but not yet used look exactly like credentials never stolen. Which ones are you knowingly leaving valid?", "”Setts användas” täcker bara det era loggar visar. Uppgifter som fångats men ännu inte använts ser exakt ut som uppgifter som aldrig stulits. Vilka låter ni medvetet fortsätta gälla?"]),
              pb(["“Cleaned” will not do", "”Rensade” räcker inte"], ["The customer's lawyers ask whether the affected machines were rebuilt. An answer of “cleaned with tools” will not get the link restored. Do you explain the difference, or redo the work?", "Kundens advokater frågar om de drabbade datorerna har byggts om. Ett svar om att de ”rensats med verktyg” får inte förbindelsen återställd. Förklarar ni skillnaden, eller gör ni om arbetet?"])
            ],
            C: [
              pb(["A week with the keys", "En vecka med nycklarna"], ["Every privileged credential captured stays valid for the week you watch, and the attacker can use them from anywhere, not only these machines. What are you hoping to learn that justifies leaving the keys in their hands?", "Varje privilegierad uppgift som fångats fortsätter gälla under veckan ni bevakar, och angriparen kan använda dem varifrån som helst, inte bara från de här datorerna. Vad hoppas ni lära er som motiverar att lämna nycklarna i deras händer?"]),
              pb(["The assessor cannot sign", "Granskaren kan inte skriva under"], ["The independent assessor says they cannot confirm your environment is clean while known compromised machines are left running on purpose. The customer link stays down at least another week. Who tells the customer?", "Den oberoende granskaren säger att de inte kan bekräfta att er miljö är ren så länge kända komprometterade datorer medvetet får fortsätta köra. Kundförbindelsen förblir nere minst en vecka till. Vem berättar det för kunden?"]),
              pb(["Admins refuse to log in", "Administratörerna vägrar logga in"], ["Administrators asked to keep working on machines they know are compromised refuse to type their privileged passwords into them. Do you order them to, or let the response stall for a week?", "Administratörer som ombeds fortsätta arbeta på datorer de vet är komprometterade vägrar att skriva in sina privilegierade lösenord där. Beordrar ni dem, eller låter ni hanteringen stå still en vecka?"])
            ]
          }
        }),
        facilitator: fac(
          ["The persistence lesson in a supply-chain setting.", "Lärdomen om persistens i en leveranskedjemiljö."],
          ["Rebuilds from clean images and credential resets performed from clean machines.", "Ombyggnad från rena avbilder och byten av inloggningsuppgifter från rena datorer."],
          [["Ask: which machine will you trust to reset the passwords from?", "Fråga: vilken dator litar ni på att byta lösenorden från?"]]
        )
      },
      {
        id: "p8",
        priority: 4,
        clock: 7200,
        title: L(["The clean release", "Den rena versionen"]),
        twist: L(["Earlier versions back to 7.3.8 were also tainted — and the new “clean” release cannot be verified independently.", "Även tidigare versioner tillbaka till 7.3.8 var smittade – och den nya ”rena” versionen kan inte verifieras oberoende."]),
        twistKind: "impact",
        reconsider: { decision: "d3", pressure: { en: "Versions back to 7.3.8 were tainted too. For an agent you cannot trust at any version, was your choice for the estate the right one?", sv: "Även versioner tillbaka till 7.3.8 var manipulerade. För en agent ni inte kan lita på i någon version, var ert val för hela miljön det rätta?" } },
        assumptionChallenged: L(["The vendor's clean release ends the problem.", "Leverantörens rena version löser problemet."]),
        reveals: ["hf-earlier"],
        narrative: L([
          "A week later. {{supplier.vendor}} publishes a rebuilt version 7.4.3 and a report on what happened in its build system.\n\nOperations wants the agent back as soon as possible: a week of manual work has exhausted the service desk. The report is long and apologetic. It also contains a paragraph that nobody in the room likes.",
          "En vecka senare. {{supplier.vendor}} publicerar en ombyggd version 7.4.3 och en rapport om vad som hände i deras byggmiljö.\n\nDriften vill ha tillbaka agenten så snart som möjligt: en vecka av manuellt arbete har utmattat servicedesken. Rapporten är lång och ursäktande. Den innehåller också ett stycke som ingen i rummet tycker om."
        ]),
        injects: [
          inj("i8-1", 7200, "supplierNotice", "vendor", "high", "confirmed", [
            "The vendor's report admits that versions from 7.3.8 onwards contained the dormant loader, which only 7.4.2 activated. Version 7.4.3 is built on a new pipeline. No independent verification is offered yet.",
            "Leverantörens rapport medger att versioner från och med 7.3.8 innehöll den vilande laddaren, som bara 7.4.2 aktiverade. Version 7.4.3 är byggd i en ny byggmiljö. Någon oberoende verifiering erbjuds ännu inte."
          ], { reveals: ["hf-earlier"], tests: ["lo1", "lo4"] })
        ],
        questions: {
          technical: [
            q("What evidence would you need before reinstalling any version?", "Vilka bevis skulle ni behöva innan ni installerar någon version igen?", ["ciso", "itOps"]),
            q("How would you detect misbehaviour by a reinstalled agent quickly?", "Hur skulle ni snabbt upptäcka om en återinstallerad agent beter sig fel?", ["socLead"]),
            q("Looking back, would rolling back to 7.4.1 have helped?", "Så här i efterhand – hade en återgång till 7.4.1 hjälpt?", ["cio"], "d3")
          ],
          executive: [
            q("What conditions do you put on the vendor before trusting it again?", "Vilka villkor ställer ni på leverantören innan ni litar på den igen?", ["supplierManager", "ceo"]),
            q("Does the customer accept a reinstalled agent in your environment?", "Godtar kunden en återinstallerad agent i er miljö?", ["ceo"]),
            q("Would you handle the vendor differently from day one?", "Skulle ni hantera leverantören annorlunda från första dagen?", ["ciso"], "d2")
          ]
        },
        challenges: [ch("Without the agent, IT management stays manual and expensive.", "Utan agenten förblir IT-förvaltningen manuell och dyr.")],
        decision: dec("d8", "cio", ["Do you reinstall the vendor's agent?", "Installerar ni leverantörens agent igen?"], [
          ["Only after independent verification, contractual security commitments and strict network limits.", "Först efter oberoende verifiering, avtalade säkerhetsåtaganden och strikta nätverksbegränsningar."],
          ["Reinstall 7.4.3 now with close monitoring.", "Installera 7.4.3 nu med noggrann bevakning."],
          ["Do not reinstall; start replacing the vendor.", "Installera inte igen; börja ersätta leverantören."]
        ], {
          knowns: [["Every version since 7.3.8 was tainted.", "Varje version sedan 7.3.8 var smittad."]],
          uncertainties: [["Whether the new pipeline is truly clean.", "Om den nya byggmiljön verkligen är ren."]],
          tradeoffs: {
            operational: ["Delay keeps operations manual.", "En fördröjning håller förvaltningen manuell."],
            security: ["Trusting without verification repeats the original mistake.", "Att lita utan verifiering upprepar det ursprungliga misstaget."],
            legal: ["Your contract may give you few rights to demand evidence.", "Ert avtal kanske ger er få rättigheter att kräva bevis."],
            reputational: ["Customers will ask why you trust the vendor again.", "Kunderna kommer att fråga varför ni litar på leverantören igen."]
          },
          evaluation: [["Makes renewed trust conditional on evidence", "Gör förnyat förtroende villkorat av bevis"]],
          interrupts: [
            ir("i1", { chosen: "B" }, ["The agent is back", "Agenten är tillbaka"], [
              io(["Back to normal", "Tillbaka till det normala"], ["Within a day of reinstalling, the service desk queue halves and no alert has fired on 7.4.3. Operations sends the room a thank-you note.", "Inom ett dygn efter återinstallationen halveras kön i servicedesken, och inget larm har gått på 7.4.3. Driften skickar ett tack till rummet."], ["7.4.3 has run for a day without alerts; the queue has halved.", "7.4.3 har körts ett dygn utan larm; kön har halverats."]),
              io(["The customer walks away", "Kunden backar"], ["The affected customer hears that the vendor's agent is back in your estate before any independent check. They suspend all talk of reconnecting.", "Den drabbade kunden får höra att leverantörens agent är tillbaka i er miljö före någon oberoende kontroll. De avbryter alla samtal om återanslutning."], ["The customer has suspended reconnection talks until the agent is verified.", "Kunden har avbrutit samtalen om återanslutning tills agenten är verifierad."], { reopen: true, meters: { trust: -1 } }),
              io(["An unfamiliar address", "En okänd adress"], ["Monitoring shows 7.4.3 agents contacting an address you have not seen before. The vendor says it is a new licensing server and sends documentation that nobody can check.", "Bevakningen visar att 7.4.3-agenter kontaktar en adress ni inte har sett förut. Leverantören säger att det är en ny licensserver och skickar dokumentation som ingen kan kontrollera."], ["7.4.3 contacts a new address the vendor says is for licensing.", "7.4.3 kontaktar en ny adress som leverantören säger är för licenser."])
            ]),
            ir("i2", { notChosen: "B" }, ["Still without the agent", "Fortfarande utan agenten"], [
              io(["A date for verification", "Ett datum för verifiering"], ["The vendor announces that a third party will verify the new build pipeline, with results in six weeks. The service desk asks if it can hold on that long.", "Leverantören meddelar att en tredje part ska verifiera den nya byggmiljön, med resultat om sex veckor. Servicedesken frågar om den orkar så länge."], ["The vendor promises third-party verification within six weeks.", "Leverantören lovar verifiering av tredje part inom sex veckor."]),
              io(["Teams install it anyway", "Team installerar ändå"], ["The SOC finds 7.4.3 on machines in two departments. Their managers installed it themselves to get their people working again, and see no reason to apologise.", "SOC hittar 7.4.3 på datorer på två avdelningar. Cheferna där installerade den själva för att få sin personal att fungera igen och ser ingen anledning att be om ursäkt."], ["Some teams installed 7.4.3 themselves without approval.", "Vissa team installerade 7.4.3 själva utan godkännande."], { reopen: true }),
              io(["A missed update", "En missad uppdatering"], ["Without central patching, a routine monthly security update was missed on a group of servers. Nobody noticed until the auditors asked.", "Utan central patchning missades en rutinmässig månatlig säkerhetsuppdatering på en grupp servrar. Ingen märkte det förrän revisorerna frågade."], ["A routine security update was missed on a group of servers.", "En rutinmässig säkerhetsuppdatering missades på en grupp servrar."])
            ]),
            ir("i3", { chosen: "A" }, ["Your conditions", "Era villkor"], [
              io(["Accepted in principle", "Godtaget i princip"], ["The vendor accepts your conditions in principle, faster than expected, and offers to pay for the verification. It looks like a turning point.", "Leverantören godtar era villkor i princip, snabbare än väntat, och erbjuder sig att betala för verifieringen. Det ser ut som en vändpunkt."], ["The vendor accepted your conditions in principle and offered to pay.", "Leverantören godtog era villkor i princip och erbjöd sig att betala."]),
              io(["Everyone else is back", "Alla andra är tillbaka"], ["Most other affected companies in your sector have already reinstalled 7.4.3. Your service desk hears it from peers every day.", "De flesta andra drabbade företag i er bransch har redan installerat 7.4.3. Er servicedesk hör det från kollegor varje dag."], ["Most sector peers have already reinstalled 7.4.3.", "De flesta i branschen har redan installerat 7.4.3 igen."]),
              io(["Half the features", "Hälften av funktionerna"], ["Testing shows that under strict network limits, half the agent's features stop working, including remote support.", "Tester visar att med strikta nätverksbegränsningar slutar hälften av agentens funktioner att fungera, bland annat fjärrsupporten."], ["Strict network limits disable half the agent's features.", "Strikta nätverksbegränsningar slår ut hälften av agentens funktioner."], { reopen: true })
            ]),
            ir("i4", { chosen: "A" }, ["Verifying", "Att verifiera"], [
              io(["Build it yourselves", "Bygg den själva"], ["The vendor offers source access so you can rebuild 7.4.3 yourselves and compare. Nobody in your team has done that before.", "Leverantören erbjuder tillgång till källkoden så att ni själva kan bygga 7.4.3 och jämföra. Ingen i ert team har gjort det förut."], ["The vendor offered source access to let you rebuild 7.4.3.", "Leverantören erbjöd tillgång till källkoden så att ni kan bygga 7.4.3 själva."]),
              io(["A quiet pilot", "En lugn pilot"], ["A small pilot group has run 7.4.3 under strict limits for a week with no alerts. Operations wants to expand it now, before verification.", "En liten pilotgrupp har kört 7.4.3 med strikta begränsningar i en vecka utan larm. Driften vill utöka den nu, före verifieringen."], ["A pilot group has run 7.4.3 for a week without alerts.", "En pilotgrupp har kört 7.4.3 i en vecka utan larm."], { reopen: true }),
              io(["The customer agrees", "Kunden håller med"], ["The affected customer says your conditions are what it would require too, and asks to see the verification result.", "Den drabbade kunden säger att era villkor är vad den själv skulle kräva och ber att få se resultatet av verifieringen."], ["The customer endorsed your conditions and wants the results.", "Kunden ställde sig bakom era villkor och vill se resultatet."], { meters: { trust: 1 } })
            ]),
            ir("i5", { chosen: "B" }, ["The reinstall", "Återinstallationen"], [
              io(["Old versions linger", "Gamla versioner ligger kvar"], ["After the reinstall, the SOC finds a group of machines with an older version still present alongside 7.4.3, because the installer did not remove it.", "Efter återinstallationen hittar SOC en grupp datorer där en äldre version finns kvar bredvid 7.4.3, eftersom installationsprogrammet inte tog bort den."], ["Some machines kept an older agent version alongside 7.4.3.", "Vissa datorer har kvar en äldre agentversion bredvid 7.4.3."], { reopen: true }),
              io(["The supervisor asks", "Tillsynen frågar"], ["{{reg.supervisor|cap}} asks what verification you did before reinstalling software from a vendor known to have been compromised.", "{{reg.supervisor|cap}} frågar vilken verifiering ni gjorde innan ni installerade programvara från en leverantör som är känd för att ha blivit komprometterad."], ["{{reg.supervisor|cap}} has asked what you verified before reinstalling.", "{{reg.supervisor|cap}} har frågat vad ni verifierade före återinstallationen."], { meters: { regulator: 1 } }),
              io(["A reference customer", "En referenskund"], ["The vendor asks to name you publicly as a customer that “has restored full confidence” in 7.4.3.", "Leverantören vill nämna er offentligt som en kund som ”har återfått fullt förtroende” för 7.4.3."], ["The vendor wants to cite you as a customer with restored confidence.", "Leverantören vill lyfta fram er som en kund med återfått förtroende."])
            ]),
            ir("i6", { chosen: "B" }, ["Watching 7.4.3", "Att bevaka 7.4.3"], [
              io(["Drowning in alerts", "Drunknar i larm"], ["Monitoring produces hundreds of low-level alerts a day about normal agent behaviour. Analysts are starting to skim past them.", "Bevakningen ger hundratals larm på låg nivå varje dag om agentens normala beteende. Analytikerna börjar skumma förbi dem."], ["Analysts are swamped by low-level alerts about the agent.", "Analytikerna översköljs av larm på låg nivå om agenten."]),
              io(["A first analysis", "En första analys"], ["An independent security firm publishes a first analysis of 7.4.3 and finds nothing malicious in the parts it examined.", "Ett oberoende säkerhetsföretag publicerar en första analys av 7.4.3 och hittar inget skadligt i de delar det har undersökt."], ["A first independent analysis found nothing malicious in parts of 7.4.3.", "En första oberoende analys hittade inget skadligt i delar av 7.4.3."]),
              io(["Here comes 7.4.4", "Här kommer 7.4.4"], ["Days after you reinstall, the vendor releases 7.4.4 with “stability fixes”. Auto-update is on.", "Några dagar efter återinstallationen släpper leverantören 7.4.4 med ”stabilitetsförbättringar”. Automatisk uppdatering är påslagen."], ["The vendor has released 7.4.4, and auto-update is on.", "Leverantören har släppt 7.4.4, och automatisk uppdatering är påslagen."], { reopen: true })
            ]),
            ir("i7", { chosen: "C" }, ["Starting the replacement", "Att börja ersätta"], [
              io(["A formal tender", "En formell upphandling"], ["Procurement says a replacement of this size needs a formal tender, and the steps cannot be shortened.", "Inköp säger att ett byte av den här storleken kräver en formell upphandling, och stegen går inte att korta."], ["A formal tender is required and cannot be shortened.", "En formell upphandling krävs och går inte att korta."]),
              io(["An offer to stay", "Ett erbjudande om att stanna"], ["Hearing you are leaving, the vendor offers a year free of charge and an independent audit of its pipeline if you stay.", "När leverantören hör att ni lämnar erbjuder den ett år utan kostnad och en oberoende granskning av byggmiljön om ni stannar."], ["The vendor offered a free year and an audit if you stay.", "Leverantören erbjöd ett gratis år och en granskning om ni stannar."]),
              io(["The bridge does not reach", "Bron räcker inte"], ["The interim tool chosen to bridge the gap cannot manage some production machines that still need the old agent's functions.", "Det tillfälliga verktyget som ska överbrygga glappet kan inte förvalta vissa produktionsdatorer som fortfarande behöver den gamla agentens funktioner."], ["The interim tool cannot manage some production machines.", "Det tillfälliga verktyget kan inte förvalta vissa produktionsdatorer."], { reopen: true })
            ]),
            ir("i8", { chosen: "C" }, ["Staying manual", "Att fortsätta manuellt"], [
              io(["Two resignations", "Två uppsägningar"], ["Two experienced members of the service desk hand in their notice, citing exhaustion.", "Två erfarna medarbetare i servicedesken säger upp sig och hänvisar till utmattning."], ["Two experienced service desk staff have resigned.", "Två erfarna medarbetare i servicedesken har sagt upp sig."], { reopen: true }),
              io(["A rhythm", "En rytm"], ["A week into manual routines, the service desk has found a rhythm and the queue is stable. Some wonder whether the agent was ever needed.", "En vecka in i de manuella rutinerna har servicedesken hittat en rytm och kön är stabil. Några undrar om agenten någonsin behövdes."], ["Manual routines have stabilised the service desk queue.", "De manuella rutinerna har stabiliserat kön i servicedesken."]),
              io(["The strongest signal", "Den starkaste signalen"], ["The affected customer says your decision not to reinstall is the strongest signal you have sent yet.", "Den drabbade kunden säger att ert beslut att inte installera igen är den starkaste signal ni hittills har skickat."], ["The customer called not reinstalling your strongest signal yet.", "Kunden kallade beslutet att inte installera igen er starkaste signal hittills."], { meters: { trust: 1 } })
            ])
          ],
          pushback: {
            A: [
              pb(["Weeks or months?", "Veckor eller månader?"], ["The service desk has worked manually for a week, and nobody can say when independent verification will be done. Operations asks whether to plan for weeks or months. What do you tell them?", "Servicedesken har arbetat manuellt i en vecka, och ingen kan säga när en oberoende verifiering är klar. Driften frågar om de ska planera för veckor eller månader. Vad svarar ni?"]),
              pb(["The vendor pushes back", "Leverantören säger emot"], ["The vendor says it will not renegotiate the contract mid-term, and that verification will be offered to all customers on its own timetable. Your conditions may simply not be met. Do you wait, or soften them?", "Leverantören säger att den inte omförhandlar avtalet under löptiden och att verifiering erbjuds alla kunder enligt dess egen tidplan. Era villkor kanske helt enkelt inte uppfylls. Väntar ni, eller mjukar ni upp dem?"]),
              pb(["What counts as verified?", "Vad räknas som verifierat?"], ["The vendor proposes an assessment firm it has worked with before. Every release since 7.3.8 passed whatever checks existed. What would an independent verification actually have to show before you trust it?", "Leverantören föreslår ett granskningsföretag som den har anlitat tidigare. Varje version sedan 7.3.8 klarade de kontroller som fanns. Vad skulle en oberoende verifiering faktiskt behöva visa innan ni litar på den?"])
            ],
            B: [
              pb(["Months without an alert", "Månader utan larm"], ["The loader sat dormant in versions you ran for months without a single alert. What will close monitoring catch now that it did not catch then?", "Laddaren låg vilande i versioner som ni körde i månader utan ett enda larm. Vad kommer noggrann bevakning att fånga nu som den inte fångade då?"]),
              pb(["The customer is watching", "Kunden ser på"], ["The customer's security manager says that reinstalling the vendor's agent before independent verification ends the discussion about reconnecting. Is getting operations back worth losing the customer link?", "Kundens säkerhetschef säger att om ni installerar leverantörens agent igen före en oberoende verifiering är diskussionen om att koppla upp förbindelsen över. Är det värt att förlora kundförbindelsen för att få tillbaka driften?"]),
              pb(["Who does the watching?", "Vem bevakar?"], ["Close monitoring means analysts watching every agent connection around the clock, and your SOC is already stretched by the clean-up. Who does the watching, and for how long before you call it safe?", "Noggrann bevakning innebär att analytiker följer varje agentförbindelse dygnet runt, och er SOC är redan hårt belastad av saneringen. Vem bevakar, och hur länge innan ni kallar det säkert?"])
            ],
            C: [
              pb(["Replacing is not replaced", "Att byta är inte att ha bytt"], ["Starting a replacement does not give you a replacement. Until a new tool is chosen, bought and rolled out, the service desk stays manual. How long can operations really run like this?", "Att börja byta ger er inte en ersättare. Tills ett nytt verktyg är valt, köpt och utrullat förblir servicedesken manuell. Hur länge kan driften verkligen fungera så här?"]),
              pb(["The next vendor's pipeline", "Nästa leverantörs byggmiljö"], ["Every alternative on the table also pushes signed updates from its own build system, which nobody has examined. What makes the next vendor's pipeline more trustworthy than this one's rebuilt one?", "Varje alternativ på bordet skickar också ut signerade uppdateringar från sin egen byggmiljö, som ingen har granskat. Vad gör nästa leverantörs byggmiljö mer pålitlig än den här leverantörens ombyggda?"]),
              pb(["Security or optics?", "Säkerhet eller fasad?"], ["Service owners say a new tool means migrations, retraining and new risk in systems that worked for years. One asks openly whether this is about security or about being seen to act. How do you answer?", "Systemägarna säger att ett nytt verktyg innebär migreringar, ny utbildning och nya risker i system som har fungerat i åratal. En av dem frågar öppet om det här handlar om säkerhet eller om att synas agera. Vad svarar ni?"])
            ]
          }
        }),
        facilitator: fac(
          ["Trust after betrayal. The best groups define what evidence would suffice.", "Förtroende efter ett svek. De bästa grupperna definierar vilka bevis som räcker."],
          ["Reinstallation only under independent verification and contractual commitments.", "Återinstallation endast med oberoende verifiering och avtalade åtaganden."],
          [["Ask: what would the vendor have to show you?", "Fråga: vad skulle leverantören behöva visa er?"]]
        )
      },
      {
        id: "p9",
        priority: 5,
        clock: 10080,
        title: L(["You cannot simply leave", "Ni kan inte bara gå"]),
        twist: L(["Procurement says no alternative vendor can replace this one in under {{num.replaceMonths}} months.", "Inköp säger att ingen annan leverantör kan ersätta den här på mindre än {{num.replaceMonths}} månader."]),
        twistKind: "impact",
        assumptionChallenged: L(["If a supplier fails us, we can switch.", "Om en leverantör sviker oss kan vi byta."]),
        narrative: L([
          "Two weeks later. The board wants to understand how one supplier could put the whole organisation and a key customer at risk at the same time.\n\nThe obvious answer is to replace the supplier. Procurement has looked at the contract and the market, and the obvious answer is not as simple as it sounds.",
          "Två veckor senare. Styrelsen vill förstå hur en enda leverantör kunde sätta hela organisationen och en viktig kund i fara samtidigt.\n\nDet självklara svaret är att byta leverantör. Inköp har gått igenom avtalet och marknaden, och det självklara svaret är inte så enkelt som det låter."
        ]),
        injects: [
          inj("i9-1", 10080, "email", "person.supplierManager", "medium", "confirmed", [
            "“Replacing the agent means a new tender, migration and retraining. Realistic estimate: {{num.replaceMonths}} months. Our contract has no security clauses, no audit right and no exit support.”",
            "”Att ersätta agenten innebär ny upphandling, migrering och utbildning. Realistisk bedömning: {{num.replaceMonths}} månader. Vårt avtal saknar säkerhetsklausuler, granskningsrätt och stöd vid avveckling.”"
          ], { tests: ["lo4"] })
        ],
        questions: {
          technical: [
            q("How do you limit what any management tool can do, whoever supplies it?", "Hur begränsar ni vad ett förvaltningsverktyg kan göra, oavsett vem som levererar det?", ["ciso", "networkLead"]),
            q("Which other suppliers have this level of access?", "Vilka andra leverantörer har den här nivån av åtkomst?", ["ciso", "itOps"]),
            q("What would you have needed on day one to decide faster?", "Vad hade ni behövt första dagen för att kunna besluta snabbare?", ["incidentCommander"], "d1")
          ],
          executive: [
            q("How do you govern critical suppliers from now on?", "Hur styr ni kritiska leverantörer framöver?", ["supplierManager", "ceo"]),
            q("Which clauses must every critical contract contain?", "Vilka klausuler måste varje kritiskt avtal innehålla?", ["legal", "supplierManager"]),
            q("Do your decisions about reinstalling the vendor still hold?", "Står sig era beslut om att återinstallera leverantören?", ["ceo"], "d8")
          ]
        },
        challenges: [ch("Switching takes more than a year; staying means trusting the same vendor.", "Att byta tar mer än ett år; att stanna innebär att lita på samma leverantör.")],
        decision: dec("d9", "ceo", ["What is your supplier strategy?", "Vilken är er leverantörsstrategi?"], [
          ["Stay for now under new security clauses, while preparing a planned exit.", "Stanna tills vidare med nya säkerhetsklausuler och förbered samtidigt en planerad avveckling."],
          ["Start replacing the vendor immediately.", "Börja ersätta leverantören omedelbart."],
          ["Stay and rely on the vendor's improvements.", "Stanna och lita på leverantörens förbättringar."]
        ], {
          knowns: [["The contract lacks security clauses and exit support.", "Avtalet saknar säkerhetsklausuler och stöd vid avveckling."]],
          uncertainties: [["Whether any alternative is safer.", "Om något alternativ är säkrare."]],
          tradeoffs: {
            operational: ["Replacing is long and disruptive.", "Att byta är långt och störande."],
            security: ["Staying without leverage changes nothing.", "Att stanna utan påtryckningsmedel förändrar ingenting."],
            legal: ["New clauses need negotiation power you may now have.", "Nya klausuler kräver en förhandlingsposition som ni kanske nu har."],
            reputational: ["Customers and regulators expect visible supplier governance.", "Kunder och tillsynsmyndigheter förväntar sig synlig leverantörsstyrning."]
          },
          evaluation: [["Builds security and exit terms into critical contracts", "Bygger in säkerhets- och avvecklingsvillkor i kritiska avtal"]],
          interrupts: [
            ir("i1", { chosen: "B" }, ["Leaving now", "Att lämna nu"], [
              io(["Eager alternatives", "Ivriga alternativ"], ["Two alternative vendors respond within days, both promising a fast migration and a security review of their own. The board is pleased that something is moving.", "Två alternativa leverantörer svarar inom några dagar, båda med löften om snabb migrering och en egen säkerhetsgranskning. Styrelsen är nöjd med att något händer."], ["Two alternative vendors are keen and promise a fast migration.", "Två alternativa leverantörer är ivriga och lovar en snabb migrering."]),
              io(["Support slows down", "Supporten saktar in"], ["The vendor learns of the tender and moves you to its standard support tier. A routine fix you need now takes weeks, and you still depend on them for {{num.replaceMonths}} months.", "Leverantören får veta om upphandlingen och flyttar er till sin vanliga supportnivå. En rutinrättning ni behöver nu tar veckor, och ni är fortfarande beroende av dem i {{num.replaceMonths}} månader."], ["The vendor has moved you to its standard support tier.", "Leverantören har flyttat er till sin vanliga supportnivå."], { reopen: true }),
              io(["No budget yet", "Ingen budget ännu"], ["Finance points out that the replacement is not in any budget. The board supports the decision but asks for a cost estimate before it approves anything.", "Ekonomi påpekar att bytet inte finns i någon budget. Styrelsen stöder beslutet men vill ha en kostnadsuppskattning innan den godkänner något."], ["The replacement has no budget; the board wants a cost estimate.", "Bytet saknar budget; styrelsen vill ha en kostnadsuppskattning."])
            ]),
            ir("i2", { notChosen: "B" }, ["Staying with the vendor", "Att stanna hos leverantören"], [
              io(["The vendor offers terms", "Leverantören erbjuder villkor"], ["The vendor offers security clauses and an audit right at the next renewal, without being asked twice. It sounds like progress; nobody has read the details yet.", "Leverantören erbjuder säkerhetsklausuler och granskningsrätt vid nästa förnyelse, utan att behöva bli tillfrågad två gånger. Det låter som ett framsteg; ingen har läst detaljerna ännu."], ["The vendor has offered security clauses and an audit right at renewal.", "Leverantören har erbjudit säkerhetsklausuler och granskningsrätt vid förnyelsen."]),
              io(["The customer asks why", "Kunden frågar varför"], ["The affected customer writes to your CEO asking why you are staying with the vendor whose software was used to reach them. They want an answer before the next contract review.", "Den drabbade kunden skriver till er vd och frågar varför ni stannar hos den leverantör vars programvara användes för att nå dem. De vill ha ett svar före nästa avtalsgenomgång."], ["The customer has asked in writing why you are staying with the vendor.", "Kunden har skriftligen frågat varför ni stannar hos leverantören."], { reopen: true, meters: { trust: -1 } }),
              io(["An exit plan requested", "En avvecklingsplan begärs"], ["{{reg.supervisor|cap}} asks for your exit plans for critical ICT suppliers. It is unclear whether this goes to everyone in the sector or only to you.", "{{reg.supervisor|cap}} begär era avvecklingsplaner för kritiska IT-leverantörer. Det är oklart om begäran går till alla i branschen eller bara till er."], ["{{reg.supervisor|cap}} has asked for exit plans for critical suppliers.", "{{reg.supervisor|cap}} har begärt avvecklingsplaner för kritiska leverantörer."], { meters: { regulator: 1 } })
            ]),
            ir("i3", { chosen: "A" }, ["Negotiating clauses", "Att förhandla klausuler"], [
              io(["Model clauses", "Mallklausuler"], ["A sector group shares a set of model security clauses that other customers are already demanding. The vendor is used to them.", "En branschgrupp delar en uppsättning mallklausuler för säkerhet som andra kunder redan kräver. Leverantören är van vid dem."], ["Model security clauses are circulating among the vendor's customers.", "Mallklausuler för säkerhet sprids bland leverantörens kunder."]),
              io(["Keep our report quiet", "Håll vår rapport tyst"], ["The vendor agrees to the clauses only if its incident report stays confidential, including from your regulator.", "Leverantören går med på klausulerna bara om dess incidentrapport förblir konfidentiell, även gentemot er tillsynsmyndighet."], ["The vendor ties the clauses to keeping its report confidential.", "Leverantören kopplar klausulerna till att dess rapport hålls konfidentiell."], { reopen: true }),
              io(["A thin first draft", "Ett tunt första utkast"], ["The vendor's first draft gives you an audit right once every three years, with sixty days' notice.", "Leverantörens första utkast ger er granskningsrätt en gång vart tredje år, med sextio dagars varsel."], ["The vendor's first draft offers a very limited audit right.", "Leverantörens första utkast ger en mycket begränsad granskningsrätt."])
            ]),
            ir("i4", { chosen: "A" }, ["Planning the exit", "Att planera avvecklingen"], [
              io(["Word gets out", "Det läcker ut"], ["The vendor hears about your exit planning from a consultant you approached, and asks whether the new clauses are worth negotiating at all.", "Leverantören får höra om er avvecklingsplanering från en konsult ni har kontaktat och frågar om de nya klausulerna alls är värda att förhandla om."], ["The vendor knows you are planning an exit.", "Leverantören vet att ni planerar en avveckling."], { reopen: true }),
              io(["The price of leaving", "Priset för att lämna"], ["The first estimate for the planned exit is larger than a full year's IT budget.", "Den första uppskattningen för den planerade avvecklingen är större än ett helt års IT-budget."], ["The exit estimate exceeds a year's IT budget.", "Uppskattningen för avvecklingen överstiger ett års IT-budget."]),
              io(["Unanimous", "Enhälligt"], ["The board approves both tracks unanimously and asks for quarterly updates.", "Styrelsen godkänner båda spåren enhälligt och vill ha en uppdatering varje kvartal."], ["The board approved staying under new terms while planning an exit.", "Styrelsen godkände att stanna på nya villkor och planera en avveckling."])
            ]),
            ir("i5", { chosen: "B" }, ["The tender", "Upphandlingen"], [
              io(["One full bid", "Ett fullständigt anbud"], ["Only one alternative vendor submits a full bid; the others decline because of the timeline.", "Bara en alternativ leverantör lämnar ett fullständigt anbud; de andra avstår på grund av tidplanen."], ["Only one alternative vendor submitted a full bid.", "Bara en alternativ leverantör lämnade ett fullständigt anbud."], { reopen: true }),
              io(["A footnote", "En fotnot"], ["Due diligence finds that the leading alternative had its own security incident two years ago, disclosed only in a footnote.", "Granskningen visar att det ledande alternativet hade en egen säkerhetsincident för två år sedan, redovisad bara i en fotnot."], ["The leading alternative had a past incident, disclosed only in a footnote.", "Det ledande alternativet har haft en incident, redovisad bara i en fotnot."]),
              io(["Time to learn", "Tid att lära sig"], ["IT staff who have used the current agent for years ask for retraining time, and warn that a rushed migration will cause mistakes.", "IT-personal som har använt den nuvarande agenten i åratal ber om tid för utbildning och varnar för att en forcerad migrering leder till misstag."], ["IT staff warn that migration without retraining will cause mistakes.", "IT-personalen varnar för misstag om migreringen sker utan utbildning."])
            ]),
            ir("i6", { chosen: "B" }, ["Still dependent", "Fortfarande beroende"], [
              io(["A termination fee", "En avgift för att säga upp"], ["Legal finds an early-termination fee in the contract that applies if you leave before the term ends.", "Juristen hittar en avgift i avtalet för förtida uppsägning som gäller om ni lämnar före avtalstidens slut."], ["The contract carries an early-termination fee.", "Avtalet innehåller en avgift för förtida uppsägning."], { reopen: true }),
              io(["The customer welcomes it", "Kunden välkomnar det"], ["The affected customer welcomes the decision and agrees to start talks about reconnecting.", "Den drabbade kunden välkomnar beslutet och går med på att inleda samtal om återanslutning."], ["The customer welcomed the decision to replace the vendor.", "Kunden välkomnade beslutet att byta leverantör."], { meters: { trust: 1 } }),
              io(["Not supported", "Stöds inte"], ["The vendor says exporting your configuration and history in a usable format is “not supported”.", "Leverantören säger att export av er konfiguration och historik i ett användbart format ”inte stöds”."], ["The vendor will not export your configuration in a usable format.", "Leverantören exporterar inte er konfiguration i ett användbart format."])
            ]),
            ir("i7", { chosen: "C" }, ["Relying on promises", "Att lita på löften"], [
              io(["A glossy report", "En snygg rapport"], ["The vendor publishes a detailed improvement report with endorsements from outside experts. It reads well.", "Leverantören publicerar en utförlig förbättringsrapport med stöd från externa experter. Den är välskriven."], ["The vendor published an improvement report endorsed by outside experts.", "Leverantören publicerade en förbättringsrapport med stöd från externa experter."]),
              io(["A higher premium", "En högre premie"], ["At renewal, your insurer asks what has changed in your supplier controls, and raises the premium when the answer is “nothing”.", "Vid förnyelsen frågar ert försäkringsbolag vad som har ändrats i era leverantörskontroller, och höjer premien när svaret är ”ingenting”."], ["Your insurer raised the premium over unchanged supplier controls.", "Försäkringsbolaget höjde premien eftersom leverantörskontrollerna är oförändrade."], { reopen: true }),
              io(["Your contact leaves", "Er kontakt slutar"], ["The vendor's head of security, your best contact there, leaves the company. Nobody tells you who replaces them.", "Leverantörens säkerhetschef, er bästa kontakt där, lämnar företaget. Ingen berättar vem som ersätter hen."], ["The vendor's head of security has left the company.", "Leverantörens säkerhetschef har lämnat företaget."])
            ]),
            ir("i8", { chosen: "C" }, ["Inside the organisation", "Inom organisationen"], [
              io(["A dissent recorded", "En reservation"], ["The CISO asks for their disagreement with the decision to be recorded in the board minutes.", "CISO:n ber att få sin reservation mot beslutet antecknad i styrelseprotokollet."], ["The CISO's dissent is recorded in the board minutes.", "CISO:ns reservation finns i styrelseprotokollet."]),
              io(["Relief in IT", "Lättnad på IT"], ["IT operations is relieved to keep a tool it knows, and morale visibly improves.", "IT-driften är lättad över att få behålla ett verktyg de känner, och stämningen blir märkbart bättre."], ["IT operations is relieved to keep the familiar tool.", "IT-driften är lättad över att få behålla det välbekanta verktyget."]),
              io(["An audit finding", "En revisionsanmärkning"], ["Internal audit flags the decision as accepting a known risk without mitigation, and asks for a named risk owner.", "Internrevisionen anmärker på att beslutet accepterar en känd risk utan åtgärder och begär en namngiven riskägare."], ["Internal audit wants a named owner for the accepted supplier risk.", "Internrevisionen vill ha en namngiven ägare för den accepterade leverantörsrisken."], { reopen: true })
            ])
          ],
          pushback: {
            A: [
              pb(["A longer lock-in", "En längre inlåsning"], ["The vendor agrees to security clauses, but only in exchange for a longer contract term. Accepting makes your planned exit later and more expensive. Do you trade exit freedom for security terms?", "Leverantören går med på säkerhetsklausuler, men bara mot en längre avtalstid. Att godta det gör er planerade avveckling senare och dyrare. Byter ni bort friheten att lämna mot säkerhetsvillkor?"]),
              pb(["Who would use the audit right?", "Vem skulle använda granskningsrätten?"], ["The new clauses give you audit rights, but nobody in your organisation has ever audited a software build pipeline. Who would actually exercise them, and would they have caught this?", "De nya klausulerna ger er granskningsrätt, men ingen i er organisation har någonsin granskat en byggmiljö för programvara. Vem skulle faktiskt använda den, och skulle de ha upptäckt det här?"]),
              pb(["The customer will not accept it", "Kunden godtar det inte"], ["The affected customer says it will not accept this vendor's agent in a partner's estate, clauses or not. Staying for now may cost you the customer. Which relationship matters more?", "Den drabbade kunden säger att den inte godtar den här leverantörens agent i en partners miljö, klausuler eller inte. Att stanna tills vidare kan kosta er kunden. Vilken relation väger tyngst?"])
            ],
            B: [
              pb(["Two tools at once", "Två verktyg samtidigt"], ["Migration means running the old agent and the new tool side by side for months, two privileged channels instead of one. How do you manage that overlap without doubling your exposure?", "Migreringen innebär att den gamla agenten och det nya verktyget körs sida vid sida i månader, två privilegierade kanaler i stället för en. Hur hanterar ni den perioden utan att fördubbla er exponering?"]),
              pb(["Fleeing to the unknown", "Flykt mot det okända"], ["The alternative vendors have no breach history, but only because nobody has looked. A rushed tender leaves little time for checking. What due diligence will you do this time that you did not do last time?", "De alternativa leverantörerna har ingen historik av intrång, men bara för att ingen har tittat. En forcerad upphandling lämnar lite tid för kontroller. Vilken granskning gör ni den här gången som ni inte gjorde förra gången?"]),
              pb(["A supplier on notice", "En uppsagd leverantör"], ["The vendor learns of the tender and your support tickets suddenly move slower. You still depend on them for {{num.replaceMonths}} months. How do you manage a supplier you have told you are leaving?", "Leverantören får veta om upphandlingen, och era supportärenden går plötsligt långsammare. Ni är fortfarande beroende av dem i {{num.replaceMonths}} månader. Hur hanterar ni en leverantör som ni har sagt att ni lämnar?"])
            ],
            C: [
              pb(["“The vendor promised”", "”Leverantören lovade”"], ["The board asks what has changed to stop this happening again. The only answer is the vendor's promise. Is that an answer you would sign your name to?", "Styrelsen frågar vad som har ändrats för att det här inte ska hända igen. Det enda svaret är leverantörens löfte. Är det ett svar ni skulle skriva under med ert namn?"]),
              pb(["The same contract", "Samma avtal"], ["You told {{reg.supervisor}} how you manage supplier risk. Your answer now describes the same contract, with no security clauses and no audit right. How do you defend that at the next review?", "Ni har berättat för {{reg.supervisor}} hur ni hanterar leverantörsrisker. Ert svar beskriver nu samma avtal, utan säkerhetsklausuler och utan granskningsrätt. Hur försvarar ni det vid nästa granskning?"]),
              pb(["A plan you cannot check", "En plan ni inte kan kontrollera"], ["The vendor's improvement plan is a public statement with no dates and no way for you to verify it. What will you look at in six months to know whether they kept their word?", "Leverantörens förbättringsplan är ett offentligt uttalande utan datum och utan möjlighet för er att kontrollera den. Vad tittar ni på om sex månader för att veta om de har hållit sitt ord?"])
            ]
          }
        }),
        facilitator: fac(
          ["Close on governance: supply-chain risk is a business decision.", "Avsluta med styrning: risker i leveranskedjan är ett affärsbeslut."],
          ["Security clauses, audit rights and an exit plan for critical suppliers, with limits on what management tools can reach.", "Säkerhetsklausuler, granskningsrätt och avvecklingsplan för kritiska leverantörer, med begränsningar för vad förvaltningsverktyg kan nå."],
          [["Ask: which of your suppliers could do this to you tomorrow?", "Fråga: vilken av era leverantörer skulle kunna orsaka det här i morgon?"]]
        )
      }
    ],

    resolution: {
      type: "partial",
      text: L([
        "The estate is cleaned and the customer reconnects after independent review. The vendor stays for now under new terms, and a planned exit begins.",
        "Miljön saneras och kunden kopplar upp sig igen efter oberoende granskning. Leverantören blir kvar tills vidare på nya villkor, och en planerad avveckling påbörjas."
      ])
    },

    debrief: {
      keyLessons: [
        L(["A valid signature proves who built something, not that the build was safe.", "En giltig signatur visar vem som byggde något, inte att bygget var säkert."]),
        L(["Your own evidence outranks a vendor's reassurance.", "Era egna spår väger tyngre än en leverantörs lugnande besked."]),
        L(["Trusted connections and shared accounts make you a path into others.", "Betrodda förbindelser och delade konton gör er till en väg in till andra."]),
        L(["Critical supplier contracts need security clauses, audit rights and an exit plan.", "Avtal med kritiska leverantörer behöver säkerhetsklausuler, granskningsrätt och en avvecklingsplan."])
      ],
      assumptionsVsReality: [
        avr(["A few hosts are affected.", "Några få datorer är drabbade."], ["Every 7.4.2 host carried the loader.", "Varje dator med 7.4.2 bar på laddaren."], "p2"),
        avr(["Signed updates are safe.", "Signerade uppdateringar är säkra."], ["The vendor's build system was compromised.", "Leverantörens byggmiljö var komprometterad."], "p3"),
        avr(["We are only a victim.", "Vi är bara ett offer."], ["We were a stepping stone into a customer.", "Vi var en språngbräda in till en kund."], "p4"),
        avr(["Cutting off the agent removes the attacker.", "Att stänga av agenten tar bort angriparen."], ["A second stage kept running.", "Ett andra steg fortsatte att köras."], "p7")
      ],
      strengthsToLookFor: [
        L(["Acting on own evidence despite vendor denial", "Att agera på egna spår trots leverantörens förnekande"]),
        L(["Early reporting to the national CSIRT", "Tidig rapportering till den nationella CSIRT-enheten"]),
        L(["Open cooperation with the affected customer", "Öppet samarbete med den drabbade kunden"])
      ],
      commonGaps: [
        L(["Waiting for the vendor's analysis", "Att vänta på leverantörens analys"]),
        L(["Rolling back to a version from the same compromised pipeline", "Att gå tillbaka till en version från samma komprometterade byggmiljö"]),
        L(["Forgetting shared accounts with customers", "Att glömma delade konton med kunder"])
      ],
      suggestedActions: [
        act(["Restrict the network access of management agents to what they need.", "Begränsa förvaltningsagenters nätverksåtkomst till det de behöver."], "networkLead", "high"),
        act(["Remove shared accounts with customers and limit site-to-site trust.", "Ta bort delade konton med kunder och begränsa förtroendet i förbindelser mellan platser."], "itOps", "high"),
        act(["Add security, audit and exit clauses to critical supplier contracts.", "Lägg till säkerhets-, gransknings- och avvecklingsklausuler i avtal med kritiska leverantörer."], "supplierManager", "high"),
        act(["Stage vendor updates to a small group before estate-wide rollout.", "Rulla ut leverantörsuppdateringar till en liten grupp innan hela miljön uppdateras."], "itOps", "medium"),
        act(["Keep an inventory of suppliers with privileged access.", "För en förteckning över leverantörer med privilegierad åtkomst."], "ciso", "medium")
      ]
    }
  });
})();
