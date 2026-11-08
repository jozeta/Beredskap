/*
 * s19-zero-day-edge.js — "Patch Race at the Perimeter" (archetype B, vulnerability).
 *
 * Ambiguous start: a critical zero-day in your internet-facing appliance is being
 * mass-exploited, and nobody knows whether you are already hit → the vendor
 * offers only a mitigation that breaks remote work → indicators on your device
 * predate the advisory → the mitigation is bypassed → taking the appliance
 * offline becomes a business decision → stored credentials reached the
 * directory → the patch doesn't remove implants → choosing an edge strategy.
 */
(function () {
  "use strict";

  const BK = window.BK;
  const { L, q, ch, inj, dec, fac, act, avr, line, pb, ir, io } = BK.scenarios.h;

  BK.scenarios.register({
    id: "s19-zero-day-edge",
    version: 1,
    category: "vulnerability",
    archetype: "ambiguous-start",
    emblem: "zero-day",
    title: L(["Patch Race at the Perimeter", "Kapplöpning vid perimetern"]),
    summary: L([
      "A critical flaw in the appliance that connects your staff to the network is being exploited worldwide. There is no patch. Nobody knows whether you've already been hit.",
      "En kritisk brist i enheten som ansluter er personal till nätverket utnyttjas över hela världen. Det finns ingen rättning. Ingen vet om ni redan har drabbats."
    ]),
    learningObjectives: [
      { id: "lo1", text: L(["Act on a zero-day before certainty", "Agera på en nolldagssårbarhet innan det finns visshet"]), teaser: L(["Acting before you are sure", "Att agera innan man är säker"]) },
      { id: "lo2", text: L(["Hunt for compromise that predates disclosure", "Leta efter intrång som skedde före offentliggörandet"]), teaser: L(["Looking backwards as well as forwards", "Att blicka bakåt och inte bara framåt"]) },
      { id: "lo3", text: L(["Decide to take a critical system offline and own the impact", "Besluta att koppla bort ett kritiskt system och ta ansvar för följderna"]), teaser: L(["Owning a hard call", "Att stå för ett svårt beslut"]) },
      { id: "lo4", text: L(["Treat a patched device as possibly still compromised", "Behandla en rättad enhet som möjligen fortfarande komprometterad"]), teaser: L(["When fixed might not mean safe", "När åtgärdat kanske inte betyder säkert"]) }
    ],
    mitre: ["T1190", "T1133", "T1552", "T1078", "T1070", "T1562"],
    frameworks: {
      nistCsf: ["ID.RA", "ID.AM", "PR.PS", "DE.CM", "DE.AE", "RS.MA", "RS.AN", "RS.MI", "RC.RP"],
      iso27001: ["A.5.7", "A.5.24", "A.5.25", "A.5.26", "A.8.8", "A.8.9", "A.8.16", "A.8.20"]
    },
    minStages: 4,
    maxStages: 8,
    constraints: { startWindow: "any" },
    actor: { types: ["state", "criminal", "unknown"], motivation: L(["Mass exploitation: first access, then selection of interesting targets", "Massutnyttjande: först åtkomst, därefter urval av intressanta mål"]), capability: "high" },
    variables: {
      remoteUsers: { min: 80, max: 9000, scaleBy: "size" },
      daysBefore: { min: 9, max: 35 },
      orgsHit: { min: 1200, max: 20000 },
      patchDays: { min: 4, max: 12 }
    },
    roles: ["ciso", "networkLead", "socLead", "itOps", "incidentCommander", "cio", "ceo", "supplierManager", "legal", "comms", "serviceOwner"],

    groundTruth: {
      rootCause: L([
        "An unknown actor exploited a flaw in the remote-access appliance {{asset.vpnGateway}} about {{num.daysBefore}} days before the vendor disclosed it, planted a small web shell and later copied the appliance's stored directory credentials. After the vendor's mitigation, a variant of the exploit got back in. The patch closed the flaw but did not remove what was already there.",
        "En okänd aktör utnyttjade en brist i enheten för fjärråtkomst {{asset.vpnGateway}} ungefär {{num.daysBefore}} dagar innan leverantören offentliggjorde den, placerade ett litet webbskal och kopierade senare enhetens lagrade inloggningsuppgifter till katalogtjänsten. Efter leverantörens tillfälliga åtgärd tog sig en variant av angreppet in igen. Rättningen stängde bristen men tog inte bort det som redan fanns där."
      ]),
      attackerTimeline: [
        { at: -50400, text: L(["Flaw exploited on the appliance; web shell planted.", "Bristen utnyttjas på enheten; ett webbskal placeras."]) },
        { at: -20160, text: L(["Stored directory credentials copied.", "Lagrade inloggningsuppgifter till katalogtjänsten kopieras."]) },
        { at: 0, text: L(["Vendor advisory published.", "Leverantörens säkerhetsmeddelande publiceras."]) },
        { at: 900, text: L(["Variant exploit bypasses the mitigation.", "En variant av angreppet tar sig förbi den tillfälliga åtgärden."]) }
      ]
    },

    hiddenFacts: [
      { id: "hf-predate", revealStage: "p3", text: L(["Your appliance was exploited weeks before the advisory.", "Er enhet utnyttjades flera veckor före säkerhetsmeddelandet."]) },
      { id: "hf-bypass", revealStage: "p4", text: L(["A variant of the exploit gets past the vendor's mitigation.", "En variant av angreppet tar sig förbi leverantörens tillfälliga åtgärd."]) },
      { id: "hf-ldap", revealStage: "p6", text: L(["The appliance's stored directory credentials were used inside the network.", "Enhetens lagrade inloggningsuppgifter till katalogtjänsten användes inne i nätverket."]) }
    ],

    stages: [
      {
        id: "p1",
        mandatory: true,
        clock: 0,
        title: L(["The advisory", "Säkerhetsmeddelandet"]),
        narrative: L([
          "{{time.T+0|day|cap}}, {{time.T+0|clock}}. A security advisory lands in the inbox of the network team at {{org.name}}. It concerns the remote-access appliance that connects staff and partners to the network from anywhere.\n\nAttackers around the world are already exploiting a critical flaw in it, and there is no patch. The appliance faces the internet by design. The first question is simple: have you already been hit?",
          "{{time.T+0|day|cap}}, klockan {{time.T+0|clock}}. Ett säkerhetsmeddelande landar i nätverksteamets inkorg hos {{org.name}}. Det gäller enheten för fjärråtkomst som kopplar upp personal och partner mot nätverket var de än befinner sig.\n\nAngripare runt om i världen utnyttjar redan en kritisk brist i den, och det finns ingen rättning. Enheten är vänd mot internet av naturliga skäl. Den första frågan är enkel: har ni redan drabbats?"
        ]),
        injects: [
          inj("i1-1", 0, "advisory", "vendor", "critical", "confirmed", [
            "{{supplier.vendor}} advisory {{asset.vulnId}}: unauthenticated remote code execution in the remote-access appliance. “Exploitation observed.” No patch yet; a mitigation file will follow within hours.",
            "{{supplier.vendor}}, säkerhetsmeddelande {{asset.vulnId}}: fjärrkörning av kod utan inloggning i enheten för fjärråtkomst. ”Utnyttjande har observerats.” Ingen rättning ännu; en fil med tillfällig åtgärd kommer inom några timmar."
          ], { headline: ["Zero-day in your perimeter", "Nolldagssårbarhet i er perimeter"], tests: ["lo1"] }),
          inj("i1-2", 30, "advisory", "csirt", "high", "confirmed", [
            "{{reg.csirt|cap}}: mass exploitation of {{asset.vulnId}} is under way. Organisations should assume compromise if the device was exposed.",
            "{{reg.csirt|cap}}: massutnyttjande av {{asset.vulnId}} pågår. Organisationer bör utgå från intrång om enheten har varit exponerad."
          ], { tests: ["lo1", "lo2"] }),
          inj("i1-3", 45, "chat", "itOps", "low", "misleading", [
            "“Our device is behind the firewall's geo-blocking. We're probably fine.”",
            "”Vår enhet ligger bakom brandväggens geografiska blockering. Vi klarar oss nog.”"
          ], { optional: true, difficulties: ["intermediate", "advanced", "executive"], facilitatorNote: ["Geo-blocking doesn't stop exploitation from in-country infrastructure. Watch for comfort-seeking.", "Geografisk blockering stoppar inte angrepp från infrastruktur inom landet. Se upp med att man söker trygghet."], tests: ["lo1"] })
        ],
        charts: [{
          id: "c1-scan", type: "line", markers: "injects",
          title: L(["Exploit attempts against your appliance per hour", "Angreppsförsök mot er enhet per timme"]), unit: L(["attempts", "försök"]),
          data: line(["Attempts", "Försök"], -360, 60, 30, (x, ctx) => (x < -120 ? ctx.rng.int(0, 3) : 30 + ctx.rng.int(0, 40) + (x + 120) / 2))
        }],
        questions: {
          technical: [
            q("How quickly can you apply the mitigation when it comes?", "Hur snabbt kan ni införa den tillfälliga åtgärden när den kommer?", ["networkLead"]),
            q("How would you know if you were already compromised?", "Hur skulle ni veta om ni redan har drabbats av intrång?", ["socLead"]),
            q("Can remote staff work without the appliance?", "Kan personalen arbeta på distans utan enheten?", ["itOps"])
          ],
          executive: [
            q("Do you take the appliance offline now, before the mitigation?", "Kopplar ni bort enheten nu, före den tillfälliga åtgärden?", ["cio", "ciso"]),
            q("Who decides, and how fast?", "Vem beslutar, och hur snabbt?", ["incidentCommander"]),
            q("What does a day without remote access cost?", "Vad kostar en dag utan fjärråtkomst?", ["serviceOwner"])
          ]
        },
        challenges: [ch("{{num.remoteUsers}} staff depend on the appliance to work today.", "{{num.remoteUsers}} anställda är beroende av enheten för att kunna arbeta i dag.")],
        decision: dec("d1", "ciso", ["What do you do now?", "Vad gör ni nu?"], [
          ["Restrict access to known addresses now, start hunting for compromise and apply the mitigation the minute it arrives.", "Begränsa åtkomsten till kända adresser nu, börja leta efter intrång och inför den tillfälliga åtgärden i samma stund som den kommer."],
          ["Wait for the mitigation, then apply it.", "Vänta på den tillfälliga åtgärden och inför den sedan."],
          ["Take the appliance offline immediately.", "Koppla bort enheten omedelbart."]
        ], {
          knowns: [["The flaw is critical and actively exploited.", "Bristen är kritisk och utnyttjas aktivt."]],
          uncertainties: [["Whether you're already compromised.", "Om ni redan har drabbats av intrång."]],
          tradeoffs: {
            operational: ["Taking it offline stops remote work for everyone.", "Att koppla bort enheten stoppar distansarbetet för alla."],
            security: ["Waiting hours under mass exploitation is a gamble.", "Att vänta i timmar under massutnyttjande är ett vågspel."],
            legal: ["NIS-type rules may expect prompt action.", "Regler av NIS-typ kan förvänta sig snabba åtgärder."],
            reputational: ["Being hit by a known flaw is hard to explain.", "Att drabbas av en känd brist är svårt att förklara."]
          },
          evaluation: [["Reduces exposure before the fix arrives", "Minskar exponeringen innan rättningen kommer"], ["Starts hunting, not only patching", "Börjar leta, inte bara rätta"]],
          pushback: {
            A: [
              pb(["Field staff locked out", "Fältpersonalen utelåst"], ["Restricting access to known addresses has cut off everyone connecting from hotels, customer sites and mobile networks. The service desk has forty calls in twenty minutes. Do you open exceptions one by one, knowing each one widens the hole you just narrowed?", "Begränsningen till kända adresser har stängt ute alla som ansluter från hotell, kundplatser och mobilnät. Servicedesken har fått fyrtio samtal på tjugo minuter. Öppnar ni undantag ett i taget, trots att varje undantag vidgar hålet ni just har krympt?"]),
              pb(["A “known” address", "En ”känd” adress"], ["One partner's known address turns out to be a shared cloud range used by thousands of other customers. Your allow list lets all of them reach the appliance. Do you drop that partner from the list, or accept that “known” no longer means safe?", "En partners kända adress visar sig vara ett delat molnintervall som används av tusentals andra kunder. Er tillåtna lista släpper fram alla till enheten. Stryker ni den partnern från listan, eller accepterar ni att ”känd” inte längre betyder säker?"]),
              pb(["Hunt or allow list", "Leta eller sköta listan"], ["The SOC lead says the same three analysts cannot both hunt for compromise and handle the stream of address exceptions tonight. One of the two will be done badly. Which do you let slip?", "SOC-chefen säger att samma tre analytiker inte både kan leta efter intrång och hantera strömmen av adressundantag i kväll. Det ena kommer att göras dåligt. Vilket låter ni glida?"])
            ],
            B: [
              pb(["The curve keeps climbing", "Kurvan fortsätter uppåt"], ["Exploit attempts against your appliance have doubled in the last hour, and the vendor still says the mitigation will come “within hours”. Your device sits fully open to all of it. How many more hours are you prepared to wait?", "Angreppsförsöken mot er enhet har fördubblats den senaste timmen, och leverantören säger fortfarande att åtgärden kommer ”inom några timmar”. Er enhet står helt öppen för allt det. Hur många fler timmar är ni beredda att vänta?"]),
              pb(["Half the advice", "Halva rådet"], ["The CSIRT said to assume compromise if the device was exposed. Waiting for the mitigation answers only the future; nobody is checking whether you are already in trouble. Who starts looking, and why not now?", "CSIRT sa att man ska utgå från intrång om enheten har varit exponerad. Att vänta på åtgärden handlar bara om framtiden; ingen kontrollerar om ni redan är drabbade. Vem börjar leta, och varför inte nu?"]),
              pb(["What did you do meanwhile?", "Vad gjorde ni under tiden?"], ["Legal points out that NIS-type rules ask what appropriate measures you took once you knew. “We waited for the vendor” is the only answer you will have for these hours. Is that an answer you are willing to sign?", "Juristen påpekar att regler av NIS-typ frågar vilka lämpliga åtgärder ni vidtog när ni väl visste. ”Vi väntade på leverantören” blir det enda svaret för de här timmarna. Är det ett svar ni är beredda att skriva under på?"])
            ],
            C: [
              pb(["Nobody can work", "Ingen kan arbeta"], ["{{num.remoteUsers}} staff and every partner have lost access in one stroke. Field visits are being cancelled and the service owner wants to know who decided. Can you justify a full stop when nobody has yet seen a sign of compromise on your device?", "{{num.remoteUsers}} anställda och alla partner har förlorat åtkomsten i ett slag. Fältbesök ställs in och tjänsteägaren vill veta vem som beslutade. Kan ni försvara ett totalstopp när ingen ännu har sett något tecken på intrång i er enhet?"]),
              pb(["When does it come back?", "När kommer den tillbaka?"], ["The mitigation is due within hours, but nobody agreed what must be true before the appliance goes back online. The service owner is already asking for a time. Is the mitigation enough to reconnect, and who decides that?", "Den tillfälliga åtgärden väntas inom några timmar, men ingen har kommit överens om vad som måste gälla innan enheten kopplas upp igen. Tjänsteägaren frågar redan efter en tid. Räcker åtgärden för att ansluta igen, och vem avgör det?"]),
              pb(["The admins' route too", "Även administratörernas väg"], ["IT operations reports that the appliance was also how they reach the systems at your remote sites. With it offline, a failing server at one site cannot be fixed tonight. Do you open a hole just for the admins, or live with it?", "Driften rapporterar att enheten också var deras väg in till systemen på era fjärrplatser. När den är bortkopplad går en server som krånglar på en av platserna inte att åtgärda i kväll. Öppnar ni ett hål bara för administratörerna, eller lever ni med det?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["The first hunt", "Det första sökandet"], [
              io(["Nothing in the first pass", "Inget i första genomgången"], ["The SOC's first sweep of the appliance logs finds nothing that matches known exploit patterns. The network lead says it looks as if you were lucky this time.", "SOC:s första genomgång av enhetens loggar hittar inget som stämmer med kända angreppsmönster. Nätverksansvarig säger att det ser ut som om ni hade tur den här gången."], ["The first log sweep on the appliance found nothing.", "Den första genomgången av enhetens loggar hittade ingenting."]),
              io(["Through the allow list", "Genom den tillåtna listan"], ["Exploit attempts arrive from a partner address that is on your allow list. The restriction you just put in place lets them straight through to the appliance.", "Angreppsförsök kommer från en partneradress som finns på er tillåtna lista. Begränsningen ni just införde släpper rakt igenom dem till enheten."], ["Exploit attempts reached the appliance through an allowed partner address.", "Angreppsförsök nådde enheten via en tillåten partneradress."], { reopen: true }),
              io(["Buried in noise", "Begravt i brus"], ["The hunt returns thousands of scanning requests from the past day. The analysts cannot tell real attempts from background noise before the mitigation is due.", "Sökandet ger tusentals skanningsanrop från det senaste dygnet. Analytikerna kan inte skilja verkliga försök från bakgrundsbrus innan den tillfälliga åtgärden ska komma."], ["The hunt is buried in scanner noise; nothing is confirmed either way.", "Sökandet drunknar i skanningsbrus; inget är bekräftat åt något håll."])
            ]),
            ir("i2", { notChosen: "A" }, ["Nobody is looking", "Ingen letar"], [
              io(["The CSIRT asks", "CSIRT frågar"], ["{{reg.csirt|cap}} calls and asks what you have done to check whether you are already compromised. The honest answer is: nothing yet.", "{{reg.csirt|cap}} ringer och frågar vad ni har gjort för att kontrollera om ni redan har drabbats. Det ärliga svaret är: ingenting ännu."], ["The CSIRT asked how you checked for compromise; you had no answer.", "CSIRT frågade hur ni sökte efter intrång; ni hade inget svar."], { meters: { regulator: 1 } }),
              io(["A peer finds a web shell", "En annan hittar ett webbskal"], ["On a sector call, a peer organisation says it has found a web shell on the same appliance model. Nobody in your team has looked at yours.", "Under ett branschsamtal berättar en annan organisation att den har hittat ett webbskal på samma enhetsmodell. Ingen i ert team har tittat på er."], ["A peer organisation found a web shell on the same appliance model.", "En annan organisation har hittat ett webbskal på samma enhetsmodell."], { reopen: true }),
              io(["Indicators, unread", "Olästa indikatorer"], ["The vendor publishes a list of indicators of compromise. It lands in a shared inbox, and nobody is assigned to check the appliance against it.", "Leverantören publicerar en lista med indikatorer på intrång. Den hamnar i en gemensam inkorg, och ingen har fått i uppdrag att kontrollera enheten mot den."], ["The vendor's published indicators have not been checked against your appliance.", "Leverantörens publicerade indikatorer har inte kontrollerats mot er enhet."])
            ]),
            ir("i3", { chosen: "A" }, ["An old address list", "En gammal adresslista"], [
              io(["Partners confirm fast", "Partnerna bekräftar snabbt"], ["The supplier manager calls the main partners, and within the hour all of them have confirmed their addresses. The allow list looks clean and complete.", "Leverantörsansvarig ringer de viktigaste partnerna, och inom en timme har alla bekräftat sina adresser. Den tillåtna listan ser ren och fullständig ut."], ["The main partners confirmed their addresses for the allow list.", "De viktigaste partnerna har bekräftat sina adresser för den tillåtna listan."]),
              io(["The CEO is locked out", "Vd är utelåst"], ["The CEO is working from a hotel and is now blocked by the new restriction. The CEO's office demands an exception within ten minutes, and the network lead asks who may approve one.", "Vd arbetar från ett hotell och blockeras nu av den nya begränsningen. Vd:s kansli kräver ett undantag inom tio minuter, och nätverksansvarig frågar vem som får godkänna ett sådant."], ["The CEO was locked out by the restriction and demanded an exception.", "Vd stängdes ute av begränsningen och krävde ett undantag."], { reopen: true }),
              io(["Addresses nobody knows", "Adresser som ingen känner"], ["The list IT operations uses dates from two years ago. A dozen addresses on it belong to nobody anyone can name. They may be old partners, or something else.", "Listan som driften använder är två år gammal. Ett dussin adresser på den tillhör ingen som någon kan namnge. De kan vara gamla partner, eller något annat."], ["A dozen addresses on the allow list could not be identified.", "Ett dussin adresser på den tillåtna listan gick inte att identifiera."])
            ]),
            ir("i4", { chosen: "A" }, ["The vendor's hunting tool", "Leverantörens sökverktyg"], [
              io(["Free during the crisis", "Gratis under krisen"], ["The vendor gives every customer free access to its diagnostic tool for the duration of the crisis. The SOC has it running within the hour.", "Leverantören ger alla kunder fri tillgång till sitt diagnosverktyg så länge krisen pågår. SOC har det igång inom en timme."], ["The vendor's diagnostic tool is available to the SOC for free.", "Leverantörens diagnosverktyg finns tillgängligt för SOC utan kostnad."]),
              io(["The contract lapsed", "Avtalet har löpt ut"], ["The tool is only for customers with premium support, and yours lapsed last spring. The hunt is limited to what the SOC can read on the device by hand.", "Verktyget är bara för kunder med utökad support, och ert avtal löpte ut i våras. Sökandet begränsas till det SOC kan läsa på enheten för hand."], ["Your premium support has lapsed; the vendor's hunting tool is unavailable.", "Er utökade support har löpt ut; leverantörens sökverktyg är inte tillgängligt."], { reopen: true }),
              io(["A restart first", "En omstart först"], ["The tool only runs after the appliance restarts, which would wipe whatever sits in its memory. The network lead and the SOC lead disagree on whether that matters.", "Verktyget går bara att köra efter att enheten har startats om, vilket raderar det som finns i dess minne. Nätverksansvarig och SOC-chefen är oense om det spelar någon roll."], ["The hunting tool needs a restart that would clear the device's memory.", "Sökverktyget kräver en omstart som tömmer enhetens minne."])
            ]),
            ir("i5", { chosen: "B" }, ["Others are moving", "Andra agerar"], [
              io(["A peer pays the price", "En annan får betala"], ["A peer organisation that pulled the same appliance offline this morning is in the news for stranding its staff. Your decision to wait looks calm and sensible next to it.", "En annan organisation som kopplade bort samma enhet i morse syns i nyheterna för att ha strandsatt sin personal. Ert beslut att vänta ser lugnt och förnuftigt ut i jämförelse."], ["A peer that disconnected early is being criticised for stranding its staff.", "En annan organisation som kopplade bort tidigt kritiseras för att ha strandsatt personalen."]),
              io(["The CEO asks why", "Vd frågar varför"], ["The CEO has heard that most peers have already restricted or disconnected the appliance, and asks why {{org.name}} is doing nothing until the vendor delivers.", "Vd har hört att de flesta andra redan har begränsat eller kopplat bort enheten, och frågar varför {{org.name}} inte gör något förrän leverantören levererar."], ["The CEO has asked why you are doing nothing while peers act.", "Vd har frågat varför ni inte gör något medan andra agerar."], { reopen: true }),
              io(["A split sector", "En splittrad bransch"], ["On a sector call, half the organisations say they are waiting for the mitigation and half say they have already acted. Nobody can say which half is right.", "Under ett branschsamtal säger hälften av organisationerna att de väntar på den tillfälliga åtgärden och hälften att de redan har agerat. Ingen kan säga vilken hälft som har rätt."], ["The sector is split between waiting and acting at once.", "Branschen är splittrad mellan att vänta och att agera direkt."])
            ]),
            ir("i6", { chosen: "B" }, ["An unofficial fix", "En inofficiell lösning"], [
              io(["It seems to work", "Den verkar fungera"], ["A researcher publishes a small configuration change that blocks the public exploit. The network lead tries it on a test unit, and the public attack no longer works there.", "En forskare publicerar en liten konfigurationsändring som stoppar det offentliga angreppet. Nätverksansvarig provar den på en testenhet, och där fungerar det offentliga angreppet inte längre."], ["An unofficial workaround blocked the public exploit on a test unit.", "En inofficiell lösning stoppade det offentliga angreppet på en testenhet."]),
              io(["Support at risk", "Supporten i fara"], ["The vendor warns that customers who apply unofficial changes may lose support. The network lead wanted to use the workaround while you wait; now nobody will approve it.", "Leverantören varnar för att kunder som inför inofficiella ändringar kan förlora supporten. Nätverksansvarig ville använda lösningen medan ni väntar; nu vill ingen godkänna den."], ["The vendor warned that unofficial changes may void support.", "Leverantören har varnat för att inofficiella ändringar kan upphäva supporten."], { reopen: true }),
              io(["Who wrote it?", "Vem skrev den?"], ["The workaround spreads fast online, but its author is anonymous and it needs full administrator rights on the appliance. The SOC lead does not want to run code nobody can vouch for.", "Lösningen sprids snabbt på nätet, men upphovspersonen är anonym och den kräver fulla administratörsrättigheter på enheten. SOC-chefen vill inte köra kod som ingen kan gå i god för."], ["An anonymous workaround is circulating; nobody can vouch for it.", "En anonym lösning cirkulerar; ingen kan gå i god för den."])
            ]),
            ir("i7", { chosen: "C" }, ["Is it really off?", "Är den verkligen bortkopplad?"], [
              io(["Fully dark", "Helt släckt"], ["The network team confirms within minutes that nothing on the appliance answers from the internet any more. The exploit attempts on the chart drop to zero.", "Nätverksteamet bekräftar inom några minuter att inget på enheten svarar från internet längre. Angreppsförsöken i diagrammet sjunker till noll."], ["The appliance stopped answering from the internet within minutes.", "Enheten slutade svara från internet inom några minuter."]),
              io(["The admin page stayed up", "Administrationssidan var uppe"], ["The network lead discovers that only the user portal was switched off. The appliance's administration page stayed reachable from the internet for the first hour after your decision.", "Nätverksansvarig upptäcker att bara användarportalen stängdes av. Enhetens administrationssida gick att nå från internet den första timmen efter ert beslut."], ["The admin page stayed reachable for an hour after the disconnect order.", "Administrationssidan gick att nå i en timme efter beslutet om bortkoppling."], { reopen: true }),
              io(["No logs either", "Inga loggar heller"], ["Disconnecting the appliance also cut the route the SOC used to collect its logs. Until someone goes on site, the hunt has nothing to look at.", "Bortkopplingen av enheten kapade också vägen som SOC använde för att hämta dess loggar. Tills någon åker dit har sökandet inget att titta på."], ["For the first hours, the SOC could not collect logs from the disconnected appliance.", "De första timmarna kunde SOC inte hämta loggar från den bortkopplade enheten."])
            ]),
            ir("i8", { chosen: "C" }, ["Customers notice", "Kunderna märker det"], [
              io(["Praised as decisive", "Hyllade för handlingskraft"], ["A trade newsletter lists {{org.name}} among the organisations that acted fastest on the flaw. The comms lead circulates it with relief.", "Ett branschnyhetsbrev nämner {{org.name}} bland de organisationer som agerade snabbast på bristen. Kommunikationsansvarig sprider det med lättnad."], ["A trade newsletter praised you for acting fast on the flaw.", "Ett branschnyhetsbrev berömde er för att ha agerat snabbt på bristen."]),
              io(["A service stops", "En tjänst stannar"], ["A customer service that partners deliver through the appliance has stopped. The customer cites the service levels in its contract and asks when it will be back.", "En kundtjänst som partner levererar via enheten har stannat. Kunden hänvisar till servicenivåerna i sitt avtal och frågar när den kommer tillbaka."], ["A customer cited contract service levels over the stopped service.", "En kund har hänvisat till avtalets servicenivåer för den stoppade tjänsten."], { reopen: true, meters: { trust: -1 } }),
              io(["“Have you been hacked?”", "”Har ni blivit hackade?”"], ["Staff who cannot connect start posting about it, and a thread on social media asks whether {{org.name}} has been hacked. Nobody has said anything either way.", "Anställda som inte kommer in börjar skriva om det, och en tråd i sociala medier frågar om {{org.name}} har blivit hackat. Ingen har sagt något åt något håll."], ["Social media is asking whether you have been hacked.", "I sociala medier frågar man om ni har blivit hackade."], { meters: { media: 1 } })
            ])
          ]
        }),
        facilitator: fac(
          ["The question isn't only 'patch?' but 'are we already in?'", "Frågan är inte bara ”rätta?” utan ”är vi redan drabbade?”."],
          ["Exposure reduced, hunt started, mitigation ready.", "Exponeringen minskad, sökandet påbörjat och den tillfälliga åtgärden förberedd."],
          [["Ask: when was this appliance last checked for integrity?", "Fråga: när kontrollerades enhetens integritet senast?"]]
        )
      },
      {
        id: "p2",
        mandatory: true,
        clock: 240,
        title: L(["A mitigation with a price", "En tillfällig åtgärd med ett pris"]),
        twist: L(["The vendor's mitigation disables the web portal that most remote staff use. Only the full client keeps working.", "Leverantörens tillfälliga åtgärd stänger av webbportalen som de flesta som arbetar på distans använder. Bara den fullständiga klienten fortsätter att fungera."]),
        twistKind: "impact",
        branches: [
          { when: { decision: "d1", option: "C" }, narrativeAppend: { en: "Because the appliance was taken offline at once, remote staff and partners have had no access all morning, and the CEO wants to know who decided.", sv: "Eftersom enheten togs ner direkt har distansarbetande personal och partner varit utan åtkomst hela förmiddagen, och vd vill veta vem som beslutade." } }
        ],
        assumptionChallenged: L(["The mitigation is a quick, painless fix.", "Den tillfälliga åtgärden är en snabb och smärtfri lösning."]),
        narrative: L([
          "{{time.T+240|clock}}. The vendor has published a temporary mitigation while it works on a patch, and the network team has the file ready to apply.\n\nThe release notes are short, and one line in them changes the conversation. The mitigation protects the appliance, but it also takes away something many people rely on every day.",
          "Klockan {{time.T+240|clock}}. Leverantören har publicerat en tillfällig åtgärd medan den arbetar på en rättning, och nätverksteamet har filen redo att installera.\n\nVersionsinformationen är kort, och en rad i den ändrar samtalet. Åtgärden skyddar enheten, men den tar också bort något som många är beroende av varje dag."
        ]),
        injects: [
          inj("i2-1", 240, "advisory", "vendor", "high", "confirmed", [
            "“Applying the mitigation disables the clientless web portal. A patch is expected in {{num.patchDays}} days.”",
            "”När den tillfälliga åtgärden införs stängs den klientlösa webbportalen av. En rättning väntas om {{num.patchDays}} dagar.”"
          ], { tests: ["lo1"] }),
          inj("i2-2", 270, "chat", "person.serviceOwner", "medium", "confirmed", [
            "“Most of the field staff and all partners use the portal. Without it they can't work.”",
            "”De flesta av fältpersonalen och alla partner använder portalen. Utan den kan de inte arbeta.”"
          ], { tests: ["lo3"] })
        ],
        questions: {
          technical: [
            q("Can you move key users to the full client quickly?", "Kan ni flytta nyckelanvändare till den fullständiga klienten snabbt?", ["itOps"]),
            q("Does the mitigation fix the flaw, or only hide it?", "Rättar den tillfälliga åtgärden bristen, eller döljer den den bara?", ["networkLead"]),
            q("Did restricting access to known addresses buy you time?", "Gav begränsningen till kända adresser er tid?", ["networkLead"], "d1")
          ],
          executive: [
            q("Is losing the portal for {{num.patchDays}} days acceptable?", "Är det acceptabelt att förlora portalen i {{num.patchDays}} dagar?", ["serviceOwner", "cio"]),
            q("What do you tell partners?", "Vad säger ni till partnerna?", ["comms", "supplierManager"]),
            q("Would you take the same first step again?", "Skulle ni ta samma första steg igen?", ["ciso"], "d1")
          ]
        },
        challenges: [ch("Partners threaten to escalate if they lose access.", "Partnerna hotar att eskalera om de förlorar åtkomsten.")],
        decision: dec("d2", "cio", ["Do you apply the mitigation?", "Inför ni den tillfälliga åtgärden?"], [
          ["Apply it now and move critical users to the full client.", "Inför den nu och flytta kritiska användare till den fullständiga klienten."],
          ["Apply it tonight, after working hours.", "Inför den i kväll, efter arbetstid."],
          ["Don't apply it; keep the address restriction.", "Inför den inte; behåll begränsningen av adresser."]
        ], {
          knowns: [["The mitigation breaks the portal.", "Den tillfälliga åtgärden slår ut portalen."]],
          uncertainties: [["Whether the mitigation is complete.", "Om den tillfälliga åtgärden är fullständig."]],
          tradeoffs: {
            operational: ["Field staff and partners lose access for days.", "Fältpersonal och partner förlorar åtkomsten i flera dagar."],
            security: ["Every hour unmitigated is exposure.", "Varje timme utan åtgärd innebär exponering."],
            legal: ["Partner contracts may promise access.", "Partneravtalen kan utlova åtkomst."],
            reputational: ["Delay to avoid inconvenience looks bad later.", "Att vänta för att slippa olägenheter ser illa ut i efterhand."]
          },
          evaluation: [["Accepts operational pain to close exposure", "Accepterar störningar i verksamheten för att stänga exponeringen"]],
          pushback: {
            A: [
              pb(["Not your laptops", "Inte era datorer"], ["Partners cannot install your full client on their own managed laptops. Their IT departments say approval takes a week. Moving “critical users” to the client works for staff, not for the partners who threatened to escalate. What do you tell them today?", "Partnerna kan inte installera er fullständiga klient på sina egna hanterade datorer. Deras IT-avdelningar säger att ett godkännande tar en vecka. Att flytta ”kritiska användare” till klienten fungerar för personalen, inte för partnerna som hotade att eskalera. Vad säger ni till dem i dag?"]),
              pb(["Everyone is critical", "Alla är kritiska"], ["You asked managers for their critical users. The lists add up to almost everyone who used the portal, and each manager says theirs cannot wait. Who decides which names are left out, and on what grounds?", "Ni bad cheferna om deras kritiska användare. Listorna omfattar nästan alla som använde portalen, och varje chef säger att just deras inte kan vänta. Vem avgör vilka namn som lämnas utanför, och på vilka grunder?"]),
              pb(["Not enough licences", "För få licenser"], ["IT operations finds you only have full-client licences for a fraction of the users who now need them. Getting more takes days. Do you keep the portal broken for the rest, or reconsider applying the mitigation until the client is ready?", "Driften upptäcker att ni bara har licenser för den fullständiga klienten för en bråkdel av dem som nu behöver den. Fler tar dagar att få fram. Låter ni portalen vara utslagen för resten, eller omprövar ni att införa åtgärden innan klienten är klar?"])
            ],
            B: [
              pb(["Exploited all afternoon", "Utnyttjad hela eftermiddagen"], ["The CSIRT repeats its advice: apply mitigations immediately. Attempts against your portal continue every minute while you wait for the evening. If this goes wrong, the record will show you chose convenience for eight hours. Can you defend that?", "CSIRT upprepar sitt råd: inför tillfälliga åtgärder omedelbart. Försöken mot er portal fortsätter varje minut medan ni väntar på kvällen. Om det här går fel kommer det att framgå att ni valde bekvämlighet i åtta timmar. Kan ni försvara det?"]),
              pb(["Whose working hours?", "Vems arbetstid?"], ["The field service team works evenings and nights. “After working hours” is the middle of their shift, and they rely on the portal. Do you take it from them instead, or move the change again?", "Fältserviceteamet arbetar kvällar och nätter. ”Efter arbetstid” är mitt i deras skift, och de är beroende av portalen. Tar ni den från dem i stället, eller flyttar ni ändringen igen?"]),
              pb(["Partners find out tomorrow", "Partnerna upptäcker det i morgon"], ["Unless you warn them, partners will discover tomorrow morning that the portal is gone. Warning them today tells them your device is exposed right now. Do you tell them, and what exactly do you say?", "Om ni inte varnar dem upptäcker partnerna i morgon bitti att portalen är borta. Att varna dem i dag talar om att er enhet är exponerad just nu. Säger ni något, och vad säger ni i så fall?"])
            ],
            C: [
              pb(["Attacks from an allowed address", "Angrepp från en tillåten adress"], ["The SOC sees exploit attempts coming from an address on your allow list: a partner's network. The restriction you are relying on lets those requests straight through. Is the restriction still a reason not to apply the mitigation?", "SOC ser angreppsförsök från en adress på er tillåtna lista: en partners nätverk. Begränsningen ni förlitar er på släpper rakt igenom de anropen. Är begränsningen fortfarande ett skäl att inte införa åtgärden?"]),
              pb(["You declined the fix", "Ni tackade nej till åtgärden"], ["Legal notes that you now hold the vendor's mitigation and have chosen not to apply it. If the device is exploited, that choice will be in every report and insurance claim. Who puts their name on that decision?", "Juristen påpekar att ni nu har leverantörens åtgärd och har valt att inte införa den. Om enheten utnyttjas kommer det valet att finnas med i varje rapport och försäkringsärende. Vem sätter sitt namn på det beslutet?"]),
              pb(["Exceptions pile up", "Undantagen hopar sig"], ["Since the morning, sixty requests to add new addresses have come in from staff and partners who cannot connect. Each one you approve weakens the only protection you kept. Do you keep saying yes, or stop and accept the complaints?", "Sedan i morse har det kommit sextio önskemål om nya adresser från personal och partner som inte kommer in. Varje undantag ni godkänner försvagar det enda skydd ni behöll. Fortsätter ni att säga ja, eller stoppar ni och tar klagomålen?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["The portal goes dark", "Portalen släcks"], [
              io(["A smooth switch", "Ett smidigt byte"], ["Most staff move to the full client faster than anyone feared. The service desk queue clears within the hour, and the CIO calls it a model change.", "De flesta anställda går över till den fullständiga klienten snabbare än någon befarade. Servicedeskens kö är borta inom en timme, och IT-chefen kallar det en mönsterändring."], ["Staff largely moved to the full client without trouble.", "Personalen gick till stor del över till den fullständiga klienten utan problem."]),
              io(["Partners stranded", "Partnerna strandsatta"], ["Partners cannot use the full client, and the largest of them escalates straight to your CEO: their teams are idle and they want the portal back today.", "Partnerna kan inte använda den fullständiga klienten, och den största av dem eskalerar direkt till er vd: deras team står stilla och de vill ha portalen tillbaka i dag."], ["The largest partner has escalated the lost portal to your CEO.", "Den största partnern har eskalerat den förlorade portalen till er vd."], { reopen: true, meters: { trust: -1 } }),
              io(["Attempts keep coming", "Försöken fortsätter"], ["Exploit attempts keep arriving after the mitigation. The vendor says that is expected and they should fail; the SOC has no way yet to confirm it.", "Angreppsförsöken fortsätter att komma efter den tillfälliga åtgärden. Leverantören säger att det är väntat och att de borde misslyckas; SOC har ännu inget sätt att bekräfta det."], ["Exploit attempts continue; nobody can yet confirm that they fail.", "Angreppsförsöken fortsätter; ingen kan ännu bekräfta att de misslyckas."])
            ]),
            ir("i2", { notChosen: "A" }, ["Hours left open", "Timmar med öppen dörr"], [
              io(["The CSIRT takes note", "CSIRT noterar"], ["{{reg.csirt|cap}} asks whether you have applied the mitigation. When told you have not, it records your answer and asks for a reason in writing.", "{{reg.csirt|cap}} frågar om ni har infört den tillfälliga åtgärden. När ni svarar nej noterar de svaret och ber om en skriftlig motivering."], ["The CSIRT has recorded that the mitigation was not applied when asked.", "CSIRT har noterat att åtgärden inte var införd när de frågade."], { meters: { regulator: 1 } }),
              io(["A burst of attempts", "En våg av försök"], ["A sharp burst of exploit attempts hits the unmitigated appliance. The network lead cannot tell whether any of them succeeded and asks to apply the mitigation now.", "En kraftig våg av angreppsförsök träffar enheten utan åtgärd. Nätverksansvarig kan inte avgöra om något av dem lyckades och vill införa åtgärden nu."], ["A burst of attempts hit the unmitigated appliance; the outcome is unknown.", "En våg av försök träffade enheten utan åtgärd; utfallet är okänt."], { reopen: true }),
              io(["A quiet afternoon", "En lugn eftermiddag"], ["The afternoon passes without visible trouble. The service owner says the delay was clearly right and wants the same approach the next time security asks for a quick change.", "Eftermiddagen går utan synliga problem. Tjänsteägaren säger att förseningen uppenbarligen var rätt och vill ha samma hållning nästa gång säkerhet ber om en snabb ändring."], ["The afternoon passed quietly; the business sees the delay as vindicated.", "Eftermiddagen var lugn; verksamheten ser förseningen som rätt."])
            ]),
            ir("i3", { chosen: "A" }, ["A restart nobody planned", "En omstart som ingen planerade"], [
              io(["Four quiet minutes", "Fyra lugna minuter"], ["Applying the mitigation needs a restart. It takes four minutes, and hardly anyone notices.", "Den tillfälliga åtgärden kräver en omstart. Den tar fyra minuter, och nästan ingen märker något."], ["The mitigation's restart passed with almost no disruption.", "Omstarten för den tillfälliga åtgärden gick nästan utan störning."]),
              io(["Profiles lost", "Profiler förlorade"], ["After the restart, the partner profiles do not come back. The network team rebuilds them by hand, and partners cannot connect for several hours.", "Efter omstarten kommer partnerprofilerna inte tillbaka. Nätverksteamet bygger upp dem för hand, och partnerna kan inte ansluta på flera timmar."], ["Partner profiles were lost in the restart and rebuilt by hand.", "Partnerprofilerna försvann vid omstarten och byggdes upp för hand."], { reopen: true }),
              io(["Memory wiped", "Minnet raderat"], ["The SOC lead points out that the restart cleared whatever the appliance held in memory. Nobody had thought to capture it first, and nobody knows if it mattered.", "SOC-chefen påpekar att omstarten raderade allt som enheten hade i minnet. Ingen hade tänkt på att spara det först, och ingen vet om det spelade någon roll."], ["The restart cleared the device's memory before anyone captured it.", "Omstarten tömde enhetens minne innan någon hann spara det."])
            ]),
            ir("i4", { chosen: "A" }, ["Borrowed logins", "Lånade inloggningar"], [
              io(["Partners accept a pause", "Partnerna accepterar en paus"], ["The supplier manager explains the situation to the partners in a short call. They grumble, but agree to pause portal work for a few days.", "Leverantörsansvarig förklarar läget för partnerna i ett kort samtal. De muttrar, men går med på att pausa arbetet i portalen några dagar."], ["The partners have agreed to pause portal work for a few days.", "Partnerna har gått med på att pausa arbetet i portalen några dagar."]),
              io(["A shared account", "Ett delat konto"], ["The SOC notices a partner team working through the full client with one of your employees' accounts. The employee lent it so the partner could keep working.", "SOC märker att ett partnerteam arbetar via den fullständiga klienten med en av era anställdas konton. Den anställde lånade ut det så att partnern kunde fortsätta arbeta."], ["A partner team used an employee's account on the full client.", "Ett partnerteam använde en anställds konto i den fullständiga klienten."], { reopen: true }),
              io(["A paid line", "En betald förbindelse"], ["The largest partner offers to pay for a dedicated connection to your network. It would solve their problem, but it takes days to set up and opens a new way in.", "Den största partnern erbjuder sig att betala för en egen förbindelse till ert nätverk. Det skulle lösa deras problem, men tar flera dagar att sätta upp och öppnar en ny väg in."], ["The largest partner has offered to fund a dedicated connection.", "Den största partnern har erbjudit sig att bekosta en egen förbindelse."])
            ]),
            ir("i5", { chosen: "B" }, ["The evening change", "Kvällens ändring"], [
              io(["Slot approved", "Tiden godkänd"], ["The change board approves tonight's slot without debate. The plan, the rollback and the people are all in place.", "Ändringsrådet godkänner kvällens tid utan diskussion. Planen, återgången och personerna är på plats."], ["Tonight's change slot is approved and staffed.", "Kvällens ändringstid är godkänd och bemannad."]),
              io(["The expert is off sick", "Experten är sjuk"], ["The only engineer who has applied a mitigation file to this appliance before calls in sick. Tonight's change will be done by someone who has never done it.", "Den enda tekniker som har infört en åtgärdsfil på den här enheten tidigare sjukanmäler sig. Kvällens ändring kommer att göras av någon som aldrig har gjort det."], ["Tonight's change falls to an engineer who has never done it.", "Kvällens ändring hamnar hos en tekniker som aldrig har gjort den."], { reopen: true }),
              io(["One more night?", "En natt till?"], ["The service owner asks to move the change to tomorrow night: a large field job runs this evening. It is a reasonable request, and it is another day open.", "Tjänsteägaren ber att få flytta ändringen till i morgon kväll: ett stort fältuppdrag pågår i kväll. Det är en rimlig begäran, och det är ytterligare ett dygn med öppen dörr."], ["The service owner has asked to postpone the change by a night.", "Tjänsteägaren har bett att ändringen skjuts upp en natt."])
            ]),
            ir("i6", { chosen: "B" }, ["Partners draw conclusions", "Partnerna drar slutsatser"], [
              io(["Thanks for the portal", "Tack för portalen"], ["A partner writes to thank you: two other companies they work with have shut their portals today, and yours still works.", "En partner skriver och tackar: två andra företag som de arbetar med har stängt sina portaler i dag, och er fungerar fortfarande."], ["A partner thanked you for keeping the portal running.", "En partner tackade er för att portalen hålls igång."]),
              io(["They cut themselves off", "De stänger av sig själva"], ["A partner's security team spots that your portal still works and concludes it is unmitigated. They block their own staff from connecting to you until you confirm the fix.", "En partners säkerhetsteam ser att er portal fortfarande fungerar och drar slutsatsen att den saknar åtgärd. De spärrar sin egen personal från att ansluta till er tills ni bekräftar åtgärden."], ["A partner blocked its own staff from your portal until it is mitigated.", "En partner har spärrat sin personal från er portal tills den är åtgärdad."], { reopen: true, meters: { trust: -1 } }),
              io(["A pointed question", "En skarp fråga"], ["A partner asks in writing whether your appliance is protected. Nobody has agreed what to answer, and the supplier manager does not want to guess.", "En partner frågar skriftligt om er enhet är skyddad. Ingen har bestämt vad som ska svaras, och leverantörsansvarig vill inte gissa."], ["A partner asked in writing whether your appliance is protected.", "En partner har frågat skriftligt om er enhet är skyddad."])
            ]),
            ir("i7", { chosen: "C" }, ["Business as usual", "Allt som vanligt"], [
              io(["Partners are grateful", "Partnerna är tacksamma"], ["Partners notice that your portal works while others have shut theirs. Several say they appreciate it, and the service owner shares their messages widely.", "Partnerna märker att er portal fungerar medan andra har stängt sina. Flera säger att de uppskattar det, och tjänsteägaren sprider deras meddelanden brett."], ["Partners praised you for keeping full service.", "Partnerna berömde er för att ni behöll full service."]),
              io(["A promise in print", "Ett löfte i skrift"], ["Without asking security, the business sends partners a newsletter promising “uninterrupted access this week”. Applying the mitigation later now means breaking a written promise.", "Utan att fråga säkerhet skickar verksamheten ett nyhetsbrev till partnerna med löftet ”oavbruten åtkomst den här veckan”. Att införa åtgärden senare innebär nu att bryta ett skriftligt löfte."], ["Partners were promised uninterrupted access this week in writing.", "Partnerna har skriftligt lovats oavbruten åtkomst den här veckan."], { reopen: true }),
              io(["What did you do instead?", "Vad gjorde ni i stället?"], ["A partner forwards your newsletter to its own security team, who ask politely what you did instead of the vendor's mitigation.", "En partner skickar vidare ert nyhetsbrev till sitt säkerhetsteam, som artigt frågar vad ni gjorde i stället för leverantörens åtgärd."], ["A partner's security team asked what you did instead of the mitigation.", "En partners säkerhetsteam har frågat vad ni gjorde i stället för åtgärden."])
            ]),
            ir("i8", { chosen: "C" }, ["The vendor's terms", "Leverantörens villkor"], [
              io(["Still supported", "Fortfarande support"], ["The vendor's account manager confirms that your support is unaffected, whether or not you apply the mitigation.", "Leverantörens kundansvarige bekräftar att er support inte påverkas, oavsett om ni inför åtgärden eller inte."], ["The vendor confirmed your support is unaffected.", "Leverantören bekräftade att er support inte påverkas."]),
              io(["Back of the queue", "Sist i kön"], ["The vendor writes that support cases from customers who have not applied the mitigation will be handled after all others until further notice.", "Leverantören skriver att supportärenden från kunder som inte har infört åtgärden hanteras efter alla andra tills vidare."], ["Unmitigated customers are now last in the vendor's support queue.", "Kunder utan åtgärd hamnar nu sist i leverantörens supportkö."], { reopen: true }),
              io(["“Many do the same”", "”Många gör likadant”"], ["A vendor engineer tells the network lead, off the record, that plenty of customers are holding back the mitigation too. It is comforting, and impossible to check.", "En tekniker hos leverantören säger till nätverksansvarig, inofficiellt, att många kunder också avvaktar med åtgärden. Det är lugnande, och omöjligt att kontrollera."], ["A vendor engineer said many customers are also holding back.", "En tekniker hos leverantören sa att många kunder också avvaktar."])
            ])
          ]
        }),
        facilitator: fac(
          ["Security costs something visible. Who decides to pay it?", "Säkerhet kostar något synligt. Vem beslutar att betala det?"],
          ["Mitigation applied now with a workaround for critical users.", "Den tillfälliga åtgärden införd nu med en lösning för kritiska användare."],
          [["Ask: who are the critical users, by name?", "Fråga: vilka är de kritiska användarna, med namn?"]]
        )
      },
      {
        id: "p3",
        mandatory: true,
        clock: 480,
        title: L(["Earlier than anyone knew", "Tidigare än någon visste"]),
        twist: L(["Your appliance shows signs of exploitation {{num.daysBefore}} days before the advisory.", "Er enhet visar tecken på utnyttjande {{num.daysBefore}} dagar före säkerhetsmeddelandet."]),
        twistKind: "scope",
        reconsider: { decision: "d2", pressure: { en: "The appliance was exploited before the advisory. If you applied the mitigation at once, you broke the portal for something that was already too late. If you waited until tonight, you gave them the afternoon.", sv: "Enheten utnyttjades före varningen. Om ni tillämpade åtgärden direkt slog ni ut portalen för något som redan var för sent. Om ni väntade till i kväll gav ni dem eftermiddagen." } },
        assumptionChallenged: L(["We're racing to patch before the attackers get to us.", "Vi tävlar om att rätta innan angriparna når oss."]),
        reveals: ["hf-predate"],
        narrative: L([
          "{{time.T+480|clock}}. The SOC runs the vendor's integrity checker on the appliance and searches for the published indicators of compromise.\n\nSo far, everyone has treated this as a race to protect the device before attackers reach it. The results show whether you were in that race at all.",
          "Klockan {{time.T+480|clock}}. SOC kör leverantörens integritetskontroll på enheten och söker efter de publicerade indikatorerna på intrång.\n\nHittills har alla behandlat det här som en kapplöpning för att skydda enheten innan angriparna når den. Resultatet visar om ni över huvud taget var med i den kapplöpningen."
        ]),
        injects: [
          inj("i3-1", 480, "forensicFinding", "soc", "critical", "confirmed", [
            "The integrity check flags a modified file on {{asset.vpnGateway}}, first seen {{num.daysBefore}} days ago. It matches a known web shell. Logs on the device only go back seven days.",
            "Integritetskontrollen flaggar en ändrad fil på {{asset.vpnGateway}}, först sedd för {{num.daysBefore}} dagar sedan. Den stämmer med ett känt webbskal. Loggarna på enheten sträcker sig bara sju dagar bakåt."
          ], { headline: ["Compromised before the advisory", "Komprometterad före säkerhetsmeddelandet"], reveals: ["hf-predate"], tests: ["lo2"] })
        ],
        charts: [{
          id: "c3-timeline", type: "timeline",
          title: L(["What happened when", "Vad som hände när"]),
          data: (ctx) => ({ events: [
            { at: -ctx.vars.daysBefore * 1440, kind: "attacker", label: L(["Web shell planted", "Webbskal placerat"]) },
            { at: -10080, kind: "inject", label: L(["Oldest log on the device", "Äldsta loggen på enheten"]) },
            { at: 0, kind: "inject", label: L(["Vendor advisory", "Leverantörens säkerhetsmeddelande"]) },
            { at: 240, kind: "decision", label: L(["Mitigation applied", "Tillfällig åtgärd införd"]) }
          ] })
        }],
        questions: {
          technical: [
            q("What could the attacker reach from the appliance in {{num.daysBefore}} days?", "Vad kunde angriparen nå från enheten under {{num.daysBefore}} dagar?", ["socLead", "networkLead"]),
            q("Which logs outside the device can fill the gap?", "Vilka loggar utanför enheten kan fylla luckan?", ["socLead"]),
            q("Did the mitigation remove the web shell?", "Tog den tillfälliga åtgärden bort webbskalet?", ["networkLead"], "d2")
          ],
          executive: [
            q("Is this now an incident to report?", "Är det här nu en incident som ska rapporteras?", ["legal", "ciso"]),
            q("Do you bring in outside incident responders?", "Tar ni in externa incidenthanterare?", ["ciso", "cio"]),
            q("Did your speed on the mitigation matter, given this?", "Spelade er snabbhet med den tillfälliga åtgärden någon roll, med tanke på det här?", ["cio"], "d2")
          ]
        },
        challenges: [ch("The race was lost weeks ago.", "Kapplöpningen förlorades för flera veckor sedan.")],
        decision: dec("d3", "ciso", ["How do you respond?", "Hur agerar ni?"], [
          ["Treat it as a breach: bring in responders, image the device, hunt inside the network and reset its credentials.", "Behandla det som ett intrång: ta in incidenthanterare, avbilda enheten, leta inne i nätverket och byt dess inloggningsuppgifter."],
          ["Remove the web shell and keep watching.", "Ta bort webbskalet och fortsätt bevaka."],
          ["Reinstall the appliance and move on.", "Installera om enheten och gå vidare."]
        ], {
          knowns: [["The device was compromised for weeks.", "Enheten har varit komprometterad i flera veckor."]],
          uncertainties: [["What the attacker did inside.", "Vad angriparen gjorde på insidan."]],
          tradeoffs: {
            operational: ["A full response is costly and slow.", "En fullständig hantering är dyr och långsam."],
            security: ["Removing the shell doesn't undo what was taken.", "Att ta bort skalet ändrar inte det som redan har tagits."],
            legal: ["Reporting clocks may already be running.", "Rapporteringsfrister kan redan löpa."],
            reputational: ["An under-response discovered later is worse.", "En otillräcklig hantering som upptäcks senare är värre."]
          },
          evaluation: [["Shifts from patching to incident response", "Går från rättning till incidenthantering"]],
          minutes: 10,
          pushback: {
            A: [
              pb(["Down all night", "Nere hela natten"], ["To image the device properly, the responders need it offline for most of the night. Remote access stops again, the day after the portal was already taken away. Do you accept another outage for evidence, or image it while it stays in service?", "För att avbilda enheten ordentligt behöver incidenthanterarna ha den bortkopplad större delen av natten. Fjärråtkomsten stoppas igen, dagen efter att portalen redan togs bort. Accepterar ni ännu ett avbrott för bevisningens skull, eller avbildar ni den medan den är i drift?"]),
              pb(["Is this overkill?", "Är det här överdrivet?"], ["The CIO looks at the responders' first estimate: several days of work, scope “the whole network”. “It is one file on one box,” the CIO says. How do you justify the size of this response with what you actually know?", "IT-chefen tittar på incidenthanterarnas första uppskattning: flera dagars arbete, omfattning ”hela nätverket”. ”Det är en fil på en enhet”, säger IT-chefen. Hur motiverar ni hanteringens storlek med det ni faktiskt vet?"]),
              pb(["The clock starts now", "Klockan börjar ticka nu"], ["Legal points out that once you formally call this a breach, reporting deadlines start running today, and you know very little yet. Calling it something softer buys time. Do you name it a breach now?", "Juristen påpekar att när ni formellt kallar det här ett intrång börjar rapporteringsfristerna löpa i dag, och ni vet fortfarande väldigt lite. Att kalla det något mildare köper tid. Kallar ni det ett intrång nu?"])
            ],
            B: [
              pb(["Seven days of sight", "Sju dagars insyn"], ["The device only keeps seven days of logs, but the web shell is far older. Watching from now on covers none of the weeks before. What did the shell do in that time, and how will watching ever tell you?", "Enheten sparar bara sju dagars loggar, men webbskalet är betydligt äldre. Att bevaka från och med nu täcker inget av veckorna innan. Vad gjorde skalet under den tiden, och hur ska bevakning någonsin kunna visa det?"]),
              pb(["Evidence in the bin", "Bevisning i papperskorgen"], ["Your response partner asks for the web shell file and its timestamps before anyone touches it. The network team deleted it twenty minutes ago. Do you stop the clean-up until evidence is secured, or carry on?", "Er incidentpartner vill ha webbskalets fil och dess tidsstämplar innan någon rör den. Nätverksteamet raderade den för tjugo minuter sedan. Stoppar ni städningen tills bevisningen är säkrad, eller fortsätter ni?"]),
              pb(["“So it's not an incident?”", "”Så det är inte en incident?”"], ["The CSIRT asks whether you consider yourselves compromised. Removing a file and watching sounds like you do not. Is a device that held an attacker's tool for weeks an incident or not, and what do you say?", "CSIRT frågar om ni anser er komprometterade. Att ta bort en fil och bevaka låter som att ni inte gör det. Är en enhet som har haft angriparens verktyg i flera veckor en incident eller inte, och vad svarar ni?"])
            ],
            C: [
              pb(["The box is clean, the rest?", "Enheten är ren, men resten?"], ["A reinstall wipes the appliance. But for weeks, it sat between the internet and your internal network, and nobody has looked at what it could reach. What gives you confidence there is nothing to move on from?", "En ominstallation rensar enheten. Men i flera veckor stod den mellan internet och ert interna nätverk, och ingen har tittat på vad den kunde nå. Vad ger er trygghet att det inte finns något kvar att hantera?"]),
              pb(["Evidence wiped", "Bevisningen raderad"], ["The insurer's terms require evidence to be preserved before remediation. A clean reinstall erases the only record of weeks of access. Do you reinstall anyway, and risk the cover, or image it first?", "Försäkringsvillkoren kräver att bevisning bevaras innan åtgärder vidtas. En ren ominstallation raderar det enda spåret av flera veckors åtkomst. Installerar ni om ändå och riskerar skyddet, eller avbildar ni först?"]),
              pb(["Another day without access", "Ännu en dag utan åtkomst"], ["The network lead says a reinstall and reconfiguration takes the rest of today and part of tomorrow. Remote staff lose access again, for a step that answers none of your questions. Is that the right use of the outage?", "Nätverksansvarig säger att en ominstallation och ny konfiguration tar resten av dagen och en del av morgondagen. Distansarbetande personal förlorar åtkomsten igen, för ett steg som inte besvarar någon av era frågor. Är det rätt sätt att använda avbrottet?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["The responders arrive", "Incidenthanterarna kommer"], [
              io(["Evidence secured", "Bevisningen säkrad"], ["The responders image the appliance and lock the copy away. Their first sweep inside the network finds nothing alarming so far, and the CIO starts asking when they can stand down.", "Incidenthanterarna avbildar enheten och låser in kopian. Deras första genomgång inne i nätverket hittar inget oroande hittills, och IT-chefen börjar fråga när de kan avbryta."], ["The device image is secured; the first internal sweep found nothing yet.", "Avbildningen är säkrad; den första interna genomgången har inte hittat något ännu."]),
              io(["The insurer objects", "Försäkringsbolaget invänder"], ["{{supplier.insurer}} says the responders you called are not on its approved list. Unless you switch firms, the costs of this response may not be covered.", "{{supplier.insurer}} säger att incidenthanterarna ni anlitade inte finns på deras godkända lista. Om ni inte byter företag kanske kostnaderna för hanteringen inte täcks."], ["The insurer has questioned your choice of responders and its cover.", "Försäkringsbolaget har ifrågasatt ert val av incidenthanterare och sitt skydd."], { reopen: true }),
              io(["A second file", "En andra fil"], ["In the image, the responders notice another recently changed file that the integrity check did not flag. It may be a normal update, or it may not. They cannot say yet.", "I avbildningen ser incidenthanterarna ytterligare en nyligen ändrad fil som integritetskontrollen inte flaggade. Den kan vara en vanlig uppdatering, eller inte. De kan inte säga det ännu."], ["An unexplained second changed file sits in the device image.", "En oförklarad andra ändrad fil finns i avbildningen av enheten."])
            ]),
            ir("i2", { notChosen: "A" }, ["No outside eyes", "Inga ögon utifrån"], [
              io(["Declared clean", "Förklarad ren"], ["After the clean-up, the integrity checker comes back clean. The network team declares the appliance fixed, and the mood in the room lifts.", "Efter rensningen ger integritetskontrollen inga anmärkningar. Nätverksteamet förklarar enheten åtgärdad, och stämningen i rummet lättar."], ["The integrity checker reported the device clean after the clean-up.", "Integritetskontrollen rapporterade enheten som ren efter rensningen."]),
              io(["Nothing to hand over", "Inget att lämna över"], ["{{reg.csirt|cap}} asks for a copy of the web shell and the device's state to help other victims. Nothing was preserved before the clean-up.", "{{reg.csirt|cap}} ber om en kopia av webbskalet och enhetens tillstånd för att hjälpa andra drabbade. Inget säkrades före rensningen."], ["No image or copy of the web shell was kept before the clean-up.", "Ingen avbildning eller kopia av webbskalet sparades före rensningen."], { reopen: true, meters: { regulator: 1 } }),
              io(["What does it hold?", "Vad finns i den?"], ["Someone asks what the appliance stores and what it can reach. Nobody in the room can answer; it was set up years ago and the documentation is thin.", "Någon frågar vad enheten lagrar och vad den kan nå. Ingen i rummet kan svara; den sattes upp för flera år sedan och dokumentationen är tunn."], ["Nobody could say what the appliance stored when the clean-up was decided.", "Ingen kunde säga vad enheten lagrade när rensningen beslutades."])
            ]),
            ir("i3", { chosen: "A" }, ["Staff are told", "Personalen informeras"], [
              io(["Calm and helpful", "Lugnt och hjälpsamt"], ["An internal message explains that a security investigation is under way. Staff take it calmly, and two of them report odd things they had noticed, which the responders welcome.", "Ett internt meddelande förklarar att en säkerhetsutredning pågår. Personalen tar det lugnt, och två av dem rapporterar konstigheter de hade lagt märke till, vilket incidenthanterarna välkomnar."], ["Staff were told of the investigation and took it calmly.", "Personalen informerades om utredningen och tog det lugnt."]),
              io(["Forwarded to a reporter", "Vidarebefordrat till en reporter"], ["Within an hour, a journalist calls asking about “the breach” and quotes your internal message word for word.", "Inom en timme ringer en journalist och frågar om ”intrånget”, och citerar ert interna meddelande ordagrant."], ["Your internal message about the investigation reached a journalist.", "Ert interna meddelande om utredningen nådde en journalist."], { reopen: true, meters: { media: 1 } }),
              io(["“Is my password safe?”", "”Är mitt lösenord säkert?”"], ["Dozens of staff ask the service desk whether they should change their passwords. Nobody has given the service desk an answer to pass on.", "Dussintals anställda frågar servicedesken om de borde byta lösenord. Ingen har gett servicedesken något svar att föra vidare."], ["Staff are asking about their passwords and the service desk has no answer.", "Personalen frågar om sina lösenord och servicedesken har inget svar."])
            ]),
            ir("i4", { chosen: "A" }, ["The responders' first ask", "Incidenthanterarnas första begäran"], [
              io(["Ninety days of records", "Nittio dagars uppgifter"], ["The firewall turns out to keep ninety days of connection records. The responders now have weeks of data from around the appliance to work with.", "Det visar sig att brandväggen sparar nittio dagars anslutningsuppgifter. Incidenthanterarna har nu flera veckors data från omgivningen kring enheten att arbeta med."], ["The firewall kept ninety days of connection records for the responders.", "Brandväggen har sparat nittio dagars anslutningsuppgifter åt incidenthanterarna."]),
              io(["Switched off last year", "Avstängt förra året"], ["Connection records on the firewall were switched off last year to save storage. Outside the device's own seven days, the responders are blind.", "Anslutningsuppgifterna i brandväggen stängdes av förra året för att spara lagring. Utanför enhetens egna sju dagar är incidenthanterarna blinda."], ["Firewall connection records were switched off last year.", "Brandväggens anslutningsuppgifter stängdes av förra året."], { reopen: true }),
              io(["A form to fill in", "En blankett att fylla i"], ["The records exist, but they sit with a hosting team that needs a formal request and a manager's signature. They say it usually takes a few days.", "Uppgifterna finns, men de ligger hos ett driftteam som kräver en formell begäran och en chefs underskrift. De säger att det brukar ta några dagar."], ["Older connection records need a formal request that takes days.", "Äldre anslutningsuppgifter kräver en formell begäran som tar dagar."])
            ]),
            ir("i5", { chosen: "B" }, ["Knocking on a closed door", "Det knackar på en stängd dörr"], [
              io(["Nobody comes back", "Ingen kommer tillbaka"], ["In the hours after the removal, nothing asks for the web shell's address again. The network team takes it as a sign it was abandoned.", "Under timmarna efter borttagningen är det inget som efterfrågar webbskalets adress igen. Nätverksteamet tar det som ett tecken på att det var övergivet."], ["Nothing requested the removed web shell in the following hours.", "Inget efterfrågade det borttagna webbskalet under de följande timmarna."]),
              io(["Requests from everywhere", "Anrop från alla håll"], ["Requests for the deleted shell's address start arriving every few minutes, from many countries. Someone has noticed it is gone.", "Anrop till det raderade skalets adress börjar komma med några minuters mellanrum, från många länder. Någon har märkt att det är borta."], ["Repeated requests for the deleted web shell are arriving from many countries.", "Upprepade anrop till det raderade webbskalet kommer från många länder."], { reopen: true }),
              io(["Sudden silence", "Plötslig tystnad"], ["Before the removal, the shell's address got a few requests an hour. Since then, nothing at all. Nobody can say whether that is good news.", "Före borttagningen fick skalets adress några anrop i timmen. Sedan dess ingenting alls. Ingen kan säga om det är goda nyheter."], ["Traffic to the shell's address stopped completely after removal.", "Trafiken till skalets adress upphörde helt efter borttagningen."])
            ]),
            ir("i6", { chosen: "B" }, ["Watching with what?", "Bevaka med vad?"], [
              io(["Rules that fire", "Regler som larmar"], ["The SOC writes detection rules for the web shell and tests them against a copy of the logs. They fire exactly as they should.", "SOC skriver detekteringsregler för webbskalet och testar dem mot en kopia av loggarna. De larmar precis som de ska."], ["The SOC's new rules fired correctly in testing.", "SOC:s nya regler larmade korrekt vid testning."]),
              io(["Read by hand", "Läses för hand"], ["The appliance cannot send its logs to the SOC's tools. “Keep watching” means an analyst reading the device's logs by hand, a few times a day.", "Enheten kan inte skicka sina loggar till SOC:s verktyg. ”Fortsätta bevaka” betyder att en analytiker läser enhetens loggar för hand några gånger om dagen."], ["Watching the appliance means reading its logs by hand.", "Att bevaka enheten innebär att läsa dess loggar för hand."], { reopen: true }),
              io(["Too many alerts", "För många larm"], ["The new rules also fire on ordinary portal traffic. By evening there are hundreds of alerts, and the analysts cannot tell which, if any, matter.", "De nya reglerna larmar också på vanlig portaltrafik. På kvällen finns hundratals larm, och analytikerna kan inte avgöra vilka, om några, som är viktiga."], ["The watch rules flood the SOC with alerts on normal traffic.", "Bevakningsreglerna dränker SOC i larm på normal trafik."])
            ]),
            ir("i7", { chosen: "C" }, ["The reinstall", "Ominstallationen"], [
              io(["Faster than feared", "Snabbare än befarat"], ["The reinstall goes smoothly and takes two hours instead of the day the network lead estimated.", "Ominstallationen går smidigt och tar två timmar i stället för den dag som nätverksansvarig uppskattade."], ["The reinstall finished in two hours.", "Ominstallationen blev klar på två timmar."]),
              io(["Factory defaults", "Fabriksinställningar"], ["The reinstalled appliance came up on factory defaults, without any of its protection. For its first hour back online, it was reachable from anywhere before anyone noticed.", "Den ominstallerade enheten startade med fabriksinställningar, utan något av sitt skydd. Under den första timmen gick den att nå från var som helst innan någon märkte det."], ["After the reinstall, the appliance ran unprotected for an hour.", "Efter ominstallationen var enheten oskyddad i en timme."], { reopen: true }),
              io(["One error line", "En felrad"], ["The reinstall log shows an error on one storage partition. The network lead thinks it is cosmetic; the vendor has not answered yet.", "Ominstallationsloggen visar ett fel på en lagringspartition. Nätverksansvarig tror att det är kosmetiskt; leverantören har inte svarat ännu."], ["An unexplained error appeared in the reinstall log.", "Ett oförklarat fel syns i ominstallationsloggen."])
            ]),
            ir("i8", { chosen: "C" }, ["Closing the case", "Att stänga ärendet"], [
              io(["Nothing to report", "Inget att rapportera"], ["Legal's first view is that, on the facts known today, no report is required. The CIO is relieved to move on.", "Juristens första bedömning är att det, utifrån det som är känt i dag, inte krävs någon rapport. IT-chefen är lättad över att kunna gå vidare."], ["Legal's first view: no report is needed on today's facts.", "Juristens första bedömning: ingen rapport behövs utifrån dagens fakta."]),
              io(["Audit won't sign", "Revisionen skriver inte under"], ["Internal audit reviews the incident record: “reinstalled, closed”, with no root cause. They refuse to accept it and ask for the case to be reopened.", "Internrevisionen granskar incidentärendet: ”ominstallerad, stängd”, utan någon grundorsak. De vägrar godta det och ber att ärendet öppnas igen."], ["Internal audit refused to accept the closed case without a root cause.", "Internrevisionen vägrade godta det stängda ärendet utan grundorsak."], { reopen: true }),
              io(["Open on one list", "Öppet på en lista"], ["The SOC lead quietly keeps the case open on the SOC's own list. The organisation now has two answers to whether the incident is over.", "SOC-chefen håller i tysthet ärendet öppet på SOC:s egen lista. Organisationen har nu två svar på om incidenten är över."], ["The SOC still treats the case as open while IT has closed it.", "SOC behandlar fortfarande ärendet som öppet medan IT har stängt det."])
            ])
          ]
        }),
        facilitator: fac(
          ["The ambiguity resolves: you were never ahead.", "Ovissheten skingras: ni låg aldrig före."],
          ["A full breach response with outside help and credential resets.", "En fullständig hantering av intrånget med extern hjälp och byte av inloggningsuppgifter."],
          [["Ask: what credentials does the appliance hold?", "Fråga: vilka inloggningsuppgifter finns lagrade i enheten?"]]
        )
      },
      {
        id: "p4",
        mandatory: true,
        clock: 900,
        title: L(["Back through the gap", "Tillbaka genom luckan"]),
        twist: L(["A new variant of the exploit gets past the mitigation. Your device is being exploited again.", "En ny variant av angreppet tar sig förbi den tillfälliga åtgärden. Er enhet utnyttjas igen."]),
        twistKind: "cause",
        branches: [
          { when: { decision: "d3", option: "A" }, narrativeAppend: { en: "Because responders imaged the device and hunted inside the network, remote access stayed down overnight, and sales missed a customer demonstration.", sv: "Eftersom incidentteamet avbildade enheten och letade inne i nätet var fjärråtkomsten nere hela natten, och säljavdelningen missade en kunddemonstration." } }
        ],
        assumptionChallenged: L(["The mitigation closed the hole.", "Den tillfälliga åtgärden stängde hålet."]),
        reveals: ["hf-bypass"],
        narrative: L([
          "{{time.T+900|clock}}. The device has been cleaned as far as possible and the mitigation is in place. The team expected a quiet evening.\n\nInstead, the SOC sees fresh activity on the device: new requests, and a new file. Researchers online are discussing a variant of the exploit that appeared today.",
          "Klockan {{time.T+900|clock}}. Enheten har rensats så långt det går och den tillfälliga åtgärden är på plats. Teamet räknade med en lugn kväll.\n\nI stället ser SOC ny aktivitet på enheten: nya anrop och en ny fil. Forskare på nätet diskuterar en variant av angreppet som dök upp i dag."
        ]),
        injects: [
          inj("i4-1", 900, "edrAlert", "soc", "critical", "confirmed", [
            "New requests to the appliance match a variant that researchers say bypasses the mitigation. A new file has appeared since this morning.",
            "Nya anrop till enheten stämmer med en variant som forskare säger tar sig förbi den tillfälliga åtgärden. En ny fil har dykt upp sedan i morse."
          ], { headline: ["Mitigation bypassed", "Den tillfälliga åtgärden förbigången"], reveals: ["hf-bypass"], tests: ["lo3"] }),
          inj("i4-2", 930, "advisory", "vendor", "high", "confirmed", [
            "The vendor updates its advisory: “A second mitigation is in development.” No date.",
            "Leverantören uppdaterar sitt säkerhetsmeddelande: ”En andra tillfällig åtgärd tas fram.” Inget datum."
          ], { tests: ["lo3"] })
        ],
        questions: {
          technical: [
            q("Is there any configuration that makes the device safe?", "Finns det någon konfiguration som gör enheten säker?", ["networkLead"]),
            q("What alternative remote access could you stand up?", "Vilken alternativ fjärråtkomst skulle ni kunna sätta upp?", ["itOps", "networkLead"]),
            q("Did your breach response cover re-entry?", "Täckte er hantering av intrånget ett nytt intrång?", ["socLead"], "d3")
          ],
          executive: [
            q("Do you keep trusting this device at all?", "Fortsätter ni över huvud taget att lita på den här enheten?", ["ciso", "cio"]),
            q("How long can the business run without remote access?", "Hur länge kan verksamheten klara sig utan fjärråtkomst?", ["serviceOwner", "ceo"]),
            q("Was applying the first mitigation still worth it?", "Var det fortfarande värt att införa den första tillfälliga åtgärden?", ["cio"], "d2")
          ]
        },
        challenges: [ch("There's no date for a working fix.", "Det finns inget datum för en fungerande rättning.")],
        decision: dec("d4", "ciso", ["What do you recommend?", "Vad rekommenderar ni?"], [
          ["Take the appliance offline until a patch exists, and stand up a temporary alternative for critical users.", "Koppla bort enheten tills det finns en rättning, och sätt upp ett tillfälligt alternativ för kritiska användare."],
          ["Keep it online with heavy monitoring.", "Behåll den uppkopplad med kraftig bevakning."],
          ["Wait for the second mitigation.", "Vänta på den andra tillfälliga åtgärden."]
        ], {
          knowns: [["The mitigation is bypassed.", "Den tillfälliga åtgärden är förbigången."]],
          uncertainties: [["When a patch arrives.", "När en rättning kommer."]],
          tradeoffs: {
            operational: ["Offline means no remote access for most staff.", "Bortkopplad innebär ingen fjärråtkomst för de flesta anställda."],
            security: ["Monitoring a known-bypassed device just watches the break-in.", "Att bevaka en enhet med känd förbigång är att se på inbrottet."],
            legal: ["Authorities are urging disconnection.", "Myndigheterna uppmanar till bortkoppling."],
            reputational: ["Staying online and being hit again is indefensible.", "Att vara uppkopplad och drabbas igen går inte att försvara."]
          },
          evaluation: [["Recommends disconnection and plans for the impact", "Rekommenderar bortkoppling och planerar för följderna"]],
          pushback: {
            A: [
              pb(["Two days to build", "Två dagar att bygga"], ["The network lead says a temporary alternative for even fifty critical users is two days of work, if nothing goes wrong. Until then, nobody has remote access at all. What do your critical users do in the meantime?", "Nätverksansvarig säger att ett tillfälligt alternativ för ens femtio kritiska användare tar två dagars arbete, om inget går fel. Fram till dess har ingen fjärråtkomst alls. Vad gör era kritiska användare under tiden?"]),
              pb(["Staff find their own way", "Personalen hittar egna vägar"], ["Within hours, staff start forwarding work mail to private accounts and installing remote-desktop tools to reach their office PCs. Disconnecting the appliance is creating new holes you cannot see. How do you stop it without blocking the work?", "Inom några timmar börjar personal vidarebefordra jobbmejl till privata konton och installera verktyg för fjärrskrivbord för att nå sina kontorsdatorer. Bortkopplingen skapar nya hål som ni inte ser. Hur stoppar ni det utan att stoppa arbetet?"]),
              pb(["“Until a patch exists”", "”Tills det finns en rättning”"], ["The vendor still promises a patch in {{num.patchDays}} days, but it has already published one mitigation that did not hold. Your decision has no end date. Do you set a limit on how long you stay offline, and what happens when it is reached?", "Leverantören utlovar fortfarande en rättning om {{num.patchDays}} dagar, men har redan publicerat en åtgärd som inte höll. Ert beslut saknar slutdatum. Sätter ni en gräns för hur länge enheten är bortkopplad, och vad händer när den nås?"])
            ],
            B: [
              pb(["An hour behind", "En timme efter"], ["Heavy monitoring did catch the new file, about an hour after it appeared. The attacker gets that hour every time. What can someone with code running on your edge device do in an hour, and is watching enough?", "Den kraftiga bevakningen upptäckte den nya filen, ungefär en timme efter att den dök upp. Angriparen får den timmen varje gång. Vad kan någon som kör kod på er perimeterenhet göra på en timme, och räcker det att titta?"]),
              pb(["Who watches all night?", "Vem bevakar hela natten?"], ["Heavy monitoring means eyes on one box around the clock. The SOC lead says the analysts are fifteen hours into their shift and there is nobody to relieve them. Who watches at three in the morning?", "Kraftig bevakning innebär ögon på en enda enhet dygnet runt. SOC-chefen säger att analytikerna har arbetat i femton timmar och att ingen kan avlösa dem. Vem bevakar klockan tre i natt?"]),
              pb(["Against the authorities' advice", "Mot myndigheternas råd"], ["The authorities are urging organisations to disconnect affected devices. You have chosen to stay online with a known bypass. Legal asks how you will explain that choice if you are asked tomorrow. What is the explanation?", "Myndigheterna uppmanar organisationer att koppla bort drabbade enheter. Ni har valt att vara uppkopplade trots en känd förbigång. Juristen frågar hur ni ska förklara det valet om ni får frågan i morgon. Vad är förklaringen?"])
            ],
            C: [
              pb(["No date", "Inget datum"], ["The vendor's update says only that a second mitigation is in development. Researchers report the variant is already spreading. Each night you wait, the device stays open to a known attack. How many nights are acceptable?", "Leverantörens uppdatering säger bara att en andra tillfällig åtgärd tas fram. Forskare rapporterar att varianten redan sprids. Varje natt ni väntar står enheten öppen för ett känt angrepp. Hur många nätter är acceptabelt?"]),
              pb(["Why trust the second one?", "Varför lita på den andra?"], ["The first mitigation cost you the portal and was bypassed the same day. The second comes from the same vendor, under the same pressure. What makes you willing to bet on it?", "Den första åtgärden kostade er portalen och förbigicks samma dag. Den andra kommer från samma leverantör, under samma press. Vad gör att ni är beredda att satsa på den?"]),
              pb(["The team won't sign", "Teamet skriver inte under"], ["The network lead refuses to put their name to keeping a bypassed device online while waiting. “We'd just be watching the break-in.” Do you overrule your own expert, or rethink the wait?", "Nätverksansvarig vägrar sätta sitt namn på att hålla en förbigången enhet uppkopplad i väntan. ”Vi skulle bara titta på inbrottet.” Kör ni över er egen expert, eller tänker ni om kring väntandet?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["The recommendation lands", "Rekommendationen landar"], [
              io(["Peers do the same", "Andra gör likadant"], ["{{reg.csirt|cap}} reports that several organisations have taken the same appliance offline tonight. Your recommendation suddenly looks like the mainstream choice.", "{{reg.csirt|cap}} rapporterar att flera organisationer har kopplat bort samma enhet i kväll. Er rekommendation ser plötsligt ut som det självklara valet."], ["Several peer organisations have disconnected the same appliance.", "Flera andra organisationer har kopplat bort samma enhet."]),
              io(["No fallback exists", "Det finns ingen reserv"], ["IT operations discovers that the old backup remote-access route was decommissioned last year. There is nothing to switch on for critical users; any alternative must be built from scratch.", "Driften upptäcker att den gamla reservvägen för fjärråtkomst avvecklades förra året. Det finns inget att slå på för kritiska användare; varje alternativ måste byggas från grunden."], ["There is no ready alternative remote access; it must be built from scratch.", "Det finns ingen färdig alternativ fjärråtkomst; den måste byggas från grunden."], { reopen: true }),
              io(["An unofficial date", "Ett inofficiellt datum"], ["The vendor's account manager hints, off the record, that the patch may come sooner than {{num.patchDays}} days. Asked to put it in writing, they decline.", "Leverantörens kundansvarige antyder, inofficiellt, att rättningen kan komma tidigare än om {{num.patchDays}} dagar. Ombedd att skriva det avböjer hen."], ["The vendor hinted at an earlier patch, without any commitment.", "Leverantören antydde en tidigare rättning, utan något åtagande."])
            ]),
            ir("i2", { notChosen: "A" }, ["Still connected", "Fortfarande uppkopplad"], [
              io(["Three quiet hours", "Tre lugna timmar"], ["For three hours after the decision, the SOC sees no new activity on the appliance. The team takes it as a sign that the approach is working.", "Under tre timmar efter beslutet ser SOC ingen ny aktivitet på enheten. Teamet tar det som ett tecken på att hållningen fungerar."], ["The appliance was quiet for three hours after the decision.", "Enheten var tyst i tre timmar efter beslutet."]),
              io(["A public call to disconnect", "En offentlig uppmaning"], ["{{reg.csirt|cap}} publicly urges organisations to disconnect affected devices until a patch exists. Your recommendation now runs against the authorities' advice.", "{{reg.csirt|cap}} uppmanar offentligt organisationer att koppla bort drabbade enheter tills det finns en rättning. Er rekommendation går nu emot myndigheternas råd."], ["The CSIRT publicly urges disconnecting affected devices.", "CSIRT uppmanar offentligt till bortkoppling av drabbade enheter."], { reopen: true, meters: { regulator: 1 } }),
              io(["An outbound connection", "En utgående anslutning"], ["The SOC spots a short outbound connection from the appliance to an address nobody recognises. It lasted seconds. Nobody can tell what, if anything, left.", "SOC upptäcker en kort utgående anslutning från enheten till en adress som ingen känner igen. Den varade i några sekunder. Ingen kan säga vad, om något, som lämnade enheten."], ["An unexplained outbound connection left the appliance.", "En oförklarad utgående anslutning lämnade enheten."])
            ]),
            ir("i3", { chosen: "A" }, ["Selling it upwards", "Att förankra uppåt"], [
              io(["The CIO takes it up", "IT-chefen tar det vidare"], ["The CIO reads the recommendation, asks two sharp questions and agrees to put it to the executive team in person.", "IT-chefen läser rekommendationen, ställer två skarpa frågor och går med på att lägga fram den för ledningsgruppen personligen."], ["The CIO has agreed to present the recommendation to management.", "IT-chefen har gått med på att lägga fram rekommendationen för ledningen."]),
              io(["A counter-memo", "En motpromemoria"], ["Before your recommendation reaches management, the service owner circulates a memo listing everything that stops if the appliance goes offline.", "Innan er rekommendation når ledningen sprider tjänsteägaren en promemoria som räknar upp allt som stannar om enheten kopplas bort."], ["The service owner circulated a memo against disconnection.", "Tjänsteägaren har spridit en promemoria mot bortkoppling."], { reopen: true }),
              io(["Whose call?", "Vems beslut?"], ["The network lead asks a simple question: who is actually allowed to order the appliance offline? Nobody can find it written down anywhere.", "Nätverksansvarig ställer en enkel fråga: vem får egentligen beordra att enheten kopplas bort? Ingen hittar det nedskrivet någonstans."], ["Nobody could find who has authority to order the appliance offline.", "Ingen kunde hitta vem som har mandat att beordra bortkoppling av enheten."])
            ]),
            ir("i4", { chosen: "A" }, ["A stop-gap with risks", "En nödlösning med risker"], [
              io(["A reviewed design", "En granskad lösning"], ["The network lead sketches a stop-gap for critical users, and the SOC reviews it within the hour. Both sign off on the design.", "Nätverksansvarig skissar en nödlösning för kritiska användare, och SOC granskar den inom en timme. Båda godkänner utformningen."], ["The SOC approved the design of the stop-gap.", "SOC har godkänt utformningen av nödlösningen."]),
              io(["A new hole", "Ett nytt hål"], ["The only alternative that can be built quickly means opening a remote-desktop service directly to the internet. It trades one exposed device for another.", "Det enda alternativ som går att bygga snabbt innebär att en tjänst för fjärrskrivbord öppnas direkt mot internet. Det byter en exponerad enhet mot en annan."], ["The quick alternative would expose a remote-desktop service to the internet.", "Det snabba alternativet skulle exponera en tjänst för fjärrskrivbord mot internet."], { reopen: true }),
              io(["A thirty-day trial", "En provperiod på trettio dagar"], ["The stop-gap can run on a trial licence from another product, which expires in thirty days. Nobody knows what happens after that.", "Nödlösningen kan köras på en provlicens för en annan produkt, som går ut om trettio dagar. Ingen vet vad som händer efter det."], ["The stop-gap would rely on a trial licence that expires in thirty days.", "Nödlösningen skulle bygga på en provlicens som går ut om trettio dagar."])
            ]),
            ir("i5", { chosen: "B" }, ["A capture in front", "En avlyssning framför"], [
              io(["Every request visible", "Varje anrop syns"], ["The network team puts a traffic capture in front of the appliance. Every request is now recorded in detail, and the SOC feels it can finally see.", "Nätverksteamet sätter en trafikinspelning framför enheten. Varje anrop registreras nu i detalj, och SOC känner att de äntligen kan se."], ["Full traffic in front of the appliance is now being recorded.", "All trafik framför enheten spelas nu in."]),
              io(["Encrypted to the end", "Krypterat hela vägen"], ["The capture runs, but the traffic is encrypted all the way to the appliance. It shows who connects and when, but nothing of what they send.", "Inspelningen är igång, men trafiken är krypterad hela vägen till enheten. Den visar vem som ansluter och när, men inget av vad de skickar."], ["The traffic capture cannot see inside the encrypted requests.", "Trafikinspelningen kan inte se innehållet i de krypterade anropen."], { reopen: true }),
              io(["The disk fills", "Disken blir full"], ["The capture fills its disk in five hours. The SOC must choose what to keep and what to throw away, without knowing what matters.", "Inspelningen fyller sin disk på fem timmar. SOC måste välja vad som ska sparas och vad som ska kastas, utan att veta vad som är viktigt."], ["The capture fills its storage every few hours.", "Inspelningen fyller sin lagring med några timmars mellanrum."])
            ]),
            ir("i6", { chosen: "B" }, ["A night alert", "Ett larm i natt"], [
              io(["A scheduled job", "Ett schemalagt jobb"], ["An alert fires in the night. Within twenty minutes, the analyst traces it to a routine job on the appliance. The monitoring works, and it was nothing.", "Ett larm går i natt. Inom tjugo minuter spårar analytikern det till ett rutinjobb på enheten. Bevakningen fungerar, och det var ingenting."], ["A night alert turned out to be a routine job.", "Ett nattligt larm visade sig vara ett rutinjobb."]),
              io(["Forty minutes late", "Fyrtio minuter sent"], ["An alert fires in the night, but the on-call phone was on silent. It is seen forty minutes later, and nobody can tell what happened in between.", "Ett larm går i natt, men jourtelefonen var på ljudlös. Det upptäcks fyrtio minuter senare, och ingen kan säga vad som hände under tiden."], ["A night alert went unseen for forty minutes.", "Ett nattligt larm var obemärkt i fyrtio minuter."], { reopen: true }),
              io(["Two tools disagree", "Två verktyg är oense"], ["One monitoring tool shows new requests matching the variant; the other shows nothing at all. The analysts do not know which one to believe.", "Det ena bevakningsverktyget visar nya anrop som stämmer med varianten; det andra visar ingenting alls. Analytikerna vet inte vilket de ska tro på."], ["Two monitoring tools gave conflicting pictures of the night.", "Två bevakningsverktyg gav motstridiga bilder av natten."])
            ]),
            ir("i7", { chosen: "C" }, ["When is the second one?", "När kommer den andra?"], [
              io(["“Within a day”", "”Inom ett dygn”"], ["The vendor's account manager promises the second mitigation within a day and says you will be among the first to get it.", "Leverantörens kundansvarige lovar den andra åtgärden inom ett dygn och säger att ni blir bland de första som får den."], ["The vendor promised the second mitigation within a day.", "Leverantören lovade den andra åtgärden inom ett dygn."]),
              io(["Big customers first", "Stora kunder först"], ["The vendor says the second mitigation will go first to its largest customers. You are not one of them, and it will not say how long you wait after them.", "Leverantören säger att den andra åtgärden först går till de största kunderna. Ni är inte en av dem, och leverantören vill inte säga hur länge ni får vänta efter dem."], ["The vendor will give the second mitigation to larger customers first.", "Leverantören ger den andra åtgärden till större kunder först."], { reopen: true }),
              io(["A claim online", "Ett påstående på nätet"], ["A researcher claims online, without evidence, that a draft of the second mitigation is already bypassed. The vendor calls it false.", "En forskare påstår på nätet, utan belägg, att ett utkast till den andra åtgärden redan är förbigånget. Leverantören kallar det falskt."], ["An unproven claim says the second mitigation is already bypassed.", "Ett obelagt påstående säger att den andra åtgärden redan är förbigången."])
            ]),
            ir("i8", { chosen: "C" }, ["Waiting overnight", "Att vänta över natten"], [
              io(["A clear trigger", "En tydlig utlösare"], ["The team agrees a trigger: if another new file appears on the appliance, the night shift pulls the plug without waiting for anyone.", "Teamet kommer överens om en utlösare: om ytterligare en ny fil dyker upp på enheten kopplar nattskiftet bort den utan att vänta på någon."], ["The night shift may disconnect the appliance if a new file appears.", "Nattskiftet får koppla bort enheten om en ny fil dyker upp."]),
              io(["Nobody can act", "Ingen kan agera"], ["New requests matching the variant appear at night. The night shift has no authority to disconnect, and nobody who does answers the phone until morning.", "Nya anrop som stämmer med varianten dyker upp i natt. Nattskiftet har inget mandat att koppla bort, och ingen som har det svarar i telefon förrän på morgonen."], ["Overnight, nobody with authority to act on the appliance could be reached.", "Under natten gick ingen med mandat att agera på enheten att nå."], { reopen: true }),
              io(["A firewall rule?", "En brandväggsregel?"], ["The network lead proposes blocking the variant's pattern at the firewall while you wait. The vendor says it may help, or may not.", "Nätverksansvarig föreslår att variantens mönster spärras i brandväggen medan ni väntar. Leverantören säger att det kanske hjälper, eller inte."], ["A firewall block for the variant was proposed; its effect is unknown.", "En brandväggsspärr mot varianten har föreslagits; effekten är okänd."])
            ])
          ]
        }),
        facilitator: fac(
          ["Now the business must accept real pain. Who owns that?", "Nu måste verksamheten acceptera verklig smärta. Vem äger det?"],
          ["A recommendation to disconnect with an alternative for critical users.", "En rekommendation om bortkoppling med ett alternativ för kritiska användare."],
          [["Ask: what is the minimum remote access you truly need?", "Fråga: vilken är den minsta fjärråtkomst ni verkligen behöver?"]]
        )
      },
      {
        id: "p5",
        priority: 1,
        clock: 1080,
        title: L(["The business says no", "Verksamheten säger nej"]),
        twist: L(["The CEO refuses to disconnect: a key customer deadline falls this week and the partners must have access.", "Vd vägrar koppla bort: en viktig tidsgräns hos en kund infaller den här veckan och partnerna måste ha åtkomst."]),
        twistKind: "authority",
        assumptionChallenged: L(["The CISO's recommendation will be followed.", "Säkerhetschefens rekommendation kommer att följas."]),
        narrative: L([
          "{{time.T+1080|clock}}. The security team's recommendation reaches executive management: take the appliance offline until a real patch exists.\n\nIt is a clean recommendation, and an expensive one. Without the appliance, field staff and partners cannot connect at all, in the week of the year when they are needed most.",
          "Klockan {{time.T+1080|clock}}. Säkerhetsteamets rekommendation når företagsledningen: koppla bort enheten tills det finns en riktig rättning.\n\nDet är en tydlig rekommendation, och en dyr. Utan enheten kan fältpersonal och partner inte ansluta alls, den vecka på året då de behövs mest."
        ]),
        injects: [
          inj("i5-1", 1080, "executiveMessage", "person.ceo", "high", "confirmed", [
            "“We have the largest delivery of the year on Friday. If partners can't connect, we miss it. Find another way.”",
            "”Vi har årets största leverans på fredag. Om partnerna inte kan ansluta missar vi den. Hitta ett annat sätt.”"
          ], { tests: ["lo3"] }),
          inj("i5-2", 1110, "advisory", "csirt", "high", "confirmed", [
            "{{reg.csirt|cap}} recommends disconnecting affected devices until patched and asks operators of essential services to confirm their actions.",
            "{{reg.csirt|cap}} rekommenderar att drabbade enheter kopplas bort tills de är rättade och ber verksamheter som tillhandahåller samhällsviktiga tjänster att bekräfta sina åtgärder."
          ], { pressure: "regulator", substitute: { source: "insurer", content: ["{{supplier.insurer}} notes that the policy excludes losses from known, unmitigated vulnerabilities.", "{{supplier.insurer}} påpekar att försäkringen undantar förluster från kända sårbarheter som inte har åtgärdats."] }, tests: ["lo3"] })
        ],
        questions: {
          technical: [
            q("Can partners be given a narrow, separate path for the delivery?", "Kan partnerna få en smal, separat väg för leveransen?", ["networkLead", "itOps"]),
            q("What would that path require, and how fast?", "Vad skulle den vägen kräva, och hur snabbt?", ["networkLead"]),
            q("Is the device being exploited right now?", "Utnyttjas enheten just nu?", ["socLead"], "d4")
          ],
          executive: [
            q("Who has the authority to accept this risk?", "Vem har mandat att acceptera den här risken?", ["ceo", "ciso"]),
            q("Is the risk acceptance written and signed?", "Är riskacceptansen skriftlig och undertecknad?", ["legal", "ceo"]),
            q("Does the CISO's earlier breach response still hold?", "Håller säkerhetschefens tidigare hantering av intrånget fortfarande?", ["ciso"], "d3")
          ]
        },
        challenges: [ch("The delivery is worth more than the IT budget.", "Leveransen är värd mer än IT-budgeten.")],
        decision: dec("d5", "ceo", ["What is the final call?", "Vilket är det slutliga beslutet?"], [
          ["Disconnect the appliance; give partners a narrow, temporary path for the delivery only.", "Koppla bort enheten; ge partnerna en smal, tillfällig väg enbart för leveransen."],
          ["Keep the appliance online until Friday with a signed risk acceptance.", "Behåll enheten uppkopplad till fredag med en undertecknad riskacceptans."],
          ["Keep it online and move the partners through first, so the delivery is done before you disconnect.", "Behåll den uppkopplad och låt partnerna gå igenom först, så att leveransen är klar innan ni kopplar ner."]
        ], {
          knowns: [["The device is being re-exploited.", "Enheten utnyttjas igen."], ["The delivery is critical.", "Leveransen är kritisk."]],
          uncertainties: [["Whether a narrow path can be ready in time.", "Om en smal väg kan vara klar i tid."]],
          tradeoffs: {
            operational: ["A temporary path takes effort and may fail.", "En tillfällig väg kräver arbete och kan misslyckas."],
            security: ["Keeping a compromised edge online invites deeper intrusion.", "Att behålla en komprometterad perimeterenhet uppkopplad bjuder in till djupare intrång."],
            legal: ["Ignoring the CSIRT's advice may have regulatory consequences.", "Att bortse från CSIRT:s råd kan få följder för tillsynen."],
            reputational: ["A missed delivery is recoverable; a deeper breach may not be.", "En missad leverans går att reparera; ett djupare intrång kanske inte."]
          },
          evaluation: [["Makes an explicit, owned risk decision", "Fattar ett uttalat och ägt riskbeslut"]],
          minutes: 10,
          pushback: {
            A: [
              pb(["Ready by Thursday night", "Klar torsdag kväll"], ["The network lead says the narrow path can be ready late Thursday at best, with no time to test it before Friday. The whole delivery now rests on something nobody has tried. Are you comfortable with that?", "Nätverksansvarig säger att den smala vägen i bästa fall kan vara klar sent på torsdag, utan tid att testa den före fredag. Hela leveransen vilar nu på något som ingen har provat. Känner ni er trygga med det?"]),
              pb(["Not so narrow", "Inte så smal"], ["Within hours, three departments ask to be added to the delivery path because their work is “part of the delivery too”. Each addition makes the path wider and harder to watch. Where do you draw the line, and who enforces it?", "Inom några timmar ber tre avdelningar att få komma med på leveransvägen eftersom deras arbete ”också är en del av leveransen”. Varje tillägg gör vägen bredare och svårare att bevaka. Var drar ni gränsen, och vem upprätthåller den?"]),
              pb(["The partner says no", "Partnern säger nej"], ["The largest partner's IT team refuses to set up a new, unfamiliar connection two days before the delivery. “Use the system you've always used.” Do you push them, or give in to the CEO's original demand?", "Den största partnerns IT-team vägrar att sätta upp en ny, obekant anslutning två dagar före leveransen. ”Använd det system ni alltid har använt.” Pressar ni dem, eller ger ni efter för vd:ns ursprungliga krav?"])
            ],
            B: [
              pb(["Who signs?", "Vem skriver under?"], ["The CEO wants the CISO to co-sign the risk acceptance. The CISO refuses: they recommended disconnection. Without both names, the paper says the security function was overruled. Do you sign alone, or change the decision?", "Vd vill att säkerhetschefen skriver under riskacceptansen tillsammans med vd. Säkerhetschefen vägrar: hen rekommenderade bortkoppling. Utan båda namnen visar papperet att säkerhetsfunktionen kördes över. Skriver ni under ensam, eller ändrar ni beslutet?"]),
              pb(["Proof you knew", "Bevis på att ni visste"], ["Legal notes that a signed risk acceptance is also written proof that you knew the device was vulnerable and kept it online. Given what the insurer and authorities have already said, does the signature protect you or expose you?", "Juristen påpekar att en undertecknad riskacceptans också är ett skriftligt bevis på att ni visste att enheten var sårbar och ändå höll den uppkopplad. Med tanke på vad försäkringsbolaget och myndigheterna redan har sagt, skyddar underskriften er eller blottar den er?"]),
              pb(["Three more nights", "Tre nätter till"], ["The SOC sees new requests against the device again tonight. Friday is three nights away, and the acceptance names no point at which you would pull the plug early. What would make you disconnect before Friday?", "SOC ser nya anrop mot enheten igen i kväll. Det är tre nätter kvar till fredag, och riskacceptansen anger ingen punkt där ni skulle koppla ner i förtid. Vad skulle få er att koppla bort före fredag?"])
            ],
            C: [
              pb(["“First” keeps stretching", "”Först” blir längre och längre"], ["Partners say their part of the delivery will run into the weekend after all. The point at which you disconnect keeps moving. Is this a plan with an end, or a way of never deciding?", "Partnerna säger att deras del av leveransen ändå kommer att dra ut på helgen. Tidpunkten då ni kopplar ner flyttas hela tiden. Är det här en plan med ett slut, eller ett sätt att aldrig behöva besluta?"]),
              pb(["Through the attacker's box", "Genom angriparens enhet"], ["Every partner who signs in now passes their credentials through a device you know is being exploited. If anything is captured, it is their accounts too. Do you tell the partners that before they connect?", "Varje partner som loggar in nu skickar sina inloggningsuppgifter genom en enhet som ni vet utnyttjas. Om något fångas upp gäller det även deras konton. Berättar ni det för partnerna innan de ansluter?"]),
              pb(["Nothing written down", "Inget nedskrivet"], ["Legal points out that this option keeps the device online with no signed risk acceptance at all. If something goes wrong, nobody formally owned the decision. Who owns it, by name?", "Juristen påpekar att det här alternativet håller enheten uppkopplad helt utan undertecknad riskacceptans. Om något går fel har ingen formellt ägt beslutet. Vem äger det, med namn?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["The narrow path", "Den smala vägen"], [
              io(["The path holds", "Vägen håller"], ["The narrow path comes up and the first partners connect cleanly. The SOC sees no attack traffic on it at all.", "Den smala vägen kommer upp och de första partnerna ansluter utan problem. SOC ser ingen angreppstrafik på den alls."], ["The narrow partner path works and shows no attack traffic.", "Den smala partnervägen fungerar och visar ingen angreppstrafik."]),
              io(["The customer reacts", "Kunden reagerar"], ["The customer behind Friday's delivery hears it may slip. They ask for a meeting with the CEO and say they are looking at other suppliers.", "Kunden bakom fredagens leverans får höra att den kan försenas. De begär ett möte med vd och säger att de ser sig om efter andra leverantörer."], ["The key customer is looking at other suppliers after the delay warning.", "Den viktiga kunden ser sig om efter andra leverantörer efter förseningsbeskedet."], { reopen: true, meters: { trust: -1 } }),
              io(["Quiet before the cut", "Tyst före bortkopplingen"], ["The responders note that the appliance was quiet for the last hour before you pulled it. Nobody can tell whether the attacker had finished or only paused.", "Incidenthanterarna noterar att enheten var tyst den sista timmen innan ni kopplade bort den. Ingen kan avgöra om angriparen var klar eller bara tog paus."], ["The appliance was quiet before disconnection; nobody knows why.", "Enheten var tyst före bortkopplingen; ingen vet varför."])
            ]),
            ir("i2", { notChosen: "A" }, ["Online for the delivery", "Uppkopplad för leveransen"], [
              io(["On schedule", "Enligt plan"], ["Partners work through the night and the delivery is on schedule. The CEO tells the room the call has been vindicated.", "Partnerna arbetar hela natten och leveransen går enligt plan. Vd säger till rummet att beslutet har visat sig vara rätt."], ["The delivery is on schedule; the CEO sees the call as vindicated.", "Leveransen går enligt plan; vd ser beslutet som rätt."]),
              io(["In writing", "Skriftligt"], ["{{reg.csirt|cap}} asks you to confirm in writing what you have done with the device. You will have to state that it stays online despite the known bypass.", "{{reg.csirt|cap}} ber er bekräfta skriftligt vad ni har gjort med enheten. Ni måste ange att den förblir uppkopplad trots den kända förbigången."], ["You must confirm in writing to the CSIRT that the device stays online.", "Ni måste skriftligt bekräfta för CSIRT att enheten förblir uppkopplad."], { reopen: true, meters: { regulator: 1 } }),
              io(["A partner's odd sign-in", "En märklig inloggning hos en partner"], ["One partner reports a failed sign-in to one of its own accounts from an unfamiliar address. It may be unrelated. They ask whether it has anything to do with you.", "En partner rapporterar ett misslyckat inloggningsförsök på ett av sina egna konton från en okänd adress. Det kan vara orelaterat. De frågar om det har med er att göra."], ["A partner saw an unexplained sign-in attempt on one of its accounts.", "En partner har sett ett oförklarat inloggningsförsök på ett av sina konton."])
            ]),
            ir("i3", { chosen: "A" }, ["Pulling the plug", "Att dra ur sladden"], [
              io(["A clean cut", "Ett rent avbrott"], ["The appliance goes offline at the agreed minute. Staff were warned in time, and the service desk has an easy evening.", "Enheten kopplas bort på den överenskomna minuten. Personalen varnades i tid, och servicedesken får en lugn kväll."], ["The disconnection went as planned with staff warned in time.", "Bortkopplingen gick som planerat och personalen varnades i tid."]),
              io(["A hidden feed", "Ett dolt flöde"], ["A partner's nightly order feed turns out to have run through the appliance. Nobody knew. Tonight's orders do not arrive, and the partner wants to know why.", "Det visar sig att en partners nattliga orderflöde gick via enheten. Ingen visste det. Nattens beställningar kommer inte fram, och partnern vill veta varför."], ["A partner's nightly order feed stopped with the disconnection.", "En partners nattliga orderflöde stoppades av bortkopplingen."], { reopen: true, meters: { trust: -1 } }),
              io(["“Are we infected?”", "”Är vi smittade?”"], ["Staff are told the appliance is offline “for security reasons”. Many read that as being hacked, and ask whether their own laptops are infected.", "Personalen får veta att enheten är bortkopplad ”av säkerhetsskäl”. Många tolkar det som att ni har blivit hackade, och frågar om deras egna datorer är smittade."], ["Staff are asking whether their own laptops are infected.", "Personalen frågar om deras egna datorer är smittade."])
            ]),
            ir("i4", { chosen: "A" }, ["The CEO's conditions", "Vd:s villkor"], [
              io(["Backed in public", "Uppbackad offentligt"], ["At an all-staff call, the CEO says plainly that the decision to disconnect is the CEO's own. The security team hears it with relief.", "Under ett möte med all personal säger vd tydligt att beslutet att koppla bort är vd:s eget. Säkerhetsteamet hör det med lättnad."], ["The CEO publicly owned the decision to disconnect.", "Vd tog offentligt ansvar för beslutet att koppla bort."]),
              io(["Your customer now", "Er kund nu"], ["The CEO agrees, on one condition: if the delivery slips, the CISO calls the customer and explains why. The CISO has never spoken to them.", "Vd går med på det, med ett villkor: om leveransen försenas ringer säkerhetschefen kunden och förklarar varför. Säkerhetschefen har aldrig talat med dem."], ["The CISO must explain any delivery slip to the customer.", "Säkerhetschefen måste förklara en eventuell försening för kunden."], { reopen: true }),
              io(["“Back when safe”", "”Tillbaka när det är säkert”"], ["The CEO wants the appliance back “the moment it is safe” and a daily check on that. Nobody has defined what safe means.", "Vd vill ha tillbaka enheten ”så fort det är säkert” och en daglig kontroll av det. Ingen har definierat vad säkert betyder."], ["The appliance returns “when safe”, but safe has not been defined.", "Enheten ska tillbaka ”när det är säkert”, men säkert är inte definierat."])
            ]),
            ir("i5", { chosen: "B" }, ["The board hears of it", "Styrelsen får höra det"], [
              io(["The chair approves", "Ordföranden godkänner"], ["The chair reads the risk acceptance and says this is exactly what such a document is for. The board will not interfere.", "Ordföranden läser riskacceptansen och säger att det är precis vad ett sådant dokument är till för. Styrelsen tänker inte lägga sig i."], ["The board chair supported the signed risk acceptance.", "Styrelseordföranden ställde sig bakom den undertecknade riskacceptansen."]),
              io(["Too big for one signature", "För stort för en underskrift"], ["The chair says a risk of this size is beyond what the CEO can accept alone, and calls an extraordinary board meeting tonight.", "Ordföranden säger att en risk av den här storleken är mer än vd kan acceptera ensam, och kallar till ett extra styrelsemöte i kväll."], ["The chair called an extraordinary board meeting on the risk acceptance.", "Ordföranden har kallat till ett extra styrelsemöte om riskacceptansen."], { reopen: true }),
              io(["Which version?", "Vilken version?"], ["A board member asks for the signed document. Three drafts are in circulation, and nobody can say for certain which one was signed.", "En styrelseledamot ber om det undertecknade dokumentet. Tre utkast cirkulerar, och ingen kan säga säkert vilket som skrevs under."], ["Nobody can say which draft of the risk acceptance was signed.", "Ingen kan säga vilket utkast av riskacceptansen som skrevs under."])
            ]),
            ir("i6", { chosen: "B" }, ["The conditions in the paper", "Villkoren i papperet"], [
              io(["Hourly checks, nothing", "Kontroller varje timme, inget"], ["The SOC checks the appliance every hour, as the acceptance requires. Tonight's checks find nothing new.", "SOC kontrollerar enheten varje timme, som riskacceptansen kräver. Kvällens kontroller hittar inget nytt."], ["Tonight's hourly checks found nothing new.", "Kvällens kontroller varje timme hittade inget nytt."]),
              io(["A condition triggered", "Ett villkor utlöst"], ["The acceptance says the appliance goes offline if a new file appears. Within hours, the SOC reports one. The paper you signed now tells you to pull it.", "Riskacceptansen säger att enheten kopplas bort om en ny fil dyker upp. Inom några timmar rapporterar SOC en sådan. Papperet ni skrev under säger nu att ni ska koppla bort den."], ["A condition in the signed risk acceptance was triggered within hours.", "Ett villkor i den undertecknade riskacceptansen utlöstes inom några timmar."], { reopen: true }),
              io(["Who judges?", "Vem bedömer?"], ["The conditions are written down, but nobody is named to decide whether one of them has been met. The SOC asks who they should call.", "Villkoren är nedskrivna, men ingen är utsedd att avgöra om något av dem är uppfyllt. SOC frågar vem de ska ringa."], ["Nobody is named to judge whether a condition has been met.", "Ingen är utsedd att bedöma om ett villkor är uppfyllt."])
            ]),
            ir("i7", { chosen: "C" }, ["The rush", "Rusningen"], [
              io(["Done early", "Klart i förtid"], ["The partners work faster than planned and finish their part a day early. The disconnection can be brought forward.", "Partnerna arbetar snabbare än planerat och blir klara med sin del en dag tidigare. Bortkopplingen kan tidigareläggas."], ["The partners finished their part early; disconnection can come sooner.", "Partnerna blev klara tidigt; bortkopplingen kan ske tidigare."]),
              io(["The appliance falls over", "Enheten faller ihop"], ["With every partner connected at once, the appliance runs out of capacity and restarts in the middle of their transfers. Work must be redone.", "När alla partner är anslutna samtidigt räcker enhetens kapacitet inte till, och den startar om mitt under deras överföringar. Arbete måste göras om."], ["The appliance restarted under load, interrupting partner transfers.", "Enheten startade om under belastning och avbröt partnernas överföringar."], { reopen: true }),
              io(["Lost in the crowd", "Borta i mängden"], ["With every partner connected at once, the SOC can no longer separate partner traffic from anything else on the appliance.", "När alla partner är anslutna samtidigt kan SOC inte längre skilja partnertrafiken från något annat på enheten."], ["The SOC cannot separate partner traffic from other activity.", "SOC kan inte skilja partnertrafiken från annan aktivitet."])
            ]),
            ir("i8", { chosen: "C" }, ["In the news", "I nyheterna"], [
              io(["A strength", "En styrka"], ["A competitor is in the news after an attack through the same appliance model. Your key customer remarks that you, at least, are still delivering.", "En konkurrent syns i nyheterna efter ett angrepp genom samma enhetsmodell. Er viktiga kund konstaterar att ni i alla fall fortfarande levererar."], ["Your key customer praised you for still delivering.", "Er viktiga kund berömde er för att ni fortfarande levererar."]),
              io(["“Still online?”", "”Fortfarande uppkopplad?”"], ["A journalist covering the competitor's attack asks whether you use the same appliance, and whether it is still online.", "En journalist som bevakar konkurrentens angrepp frågar om ni använder samma enhet, och om den fortfarande är uppkopplad."], ["A journalist asked whether your appliance is still online.", "En journalist har frågat om er enhet fortfarande är uppkopplad."], { reopen: true, meters: { media: 1 } }),
              io(["Partners hesitate", "Partnerna tvekar"], ["Having read the news, two partners pause their connections on their own initiative. They have not said whether they will come back before Friday.", "Efter att ha läst nyheterna pausar två partner sina anslutningar på eget initiativ. De har inte sagt om de kommer tillbaka före fredag."], ["Two partners paused their connections after the news.", "Två partner pausade sina anslutningar efter nyheterna."])
            ])
          ]
        }),
        facilitator: fac(
          ["Security proposes, the business disposes. Make the ownership visible.", "Säkerhet föreslår, verksamheten beslutar. Gör ägarskapet synligt."],
          ["Disconnection with a narrow business workaround, or a signed risk acceptance.", "Bortkoppling med en smal lösning för verksamheten, eller en undertecknad riskacceptans."],
          [["Ask: who signs, and what exactly are they signing?", "Fråga: vem skriver under, och vad exakt skriver de under på?"]]
        )
      },
      {
        id: "p6",
        priority: 2,
        clock: 1800,
        title: L(["The keys inside the box", "Nycklarna i lådan"]),
        twist: L(["The directory credentials stored on the appliance were used inside the network, from a server, weeks ago.", "Inloggningsuppgifterna till katalogtjänsten som var lagrade i enheten användes inne i nätverket, från en server, för flera veckor sedan."]),
        twistKind: "scope",
        reconsider: { decision: "d4", pressure: { en: "Credentials stored on the appliance were used inside the network weeks ago. Does your recommendation on the appliance still look strong enough?", sv: "Inloggningsuppgifter som låg i enheten användes inne i nätet för flera veckor sedan. Ser er rekommendation om enheten fortfarande tillräckligt stark ut?" } },
        branches: [
          { when: { decision: "d5", option: "A" }, narrativeAppend: { en: "Because the appliance was disconnected, the partners worked through a narrow temporary path, and the delivery slipped by two days.", sv: "Eftersom enheten kopplades ner arbetade partnerna via en smal tillfällig väg, och leveransen försenades två dagar." } }
        ],
        assumptionChallenged: L(["The compromise was limited to the appliance.", "Intrånget var begränsat till enheten."]),
        reveals: ["hf-ldap"],
        narrative: L([
          "The next day. The appliance question has been settled, one way or another. The responders now turn to the rest of the network and review the directory logs.\n\nThe appliance did not only connect users; it also checked their passwords against your directory, using an account of its own. Whoever controlled the box may have had that account too.",
          "Nästa dag. Frågan om enheten är avgjord, på ett eller annat sätt. De som hanterar incidenten vänder sig nu mot resten av nätverket och går igenom katalogtjänstens loggar.\n\nEnheten kopplade inte bara upp användare; den kontrollerade också deras lösenord mot er katalogtjänst, med ett eget konto. Den som kontrollerade enheten kan också ha haft det kontot."
        ]),
        injects: [
          inj("i6-1", 1800, "authLog", "irRetainer", "critical", "confirmed", [
            "The appliance's directory account {{asset.serviceAccount}} signed in to {{asset.domainController}} from an internal server three weeks ago and listed all users and groups. That account should only ever be used by the appliance.",
            "Enhetens konto för katalogtjänsten {{asset.serviceAccount}} loggade in på {{asset.domainController}} från en intern server för tre veckor sedan och listade alla användare och grupper. Kontot ska bara användas av enheten."
          ], { headline: ["Appliance credentials used internally", "Enhetens inloggningsuppgifter använda internt"], reveals: ["hf-ldap"], tests: ["lo2"] })
        ],
        questions: {
          technical: [
            q("What else did the attacker do from that internal server?", "Vad mer gjorde angriparen från den interna servern?", ["socLead"]),
            q("Which credentials must now be reset?", "Vilka inloggningsuppgifter måste nu bytas?", ["itOps", "socLead"]),
            q("Did your credential resets cover this account?", "Omfattade era byten av inloggningsuppgifter det här kontot?", ["itOps"], "d3")
          ],
          executive: [
            q("Is this now a full network compromise?", "Är det här nu ett intrång i hela nätverket?", ["ciso", "cio"]),
            q("What do you report, and to whom?", "Vad rapporterar ni, och till vem?", ["legal"]),
            q("Does this change how you see the CEO's call on disconnection?", "Ändrar det här hur ni ser på vd:ns beslut om bortkoppling?", ["ceo"], "d5")
          ]
        },
        challenges: [ch("The attacker had three weeks inside before anyone looked.", "Angriparen hade tre veckor på insidan innan någon tittade.")],
        decision: dec("d6", "ciso", ["How do you widen the response?", "Hur utvidgar ni hanteringen?"], [
          ["Treat the directory as compromised: hunt across the network, reset privileged credentials and plan a staged identity recovery.", "Behandla katalogtjänsten som komprometterad: leta i hela nätverket, byt privilegierade inloggningsuppgifter och planera en stegvis återställning av identiteterna."],
          ["Reset the appliance account and the internal server.", "Byt enhetens konto och återställ den interna servern."],
          ["Monitor the directory for more activity.", "Bevaka katalogtjänsten efter mer aktivitet."]
        ], {
          knowns: [["Appliance credentials were used inside.", "Enhetens inloggningsuppgifter användes på insidan."]],
          uncertainties: [["Whether privileged accounts were taken.", "Om privilegierade konton har tagits."]],
          tradeoffs: {
            operational: ["Identity recovery disrupts everyone.", "En återställning av identiteterna stör alla."],
            security: ["A directory listing is reconnaissance for something bigger.", "En listning av katalogtjänsten är spaning inför något större."],
            legal: ["The scope may now trigger wider reporting.", "Omfattningen kan nu utlösa bredare rapportering."],
            reputational: ["Under-scoping is the classic mistake.", "Att avgränsa för snävt är det klassiska misstaget."]
          },
          evaluation: [["Scopes the response to the identity layer", "Avgränsar hanteringen till identitetslagret"]],
          pushback: {
            A: [
              pb(["Everything stops at night", "Allt stannar i natt"], ["Resetting privileged credentials breaks the service accounts behind backups and scheduled jobs. IT operations warns that tonight's backups and batch runs will fail. Do you reset now and accept the gaps, or stagger it and leave the attacker more time?", "Att byta privilegierade inloggningsuppgifter slår ut tjänstekontona bakom säkerhetskopiering och schemalagda jobb. Driften varnar för att nattens säkerhetskopior och körningar kommer att misslyckas. Byter ni nu och accepterar luckorna, eller sprider ni ut det och ger angriparen mer tid?"]),
              pb(["“After the delivery”", "”Efter leveransen”"], ["The CEO asks you to hold the identity recovery until after this week's delivery: another disruption now could sink it. The responders say waiting is exactly what an attacker hopes for. Whose deadline wins?", "Vd ber er vänta med återställningen av identiteterna till efter veckans leverans: ytterligare en störning nu kan sänka den. Incidenthanterarna säger att det är precis väntan som en angripare hoppas på. Vems tidsgräns vinner?"]),
              pb(["When is it over?", "När är det klart?"], ["The responders estimate weeks to hunt across the whole network, and they cannot promise to find everything. Staff and management want to know when this ends. What will you accept as “clean enough”?", "Incidenthanterarna uppskattar att det tar veckor att leta i hela nätverket, och de kan inte lova att hitta allt. Personal och ledning vill veta när det här tar slut. Vad accepterar ni som ”tillräckligt rent”?"])
            ],
            B: [
              pb(["They have the full list", "De har hela listan"], ["The account listed every user and group in the directory. The attacker now knows exactly which accounts hold the most power. Resetting one account changes none of that. Is a narrow reset enough against someone holding your map?", "Kontot listade varje användare och grupp i katalogtjänsten. Angriparen vet nu exakt vilka konton som har mest makt. Att byta ett konto ändrar inget av det. Räcker ett snävt byte mot någon som har er karta?"]),
              pb(["A busy server", "En välbesökt server"], ["The internal server turns out to be one that several administrators sign in to every week. Their sessions passed through it during those three weeks. Do you still believe only two things need resetting?", "Den interna servern visar sig vara en som flera administratörer loggar in på varje vecka. Deras sessioner passerade den under de tre veckorna. Tror ni fortfarande att bara två saker behöver återställas?"]),
              pb(["The responders won't sign", "Incidenthanterarna skriver inte under"], ["Your response partner says they cannot sign off on a scope limited to one account and one server. Their report will say so. Do you widen the scope, or accept a report that records your choice as too narrow?", "Er incidentpartner säger att de inte kan godkänna en avgränsning till ett konto och en server. Det kommer att stå i deras rapport. Vidgar ni omfattningen, eller accepterar ni en rapport som beskriver ert val som för snävt?"])
            ],
            C: [
              pb(["Three weeks quiet", "Tre veckor av tystnad"], ["The account was used three weeks ago, and nobody noticed anything since. Monitoring for “more activity” assumes the next step will be loud. What exactly are you waiting to see?", "Kontot användes för tre veckor sedan, och ingen har märkt något sedan dess. Att bevaka efter ”mer aktivitet” förutsätter att nästa steg blir högljutt. Vad är det exakt ni väntar på att få se?"]),
              pb(["The password still works", "Lösenordet fungerar fortfarande"], ["Under this option, the appliance's directory account keeps the same password it had when someone used it from inside your network. Anyone holding it can still sign in. Why leave a key you know is out there in the lock?", "Med det här alternativet behåller enhetens konto för katalogtjänsten samma lösenord som när någon använde det inifrån ert nätverk. Den som har det kan fortfarande logga in. Varför låta en nyckel som ni vet är i omlopp sitta kvar i låset?"]),
              pb(["Not a reportable measure", "Ingen åtgärd att rapportera"], ["Legal says the directory finding may widen your reporting duties, and the report must describe what you did. “We are monitoring” is all it would say. Is that what you want an authority to read?", "Juristen säger att fyndet i katalogtjänsten kan vidga er rapporteringsskyldighet, och rapporten måste beskriva vad ni gjorde. ”Vi bevakar” är allt den skulle säga. Är det vad ni vill att en myndighet ska läsa?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["Identity recovery begins", "Återställningen börjar"], [
              io(["No privileged misuse", "Inget missbruk av privilegier"], ["The first sweep of privileged accounts shows no sign that they were used by anyone but their owners. The CIO asks whether the full recovery is still needed.", "Den första genomgången av privilegierade konton visar inga tecken på att någon annan än ägarna har använt dem. IT-chefen frågar om den fullständiga återställningen fortfarande behövs."], ["The first sweep found no misuse of privileged accounts.", "Den första genomgången hittade inget missbruk av privilegierade konton."]),
              io(["The desk is swamped", "Servicedesken drunknar"], ["Forced password resets hit far more people than planned. Hundreds cannot sign in the next morning, and the service desk queue runs into the hundreds.", "De tvingade lösenordsbytena drabbar betydligt fler än planerat. Hundratals kan inte logga in nästa morgon, och servicedeskens kö når flera hundra ärenden."], ["Mass password resets have swamped the service desk.", "Massbytena av lösenord har dränkt servicedesken."], { reopen: true }),
              io(["Logs already gone", "Loggarna redan borta"], ["The team that owns the internal server says they saw nothing odd, and the server's logs from three weeks ago have already been rotated away.", "Teamet som äger den interna servern säger att de inte såg något konstigt, och serverns loggar från för tre veckor sedan har redan skrivits över."], ["The internal server's logs from that time have been rotated away.", "Den interna serverns loggar från den tiden har skrivits över."])
            ]),
            ir("i2", { notChosen: "A" }, ["A narrower view", "En snävare bild"], [
              io(["Nothing more", "Inget mer"], ["No further use of the appliance's directory account is seen. The CIO says the focused approach was the right one.", "Ingen ytterligare användning av enhetens konto i katalogtjänsten syns. IT-chefen säger att den avgränsade hållningen var rätt."], ["No further use of the appliance account has been seen.", "Ingen ytterligare användning av enhetens konto har setts."]),
              io(["On the record", "Till protokollet"], ["Your response partner formally records that it advised treating the directory as compromised and that the advice was not followed.", "Er incidentpartner noterar formellt att den rådde er att behandla katalogtjänsten som komprometterad och att rådet inte följdes."], ["The response partner has recorded that its advice was not followed.", "Incidentpartnern har noterat att dess råd inte följdes."], { reopen: true }),
              io(["A late-night admin", "En administratör sent på natten"], ["A domain administrator account signs in at night from a workstation it has never used. The admin says it was probably them working late, but cannot remember.", "Ett domänadministratörskonto loggar in på natten från en arbetsstation det aldrig har använt. Administratören säger att det nog var hen som jobbade sent, men minns inte."], ["An unexplained night-time admin sign-in remains unresolved.", "En oförklarad nattlig inloggning av en administratör är fortfarande olöst."])
            ]),
            ir("i3", { chosen: "A" }, ["The directory's master key", "Katalogtjänstens huvudnyckel"], [
              io(["First reset, no trouble", "Första bytet, inga problem"], ["The responders reset the directory's master key for the first time. Nothing breaks, and the CIO asks whether the second reset is really needed.", "Incidenthanterarna byter katalogtjänstens huvudnyckel för första gången. Inget går sönder, och IT-chefen frågar om det andra bytet verkligen behövs."], ["The first master-key reset caused no disruption.", "Det första bytet av huvudnyckeln orsakade ingen störning."]),
              io(["An old app stops", "En gammal app stannar"], ["After the reset, an old application that handles today's payroll run stops signing in. Payroll will be late unless the reset is paused.", "Efter bytet slutar en gammal applikation som sköter dagens lönekörning att kunna logga in. Lönerna blir sena om inte bytet pausas."], ["The key reset broke an old payroll application.", "Nyckelbytet slog ut en gammal löneapplikation."], { reopen: true }),
              io(["Responders disagree", "Incidenthanterarna är oense"], ["Two responders disagree on whether the second reset can wait a day. Each has a good reason, and they want you to decide.", "Två incidenthanterare är oense om huruvida det andra bytet kan vänta ett dygn. Båda har goda skäl, och de vill att ni bestämmer."], ["The responders disagree on the timing of the second key reset.", "Incidenthanterarna är oense om när det andra nyckelbytet ska göras."])
            ]),
            ir("i4", { chosen: "A" }, ["The all-staff message", "Meddelandet till all personal"], [
              io(["Short and clear", "Kort och tydligt"], ["A short message tells staff to expect a password change and how to do it. Most manage on their own, and complaints are few.", "Ett kort meddelande talar om för personalen att de ska byta lösenord och hur det går till. De flesta klarar det själva, och klagomålen är få."], ["Staff handled the password change mostly on their own.", "Personalen klarade lösenordsbytet mestadels på egen hand."]),
              io(["A fake copy", "En falsk kopia"], ["Within hours, an email imitating your password-reset message reaches staff, with a link to a fake page. Several people report it; nobody knows if anyone used it.", "Inom några timmar når ett mejl som efterliknar ert meddelande om lösenordsbyte personalen, med en länk till en falsk sida. Flera rapporterar det; ingen vet om någon använde den."], ["A fake password-reset email imitating yours reached staff.", "Ett falskt mejl om lösenordsbyte som efterliknade ert nådde personalen."], { reopen: true }),
              io(["“What did they see?”", "”Vad såg de?”"], ["Staff representatives ask whether the attacker saw employees' personal details in the directory. Nobody has a clear answer.", "Personalföreträdare frågar om angriparen såg de anställdas personuppgifter i katalogtjänsten. Ingen har något tydligt svar."], ["Staff representatives asked what personal details the attacker saw.", "Personalföreträdare har frågat vilka personuppgifter angriparen såg."])
            ]),
            ir("i5", { chosen: "B" }, ["Rebuilding the server", "Att bygga om servern"], [
              io(["Done by afternoon", "Klart på eftermiddagen"], ["The internal server is rebuilt by the afternoon. Its owner is pleased with how little it disrupted.", "Den interna servern är ombyggd till eftermiddagen. Ägaren är nöjd med hur lite det störde."], ["The internal server was rebuilt with little disruption.", "Den interna servern byggdes om med liten störning."]),
              io(["A critical job stops", "Ett viktigt jobb stannar"], ["The server turns out to run a scheduling job the warehouse relies on. Rebuilding it takes the job down for a day, and the warehouse manager is furious.", "Det visar sig att servern kör ett schemaläggningsjobb som lagret är beroende av. Ombyggnaden tar ner jobbet i ett dygn, och lagerchefen är rasande."], ["Rebuilding the server stopped a warehouse job for a day.", "Ombyggnaden av servern stoppade ett lagerjobb i ett dygn."], { reopen: true }),
              io(["Wiped too soon?", "Raderad för tidigt?"], ["The responders had wanted a copy of the server's disk and memory before the rebuild. Nobody passed on the request in time.", "Incidenthanterarna hade velat ha en kopia av serverns disk och minne före ombyggnaden. Ingen förde vidare begäran i tid."], ["The server was rebuilt before the responders could copy it.", "Servern byggdes om innan incidenthanterarna hann kopiera den."])
            ]),
            ir("i6", { chosen: "B" }, ["After the reset", "Efter bytet"], [
              io(["No errors anywhere", "Inga fel någonstans"], ["After the appliance account's password is changed, no other system reports errors. The narrow reset looks clean.", "Efter att lösenordet för enhetens konto har bytts rapporterar inget annat system några fel. Det snäva bytet ser rent ut."], ["Resetting the appliance account caused no errors elsewhere.", "Bytet av enhetens konto orsakade inga fel någon annanstans."]),
              io(["The old password, again", "Det gamla lösenordet, igen"], ["An hour after the reset, the directory logs failed sign-ins with the account's old password, from a second internal machine.", "En timme efter bytet loggar katalogtjänsten misslyckade inloggningar med kontots gamla lösenord, från en andra intern dator."], ["The old appliance password was tried from a second internal machine.", "Enhetens gamla lösenord prövades från en andra intern dator."], { reopen: true }),
              io(["In the shared vault", "I det delade valvet"], ["The new password was stored in the team's shared password vault, which dozens of people can read. Nobody is sure that was wise.", "Det nya lösenordet sparades i teamets delade lösenordsvalv, som dussintals personer kan läsa. Ingen är säker på att det var klokt."], ["The new account password sits in a widely shared vault.", "Det nya lösenordet ligger i ett brett delat valv."])
            ]),
            ir("i7", { chosen: "C" }, ["What to watch for", "Vad man ska bevaka"], [
              io(["Every alert explained", "Varje larm förklarat"], ["The responders hand the SOC a watch list. The first night's alerts are all explained by normal work.", "Incidenthanterarna ger SOC en bevakningslista. Den första nattens larm förklaras alla av normalt arbete."], ["The first night's directory alerts were all explained.", "Den första nattens larm från katalogtjänsten förklarades alla."]),
              io(["Half the log is missing", "Halva loggen saknas"], ["The SOC finds that directory audit logging is only partly switched on. The events that matter most are not recorded at all.", "SOC upptäcker att granskningsloggningen i katalogtjänsten bara delvis är påslagen. De händelser som betyder mest registreras inte alls."], ["Key directory events are not being logged.", "Viktiga händelser i katalogtjänsten loggas inte."], { reopen: true }),
              io(["A spike at night", "En topp i natt"], ["At night, a backup server makes a burst of directory queries. The backup team says that is normal; the SOC has never looked before.", "I natt gör en säkerhetskopieringsserver en mängd frågor mot katalogtjänsten. Säkerhetskopieringsteamet säger att det är normalt; SOC har aldrig tittat förut."], ["A night burst of directory queries from a backup server is unexplained.", "En nattlig topp av frågor från en säkerhetskopieringsserver är oförklarad."])
            ]),
            ir("i8", { chosen: "C" }, ["Scaling down", "Att skala ner"], [
              io(["A welcome saving", "En välkommen besparing"], ["The responders' engagement is scaled down to advice only. The CFO welcomes the saving.", "Incidenthanterarnas uppdrag skalas ner till enbart rådgivning. Ekonomichefen välkomnar besparingen."], ["The responders' engagement was scaled down to advice.", "Incidenthanterarnas uppdrag skalades ner till rådgivning."]),
              io(["They step away", "De drar sig ur"], ["The responders say monitoring alone is not a response they can stand behind. They withdraw, and their team goes to another client.", "Incidenthanterarna säger att enbart bevakning inte är en hantering de kan stå för. De drar sig ur, och deras team går till en annan kund."], ["The responders withdrew and their team moved to another client.", "Incidenthanterarna drog sig ur och deras team gick till en annan kund."], { reopen: true }),
              io(["The insurer asks", "Försäkringsbolaget frågar"], ["{{supplier.insurer}} asks for the responders' own view of the scope you chose. Their answer is polite, and not quite an endorsement.", "{{supplier.insurer}} ber om incidenthanterarnas egen syn på den avgränsning ni valde. Deras svar är artigt, och inte riktigt ett stöd."], ["The responders gave the insurer a lukewarm view of your scope.", "Incidenthanterarna gav försäkringsbolaget en ljum bedömning av er avgränsning."])
            ])
          ]
        }),
        facilitator: fac(
          ["Edge devices are often a door to identity. Make the link explicit.", "Perimeterenheter är ofta en dörr till identiteterna. Gör kopplingen uttalad."],
          ["Directory treated as compromised with a planned identity recovery.", "Katalogtjänsten behandlad som komprometterad med en planerad återställning av identiteterna."],
          [["Ask: what other appliances store directory credentials?", "Fråga: vilka andra enheter lagrar inloggningsuppgifter till katalogtjänsten?"]]
        )
      },
      {
        id: "p7",
        priority: 3,
        clock: 1440 * 5,
        title: L(["Patched, but clean?", "Rättad, men ren?"]),
        twist: L(["The patch is out — but the vendor says it doesn't remove implants. Only a factory reset and rebuild does.", "Rättningen har kommit – men leverantören säger att den inte tar bort implantat. Bara en fabriksåterställning och ombyggnad gör det."]),
        twistKind: "impact",
        assumptionChallenged: L(["Patching ends the problem.", "En rättning avslutar problemet."]),
        narrative: L([
          "Five days after the advisory, the vendor finally releases a patch. Operations wants remote access back to normal as soon as possible.\n\nThe vendor's notes come with an important caveat about devices that were compromised before the patch, and yours was one of them.",
          "Fem dagar efter säkerhetsmeddelandet släpper leverantören till slut en rättning. Driften vill ha fjärråtkomsten tillbaka till det normala så snart som möjligt.\n\nLeverantörens anvisningar har en viktig reservation om enheter som komprometterades före rättningen, och er var en av dem."
        ]),
        injects: [
          inj("i7-1", 1440 * 5, "advisory", "vendor", "high", "confirmed", [
            "“The patch closes {{asset.vulnId}}. It does not remove files planted before patching. Compromised devices should be factory reset, rebuilt and their stored credentials rotated.”",
            "”Rättningen stänger {{asset.vulnId}}. Den tar inte bort filer som placerats före rättningen. Komprometterade enheter bör fabriksåterställas, byggas om och få sina lagrade inloggningsuppgifter utbytta.”"
          ], { tests: ["lo4"] })
        ],
        questions: {
          technical: [
            q("How do you rebuild the appliance with a clean configuration?", "Hur bygger ni om enheten med en ren konfiguration?", ["networkLead"]),
            q("Which certificates and secrets on it must be replaced?", "Vilka certifikat och hemligheter på den måste bytas?", ["networkLead", "itOps"]),
            q("Is the identity recovery far enough along to reconnect?", "Har återställningen av identiteterna kommit tillräckligt långt för att ansluta igen?", ["itOps"], "d6")
          ],
          executive: [
            q("Do you bring it back now or replace the product?", "Tar ni tillbaka den nu eller byter ni produkt?", ["cio", "supplierManager"]),
            q("What do you tell staff about when remote access returns?", "Vad säger ni till personalen om när fjärråtkomsten kommer tillbaka?", ["comms"]),
            q("Did the delivery decision pay off?", "Lönade sig beslutet om leveransen?", ["ceo"], "d5")
          ]
        },
        challenges: [ch("A rebuild means another day without remote access.", "En ombyggnad innebär ytterligare en dag utan fjärråtkomst.")],
        decision: dec("d7", "cio", ["How do you bring remote access back?", "Hur tar ni tillbaka fjärråtkomsten?"], [
          ["Factory reset, rebuild, patch, rotate every stored secret and verify before reconnecting.", "Fabriksåterställ, bygg om, rätta, byt varje lagrad hemlighet och kontrollera innan enheten ansluts igen."],
          ["Patch and reconnect, then rebuild later.", "Rätta och anslut igen, och bygg om senare."],
          ["Patch only; the web shell was removed.", "Rätta bara; webbskalet har tagits bort."]
        ], {
          knowns: [["The patch doesn't remove implants.", "Rättningen tar inte bort implantat."]],
          uncertainties: [["Whether other implants exist.", "Om det finns andra implantat."]],
          tradeoffs: {
            operational: ["A rebuild costs another day.", "En ombyggnad kostar ytterligare en dag."],
            security: ["Reconnecting a possibly implanted device reopens the door.", "Att ansluta en enhet som kan ha implantat öppnar dörren igen."],
            legal: ["Authorities expect devices to be rebuilt.", "Myndigheterna förväntar sig att enheterna byggs om."],
            reputational: ["A second breach through the same box would be damning.", "Ett andra intrång genom samma enhet vore förödande."]
          },
          evaluation: [["Rebuilds rather than only patching", "Bygger om i stället för att bara rätta"]],
          pushback: {
            A: [
              pb(["Which configuration?", "Vilken konfiguration?"], ["The only configuration backup was taken from the compromised device. Restoring it is fast but may bring old settings back; rebuilding by hand takes days. Which do you choose?", "Den enda säkerhetskopian av konfigurationen togs från den komprometterade enheten. Att återställa den går snabbt men kan ta tillbaka gamla inställningar; att bygga upp den för hand tar dagar. Vad väljer ni?"]),
              pb(["Staff have had enough", "Personalen har fått nog"], ["Remote staff have managed without the appliance for days. The service owner says another day is the point where customers notice and people stop trusting IT. Can you hold the rebuild against that pressure?", "Distansarbetande personal har klarat sig utan enheten i flera dagar. Tjänsteägaren säger att ytterligare en dag är gränsen där kunderna märker det och folk slutar lita på IT. Kan ni hålla fast vid ombyggnaden mot det trycket?"]),
              pb(["Every partner must reconnect", "Varje partner måste ansluta på nytt"], ["Rotating every stored secret includes the device's certificates. Every partner and remote user will need updated settings before they can connect again. Who handles hundreds of reconfiguration requests on the first morning?", "Att byta varje lagrad hemlighet omfattar enhetens certifikat. Varje partner och distansanvändare behöver nya inställningar innan de kan ansluta igen. Vem hanterar hundratals ärenden om ny konfiguration den första morgonen?"])
            ],
            B: [
              pb(["“Later” never comes", "”Senare” kommer aldrig"], ["Once remote access is back, there will be no good day to take it down again for a rebuild. Every week someone will have a reason to wait. When exactly is “later”, and who will hold you to it?", "När fjärråtkomsten väl är tillbaka kommer det inte att finnas någon bra dag att ta ner den igen för en ombyggnad. Varje vecka kommer någon att ha ett skäl att vänta. När exakt är ”senare”, och vem håller er till det?"]),
              pb(["Unable to verify", "Kan inte verifieras"], ["After patching, the integrity checker returns “unable to verify” on two system files. It may be harmless, or it may not. Do you still reconnect a device you cannot vouch for?", "Efter rättningen svarar integritetskontrollen ”kan inte verifieras” för två systemfiler. Det kan vara ofarligt, eller inte. Ansluter ni ändå en enhet som ni inte kan gå i god för?"]),
              pb(["Against the vendor's word", "Mot leverantörens ord"], ["The vendor and the authorities both say compromised devices should be rebuilt before use. Legal asks how you would explain reconnecting first if the device is used against you again. What would you say?", "Både leverantören och myndigheterna säger att komprometterade enheter ska byggas om innan de används. Juristen frågar hur ni skulle förklara att ni anslöt först om enheten används mot er igen. Vad skulle ni säga?"])
            ],
            C: [
              pb(["The one you found", "Det ni hittade"], ["The web shell you removed was the one the integrity check found. The vendor writes about implants, plural, and your logs only reach back seven days. What makes you sure there was only one?", "Webbskalet ni tog bort var det som integritetskontrollen hittade. Leverantören skriver om implantat i plural, och era loggar sträcker sig bara sju dagar bakåt. Vad gör er säkra på att det bara fanns ett?"]),
              pb(["The secrets stay the same", "Hemligheterna är desamma"], ["Patching changes nothing stored on the device: its certificates and saved credentials are the same ones it held while compromised. Anyone who copied them can still use them. Do you reconnect with secrets you cannot trust?", "Rättningen ändrar inget som är lagrat på enheten: dess certifikat och sparade inloggningsuppgifter är samma som när den var komprometterad. Den som kopierade dem kan fortfarande använda dem. Ansluter ni med hemligheter ni inte kan lita på?"]),
              pb(["“Not on my name”", "”Inte i mitt namn”"], ["The network lead refuses to state in writing that the device is clean, because the vendor says patching is not enough. Without that statement, nobody has vouched for it. Do you reconnect anyway?", "Nätverksansvarig vägrar intyga skriftligt att enheten är ren, eftersom leverantören säger att en rättning inte räcker. Utan det intyget har ingen gått i god för den. Ansluter ni ändå?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["The rebuild", "Ombyggnaden"], [
              io(["Clean from scratch", "Ren från grunden"], ["The rebuild completes, verification passes and the first users reconnect without trouble. The network lead says this is the cleanest the device has ever been.", "Ombyggnaden blir klar, kontrollen går igenom och de första användarna ansluter utan problem. Nätverksansvarig säger att enheten aldrig har varit renare."], ["The rebuilt appliance passed verification and users are reconnecting.", "Den ombyggda enheten klarade kontrollen och användarna ansluter igen."]),
              io(["Waiting on the vendor", "I väntan på leverantören"], ["The vendor's clean installation image is held back while it is re-checked, and its support queue is days long. Remote access stays down until it arrives.", "Leverantörens rena installationsavbild hålls inne medan den kontrolleras på nytt, och supportkön är flera dagar lång. Fjärråtkomsten förblir nere tills den kommer."], ["The rebuild is delayed by days, waiting for the vendor's clean image.", "Ombyggnaden försenas flera dagar i väntan på leverantörens rena avbild."], { reopen: true }),
              io(["A step added later", "Ett steg som lades till"], ["Overnight, the vendor quietly updates its rebuild guidance with an extra step you did not take. It calls the change precautionary and will not say why.", "Under natten uppdaterar leverantören i tysthet sina anvisningar för ombyggnad med ett extra steg som ni inte tog. Den kallar ändringen förebyggande och vill inte säga varför."], ["The vendor added a rebuild step after yours; it calls it precautionary.", "Leverantören lade till ett steg efter er ombyggnad; den kallar det förebyggande."])
            ]),
            ir("i2", { notChosen: "A" }, ["Back without a rebuild", "Tillbaka utan ombyggnad"], [
              io(["Relief", "Lättnad"], ["Remote access is back the same morning. Staff are relieved, and the service owner thanks IT in front of the management team.", "Fjärråtkomsten är tillbaka samma morgon. Personalen är lättad, och tjänsteägaren tackar IT inför ledningsgruppen."], ["Remote access is back and the business is relieved.", "Fjärråtkomsten är tillbaka och verksamheten är lättad."]),
              io(["A file from before", "En fil från tidigare"], ["Within a day, the integrity checker flags a file it did not flag before. The vendor says it may have been planted before patching.", "Inom ett dygn flaggar integritetskontrollen en fil som den inte flaggade tidigare. Leverantören säger att den kan ha placerats före rättningen."], ["The checker flagged a file from before patching after reconnection.", "Kontrollen flaggade en fil från före rättningen efter återanslutningen."], { reopen: true }),
              io(["Not rebuilt yet", "Inte ombyggd än"], ["{{reg.csirt|cap}} asks operators to confirm that compromised devices have been rebuilt. Your answer has to be: not yet.", "{{reg.csirt|cap}} ber verksamheter bekräfta att komprometterade enheter har byggts om. Ert svar måste bli: inte ännu."], ["You told the CSIRT the device had not been rebuilt yet.", "Ni svarade CSIRT att enheten ännu inte var ombyggd."], { meters: { regulator: 1 } })
            ]),
            ir("i3", { chosen: "A" }, ["Every secret rotated", "Varje hemlighet utbytt"], [
              io(["Checklist complete", "Checklistan klar"], ["The network team rotates every certificate and stored credential in one evening and ticks off the whole checklist.", "Nätverksteamet byter varje certifikat och lagrad inloggningsuppgift på en kväll och bockar av hela checklistan."], ["Every listed secret on the appliance was rotated.", "Varje listad hemlighet på enheten byttes ut."]),
              io(["An undocumented key", "En odokumenterad nyckel"], ["One partner's connection used a shared key that nobody had documented. It changed with the rest, and that partner is offline until someone finds out how to set it up again.", "En partners anslutning använde en delad nyckel som ingen hade dokumenterat. Den byttes med resten, och den partnern är bortkopplad tills någon tar reda på hur den ska sättas upp igen."], ["A partner is offline after an undocumented key was rotated.", "En partner är bortkopplad efter att en odokumenterad nyckel byttes."], { reopen: true }),
              io(["Was the list complete?", "Var listan fullständig?"], ["The rotation is done, but nobody can confirm that the list of secrets was complete. It was written from memory.", "Bytet är klart, men ingen kan bekräfta att listan över hemligheter var fullständig. Den skrevs ur minnet."], ["Nobody can confirm the list of rotated secrets was complete.", "Ingen kan bekräfta att listan över utbytta hemligheter var fullständig."])
            ]),
            ir("i4", { chosen: "A" }, ["Proving it clean", "Att bevisa att den är ren"], [
              io(["Hashes match", "Kontrollsummorna stämmer"], ["The responders compare every file against the vendor's published hashes. They match, and the responders sign a short statement.", "Incidenthanterarna jämför varje fil mot leverantörens publicerade kontrollsummor. De stämmer, och incidenthanterarna skriver under ett kort intyg."], ["The responders verified the rebuilt files against the vendor's hashes.", "Incidenthanterarna verifierade de ombyggda filerna mot leverantörens kontrollsummor."]),
              io(["A typo costs a day", "Ett skrivfel kostar en dag"], ["Verification fails on a setting re-entered by hand. Finding the typo takes most of a day, and remote access stays down.", "Kontrollen fallerar på en inställning som matades in för hand. Att hitta skrivfelet tar större delen av en dag, och fjärråtkomsten förblir nere."], ["A hand-entered typo delayed verification by most of a day.", "Ett handinmatat skrivfel försenade kontrollen med större delen av en dag."], { reopen: true }),
              io(["Only what is published", "Bara det som är publicerat"], ["Verification passes, but the responders note they can only check files the vendor publishes hashes for. The rest they must take on trust.", "Kontrollen går igenom, men incidenthanterarna påpekar att de bara kan kontrollera filer som leverantören publicerar kontrollsummor för. Resten får de lita på."], ["Only files with published vendor hashes could be verified.", "Bara filer med publicerade kontrollsummor kunde verifieras."])
            ]),
            ir("i5", { chosen: "B" }, ["Booking “later”", "Att boka ”senare”"], [
              io(["A date is set", "Ett datum är satt"], ["Management signs off a rebuild for next weekend, and the date goes into everyone's calendar.", "Ledningen godkänner en ombyggnad nästa helg, och datumet förs in i allas kalendrar."], ["A rebuild date next weekend has been approved.", "Ett datum för ombyggnad nästa helg har godkänts."]),
              io(["Finance says no", "Ekonomi säger nej"], ["The proposed weekend clashes with the month-end close. Finance vetoes it, and nobody can offer another date this month.", "Den föreslagna helgen krockar med månadsbokslutet. Ekonomi lägger in sitt veto, och ingen kan erbjuda något annat datum den här månaden."], ["Finance vetoed the rebuild date; no other date is set this month.", "Ekonomi stoppade datumet för ombyggnad; inget annat datum finns den här månaden."], { reopen: true }),
              io(["A lighter option", "Ett lättare alternativ"], ["The vendor offers an in-place “deep clean” instead of a full rebuild. It is faster, and the vendor will not say how it differs.", "Leverantören erbjuder en ”djuprengöring” på plats i stället för en fullständig ombyggnad. Den går snabbare, och leverantören vill inte säga hur den skiljer sig."], ["The vendor offered a deep clean instead of a full rebuild.", "Leverantören erbjöd en djuprengöring i stället för en fullständig ombyggnad."])
            ]),
            ir("i6", { chosen: "B" }, ["Will partners reconnect?", "Ansluter partnerna igen?"], [
              io(["Back without questions", "Tillbaka utan frågor"], ["Most partners reconnect the same morning without asking anything. Their work picks up where it left off.", "De flesta partner ansluter igen samma morgon utan att fråga något. Deras arbete fortsätter där det slutade."], ["Most partners reconnected without asking questions.", "De flesta partner anslöt igen utan att ställa frågor."]),
              io(["Not until it's rebuilt", "Inte förrän den är ombyggd"], ["The largest partner's security team refuses to reconnect until you confirm in writing that the appliance has been rebuilt.", "Den största partnerns säkerhetsteam vägrar ansluta igen tills ni skriftligt bekräftar att enheten har byggts om."], ["The largest partner will not reconnect until the appliance is rebuilt.", "Den största partnern ansluter inte förrän enheten är ombyggd."], { reopen: true, meters: { trust: -1 } }),
              io(["A statement, please", "Ett intyg, tack"], ["One partner asks for a short written statement of what was done. Drafting it becomes a debate over every word.", "En partner ber om ett kort skriftligt intyg om vad som har gjorts. Att formulera det blir en diskussion om varje ord."], ["A partner asked for a written statement of what was done.", "En partner har bett om ett skriftligt intyg om vad som har gjorts."])
            ]),
            ir("i7", { chosen: "C" }, ["The patch itself", "Själva rättningen"], [
              io(["First time, clean", "Rent på första försöket"], ["The patch installs cleanly at the first attempt, and the appliance is back within the hour.", "Rättningen installeras rent på första försöket, och enheten är tillbaka inom en timme."], ["The patch installed cleanly at the first attempt.", "Rättningen installerades rent på första försöket."]),
              io(["Stuck halfway", "Fast på halva vägen"], ["The patch install fails halfway, and the appliance will not start. The vendor says only a factory reset and rebuild will recover it.", "Installationen av rättningen fallerar halvvägs, och enheten startar inte. Leverantören säger att bara en fabriksåterställning och ombyggnad kan rädda den."], ["The failed patch install left the appliance needing a rebuild.", "Den misslyckade installationen gjorde att enheten måste byggas om."], { reopen: true }),
              io(["The wrong number?", "Fel nummer?"], ["After patching, the appliance reports a version number that does not match the vendor's notes. Support says it is only a display issue.", "Efter rättningen visar enheten ett versionsnummer som inte stämmer med leverantörens anvisningar. Supporten säger att det bara är ett visningsfel."], ["The patched appliance reports an unexpected version number.", "Den rättade enheten visar ett oväntat versionsnummer."])
            ]),
            ir("i8", { chosen: "C" }, ["The insurer's view", "Försäkringsbolagets syn"], [
              io(["Accepted for now", "Godtaget tills vidare"], ["{{supplier.insurer}} accepts the patch record as evidence of remediation for now.", "{{supplier.insurer}} godtar tills vidare dokumentationen av rättningen som bevis på åtgärd."], ["The insurer accepted the patch record for now.", "Försäkringsbolaget godtog dokumentationen av rättningen tills vidare."]),
              io(["Cover depends on it", "Skyddet hänger på det"], ["{{supplier.insurer}} writes that cover for any repeat incident through this appliance depends on rebuilding it as the vendor advises.", "{{supplier.insurer}} skriver att skyddet vid en upprepad incident genom den här enheten förutsätter att den byggs om enligt leverantörens råd."], ["Insurance cover for a repeat depends on rebuilding the appliance.", "Försäkringsskyddet vid en upprepning förutsätter att enheten byggs om."], { reopen: true }),
              io(["A statement nobody can write", "Ett intyg som ingen kan skriva"], ["{{supplier.insurer}} asks for a forensic statement that the appliance is free of implants. Nobody is able to write it honestly.", "{{supplier.insurer}} ber om ett forensiskt intyg på att enheten är fri från implantat. Ingen kan skriva det med gott samvete."], ["The insurer wants a statement that the device is free of implants.", "Försäkringsbolaget vill ha ett intyg på att enheten är fri från implantat."])
            ])
          ]
        }),
        facilitator: fac(
          ["Patched does not mean clean. That's the lesson.", "Rättad betyder inte ren. Det är lärdomen."],
          ["A full rebuild with rotated secrets before reconnecting.", "En fullständig ombyggnad med utbytta hemligheter innan enheten ansluts igen."],
          [["Ask: how would you prove the rebuilt device is clean?", "Fråga: hur skulle ni bevisa att den ombyggda enheten är ren?"]]
        )
      },
      {
        id: "p8",
        priority: 4,
        clock: 1440 * 14,
        title: L(["Rethinking the edge", "Att tänka om kring perimetern"]),
        twist: L(["It's the third critical flaw in this product line in a year.", "Det är den tredje kritiska bristen i den här produktlinjen på ett år."]),
        twistKind: "impact",
        reconsider: { decision: "d5", pressure: { en: "It is the third critical flaw in this product line in a year. Was the final call you made with the CEO the right one?", sv: "Det är den tredje kritiska sårbarheten i den här produktlinjen på ett år. Var det slutliga beslut ni fattade med vd det rätta?" } },
        assumptionChallenged: L(["This was a one-off.", "Det här var en engångshändelse."]),
        narrative: L([
          "Two weeks later. The post-incident review meets, with network, security, operations and procurement around the table.\n\nThe appliance is patched and rebuilt. The question now is whether this was bad luck, or a predictable result of how the organisation's edge was designed and bought.",
          "Två veckor senare. Genomgången efter incidenten samlas, med nätverk, säkerhet, drift och inköp runt bordet.\n\nEnheten är rättad och ombyggd. Frågan nu är om det här var otur, eller ett förutsägbart resultat av hur organisationens gränsskydd utformades och köptes in."
        ]),
        injects: [
          inj("i8-1", 1440 * 14, "impactReport", "irRetainer", "medium", "confirmed", [
            "The responders' report: three critical flaws in this product in twelve months, logs kept on the device for only seven days, and stored directory credentials with broad rights.",
            "Incidenthanterarnas rapport: tre kritiska brister i den här produkten på tolv månader, loggar som bara sparas på enheten i sju dagar och lagrade inloggningsuppgifter till katalogtjänsten med breda rättigheter."
          ], { tests: ["lo4"] })
        ],
        questions: {
          technical: [
            q("How do you make internet-facing devices less dangerous when they fail?", "Hur gör ni enheter som är exponerade mot internet mindre farliga när de fallerar?", ["networkLead", "ciso"]),
            q("Where should their logs go?", "Vart bör deras loggar skickas?", ["socLead"]),
            q("Did the rebuild procedure work as planned?", "Fungerade ombyggnadsrutinen som planerat?", ["networkLead"], "d7")
          ],
          executive: [
            q("Do you replace the product?", "Byter ni produkt?", ["cio", "supplierManager"]),
            q("Who decides how much risk the edge may carry?", "Vem bestämmer hur mycket risk perimetern får bära?", ["ceo", "ciso"]),
            q("Which decision from the first day would you most like to have made differently?", "Vilket beslut från den första dagen skulle ni helst ha fattat annorlunda?", ["incidentCommander"], "d1")
          ]
        },
        challenges: [ch("Replacing the product is a year-long project.", "Att byta produkt är ett projekt som tar ett år.")],
        decision: dec("d8", "cio", ["What do you change?", "Vad ändrar ni?"], [
          ["Limit what edge devices can reach and store, send their logs off-box, and plan a replacement.", "Begränsa vad perimeterenheter kan nå och lagra, skicka deras loggar till en annan plats och planera ett byte."],
          ["Replace the product as soon as possible.", "Byt produkt så snart som möjligt."],
          ["Keep the product and patch faster.", "Behåll produkten och rätta snabbare."]
        ], {
          knowns: [["This product has a poor track record.", "Den här produkten har en dålig historik."]],
          uncertainties: [["Whether the replacement is better.", "Om ersättaren är bättre."]],
          tradeoffs: {
            operational: ["Limiting edge rights changes how remote access works.", "Att begränsa perimeterns rättigheter ändrar hur fjärråtkomsten fungerar."],
            security: ["Any edge device will fail eventually; limit the blast radius.", "Varje perimeterenhet kommer att fallera förr eller senare; begränsa spridningsområdet."],
            legal: ["Supply-chain rules expect informed vendor choices.", "Regler för leverantörskedjan förväntar sig välgrundade leverantörsval."],
            reputational: ["Showing a structural fix reassures customers.", "Att visa en strukturell åtgärd lugnar kunderna."]
          },
          evaluation: [["Designs for failure rather than only patching faster", "Utformar för fel i stället för att bara rätta snabbare"]],
          pushback: {
            A: [
              pb(["Things stop working", "Saker slutar fungera"], ["Limiting what the appliance can reach breaks several internal apps that remote staff opened directly through it. Owners of those apps want an exception each. How many exceptions before the limit means nothing?", "När ni begränsar vad enheten kan nå slutar flera interna appar fungera som distansarbetande personal öppnade direkt genom den. Ägarna till apparna vill ha ett undantag var. Hur många undantag innan begränsningen inte betyder något?"]),
              pb(["A year on the same box", "Ett år med samma enhet"], ["A replacement plan means at least a year on the current product. At its recent pace, another critical flaw is likely before you switch. Is “plan a replacement” urgent enough?", "En plan för byte innebär minst ett år till med den nuvarande produkten. I den takt det har gått kommer ytterligare en kritisk brist sannolikt innan ni har bytt. Är ”planera ett byte” tillräckligt brådskande?"]),
              pb(["The renewal is due", "Förnyelsen närmar sig"], ["The supplier manager reports the vendor contract renews next quarter, and the vendor offers better terms for a longer commitment. Planning a replacement while renewing for years sends a mixed message. Which do you sign?", "Leverantörsansvarig meddelar att avtalet med tillverkaren förnyas nästa kvartal, och tillverkaren erbjuder bättre villkor för ett längre åtagande. Att planera ett byte och samtidigt förnya för flera år skickar dubbla signaler. Vad skriver ni under?"])
            ],
            B: [
              pb(["Unknown track record", "Okänd historik"], ["The leading alternative has had fewer published flaws, but it is also used by far fewer organisations, so fewer people have looked. You may be swapping a known risk for an unknown one. How do you know the replacement is better?", "Det främsta alternativet har haft färre publicerade brister, men används också av betydligt färre organisationer, så färre har granskat det. Ni kanske byter en känd risk mot en okänd. Hur vet ni att ersättaren är bättre?"]),
              pb(["A rushed migration", "En forcerad migrering"], ["Moving every remote user and partner to a new product “as soon as possible” is a project the network team normally plans over a year. Rushed, it brings outages and misconfigurations of its own. Is speed worth those?", "Att flytta varje distansanvändare och partner till en ny produkt ”så snart som möjligt” är ett projekt som nätverksteamet normalt planerar under ett år. Forcerat medför det egna avbrott och felkonfigurationer. Är snabbheten värd det?"]),
              pb(["Nobody knows the new one", "Ingen kan den nya"], ["The network lead points out that nobody on the team has run the new product. The first months will be operated by people learning as they go, on your most exposed device. Who carries that risk?", "Nätverksansvarig påpekar att ingen i teamet har drivit den nya produkten. De första månaderna sköts av personer som lär sig under tiden, på er mest exponerade enhet. Vem bär den risken?"])
            ],
            C: [
              pb(["Faster wouldn't have helped", "Snabbare hade inte hjälpt"], ["Your device was exploited weeks before the advisory existed. No patching speed would have stopped that. What does “patch faster” actually change about this incident?", "Er enhet utnyttjades flera veckor innan säkerhetsmeddelandet fanns. Ingen rättningstakt hade stoppat det. Vad ändrar ”rätta snabbare” egentligen i den här incidenten?"]),
              pb(["Third time in a year", "Tredje gången på ett år"], ["Procurement reminds the room that “patch faster” was also the conclusion after the second flaw. The board will see the same answer for the third time. How do you present it as a change?", "Inköp påminner rummet om att ”rätta snabbare” var slutsatsen även efter den andra bristen. Styrelsen kommer att få samma svar för tredje gången. Hur presenterar ni det som en förändring?"]),
              pb(["Still blind next time", "Fortfarande blinda nästa gång"], ["This option keeps seven days of logs on the device and the same broad directory rights. The next time it fails, you will be just as blind. Is that acceptable?", "Det här alternativet behåller sju dagars loggar på enheten och samma breda rättigheter i katalogtjänsten. Nästa gång den fallerar är ni lika blinda. Är det acceptabelt?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["Designing for failure", "Att utforma för fel"], [
              io(["The board backs it", "Styrelsen står bakom"], ["The board approves the plan and its budget. The chair calls it the most mature answer to an incident they have seen.", "Styrelsen godkänner planen och dess budget. Ordföranden kallar det det mest genomtänkta svaret på en incident som hen har sett."], ["The board approved the edge redesign and its budget.", "Styrelsen godkände omarbetningen av perimetern och dess budget."]),
              io(["A fourth flaw", "En fjärde brist"], ["Weeks into the plan, the vendor announces a fourth critical flaw in the product, long before any replacement is ready.", "Några veckor in i planen meddelar leverantören en fjärde kritisk brist i produkten, långt innan någon ersättare är klar."], ["A fourth critical flaw was announced before the replacement was ready.", "En fjärde kritisk brist meddelades innan ersättaren var klar."], { reopen: true }),
              io(["Logs nobody reads", "Loggar som ingen läser"], ["The appliance's logs now flow to central storage, a hundred thousand lines a day. Nobody has been given the job of reading them.", "Enhetens loggar går nu till central lagring, hundratusen rader om dagen. Ingen har fått i uppdrag att läsa dem."], ["Edge logs now leave the box, but nobody owns reviewing them.", "Perimeterns loggar lämnar nu enheten, men ingen äger granskningen av dem."])
            ]),
            ir("i2", { notChosen: "A" }, ["The edge stays as it was", "Perimetern förblir som den var"], [
              io(["A generous vendor", "En generös leverantör"], ["The vendor offers free extended support and a dedicated contact for faster patches. The CIO calls it a win.", "Leverantören erbjuder kostnadsfri utökad support och en egen kontaktperson för snabbare rättningar. IT-chefen kallar det en seger."], ["The vendor offered extended support and a dedicated contact.", "Leverantören erbjöd utökad support och en egen kontaktperson."]),
              io(["An audit finding", "En revisionsanmärkning"], ["Internal audit records a finding: edge devices still keep their logs on the box and still hold credentials with broad rights.", "Internrevisionen gör en anmärkning: perimeterenheterna sparar fortfarande loggarna lokalt och har fortfarande inloggningsuppgifter med breda rättigheter."], ["Internal audit has recorded the edge design as a finding.", "Internrevisionen har gjort en anmärkning om perimeterns utformning."], { reopen: true }),
              io(["Greener grass?", "Gräset är grönare?"], ["A peer that replaced the same product last year reports two critical flaws in its new one. Nobody is sure what to make of it.", "En annan organisation som bytte bort samma produkt förra året rapporterar två kritiska brister i den nya. Ingen vet riktigt hur det ska tolkas."], ["A peer that switched products reports flaws in the new one too.", "En organisation som bytte produkt rapporterar brister även i den nya."])
            ]),
            ir("i3", { chosen: "A" }, ["Narrowing the account", "Att begränsa kontot"], [
              io(["Works as before", "Fungerar som förut"], ["The appliance runs fine with a directory account that can only check passwords. Nobody notices any difference.", "Enheten fungerar bra med ett konto i katalogtjänsten som bara kan kontrollera lösenord. Ingen märker någon skillnad."], ["The appliance works with a narrowed directory account.", "Enheten fungerar med ett begränsat konto i katalogtjänsten."]),
              io(["Wrong network", "Fel nätverk"], ["With narrower rights, the appliance can no longer read group memberships. Remote staff land in the wrong network zones and cannot reach their systems.", "Med snävare rättigheter kan enheten inte längre läsa gruppmedlemskap. Distansarbetande personal hamnar i fel nätverkszoner och når inte sina system."], ["Narrowing the account broke group-based access for remote staff.", "Begränsningen av kontot slog ut den gruppbaserade åtkomsten för distansarbetande."], { reopen: true }),
              io(["“Unsupported”", "”Stöds inte”"], ["The vendor says running with limited directory rights is an “unsupported configuration”, without saying what might go wrong.", "Leverantören säger att det är en konfiguration som ”inte stöds” att köra med begränsade rättigheter i katalogtjänsten, utan att säga vad som kan gå fel."], ["The vendor calls limited directory rights unsupported.", "Leverantören säger att begränsade rättigheter i katalogtjänsten inte stöds."])
            ]),
            ir("i4", { chosen: "A" }, ["Where the logs go", "Vart loggarna går"], [
              io(["Room to spare", "Gott om plats"], ["The central log platform has room to spare, and edge logs start flowing within a week.", "Den centrala loggplattformen har gott om plats, och loggar från perimetern börjar flöda inom en vecka."], ["Edge logs now flow to central storage.", "Loggar från perimetern går nu till central lagring."]),
              io(["The licence triples", "Licensen tredubblas"], ["The SOC's log platform is licensed by volume. Edge logs would triple the cost, and the CFO wants the plan rethought.", "SOC:s loggplattform licensieras efter volym. Loggarna från perimetern skulle tredubbla kostnaden, och ekonomichefen vill att planen tänks om."], ["Sending edge logs centrally would triple the log platform's cost.", "Att skicka perimeterns loggar centralt skulle tredubbla loggplattformens kostnad."], { reopen: true }),
              io(["How long to keep them?", "Hur länge ska de sparas?"], ["Legal wants a year of logs for future investigations. Staff representatives object: the logs record where every remote worker connects from.", "Juristen vill ha ett års loggar för framtida utredningar. Personalföreträdarna protesterar: loggarna visar varifrån varje distansarbetare ansluter."], ["Legal and staff representatives disagree on how long to keep edge logs.", "Juristen och personalföreträdarna är oense om hur länge perimeterns loggar ska sparas."])
            ]),
            ir("i5", { chosen: "B" }, ["The procurement route", "Upphandlingsvägen"], [
              io(["A framework exists", "Det finns ett ramavtal"], ["Procurement finds an existing framework agreement that allows a direct purchase. The replacement can be ordered this month.", "Inköp hittar ett befintligt ramavtal som tillåter direktköp. Ersättaren kan beställas den här månaden."], ["An existing framework allows the replacement to be bought directly.", "Ett befintligt ramavtal gör att ersättaren kan köpas direkt."]),
              io(["A full tender", "En fullständig upphandling"], ["Procurement says your rules require a full tender for a purchase this size. That takes months before anything can be ordered.", "Inköp säger att era regler kräver en fullständig upphandling för ett köp av den här storleken. Det tar månader innan något kan beställas."], ["The replacement requires a full tender lasting months.", "Ersättaren kräver en fullständig upphandling som tar månader."], { reopen: true }),
              io(["A shared component", "En gemensam komponent"], ["The network lead finds that both shortlisted products use the same third-party component that the current one does.", "Nätverksansvarig upptäcker att båda produkterna på kortlistan använder samma tredjepartskomponent som den nuvarande."], ["Both shortlisted products share a component with the current one.", "Båda produkterna på kortlistan delar en komponent med den nuvarande."])
            ]),
            ir("i6", { chosen: "B" }, ["The old vendor reacts", "Den gamla leverantören reagerar"], [
              io(["A clean exit", "Ett rent avslut"], ["The current vendor agrees to end the contract early without penalty. The supplier manager is surprised how easy it was.", "Den nuvarande leverantören går med på att avsluta avtalet i förtid utan vite. Leverantörsansvarig är förvånad över hur enkelt det var."], ["The current vendor agreed to an early exit without penalty.", "Den nuvarande leverantören gick med på ett förtida avslut utan vite."]),
              io(["Pay the rest", "Betala resten"], ["The vendor demands payment for the full remaining contract term. Legal says the claim is probably valid.", "Leverantören kräver betalning för hela den återstående avtalstiden. Juristen säger att kravet troligen är giltigt."], ["The vendor demands payment for the remaining contract term.", "Leverantören kräver betalning för den återstående avtalstiden."], { reopen: true }),
              io(["A reference wanted", "En referens önskas"], ["The vendor offers to release you from the contract if you act as a public reference for how it handled the flaw.", "Leverantören erbjuder sig att släppa er ur avtalet om ni ställer upp som offentlig referens för hur den hanterade bristen."], ["The vendor offered an exit in exchange for a public reference.", "Leverantören erbjöd ett avslut mot en offentlig referens."])
            ]),
            ir("i7", { chosen: "C" }, ["A patching promise", "Ett löfte om rättning"], [
              io(["The drill works", "Övningen fungerar"], ["The network team commits to patching the edge within a day of any release, and a drill shows they can do it.", "Nätverksteamet åtar sig att rätta perimetern inom ett dygn efter varje släpp, och en övning visar att de klarar det."], ["A drill showed the team can patch the edge within a day.", "En övning visade att teamet kan rätta perimetern inom ett dygn."]),
              io(["A patch breaks it", "En rättning slår ut den"], ["The very next routine patch for the product breaks the portal, and the team has to roll it back. Patching faster now looks risky in itself.", "Redan nästa rutinrättning för produkten slår ut portalen, och teamet måste backa den. Att rätta snabbare ser nu riskabelt ut i sig."], ["The next routine patch broke the portal and was rolled back.", "Nästa rutinrättning slog ut portalen och backades."], { reopen: true }),
              io(["No window agreed", "Inget fönster överenskommet"], ["Faster patching needs a standing maintenance window. The business will not sign one, but says it will “always say yes in an emergency”.", "Snabbare rättning kräver ett fast underhållsfönster. Verksamheten vill inte skriva under på ett, men säger att den ”alltid säger ja i en nödsituation”."], ["The business has not agreed a standing maintenance window.", "Verksamheten har inte gått med på ett fast underhållsfönster."])
            ]),
            ir("i8", { chosen: "C" }, ["The board's question", "Styrelsens fråga"], [
              io(["Quarterly reports", "Kvartalsrapporter"], ["The board accepts the plan and asks for quarterly reports on patch times. It feels like a closed matter.", "Styrelsen godtar planen och ber om kvartalsvisa rapporter om rättningstider. Det känns som en avslutad fråga."], ["The board accepted the plan with quarterly reporting.", "Styrelsen godtog planen med kvartalsvis rapportering."]),
              io(["An article on the table", "En artikel på bordet"], ["A board member brings an article listing this product's flaws over the years, and asks why you are staying with it.", "En styrelseledamot tar med en artikel som räknar upp produktens brister genom åren, och frågar varför ni stannar kvar."], ["A board member has challenged keeping the product.", "En styrelseledamot har ifrågasatt att ni behåller produkten."], { reopen: true }),
              io(["End of life", "Slutet på livslängden"], ["The vendor announces that your appliance model reaches end of life in eighteen months. Patching faster has a deadline after all.", "Leverantören meddelar att er enhetsmodell når slutet på sin livslängd om arton månader. Att rätta snabbare har trots allt ett slutdatum."], ["Your appliance model reaches end of life in eighteen months.", "Er enhetsmodell når slutet på sin livslängd om arton månader."])
            ])
          ]
        }),
        facilitator: fac(
          ["End on architecture: assume the edge will fail.", "Avsluta med arkitektur: utgå från att perimetern kommer att fallera."],
          ["Limited edge rights, off-box logs and a replacement plan.", "Begränsade rättigheter för perimetern, loggar på annan plats och en plan för byte."],
          [["Ask: if the edge fails tomorrow, what can it reach?", "Fråga: om perimetern fallerar i morgon, vad kan den nå?"]]
        )
      }
    ],

    resolution: {
      type: "partial",
      text: L([
        "The appliance is rebuilt and the directory recovered, but the intrusion lasted weeks and remote work was disrupted for days. The organisation redesigns its edge on the assumption that it will fail.",
        "Enheten byggs om och katalogtjänsten återställs, men intrånget pågick i flera veckor och distansarbetet stördes i flera dagar. Organisationen gör om sin perimeter utifrån antagandet att den kommer att fallera."
      ])
    },

    debrief: {
      keyLessons: [
        L(["For a mass-exploited zero-day, assume compromise and hunt, not just patch.", "Vid en massutnyttjad nolldagssårbarhet: utgå från intrång och leta, rätta inte bara."]),
        L(["Mitigations can be bypassed; plan for disconnection.", "Tillfälliga åtgärder kan förbigås; planera för bortkoppling."]),
        L(["A patched device is not a clean device.", "En rättad enhet är inte en ren enhet."]),
        L(["Limit what edge devices can reach and store.", "Begränsa vad perimeterenheter kan nå och lagra."])
      ],
      assumptionsVsReality: [
        avr(["We're racing the attackers.", "Vi tävlar mot angriparna."], ["They were in weeks earlier.", "De var inne flera veckor tidigare."], "p3"),
        avr(["The mitigation closed it.", "Den tillfälliga åtgärden stängde det."], ["It was bypassed.", "Den förbigicks."], "p4"),
        avr(["Only the appliance.", "Bara enheten."], ["Its credentials reached the directory.", "Dess inloggningsuppgifter nådde katalogtjänsten."], "p6")
      ],
      strengthsToLookFor: [
        L(["Reducing exposure before the fix", "Att minska exponeringen före rättningen"]),
        L(["Hunting for prior compromise", "Att leta efter tidigare intrång"]),
        L(["An explicit, owned decision on disconnection", "Ett uttalat och ägt beslut om bortkoppling"])
      ],
      commonGaps: [
        L(["Waiting for the vendor", "Att vänta på leverantören"]),
        L(["Treating patching as the end", "Att behandla rättningen som slutet"]),
        L(["Forgetting stored credentials", "Att glömma lagrade inloggningsuppgifter"])
      ],
      suggestedActions: [
        act(["Send edge-device logs to central storage with long retention.", "Skicka loggar från perimeterenheter till central lagring med lång lagringstid."], "socLead", "high"),
        act(["Minimise credentials stored on edge devices and their rights.", "Minimera inloggningsuppgifter som lagras i perimeterenheter och deras rättigheter."], "networkLead", "high"),
        act(["Prepare an alternative remote-access path for critical users.", "Förbered en alternativ väg för fjärråtkomst för kritiska användare."], "itOps", "medium"),
        act(["Agree in advance who can order an edge device offline.", "Kom i förväg överens om vem som kan beordra bortkoppling av en perimeterenhet."], "cio", "medium")
      ]
    }
  });
})();
