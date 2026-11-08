/*
 * s20-perfect-storm.js — "The Perfect Storm" (archetype E, executive / compound).
 *
 * Compound crisis for an executive team: an isolated sign-in outage → a global
 * administrator added a federation trust → the key IT supplier is down too →
 * break-glass accounts don't work → a journalist and the regulator call at the
 * same time → executive mailboxes may have been exported → the admin token came
 * through the supplier's tooling → the forged trust reaches customer-facing
 * apps → national coordination → rebuilding identity and the decision rhythm.
 */
(function () {
  "use strict";

  const BK = window.BK;
  const { L, q, ch, inj, dec, fac, act, avr, kpi, pb, ir, io } = BK.scenarios.h;

  BK.scenarios.register({
    id: "s20-perfect-storm",
    version: 1,
    category: "executive-compound",
    archetype: "compound-crisis",
    emblem: "storm",
    title: L(["The Perfect Storm", "Den perfekta stormen"]),
    summary: L([
      "It starts as a sign-in glitch. By evening the identity platform is in someone else's hands, your IT supplier is down, the emergency accounts don't work and the press is calling. The executive team must keep one picture and one voice.",
      "Det börjar som ett inloggningsfel. På kvällen är identitetsplattformen i någon annans händer, er IT-leverantör ligger nere, nödkontona fungerar inte och pressen ringer. Ledningsgruppen måste hålla en gemensam bild och tala med en röst."
    ]),
    learningObjectives: [
      { id: "lo1", text: L(["Maintain a common operating picture across many workstreams", "Upprätthålla en gemensam lägesbild över många arbetsflöden"]), teaser: L(["One shared picture", "En gemensam lägesbild"]) },
      { id: "lo2", text: L(["Keep decision authority clear under pressure", "Hålla beslutsmandatet tydligt under press"]), teaser: L(["Who decides when everything happens at once", "Vem som bestämmer när allt händer på en gång"]) },
      { id: "lo3", text: L(["Recover control of the identity platform", "Återta kontrollen över identitetsplattformen"]), teaser: L(["Regaining the foundations", "Att återta grunden"]) },
      { id: "lo4", text: L(["Communicate and notify under uncertainty", "Kommunicera och anmäla under osäkerhet"]), teaser: L(["Speaking before you know", "Att uttala sig innan man vet"]) }
    ],
    mitre: ["T1484.002", "T1078", "T1098", "T1199", "T1114", "T1556"],
    frameworks: {
      nistCsf: ["GV.OC", "GV.RR", "GV.SC", "PR.AA", "DE.AE", "RS.MA", "RS.CO", "RS.MI", "RC.RP", "RC.CO"],
      iso27001: ["A.5.19", "A.5.21", "A.5.24", "A.5.26", "A.5.29", "A.5.30", "A.5.15", "A.5.18", "A.8.2"]
    },
    minStages: 6,
    maxStages: 10,
    constraints: { startWindow: "business-hours" },
    actor: { types: ["state", "criminal", "unknown"], motivation: L(["Unclear: long-term access to email and documents", "Oklar: långsiktig åtkomst till e-post och dokument"]), capability: "high" },
    variables: {
      usersAffected: { min: 60, max: 8000, scaleBy: "size" },
      mailboxes: { min: 4, max: 40 },
      supplierCustomers: { min: 30, max: 400 },
      appsFederated: { min: 6, max: 60, scaleBy: "size" },
      breakGlassHours: { min: 3, max: 10 }
    },
    roles: ["incidentCommander", "ceo", "cio", "ciso", "comms", "legal", "dpo", "supplierManager", "itOps", "socLead", "cloudLead", "serviceOwner", "dutyOfficer"],

    groundTruth: {
      rootCause: L([
        "An actor compromised the remote-management tooling of {{supplier.msp}}, which held a session token for one of your global administrators. With it they added a federation trust to your identity platform so they could sign in as anyone, disabled the break-glass accounts and read executive mailboxes. The supplier's own outage was the same actor covering their tracks.",
        "En aktör tog sig in i fjärrhanteringsverktygen hos {{supplier.msp}}, där en sessionstoken för en av era globala administratörer fanns. Med den lade aktören till ett federationsförtroende i er identitetsplattform för att kunna logga in som vem som helst, inaktiverade nödkontona och läste e-postlådor för ledningen. Leverantörens eget avbrott var samma aktör som sopade igen spåren."
      ]),
      attackerTimeline: [
        { at: -10080, text: L(["Supplier's management tooling compromised.", "Leverantörens hanteringsverktyg komprometteras."]) },
        { at: -4320, text: L(["Global admin session token taken from the tooling.", "Sessionstoken för global administratör tas från verktygen."]) },
        { at: -180, text: L(["Federation trust added; break-glass accounts disabled.", "Federationsförtroende läggs till; nödkonton inaktiveras."]) },
        { at: -60, text: L(["Executive mailboxes accessed with forged sign-ins.", "E-postlådor för ledningen öppnas med förfalskade inloggningar."]) },
        { at: 0, text: L(["Sign-in policy change causes the first outage.", "En ändring av inloggningspolicyn orsakar det första avbrottet."]) }
      ]
    },

    hiddenFacts: [
      { id: "hf-trust", revealStage: "p2", text: L(["A global administrator account added a new federation trust to the identity platform.", "Ett globalt administratörskonto lade till ett nytt federationsförtroende i identitetsplattformen."]) },
      { id: "hf-breakglass", revealStage: "p4", text: L(["The break-glass accounts were disabled by the attacker.", "Nödkontona inaktiverades av angriparen."]) },
      { id: "hf-mail", revealStage: "p6", text: L(["Executive mailboxes were read with forged sign-ins.", "E-postlådor för ledningen lästes med förfalskade inloggningar."]) },
      { id: "hf-supplier", revealStage: "p7", text: L(["The admin token came from the supplier's management tooling.", "Administratörstoken kom från leverantörens hanteringsverktyg."]) }
    ],

    stages: [
      {
        id: "p1",
        mandatory: true,
        clock: 0,
        title: L(["A sign-in glitch", "Ett inloggningsfel"]),
        narrative: L([
          "{{time.T+0|day|cap}}, {{time.T+0|clock}}. A normal working day at {{org.name}}. Some staff cannot sign in to {{env.mail}}: they get a message that access is blocked by policy. Others are fine.\n\nIt looks small, the kind of thing the service desk fixes several times a month. Nobody has called an incident, and the executive team is in its weekly meeting, talking about something else entirely.",
          "{{time.T+0|day|cap}}, klockan {{time.T+0|clock}}. En vanlig arbetsdag hos {{org.name}}. En del anställda kan inte logga in i {{env.mail}}: de får ett meddelande om att åtkomsten är blockerad av en policy. Andra loggar in som vanligt.\n\nDet ser litet ut, den sortens problem som servicedesken löser flera gånger i månaden. Ingen har utlyst någon incident, och ledningsgruppen sitter i sitt veckomöte och pratar om något helt annat."
        ]),
        injects: [
          inj("i1-1", 0, "ticket", "serviceDesk", "medium", "confirmed", [
            "Ticket {{asset.ticketId}}: about {{num.usersAffected}} users get “access blocked by policy” when signing in. Others are fine.",
            "Ärende {{asset.ticketId}}: ungefär {{num.usersAffected}} användare får ”åtkomst blockerad av policy” när de loggar in. Andra fungerar som vanligt."
          ], { tests: ["lo1"] }),
          inj("i1-2", 20, "chat", "itOps", "low", "misleading", [
            "“Someone probably changed a conditional-access rule. I'll find it and roll it back.”",
            "”Någon har nog ändrat en regel för villkorsstyrd åtkomst. Jag letar upp den och backar den.”"
          ], { optional: true, difficulties: ["intermediate", "advanced", "executive"], facilitatorNote: ["True in a narrow sense: the attacker changed it. Rolling it back without asking who did it loses the clue.", "Sant i snäv mening: angriparen ändrade den. Att backa den utan att fråga vem som gjorde det tappar ledtråden."], tests: ["lo3"] })
        ],
        questions: {
          technical: [
            q("Who changed the sign-in policy, and when?", "Vem ändrade inloggningspolicyn, och när?", ["cloudLead", "itOps"]),
            q("What else did that account change today?", "Vad mer har det kontot ändrat i dag?", ["cloudLead"]),
            q("Is anything unusual in the identity audit log?", "Finns det något ovanligt i identitetsplattformens granskningslogg?", ["socLead"])
          ],
          executive: [
            q("Is this worth the executive team's attention yet?", "Är det här värt ledningsgruppens uppmärksamhet ännu?", ["cio", "incidentCommander"]),
            q("Who would tell you if it got bigger?", "Vem skulle tala om för er om det blev större?", ["dutyOfficer"]),
            q("What would make you convene the crisis team?", "Vad skulle få er att sammankalla krisledningen?", ["ceo", "incidentCommander"])
          ]
        },
        challenges: [ch("It's a busy day and the outage only affects some people.", "Det är en hektisk dag och avbrottet berör bara en del personer.")],
        decision: dec("d1", "cio", ["How do you treat it?", "Hur hanterar ni det?"], [
          ["Find who made the change before rolling it back, and alert security.", "Ta reda på vem som gjorde ändringen innan den backas, och larma säkerhet."],
          ["Roll the policy back and close the ticket.", "Backa policyn och stäng ärendet."],
          ["Leave it for the morning shift: one sign-in policy glitch in the middle of the night is not worth waking anyone.", "Lämna det till morgonskiftet: en enstaka störning i en inloggningsregel mitt i natten är inte värd att väcka någon för."]
        ], {
          knowns: [["A policy change blocks some users.", "En policyändring blockerar en del användare."]],
          uncertainties: [["Who made it and why.", "Vem som gjorde den och varför."]],
          tradeoffs: {
            operational: ["Investigating first keeps users blocked a little longer.", "Att utreda först håller användarna blockerade lite längre."],
            security: ["Unexplained changes to identity are a warning sign.", "Oförklarade ändringar i identitetsplattformen är ett varningstecken."],
            legal: ["No change yet.", "Ingen förändring ännu."],
            reputational: ["Nobody outside notices yet.", "Ingen utanför märker något ännu."]
          },
          evaluation: [["Asks who before fixing what", "Frågar vem innan vad rättas"]],
          pushback: {
            A: [
              pb(["Still blocked at lunch", "Fortfarande blockerade vid lunch"], ["While you trace the change, about {{num.usersAffected}} people still cannot read their mail. One of them is the finance team, on the day of a filing deadline. How long are you willing to keep them locked out to find a name?", "Medan ni spårar ändringen kan ungefär {{num.usersAffected}} personer fortfarande inte läsa sin e-post. En av grupperna är ekonomiavdelningen, på dagen för en inlämningsfrist. Hur länge är ni beredda att hålla dem utelåsta för att hitta ett namn?"]),
              pb(["“It's a five-minute fix”", "”Det tar fem minuter”"], ["The IT operations lead is openly annoyed: they have rolled back policies like this a hundred times, and you are turning a typo into a security case. The team is watching who wins. Do you hold the line, and how do you explain why?", "Driftansvarig är öppet irriterad: hen har backat sådana här policyer hundra gånger, och ni gör ett säkerhetsärende av ett skrivfel. Teamet ser vem som vinner. Står ni fast, och hur förklarar ni varför?"]),
              pb(["A noisy audit log", "En brusig granskningslogg"], ["The audit log shows dozens of policy edits this month, by several admins and by your IT supplier. Finding “who” may take hours, not minutes. Is the question still worth the wait?", "Granskningsloggen visar dussintals policyändringar den här månaden, av flera administratörer och av er IT-leverantör. Att hitta ”vem” kan ta timmar, inte minuter. Är frågan fortfarande värd väntan?"])
            ],
            B: [
              pb(["Cause: unknown", "Orsak: okänd"], ["The rollback worked and the ticket is closed with “cause unknown”. Nobody can say who changed sign-in policy on your identity platform, or why. Are you comfortable leaving that question unanswered?", "Tillbakarullningen fungerade och ärendet är stängt med ”orsak okänd”. Ingen kan säga vem som ändrade inloggningspolicyn i er identitetsplattform, eller varför. Känner ni er bekväma med att lämna den frågan obesvarad?"]),
              pb(["Maybe it was deliberate", "Kanske var det avsiktligt"], ["A colleague asks whether the policy was tightened on purpose, for a reason nobody told the service desk about. If so, the rollback has just reopened something. Do you know what you undid?", "En kollega frågar om policyn kanske skärptes med avsikt, av ett skäl som ingen berättade för servicedesken. I så fall har tillbakarullningen just öppnat något igen. Vet ni vad ni backade?"]),
              pb(["Security hears it second-hand", "Säkerhet hör det i andra hand"], ["The SOC lead hears about the rollback in the corridor and asks why a change to identity was undone without anyone telling security. Do you still treat it as a service-desk matter?", "SOC-chefen hör talas om tillbakarullningen i korridoren och frågar varför en ändring i identitetsplattformen backades utan att någon sa något till säkerhet. Behandlar ni det fortfarande som ett ärende för servicedesken?"])
            ],
            C: [
              pb(["The number is growing", "Antalet växer"], ["In the past hour the number of blocked users has kept rising, and the service desk queue now spills into other teams. The morning shift is hours away. Is this still a glitch that can wait?", "Den senaste timmen har antalet blockerade användare fortsatt att öka, och servicedeskens kö sprider sig till andra team. Morgonskiftet är timmar bort. Är det här fortfarande ett fel som kan vänta?"]),
              pb(["The duty officer's name", "Tjänstemannen i beredskaps namn"], ["The duty officer points out that not waking anyone is also a decision, and it will be theirs if this turns out to be more. Who owns the choice to let it wait?", "Tjänstemannen i beredskap påpekar att det också är ett beslut att inte väcka någon, och att det blir hens beslut om det här visar sig vara något mer. Vem äger valet att låta det vänta?"]),
              pb(["Nobody looked", "Ingen tittade"], ["Leaving it for the morning means nobody looks at who changed an identity policy for hours. If it was not a mistake, whoever did it has the night to themselves. Is that a risk you are knowingly taking?", "Att lämna det till morgonen betyder att ingen tittar på vem som ändrade en identitetspolicy på flera timmar. Om det inte var ett misstag har den som gjorde det natten för sig själv. Är det en risk ni tar medvetet?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["Tracing the change", "Att spåra ändringen"], [
              io(["Security leans in", "Säkerhet tar tag i det"], ["The SOC lead thanks you for the call and starts pulling the identity logs. Within minutes they say there is something they want to look at more closely, but not what.", "SOC-chefen tackar för samtalet och börjar ta fram identitetsplattformens loggar. Inom några minuter säger hen att det finns något hen vill titta närmare på, men inte vad."], ["The SOC is pulling identity logs and has something to check.", "SOC tar fram identitetsloggarna och har något att kontrollera."]),
              io(["Finance misses its window", "Ekonomi missar sitt fönster"], ["While you trace the change, the finance team stays locked out and misses part of its filing window. The head of finance calls the CIO and demands the rollback now.", "Medan ni spårar ändringen är ekonomiavdelningen fortfarande utelåst och missar en del av sitt inlämningsfönster. Ekonomichefen ringer IT-chefen och kräver att policyn backas nu."], ["Finance missed part of its filing window while locked out.", "Ekonomi missade en del av sitt inlämningsfönster medan de var utelåsta."], { reopen: true }),
              io(["The usual owner is away", "Den vanliga ägaren är borta"], ["The team tries to reach the administrator who normally looks after sign-in policy. There is no answer, and nobody else is sure who is allowed to change it.", "Teamet försöker nå administratören som brukar sköta inloggningspolicyn. Ingen svarar, och ingen annan vet säkert vem som får ändra den."], ["The usual owner of sign-in policy could not be reached that morning.", "Den som brukar äga inloggningspolicyn gick inte att nå den morgonen."])
            ]),
            ir("i2", { notChosen: "A" }, ["Nobody asked who", "Ingen frågade vem"], [
              io(["Just a ticket", "Bara ett ärende"], ["The executive meeting ends without anyone mentioning sign-ins. The incident is a ticket number, and the day carries on as planned.", "Ledningsmötet avslutas utan att någon nämner inloggningarna. Händelsen är ett ärendenummer, och dagen fortsätter som planerat."], ["Management was not told about the policy change that morning.", "Ledningen fick inte veta något om policyändringen den morgonen."]),
              io(["The duty officer asks", "Tjänstemannen i beredskap frågar"], ["The duty officer reads the ticket and asks a simple question: who changed an identity policy, and why has nobody checked? Nobody in the room can answer.", "Tjänstemannen i beredskap läser ärendet och ställer en enkel fråga: vem ändrade en identitetspolicy, och varför har ingen kontrollerat det? Ingen i rummet kan svara."], ["The duty officer has questioned why the change was not traced.", "Tjänstemannen i beredskap har ifrågasatt varför ändringen inte spårades."], { reopen: true }),
              io(["A suspicious email", "Ett misstänkt mejl"], ["Several staff mention a suspicious email that went round earlier this week. The service desk wonders whether it has anything to do with the blocked sign-ins.", "Flera anställda nämner ett misstänkt mejl som cirkulerade tidigare i veckan. Servicedesken undrar om det har något med de blockerade inloggningarna att göra."], ["Staff reported a suspicious email this week; any link is unknown.", "Personal har rapporterat ett misstänkt mejl i veckan; ett eventuellt samband är okänt."])
            ]),
            ir("i3", { chosen: "A" }, ["Security on alert", "Säkerhet i beredskap"], [
              io(["Nothing obvious", "Inget uppenbart"], ["The SOC takes a first quick look at the sign-in dashboards and sees nothing obvious. The SOC lead says it is probably a mistake, but will keep looking.", "SOC tar en första snabb titt på inloggningsöversikterna och ser inget uppenbart. SOC-chefen säger att det nog är ett misstag, men fortsätter att titta."], ["The SOC's first glance at the sign-in dashboards showed nothing obvious.", "SOC:s första titt på inloggningsöversikterna visade inget uppenbart."]),
              io(["All changes frozen", "Alla ändringar frysta"], ["Security freezes every identity change while it looks. Twenty new starters booked to get their accounts today are left waiting, and HR is calling.", "Säkerhet fryser alla ändringar i identitetsplattformen medan de tittar. Tjugo nyanställda som skulle få sina konton i dag får vänta, och HR ringer."], ["Identity changes are frozen; today's new starters have no accounts.", "Ändringar i identitetsplattformen är frysta; dagens nyanställda saknar konton."], { reopen: true }),
              io(["Interrupt the meeting?", "Avbryta mötet?"], ["The SOC lead asks whether to pull the CIO out of the executive meeting now. The CIO's assistant is not sure it is worth it, and nobody decides.", "SOC-chefen frågar om IT-chefen ska hämtas ut ur ledningsmötet nu. IT-chefens assistent är osäker på om det är värt det, och ingen bestämmer sig."], ["Nobody decided whether to interrupt the executive meeting.", "Ingen bestämde om ledningsmötet skulle avbrytas."])
            ]),
            ir("i4", { chosen: "A" }, ["The change record", "Ändringsunderlaget"], [
              io(["A similar ticket", "Ett liknande ärende"], ["IT operations finds a change ticket from last week for a similar policy tightening. It may explain everything, and the room relaxes a little.", "Driften hittar ett ändringsärende från förra veckan om en liknande skärpning av policyn. Det kan förklara allt, och rummet slappnar av en aning."], ["A change ticket for a similar policy edit was approved last week.", "Ett ändringsärende om en liknande policyändring godkändes förra veckan."]),
              io(["Mail goes private", "E-posten blir privat"], ["While the trace goes on, blocked staff start sending work to their private email accounts so they can keep going. Nobody told them not to.", "Medan spårningen pågår börjar blockerad personal skicka jobb till sina privata e-postkonton för att kunna fortsätta. Ingen har sagt åt dem att låta bli."], ["Blocked staff have sent work to private email accounts.", "Blockerad personal har skickat jobb till privata e-postkonton."], { reopen: true }),
              io(["No ticket at all", "Inget ärende alls"], ["There is no change ticket for the edit. IT operations says small fixes are often made without one, so that proves nothing.", "Det finns inget ändringsärende för ändringen. Driften säger att små rättelser ofta görs utan ett sådant, så det bevisar ingenting."], ["The policy edit had no change ticket.", "Policyändringen saknade ändringsärende."])
            ]),
            ir("i5", { chosen: "B" }, ["The rollback", "Tillbakarullningen"], [
              io(["Instant relief", "Omedelbar lättnad"], ["The rollback works at once. Every blocked user is back in, and the service desk gets thank-you messages.", "Tillbakarullningen fungerar direkt. Alla blockerade användare kommer in igen, och servicedesken får tackmeddelanden."], ["The rollback let every blocked user back in.", "Tillbakarullningen släppte in alla blockerade användare igen."]),
              io(["A different group out", "En annan grupp utestängd"], ["The rollback restored an older version of the policy that drops a rule finance needs. Now a different group is locked out.", "Tillbakarullningen återställde en äldre version av policyn som saknar en regel som ekonomi behöver. Nu är en annan grupp utelåst."], ["The rollback locked out a different group of users.", "Tillbakarullningen stängde ute en annan grupp användare."], { reopen: true }),
              io(["The name disappears", "Namnet försvinner"], ["After the rollback, the policy page shows the service desk as the last editor. Who made the original change is no longer visible there, only somewhere in the audit log.", "Efter tillbakarullningen visar policysidan servicedesken som senaste redigerare. Vem som gjorde den ursprungliga ändringen syns inte längre där, bara någonstans i granskningsloggen."], ["The policy page no longer shows who made the original change.", "Policysidan visar inte längre vem som gjorde den ursprungliga ändringen."])
            ]),
            ir("i6", { chosen: "B" }, ["The story sets", "Historien sätter sig"], [
              io(["Happy users", "Nöjda användare"], ["The closed ticket gets top marks in the satisfaction survey. The service desk manager mentions it at the next stand-up.", "Det stängda ärendet får högsta betyg i nöjdhetsenkäten. Servicedeskens chef nämner det på nästa morgonmöte."], ["Users rated the closed ticket highly.", "Användarna gav det stängda ärendet högt betyg."]),
              io(["A manager still blocked", "En chef fortfarande blockerad"], ["One senior manager is still locked out after the rollback and escalates straight to the CEO. Nobody can explain why the fix did not work for them.", "En högre chef är fortfarande utelåst efter tillbakarullningen och eskalerar direkt till vd. Ingen kan förklara varför rättelsen inte fungerade för hen."], ["A senior manager remained locked out after the rollback.", "En högre chef var fortfarande utelåst efter tillbakarullningen."], { reopen: true }),
              io(["“A policy glitch, fixed”", "”Ett policyfel, åtgärdat”"], ["The service desk's script now says “a policy glitch, fixed”. Staff start repeating it to customers who ask.", "Servicedeskens manus säger nu ”ett policyfel, åtgärdat”. Personalen börjar upprepa det för kunder som frågar."], ["Staff are telling customers it was “a policy glitch, fixed”.", "Personalen säger till kunder att det var ”ett policyfel, åtgärdat”."])
            ]),
            ir("i7", { chosen: "C" }, ["Until the next shift", "Till nästa skift"], [
              io(["The queue settles", "Kön lägger sig"], ["The number of blocked users stops rising. The service desk gives them a standard reply, and the queue settles.", "Antalet blockerade användare slutar öka. Servicedesken ger dem ett standardsvar, och kön lägger sig."], ["The number of blocked users stopped rising.", "Antalet blockerade användare slutade öka."]),
              io(["A manager abroad", "En chef utomlands"], ["The duty officer gets a call from a senior manager abroad who cannot read their mail before a customer meeting. They want it fixed now, not later.", "Tjänstemannen i beredskap får ett samtal från en högre chef utomlands som inte kan läsa sin e-post inför ett kundmöte. Hen vill ha det åtgärdat nu, inte senare."], ["A senior manager abroad demanded an immediate fix.", "En högre chef utomlands krävde en omedelbar åtgärd."], { reopen: true }),
              io(["An unread notice", "Ett oläst meddelande"], ["An automated notice from the identity platform sits unread in a shared mailbox. Nobody knows what it says, and nobody is assigned to read it.", "Ett automatiskt meddelande från identitetsplattformen ligger oläst i en gemensam inkorg. Ingen vet vad det säger, och ingen har i uppdrag att läsa det."], ["An identity-platform notice sits unread in a shared mailbox.", "Ett meddelande från identitetsplattformen ligger oläst i en gemensam inkorg."])
            ]),
            ir("i8", { chosen: "C" }, ["Users find a way", "Användarna hittar en väg"], [
              io(["Most just wait", "De flesta väntar"], ["Most blocked users simply wait. The work that slips is small, and nobody complains loudly.", "De flesta blockerade användare väntar helt enkelt. Det arbete som blir efter är litet, och ingen klagar högljutt."], ["Most blocked users waited without much impact.", "De flesta blockerade användare väntade utan större påverkan."]),
              io(["Forwarded to private mail", "Vidarebefordrat till privat e-post"], ["To keep working, some blocked staff set up forwarding from colleagues' mailboxes to their own private accounts.", "För att kunna fortsätta arbeta ställer en del blockerad personal in vidarebefordran från kollegors e-postlådor till sina egna privata konton."], ["Some staff forwarded work mail to private accounts.", "En del personal vidarebefordrade jobbmejl till privata konton."], { reopen: true }),
              io(["Moved out of scope", "Flyttade utanför regeln"], ["The service desk helps some users by moving them out of the policy's scope. Nobody records which users were moved.", "Servicedesken hjälper en del användare genom att flytta dem utanför policyns räckvidd. Ingen antecknar vilka användare som flyttades."], ["Some users were moved out of the policy's scope without a record.", "En del användare flyttades utanför policyns räckvidd utan att det antecknades."])
            ])
          ]
        }),
        facilitator: fac(
          ["Small start, deliberately. Watch whether anyone asks who.", "En medvetet liten början. Se om någon frågar vem."],
          ["The change traced to an account before rollback, with security informed.", "Ändringen spårad till ett konto före tillbakarullning, med säkerhet informerad."],
          [["Ask: who is allowed to change sign-in policy?", "Fråga: vem får ändra inloggningspolicyn?"]]
        )
      },
      {
        id: "p2",
        mandatory: true,
        clock: 60,
        title: L(["A trust nobody added", "Ett förtroende som ingen lade till"]),
        twist: L(["A global administrator account added a federation trust three hours ago. Whoever holds it can sign in as anyone.", "Ett globalt administratörskonto lade till ett federationsförtroende för tre timmar sedan. Den som har det kan logga in som vem som helst."]),
        twistKind: "scope",
        assumptionChallenged: L(["This is a misconfiguration.", "Det här är en felkonfiguration."]),
        reveals: ["hf-trust"],
        narrative: L([
          "{{time.T+60|clock}}. The cloud lead opens the identity platform's audit log to find the policy change that blocked the users.\n\nThey find it, and they find what happened just before it. The person whose account made the change is on parental leave and has not logged in for weeks.",
          "Klockan {{time.T+60|clock}}. Molnansvarig öppnar identitetsplattformens granskningslogg för att hitta policyändringen som blockerade användarna.\n\nHen hittar den, och hen hittar vad som hände strax innan. Personen vars konto gjorde ändringen är föräldraledig och har inte loggat in på flera veckor."
        ]),
        injects: [
          inj("i2-1", 60, "authLog", "siem", "critical", "confirmed", [
            "{{asset.adminAccount}}, a global administrator, added an external federation trust at {{time.T-180|clock}} and then changed sign-in policy. The account owner is on parental leave.",
            "{{asset.adminAccount}}, en global administratör, lade till ett externt federationsförtroende klockan {{time.T-180|clock}} och ändrade sedan inloggningspolicyn. Kontots ägare är föräldraledig."
          ], { headline: ["Federation trust added", "Federationsförtroende tillagt"], reveals: ["hf-trust"], tests: ["lo3"] })
        ],
        questions: {
          technical: [
            q("How do you remove the trust without the attacker re-adding it?", "Hur tar ni bort förtroendet utan att angriparen lägger till det igen?", ["cloudLead"]),
            q("Which sign-ins used the forged trust?", "Vilka inloggningar använde det förfalskade förtroendet?", ["socLead"]),
            q("Did finding who changed the policy lead you here?", "Var det spårandet av vem som ändrade policyn som ledde er hit?", ["cloudLead"], "d1")
          ],
          executive: [
            q("Do you convene the crisis management team now?", "Sammankallar ni krisledningen nu?", ["ceo", "incidentCommander"]),
            q("Who leads, and who keeps the operating picture?", "Vem leder, och vem håller ihop lägesbilden?", ["incidentCommander"]),
            q("Would you still have closed the ticket?", "Skulle ni fortfarande ha stängt ärendet?", ["cio"], "d1")
          ]
        },
        challenges: [ch("If you act, the attacker may notice and do more damage.", "Om ni agerar kan angriparen märka det och göra mer skada.")],
        decision: dec("d2", "incidentCommander", ["What do you do now?", "Vad gör ni nu?"], [
          ["Convene the crisis team, name one commander and one keeper of the operating picture, and remove the trust and the admin's sessions together.", "Sammankalla krisledningen, utse en ledare och en ansvarig för lägesbilden, och ta bort förtroendet och administratörens sessioner samtidigt."],
          ["Remove the trust now and brief management later.", "Ta bort förtroendet nu och informera ledningen senare."],
          ["Watch the attacker quietly before acting.", "Bevaka angriparen i tysthet innan ni agerar."]
        ], {
          knowns: [["A global admin added a forged trust.", "En global administratör lade till ett förfalskat förtroende."]],
          uncertainties: [["What the attacker has already done.", "Vad angriparen redan har gjort."]],
          tradeoffs: {
            operational: ["Convening the crisis team pulls executives from the business.", "Att sammankalla krisledningen drar chefer från verksamheten."],
            security: ["Partial action warns the attacker.", "Halvhjärtade åtgärder varnar angriparen."],
            legal: ["Identity compromise may trigger NIS-type reporting.", "Ett intrång i identitetsplattformen kan utlösa rapportering av NIS-typ."],
            reputational: ["An unled crisis shows.", "En kris utan ledning syns."]
          },
          evaluation: [["Establishes command and an operating picture early", "Etablerar ledning och en lägesbild tidigt"], ["Acts on trust and sessions together", "Agerar på förtroende och sessioner samtidigt"]],
          minutes: 10,
          pushback: {
            A: [
              pb(["Forty minutes to gather", "Fyrtio minuter att samlas"], ["Getting the crisis team into one room takes forty minutes; two executives are travelling. Meanwhile, the forged trust stays in place, because you chose to act on it together. Do you remove it first and convene after?", "Att få krisledningen samlad i ett rum tar fyrtio minuter; två chefer är på resande fot. Under tiden ligger det förfalskade förtroendet kvar, eftersom ni valde att agera samlat. Tar ni bort det först och samlas sedan?"]),
              pb(["Two commanders", "Två ledare"], ["You named one commander, but the CIO and the incident commander both believe they lead, and each has started giving instructions. Staff are getting conflicting orders within minutes. Who actually decides, and who tells the other?", "Ni utsåg en ledare, men både IT-chefen och incidentledaren tror att de leder, och båda har börjat ge instruktioner. Personalen får motstridiga order inom några minuter. Vem bestämmer egentligen, och vem säger det till den andra?"]),
              pb(["Anyone could be listening", "Vem som helst kan lyssna"], ["Whoever holds the trust can sign in as anyone, including someone on your crisis call or in your chat. The cloud lead refuses to share details on the usual channels. How does the keeper of the operating picture keep a picture?", "Den som har förtroendet kan logga in som vem som helst, även som någon i ert krissamtal eller i er chatt. Molnansvarig vägrar dela detaljer i de vanliga kanalerna. Hur ska den som ansvarar för lägesbilden kunna hålla en bild?"])
            ],
            B: [
              pb(["Sessions still open", "Sessionerna är fortfarande öppna"], ["The trust is gone, but anyone already signed in through it may still hold valid sessions. Removing the door does not throw out people already inside. Do you know who is still in?", "Förtroendet är borta, men den som redan har loggat in genom det kan fortfarande ha giltiga sessioner. Att ta bort dörren kastar inte ut dem som redan är inne. Vet ni vem som fortfarande är inne?"]),
              pb(["The CEO hears it elsewhere", "Vd hör det någon annanstans"], ["The CEO learns from a department head that “IT found a hacker”, before anyone has briefed management. The CEO asks who decided that later was soon enough. What do you answer?", "Vd får höra av en avdelningschef att ”IT har hittat en hackare”, innan någon har informerat ledningen. Vd frågar vem som bestämde att senare var tillräckligt snart. Vad svarar ni?"]),
              pb(["Nobody to decide on reporting", "Ingen som beslutar om rapportering"], ["Legal says an identity compromise may trigger NIS-type reporting, and that decision belongs to management. Management does not yet know there is anything to report. How long can that gap last?", "Juristen säger att ett intrång i identitetsplattformen kan utlösa rapportering av NIS-typ, och det beslutet ligger hos ledningen. Ledningen vet ännu inte att det finns något att rapportera. Hur länge kan den luckan bestå?"])
            ],
            C: [
              pb(["Watching what?", "Bevaka vad?"], ["The trust lets them sign in as anyone, to anything that uses your identity platform. Your logs show sign-ins, not what is done in each app afterwards. What exactly will you see while you watch?", "Förtroendet låter dem logga in som vem som helst, i allt som använder er identitetsplattform. Era loggar visar inloggningar, inte vad som görs i varje app efteråt. Vad exakt kommer ni att se medan ni bevakar?"]),
              pb(["The cloud lead objects", "Molnansvarig protesterar"], ["The cloud lead refuses to leave a forged global trust in place: “We are watching someone with the keys to everything.” Do you overrule your own expert, and how long do you give it?", "Molnansvarig vägrar låta ett förfalskat globalt förtroende ligga kvar: ”Vi tittar på någon som har nycklarna till allt.” Kör ni över er egen expert, och hur länge ger ni det?"]),
              pb(["A silent executive decision", "Ett tyst ledningsbeslut"], ["Choosing to let an attacker keep global access, even briefly, is a decision with consequences for the whole company. Nobody in management has been asked. Who has the authority to take it?", "Att välja att låta en angripare behålla global åtkomst, om än kort, är ett beslut med följder för hela företaget. Ingen i ledningen har tillfrågats. Vem har mandat att fatta det?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["The crisis team forms", "Krisledningen samlas"], [
              io(["One picture", "En bild"], ["The crisis team assembles faster than expected. For the first time today, everyone in the room is looking at the same picture on the same screen.", "Krisledningen samlas snabbare än väntat. För första gången i dag tittar alla i rummet på samma bild på samma skärm."], ["The crisis team has one commander and one shared picture.", "Krisledningen har en ledare och en gemensam lägesbild."]),
              io(["The CEO is in the air", "Vd sitter på ett plan"], ["The CEO is on a flight and cannot join for hours. The deputy is unsure what they are allowed to decide, and asks before every step.", "Vd sitter på ett flyg och kan inte ansluta på flera timmar. Ställföreträdaren är osäker på vad hen får besluta, och frågar inför varje steg."], ["The CEO could not join the crisis team for the first hours.", "Vd kunde inte ansluta till krisledningen de första timmarna."], { reopen: true }),
              io(["Silence after removal", "Tystnad efter borttagningen"], ["Once the trust and sessions are removed, the attacker's activity stops. The cloud lead cannot say whether you locked them out, or whether they are simply waiting.", "När förtroendet och sessionerna har tagits bort upphör angriparens aktivitet. Molnansvarig kan inte säga om ni stängde ute dem, eller om de bara väntar."], ["Attacker activity stopped after the removal; nobody knows why.", "Angriparens aktivitet upphörde efter borttagningen; ingen vet varför."])
            ]),
            ir("i2", { notChosen: "A" }, ["No crisis team yet", "Ingen krisledning ännu"], [
              io(["Handled at the right level", "Hanterat på rätt nivå"], ["The technical team reports steady progress. Management feels the issue is being handled at the right level and goes back to the weekly meeting.", "Det tekniska teamet rapporterar stadiga framsteg. Ledningen tycker att frågan hanteras på rätt nivå och går tillbaka till veckomötet."], ["Management believes the technical team has it handled.", "Ledningen tror att det tekniska teamet har det under kontroll."]),
              io(["Conflicting orders", "Motstridiga order"], ["Within the hour, IT and security give staff opposite instructions: one says reset your password now, the other says touch nothing. The service desk asks which to follow.", "Inom en timme ger IT och säkerhet personalen motsatta instruktioner: den ena säger byt lösenord nu, den andra säger rör ingenting. Servicedesken frågar vilken som gäller."], ["Staff received conflicting instructions from IT and security.", "Personalen fick motstridiga instruktioner från IT och säkerhet."], { reopen: true }),
              io(["A board member asks", "En styrelseledamot frågar"], ["A board member texts the CEO asking whether “the IT thing” is serious. Nobody knows who told them.", "En styrelseledamot skickar ett sms till vd och frågar om ”IT-grejen” är allvarlig. Ingen vet vem som har berättat."], ["A board member heard of the incident from an unknown source.", "En styrelseledamot har hört om incidenten från en okänd källa."])
            ]),
            ir("i3", { chosen: "A" }, ["The crisis plan", "Krisplanen"], [
              io(["Roles fall into place", "Rollerna faller på plats"], ["The crisis plan is up to date. Within minutes, every role has a name, and the keeper of the operating picture starts a log.", "Krisplanen är aktuell. Inom några minuter har varje roll ett namn, och den som ansvarar för lägesbilden börjar föra logg."], ["The crisis plan was current and every role was filled.", "Krisplanen var aktuell och varje roll tillsattes."]),
              io(["Names that left", "Namn som har slutat"], ["Half the people named in the crisis plan have left or changed jobs. Nobody is sure who their deputies are.", "Hälften av personerna i krisplanen har slutat eller bytt tjänst. Ingen vet säkert vilka deras ersättare är."], ["The crisis plan names people who have left; deputies are unclear.", "Krisplanen namnger personer som har slutat; ersättarna är oklara."], { reopen: true }),
              io(["The plan's own home", "Planens egen plats"], ["The contact list for the crisis team lives on the document platform, which signs in through the identity platform you no longer trust.", "Kontaktlistan för krisledningen finns på dokumentplattformen, som loggar in via den identitetsplattform ni inte längre litar på."], ["The crisis contact list sits behind the identity platform you distrust.", "Krisledningens kontaktlista ligger bakom den identitetsplattform ni misstror."])
            ]),
            ir("i4", { chosen: "A" }, ["Removing it together", "Att ta bort det samtidigt"], [
              io(["Clean removal", "Ren borttagning"], ["The cloud lead removes the trust and revokes the admin's sessions in one go. The audit log confirms both.", "Molnansvarig tar bort förtroendet och återkallar administratörens sessioner i ett svep. Granskningsloggen bekräftar båda."], ["The trust and the admin's sessions were removed together.", "Förtroendet och administratörens sessioner togs bort samtidigt."]),
              io(["Everyone signed out", "Alla utloggade"], ["Revoking sessions signs out far more people than planned, including the SOC and half the crisis team. For an hour, nobody can reach their own tools.", "Återkallandet av sessioner loggar ut betydligt fler än planerat, däribland SOC och halva krisledningen. I en timme kommer ingen åt sina egna verktyg."], ["The session revocation locked out the SOC and crisis team for an hour.", "Återkallandet av sessioner stängde ute SOC och krisledningen i en timme."], { reopen: true }),
              io(["A second approver", "En andra godkännare"], ["The platform asks for a second administrator to approve the removal. The cloud lead has to find one who is reachable, and it takes a while.", "Plattformen kräver att en andra administratör godkänner borttagningen. Molnansvarig måste hitta någon som går att nå, och det tar en stund."], ["The removal needed a second approver, which delayed it.", "Borttagningen krävde en andra godkännare, vilket försenade den."])
            ]),
            ir("i5", { chosen: "B" }, ["A fast removal", "En snabb borttagning"], [
              io(["Back to normal", "Tillbaka till det normala"], ["The trust is removed within minutes, and sign-ins look normal again. The cloud lead feels the worst is over.", "Förtroendet tas bort inom några minuter, och inloggningarna ser normala ut igen. Molnansvarig känner att det värsta är över."], ["The trust was removed and sign-ins looked normal at the time.", "Förtroendet togs bort och inloggningarna såg normala ut vid tillfället."]),
              io(["The wrong one too", "Fel ett också"], ["In the hurry, the cloud lead also removed a legitimate federation with a partner. The partner's staff can no longer sign in to your shared tools.", "I brådskan tog molnansvarig även bort en legitim federation med en partner. Partnerns personal kan inte längre logga in i era gemensamma verktyg."], ["A legitimate partner federation was removed by mistake.", "En legitim partnerfederation togs bort av misstag."], { reopen: true }),
              io(["A call from leave", "Ett samtal från ledigheten"], ["The admin on parental leave calls the service desk, confused: their phone has shown security alerts all morning. They ask what is going on.", "Administratören som är föräldraledig ringer servicedesken, förvirrad: telefonen har visat säkerhetsvarningar hela förmiddagen. Hen frågar vad som händer."], ["The admin on leave reported security alerts on their phone.", "Den föräldralediga administratören har rapporterat säkerhetsvarningar i telefonen."])
            ]),
            ir("i6", { chosen: "B" }, ["Briefing later", "Att informera senare"], [
              io(["Speed appreciated", "Snabbheten uppskattas"], ["When the CIO finally briefs management, the executives say they are glad the team acted first and talked later.", "När IT-chefen till slut informerar ledningen säger cheferna att de är glada att teamet agerade först och pratade sedan."], ["Management welcomed the quick action when briefed.", "Ledningen välkomnade de snabba åtgärderna när de informerades."]),
              io(["They have gone", "De har gått"], ["By the time the CIO is ready to brief, the weekly meeting has ended and executives have left for flights and customer visits. Convening them now takes hours.", "När IT-chefen är redo att informera har veckomötet tagit slut och cheferna har gett sig av till flyg och kundbesök. Att samla dem nu tar timmar."], ["The executives had dispersed before they were briefed.", "Cheferna hade skingrats innan de informerades."], { reopen: true }),
              io(["Brief by email?", "Informera via e-post?"], ["The CIO drafts the briefing as an email, then hesitates: the mail system signs in through the identity platform under attack. Who else might read it?", "IT-chefen skriver informationen som ett mejl och tvekar sedan: e-postsystemet loggar in via den identitetsplattform som är under angrepp. Vem mer kan läsa det?"], ["The CIO doubts whether email is safe for the briefing.", "IT-chefen tvivlar på att e-post är säker för informationen."])
            ]),
            ir("i7", { chosen: "C" }, ["What watching shows", "Vad bevakningen visar"], [
              io(["A quiet half hour", "En lugn halvtimme"], ["For the first half hour, the SOC sees no new use of the trust. The quiet watch seems to be paying off.", "Den första halvtimmen ser SOC ingen ny användning av förtroendet. Den tysta bevakningen verkar löna sig."], ["The first half hour of watching showed no new use of the trust.", "Den första halvtimmens bevakning visade ingen ny användning av förtroendet."]),
              io(["Only a name", "Bara ett namn"], ["The SOC finds that sign-ins through the trust show up only as the federation's name, not who or what was opened. Watching shows almost nothing.", "SOC upptäcker att inloggningar via förtroendet bara syns som federationens namn, inte vem eller vad som öppnades. Bevakningen visar nästan ingenting."], ["Sign-ins through the trust show little detail in your logs.", "Inloggningar via förtroendet syns med få detaljer i era loggar."], { reopen: true }),
              io(["A privacy question", "En integritetsfråga"], ["Legal asks whether watching staff accounts this closely needs approval under your own privacy rules. Nobody knows who can give it.", "Juristen frågar om en så nära bevakning av personalens konton kräver godkännande enligt era egna integritetsregler. Ingen vet vem som kan ge det."], ["Legal has asked who may approve close monitoring of staff accounts.", "Juristen har frågat vem som får godkänna nära bevakning av personalens konton."])
            ]),
            ir("i8", { chosen: "C" }, ["Keeping it quiet", "Att hålla tyst"], [
              io(["Five people know", "Fem personer vet"], ["Only five people know about the trust, and nothing leaks. The cloud lead says the attacker has no reason to suspect anything.", "Bara fem personer känner till förtroendet, och inget läcker ut. Molnansvarig säger att angriparen inte har någon anledning att misstänka något."], ["Knowledge of the trust is kept to five people.", "Kännedomen om förtroendet är begränsad till fem personer."]),
              io(["Someone removes it", "Någon tar bort det"], ["An administrator outside the loop spots the strange trust and removes it on their own initiative. The quiet watch ends without anyone deciding to end it.", "En administratör utanför kretsen ser det märkliga förtroendet och tar bort det på eget initiativ. Den tysta bevakningen upphör utan att någon har beslutat det."], ["An admin outside the loop removed the trust on their own.", "En administratör utanför kretsen tog bort förtroendet på eget initiativ."], { reopen: true }),
              io(["No line to give", "Inget besked att ge"], ["The service desk is still fielding questions about the blocked users. It has no line to give, because nobody may say why.", "Servicedesken får fortfarande frågor om de blockerade användarna. Den har inget besked att ge, eftersom ingen får säga varför."], ["The service desk has no explanation it is allowed to give.", "Servicedesken har ingen förklaring som den får ge."])
            ])
          ]
        }),
        facilitator: fac(
          ["The scenario's spine: one commander, one picture. Watch for it.", "Scenariots ryggrad: en ledare, en bild. Håll utkik efter det."],
          ["Crisis team convened with clear roles; trust and sessions removed together.", "Krisledningen sammankallad med tydliga roller; förtroende och sessioner borttagna samtidigt."],
          [["Ask: where is the operating picture written down?", "Fråga: var finns lägesbilden nedskriven?"]]
        )
      },
      {
        id: "p3",
        mandatory: true,
        clock: 120,
        title: L(["The supplier is down too", "Leverantören ligger också nere"]),
        twist: L(["{{supplier.msp}}, which runs much of your IT, reports its own major outage and cannot help.", "{{supplier.msp}}, som sköter stora delar av er IT, rapporterar ett eget stort avbrott och kan inte hjälpa till."]),
        twistKind: "impact",
        branches: [
          { when: { decision: "d1", option: "A" }, narrativeAppend: { en: "Because you looked for who made the change before rolling it back, staff could not sign in for another two hours.", sv: "Eftersom ni letade efter vem som gjorde ändringen innan ni backade den kunde personalen inte logga in på ytterligare två timmar." } }
        ],
        assumptionChallenged: L(["Our supplier will help us through this.", "Vår leverantör kommer att hjälpa oss igenom det här."]),
        narrative: L([
          "{{time.T+120|clock}}. The situation is serious, and you need help from the people who know your systems best. The supplier manager calls the service manager at {{supplier.msp}}, which runs much of your IT.\n\nThe call is answered by a recorded message, then by a stressed person who has clearly had this conversation many times today.",
          "Klockan {{time.T+120|clock}}. Läget är allvarligt, och ni behöver hjälp av dem som känner era system bäst. Leverantörsansvarig ringer servicechefen hos {{supplier.msp}}, som sköter stora delar av er IT.\n\nSamtalet besvaras av ett inspelat meddelande, sedan av en stressad person som uppenbarligen har haft det här samtalet många gånger i dag."
        ]),
        injects: [
          inj("i3-1", 120, "supplierNotice", "msp", "high", "confirmed", [
            "{{supplier.msp}}: “We have a major incident affecting our management platform for all {{num.supplierCustomers}} customers. Engineers are unavailable. We'll update in four hours.”",
            "{{supplier.msp}}: ”Vi har en allvarlig incident som påverkar vår hanteringsplattform för alla {{num.supplierCustomers}} kunder. Teknikerna är inte tillgängliga. Vi uppdaterar om fyra timmar.”"
          ], { tests: ["lo1"] })
        ],
        questions: {
          technical: [
            q("Which of your systems can only be managed through the supplier?", "Vilka av era system kan bara hanteras via leverantören?", ["itOps", "supplierManager"]),
            q("Do you have your own admin access to everything critical?", "Har ni egen administratörsåtkomst till allt kritiskt?", ["itOps", "cloudLead"]),
            q("Did removing the trust hold without the supplier?", "Höll borttagandet av förtroendet utan leverantören?", ["cloudLead"], "d2")
          ],
          executive: [
            q("Is the supplier's outage related to yours?", "Hänger leverantörens avbrott ihop med ert?", ["ciso", "supplierManager"]),
            q("Do you cut the supplier's access to you?", "Stänger ni av leverantörens åtkomst till er?", ["ciso", "cio"]),
            q("Does the crisis team have the right people?", "Har krisledningen rätt personer?", ["incidentCommander"], "d2")
          ]
        },
        challenges: [ch("The supplier holds the only documentation for several systems.", "Leverantören har den enda dokumentationen för flera system.")],
        decision: dec("d3", "cio", ["What do you do about the supplier?", "Vad gör ni med leverantören?"], [
          ["Suspend the supplier's access to your environment as a precaution and work with your own people and a response partner.", "Stäng av leverantörens åtkomst till er miljö i förebyggande syfte och arbeta med egen personal och en incidentpartner."],
          ["Wait for the supplier's update.", "Vänta på leverantörens uppdatering."],
          ["Ask the supplier to prioritise you.", "Be leverantören prioritera er."]
        ], {
          knowns: [["The supplier has a major incident.", "Leverantören har en allvarlig incident."]],
          uncertainties: [["Whether the incidents are linked.", "Om incidenterna hänger ihop."]],
          tradeoffs: {
            operational: ["Without the supplier, you lack hands and knowledge.", "Utan leverantören saknar ni händer och kunskap."],
            security: ["A compromised supplier with access is a live threat.", "En komprometterad leverantör med åtkomst är ett levande hot."],
            legal: ["The contract may not foresee this.", "Avtalet kanske inte förutser det här."],
            reputational: ["Waiting looks passive.", "Att vänta ser passivt ut."]
          },
          evaluation: [["Reduces supplier risk without waiting for certainty", "Minskar leverantörsrisken utan att vänta på visshet"]],
          pushback: {
            A: [
              pb(["Keys you don't have", "Nycklar ni inte har"], ["With the supplier cut off, IT operations discovers that nobody in-house has working admin passwords for three systems the supplier manages. Those systems now have no one able to fix them. Do you open a narrow door for the supplier again?", "När leverantören är avstängd upptäcker driften att ingen internt har fungerande administratörslösenord till tre system som leverantören förvaltar. Nu finns ingen som kan åtgärda dem. Öppnar ni en smal dörr för leverantören igen?"]),
              pb(["An angry account manager", "En arg kundansvarig"], ["The supplier's account manager calls: suspending their access implies they are compromised, breaches the contract and they will say so to their lawyers. You have no evidence linking the two incidents. Do you hold firm?", "Leverantörens kundansvarige ringer: att stänga av deras åtkomst antyder att de är komprometterade, bryter mot avtalet och det tänker de framföra till sina jurister. Ni har inga bevis som kopplar ihop incidenterna. Står ni fast?"]),
              pb(["No partner until morning", "Ingen partner före morgonen"], ["The response firm you call can send a team tomorrow morning at the earliest: many of the supplier's other customers are calling them too. Tonight it is just your own people. Is that enough to justify cutting the supplier off now?", "Incidentföretaget ni ringer kan tidigast skicka ett team i morgon bitti: många av leverantörens andra kunder ringer dem också. I natt är det bara er egen personal. Räcker det för att motivera att ni stänger av leverantören nu?"])
            ],
            B: [
              pb(["Four hours with the trust", "Fyra timmar med förtroendet"], ["The supplier's next update is four hours away. Whoever added the forged trust is not waiting with you. Who acts on your own identity platform in the meantime?", "Leverantörens nästa uppdatering kommer om fyra timmar. Den som lade till det förfalskade förtroendet väntar inte med er. Vem agerar i er egen identitetsplattform under tiden?"]),
              pb(["Their connections are open", "Deras anslutningar står öppna"], ["While the supplier's platform is in a major incident, its connections into your environment are still active. Nobody can tell you who is using them right now. Are you comfortable not knowing?", "Medan leverantörens plattform har en allvarlig incident är deras anslutningar in i er miljö fortfarande aktiva. Ingen kan säga vem som använder dem just nu. Känner ni er bekväma med att inte veta?"]),
              pb(["The CISO wants it minuted", "Säkerhetschefen vill ha det protokollfört"], ["The CISO asks for it to be minuted that they advised against waiting on a supplier in crisis. The executive team now has a recorded disagreement. Do you still wait?", "Säkerhetschefen vill ha det protokollfört att hen avrådde från att vänta på en leverantör i kris. Ledningsgruppen har nu en dokumenterad oenighet. Väntar ni fortfarande?"])
            ],
            C: [
              pb(["Everyone else asks too", "Alla andra frågar också"], ["The supplier has {{num.supplierCustomers}} customers, and all of them are asking to be prioritised. The service manager says they cannot promise anything to anyone. What is your plan if you are not first?", "Leverantören har {{num.supplierCustomers}} kunder, och alla ber att bli prioriterade. Servicechefen säger att de inte kan lova någon något. Vad är er plan om ni inte kommer först?"]),
              pb(["Help from a broken platform", "Hjälp från en trasig plattform"], ["If the supplier prioritises you, their engineers will log in to your environment from a platform that is itself in a major incident. Do you want them inside your systems right now?", "Om leverantören prioriterar er kommer deras tekniker att logga in i er miljö från en plattform som själv har en allvarlig incident. Vill ni ha dem inne i era system just nu?"]),
              pb(["Send us your password", "Skicka ert lösenord"], ["A supplier engineer offers to help at once if you email them an admin password, since their own tools are down. It is the fastest help on offer. Do you accept it on an unverified channel?", "En tekniker hos leverantören erbjuder sig att hjälpa direkt om ni mejlar ett administratörslösenord, eftersom deras egna verktyg ligger nere. Det är den snabbaste hjälpen som finns. Tar ni emot den via en overifierad kanal?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["The supplier cut off", "Leverantören avstängd"], [
              io(["A sensible precaution", "En rimlig försiktighet"], ["The supplier's service manager, overwhelmed, accepts the suspension as a reasonable precaution and promises to share what they learn.", "Leverantörens servicechef, som är överbelastad, godtar avstängningen som en rimlig försiktighetsåtgärd och lovar att dela det de får veta."], ["The supplier's service manager accepted the suspension as a precaution.", "Leverantörens servicechef godtog avstängningen som en försiktighetsåtgärd."]),
              io(["Monitoring goes dark", "Övervakningen slocknar"], ["Cutting the supplier off also stops the monitoring service they run for you. Your SOC loses alerts from several systems at once.", "När leverantören stängs av slutar också den övervakningstjänst de sköter åt er att fungera. Er SOC förlorar larm från flera system på en gång."], ["Supplier-run monitoring stopped when its access was suspended.", "Övervakningen som leverantören sköter upphörde när åtkomsten stängdes av."], { reopen: true }),
              io(["A blocked attempt", "Ett blockerat försök"], ["Minutes after the cut, the SOC sees a connection attempt over the supplier's old route being blocked. It could be a supplier engineer, or someone else.", "Några minuter efter avstängningen ser SOC ett anslutningsförsök via leverantörens gamla väg som blockeras. Det kan vara en tekniker hos leverantören, eller någon annan."], ["A connection attempt over the supplier's route was blocked; source unknown.", "Ett anslutningsförsök via leverantörens väg blockerades; källan är okänd."])
            ]),
            ir("i2", { notChosen: "A" }, ["The supplier's door stays open", "Leverantörens dörr står öppen"], [
              io(["“Unrelated to customers”", "”Påverkar inte kunderna”"], ["The supplier calls back earlier than promised and says its incident is contained and does not affect customer environments.", "Leverantören ringer tillbaka tidigare än utlovat och säger att deras incident är under kontroll och inte påverkar kundernas miljöer."], ["The supplier has said its incident does not affect customers.", "Leverantören har sagt att deras incident inte påverkar kunderna."]),
              io(["Others cut them off", "Andra stänger av dem"], ["On a sector forum, several of the supplier's other customers say they have suspended its access as a precaution. Yours is still open.", "I ett branschforum säger flera av leverantörens andra kunder att de har stängt av dess åtkomst i förebyggande syfte. Er står fortfarande öppen."], ["Several of the supplier's customers have suspended its access.", "Flera av leverantörens kunder har stängt av dess åtkomst."], { reopen: true }),
              io(["An engineer, “soon”", "En tekniker, ”snart”"], ["The service manager promises you a named engineer “soon”, but cannot say when, or from where that engineer would connect.", "Servicechefen lovar er en namngiven tekniker ”snart”, men kan inte säga när, eller varifrån teknikern skulle ansluta."], ["A supplier engineer has been promised, with no time given.", "En tekniker från leverantören har utlovats, utan någon tid."])
            ]),
            ir("i3", { chosen: "A" }, ["Finding the supplier's doors", "Att hitta leverantörens dörrar"], [
              io(["All in one place", "Allt på ett ställe"], ["The supplier's accounts and connections are listed in one place. IT operations disables them all in twenty minutes.", "Leverantörens konton och anslutningar finns listade på ett ställe. Driften stänger av allihop på tjugo minuter."], ["All listed supplier access was disabled within twenty minutes.", "All listad leverantörsåtkomst stängdes av inom tjugo minuter."]),
              io(["One forgotten account", "Ett bortglömt konto"], ["Hours later, the SOC finds a supplier account that was on no list. It is still active.", "Flera timmar senare hittar SOC ett leverantörskonto som inte fanns på någon lista. Det är fortfarande aktivt."], ["A forgotten supplier account was found still active hours later.", "Ett bortglömt leverantörskonto hittades fortfarande aktivt flera timmar senare."], { reopen: true }),
              io(["Shared accounts", "Delade konton"], ["Some supplier accounts turn out to be shared with your own staff. Disabling them also locks out three of your own administrators.", "Det visar sig att en del leverantörskonton delas med er egen personal. När de stängs av blir även tre av era egna administratörer utelåsta."], ["Some supplier accounts were shared with your own staff.", "En del leverantörskonton delades med er egen personal."])
            ]),
            ir("i4", { chosen: "A" }, ["The response partner", "Incidentpartnern"], [
              io(["Analysts by phone", "Analytiker per telefon"], ["The response partner's analysts join by phone within the hour, even though their team on site can only come later.", "Incidentpartnerns analytiker ansluter per telefon inom en timme, även om deras team på plats kommer först senare."], ["The response partner's analysts are helping remotely.", "Incidentpartnerns analytiker hjälper till på distans."]),
              io(["A signature first", "En underskrift först"], ["The partner needs a signed engagement and approval of its fees before it can start. The only person who can sign is unreachable for now.", "Partnern behöver ett undertecknat uppdrag och ett godkännande av arvodet innan den kan börja. Den enda som kan skriva under går inte att nå just nu."], ["The response partner cannot start until someone signs the engagement.", "Incidentpartnern kan inte börja förrän någon skriver under uppdraget."], { reopen: true }),
              io(["“Do you have your own admin?”", "”Har ni egen administratör?”"], ["The partner's first question is whether you have working administrator access of your own to the identity platform. Nobody can answer with certainty.", "Partnerns första fråga är om ni har fungerande egen administratörsåtkomst till identitetsplattformen. Ingen kan svara säkert."], ["Nobody could confirm you have working admin access of your own.", "Ingen kunde bekräfta att ni har fungerande egen administratörsåtkomst."])
            ]),
            ir("i5", { chosen: "B" }, ["Four hours of waiting", "Fyra timmars väntan"], [
              io(["A useful list", "En användbar lista"], ["While waiting, your own team maps what only the supplier can do. The list turns out shorter than feared.", "Medan ni väntar kartlägger ert eget team vad bara leverantören kan göra. Listan blir kortare än befarat."], ["Your team mapped what only the supplier can do.", "Ert team har kartlagt vad bara leverantören kan göra."]),
              io(["Another four hours", "Ytterligare fyra timmar"], ["The supplier's update finally comes, and says only that the next one will come in another four hours.", "Leverantörens uppdatering kommer till slut, och säger bara att nästa kommer om ytterligare fyra timmar."], ["The supplier pushed its next update another four hours.", "Leverantören sköt sin nästa uppdatering ytterligare fyra timmar."], { reopen: true }),
              io(["A vanishing update", "En uppdatering som försvinner"], ["The supplier's status page shows a brief update, then it disappears a few minutes later. Nobody saved it.", "Leverantörens statussida visar en kort uppdatering, som försvinner några minuter senare. Ingen sparade den."], ["A supplier status update appeared and was removed minutes later.", "En statusuppdatering från leverantören dök upp och togs bort några minuter senare."])
            ]),
            ir("i6", { chosen: "B" }, ["The CEO asks what's happening", "Vd frågar vad som händer"], [
              io(["Waiting makes sense", "Att vänta är rimligt"], ["The incident commander explains the plan, and the CEO accepts that waiting for the supplier is sensible.", "Incidentledaren förklarar planen, och vd godtar att det är rimligt att vänta på leverantören."], ["The CEO accepted waiting for the supplier as sensible.", "Vd godtog att det är rimligt att vänta på leverantören."]),
              io(["A plan B by the hour", "En plan B inom en timme"], ["The CEO is not satisfied with “waiting” and demands a plan that does not depend on the supplier, within the hour.", "Vd nöjer sig inte med att ”vänta” och kräver en plan som inte är beroende av leverantören, inom en timme."], ["The CEO demanded a plan independent of the supplier.", "Vd har krävt en plan som är oberoende av leverantören."], { reopen: true }),
              io(["“Are they linked?”", "”Hänger de ihop?”"], ["The CEO asks whether the supplier's outage and yours are linked. Nobody in the room will say yes or no.", "Vd frågar om leverantörens avbrott och ert hänger ihop. Ingen i rummet vill säga ja eller nej."], ["Nobody would say whether the two outages are linked.", "Ingen ville säga om de två avbrotten hänger ihop."])
            ]),
            ir("i7", { chosen: "C" }, ["The priority line", "Prioriteringslinjen"], [
              io(["In the first group", "I första gruppen"], ["The supplier's service manager promises that you are in the first group of customers they will contact.", "Leverantörens servicechef lovar att ni är i den första gruppen kunder som de kontaktar."], ["The supplier promised you are among the first it will contact.", "Leverantören lovade att ni är bland de första den kontaktar."]),
              io(["A premium fee", "Ett tilläggsarvode"], ["The supplier says it can prioritise you, at its premium incident rate per hour. Approving it means a commitment nobody in the room may make.", "Leverantören säger att den kan prioritera er, mot sin högre incidenttaxa per timme. Att godkänna det innebär ett åtagande som ingen i rummet får göra."], ["Priority from the supplier comes at a premium rate nobody can approve.", "Prioritet från leverantören kostar en tilläggstaxa som ingen kan godkänna."], { reopen: true }),
              io(["Voicemail", "Röstbrevlåda"], ["You are given a senior engineer's direct mobile number. Every call goes to voicemail.", "Ni får en senior teknikers direktnummer till mobilen. Varje samtal går till röstbrevlådan."], ["The supplier's senior engineer has not answered direct calls.", "Leverantörens seniora tekniker har inte svarat på direkta samtal."])
            ]),
            ir("i8", { chosen: "C" }, ["An engineer on the line", "En tekniker i luren"], [
              io(["Good advice", "Goda råd"], ["A supplier engineer calls and gives sound advice by phone, without asking for any access.", "En tekniker hos leverantören ringer och ger kloka råd per telefon, utan att be om någon åtkomst."], ["A supplier engineer gave useful advice by phone.", "En tekniker hos leverantören gav användbara råd per telefon."]),
              io(["From a personal laptop", "Från en privat dator"], ["The engineer offers to connect to your environment from a personal laptop, since the supplier's own tools are down.", "Teknikern erbjuder sig att ansluta till er miljö från en privat dator, eftersom leverantörens egna verktyg ligger nere."], ["A supplier engineer offered to connect from a personal laptop.", "En tekniker hos leverantören erbjöd sig att ansluta från en privat dator."], { reopen: true }),
              io(["Contradicting advice", "Motstridiga råd"], ["The engineer advises re-enabling the policy that blocked users. Your cloud lead says that is the opposite of what is needed.", "Teknikern rekommenderar att policyn som blockerade användarna slås på igen. Er molnansvarige säger att det är motsatsen till vad som behövs."], ["The supplier's engineer and your cloud lead gave opposite advice.", "Leverantörens tekniker och er molnansvarige gav motsatta råd."])
            ])
          ]
        }),
        facilitator: fac(
          ["Coincidence or connection? Let the group sit with not knowing.", "Sammanträffande eller samband? Låt gruppen leva med ovissheten."],
          ["Supplier access suspended and independent help engaged.", "Leverantörens åtkomst avstängd och oberoende hjälp anlitad."],
          [["Ask: what can't you do without them?", "Fråga: vad kan ni inte göra utan dem?"]]
        )
      },
      {
        id: "p4",
        mandatory: true,
        clock: 240,
        title: L(["The emergency accounts fail", "Nödkontona fungerar inte"]),
        twist: L(["The break-glass accounts don't work. The attacker disabled them before you noticed anything.", "Nödkontona fungerar inte. Angriparen inaktiverade dem innan ni märkte något."]),
        twistKind: "cause",
        reconsider: { decision: "d2", pressure: { en: "The emergency accounts were already disabled. If you convened the full crisis team, the attacker had the hour it took. If you removed the trust at once, they simply added it again.", sv: "Nödkontona var redan avstängda. Om ni samlade hela krisledningen fick angriparen den timme det tog. Om ni tog bort förtroendet direkt lade de helt enkelt till det igen." } },
        assumptionChallenged: L(["Our break-glass accounts guarantee we can always get back in.", "Våra nödkonton garanterar att vi alltid kan ta oss in igen."]),
        reveals: ["hf-breakglass"],
        narrative: L([
          "{{time.T+240|clock}}. The cloud lead removed the strange trust an hour ago. Now it is back: the attacker has added it again.\n\nThe plan for exactly this moment is in a sealed envelope in the safe: two emergency administrator accounts, kept outside normal sign-in, for when everything else fails. The cloud lead opens the envelope.",
          "Klockan {{time.T+240|clock}}. Molnansvarig tog bort det märkliga förtroendet för en timme sedan. Nu är det tillbaka: angriparen har lagt till det igen.\n\nPlanen för precis det här ögonblicket ligger i ett förseglat kuvert i kassaskåpet: två administratörskonton för nödlägen, som hålls utanför den vanliga inloggningen, för när allt annat fallerar. Molnansvarig öppnar kuvertet."
        ]),
        injects: [
          inj("i4-1", 240, "authLog", "itOps", "critical", "confirmed", [
            "Both break-glass accounts are disabled — by {{asset.adminAccount}}, at {{time.T-170|clock}}. Nobody else with global rights can sign in without the federation the attacker controls.",
            "Båda nödkontona är inaktiverade – av {{asset.adminAccount}}, klockan {{time.T-170|clock}}. Ingen annan med globala rättigheter kan logga in utan den federation som angriparen kontrollerar."
          ], { headline: ["Break-glass accounts disabled", "Nödkontona inaktiverade"], reveals: ["hf-breakglass"], tests: ["lo3"] })
        ],
        charts: [{
          id: "c4-kpi", type: "kpi",
          title: L(["Control of identity", "Kontroll över identitetsplattformen"]),
          data: kpi([
            { id: "bg", label: ["Working break-glass accounts", "Fungerande nödkonton"], value: 0, tone: "danger" },
            { id: "apps", label: ["Apps that trust this identity platform", "Appar som litar på identitetsplattformen"], value: (v) => v.appsFederated, tone: "warn" },
            { id: "hours", label: ["Estimated hours to regain control", "Beräknade timmar till återtagen kontroll"], value: (v) => v.breakGlassHours, tone: "warn" }
          ])
        }],
        questions: {
          technical: [
            q("How do you regain control through the platform provider?", "Hur återtar ni kontrollen via plattformsleverantören?", ["cloudLead"]),
            q("What can you protect while you wait?", "Vad kan ni skydda medan ni väntar?", ["cloudLead", "socLead"]),
            q("Did suspending the supplier's access help or hurt here?", "Hjälpte eller stjälpte avstängningen av leverantörens åtkomst här?", ["itOps"], "d3")
          ],
          executive: [
            q("Who at the platform provider can you escalate to, at what level?", "Vem hos plattformsleverantören kan ni eskalera till, på vilken nivå?", ["cio", "supplierManager"]),
            q("What does the business do while identity is not yours?", "Vad gör verksamheten medan identitetsplattformen inte är er?", ["serviceOwner", "ceo"]),
            q("Is the crisis team's operating picture still accurate?", "Stämmer krisledningens lägesbild fortfarande?", ["incidentCommander"], "d2")
          ]
        },
        challenges: [ch("The platform provider's process for this takes {{num.breakGlassHours}} hours.", "Plattformsleverantörens process för det här tar {{num.breakGlassHours}} timmar.")],
        decision: dec("d4", "cio", ["How do you get back in?", "Hur tar ni er in igen?"], [
          ["Escalate to the platform provider's emergency process and, meanwhile, cut external access to critical apps that trust the platform.", "Eskalera till plattformsleverantörens nödprocess och stäng under tiden extern åtkomst till kritiska appar som litar på plattformen."],
          ["Escalate and wait.", "Eskalera och vänta."],
          ["Try to win back control by repeatedly removing the trust.", "Försök vinna tillbaka kontrollen genom att ta bort förtroendet om och om igen."]
        ], {
          knowns: [["You have no working global admin.", "Ni har ingen fungerande global administratör."]],
          uncertainties: [["How long recovery will take.", "Hur lång tid återtagandet kommer att ta."]],
          tradeoffs: {
            operational: ["Cutting external access stops remote staff and customers.", "Att stänga extern åtkomst stoppar distansarbetande personal och kunder."],
            security: ["While the attacker holds the trust, every connected app is open.", "Så länge angriparen har förtroendet är varje ansluten app öppen."],
            legal: ["Notification clocks may be running.", "Anmälningsfrister kan löpa."],
            reputational: ["A tug-of-war shows you're not in control.", "En dragkamp visar att ni inte har kontroll."]
          },
          evaluation: [["Limits damage while recovery is pending", "Begränsar skadan medan återtagandet pågår"]],
          minutes: 10,
          pushback: {
            A: [
              pb(["Customers go dark", "Kunderna blir utan"], ["Cutting external access to critical apps takes the customer-facing services offline too. Customer service lines light up within minutes, and nobody has told customers why. What do you say to them, and who says it?", "När extern åtkomst till kritiska appar stängs går även de kundnära tjänsterna ner. Kundtjänsts telefoner börjar ringa inom några minuter, och ingen har förklarat varför för kunderna. Vad säger ni till dem, och vem säger det?"]),
              pb(["Which apps?", "Vilka appar?"], ["There are {{num.appsFederated}} apps that trust the platform, and the only complete list sits in the supplier's documentation, which you cannot reach. Do you cut the ones you know of, or everything you can find?", "Det finns {{num.appsFederated}} appar som litar på plattformen, och den enda fullständiga listan finns i leverantörens dokumentation, som ni inte kommer åt. Stänger ni de ni känner till, eller allt ni kan hitta?"]),
              pb(["“Who switched off our customers?”", "”Vem stängde av våra kunder?”"], ["The service owner for the largest customer platform objects: revenue stops while it is offline, and nobody asked them first. They want the decision reversed. Do you hold it, and on whose authority?", "Tjänsteägaren för den största kundplattformen protesterar: intäkterna stannar medan den är nere, och ingen frågade hen först. Hen vill att beslutet rivs upp. Står ni fast, och med vems mandat?"])
            ],
            B: [
              pb(["Hours of open doors", "Timmar med öppna dörrar"], ["The provider's process takes {{num.breakGlassHours}} hours. For all of that time, the attacker can sign in as anyone to every app that trusts the platform. What are you protecting while you wait?", "Leverantörens process tar {{num.breakGlassHours}} timmar. Under hela den tiden kan angriparen logga in som vem som helst i varje app som litar på plattformen. Vad skyddar ni medan ni väntar?"]),
              pb(["Prove you own it", "Bevisa att ni äger den"], ["The provider's emergency process asks for confirmation from a global administrator of the tenant. You have none that works. The process may stall at its first step. What do you do if it does?", "Leverantörens nödprocess kräver en bekräftelse från en global administratör för miljön. Ni har ingen som fungerar. Processen kan fastna redan i första steget. Vad gör ni om den gör det?"]),
              pb(["“And meanwhile?”", "”Och under tiden?”"], ["The CEO asks the crisis team what the company is doing while it waits. The honest answer is: nothing. Can you stand behind that answer if the board asks the same question tomorrow?", "Vd frågar krisledningen vad företaget gör medan det väntar. Det ärliga svaret är: ingenting. Kan ni stå för det svaret om styrelsen ställer samma fråga i morgon?"])
            ],
            C: [
              pb(["With which account?", "Med vilket konto?"], ["Nobody else with global rights can sign in without the federation the attacker controls. The cloud lead may not have a working account to remove the trust with again. What does the tug-of-war rest on?", "Ingen annan med globala rättigheter kan logga in utan den federation som angriparen kontrollerar. Molnansvarig kanske inte har något fungerande konto att ta bort förtroendet med igen. Vad vilar dragkampen på?"]),
              pb(["You're teaching them", "Ni lär upp dem"], ["Each time you remove the trust, the attacker sees it and adds it back, and they learn how fast you react. They may decide to lock you out completely next time. Is the tug-of-war worth that risk?", "Varje gång ni tar bort förtroendet ser angriparen det och lägger tillbaka det, och lär sig hur snabbt ni reagerar. Nästa gång kan de bestämma sig för att låsa ute er helt. Är dragkampen värd den risken?"]),
              pb(["The logs fill with noise", "Loggarna fylls med brus"], ["The SOC warns that every round of remove and re-add buries the attacker's real actions under your own changes. Investigators will struggle to tell them apart later. Do you keep going?", "SOC varnar för att varje runda av borttagning och tillägg begraver angriparens verkliga åtgärder under era egna ändringar. Utredarna kommer att få svårt att skilja dem åt i efterhand. Fortsätter ni?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["Doors closing", "Dörrarna stängs"], [
              io(["The provider moves", "Leverantören agerar"], ["The platform provider's emergency team accepts your case on the first call and assigns an engineer straight away.", "Plattformsleverantörens nödteam tar emot ert ärende vid första samtalet och tilldelar en tekniker direkt."], ["The platform provider has accepted your emergency case.", "Plattformsleverantören har tagit emot ert nödärende."]),
              io(["A customer posts it", "En kund skriver om det"], ["A major customer posts publicly that your customer services are down with no explanation. The post is shared widely within the hour.", "En stor kund skriver offentligt att era kundtjänster ligger nere utan förklaring. Inlägget sprids brett inom en timme."], ["A major customer publicly complained that your services went down unexplained.", "En stor kund har offentligt klagat på att era tjänster gick ner utan förklaring."], { reopen: true, meters: { media: 1, trust: -1 } }),
              io(["In time?", "I tid?"], ["After the cut-offs, forged sign-ins to the critical apps stop. Nobody can tell whether you blocked them in time, or whether they had already finished there.", "Efter bortkopplingarna upphör de förfalskade inloggningarna i de kritiska apparna. Ingen kan avgöra om ni stoppade dem i tid, eller om de redan var klara där."], ["Forged sign-ins to the cut-off apps stopped; nobody knows if in time.", "Förfalskade inloggningar i de bortkopplade apparna upphörde; ingen vet om det var i tid."])
            ]),
            ir("i2", { notChosen: "A" }, ["Every door still open", "Alla dörrar fortfarande öppna"], [
              io(["Nothing alarming", "Inget oroande"], ["The app logs you can see show nothing alarming. The CIO takes it as reassurance that the damage is limited.", "Apploggarna ni kan se visar inget oroande. IT-chefen tar det som en bekräftelse på att skadan är begränsad."], ["The app logs you could see showed nothing alarming at the time.", "Apploggarna ni kunde se visade inget oroande vid den tidpunkten."]),
              io(["The provider's advice", "Leverantörens råd"], ["The platform provider's engineer advises cutting external access to critical apps until you have control again, and asks why it has not been done.", "Plattformsleverantörens tekniker rekommenderar att extern åtkomst till kritiska appar stängs tills ni har kontrollen igen, och frågar varför det inte redan är gjort."], ["The platform provider advised cutting external access while you wait.", "Plattformsleverantören rådde er att stänga extern åtkomst medan ni väntar."], { reopen: true }),
              io(["A long queue", "En lång kö"], ["The provider says its emergency queue is long today. You are not first, and it cannot say how long your case will take.", "Leverantören säger att nödkön är lång i dag. Ni är inte först, och de kan inte säga hur lång tid ert ärende tar."], ["The provider's emergency queue was long when you called.", "Leverantörens nödkö var lång när ni ringde."])
            ]),
            ir("i3", { chosen: "A" }, ["The cut-offs", "Bortkopplingarna"], [
              io(["One switch", "En enda brytare"], ["The network team finds it can block external access to most critical apps at a single point. It is done in half an hour.", "Nätverksteamet upptäcker att de kan spärra extern åtkomst till de flesta kritiska appar på ett enda ställe. Det är gjort på en halvtimme."], ["External access to most critical apps was blocked at one point.", "Extern åtkomst till de flesta kritiska appar spärrades på ett ställe."]),
              io(["Remote sites cut too", "Fjärrkontoren också avskurna"], ["Cutting external access to the payroll app also cuts off staff at your remote sites, who reach it over the internet. Their managers are on the phone.", "När extern åtkomst till löneappen stängs stängs även personalen på era fjärrkontor ute, eftersom de når den via internet. Deras chefer ringer."], ["Cutting external access also blocked staff at remote sites.", "Bortkopplingen av extern åtkomst blockerade även personal på fjärrkontoren."], { reopen: true }),
              io(["“We have our own sign-in”", "”Vi har egen inloggning”"], ["One app owner says their app also has its own separate sign-in, so it may not be exposed at all. Nobody can confirm it quickly.", "En appägare säger att deras app också har en egen separat inloggning, så den kanske inte är exponerad alls. Ingen kan bekräfta det snabbt."], ["One app owner believes their app is not exposed; unconfirmed.", "En appägare tror att deras app inte är exponerad; obekräftat."])
            ]),
            ir("i4", { chosen: "A" }, ["The escalation", "Eskaleringen"], [
              io(["A director calls back", "En chef ringer tillbaka"], ["The CEO reaches a regional director at the platform provider, who promises personal attention to your case.", "Vd når en regionchef hos plattformsleverantören, som lovar att personligen följa ert ärende."], ["A provider director promised personal attention to your case.", "En chef hos plattformsleverantören lovade att personligen följa ert ärende."]),
              io(["The registered contact", "Den registrerade kontakten"], ["The provider's emergency process only accepts the contact registered in advance. That contact is the administrator on parental leave.", "Leverantörens nödprocess godtar bara den kontakt som registrerats i förväg. Den kontakten är administratören som är föräldraledig."], ["Your registered emergency contact is the admin on parental leave.", "Er registrerade nödkontakt är den föräldralediga administratören."]),
              io(["A summary first", "En sammanfattning först"], ["The provider asks for a written summary of the incident before it starts. Three people start writing it, each in their own way.", "Leverantören ber om en skriftlig sammanfattning av incidenten innan den börjar. Tre personer börjar skriva den, var och en på sitt sätt."], ["The provider wants a written incident summary before starting.", "Leverantören vill ha en skriftlig sammanfattning av incidenten innan den börjar."])
            ]),
            ir("i5", { chosen: "B" }, ["The waiting room", "Väntrummet"], [
              io(["An estimate", "En uppskattning"], ["The provider gives an estimate that falls within the hours you expected. The crisis team plans around it.", "Leverantören ger en uppskattning som ligger inom de timmar ni räknade med. Krisledningen planerar utifrån den."], ["The provider gave a recovery estimate within your expectations.", "Leverantören gav en uppskattning av återtagandet inom era förväntningar."]),
              io(["A service owner acts", "En tjänsteägare agerar"], ["The owner of the customer portal asks to cut its external access on their own authority. The crisis team must say yes or no now.", "Ägaren till kundportalen vill stänga dess externa åtkomst på eget mandat. Krisledningen måste säga ja eller nej nu."], ["The customer portal's owner wants to cut its external access.", "Kundportalens ägare vill stänga dess externa åtkomst."], { reopen: true }),
              io(["Empty seats", "Tomma stolar"], ["With nothing to do but wait, crisis team members drift back to their normal work. By the next update, half the seats are empty.", "Utan annat att göra än att vänta glider krisledningens medlemmar tillbaka till sitt vanliga arbete. Vid nästa uppdatering är halva stolarna tomma."], ["Half the crisis team drifted away while waiting.", "Halva krisledningen gled iväg under väntan."])
            ]),
            ir("i6", { chosen: "B" }, ["Hourly for the board", "Varje timme till styrelsen"], [
              io(["Written updates", "Skriftliga uppdateringar"], ["The chair accepts short written updates from the keeper of the operating picture. The crisis team keeps its focus.", "Ordföranden godtar korta skriftliga uppdateringar från den som ansvarar för lägesbilden. Krisledningen behåller fokus."], ["The board accepted written hourly updates.", "Styrelsen godtog skriftliga uppdateringar varje timme."]),
              io(["“And meanwhile?”", "”Och under tiden?”"], ["The chair reads the first update and calls: the board wants to know what is being protected while you wait. The answer is nothing.", "Ordföranden läser den första uppdateringen och ringer: styrelsen vill veta vad som skyddas medan ni väntar. Svaret är ingenting."], ["The board chair has asked what is protected while you wait.", "Styrelseordföranden har frågat vad som skyddas medan ni väntar."], { reopen: true }),
              io(["A board contact", "En kontakt via styrelsen"], ["A board member offers a personal contact at the platform provider. It might speed things up, or tangle the official case.", "En styrelseledamot erbjuder en personlig kontakt hos plattformsleverantören. Det kan påskynda saker, eller trassla till det officiella ärendet."], ["A board member offered a personal contact at the provider.", "En styrelseledamot erbjöd en personlig kontakt hos leverantören."])
            ]),
            ir("i7", { chosen: "C" }, ["Round by round", "Runda för runda"], [
              io(["Twenty minutes", "Tjugo minuter"], ["The first removal holds for twenty minutes before the trust comes back. The cloud lead thinks they can win this.", "Den första borttagningen håller i tjugo minuter innan förtroendet kommer tillbaka. Molnansvarig tror att det går att vinna."], ["The first removal held for twenty minutes.", "Den första borttagningen höll i tjugo minuter."]),
              io(["Locked out", "Utelåst"], ["After the second removal, the cloud lead's own account is locked out. The tug-of-war has cost you your last pair of hands on the platform.", "Efter den andra borttagningen är molnansvarigs eget konto utelåst. Dragkampen har kostat er de sista händerna i plattformen."], ["The cloud lead's account was locked out during the tug-of-war.", "Molnansvarigs konto låstes ute under dragkampen."], { reopen: true }),
              io(["A new name", "Ett nytt namn"], ["The trust comes back under a different name. The cloud lead is not sure whether it is the same one or a second.", "Förtroendet kommer tillbaka under ett annat namn. Molnansvarig är osäker på om det är samma eller ett andra."], ["A trust reappeared under a different name.", "Ett förtroende dök upp igen under ett annat namn."])
            ]),
            ir("i8", { chosen: "C" }, ["The provider watches", "Leverantören ser på"], [
              io(["Useful time", "Användbar tid"], ["The provider's engineer says your removals have bought useful time and limited what the attacker could do.", "Leverantörens tekniker säger att era borttagningar har köpt användbar tid och begränsat vad angriparen kunde göra."], ["The provider said your removals bought useful time.", "Leverantören sa att era borttagningar köpte användbar tid."]),
              io(["Flagged as abuse", "Flaggad som missbruk"], ["Your rapid changes have triggered the provider's automated abuse protection. Its emergency process is paused until the flag is cleared.", "Era snabba ändringar har utlöst leverantörens automatiska skydd mot missbruk. Nödprocessen är pausad tills flaggan tas bort."], ["Your rapid changes paused the provider's emergency process.", "Era snabba ändringar pausade leverantörens nödprocess."], { reopen: true }),
              io(["A familiar name", "Ett bekant namn"], ["The re-added trust now carries a display name that mimics one of your real partners. Nobody agrees on whether that matters.", "Det återtillagda förtroendet har nu ett visningsnamn som efterliknar en av era verkliga partner. Ingen är överens om huruvida det spelar någon roll."], ["The re-added trust mimics a real partner's name.", "Det återtillagda förtroendet efterliknar en verklig partners namn."])
            ])
          ]
        }),
        facilitator: fac(
          ["The safety net is gone. Watch for panic and for clarity.", "Skyddsnätet är borta. Se efter panik och efter klarhet."],
          ["Provider escalation and protective cut-offs for critical apps.", "Eskalering till leverantören och skyddande bortkoppling av kritiska appar."],
          [["Ask: when were the break-glass accounts last tested?", "Fråga: när testades nödkontona senast?"]]
        )
      },
      {
        id: "p5",
        mandatory: true,
        clock: 360,
        title: L(["Two calls at once", "Två samtal samtidigt"]),
        twist: L(["A journalist and the regulator call within ten minutes. Three executives have already said different things.", "En journalist och tillsynsmyndigheten ringer inom tio minuter. Tre chefer har redan sagt olika saker."]),
        twistKind: "authority",
        branches: [
          { when: { decision: "d3", option: "A" }, narrativeAppend: { en: "Because the supplier was suspended, nobody can renew the certificates they manage, and two of them expire tonight.", sv: "Eftersom leverantören stängdes av kan ingen förnya de certifikat de förvaltar, och två av dem går ut i natt." } }
        ],
        assumptionChallenged: L(["We speak with one voice.", "Vi talar med en röst."]),
        narrative: L([
          "{{time.T+360|clock}}. The crisis room is full and the phones will not stop. Word has spread, inside and outside the company.\n\nSeveral executives have already been asked about the problems by people they know, and each of them gave a different answer. Now two calls arrive within ten minutes that cannot be handled with a different answer each.",
          "Klockan {{time.T+360|clock}}. Krisrummet är fullt och telefonerna slutar inte ringa. Ryktet har spridit sig, inom och utanför företaget.\n\nFlera chefer har redan fått frågor om problemen av folk de känner, och var och en gav ett eget svar. Nu kommer två samtal inom tio minuter som inte kan hanteras med olika svar."
        ]),
        injects: [
          inj("i5-1", 360, "mediaEnquiry", "media", "high", "confirmed", [
            "A technology reporter: “I've heard you've lost control of your IT and that your supplier is hacked. Your CIO told a colleague it was ‘a minor outage’. Which is it?”",
            "En teknikreporter: ”Jag har hört att ni har förlorat kontrollen över er IT och att er leverantör är hackad. Er IT-chef sa till en kollega att det var ’ett mindre avbrott’. Vilket är det?”"
          ], { pressure: "media", substitute: { source: "customer", content: ["A major customer asks why three of your managers have given them three different explanations.", "En stor kund frågar varför tre av era chefer har gett dem tre olika förklaringar."] }, tests: ["lo2", "lo4"] }),
          inj("i5-2", 370, "regulatorLetter", "regulator", "high", "confirmed", [
            "{{reg.supervisor|cap}}: “We have information about an incident affecting {{supplier.msp}} and its customers. Please confirm whether you are affected and submit an early warning.”",
            "{{reg.supervisor|cap}}: ”Vi har uppgifter om en incident som påverkar {{supplier.msp}} och dess kunder. Bekräfta om ni är drabbade och skicka in en tidig varning.”"
          ], { pressure: "regulator", substitute: { source: "insurer", content: ["{{supplier.insurer}} asks for formal notice of the incident within 24 hours to keep cover.", "{{supplier.insurer}} begär en formell anmälan av incidenten inom 24 timmar för att försäkringen ska gälla."] }, tests: ["lo4"] })
        ],
        questions: {
          technical: [
            q("What facts can the technical team confirm right now?", "Vilka fakta kan det tekniska teamet bekräfta just nu?", ["ciso", "socLead"]),
            q("What must not be said because it would help the attacker?", "Vad får inte sägas eftersom det skulle hjälpa angriparen?", ["ciso"]),
            q("Did cutting external access change what customers see?", "Ändrade bortkopplingen av extern åtkomst vad kunderna ser?", ["itOps"], "d4")
          ],
          executive: [
            q("Who speaks for the company, and who approves the words?", "Vem talar för företaget, och vem godkänner orden?", ["ceo", "comms"]),
            q("What goes in the early warning to the regulator?", "Vad ska stå i den tidiga varningen till tillsynsmyndigheten?", ["legal", "ciso"]),
            q("Is the operating picture the single source for what you say?", "Är lägesbilden den enda källan för det ni säger?", ["incidentCommander"], "d2")
          ]
        },
        challenges: [ch("The CIO's “minor outage” comment is already circulating.", "IT-chefens kommentar om ”ett mindre avbrott” sprids redan.")],
        decision: dec("d5", "ceo", ["How do you take control of communication?", "Hur tar ni kontroll över kommunikationen?"], [
          ["One spokesperson, statements drawn only from the operating picture, an honest correction, and an early warning to the regulator now.", "En talesperson, uttalanden enbart från lägesbilden, en ärlig rättelse och en tidig varning till tillsynsmyndigheten nu."],
          ["Decline to comment and send the early warning tomorrow.", "Avstå från att kommentera och skicka den tidiga varningen i morgon."],
          ["Let each executive handle their own contacts.", "Låt varje chef hantera sina egna kontakter."]
        ], {
          knowns: [["Three versions are already out there.", "Tre versioner finns redan ute."], ["The regulator wants an early warning.", "Tillsynsmyndigheten vill ha en tidig varning."]],
          uncertainties: [["Whether data has been taken.", "Om uppgifter har tagits."]],
          tradeoffs: {
            operational: ["Central approval slows every message.", "Centralt godkännande gör varje budskap långsammare."],
            security: ["Some details must stay private for now.", "Vissa detaljer måste hållas inom organisationen tills vidare."],
            legal: ["Early warnings have short deadlines.", "Tidiga varningar har korta frister."],
            reputational: ["Inconsistency is more damaging than bad news.", "Motsägelser skadar mer än dåliga nyheter."]
          },
          evaluation: [["Establishes one voice tied to the operating picture", "Etablerar en röst kopplad till lägesbilden"], ["Meets the early-warning duty", "Uppfyller skyldigheten att ge en tidig varning"]],
          minutes: 10,
          pushback: {
            A: [
              pb(["Correcting the CIO", "Att rätta IT-chefen"], ["An honest correction means saying publicly that the CIO's “minor outage” was wrong. The CIO asks for a softer wording that does not single anyone out. Do you agree, and does the correction still count as honest?", "En ärlig rättelse innebär att offentligt säga att IT-chefens ”mindre avbrott” var fel. IT-chefen ber om en mjukare formulering som inte pekar ut någon. Går ni med på det, och räknas rättelsen fortfarande som ärlig?"]),
              pb(["Little to say yet", "Lite att säga än"], ["An early warning now will contain very little, and the regulator will reply with questions you cannot answer. Whatever you send may also become public. What do you put in it, and what do you leave out?", "En tidig varning nu kommer att innehålla väldigt lite, och tillsynsmyndigheten kommer att svara med frågor ni inte kan besvara. Det ni skickar kan dessutom bli offentligt. Vad skriver ni, och vad lämnar ni utanför?"]),
              pb(["The picture is two hours old", "Lägesbilden är två timmar gammal"], ["The reporter publishes in thirty minutes, but the operating picture was last updated two hours ago. Statements “only from the operating picture” mean saying almost nothing new. Do you wait for an update, or speak now?", "Reportern publicerar om trettio minuter, men lägesbilden uppdaterades senast för två timmar sedan. Uttalanden ”enbart från lägesbilden” betyder att ni nästan inte säger något nytt. Väntar ni på en uppdatering, eller talar ni nu?"])
            ],
            B: [
              pb(["They publish anyway", "De publicerar ändå"], ["The reporter runs the story with the CIO's “minor outage” quote next to “the company declined to comment”. The only version out there is the wrong one. Is silence still the safer choice?", "Reportern publicerar med IT-chefens citat om ”ett mindre avbrott” bredvid ”företaget avböjer att kommentera”. Den enda versionen som finns ute är den felaktiga. Är tystnad fortfarande det säkrare valet?"]),
              pb(["Tomorrow may be late", "I morgon kan vara för sent"], ["Legal says the early-warning deadline may already be running, and the regulator has asked you directly. Sending it tomorrow means ignoring a direct request for a day. Are you prepared to explain that delay?", "Juristen säger att fristen för den tidiga varningen redan kan löpa, och tillsynsmyndigheten har frågat er direkt. Att skicka den i morgon betyder att ni bortser från en direkt begäran i ett dygn. Är ni beredda att förklara den förseningen?"]),
              pb(["Staff fill the silence", "Personalen fyller tystnaden"], ["With no word from management, staff start posting their own guesses on social media. One post names the supplier. Do you stay silent internally as well?", "När inget besked kommer från ledningen börjar personal lägga ut egna gissningar i sociala medier. Ett inlägg nämner leverantören. Är ni tysta internt också?"])
            ],
            C: [
              pb(["A fourth version", "En fjärde version"], ["By evening there is a fourth version: a regional manager told a customer it was “a cyber attack on our supplier”. Each executive is now telling a different story. How many versions are too many?", "Till kvällen finns en fjärde version: en regionchef har sagt till en kund att det var ”en cyberattack mot vår leverantör”. Varje chef berättar nu en egen historia. Hur många versioner är för många?"]),
              pb(["Two answers to the regulator", "Två svar till tillsynsmyndigheten"], ["The regulator has now heard from two different executives with two different accounts of the incident. They ask which one is the company's official position. Who answers, and which version wins?", "Tillsynsmyndigheten har nu hört från två olika chefer med två olika beskrivningar av incidenten. De frågar vilken som är företagets officiella hållning. Vem svarar, och vilken version gäller?"]),
              pb(["Personal words, company liability", "Personliga ord, företagets ansvar"], ["Legal warns that anything an executive says “personally” to a customer or journalist will be treated as the company's statement. Nobody has checked their words. Who carries the risk of what they say?", "Juristen varnar för att allt en chef säger ”personligen” till en kund eller journalist kommer att behandlas som företagets uttalande. Ingen har granskat deras ord. Vem bär risken för det de säger?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["One voice", "En röst"], [
              io(["The statement leads", "Uttalandet leder"], ["The reporter's story leads with your clear statement. The correction of the CIO's comment is a single line near the end.", "Reporterns artikel inleds med ert tydliga uttalande. Rättelsen av IT-chefens kommentar är en enda rad mot slutet."], ["The press story carries your statement, with the correction as a footnote.", "Pressartikeln bygger på ert uttalande, med rättelsen som en fotnot."], { meters: { media: -1 } }),
              io(["Twelve questions", "Tolv frågor"], ["Within an hour of the early warning, {{reg.supervisor}} replies with twelve detailed questions and a deadline of tomorrow morning. Most you cannot yet answer.", "Inom en timme efter den tidiga varningen svarar {{reg.supervisor}} med tolv detaljerade frågor och en frist till i morgon bitti. De flesta kan ni ännu inte besvara."], ["The regulator has sent detailed follow-up questions due tomorrow morning.", "Tillsynsmyndigheten har skickat detaljerade följdfrågor med svar i morgon bitti."], { reopen: true, meters: { regulator: 1 } }),
              io(["“Far worse”", "”Mycket värre”"], ["A second outlet quotes your statement accurately, next to an anonymous staff source who claims it is “far worse than they say”.", "Ett annat medium citerar ert uttalande korrekt, bredvid en anonym källa bland personalen som påstår att det är ”mycket värre än de säger”."], ["An anonymous staff source claims it is far worse than stated.", "En anonym källa bland personalen påstår att det är mycket värre än sagt."], { meters: { media: 1 } })
            ]),
            ir("i2", { notChosen: "A" }, ["Many voices", "Många röster"], [
              io(["A small item", "En liten notis"], ["The first press item is short and buried deep in the site. Several executives conclude that saying less was the right call.", "Den första artikeln är en kort notis långt ner på sajten. Flera chefer drar slutsatsen att det var rätt att säga mindre."], ["The first press item was small and drew little attention.", "Den första artikeln var liten och fick lite uppmärksamhet."]),
              io(["The regulator calls the CEO", "Tillsynsmyndigheten ringer vd"], ["With no early warning received, {{reg.supervisor}} calls the CEO directly and asks for it within the hour.", "Eftersom ingen tidig varning har kommit in ringer {{reg.supervisor}} direkt till vd och begär den inom en timme."], ["The regulator called the CEO directly, demanding the early warning.", "Tillsynsmyndigheten ringde vd direkt och krävde den tidiga varningen."], { reopen: true, meters: { regulator: 1 } }),
              io(["Two statements", "Två uttalanden"], ["A key customer's security team writes, quoting two different statements from your executives, and asks plainly whether its data is affected.", "En viktig kunds säkerhetsteam skriver, citerar två olika uttalanden från era chefer och frågar rakt ut om deras uppgifter är berörda."], ["A key customer cited two different statements and asked about its data.", "En viktig kund citerade två olika uttalanden och frågade om sina uppgifter."], { meters: { trust: -1 } })
            ]),
            ir("i3", { chosen: "A" }, ["The spokesperson", "Talespersonen"], [
              io(["Comms leads", "Kommunikationschefen leder"], ["The head of comms is named spokesperson, and the CEO agrees to stay off camera. The line holds through the evening.", "Kommunikationschefen utses till talesperson, och vd går med på att hålla sig borta från kameran. Linjen håller hela kvällen."], ["The head of comms is the single spokesperson.", "Kommunikationschefen är den enda talespersonen."]),
              io(["The CEO goes live", "Vd går ut direkt"], ["The CEO accepts a radio interview before the line is agreed, and says more than the operating picture supports.", "Vd ställer upp i en radiointervju innan linjen är överenskommen, och säger mer än lägesbilden stöder."], ["The CEO spoke on radio before the agreed line was ready.", "Vd uttalade sig i radio innan den överenskomna linjen var klar."], { reopen: true, meters: { media: 1 } }),
              io(["Not what staff see", "Inte vad personalen ser"], ["The spokesperson's line is accurate, but staff say it does not match what they experience at work. Some say so publicly.", "Talespersonens linje är korrekt, men personalen säger att den inte stämmer med vad de upplever på jobbet. En del säger det offentligt."], ["Staff say the official line does not match what they see.", "Personalen säger att den officiella linjen inte stämmer med vad de ser."])
            ]),
            ir("i4", { chosen: "A" }, ["The correction", "Rättelsen"], [
              io(["Taken graciously", "Mottagen med värdighet"], ["The correction is published, and the CIO accepts it without fuss. Nobody outside picks it up.", "Rättelsen publiceras, och IT-chefen godtar den utan krångel. Ingen utanför tar upp den."], ["The correction was published without fuss.", "Rättelsen publicerades utan krångel."]),
              io(["The CIO steps out", "IT-chefen kliver av"], ["The CIO feels publicly humiliated by the correction and leaves the crisis room for the evening. Nobody has a deputy ready.", "IT-chefen känner sig offentligt förödmjukad av rättelsen och lämnar krisrummet för kvällen. Ingen har en ersättare redo."], ["The CIO left the crisis room for the evening after the correction.", "IT-chefen lämnade krisrummet för kvällen efter rättelsen."], { reopen: true }),
              io(["The correction is the story", "Rättelsen blir nyheten"], ["One outlet makes the correction its headline: the company admits its CIO played the incident down.", "Ett medium gör rättelsen till sin rubrik: företaget medger att IT-chefen tonade ner incidenten."], ["One outlet headlined the correction of the CIO's comment.", "Ett medium gjorde rättelsen av IT-chefens kommentar till rubrik."], { meters: { media: 1 } })
            ]),
            ir("i5", { chosen: "B" }, ["No comment", "Ingen kommentar"], [
              io(["The story waits", "Artikeln väntar"], ["The reporter decides to hold the story until tomorrow and give you one more chance to comment.", "Reportern bestämmer sig för att vänta med artikeln till i morgon och ge er ytterligare en chans att kommentera."], ["The reporter held the story until tomorrow.", "Reportern väntade med artikeln till i morgon."]),
              io(["A bigger outlet", "Ett större medium"], ["A larger outlet picks up the story from social media and asks the same questions, with a two-hour deadline.", "Ett större medium plockar upp historien från sociala medier och ställer samma frågor, med en frist på två timmar."], ["A larger outlet is pursuing the story with a short deadline.", "Ett större medium driver historien med kort frist."], { reopen: true, meters: { media: 1 } }),
              io(["Off the record?", "Utanför protokollet?"], ["The reporter offers to hold the story in exchange for an off-the-record briefing. It is tempting, and nobody knows who would give it.", "Reportern erbjuder sig att vänta med artikeln i utbyte mot en bakgrundsinformation utanför protokollet. Det är lockande, och ingen vet vem som skulle ge den."], ["The reporter offered to wait in exchange for an off-the-record briefing.", "Reportern erbjöd sig att vänta mot en bakgrundsinformation utanför protokollet."])
            ]),
            ir("i6", { chosen: "B" }, ["Tomorrow's warning", "Morgondagens varning"], [
              io(["Within the deadline", "Inom fristen"], ["Legal reads the rules again and concludes that tomorrow is still within the deadline, as they understand it.", "Juristen läser reglerna igen och drar slutsatsen att i morgon fortfarande är inom fristen, som de förstår den."], ["Legal believes tomorrow is still within the deadline.", "Juristen anser att i morgon fortfarande är inom fristen."]),
              io(["The supplier reported", "Leverantören har rapporterat"], ["The regulator mentions that {{supplier.msp}} has already told it which customers are affected. Your silence now looks like a choice.", "Tillsynsmyndigheten nämner att {{supplier.msp}} redan har berättat för den vilka kunder som är drabbade. Er tystnad ser nu ut som ett val."], ["The regulator already knows from the supplier that you are affected.", "Tillsynsmyndigheten vet redan via leverantören att ni är drabbade."], { reopen: true, meters: { regulator: 1 } }),
              io(["Three drafts", "Tre utkast"], ["Drafting starts, but three executives each want something different in the warning. By evening there are three versions.", "Skrivandet börjar, men tre chefer vill ha olika saker i varningen. På kvällen finns det tre versioner."], ["Three competing drafts of the early warning exist.", "Det finns tre konkurrerande utkast till den tidiga varningen."])
            ]),
            ir("i7", { chosen: "C" }, ["Executives in the field", "Chefer ute på fältet"], [
              io(["Personal and trusted", "Personligt och förtroendefullt"], ["Several customers say they value hearing from people they know rather than from a press office.", "Flera kunder säger att de uppskattar att höra från personer de känner i stället för från en pressavdelning."], ["Some customers valued hearing directly from executives they know.", "En del kunder uppskattade att höra direkt från chefer de känner."]),
              io(["“Definitely hacked”", "”Definitivt hackad”"], ["One executive tells a key customer that {{supplier.msp}} has “definitely been hacked”. The supplier's lawyers write the same afternoon.", "En chef säger till en viktig kund att {{supplier.msp}} ”definitivt har blivit hackad”. Leverantörens jurister skriver samma eftermiddag."], ["The supplier's lawyers objected to an executive's comment about it.", "Leverantörens jurister har protesterat mot en chefs uttalande om dem."], { reopen: true }),
              io(["A private list", "En privat lista"], ["The sales director starts keeping a private list of what was said to whom. It is the only record, and it is incomplete.", "Försäljningsdirektören börjar föra en privat lista över vad som sagts till vem. Det är den enda dokumentationen, och den är ofullständig."], ["The only record of what was said is the sales director's own list.", "Den enda dokumentationen av vad som sagts är försäljningsdirektörens egen lista."])
            ]),
            ir("i8", { chosen: "C" }, ["Staff speak too", "Personalen talar också"], [
              io(["Calm teams", "Lugna team"], ["Staff take their cue from their own managers. Most teams stay calm and keep working.", "Personalen tar efter sina egna chefer. De flesta team håller sig lugna och fortsätter arbeta."], ["Most teams stayed calm, following their own managers.", "De flesta team höll sig lugna och följde sina egna chefer."]),
              io(["A post goes viral", "Ett inlägg sprids"], ["An employee posts what their manager told them about the incident. The post spreads widely and contradicts what another executive said in public.", "En anställd lägger ut vad chefen har berättat om incidenten. Inlägget sprids brett och motsäger vad en annan chef har sagt offentligt."], ["A staff post about the incident spread widely.", "Ett inlägg från en anställd om incidenten spreds brett."], { reopen: true, meters: { media: 1 } }),
              io(["A silent intranet", "Ett tyst intranät"], ["The intranet says nothing about the incident. Its most-read page today is a comment thread full of rumours.", "Intranätet säger inget om incidenten. Den mest lästa sidan i dag är en kommentarstråd full av rykten."], ["The intranet is silent while a rumour thread is the most read.", "Intranätet är tyst medan en ryktestråd är mest läst."])
            ])
          ]
        }),
        facilitator: fac(
          ["The governance moment. Push the CEO role to own it.", "Ögonblicket för styrning. Driv på så att vd-rollen äger det."],
          ["One voice, a correction and a timely early warning.", "En röst, en rättelse och en tidig varning i tid."],
          [["Ask: who has seen the operating picture in the last hour?", "Fråga: vem har sett lägesbilden den senaste timmen?"]]
        )
      },
      {
        id: "p6",
        mandatory: true,
        clock: 600,
        title: L(["What did they read?", "Vad läste de?"]),
        twist: L(["Forged sign-ins opened {{num.mailboxes}} executive mailboxes. You can't yet tell what was read or copied.", "Förfalskade inloggningar öppnade {{num.mailboxes}} e-postlådor för ledningen. Ni kan ännu inte avgöra vad som lästes eller kopierades."]),
        twistKind: "impact",
        assumptionChallenged: L(["We'll know what was exposed before we have to say anything.", "Vi kommer att veta vad som exponerades innan vi måste säga något."]),
        reveals: ["hf-mail"],
        narrative: L([
          "{{time.T+600|clock}}. With the platform provider's help, you have regained control of the identity platform, and the audit logs are readable again.\n\nThe relief lasts until the logs show what the attacker did with their access during the hours you were locked out.",
          "Klockan {{time.T+600|clock}}. Med plattformsleverantörens hjälp har ni återtagit kontrollen över identitetsplattformen, och granskningsloggarna går att läsa igen.\n\nLättnaden varar tills loggarna visar vad angriparen gjorde med sin åtkomst under de timmar ni var utelåsta."
        ]),
        injects: [
          inj("i6-1", 600, "forensicFinding", "irRetainer", "critical", "confirmed", [
            "Using the forged trust, the attacker signed in as {{num.mailboxes}} executives, including the CEO and the head of legal, and opened their mailboxes. Detailed access logs are only partly retained.",
            "Med det förfalskade förtroendet loggade angriparen in som {{num.mailboxes}} chefer, däribland vd och chefsjuristen, och öppnade deras e-postlådor. Detaljerade åtkomstloggar finns bara delvis kvar."
          ], { headline: ["Executive mailboxes accessed", "E-postlådor för ledningen öppnade"], reveals: ["hf-mail"], tests: ["lo4"] })
        ],
        charts: [{
          id: "c6-mail", type: "donut",
          title: L(["What the accessed mailboxes contain", "Vad de öppnade e-postlådorna innehåller"]),
          caption: L(["Estimated share of messages by kind.", "Uppskattad andel meddelanden per typ."]),
          data: () => ({ segments: [
            { id: "internal", label: L(["Internal business", "Intern verksamhet"]), value: 52 },
            { id: "customers", label: L(["Customer correspondence", "Korrespondens med kunder"]), value: 23 },
            { id: "legal", label: L(["Legal and board", "Juridik och styrelse"]), value: 15 },
            { id: "personal", label: L(["Personal data of staff", "Personuppgifter om personal"]), value: 10 }
          ] })
        }],
        questions: {
          technical: [
            q("What evidence can establish what was read?", "Vilka spår kan fastställa vad som lästes?", ["socLead", "cloudLead"]),
            q("Is the attacker fully out now?", "Är angriparen helt ute nu?", ["ciso", "cloudLead"]),
            q("Did your protective cut-offs limit what was reached?", "Begränsade era skyddande bortkopplingar vad som nåddes?", ["cloudLead"], "d4")
          ],
          executive: [
            q("Do you notify {{reg.dpaShort}} without knowing the full extent?", "Anmäler ni till {{reg.dpaShort}} utan att känna till hela omfattningen?", ["dpo", "legal"]),
            q("Which counterparties must be warned that their correspondence may be exposed?", "Vilka motparter måste varnas för att deras korrespondens kan vara exponerad?", ["legal", "ceo"]),
            q("Does your public line still hold?", "Håller er offentliga linje fortfarande?", ["comms"], "d5")
          ]
        },
        challenges: [ch("The legal mailbox contains a confidential negotiation.", "Chefsjuristens e-postlåda innehåller en konfidentiell förhandling.")],
        decision: dec("d6", "ceo", ["How do you handle the exposure?", "Hur hanterar ni exponeringen?"], [
          ["Notify {{reg.dpaShort}} within the deadline on what you know, warn affected counterparties and update as you learn more.", "Anmäl till {{reg.dpaShort}} inom fristen utifrån det ni vet, varna berörda motparter och uppdatera när ni vet mer."],
          ["Wait until forensics can tell you what was read.", "Vänta tills forensikerna kan säga vad som lästes."],
          ["Notify the regulator only.", "Anmäl bara till tillsynsmyndigheten."]
        ], {
          knowns: [["Executive mailboxes were accessed.", "E-postlådor för ledningen öppnades."]],
          uncertainties: [["What was read or copied.", "Vad som lästes eller kopierades."]],
          tradeoffs: {
            operational: ["Phased notification means repeated updates.", "Stegvis anmälan innebär upprepade uppdateringar."],
            security: ["Counterparties can protect themselves only if warned.", "Motparter kan bara skydda sig om de varnas."],
            legal: ["The deadline runs from awareness, not certainty.", "Fristen löper från kännedom, inte från visshet."],
            reputational: ["A late warning to a counterparty can end a relationship.", "En sen varning till en motpart kan avsluta en relation."]
          },
          evaluation: [["Notifies on time under uncertainty, and updates", "Anmäler i tid trots osäkerhet, och uppdaterar"]],
          pushback: {
            A: [
              pb(["The negotiation collapses", "Förhandlingen kollapsar"], ["Warning the counterparty in the confidential negotiation tells them their position may be known to a third party. Their lawyers pause the talks. Was warning them worth losing the deal, and was it your call to make?", "Att varna motparten i den konfidentiella förhandlingen talar om för dem att deras position kan vara känd för en tredje part. Deras jurister pausar samtalen. Var det värt att förlora affären, och var det ert beslut att fatta?"]),
              pb(["Three versions of the truth", "Tre versioner av sanningen"], ["The DPO warns that the numbers in a notification made today may change several times as forensics progresses. Each update will be read as a correction. Are you ready to be seen revising the story again and again?", "Dataskyddsombudet varnar för att siffrorna i en anmälan som görs i dag kan ändras flera gånger när forensiken går vidare. Varje uppdatering kommer att läsas som en rättelse. Är ni beredda att ses ändra berättelsen gång på gång?"]),
              pb(["“What exactly was read?”", "”Vad exakt lästes?”"], ["Every counterparty you warn asks the same question: what of ours was read? You cannot say, and some demand your forensic reports. Do you share them, or leave them with a warning and no answers?", "Varje motpart ni varnar ställer samma fråga: vad av vårt lästes? Ni kan inte säga det, och några kräver era forensiska rapporter. Delar ni dem, eller lämnar ni dem med en varning och inga svar?"])
            ],
            B: [
              pb(["The clock already started", "Klockan har redan startat"], ["The DPO says the notification deadline runs from when you became aware, and that was the forensic finding, not some future certainty. Waiting does not pause it. How do you justify missing it?", "Dataskyddsombudet säger att anmälningsfristen löper från när ni fick kännedom, och det var det forensiska fyndet, inte någon framtida visshet. Att vänta pausar den inte. Hur motiverar ni att missa den?"]),
              pb(["You may never know", "Ni kanske aldrig får veta"], ["Forensics reports that the detailed access logs are only partly retained. They may never be able to say exactly what was read. If certainty never comes, when do you stop waiting?", "Forensikerna rapporterar att de detaljerade åtkomstloggarna bara finns delvis kvar. De kanske aldrig kan säga exakt vad som lästes. Om vissheten aldrig kommer, när slutar ni vänta?"]),
              pb(["The head of legal wants to warn", "Chefsjuristen vill varna"], ["The head of legal, whose own mailbox was opened, insists on warning the negotiation counterparty today, whatever you decide. Do you overrule your own lawyer, or let them act alone?", "Chefsjuristen, vars egen e-postlåda öppnades, kräver att motparten i förhandlingen varnas i dag, vad ni än beslutar. Kör ni över er egen jurist, eller låter ni hen agera på egen hand?"])
            ],
            C: [
              pb(["Staff data in there", "Personaldata finns där"], ["About a tenth of the accessed messages contain personal data about staff. The DPO says that makes a notification to {{reg.dpaShort}} hard to avoid. Why is the regulator alone enough?", "Ungefär en tiondel av de öppnade meddelandena innehåller personuppgifter om personal. Dataskyddsombudet säger att det gör en anmälan till {{reg.dpaShort}} svår att undvika. Varför räcker det med tillsynsmyndigheten?"]),
              pb(["They'll hear it elsewhere", "De får höra det någon annanstans"], ["If a counterparty later learns from the press, or from the attacker, that you knew and said nothing, the relationship is over. Is the regulator-only route worth that risk?", "Om en motpart senare får veta via pressen, eller från angriparen, att ni visste och inte sa något är relationen slut. Är vägen via enbart tillsynsmyndigheten värd den risken?"]),
              pb(["Staff ask about their own data", "Personalen frågar om sina egna uppgifter"], ["A staff representative has heard that executive mailboxes were opened and asks whether employees' personal details were in them. Under this option, nobody has told staff anything. What do you answer?", "En personalföreträdare har hört att ledningens e-postlådor öppnades och frågar om personalens personuppgifter fanns i dem. Med det här alternativet har ingen sagt något till personalen. Vad svarar ni?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["Notified and warned", "Anmält och varnat"], [
              io(["On time", "I tid"], ["{{reg.dpaShort}} acknowledges the notification within hours and notes that it arrived within the deadline, despite the open questions.", "{{reg.dpaShort}} bekräftar anmälan inom några timmar och noterar att den kom in inom fristen, trots de öppna frågorna."], ["The data protection authority acknowledged the notification as timely.", "Dataskyddsmyndigheten bekräftade att anmälan kom in i tid."]),
              io(["A counterparty goes public", "En motpart går ut offentligt"], ["One of the counterparties you warned tells a journalist before you have said anything publicly. The story now starts with someone else's version.", "En av motparterna ni varnade berättar för en journalist innan ni har sagt något offentligt. Historien börjar nu med någon annans version."], ["A warned counterparty told the press before you did.", "En varnad motpart berättade för pressen innan ni gjorde det."], { reopen: true, meters: { media: 1 } }),
              io(["“Why alarm us?”", "”Varför oroa oss?”"], ["One warned counterparty says it has seen nothing unusual on its side and asks why you are alarming them without detail.", "En varnad motpart säger att den inte har sett något ovanligt hos sig och frågar varför ni oroar dem utan detaljer."], ["One warned counterparty saw nothing unusual and questions the warning.", "En varnad motpart har inte sett något ovanligt och ifrågasätter varningen."])
            ]),
            ir("i2", { notChosen: "A" }, ["Not everyone told", "Alla har inte fått veta"], [
              io(["An answer in days", "Ett svar inom dagar"], ["Forensics recovers more logs than expected and says it may have a first answer on what was read within days rather than weeks.", "Forensikerna återskapar fler loggar än väntat och säger att de kan ha ett första svar om vad som lästes inom dagar i stället för veckor."], ["Forensics expects a first answer on what was read within days.", "Forensikerna räknar med ett första svar om vad som lästes inom dagar."]),
              io(["They heard elsewhere", "De hörde det någon annanstans"], ["Lawyers for the negotiation counterparty call: they have heard from someone else that your head of legal's mailbox was opened. They want to know why you said nothing.", "Juristerna för motparten i förhandlingen ringer: de har hört från någon annan att chefsjuristens e-postlåda öppnades. De vill veta varför ni inte sa något."], ["The negotiation counterparty heard of the mailbox access from someone else.", "Motparten i förhandlingen fick höra om intrånget i e-postlådan från någon annan."], { reopen: true, meters: { trust: -1 } }),
              io(["The DPO's note", "Dataskyddsombudets anteckning"], ["The DPO formally notes that the deadline runs from awareness and that they advised notifying within it.", "Dataskyddsombudet antecknar formellt att fristen löper från kännedom och att hen rådde er att anmäla inom den."], ["The DPO has recorded advising notification within the deadline.", "Dataskyddsombudet har antecknat att hen rådde till anmälan inom fristen."])
            ]),
            ir("i3", { chosen: "A" }, ["Who to warn", "Vilka som ska varnas"], [
              io(["A short list", "En kort lista"], ["Legal draws up a short, clear list of counterparties from the mailbox records. The warnings go out the same afternoon.", "Juristen tar fram en kort och tydlig lista över motparter utifrån uppgifterna i e-postlådorna. Varningarna går ut samma eftermiddag."], ["A short list of counterparties was warned the same afternoon.", "En kort lista med motparter varnades samma eftermiddag."]),
              io(["Hundreds of names", "Hundratals namn"], ["Once every customer who wrote to the opened mailboxes is counted, the list runs to hundreds. There is no way to warn them all today.", "När varje kund som skrev till de öppnade e-postlådorna räknas med blir listan flera hundra namn lång. Det går inte att varna alla i dag."], ["The list of counterparties to warn runs to hundreds.", "Listan över motparter att varna omfattar hundratals namn."], { reopen: true }),
              io(["Under confidentiality", "Under sekretess"], ["Some counterparties are covered by confidentiality agreements that forbid telling third parties about the dealings. Legal is unsure whether a warning breaches them.", "En del motparter omfattas av sekretessavtal som förbjuder att tredje part får veta om affärerna. Juristen är osäker på om en varning bryter mot dem."], ["Confidentiality agreements complicate some counterparty warnings.", "Sekretessavtal försvårar en del varningar till motparter."])
            ]),
            ir("i4", { chosen: "A" }, ["Warning by which channel?", "Varna via vilken kanal?"], [
              io(["A personal call", "Ett personligt samtal"], ["Executives call their counterparts directly. The calls are hard, but they are taken in good spirit.", "Cheferna ringer sina motparter direkt. Samtalen är svåra, men de tas emot i god anda."], ["Counterparties were warned by personal calls.", "Motparterna varnades genom personliga samtal."]),
              io(["“Is this phishing?”", "”Är det här nätfiske?”"], ["Warnings sent by email from the very mailboxes that were opened are treated as phishing. Several counterparties ignore them.", "Varningar som skickas via e-post från just de e-postlådor som öppnades behandlas som nätfiske. Flera motparter struntar i dem."], ["Some emailed warnings were dismissed as phishing.", "En del varningar via e-post avfärdades som nätfiske."], { reopen: true }),
              io(["A statement to sign", "Ett intyg att skriva under"], ["One counterparty asks you to sign a statement of exactly what you know. Legal is unsure whether to sign anything yet.", "En motpart ber er skriva under ett intyg om exakt vad ni vet. Juristen är osäker på om ni ska skriva under något ännu."], ["A counterparty wants a signed statement of what you know.", "En motpart vill ha ett undertecknat intyg om vad ni vet."])
            ]),
            ir("i5", { chosen: "B" }, ["What forensics needs", "Vad forensikerna behöver"], [
              io(["Approved at once", "Godkänt direkt"], ["{{supplier.insurer}} approves the forensic costs within the hour. The investigators can work without limits.", "{{supplier.insurer}} godkänner kostnaderna för forensiken inom en timme. Utredarna kan arbeta utan begränsningar."], ["The insurer approved the forensic costs.", "Försäkringsbolaget godkände kostnaderna för forensiken."]),
              io(["Backups out of reach", "Säkerhetskopior utom räckhåll"], ["To see what was read, forensics needs the mailbox backups, which {{supplier.msp}} runs. Getting them out of the supplier now may take days.", "För att se vad som lästes behöver forensikerna säkerhetskopiorna av e-postlådorna, som {{supplier.msp}} sköter. Att få ut dem från leverantören nu kan ta flera dagar."], ["The mailbox backups forensics needs are held by the supplier.", "Säkerhetskopiorna som forensikerna behöver finns hos leverantören."], { reopen: true }),
              io(["A wide range", "Ett brett spann"], ["Forensics gives an interim estimate: somewhere between a handful and all of the messages may have been read. It satisfies nobody.", "Forensikerna ger en preliminär uppskattning: allt från en handfull till samtliga meddelanden kan ha lästs. Den gör ingen nöjd."], ["The interim estimate of what was read is extremely wide.", "Den preliminära uppskattningen av vad som lästes är mycket bred."])
            ]),
            ir("i6", { chosen: "B" }, ["The negotiation goes on", "Förhandlingen fortsätter"], [
              io(["A normal meeting", "Ett vanligt möte"], ["The next round of the confidential negotiation goes normally. Nothing suggests the other side knows anything it should not.", "Nästa omgång i den konfidentiella förhandlingen går som vanligt. Inget tyder på att motparten vet något den inte borde."], ["The next negotiation round went normally.", "Nästa förhandlingsomgång gick som vanligt."]),
              io(["Your own number", "Ert eget tal"], ["The counterparty's new offer lands almost exactly on your internal limit, the figure in the head of legal's mailbox. It could be coincidence.", "Motpartens nya bud hamnar nästan exakt på er interna gräns, siffran i chefsjuristens e-postlåda. Det kan vara ett sammanträffande."], ["The counterparty's offer matched your internal limit almost exactly.", "Motpartens bud stämde nästan exakt med er interna gräns."], { reopen: true }),
              io(["Should we stop?", "Ska vi avbryta?"], ["Your negotiators ask whether to continue at all. Nobody has told them why they are asking.", "Era förhandlare frågar om de alls ska fortsätta. Ingen har berättat för dem varför de borde fråga."], ["Your negotiators asked whether to continue, without knowing why.", "Era förhandlare frågade om de ska fortsätta, utan att veta varför."])
            ]),
            ir("i7", { chosen: "C" }, ["The regulator's view", "Tillsynsmyndighetens syn"], [
              io(["No further questions", "Inga fler frågor"], ["The regulator acknowledges your notification and has no further questions for now.", "Tillsynsmyndigheten bekräftar er anmälan och har inga fler frågor tills vidare."], ["The regulator acknowledged the notification without questions.", "Tillsynsmyndigheten bekräftade anmälan utan frågor."]),
              io(["Passed on", "Vidarebefordrad"], ["The regulator replies that personal data is a matter for {{reg.dpaShort}} and forwards your notice there. {{reg.dpaShort}} asks why it did not hear from you directly.", "Tillsynsmyndigheten svarar att personuppgifter är en fråga för {{reg.dpaShort}} och skickar vidare er anmälan dit. {{reg.dpaShort}} frågar varför den inte hörde från er direkt."], ["The data protection authority received your notice second-hand.", "Dataskyddsmyndigheten fick er anmälan i andra hand."], { reopen: true, meters: { regulator: 1 } }),
              io(["Counterparties informed?", "Är motparterna informerade?"], ["The regulator asks, in passing, whether affected counterparties have been told. It is not clear whether the question is a requirement.", "Tillsynsmyndigheten frågar i förbigående om berörda motparter har informerats. Det är oklart om frågan är ett krav."], ["The regulator asked whether counterparties have been told.", "Tillsynsmyndigheten frågade om motparterna har informerats."])
            ]),
            ir("i8", { chosen: "C" }, ["Your account managers", "Era kundansvariga"], [
              io(["They hold the line", "De håller linjen"], ["Account managers are briefed and agree to say nothing until told otherwise. The day passes quietly.", "De kundansvariga informeras och går med på att inte säga något förrän de får annat besked. Dagen går lugnt."], ["Account managers agreed to stay silent for now.", "De kundansvariga gick med på att vara tysta tills vidare."]),
              io(["One tells anyway", "En berättar ändå"], ["An account manager tells a major customer about the mailboxes anyway, against the decision. The customer asks why it had to hear it like that.", "En kundansvarig berättar ändå om e-postlådorna för en stor kund, mot beslutet. Kunden frågar varför den skulle få höra det på det sättet."], ["An account manager told a major customer against the decision.", "En kundansvarig berättade för en stor kund mot beslutet."], { reopen: true, meters: { trust: -1 } }),
              io(["No script", "Inget manus"], ["Account managers ask what to say if a customer asks directly. There is no script, and nobody wants to write one.", "De kundansvariga frågar vad de ska säga om en kund frågar rakt ut. Det finns inget manus, och ingen vill skriva ett."], ["Account managers have no script for direct questions.", "De kundansvariga saknar manus för direkta frågor."])
            ])
          ]
        }),
        facilitator: fac(
          ["Uncertainty doesn't stop the clock. That's the lesson.", "Osäkerhet stoppar inte klockan. Det är lärdomen."],
          ["Phased notification and counterparty warnings.", "Stegvis anmälan och varningar till motparter."],
          [["Ask: what would you write in the notification today, honestly?", "Fråga: vad skulle ni ärligt skriva i anmälan i dag?"]]
        )
      },
      {
        id: "p7",
        priority: 1,
        clock: 1080,
        title: L(["Through the supplier", "Via leverantören"]),
        twist: L(["The global admin's session token was taken from {{supplier.msp}}'s management tooling. The supplier's outage was the same attacker.", "Den globala administratörens sessionstoken togs från hanteringsverktygen hos {{supplier.msp}}. Leverantörens avbrott var samma angripare."]),
        twistKind: "cause",
        reconsider: { decision: "d3", pressure: { en: "The supplier's outage was the same attacker. If you suspended their access, you were right. If you waited for their update, you were waiting on the attacker.", sv: "Leverantörens avbrott var samma angripare. Om ni stängde av deras åtkomst hade ni rätt. Om ni väntade på deras besked väntade ni på angriparen." } },
        assumptionChallenged: L(["The supplier's outage was a coincidence.", "Leverantörens avbrott var ett sammanträffande."]),
        reveals: ["hf-supplier"],
        narrative: L([
          "The next morning. Your incident-response partner and the supplier's own investigators meet to compare findings.\n\nUntil now the supplier's outage and your break-in have been treated as two separate, unlucky events on the same day. The comparison tests that assumption.",
          "Nästa morgon. Er incidentpartner och leverantörens egna utredare möts för att jämföra fynd.\n\nHittills har leverantörens avbrott och ert intrång behandlats som två separata, olyckliga händelser samma dag. Jämförelsen prövar det antagandet."
        ]),
        injects: [
          inj("i7-1", 1080, "forensicFinding", "irRetainer", "critical", "confirmed", [
            "The token was used from the same infrastructure that attacked {{supplier.msp}}. The supplier's management tool stored administrator sessions for many customers.",
            "Token användes från samma infrastruktur som angrep {{supplier.msp}}. Leverantörens hanteringsverktyg lagrade administratörssessioner för många kunder."
          ], { headline: ["Supplier was the way in", "Leverantören var vägen in"], reveals: ["hf-supplier"], tests: ["lo1"] })
        ],
        questions: {
          technical: [
            q("Which other supplier-held credentials must be revoked?", "Vilka andra inloggningsuppgifter hos leverantören måste återkallas?", ["itOps", "cloudLead"]),
            q("Should any supplier ever hold global admin sessions?", "Bör någon leverantör någonsin ha sessioner för global administratör?", ["ciso"]),
            q("Did suspending the supplier early prevent re-entry?", "Förhindrade den tidiga avstängningen av leverantören ett nytt intrång?", ["itOps"], "d3")
          ],
          executive: [
            q("What do you say about the supplier publicly?", "Vad säger ni offentligt om leverantören?", ["comms", "legal"]),
            q("What does the contract say about liability?", "Vad säger avtalet om ansvar?", ["legal", "supplierManager"]),
            q("Does this change what you told the regulator?", "Ändrar det här vad ni sa till tillsynsmyndigheten?", ["legal"], "d5")
          ]
        },
        challenges: [ch("You still depend on the supplier for daily operations.", "Ni är fortfarande beroende av leverantören för den dagliga driften.")],
        decision: dec("d7", "cio", ["What happens with the supplier?", "Vad händer med leverantören?"], [
          ["Keep them suspended from admin access, rebuild access on least privilege with your own approval, and review the contract.", "Håll dem avstängda från administratörsåtkomst, bygg upp åtkomsten igen enligt minsta behörighet med ert eget godkännande och granska avtalet."],
          ["Restore their access once they confirm they're clean.", "Återställ deras åtkomst när de bekräftar att de är rena."],
          ["Terminate the contract.", "Säg upp avtalet."]
        ], {
          knowns: [["The supplier's tooling was the entry point.", "Leverantörens verktyg var vägen in."]],
          uncertainties: [["How well the supplier will recover.", "Hur väl leverantören kommer att återhämta sig."]],
          tradeoffs: {
            operational: ["Without supplier access, your team carries the load.", "Utan leverantörens åtkomst bär ert team belastningen."],
            security: ["Standing supplier admin access was the weakness.", "Leverantörens stående administratörsåtkomst var svagheten."],
            legal: ["Termination may breach the contract.", "En uppsägning kan bryta mot avtalet."],
            reputational: ["Blaming the supplier won't satisfy customers.", "Att skylla på leverantören kommer inte att räcka för kunderna."]
          },
          evaluation: [["Rebuilds supplier access on your terms", "Bygger upp leverantörens åtkomst på era villkor"]],
          pushback: {
            A: [
              pb(["Your team is running out", "Ert team tar slut"], ["With the supplier still suspended, your own team has covered every supplier task for days. Two people have worked through the night twice. Who does tonight's patching, and for how long can they keep going?", "Med leverantören fortfarande avstängd har ert eget team skött alla leverantörens uppgifter i flera dagar. Två personer har arbetat hela natten två gånger. Vem gör nattens uppdateringar, och hur länge orkar de?"]),
              pb(["Others have let them back", "Andra har släppt in dem"], ["The supplier says its platform is rebuilt and that most of its other customers have restored its access. You are becoming the outlier, and the relationship is cooling. What would make you change your mind?", "Leverantören säger att plattformen är ombyggd och att de flesta andra kunderna har återställt deras åtkomst. Ni håller på att bli undantaget, och relationen svalnar. Vad skulle få er att ändra er?"]),
              pb(["Least privilege for what?", "Minsta behörighet för vad?"], ["Rebuilding access on least privilege means knowing exactly what the supplier needs to do. The only documentation of that is the supplier's own. How do you define least privilege without them?", "Att bygga upp åtkomsten enligt minsta behörighet kräver att ni vet exakt vad leverantören behöver göra. Den enda dokumentationen av det är leverantörens egen. Hur definierar ni minsta behörighet utan dem?"])
            ],
            B: [
              pb(["Clean on whose word?", "Ren enligt vem?"], ["The confirmation would come from the same supplier whose tooling stored your admin sessions without anyone noticing. You would be taking their word for it. What independent proof will you ask for?", "Bekräftelsen skulle komma från samma leverantör vars verktyg lagrade era administratörssessioner utan att någon märkte det. Ni skulle ta dem på orden. Vilka oberoende bevis kommer ni att kräva?"]),
              pb(["The same door reopened", "Samma dörr öppnas igen"], ["Restoring their access restores standing admin rights, the exact weakness that let the attacker in. Nothing about the access itself changes. What is different next time?", "Att återställa deras åtkomst återställer stående administratörsrättigheter, exakt den svaghet som släppte in angriparen. Inget i själva åtkomsten ändras. Vad är annorlunda nästa gång?"]),
              pb(["The CISO won't agree", "Säkerhetschefen går inte med på det"], ["The CISO says they will not sign off on restoring supplier admin access as it was. The board will see the disagreement in the incident report. Do you overrule them?", "Säkerhetschefen säger att hen inte kommer att godkänna att leverantörens administratörsåtkomst återställs som den var. Styrelsen kommer att se oenigheten i incidentrapporten. Kör ni över hen?"])
            ],
            C: [
              pb(["Who runs IT tomorrow?", "Vem sköter IT i morgon?"], ["The supplier still runs much of your daily operations. Moving to someone else takes months, and nobody is lined up. Who keeps the lights on during the notice period?", "Leverantören sköter fortfarande en stor del av er dagliga drift. Att flytta till någon annan tar månader, och ingen står redo. Vem håller igång verksamheten under uppsägningstiden?"]),
              pb(["A breach of contract", "Ett avtalsbrott"], ["Legal warns that terminating now may itself breach the contract and weaken your own claim against the supplier. Is the satisfaction of ending it worth giving them a case?", "Juristen varnar för att en uppsägning nu i sig kan bryta mot avtalet och försvaga ert eget anspråk mot leverantören. Är tillfredsställelsen av att avsluta det värd att ge dem ett ärende?"]),
              pb(["Their documentation, not yours", "Deras dokumentation, inte er"], ["The supplier holds the only documentation for several of your systems. A terminated supplier has little reason to hand it over quickly. How do you secure it before you end the relationship?", "Leverantören har den enda dokumentationen för flera av era system. En uppsagd leverantör har små skäl att lämna över den snabbt. Hur säkrar ni den innan ni avslutar relationen?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["On your terms", "På era villkor"], [
              io(["The supplier agrees", "Leverantören går med på det"], ["The supplier sends a list of exactly what access it needs and agrees to your approval for each session.", "Leverantören skickar en lista över exakt vilken åtkomst den behöver och går med på ert godkännande för varje session."], ["The supplier agreed to approval for each admin session.", "Leverantören har gått med på godkännande för varje administratörssession."]),
              io(["A missed night task", "En missad nattlig uppgift"], ["With the supplier still suspended, a routine overnight task on a system only they manage is missed. A service fails in the morning.", "Med leverantören fortfarande avstängd missas en rutinuppgift under natten i ett system som bara de förvaltar. En tjänst slutar fungera på morgonen."], ["A supplier-managed system failed after a missed overnight task.", "Ett system som leverantören förvaltar fallerade efter en missad nattlig uppgift."], { reopen: true }),
              io(["A redacted report", "En maskad rapport"], ["The supplier's own investigation report arrives, heavily redacted. It says the incident is “contained” but gives almost no detail.", "Leverantörens egen utredningsrapport kommer, kraftigt maskad. Den säger att incidenten är ”under kontroll” men ger nästan inga detaljer."], ["The supplier's investigation report arrived heavily redacted.", "Leverantörens utredningsrapport kom kraftigt maskad."])
            ]),
            ir("i2", { notChosen: "A" }, ["Settled the quick way", "Avgjort på det snabba sättet"], [
              io(["Rebuilt and checked", "Ombyggd och granskad"], ["The supplier states that its platform has been rebuilt and independently checked, and offers to send the reviewer's certificate.", "Leverantören uppger att plattformen har byggts om och granskats oberoende, och erbjuder sig att skicka granskarens intyg."], ["The supplier says its platform was rebuilt and independently checked.", "Leverantören säger att plattformen har byggts om och granskats oberoende."]),
              io(["A peer sees activity", "En annan ser aktivitet"], ["A peer organisation reports suspicious admin activity in its own environment days after it restored the supplier's access.", "En annan organisation rapporterar misstänkt administratörsaktivitet i sin egen miljö några dagar efter att den återställde leverantörens åtkomst."], ["A peer reports suspicious admin activity after restoring the supplier.", "En annan organisation rapporterar misstänkt aktivitet efter att ha släppt in leverantören."], { reopen: true }),
              io(["The contract is silent", "Avtalet är tyst"], ["Legal finds that the contract says nothing at all about security incidents at the supplier. Neither restoring nor ending the relationship is clean.", "Juristen konstaterar att avtalet inte säger något alls om säkerhetsincidenter hos leverantören. Varken att återställa eller avsluta relationen är enkelt."], ["The contract says nothing about security incidents at the supplier.", "Avtalet säger inget om säkerhetsincidenter hos leverantören."])
            ]),
            ir("i3", { chosen: "A" }, ["Approval for each session", "Godkännande för varje session"], [
              io(["Minutes, not hours", "Minuter, inte timmar"], ["The first supplier request for admin access is approved within minutes. The new process looks workable.", "Leverantörens första begäran om administratörsåtkomst godkänns inom några minuter. Den nya processen ser fungerande ut."], ["The first approval-based supplier session went smoothly.", "Den första leverantörssessionen med godkännande gick smidigt."]),
              io(["Screen-sharing instead", "Skärmdelning i stället"], ["Supplier engineers start asking your staff for informal screen-sharing sessions instead, which bypass the approvals entirely.", "Leverantörens tekniker börjar i stället be er personal om informella skärmdelningar, som helt går förbi godkännandena."], ["Supplier engineers are bypassing approvals through screen-sharing.", "Leverantörens tekniker går förbi godkännandena via skärmdelning."], { reopen: true }),
              io(["The tool's own sign-in", "Verktygets egen inloggning"], ["The approval tool signs in through your identity platform, which is still being rebuilt. Nobody is sure how much to trust it yet.", "Godkännandeverktyget loggar in via er identitetsplattform, som fortfarande byggs om. Ingen vet säkert hur mycket man kan lita på det ännu."], ["The approval tool depends on the identity platform being rebuilt.", "Godkännandeverktyget är beroende av identitetsplattformen som byggs om."])
            ]),
            ir("i4", { chosen: "A" }, ["The supplier pushes back", "Leverantören säger emot"], [
              io(["A credit and an audit", "En kreditering och en granskning"], ["Without being asked, the supplier offers a service credit and an independent audit of its tooling.", "Utan att bli tillfrågad erbjuder leverantören en kreditering och en oberoende granskning av sina verktyg."], ["The supplier offered a service credit and an independent audit.", "Leverantören erbjöd en kreditering och en oberoende granskning."]),
              io(["“You approved it”", "”Ni godkände det”"], ["The supplier's lawyers argue that keeping your admin sessions in its tooling was standard practice that you approved in writing years ago.", "Leverantörens jurister hävdar att det var standardpraxis att ha era administratörssessioner i deras verktyg, och att ni godkände det skriftligt för flera år sedan."], ["The supplier claims you approved its handling of admin sessions.", "Leverantören hävdar att ni godkände dess hantering av administratörssessioner."], { reopen: true }),
              io(["CEO to CEO", "Vd till vd"], ["The supplier's CEO calls your CEO directly to smooth things over, going around your supplier manager.", "Leverantörens vd ringer er vd direkt för att jämna ut det hela, förbi er leverantörsansvarige."], ["The supplier's CEO went directly to your CEO.", "Leverantörens vd vände sig direkt till er vd."])
            ]),
            ir("i5", { chosen: "B" }, ["The supplier's letter", "Leverantörens brev"], [
              io(["Same-day confirmation", "Bekräftelse samma dag"], ["The supplier's confirmation arrives the same day. IT operations can finally stand down its night shifts.", "Leverantörens bekräftelse kommer samma dag. Driften kan äntligen avsluta sina nattskift."], ["The supplier's confirmation arrived and night shifts ended.", "Leverantörens bekräftelse kom och nattskiften avslutades."]),
              io(["The same broad rights", "Samma breda rättigheter"], ["To restore access, the supplier asks for its admin accounts to be recreated with exactly the rights it had before.", "För att återställa åtkomsten ber leverantören att dess administratörskonton återskapas med exakt samma rättigheter som tidigare."], ["The supplier asked for exactly the admin rights it had before.", "Leverantören bad om exakt samma administratörsrättigheter som tidigare."], { reopen: true }),
              io(["A template", "En mall"], ["The confirmation is word for word the letter other customers received, with your company name misspelled.", "Bekräftelsen är ordagrant samma brev som andra kunder har fått, med ert företagsnamn felstavat."], ["The supplier's confirmation was a form letter.", "Leverantörens bekräftelse var ett standardbrev."])
            ]),
            ir("i6", { chosen: "B" }, ["Back in", "Inne igen"], [
              io(["Backlog cleared", "Eftersläpningen borta"], ["With the supplier back, the backlog of routine tasks is cleared within a day.", "Med leverantören tillbaka är eftersläpningen av rutinuppgifter borta inom ett dygn."], ["The supplier cleared the task backlog within a day.", "Leverantören tog hand om eftersläpningen inom ett dygn."]),
              io(["The insurer's condition", "Försäkringsbolagets villkor"], ["{{supplier.insurer}} writes that cover for any repeat through the same supplier depends on changes to its access that you have not made.", "{{supplier.insurer}} skriver att skyddet vid en upprepning via samma leverantör förutsätter ändringar av dess åtkomst som ni inte har gjort."], ["Insurance cover for a repeat depends on changing supplier access.", "Försäkringsskyddet vid en upprepning förutsätter ändrad leverantörsåtkomst."], { reopen: true }),
              io(["A new name at night", "Ett nytt namn i natt"], ["A supplier engineer nobody recognises signs in at night. The supplier says it is a new hire.", "En tekniker hos leverantören som ingen känner igen loggar in i natt. Leverantören säger att det är en nyanställd."], ["An unfamiliar supplier engineer signed in at night.", "En okänd tekniker hos leverantören loggade in i natt."])
            ]),
            ir("i7", { chosen: "C" }, ["Notice served", "Uppsägningen lämnad"], [
              io(["A transition plan", "En övergångsplan"], ["The supplier accepts the termination and offers a reasonable transition plan.", "Leverantören godtar uppsägningen och erbjuder en rimlig övergångsplan."], ["The supplier accepted termination with a transition plan.", "Leverantören godtog uppsägningen med en övergångsplan."]),
              io(["Six months and a bill", "Sex månader och en räkning"], ["The supplier invokes its six-month notice period and announces that exit assistance will be charged separately.", "Leverantören åberopar sin uppsägningstid på sex månader och meddelar att hjälp vid avslutet debiteras separat."], ["The supplier invoked six months' notice and will bill for the exit.", "Leverantören åberopade sex månaders uppsägningstid och debiterar avslutet."], { reopen: true }),
              io(["Company in the search", "Sällskap i sökandet"], ["Another of the supplier's customers asks to join your search for a replacement. It could help, or tie you to their timetable.", "En annan av leverantörens kunder vill gå med i ert sökande efter en ersättare. Det kan hjälpa, eller binda er till deras tidsplan."], ["Another customer of the supplier wants to search for a replacement with you.", "En annan kund till leverantören vill söka ersättare tillsammans med er."])
            ]),
            ir("i8", { chosen: "C" }, ["Finding a replacement", "Att hitta en ersättare"], [
              io(["A basic service soon", "En grundtjänst snart"], ["A new provider says it can start a basic service within a week.", "En ny leverantör säger att den kan starta en grundtjänst inom en vecka."], ["A new provider can start a basic service within a week.", "En ny leverantör kan starta en grundtjänst inom en vecka."]),
              io(["They hesitate", "De tvekar"], ["The providers you approach ask about the incident. Two decline, and the third wants a premium for taking on a customer “in crisis”.", "Leverantörerna ni kontaktar frågar om incidenten. Två tackar nej, och den tredje vill ha ett påslag för att ta sig an en kund ”i kris”."], ["Replacement providers are reluctant or want a premium.", "Möjliga ersättare är tveksamma eller vill ha ett påslag."], { reopen: true }),
              io(["Same access, please", "Samma åtkomst, tack"], ["The new provider asks for standing admin access so it can start quickly. It is the same arrangement you are leaving.", "Den nya leverantören ber om stående administratörsåtkomst för att kunna komma igång snabbt. Det är samma upplägg som ni lämnar."], ["The new provider wants standing admin access to start.", "Den nya leverantören vill ha stående administratörsåtkomst för att börja."])
            ])
          ]
        }),
        facilitator: fac(
          ["The two fires were one. Revisit the coincidence assumption.", "De två bränderna var en. Återvänd till antagandet om sammanträffande."],
          ["Supplier access rebuilt on least privilege under your control.", "Leverantörens åtkomst uppbyggd igen enligt minsta behörighet under er kontroll."],
          [["Ask: which other suppliers hold your admin sessions?", "Fråga: vilka andra leverantörer har era administratörssessioner?"]]
        )
      },
      {
        id: "p8",
        priority: 2,
        clock: 1440,
        title: L(["Every app that trusted it", "Varje app som litade på den"]),
        twist: L(["The forged trust worked for every one of the {{num.appsFederated}} apps that use your identity platform — including the customer portal.", "Det förfalskade förtroendet fungerade för var och en av de {{num.appsFederated}} appar som använder er identitetsplattform – även kundportalen."]),
        twistKind: "scope",
        branches: [
          { when: { decision: "d6", option: "A" }, narrativeAppend: { en: "Because you notified on what you knew, two counterparties have frozen their data exchange with you until you can say what was read.", sv: "Eftersom ni anmälde utifrån det ni visste har två motparter frusit sitt datautbyte med er tills ni kan säga vad som lästes." } }
        ],
        assumptionChallenged: L(["The exposure was email.", "Exponeringen gällde e-post."]),
        narrative: L([
          "Day two. The response partner widens the review beyond email, to every application that lets people sign in with their company account.\n\nThe identity platform is the front door to far more than mail. Each connected application keeps its own logs, of very different quality, and each may have been opened with a forged key.",
          "Dag två. Incidentpartnern vidgar granskningen bortom e-posten, till varje applikation där folk loggar in med sitt företagskonto.\n\nIdentitetsplattformen är ytterdörren till mycket mer än e-post. Varje ansluten applikation har egna loggar, av mycket varierande kvalitet, och var och en kan ha öppnats med en förfalskad nyckel."
        ]),
        injects: [
          inj("i8-1", 1440, "authLog", "irRetainer", "high", "confirmed", [
            "Forged sign-ins also reached the finance system, the document platform and the customer portal's admin pages. App-side logs vary in quality.",
            "Förfalskade inloggningar nådde också ekonomisystemet, dokumentplattformen och kundportalens administrationssidor. Loggarna i apparna håller varierande kvalitet."
          ], { tests: ["lo1", "lo3"] })
        ],
        questions: {
          technical: [
            q("How do you check every connected app, in order of risk?", "Hur kontrollerar ni varje ansluten app, i riskordning?", ["socLead", "cloudLead"]),
            q("What changes might the attacker have made in those apps?", "Vilka ändringar kan angriparen ha gjort i apparna?", ["socLead", "serviceOwner"]),
            q("Did your earlier cut-offs cover these apps?", "Täckte era tidigare bortkopplingar de här apparna?", ["cloudLead"], "d4")
          ],
          executive: [
            q("Are customers now affected?", "Är kunderna nu drabbade?", ["serviceOwner", "ceo"]),
            q("Does your notification need updating?", "Behöver er anmälan uppdateras?", ["dpo", "legal"]),
            q("Is the operating picture keeping up with the scope?", "Hänger lägesbilden med i omfattningen?", ["incidentCommander"], "d2")
          ]
        },
        challenges: [ch("Each app has a different owner and log format.", "Varje app har en egen ägare och ett eget loggformat.")],
        decision: dec("d8", "incidentCommander", ["How do you organise the review?", "Hur organiserar ni granskningen?"], [
          ["One workstream per critical app with named owners, reported into the operating picture, customer portal first.", "Ett arbetsflöde per kritisk app med utsedda ägare, rapporterat in i lägesbilden, med kundportalen först."],
          ["Let the response partner work through them.", "Låt incidentpartnern beta av dem."],
          ["Review email first, then the rest.", "Granska e-posten först och sedan resten."]
        ], {
          knowns: [["Every federated app was reachable.", "Varje federerad app gick att nå."]],
          uncertainties: [["What was changed in each.", "Vad som ändrades i var och en."]],
          tradeoffs: {
            operational: ["Many workstreams strain coordination.", "Många arbetsflöden belastar samordningen."],
            security: ["Admin pages of the customer portal are high risk.", "Kundportalens administrationssidor är en hög risk."],
            legal: ["Customer impact changes notification duties.", "Påverkan på kunder ändrar anmälningsskyldigheterna."],
            reputational: ["Customers must hear it from you.", "Kunderna måste höra det från er."]
          },
          evaluation: [["Organises by risk with owners feeding one picture", "Organiserar efter risk med ägare som matar en gemensam bild"]],
          pushback: {
            A: [
              pb(["Finance says it's first", "Ekonomi säger att de kommer först"], ["The CFO argues the finance system must come before the customer portal: a payment run goes out tomorrow, and forged sign-ins could have changed bank details. Do you keep the portal first, or reorder?", "Ekonomichefen hävdar att ekonomisystemet måste komma före kundportalen: en betalningskörning går i morgon, och förfalskade inloggningar kan ha ändrat bankuppgifter. Behåller ni kundportalen först, eller ändrar ni ordningen?"]),
              pb(["Apps without owners", "Appar utan ägare"], ["When you try to name owners, several critical apps have nobody, and the same few people are named for the rest. They are already exhausted. Do you push ahead with workstreams nobody can staff?", "När ni försöker utse ägare saknar flera kritiska appar någon alls, och samma få personer står som ägare för resten. De är redan utmattade. Kör ni vidare med arbetsflöden som ingen kan bemanna?"]),
              pb(["The picture can't keep up", "Lägesbilden hinner inte med"], ["A dozen workstreams now report into one operating picture, and its keeper is hours behind. The crisis team is deciding on stale information. Do you cut the number of workstreams, or accept a lagging picture?", "Ett dussin arbetsflöden rapporterar nu in i en lägesbild, och den som ansvarar för den ligger timmar efter. Krisledningen fattar beslut på inaktuell information. Minskar ni antalet arbetsflöden, eller accepterar ni en lägesbild som släpar?"])
            ],
            B: [
              pb(["They don't know your apps", "De känner inte era appar"], ["The response partner asks who owns each app and what normal looks like in it. Nobody has been assigned to answer. Is handing it over really saving you work?", "Incidentpartnern frågar vem som äger varje app och hur det normala ser ut i den. Ingen har fått i uppdrag att svara. Sparar det verkligen arbete att lämna över det?"]),
              pb(["Their order, not yours", "Deras ordning, inte er"], ["The partner works through apps in order of how good the logs are, not business risk. The customer portal is near the bottom of their list. Do you step in and reprioritise?", "Partnern går igenom apparna i ordning efter hur bra loggarna är, inte efter verksamhetsrisk. Kundportalen ligger långt ner på deras lista. Går ni in och prioriterar om?"]),
              pb(["A weekly report", "En veckorapport"], ["The partner plans to report findings weekly, in its own format. Until then, the crisis team does not know what has been checked. How do you run the crisis without that information?", "Partnern planerar att rapportera fynd varje vecka, i sitt eget format. Fram till dess vet krisledningen inte vad som har kontrollerats. Hur leder ni krisen utan den informationen?"])
            ],
            C: [
              pb(["The portal waits", "Kundportalen får vänta"], ["Forged sign-ins reached the customer portal's admin pages. Under this plan, it waits until email is done. If something was changed there, customers are exposed for every day you spend on mail. Is email really first?", "Förfalskade inloggningar nådde kundportalens administrationssidor. Med den här planen får den vänta tills e-posten är klar. Om något ändrades där är kunderna exponerade varje dag ni lägger på e-posten. Är e-posten verkligen först?"]),
              pb(["The payment run", "Betalningskörningen"], ["Finance reminds you that tomorrow's payment run goes out from a system the forged sign-ins also reached. Nobody will have checked it in time. Do you let the run go ahead?", "Ekonomi påminner om att morgondagens betalningskörning går från ett system som de förfalskade inloggningarna också nådde. Ingen hinner kontrollera det. Låter ni körningen gå?"]),
              pb(["Looking where it's familiar", "Att leta där det är bekant"], ["The response partner points out that email is already the best understood part of this incident. Starting there again means the unknowns stay unknown longer. Why look where you have already looked?", "Incidentpartnern påpekar att e-posten redan är den bäst kända delen av incidenten. Att börja där igen betyder att det okända förblir okänt längre. Varför leta där ni redan har letat?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["Workstreams running", "Arbetsflödena igång"], [
              io(["Portal clean so far", "Kundportalen ren hittills"], ["The customer portal workstream reports first results: no changes found on the admin pages so far.", "Arbetsflödet för kundportalen rapporterar de första resultaten: inga ändringar hittade på administrationssidorna hittills."], ["First checks of the customer portal found no changes so far.", "De första kontrollerna av kundportalen har inte hittat några ändringar hittills."]),
              io(["Logs lost", "Loggar förlorade"], ["An exhausted workstream lead makes a mistake while exporting one app's logs, and the only copy is overwritten.", "En utmattad ansvarig för ett arbetsflöde gör ett misstag vid exporten av en apps loggar, och den enda kopian skrivs över."], ["One app's logs were lost during export by an exhausted lead.", "En apps loggar gick förlorade vid en export av en utmattad ansvarig."], { reopen: true }),
              io(["A changed setting", "En ändrad inställning"], ["The document platform workstream finds a sharing setting changed during the hours of forged sign-ins. It may have been a legitimate admin.", "Arbetsflödet för dokumentplattformen hittar en delningsinställning som ändrades under timmarna med förfalskade inloggningar. Det kan ha varit en behörig administratör."], ["A sharing setting on the document platform changed; the cause is unclear.", "En delningsinställning i dokumentplattformen ändrades; orsaken är oklar."])
            ]),
            ir("i2", { notChosen: "A" }, ["No owners, no order", "Inga ägare, ingen ordning"], [
              io(["Steady progress", "Stadiga framsteg"], ["The first day of the review finds nothing new. The CIO says the approach is clearly working.", "Den första dagen av granskningen hittar inget nytt. IT-chefen säger att arbetssättet uppenbarligen fungerar."], ["The first day of the review found nothing new.", "Den första dagen av granskningen hittade inget nytt."]),
              io(["A customer notices", "En kund märker något"], ["A customer reports that its details on the customer portal were changed, and that nobody on its side did it.", "En kund rapporterar att dess uppgifter i kundportalen har ändrats, och att ingen hos dem har gjort det."], ["A customer says its portal details were changed without its knowledge.", "En kund säger att dess uppgifter i kundportalen ändrades utan dess vetskap."], { reopen: true, meters: { trust: -1 } }),
              io(["Who checks finance?", "Vem kontrollerar ekonomi?"], ["The finance system's owner asks who is reviewing their system. Nobody has told them, and nobody is sure.", "Ägaren till ekonomisystemet frågar vem som granskar systemet. Ingen har sagt något till hen, och ingen vet säkert."], ["The finance system had no named reviewer when its owner asked.", "Ekonomisystemet saknade en utsedd granskare när ägaren frågade."])
            ]),
            ir("i3", { chosen: "A" }, ["Workstreams collide", "Arbetsflöden krockar"], [
              io(["Volunteers step up", "Frivilliga kliver fram"], ["Volunteers come forward from across the company to staff the workstreams. Every critical app has a named owner by noon.", "Frivilliga från hela företaget anmäler sig för att bemanna arbetsflödena. Varje kritisk app har en utsedd ägare till lunch."], ["Every critical app had a named owner by noon.", "Varje kritisk app hade en utsedd ägare till lunch."]),
              io(["Locked out twice", "Utelåst två gånger"], ["Two workstreams find the same admin account in different apps and each locks it out. The admin who needs it for both is now stuck.", "Två arbetsflöden hittar samma administratörskonto i olika appar och låser ute det var för sig. Administratören som behöver det i båda sitter nu fast."], ["Two workstreams locked out the same admin account independently.", "Två arbetsflöden låste ute samma administratörskonto var för sig."], { reopen: true }),
              io(["Hold the payment run?", "Stoppa betalningskörningen?"], ["The finance workstream asks to delay tomorrow's payment run until its review is done. The CFO wants a yes or no within the hour.", "Arbetsflödet för ekonomi vill skjuta upp morgondagens betalningskörning tills granskningen är klar. Ekonomichefen vill ha ett ja eller nej inom en timme."], ["Finance has asked to delay tomorrow's payment run.", "Ekonomi har bett att morgondagens betalningskörning skjuts upp."])
            ]),
            ir("i4", { chosen: "A" }, ["Telling customers", "Att berätta för kunderna"], [
              io(["Appreciated", "Uppskattat"], ["Customers told up front that the portal is under review say they appreciate hearing it first from you.", "Kunder som får veta i förväg att kundportalen granskas säger att de uppskattar att höra det först från er."], ["Customers appreciated being told about the portal review.", "Kunderna uppskattade att få veta om granskningen av kundportalen."]),
              io(["The phones light up", "Telefonerna går varma"], ["The notice about the review makes customers anxious. Customer service is flooded with calls it cannot answer.", "Beskedet om granskningen gör kunderna oroliga. Kundtjänst översvämmas av samtal som den inte kan besvara."], ["Customer service is flooded with anxious calls about the portal.", "Kundtjänst översvämmas av oroliga samtal om kundportalen."], { reopen: true, meters: { trust: -1 } }),
              io(["Their own regulator", "Deras egen tillsyn"], ["A customer asks whether it now has to report to its own regulator because of your incident. You cannot advise them.", "En kund frågar om den nu måste rapportera till sin egen tillsynsmyndighet på grund av er incident. Ni kan inte ge dem råd."], ["A customer asked whether it must report your incident itself.", "En kund har frågat om den själv måste rapportera er incident."])
            ]),
            ir("i5", { chosen: "B" }, ["The partner's pace", "Partnerns takt"], [
              io(["Three apps a day", "Tre appar om dagen"], ["The response partner clears three apps on its first day. At that pace, the review looks manageable.", "Incidentpartnern klarar av tre appar den första dagen. I den takten ser granskningen hanterbar ut."], ["The partner reviewed three apps on its first day.", "Partnern granskade tre appar den första dagen."]),
              io(["Over the limit", "Över gränsen"], ["The partner's estimate for all the apps is far above what the insurer has approved. Somebody has to choose which apps get reviewed.", "Partnerns uppskattning för alla appar ligger långt över vad försäkringsbolaget har godkänt. Någon måste välja vilka appar som granskas."], ["The full app review would exceed what the insurer approved.", "En fullständig granskning av apparna skulle överstiga vad försäkringsbolaget har godkänt."], { reopen: true }),
              io(["Who gives access?", "Vem ger åtkomst?"], ["The partner's analysts need accounts inside each app to look properly. Nobody has said who may hand those out.", "Partnerns analytiker behöver konton i varje app för att kunna titta ordentligt. Ingen har sagt vem som får dela ut dem."], ["Nobody is authorised to give the partner access inside the apps.", "Ingen har mandat att ge partnern åtkomst i apparna."])
            ]),
            ir("i6", { chosen: "B" }, ["The partner's team", "Partnerns team"], [
              io(["No anomalies yet", "Inga avvikelser ännu"], ["The partner's interim note says it found no anomalies in the first five apps.", "Partnerns preliminära anteckning säger att den inte har hittat några avvikelser i de första fem apparna."], ["The partner found no anomalies in the first five apps.", "Partnern hittade inga avvikelser i de första fem apparna."]),
              io(["Called away", "Bortkallade"], ["Another affected organisation needs the partner urgently, and it halves the team working for you.", "En annan drabbad organisation behöver partnern akut, och partnern halverar teamet som arbetar åt er."], ["The partner halved its team on your review.", "Partnern halverade sitt team för er granskning."], { reopen: true }),
              io(["A scale nobody reads", "En skala som ingen förstår"], ["The partner's findings use a severity scale nobody on your crisis team understands. Is “level 3” bad?", "Partnerns fynd använder en allvarlighetsskala som ingen i krisledningen förstår. Är ”nivå 3” illa?"], ["Nobody on the crisis team understands the partner's severity scale.", "Ingen i krisledningen förstår partnerns allvarlighetsskala."])
            ]),
            ir("i7", { chosen: "C" }, ["Email, again", "E-post, igen"], [
              io(["A sharper picture", "En skarpare bild"], ["The email review narrows down which folders were opened in two of the mailboxes. It feels like progress.", "Granskningen av e-posten ringar in vilka mappar som öppnades i två av e-postlådorna. Det känns som framsteg."], ["The email review narrowed down folders opened in two mailboxes.", "Granskningen av e-posten ringade in öppnade mappar i två e-postlådor."]),
              io(["A helpful owner", "En hjälpsam ägare"], ["While waiting their turn, one app owner checks their own app unofficially and changes a setting. The change overwrites evidence.", "Medan en appägare väntar på sin tur kontrollerar hen sin egen app inofficiellt och ändrar en inställning. Ändringen skriver över spår."], ["An app owner's unofficial check overwrote evidence.", "En appägares inofficiella kontroll skrev över spår."], { reopen: true }),
              io(["The same pattern", "Samma mönster"], ["The email review finds a sign-in pattern that also appears in another app's log. Nobody is assigned to that app yet.", "Granskningen av e-posten hittar ett inloggningsmönster som också syns i en annan apps logg. Ingen är tilldelad den appen ännu."], ["A sign-in pattern from email also appears in an unreviewed app.", "Ett inloggningsmönster från e-posten syns också i en ogranskad app."])
            ]),
            ir("i8", { chosen: "C" }, ["The rest wait", "Resten får vänta"], [
              io(["Owners accept", "Ägarna accepterar"], ["The other app owners accept the order and prepare their logs while they wait.", "De övriga appägarna godtar ordningen och förbereder sina loggar medan de väntar."], ["Other app owners are preparing logs while they wait.", "De övriga appägarna förbereder loggar medan de väntar."]),
              io(["Three days of logs", "Tre dagars loggar"], ["The document platform keeps its logs for three days. By the time email is done, its records from the forged sign-ins will be gone.", "Dokumentplattformen sparar sina loggar i tre dagar. När e-posten är klar kommer dess uppgifter från de förfalskade inloggningarna att vara borta."], ["The document platform's logs expire before its review can start.", "Dokumentplattformens loggar försvinner innan granskningen av den kan börja."], { reopen: true }),
              io(["Three answers", "Tre svar"], ["The CIO asks for the current scope in one sentence. Three people give three different answers.", "IT-chefen ber om den aktuella omfattningen i en mening. Tre personer ger tre olika svar."], ["Nobody could state the current scope consistently.", "Ingen kunde beskriva den aktuella omfattningen på ett enhetligt sätt."])
            ])
          ]
        }),
        facilitator: fac(
          ["Scope explodes. The operating picture is now the main tool.", "Omfattningen exploderar. Lägesbilden är nu det viktigaste verktyget."],
          ["Risk-ordered workstreams feeding one picture.", "Arbetsflöden i riskordning som matar en gemensam bild."],
          [["Ask: can anyone in the room state the current scope in one sentence?", "Fråga: kan någon i rummet beskriva den aktuella omfattningen i en mening?"]]
        )
      },
      {
        id: "p9",
        priority: 3,
        clock: 2880,
        title: L(["National coordination", "Nationell samordning"]),
        twist: L(["{{reg.csirt|cap}} is coordinating all of the supplier's customers and asks you to share indicators — your lawyers advise caution.", "{{reg.csirt|cap}} samordnar alla leverantörens kunder och ber er dela indikatorer – era jurister råder till försiktighet."]),
        twistKind: "authority",
        assumptionChallenged: L(["This is our incident to manage.", "Det här är vår incident att hantera."]),
        narrative: L([
          "Day three. A national coordination call brings together dozens of organisations that use the same supplier.\n\nSome of them have not yet found anything, because they do not know what to look for. You do. Sharing would help them; your own lawyers are thinking about the claim against the supplier.",
          "Dag tre. Ett nationellt samordningsmöte samlar dussintals organisationer som använder samma leverantör.\n\nEn del av dem har ännu inte hittat något, eftersom de inte vet vad de ska leta efter. Det vet ni. Att dela skulle hjälpa dem; era egna jurister tänker på anspråket mot leverantören."
        ]),
        injects: [
          inj("i9-1", 2880, "email", "csirt", "high", "confirmed", [
            "{{reg.csirt|cap}}: “{{num.supplierCustomers}} organisations are potentially affected. Please share your indicators and timeline so others can check their environments.”",
            "{{reg.csirt|cap}}: ”{{num.supplierCustomers}} organisationer kan vara drabbade. Dela era indikatorer och er tidslinje så att andra kan kontrollera sina miljöer.”"
          ], { tests: ["lo1"] }),
          inj("i9-2", 2910, "email", "management", "medium", "confirmed", [
            "Legal: “Sharing details may affect our claim against the supplier. Let us review everything first.”",
            "Juristerna: ”Att dela detaljer kan påverka vårt anspråk mot leverantören. Låt oss granska allt först.”"
          ], { optional: true, tests: ["lo2"] })
        ],
        questions: {
          technical: [
            q("What can you share without exposing sensitive details?", "Vad kan ni dela utan att exponera känsliga detaljer?", ["ciso", "socLead"]),
            q("What can you learn from other victims?", "Vad kan ni lära er av andra drabbade?", ["socLead"]),
            q("Did the app review find indicators worth sharing?", "Hittade granskningen av apparna indikatorer som är värda att dela?", ["socLead"], "d8")
          ],
          executive: [
            q("Who decides on sharing: legal or security?", "Vem beslutar om delning: juristerna eller säkerhet?", ["ceo", "legal"]),
            q("What do you owe other victims?", "Vad är ni skyldiga andra drabbade?", ["ceo"]),
            q("Does your supplier decision fit the coordinated response?", "Passar ert beslut om leverantören in i den samordnade hanteringen?", ["cio"], "d7")
          ]
        },
        challenges: [ch("Other organisations are still compromised while you deliberate.", "Andra organisationer är fortfarande komprometterade medan ni överlägger.")],
        decision: dec("d9", "ceo", ["Do you share?", "Delar ni?"], [
          ["Share technical indicators now through the CSIRT; let legal review the narrative, not the indicators.", "Dela tekniska indikatorer nu via CSIRT; låt juristerna granska beskrivningen, inte indikatorerna."],
          ["Share after a full legal review.", "Dela efter en fullständig juridisk granskning."],
          ["Don't share yet: the indicators show how far inside the attacker got, and your lawyers say that is evidence.", "Dela inte ännu: indikatorerna visar hur långt in angriparen kom, och juristerna säger att det är bevisning."]
        ], {
          knowns: [["Many organisations are at risk.", "Många organisationer är i riskzonen."]],
          uncertainties: [["How sharing affects your claim.", "Hur delning påverkar ert anspråk."]],
          tradeoffs: {
            operational: ["Sharing takes analyst time.", "Delning tar analytikertid."],
            security: ["Indicators lose value with every day of delay.", "Indikatorer förlorar i värde för varje dags försening."],
            legal: ["Narrative statements carry more risk than indicators.", "Beskrivande uttalanden innebär större risk än indikatorer."],
            reputational: ["Withholding helps no one and may become known.", "Att hålla inne hjälper ingen och kan bli känt."]
          },
          evaluation: [["Shares quickly while managing legal risk", "Delar snabbt och hanterar samtidigt den juridiska risken"]],
          pushback: {
            A: [
              pb(["Where is the line?", "Var går gränsen?"], ["Legal points out that a timeline of indicators shows exactly how far in the attacker got and when you noticed. The line between indicator and narrative is thinner than it sounds. Who decides what counts as which?", "Juristen påpekar att en tidslinje med indikatorer visar exakt hur långt in angriparen kom och när ni märkte det. Gränsen mellan indikator och beskrivning är tunnare än den låter. Vem avgör vad som är vad?"]),
              pb(["The attacker reads it too", "Angriparen läser också"], ["Shared indicators spread fast, and the attacker may see them too. If they change infrastructure, your own detection rules stop working. Do you share everything, or hold some back?", "Delade indikatorer sprids snabbt, och angriparen kan också se dem. Om de byter infrastruktur slutar era egna detekteringsregler att fungera. Delar ni allt, eller håller ni inne en del?"]),
              pb(["Your name in the press", "Ert namn i pressen"], ["A day after sharing, a journalist calls: another organisation's staff have mentioned that the indicators came from you. Your name is now attached to the incident publicly. Was sharing still worth it, and what do you say?", "En dag efter delningen ringer en journalist: personal hos en annan organisation har nämnt att indikatorerna kom från er. Ert namn är nu offentligt kopplat till incidenten. Var delningen fortfarande värd det, och vad säger ni?"])
            ],
            B: [
              pb(["A week of review", "En veckas granskning"], ["Legal estimates a full review will take a week. By then, the indicators will be old and the attacker will have moved on. Is a careful review of stale data worth anything to anyone?", "Juristerna uppskattar att en fullständig granskning tar en vecka. Då är indikatorerna gamla och angriparen har gått vidare. Är en noggrann granskning av inaktuella uppgifter värd något för någon?"]),
              pb(["“We could have found it”", "”Vi kunde ha hittat det”"], ["The CSIRT calls: another organisation just found the same forged trust in its own platform, and says your indicators would have shown it days earlier. How do you answer that while your review continues?", "CSIRT ringer: en annan organisation har just hittat samma förfalskade förtroende i sin plattform och säger att era indikatorer hade visat det flera dagar tidigare. Hur svarar ni på det medan er granskning pågår?"]),
              pb(["Shared informally anyway", "Delat informellt ändå"], ["The SOC lead admits that analysts have already passed some indicators to peers at other affected organisations, outside any approval. The review now covers something already shared. What do you do about it?", "SOC-chefen medger att analytiker redan har gett vissa indikatorer till kollegor på andra drabbade organisationer, utan något godkännande. Granskningen gäller nu något som redan har delats. Vad gör ni åt det?"])
            ],
            C: [
              pb(["Others still compromised", "Andra fortfarande drabbade"], ["Every day you hold back, organisations that use the same supplier remain compromised without knowing it. The CSIRT has noted that you were asked. How will you explain that later?", "Varje dag ni håller inne förblir organisationer som använder samma leverantör komprometterade utan att veta om det. CSIRT har noterat att ni blev tillfrågade. Hur förklarar ni det i efterhand?"]),
              pb(["It will become known", "Det kommer att bli känt"], ["Withholding indicators to protect a legal claim will not stay secret among dozens of victims on the same call. Your customers may read that you chose your claim over their safety. Is the claim worth that?", "Att hålla inne indikatorer för att skydda ett juridiskt anspråk kommer inte att förbli hemligt bland dussintals drabbade i samma samtal. Era kunder kan få läsa att ni valde anspråket framför deras säkerhet. Är anspråket värt det?"]),
              pb(["Your team disagrees", "Ert team håller inte med"], ["The CISO says the security team sees this as a matter of duty, not law, and morale is suffering. Some analysts ask whether they would be allowed to help peers privately. What do you tell them?", "Säkerhetschefen säger att säkerhetsteamet ser det här som en fråga om plikt, inte juridik, och att stämningen blir sämre. Några analytiker frågar om de får hjälpa kollegor privat. Vad säger ni till dem?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["Indicators out", "Indikatorerna delade"], [
              io(["Others find it", "Andra hittar det"], ["Within hours, two organisations find the same forged trust in their own platforms using your indicators, and thank you on the coordination call.", "Inom några timmar hittar två organisationer samma förfalskade förtroende i sina egna plattformar med hjälp av era indikatorer, och tackar er under samordningsmötet."], ["Two organisations found the forged trust using your indicators.", "Två organisationer hittade det förfalskade förtroendet med era indikatorer."]),
              io(["The supplier's lawyers", "Leverantörens jurister"], ["The supplier's lawyers write that your shared timeline implies blame, and that they reserve their rights.", "Leverantörens jurister skriver att er delade tidslinje antyder skuld, och att de förbehåller sig sina rättigheter."], ["The supplier's lawyers have reserved their rights over the shared timeline.", "Leverantörens jurister har förbehållit sig sina rättigheter kring tidslinjen."], { reopen: true }),
              io(["Infrastructure goes dark", "Infrastrukturen släcks"], ["The infrastructure named in your indicators goes offline within a day. Either sharing worked, or the attacker has moved on and will be harder to track.", "Infrastrukturen som era indikatorer pekar ut försvinner inom ett dygn. Antingen fungerade delningen, eller så har angriparen gått vidare och blir svårare att spåra."], ["The attacker's known infrastructure went offline after you shared.", "Angriparens kända infrastruktur försvann efter att ni delade."])
            ]),
            ir("i2", { notChosen: "A" }, ["Holding back", "Att hålla inne"], [
              io(["A strong claim", "Ett starkt anspråk"], ["Legal reports that the claim against the supplier looks strong and is untouched by anything you have said.", "Juristerna rapporterar att anspråket mot leverantören ser starkt ut och inte påverkas av något ni har sagt."], ["Legal assesses the claim against the supplier as strong.", "Juristerna bedömer anspråket mot leverantören som starkt."]),
              io(["Found too late", "Hittat för sent"], ["Another of the supplier's customers finds the same forged trust days later than it could have, and asks the coordination call why nobody warned them.", "En annan av leverantörens kunder hittar samma förfalskade förtroende flera dagar senare än nödvändigt, och frågar under samordningsmötet varför ingen varnade dem."], ["Another victim found the trust late and asks why nobody warned them.", "En annan drabbad hittade förtroendet sent och frågar varför ingen varnade."], { reopen: true }),
              io(["The CSIRT shares its own", "CSIRT delar sina egna"], ["{{reg.csirt|cap}} publishes indicators from another victim that partly overlap yours. Your silence now matters less, or looks worse.", "{{reg.csirt|cap}} publicerar indikatorer från en annan drabbad som delvis överlappar era. Er tystnad spelar nu mindre roll, eller ser sämre ut."], ["The CSIRT published overlapping indicators from another victim.", "CSIRT har publicerat överlappande indikatorer från en annan drabbad."])
            ]),
            ir("i3", { chosen: "A" }, ["Through the CSIRT", "Via CSIRT"], [
              io(["Anonymised", "Anonymiserat"], ["{{reg.csirt|cap}} strips your name before passing on the indicators. Legal is reassured.", "{{reg.csirt|cap}} tar bort ert namn innan indikatorerna förs vidare. Juristen är lugnad."], ["The CSIRT shared your indicators without your name.", "CSIRT delade era indikatorer utan ert namn."]),
              io(["Wider than expected", "Bredare än väntat"], ["{{reg.csirt|cap}} shares the indicators with a far wider group than you expected, including partners abroad. Legal objects.", "{{reg.csirt|cap}} delar indikatorerna med en betydligt bredare krets än ni väntade er, däribland partner utomlands. Juristen protesterar."], ["Your indicators were shared more widely than you expected.", "Era indikatorer delades bredare än ni väntade er."], { reopen: true }),
              io(["More, please", "Mer, tack"], ["{{reg.csirt|cap}} thanks you and asks for your full timeline as well. That is exactly the narrative legal wanted to review.", "{{reg.csirt|cap}} tackar och ber också om er fullständiga tidslinje. Det är precis den beskrivning som juristen ville granska."], ["The CSIRT has asked for your full timeline too.", "CSIRT har också bett om er fullständiga tidslinje."])
            ]),
            ir("i4", { chosen: "A" }, ["Reviewing the narrative", "Att granska beskrivningen"], [
              io(["Quick agreement", "Snabb enighet"], ["Legal and security agree on the narrative within an afternoon. Both feel heard.", "Juristen och säkerhet enas om beskrivningen på en eftermiddag. Båda känner sig hörda."], ["Legal and security agreed the narrative in an afternoon.", "Juristen och säkerhet enades om beskrivningen på en eftermiddag."]),
              io(["Misread", "Feltolkat"], ["With no narrative yet, others read your bare indicators wrongly. One organisation tells its staff the attack came through email.", "Utan någon beskrivning ännu tolkar andra era nakna indikatorer fel. En organisation säger till sin personal att angreppet kom via e-post."], ["Your indicators were misread without the narrative.", "Era indikatorer feltolkades utan beskrivningen."], { reopen: true }),
              io(["The insurer asks", "Försäkringsbolaget frågar"], ["{{supplier.insurer}} asks whether sharing was cleared with it first. Nobody had thought to ask.", "{{supplier.insurer}} frågar om delningen stämdes av med dem först. Ingen hade tänkt på att fråga."], ["The insurer asked whether sharing had been cleared with it.", "Försäkringsbolaget frågade om delningen hade stämts av med dem."])
            ]),
            ir("i5", { chosen: "B" }, ["The review queue", "Granskningskön"], [
              io(["Two days", "Två dagar"], ["Legal finishes in two days instead of a week. The indicators go out fresher than feared.", "Juristen blir klar på två dagar i stället för en vecka. Indikatorerna går ut fräschare än befarat."], ["Legal finished its review in two days.", "Juristen blev klar med granskningen på två dagar."]),
              io(["An outside firm", "En extern byrå"], ["Legal hands the review to an outside law firm, which asks for the full forensic file. Your evidence is about to leave the building.", "Juristen lämnar granskningen till en extern advokatbyrå, som begär hela den forensiska akten. Er bevisning är på väg ut ur huset."], ["An outside law firm wants the full forensic file.", "En extern advokatbyrå vill ha hela den forensiska akten."], { reopen: true }),
              io(["Addresses as personal data", "Adresser som personuppgifter"], ["Legal flags that some indicators include addresses that may count as personal data. Nobody knows whether that stops sharing.", "Juristen påpekar att en del indikatorer innehåller adresser som kan räknas som personuppgifter. Ingen vet om det hindrar delning."], ["Some indicators may contain personal data.", "En del indikatorer kan innehålla personuppgifter."])
            ]),
            ir("i6", { chosen: "B" }, ["Peers keep waiting", "De andra väntar"], [
              io(["Understood", "Förstått"], ["{{reg.csirt|cap}} says it understands the need for review and will wait for your indicators.", "{{reg.csirt|cap}} säger att den förstår behovet av granskning och väntar på era indikatorer."], ["The CSIRT agreed to wait for your review.", "CSIRT gick med på att vänta på er granskning."]),
              io(["Left outside", "Lämnade utanför"], ["{{reg.csirt|cap}} stops inviting you to the smaller working group until you share. You lose sight of what others are finding.", "{{reg.csirt|cap}} slutar bjuda in er till den mindre arbetsgruppen tills ni delar. Ni tappar insyn i vad andra hittar."], ["You were left out of the CSIRT's working group until you share.", "Ni lämnades utanför CSIRT:s arbetsgrupp tills ni delar."], { reopen: true }),
              io(["Given, not taken", "Givet, inte taget"], ["Peers start sending you their own indicators, clearly expecting yours in return.", "Andra börjar skicka sina egna indikatorer till er, uppenbart i väntan på era i gengäld."], ["Peers are sharing indicators with you and expect yours in return.", "Andra delar indikatorer med er och väntar sig era i gengäld."])
            ]),
            ir("i7", { chosen: "C" }, ["The evidence strategy", "Bevisstrategin"], [
              io(["Counsel agrees", "Ombudet håller med"], ["Outside counsel backs the decision to hold the indicators as evidence for now.", "Det externa ombudet stöder beslutet att tills vidare behålla indikatorerna som bevisning."], ["Outside counsel supported holding the indicators back.", "Det externa ombudet stödde att indikatorerna hålls inne."]),
              io(["Not privileged", "Inte skyddat"], ["Outside counsel says the indicators are not protected evidence anyway. Holding them back gains you little in court.", "Det externa ombudet säger att indikatorerna inte är skyddad bevisning ändå. Att hålla inne dem vinner ni lite på i domstol."], ["Counsel says withholding the indicators gains little legally.", "Ombudet säger att det ger lite juridiskt att hålla inne indikatorerna."], { reopen: true }),
              io(["A trade offer", "Ett bytesbud"], ["{{supplier.msp}} offers to share its own indicators if you share yours. It might help, or help their defence.", "{{supplier.msp}} erbjuder sig att dela sina egna indikatorer om ni delar era. Det kan hjälpa, eller hjälpa deras försvar."], ["The supplier offered to swap indicators with you.", "Leverantören erbjöd sig att byta indikatorer med er."])
            ]),
            ir("i8", { chosen: "C" }, ["The press asks", "Pressen frågar"], [
              io(["Nobody notices", "Ingen märker något"], ["The press does not pick up the coordination call. Your choice stays inside the room.", "Pressen tar inte upp samordningsmötet. Ert val stannar i rummet."], ["The press did not pick up the coordination call.", "Pressen uppmärksammade inte samordningsmötet."]),
              io(["“One victim refused”", "”En drabbad vägrade”"], ["A journalist reports that one large victim refused to share with others, without naming it. People start guessing who.", "En journalist rapporterar att en stor drabbad organisation vägrade dela med andra, utan att namnge den. Folk börjar gissa vem."], ["A report says an unnamed large victim refused to share.", "En rapport säger att en icke namngiven stor drabbad vägrade dela."], { reopen: true, meters: { media: 1 } }),
              io(["In writing", "Skriftligt"], ["{{reg.csirt|cap}} asks you to confirm in writing that you decline to share. Nobody wants to sign it.", "{{reg.csirt|cap}} ber er bekräfta skriftligt att ni avböjer att dela. Ingen vill skriva under."], ["The CSIRT wants written confirmation that you decline to share.", "CSIRT vill ha skriftlig bekräftelse på att ni avböjer att dela."])
            ])
          ]
        }),
        facilitator: fac(
          ["Your crisis is part of a bigger one. Watch whether the group thinks beyond itself.", "Er kris är en del av en större. Se om gruppen tänker bortom sig själv."],
          ["Prompt indicator sharing with legal review of narrative only.", "Snabb delning av indikatorer med juridisk granskning enbart av beskrivningen."],
          [["Ask: what would you want another victim to share with you?", "Fråga: vad skulle ni vilja att en annan drabbad delade med er?"]]
        )
      },
      {
        id: "p10",
        priority: 4,
        clock: 10080,
        title: L(["After the storm", "Efter stormen"]),
        twist: L(["Rebuilding identity will take weeks, and the crisis team is exhausted. The board asks what the operating picture missed.", "Att bygga om identitetsplattformen tar veckor, och krisledningen är utmattad. Styrelsen frågar vad lägesbilden missade."]),
        twistKind: "impact",
        reconsider: { decision: "d5", pressure: { en: "The board asks what the operating picture missed. Did the way you took control of communication work, or would you change it?", sv: "Styrelsen frågar vad lägesbilden missade. Fungerade ert sätt att ta kontroll över kommunikationen, eller skulle ni ändra det?" } },
        assumptionChallenged: L(["When control is back, the crisis is over.", "När kontrollen är tillbaka är krisen över."]),
        narrative: L([
          "A week later. The board meets to review the incident, with the executive team that ran the crisis.\n\nThe attacker is out, but rebuilding trust in the identity platform will take weeks, and the crisis team is exhausted. The chair has prepared three questions and wants straight answers.",
          "En vecka senare. Styrelsen möts för att gå igenom incidenten, tillsammans med ledningsgruppen som ledde krisen.\n\nAngriparen är ute, men att återuppbygga förtroendet för identitetsplattformen tar veckor, och krisledningen är utmattad. Ordföranden har förberett tre frågor och vill ha raka svar."
        ]),
        injects: [
          inj("i10-1", 10080, "executiveMessage", "management", "medium", "confirmed", [
            "The chair: “I want to know three things: when we lost control, why we didn't know, and what will be different next time.”",
            "Ordföranden: ”Jag vill veta tre saker: när vi förlorade kontrollen, varför vi inte visste det och vad som kommer att vara annorlunda nästa gång.”"
          ], { tests: ["lo1", "lo2"] })
        ],
        charts: [{
          id: "c10-timeline", type: "timeline",
          title: L(["When control was lost, and regained", "När kontrollen förlorades, och återtogs"]),
          data: () => ({ events: [
            { at: -180, kind: "attacker", label: L(["Trust added; break-glass disabled", "Förtroende tillagt; nödkonton inaktiverade"]) },
            { at: 0, kind: "inject", label: L(["Sign-in glitch reported", "Inloggningsfel rapporterat"]) },
            { at: 60, kind: "decision", label: L(["Crisis team convened", "Krisledningen sammankallad"]) },
            { at: 360, kind: "decision", label: L(["One voice established", "En röst etablerad"]) },
            { at: 600, kind: "decision", label: L(["Control regained", "Kontrollen återtagen"]) }
          ] })
        }],
        questions: {
          technical: [
            q("How do you rebuild trust in the identity platform?", "Hur bygger ni upp förtroendet för identitetsplattformen igen?", ["cloudLead", "ciso"]),
            q("How will break-glass accounts be protected and tested?", "Hur ska nödkontona skyddas och testas?", ["cloudLead"]),
            q("Which changes to supplier access are now in place?", "Vilka ändringar av leverantörsåtkomsten är nu på plats?", ["supplierManager"], "d7")
          ],
          executive: [
            q("What did the operating picture miss, and why?", "Vad missade lägesbilden, och varför?", ["incidentCommander"]),
            q("Did decision authority stay clear throughout?", "Var beslutsmandatet tydligt hela tiden?", ["ceo"]),
            q("Which first-hour decision would you most like to have made differently?", "Vilket beslut från den första timmen skulle ni helst ha fattat annorlunda?", ["cio"], "d1")
          ]
        },
        challenges: [ch("The board wants named owners for every improvement.", "Styrelsen vill ha utsedda ägare för varje förbättring.")],
        decision: dec("d10", "ceo", ["What do you commit to?", "Vad åtar ni er?"], [
          ["Tested break-glass, no standing supplier admin, a practised crisis structure with an operating-picture role, and a board-level owner.", "Testade nödkonton, ingen stående administratörsåtkomst för leverantörer, en övad krisorganisation med en roll för lägesbilden och en ägare på styrelsenivå."],
          ["Technical fixes to identity and suppliers.", "Tekniska åtgärder för identitetsplattformen och leverantörerna."],
          ["An external review of the response.", "En extern granskning av hanteringen."]
        ], {
          knowns: [["Identity, suppliers and command all failed in places.", "Identitetsplattform, leverantörer och ledning brast alla på olika ställen."]],
          uncertainties: [["Whether the attacker kept other access.", "Om angriparen har kvar annan åtkomst."]],
          tradeoffs: {
            operational: ["Practising crisis structure takes executive time.", "Att öva krisorganisationen tar ledningens tid."],
            security: ["Technical fixes alone repeat the command failures.", "Tekniska åtgärder ensamma upprepar ledningsbristerna."],
            legal: ["Regulators will expect governance improvements.", "Tillsynsmyndigheterna kommer att förvänta sig förbättrad styrning."],
            reputational: ["A credible plan reassures customers and the board.", "En trovärdig plan lugnar kunder och styrelse."]
          },
          evaluation: [["Commits to governance and practice, not only technology", "Åtar sig styrning och övning, inte bara teknik"]],
          pushback: {
            A: [
              pb(["Same tired people", "Samma trötta personer"], ["Every commitment lands on the same few people who ran the crisis and are already exhausted. Four programmes at once is a promise they cannot keep this year. Which one do you drop?", "Varje åtagande hamnar hos samma få personer som ledde krisen och redan är utmattade. Fyra program samtidigt är ett löfte de inte kan hålla i år. Vilket stryker ni?"]),
              pb(["The supplier's night work", "Leverantörens nattarbete"], ["No standing supplier admin means the supplier can no longer fix things overnight without your approval. Someone in your organisation must be reachable at night to approve. Who is that, and are they paid for it?", "Ingen stående administratörsåtkomst för leverantörer innebär att leverantören inte längre kan åtgärda saker på natten utan ert godkännande. Någon hos er måste vara nåbar på natten för att godkänna. Vem är det, och får hen betalt för det?"]),
              pb(["Which board member?", "Vilken styrelseledamot?"], ["The chair accepts a board-level owner, then asks: which board member, by name? Nobody volunteers, and each has a reason why it should be someone else. Without a name, is the commitment real?", "Ordföranden accepterar en ägare på styrelsenivå och frågar sedan: vilken ledamot, med namn? Ingen anmäler sig, och alla har ett skäl till varför det borde vara någon annan. Utan ett namn, är åtagandet verkligt?"])
            ],
            B: [
              pb(["Not what the chair asked", "Inte vad ordföranden frågade"], ["The chair asked why you didn't know you had lost control. Technical fixes to identity and suppliers do not answer that. What do you say when the chair repeats the question?", "Ordföranden frågade varför ni inte visste att ni hade förlorat kontrollen. Tekniska åtgärder för identitet och leverantörer besvarar inte det. Vad säger ni när ordföranden upprepar frågan?"]),
              pb(["Three versions, again", "Tre versioner, igen"], ["Three executives gave three different accounts on the first day. Nothing in this plan changes how the next crisis is led or who speaks. What stops it from happening again?", "Tre chefer gav tre olika beskrivningar den första dagen. Inget i den här planen ändrar hur nästa kris leds eller vem som talar. Vad hindrar att det händer igen?"]),
              pb(["The regulator's follow-up", "Tillsynsmyndighetens uppföljning"], ["The regulator's follow-up letter asks what governance changes you have made. A list of technical fixes is all you would have. Is that the answer you want on record?", "Tillsynsmyndighetens uppföljande brev frågar vilka förändringar i styrningen ni har gjort. En lista med tekniska åtgärder är allt ni skulle ha. Är det svaret ni vill ha dokumenterat?"])
            ],
            C: [
              pb(["Months before anything", "Månader innan något händer"], ["An external review will take months to report. In the meantime, the break-glass accounts are untested and supplier access unchanged. What happens if the same thing starts again next month?", "En extern granskning tar månader innan den rapporterar. Under tiden är nödkontona otestade och leverantörens åtkomst oförändrad. Vad händer om samma sak börjar igen nästa månad?"]),
              pb(["You already know", "Ni vet redan"], ["The chair points out that the team in this room already knows most of what went wrong. A review may only confirm it, at the cost of time. Is this a decision, or a way of postponing one?", "Ordföranden påpekar att teamet i det här rummet redan vet det mesta om vad som gick fel. En granskning kanske bara bekräftar det, på bekostnad av tid. Är det här ett beslut, eller ett sätt att skjuta upp ett?"]),
              pb(["Interviews with an exhausted team", "Intervjuer med ett utmattat team"], ["The reviewers want to interview everyone who ran the crisis, the same people now rebuilding identity. Several say they cannot spare the time. Whose work waits for the review?", "Granskarna vill intervjua alla som ledde krisen, samma personer som nu bygger om identitetsplattformen. Flera säger att de inte har tid. Vems arbete får vänta på granskningen?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["Commitments made", "Åtagandena gjorda"], [
              io(["An owner on the spot", "En ägare på stående fot"], ["The chair accepts the plan and names a board member as its owner on the spot. The meeting ends early.", "Ordföranden godtar planen och utser en styrelseledamot som ägare på stående fot. Mötet slutar tidigt."], ["The chair named a board-level owner for the programme.", "Ordföranden utsåg en ägare för programmet på styrelsenivå."]),
              io(["The first test fails", "Det första testet misslyckas"], ["A week later, the first break-glass test fails: one account works, but nobody can find the credentials for the second.", "En vecka senare misslyckas det första testet av nödkontona: ett konto fungerar, men ingen hittar inloggningsuppgifterna till det andra."], ["The first break-glass test after the incident failed.", "Det första testet av nödkontona efter incidenten misslyckades."], { reopen: true }),
              io(["The supplier's price", "Leverantörens pris"], ["The supplier says that without standing admin access it cannot meet its service levels, and asks to renegotiate the price.", "Leverantören säger att den utan stående administratörsåtkomst inte kan uppfylla sina servicenivåer, och vill omförhandla priset."], ["The supplier wants to renegotiate its price for approval-based access.", "Leverantören vill omförhandla priset för åtkomst med godkännande."])
            ]),
            ir("i2", { notChosen: "A" }, ["A narrower promise", "Ett snävare löfte"], [
              io(["The board is satisfied", "Styrelsen är nöjd"], ["The board accepts the plan without further questions, and the chair moves on to the next item.", "Styrelsen godtar planen utan fler frågor, och ordföranden går vidare till nästa punkt."], ["The board accepted the plan without further questions.", "Styrelsen godtog planen utan fler frågor."]),
              io(["A supervisory review", "En tillsynsgranskning"], ["{{reg.supervisor|cap}} announces a review of your crisis governance and asks what has changed in how you lead a crisis.", "{{reg.supervisor|cap}} meddelar en granskning av er krisstyrning och frågar vad som har ändrats i hur ni leder en kris."], ["The regulator has announced a review of your crisis governance.", "Tillsynsmyndigheten har meddelat en granskning av er krisstyrning."], { reopen: true, meters: { regulator: 1 } }),
              io(["Stepping back", "Ett steg tillbaka"], ["The incident commander asks to step back from the crisis role, citing exhaustion. Nobody has been trained to take it over.", "Incidentledaren ber att få kliva av krisrollen och hänvisar till utmattning. Ingen har utbildats för att ta över."], ["The incident commander has asked to step back from the crisis role.", "Incidentledaren har bett att få kliva av krisrollen."])
            ]),
            ir("i3", { chosen: "A" }, ["Paying for it", "Att betala för det"], [
              io(["Budget found", "Budget hittad"], ["The CFO finds room in this year's budget for the whole programme.", "Ekonomichefen hittar utrymme i årets budget för hela programmet."], ["The programme is funded in this year's budget.", "Programmet finansieras i årets budget."]),
              io(["No money", "Inga pengar"], ["The board approves the plan but not its budget. The programme starts with no money behind it.", "Styrelsen godkänner planen men inte budgeten. Programmet startar utan pengar."], ["The board approved the plan but not its budget.", "Styrelsen godkände planen men inte budgeten."], { reopen: true }),
              io(["Taken from the rebuild", "Taget från ombyggnaden"], ["The money comes from cutting the contractors hired to rebuild the identity platform. It funds the future by slowing the present.", "Pengarna kommer från att konsulterna som anlitats för att bygga om identitetsplattformen dras ner. Det finansierar framtiden genom att bromsa nuet."], ["The programme is funded by cutting identity rebuild contractors.", "Programmet finansieras genom att konsulterna för ombyggnaden dras ner."])
            ]),
            ir("i4", { chosen: "A" }, ["The first exercise", "Den första övningen"], [
              io(["It runs well", "Den går bra"], ["The first crisis exercise runs well. Roles are clear and the operating picture is kept throughout.", "Den första krisövningen går bra. Rollerna är tydliga och lägesbilden hålls hela tiden."], ["The first crisis exercise went well.", "Den första krisövningen gick bra."]),
              io(["Deputies only", "Bara ersättare"], ["Half the executives send deputies to the first exercise. The practice is held, but not by the people who would lead.", "Hälften av cheferna skickar ersättare till den första övningen. Övningen genomförs, men inte av dem som skulle leda."], ["Half the executives sent deputies to the first exercise.", "Hälften av cheferna skickade ersättare till den första övningen."], { reopen: true }),
              io(["Two plans", "Två planer"], ["The exercise reveals that two different crisis plans are in use, one in IT and one in management.", "Övningen visar att två olika krisplaner används, en inom IT och en inom ledningen."], ["Two different crisis plans were found to be in use.", "Det visade sig att två olika krisplaner används."])
            ]),
            ir("i5", { chosen: "B" }, ["Fixes delivered", "Åtgärderna levererade"], [
              io(["The alert fires", "Larmet går"], ["A test of the new alert for federation trusts fires exactly as intended.", "Ett test av det nya larmet för federationsförtroenden larmar precis som avsett."], ["The new federation-trust alert worked in testing.", "Det nya larmet för federationsförtroenden fungerade vid test."]),
              io(["Turned down", "Nedskruvat"], ["The new alerts flood the SOC with legitimate changes, and the team turns their sensitivity down within a week.", "De nya larmen dränker SOC i legitima ändringar, och teamet sänker deras känslighet inom en vecka."], ["The new identity alerts were turned down after flooding the SOC.", "De nya larmen för identitetsplattformen skruvades ner efter att ha dränkt SOC."], { reopen: true }),
              io(["Other people's apps", "Andras appar"], ["The identity fixes need changes in apps owned by departments that were never asked. Some have not replied.", "Åtgärderna i identitetsplattformen kräver ändringar i appar som ägs av avdelningar som aldrig tillfrågades. En del har inte svarat."], ["Some identity fixes wait on departments that were not consulted.", "En del åtgärder väntar på avdelningar som inte tillfrågades."])
            ]),
            ir("i6", { chosen: "B" }, ["The executive team", "Ledningsgruppen"], [
              io(["Nothing new for us", "Inget nytt för oss"], ["Executives are relieved that the plan puts no new duties on them.", "Cheferna är lättade över att planen inte lägger några nya uppgifter på dem."], ["The plan put no new duties on executives.", "Planen lade inga nya uppgifter på cheferna."]),
              io(["Where is the plan?", "Var är planen?"], ["A new executive joins and asks where the crisis plan is. There is only the old one, with the same gaps.", "En ny chef börjar och frågar var krisplanen finns. Det finns bara den gamla, med samma luckor."], ["The crisis plan is unchanged since the incident.", "Krisplanen är oförändrad sedan incidenten."], { reopen: true }),
              io(["A private memo", "En privat promemoria"], ["The incident commander writes a private lessons memo that contradicts parts of the official report.", "Incidentledaren skriver en privat promemoria om lärdomar som motsäger delar av den officiella rapporten."], ["A private memo contradicts the official incident report.", "En privat promemoria motsäger den officiella incidentrapporten."])
            ]),
            ir("i7", { chosen: "C" }, ["Choosing the reviewer", "Att välja granskare"], [
              io(["Engaged quickly", "Snabbt anlitad"], ["A well-regarded firm is engaged within the week and starts at once.", "En välrenommerad byrå anlitas inom en vecka och börjar direkt."], ["A respected firm was engaged for the review.", "En välrenommerad byrå anlitades för granskningen."]),
              io(["Conflict of interest", "Jäv"], ["The leading candidate firm turns out to advise {{supplier.msp}} as well. The search starts again.", "Det visar sig att den främsta kandidaten också ger råd åt {{supplier.msp}}. Sökandet börjar om."], ["The preferred reviewer also advises the supplier.", "Den föredragna granskaren ger också råd åt leverantören."], { reopen: true }),
              io(["Reporting to whom?", "Rapportera till vem?"], ["The board wants the reviewer to report to it directly, not to management. Management is unsure how to take that.", "Styrelsen vill att granskaren rapporterar direkt till den, inte till ledningen. Ledningen vet inte riktigt hur den ska ta det."], ["The board wants the reviewer to report to it, not management.", "Styrelsen vill att granskaren rapporterar till den, inte till ledningen."])
            ]),
            ir("i8", { chosen: "C" }, ["Meanwhile", "Under tiden"], [
              io(["A quiet test", "Ett tyst test"], ["The cloud lead quietly tests the break-glass accounts while the review runs. Both work.", "Molnansvarig testar i tysthet nödkontona medan granskningen pågår. Båda fungerar."], ["The break-glass accounts were tested and both worked.", "Nödkontona testades och båda fungerade."]),
              io(["Never written down", "Aldrig nedskrivet"], ["The reviewers ask for every decision log from the crisis. Much of what was decided was never written down.", "Granskarna ber om varje beslutslogg från krisen. Mycket av det som beslutades skrevs aldrig ned."], ["Many crisis decisions were never written down.", "Många beslut under krisen skrevs aldrig ned."], { reopen: true }),
              io(["“Are we being investigated?”", "”Blir vi utredda?”"], ["Staff ask whether the review is investigating them personally. Nobody has explained what it is for.", "Personalen frågar om granskningen utreder dem personligen. Ingen har förklarat vad den är till för."], ["Staff are unsure whether the review targets them personally.", "Personalen är osäker på om granskningen riktar sig mot dem personligen."])
            ])
          ]
        }),
        facilitator: fac(
          ["End on the executive role: one picture, one voice, clear authority.", "Avsluta med ledningens roll: en bild, en röst, tydligt mandat."],
          ["Commitments spanning identity, suppliers and crisis governance.", "Åtaganden som spänner över identitet, leverantörer och krisstyrning."],
          [["Ask: when will this team next practise together?", "Fråga: när övar det här teamet tillsammans nästa gång?"]]
        )
      }
    ],

    resolution: {
      type: "partial",
      text: L([
        "Control of identity is regained and the supplier link closed, but mailbox exposure remains uncertain and identity rebuild takes weeks. The executive team leaves with a clear view of what one picture and one voice require.",
        "Kontrollen över identitetsplattformen återtas och kopplingen till leverantören stängs, men exponeringen av e-postlådorna är fortfarande oviss och ombyggnaden av identitetsplattformen tar veckor. Ledningsgruppen går därifrån med en tydlig bild av vad en bild och en röst kräver."
      ])
    },

    debrief: {
      keyLessons: [
        L(["A common operating picture is a role, not a hope.", "En gemensam lägesbild är en roll, inte en förhoppning."]),
        L(["One commander and one voice beat many experts talking.", "En ledare och en röst slår många experter som pratar."]),
        L(["Break-glass accounts must be protected from the admins they back up, and tested.", "Nödkonton måste skyddas från de administratörer de ska ersätta, och testas."]),
        L(["Suppliers should never hold standing admin sessions.", "Leverantörer bör aldrig ha stående administratörssessioner."])
      ],
      assumptionsVsReality: [
        avr(["A misconfiguration.", "En felkonfiguration."], ["A forged federation trust.", "Ett förfalskat federationsförtroende."], "p2"),
        avr(["Break-glass will save us.", "Nödkontona räddar oss."], ["They were disabled.", "De var inaktiverade."], "p4"),
        avr(["The supplier outage was unrelated.", "Leverantörens avbrott var orelaterat."], ["It was the way in.", "Det var vägen in."], "p7")
      ],
      strengthsToLookFor: [
        L(["Convening early with clear roles", "Att samlas tidigt med tydliga roller"]),
        L(["Statements tied to the operating picture", "Uttalanden kopplade till lägesbilden"]),
        L(["Notifying under uncertainty", "Att anmäla trots osäkerhet"])
      ],
      commonGaps: [
        L(["Executives speaking separately", "Chefer som uttalar sig var för sig"]),
        L(["Waiting for certainty before notifying", "Att vänta på visshet innan anmälan"]),
        L(["Trusting untested break-glass", "Att lita på otestade nödkonton"])
      ],
      suggestedActions: [
        act(["Name an operating-picture keeper in the crisis plan.", "Utse en ansvarig för lägesbilden i krisplanen."], "incidentCommander", "high"),
        act(["Protect and test break-glass accounts quarterly.", "Skydda och testa nödkontona varje kvartal."], "cloudLead", "high"),
        act(["Remove standing supplier admin access; use just-in-time approval.", "Ta bort leverantörers stående administratörsåtkomst; använd godkännande vid behov."], "supplierManager", "high"),
        act(["Alert on new federation trusts and identity policy changes.", "Larma vid nya federationsförtroenden och ändringar av identitetspolicyn."], "socLead", "high"),
        act(["Practise the crisis team on a compound scenario yearly.", "Öva krisledningen på ett sammansatt scenario varje år."], "ceo", "medium")
      ]
    }
  });
})();
