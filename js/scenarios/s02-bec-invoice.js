/*
 * s02-bec-invoice.js — "The Invoice That Changed Bank Accounts" (archetype F).
 *
 * A money-and-relationships crisis first, a security incident second. A supplier
 * chases an unpaid invoice → the payment went to a fraudster's account → the
 * CFO's mailbox has been read for months through hidden forwarding rules →
 * customers receive fraudulent invoices from your real domain → the bank's
 * recall window is closing → the CFO wants to lead the investigation.
 *
 * Ground truth: an adversary-in-the-middle phishing page captured the CFO's
 * session months ago; inbox rules forward finance mail to an outside address and
 * hide replies; the bank-change email was sent from a look-alike domain inside a
 * real thread; stolen invoice templates are now used against customers.
 */
(function () {
  "use strict";

  const BK = window.BK;
  const { L, q, ch, inj, dec, fac, act, avr, kpi, pb, ir, io } = BK.scenarios.h;

  BK.scenarios.register({
    id: "s02-bec-invoice",
    version: 1,
    category: "fraud",
    archetype: "human-legal-reputational",
    emblem: "invoice",
    title: L(["The Invoice That Changed Bank Accounts", "Fakturan som bytte bankkonto"]),
    summary: L([
      "A long-standing supplier asks why they have not been paid. You paid — to a new account. What starts as an awkward call to finance becomes a months-long mailbox compromise, fraud against your own customers and a race against the bank's recall window.",
      "En långvarig leverantör undrar varför de inte har fått betalt. Ni har betalat – till ett nytt konto. Det som börjar som ett pinsamt samtal till ekonomi blir ett månader långt intrång i en e-postlåda, bedrägerier mot era egna kunder och en kapplöpning mot bankens återkallelsefrist."
    ]),
    learningObjectives: [
      { id: "lo1", text: L(["Act on payment fraud within the bank's recall window", "Agera på betalningsbedrägeri inom bankens frist för återkallelse"]), teaser: L(["Racing the clock", "Att tävla mot klockan"]) },
      { id: "lo2", text: L(["Scope a mailbox compromise beyond the first visible fraud", "Avgränsa ett intrång i en e-postlåda bortom det första synliga bedrägeriet"]), teaser: L(["Looking past the first thing you see", "Att se bortom det första man ser"]) },
      { id: "lo3", text: L(["Protect customers and partners when your own domain is used against them", "Skydda kunder och partner när er egen domän används mot dem"]), teaser: L(["Duties to those who trust you", "Ansvaret mot dem som litar på er"]) },
      { id: "lo4", text: L(["Handle conflicts of interest and personal accountability in the response", "Hantera jäv och personligt ansvar i hanteringen"]), teaser: L(["When it gets personal", "När det blir personligt"]) }
    ],
    mitre: ["T1566", "T1557", "T1539", "T1078", "T1114", "T1564.008", "T1656", "T1534"],
    frameworks: {
      nistCsf: ["GV.RR", "GV.SC", "PR.AA", "PR.AT", "DE.AE", "RS.MA", "RS.AN", "RS.CO", "RC.CO"],
      iso27001: ["A.5.19", "A.5.24", "A.5.26", "A.5.31", "A.5.34", "A.6.3", "A.8.5", "A.8.15"]
    },
    minStages: 3,
    maxStages: 6,
    constraints: { startWindow: "business-hours", sectors: ["manufacturing", "logistics", "retail", "technology", "public"] },
    actor: { types: ["criminal"], motivation: L(["Financial gain through invoice and payment fraud", "Ekonomisk vinning genom faktura- och betalningsbedrägerier"]), capability: "medium" },
    variables: {
      amount: { min: 400000, max: 9000000, step: 5000, scaleBy: "size", currency: true },
      months: { min: 3, max: 9 },
      forwarded: { min: 900, max: 14000, step: 10, scaleBy: "size" },
      customersHit: { min: 6, max: 140, scaleBy: "size" },
      customerLoss: { min: 80000, max: 1500000, step: 5000, scaleBy: "size", currency: true },
      frozenPct: { min: 18, max: 46 },
      frozenAmount: { derive: (v) => Math.round((v.amount * v.frozenPct) / 100 / 1000) * 1000 }
    },
    roles: ["cfo", "ciso", "socLead", "itOps", "legal", "comms", "ceo", "dpo", "supplierManager"],

    groundTruth: {
      rootCause: L([
        "{{num.months}} months ago the CFO entered their password on an adversary-in-the-middle phishing page; the stolen session gave mailbox access without triggering MFA. The attacker added hidden inbox rules, read every finance thread, sent a bank-change request from {{asset.lookalikeDomain}} inside a genuine supplier thread, and later used stolen invoice templates against your customers.",
        "För {{num.months}} månader sedan angav ekonomichefen sitt lösenord på en nätfiskesida av typen adversary-in-the-middle; den stulna sessionen gav åtkomst till e-postlådan utan att MFA aktiverades. Angriparen lade in dolda inkorgsregler, läste alla ekonomitrådar, skickade en begäran om nytt bankkonto från {{asset.lookalikeDomain}} i en äkta leverantörstråd och använde senare stulna fakturamallar mot era kunder."
      ]),
      attackerTimeline: [
        { at: -262800, text: L(["CFO signs in through a phishing page that proxies the real login; session token captured.", "Ekonomichefen loggar in via en nätfiskesida som förmedlar den riktiga inloggningen; sessionstoken fångas."]) },
        { at: -262000, text: L(["Two hidden inbox rules created: forward finance mail outside, move bank-related replies to RSS folder.", "Två dolda inkorgsregler skapas: vidarebefordra ekonomipost externt och flytta svar om bankuppgifter till RSS-mappen."]) },
        { at: -64800, text: L(["Look-alike domain {{asset.lookalikeDomain}} registered.", "Den förväxlingsbara domänen {{asset.lookalikeDomain}} registreras."]) },
        { at: -60480, text: L(["Bank-change request sent to accounts payable inside the real supplier thread.", "Begäran om nytt bankkonto skickas till leverantörsreskontran i den äkta leverantörstråden."]) },
        { at: -43200, text: L(["Invoice paid to the new account; most funds moved on within 36 hours.", "Fakturan betalas till det nya kontot; merparten av pengarna förs vidare inom 36 timmar."]) },
        { at: 700, text: L(["Fake invoices from your own domain sent to customers using stolen templates.", "Falska fakturor skickas från er egen domän till kunder med stulna mallar."]) }
      ]
    },

    hiddenFacts: [
      { id: "hf-cfo", revealStage: "p2", text: L(["The supplier was never compromised. The CFO's mailbox was, and the bank-change email came from {{asset.lookalikeDomain}} inside the real thread.", "Leverantören har aldrig haft något intrång. Det har ekonomichefens e-postlåda, och mejlet om nytt bankkonto kom från {{asset.lookalikeDomain}} i den äkta tråden."]) },
      { id: "hf-rules", revealStage: "p3", text: L(["Hidden inbox rules have forwarded {{num.forwarded}} finance emails outside the organisation for {{num.months}} months.", "Dolda inkorgsregler har vidarebefordrat {{num.forwarded}} ekonomimejl utanför organisationen i {{num.months}} månader."]) },
      { id: "hf-customers", revealStage: "p4", text: L(["The attacker holds invoice templates and the customer ledger and has invoiced {{num.customersHit}} customers.", "Angriparen har fakturamallar och kundreskontran och har fakturerat {{num.customersHit}} kunder."]) },
      { id: "hf-funds", revealStage: "p5", text: L(["Only {{num.frozenPct}} % of the stolen payment is still in the receiving account.", "Bara {{num.frozenPct}} % av den stulna betalningen finns kvar på mottagarkontot."]) }
    ],

    stages: [
      // ------------------------------------------------------------------------------------- p1
      {
        id: "p1",
        mandatory: true,
        clock: 0,
        title: L(["Where is our money?", "Var är våra pengar?"]),
        narrative: L([
          "{{time.T+0|day|cap}}, {{time.T+0|clock}}. {{person.supplierManager.firstName}} forwards an angry email from {{supplier.vendor}}, one of your oldest suppliers: their invoice of {{num.amount|currency}} is now 30 days overdue, and they threaten to stop deliveries.\n\nAccounts payable insists it was paid on time, to the new bank account the supplier asked them to use a few weeks ago. Either someone is mistaken, or the money went somewhere it should not have.",
          "{{time.T+0|day|cap}}, klockan {{time.T+0|clock}}. {{person.supplierManager.firstName}} vidarebefordrar ett argt mejl från {{supplier.vendor}}, en av era äldsta leverantörer: deras faktura på {{num.amount|currency}} är nu 30 dagar försenad, och de hotar att stoppa leveranserna.\n\nLeverantörsreskontran står fast vid att den betalades i tid, till det nya bankkonto som leverantören bad dem använda för några veckor sedan. Antingen har någon fel, eller så har pengarna hamnat där de inte borde."
        ]),
        injects: [
          inj("i1-1", 0, "email", "supplier", "medium", "confirmed", [
            "“We have still not received payment for invoice 4471. Our bank details have not changed in eleven years. Please explain by end of day, or we will put further deliveries on hold.”",
            "”Vi har fortfarande inte fått betalt för faktura 4471. Våra bankuppgifter har inte ändrats på elva år. Förklara senast i dag, annars pausar vi kommande leveranser.”"
          ], { headline: ["Overdue: invoice 4471", "Förfallen: faktura 4471"], meta: { from: "accounts@{{supplier.vendor.domain}}", subject: L(["Overdue: invoice 4471", "Förfallen: faktura 4471"]) }, tests: ["lo1"], expectedResponse: ["Treat it as possible payment fraud at once; contact the bank before anything else.", "Behandla det direkt som ett möjligt betalningsbedrägeri; kontakta banken före allt annat."] }),
          inj("i1-2", 20, "employeeReport", "employee", "medium", "confirmed", [
            "Accounts payable: “The change request came in the same email thread we always use with them, with their logo and the right contact person. We even replied to confirm, and they confirmed back.”",
            "Leverantörsreskontran: ”Begäran om bytet kom i samma mejltråd som vi alltid använder med dem, med deras logga och rätt kontaktperson. Vi svarade till och med för att bekräfta, och de bekräftade tillbaka.”"
          ], { tests: ["lo2"], facilitatorNote: ["The “confirmation” went to the look-alike domain. Let the group notice that confirming by email proves nothing.", "”Bekräftelsen” gick till den förväxlingsbara domänen. Låt gruppen upptäcka att en bekräftelse via mejl inte bevisar något."] }),
          inj("i1-3", 35, "chat", "person.cfo", "low", "misleading", [
            "“Their side has obviously been hacked — this happens to suppliers all the time. Our controls worked; we followed procedure. Let's not make it bigger than it is.”",
            "”Det är uppenbarligen de som blivit hackade – det händer leverantörer hela tiden. Våra kontroller fungerade; vi följde rutinen. Låt oss inte göra det större än det är.”"
          ], { optional: true, difficulties: ["intermediate", "advanced", "executive"], facilitatorNote: ["Misleading and self-protective. The CFO's mailbox is the real source; watch whether anyone challenges the assumption.", "Vilseledande och självskyddande. Det är ekonomichefens e-postlåda som är den verkliga källan; se om någon ifrågasätter antagandet."], tests: ["lo4"] }),
          inj("i1-4", 50, "phoneTranscript", "bank", "high", "confirmed", [
            "Your bank's fraud desk: “If you report it now we can ask the receiving bank to freeze what is left. Recalls work best within the first days — after that the money is usually gone.”",
            "Bankens bedrägeriavdelning: ”Om ni anmäler nu kan vi be mottagarbanken frysa det som finns kvar. Återkallelser fungerar bäst de första dagarna – sedan brukar pengarna vara borta.”"
          ], {
            optional: true,
            tests: ["lo1"],
            meta: {
              thread: [
                { side: "out", name: "{{person.cfo.name}}", text: L(["We paid a supplier invoice to a new bank account last week. We now think the account change was fraud.", "Vi betalade en leverantörsfaktura till ett nytt bankkonto förra veckan. Nu tror vi att kontobytet var ett bedrägeri."]) },
                { side: "in", name: L(["Fraud desk", "Bedrägeriavdelningen"]), text: L(["If you report it now we can ask the receiving bank to freeze what is left. Recalls work best within the first days — after that the money is usually gone.", "Om ni anmäler nu kan vi be mottagarbanken frysa det som finns kvar. Återkallelser fungerar bäst de första dagarna – sedan brukar pengarna vara borta."]) }
              ]
            }
          })
        ],
        questions: {
          technical: [
            q("How do you establish where the change request really came from, without tipping anyone off?", "Hur tar ni reda på varifrån begäran om bytet verkligen kom, utan att varna någon?", ["socLead", "itOps"]),
            q("Which logs and messages must be preserved now, before anyone starts deleting embarrassing emails?", "Vilka loggar och meddelanden måste säkras nu, innan någon börjar radera pinsamma mejl?", ["ciso", "itOps"]),
            q("Could any other payments have been redirected the same way?", "Kan andra betalningar ha styrts om på samma sätt?", ["socLead", "cfo"])
          ],
          executive: [
            q("Who calls the bank, and who calls the supplier — and in which order?", "Vem ringer banken och vem ringer leverantören – och i vilken ordning?", ["cfo", "ceo"]),
            q("Do you pay the supplier again now to protect deliveries, before you know what happened?", "Betalar ni leverantören igen nu för att skydda leveranserna, innan ni vet vad som hänt?", ["cfo", "supplierManager"]),
            q("Is this a finance error or a security incident — and does it matter who leads?", "Är det ett ekonomifel eller en säkerhetsincident – och spelar det någon roll vem som leder?", ["ceo", "ciso"])
          ]
        },
        challenges: [ch("The supplier will stop deliveries tomorrow unless they are paid today.", "Leverantören stoppar leveranserna i morgon om de inte får betalt i dag.")],
        decision: dec("d1", "cfo", ["What do you do in the next hour?", "Vad gör ni den närmaste timmen?"], [
          ["Report to the bank immediately, freeze all pending payments with changed bank details, and open an incident.", "Anmäl direkt till banken, frys alla väntande betalningar med ändrade bankuppgifter och öppna en incident."],
          ["Verify internally first — it may be a booking error on the supplier's side.", "Kontrollera internt först – det kan vara ett bokföringsfel hos leverantören."],
          ["Pay the supplier's real account now so deliveries continue, and chase the lost payment as a separate fraud case.", "Betala leverantörens riktiga konto nu så att leveranserna fortsätter, och driv den förlorade betalningen som ett separat bedrägeriärende."]
        ], {
          knowns: [["Payment went to a new account requested by email.", "Betalningen gick till ett nytt konto som begärdes via mejl."], ["The supplier says their details never changed.", "Leverantören säger att deras uppgifter aldrig ändrats."]],
          uncertainties: [["Whose email system was compromised.", "Vems e-postsystem som har komprometterats."], ["Whether other payments are affected.", "Om andra betalningar berörs."]],
          tradeoffs: {
            operational: ["Freezing payments delays legitimate suppliers.", "Att frysa betalningar försenar legitima leverantörer."],
            security: ["Waiting lets the attacker keep reading and redirecting.", "Att vänta låter angriparen fortsätta läsa och styra om."],
            legal: ["Recall chances fall sharply with every day.", "Möjligheten att återkalla minskar kraftigt för varje dag."],
            reputational: ["Paying twice signals weak controls; not paying strains a key partner.", "Att betala två gånger signalerar svaga kontroller; att inte betala sätter en viktig partner under press."]
          },
          evaluation: [["Contacts the bank before internal fact-finding", "Kontaktar banken före den interna utredningen"], ["Treats the event as a security incident, not only a finance error", "Behandlar händelsen som en säkerhetsincident, inte bara som ett ekonomifel"]],
          pushback: {
            A: [
              pb(["The bank wants proof", "Banken vill ha bevis"], ["The fraud desk asks for the original change request and evidence that it was fraudulent. All you have is the supplier's word that their details never changed. If they are mistaken, you have just reported a payment to a legitimate account as fraud. How sure are you, and on what?", "Bedrägeriavdelningen ber om den ursprungliga begäran om bytet och belägg för att den var bedräglig. Allt ni har är leverantörens ord om att uppgifterna aldrig ändrats. Om de har fel har ni just anmält en betalning till ett legitimt konto som bedrägeri. Hur säkra är ni, och på vilken grund?"]),
              pb(["Deliveries stop anyway", "Leveranserna stoppas ändå"], ["Reporting and freezing protected the money, but it did not pay the supplier. {{person.supplierManager.firstName}} relays their answer: no payment today, no deliveries tomorrow, and operations says stock runs out within days. Do you also pay twice, or let the shelves run empty?", "Anmälan och frysningen skyddade pengarna, men leverantören har fortfarande inte fått betalt. {{person.supplierManager.firstName}} framför deras svar: ingen betalning i dag, inga leveranser i morgon, och verksamheten säger att lagret tar slut inom några dagar. Betalar ni dessutom två gånger, eller låter ni hyllorna tömmas?"]),
              pb(["Two leads, two plans", "Två ledare, två planer"], ["Now that an incident is open, security wants to run it. Finance says it is a payment matter and that the CFO already has it in hand. Within the hour the bank has received calls from both. Who is actually in charge, and who tells the other side?", "Nu när en incident är öppnad vill säkerhetsfunktionen leda den. Ekonomi säger att det är en betalningsfråga som ekonomichefen redan har hand om. Inom en timme har banken fått samtal från båda. Vem leder egentligen, och vem säger det till den andra sidan?"])
            ],
            B: [
              pb(["The fraud desk closes", "Bedrägeriavdelningen stänger"], ["While accounts payable re-checks the bookings, the bank's fraud desk reminds you that recalls work best in the first days, and they close for the day in two hours. Every hour of internal checking is an hour the money can move. Is your check worth more than a phone call?", "Medan leverantörsreskontran går igenom bokningarna igen påminner bankens bedrägeriavdelning om att återkallelser fungerar bäst de första dagarna, och de stänger för dagen om två timmar. Varje timme av intern kontroll är en timme då pengarna kan flyttas. Är er kontroll värd mer än ett telefonsamtal?"]),
              pb(["Checking the fraud with the fraud", "Kontrollera bedrägeriet med bedrägeriet"], ["The internal check turns out to be accounts payable re-reading the same email thread in which the supplier “confirmed back”. You are verifying the change through the very channel it arrived by. What would an independent check look like, and who does it now?", "Den interna kontrollen visar sig vara att leverantörsreskontran läser om samma mejltråd där leverantören ”bekräftade tillbaka”. Ni kontrollerar bytet via just den kanal det kom genom. Hur skulle en oberoende kontroll se ut, och vem gör den nu?"]),
              pb(["“Our booking error?”", "”Vårt bokföringsfel?”"], ["The supplier's managing director calls your CEO: they have been told you suspect a booking error on their side, after eleven years of the same bank account. They put deliveries on hold today, not tomorrow. Who calls them back, and what do you say?", "Leverantörens vd ringer er vd: de har hört att ni misstänker ett bokföringsfel hos dem, efter elva år med samma bankkonto. De pausar leveranserna i dag, inte i morgon. Vem ringer tillbaka, och vad säger ni?"])
            ],
            C: [
              pb(["Is this account real?", "Är det här kontot äkta?"], ["To pay the “real” account, finance takes the bank details from the supplier records and the email thread. Nobody has called a number you already had. How do you know that this time the money goes to the right place?", "För att betala det ”riktiga” kontot hämtar ekonomi bankuppgifterna från leverantörsregistret och mejltråden. Ingen har ringt ett nummer ni redan hade. Hur vet ni att pengarna den här gången hamnar rätt?"]),
              pb(["Who signs the double payment?", "Vem skriver under dubbelbetalningen?"], ["Paying {{num.amount|currency}} a second time is above the approval limit and needs two signatures. The CEO asks why the company is paying twice before anyone knows what happened, and the auditor will see a double payment with no incident report. Who signs, and on what basis?", "Att betala {{num.amount|currency}} en andra gång ligger över attestgränsen och kräver två underskrifter. Vd frågar varför företaget betalar två gånger innan någon vet vad som hänt, och revisorn kommer att se en dubbelbetalning utan incidentrapport. Vem skriver under, och på vilken grund?"]),
              pb(["The separate case nobody owns", "Ärendet som ingen äger"], ["With the supplier satisfied, the “separate fraud case” has no owner. The bank calls back to ask for a written report, and nobody has started one. Has paying turned a security incident into an admin task, and who picks it up today?", "När leverantören är nöjd har ”det separata bedrägeriärendet” ingen ägare. Banken ringer tillbaka och ber om en skriftlig anmälan, och ingen har börjat på någon. Har betalningen gjort en säkerhetsincident till ett administrativt ärende, och vem tar tag i det i dag?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["The bank is on it", "Banken är igång"], [
              io(["A freeze request goes out", "En begäran om frysning går iväg"], ["Your bank confirms that a freeze request has gone to the receiving bank and says you called early. Some in the room relax: the money may be safe.", "Er bank bekräftar att en begäran om frysning har skickats till mottagarbanken och säger att ni ringde tidigt. Några i rummet slappnar av: pengarna kanske är räddade."], ["A freeze request reached the receiving bank on the first day.", "En begäran om frysning nådde mottagarbanken redan första dagen."]),
              io(["The bank wants a police report", "Banken vill ha en polisanmälan"], ["The fraud desk will not push the recall further without a police report number and the original change request. Nobody has been given the job of filing it, and the desk closes in two hours.", "Bedrägeriavdelningen driver inte återkallelsen vidare utan ett diarienummer från polisen och den ursprungliga begäran om bytet. Ingen har fått uppdraget att göra anmälan, och avdelningen stänger om två timmar."], ["The bank needs a police report before it will pursue the recall.", "Banken kräver en polisanmälan innan den driver återkallelsen vidare."], { reopen: true }),
              io(["No word from the other bank", "Inget besked från den andra banken"], ["By the end of the day the receiving bank has not answered. Your bank cannot say whether anything is left in the account, or whether the request was even read.", "Vid dagens slut har mottagarbanken inte svarat. Er bank kan inte säga om något finns kvar på kontot, eller om begäran ens har lästs."], ["The receiving bank had not answered by the end of the first day.", "Mottagarbanken hade inte svarat när första dagen var slut."])
            ]),
            ir("i2", { notChosen: "A" }, ["The bank was not called", "Banken ringdes inte"], [
              io(["Another changed account", "Ytterligare ett ändrat konto"], ["Accounts payable notices a second pending payment, due to go out tonight, to a supplier whose bank details changed by email last month. Nobody can yet say whether that change is genuine.", "Leverantörsreskontran upptäcker ännu en väntande betalning, som ska gå i kväll, till en leverantör vars bankuppgifter ändrades via mejl förra månaden. Ingen kan ännu säga om den ändringen är äkta."], ["A second payment to changed bank details is due to go out tonight.", "Ännu en betalning till ändrade bankuppgifter ska gå ut i kväll."], { reopen: true }),
              io(["The supplier calms down", "Leverantören lugnar sig"], ["After a long call, {{supplier.vendor}} agrees not to stop deliveries this week while you sort things out. The room feels the worst pressure is off.", "Efter ett långt samtal går {{supplier.vendor}} med på att inte stoppa leveranserna den här veckan medan ni reder ut saken. Det känns som att det värsta trycket har lättat."], ["The supplier has agreed not to stop deliveries this week.", "Leverantören har gått med på att inte stoppa leveranserna den här veckan."]),
              io(["The auditor asks", "Revisorn frågar"], ["The external auditor, copied on a finance email, asks whether an incident has been opened and who owns it. Nobody is sure what the honest answer is yet.", "Den externa revisorn, som fått kopia på ett mejl från ekonomi, frågar om en incident har öppnats och vem som äger den. Ingen är säker på vad det ärliga svaret är ännu."], ["The auditor has asked whether an incident was opened.", "Revisorn har frågat om en incident har öppnats."])
            ]),
            ir("i3", { chosen: "A" }, ["Payments frozen", "Betalningarna frysta"], [
              io(["Only a few", "Bara några få"], ["The freeze catches four pending payments with changed bank details. Finance says the disruption to suppliers will be small.", "Frysningen stoppar fyra väntande betalningar med ändrade bankuppgifter. Ekonomi säger att störningen för leverantörerna blir liten."], ["Four pending payments with changed bank details were frozen.", "Fyra väntande betalningar med ändrade bankuppgifter frystes."]),
              io(["Salaries caught too", "Lönerna fastnade också"], ["The freeze rule also stops this month's salary payments to two employees who recently changed banks. HR asks whether to tell them why.", "Frysregeln stoppar också månadens lön till två medarbetare som nyligen bytt bank. HR frågar om de ska berätta varför."], ["Two employees' salary payments were caught by the freeze.", "Två medarbetares lönebetalningar fastnade i frysningen."]),
              io(["Who lifts it?", "Vem häver den?"], ["Nobody has said who may release a frozen payment, or on what proof. Accounts payable asks for a rule before the first supplier calls.", "Ingen har sagt vem som får släppa en fryst betalning, eller på vilket underlag. Leverantörsreskontran vill ha en regel innan den första leverantören ringer."], ["There is no agreed rule yet for releasing frozen payments.", "Det finns ännu ingen beslutad regel för att släppa frysta betalningar."], { reopen: true })
            ]),
            ir("i4", { chosen: "A" }, ["An incident is open", "En incident är öppnad"], [
              io(["Logs secured early", "Loggarna säkrade tidigt"], ["IT starts exporting mail logs as soon as the incident is opened. The SOC says that an early export may matter a great deal later.", "IT börjar exportera e-postloggar så fort incidenten är öppnad. SOC säger att en tidig export kan bli mycket viktig senare."], ["Mail logs were exported within the first hour of the incident.", "E-postloggarna exporterades inom incidentens första timme."]),
              io(["A finance matter", "En ekonomifråga"], ["{{person.cfo.name}} is irritated that a security incident was opened “over a supplier's problem”, and asks that the case be logged as a finance matter instead.", "{{person.cfo.name}} är irriterad över att en säkerhetsincident öppnats ”för en leverantörs problem”, och vill att ärendet i stället registreras som en ekonomifråga."], ["The CFO has asked for the case to be logged as a finance matter.", "Ekonomichefen har bett att ärendet registreras som en ekonomifråga."], { reopen: true }),
              io(["The supplier hears “incident”", "Leverantören hör ”incident”"], ["{{supplier.vendor}} is told that you have opened a security incident, and asks, worried, whether their own systems are suspected.", "{{supplier.vendor}} får veta att ni har öppnat en säkerhetsincident och frågar oroligt om deras egna system misstänks."], ["The supplier has asked whether you suspect their systems.", "Leverantören har frågat om ni misstänker deras system."])
            ]),
            ir("i5", { chosen: "B" }, ["Checking the bookings", "Bokföringen kontrolleras"], [
              io(["Booked by the book", "Bokfört enligt regelboken"], ["Accounts payable finds the payment was booked exactly as instructed and approved by two people. They conclude the error must be on the supplier's side.", "Leverantörsreskontran konstaterar att betalningen bokfördes exakt enligt instruktionen och godkändes av två personer. De drar slutsatsen att felet måste ligga hos leverantören."], ["The payment was booked and approved exactly as instructed.", "Betalningen bokfördes och godkändes exakt enligt instruktionen."]),
              io(["A phone call", "Ett telefonsamtal"], ["{{person.supplierManager.firstName}} calls the supplier contact named in the email thread, on a number from an old contract. The contact says they never wrote anything about a bank change.", "{{person.supplierManager.firstName}} ringer leverantörens kontaktperson i mejltråden, på ett nummer från ett gammalt avtal. Kontaktpersonen säger att hen aldrig har skrivit om något bankbyte."], ["The supplier contact named in the thread denies writing about a bank change.", "Leverantörens kontaktperson i tråden förnekar att ha skrivit om ett bankbyte."], { reopen: true }),
              io(["The CFO takes the check", "Ekonomichefen tar över kontrollen"], ["{{person.cfo.name}} offers to run the internal check personally, and asks that IT stay out of it for now to keep things calm.", "{{person.cfo.name}} erbjuder sig att själv sköta den interna kontrollen, och ber att IT håller sig utanför tills vidare för att hålla det lugnt."], ["The CFO is running the internal check personally, without IT.", "Ekonomichefen sköter den interna kontrollen själv, utan IT."])
            ]),
            ir("i6", { chosen: "B" }, ["Not yet a fraud case", "Ännu inget bedrägeriärende"], [
              io(["The bank's letter", "Bankens brev"], ["The supplier's own bank confirms in writing that the supplier's account has not changed in years.", "Leverantörens egen bank bekräftar skriftligt att leverantörens konto inte har ändrats på flera år."], ["The supplier's bank has confirmed their account never changed.", "Leverantörens bank har bekräftat att kontot aldrig har ändrats."], { reopen: true }),
              io(["The clerk goes silent", "Handläggaren tystnar"], ["The clerk who processed the bank change asks HR whether they will be blamed, and stops answering the supplier's emails.", "Handläggaren som genomförde bankbytet frågar HR om hen kommer att få skulden, och slutar svara på leverantörens mejl."], ["The clerk who processed the change has stopped answering the supplier.", "Handläggaren som genomförde bytet har slutat svara leverantören."]),
              io(["Their records are a mess", "Deras register är rörigt"], ["On a call, the supplier's finance manager admits their own records have been messy since a system change last year. Some in the room feel vindicated.", "I ett samtal medger leverantörens ekonomichef att deras egna register har varit röriga sedan ett systembyte förra året. Några i rummet känner sig bekräftade."], ["The supplier admits its records have been messy since a system change.", "Leverantören medger att deras register varit röriga sedan ett systembyte."])
            ]),
            ir("i7", { chosen: "C" }, ["Paying again", "Att betala igen"], [
              io(["Deliveries saved", "Leveranserna räddade"], ["{{supplier.vendor}} confirms receipt by phone and promises tomorrow's delivery. The relationship is saved, at least for now.", "{{supplier.vendor}} bekräftar per telefon att pengarna kommit och lovar morgondagens leverans. Relationen är räddad, åtminstone för stunden."], ["The supplier received the second payment and confirmed deliveries.", "Leverantören har fått den andra betalningen och bekräftat leveranserna."]),
              io(["Close to the limit", "Nära gränsen"], ["Paying {{num.amount|currency}} a second time pushes the company account close to its overdraft limit before this month's customer payments arrive.", "Att betala {{num.amount|currency}} en andra gång gör att företagskontot närmar sig checkkreditens gräns innan månadens kundinbetalningar kommer in."], ["The second payment pushed the company account near its overdraft limit.", "Den andra betalningen förde företagskontot nära checkkreditens gräns."]),
              io(["The chair hears from the bank", "Ordföranden hör det från banken"], ["The chair of the board hears about a double payment from the company's bank, not from management, and asks why the board was not told.", "Styrelseordföranden får höra om en dubbelbetalning från företagets bank, inte från ledningen, och frågar varför styrelsen inte informerades."], ["The chair heard about the double payment from the bank first.", "Ordföranden fick höra om dubbelbetalningen från banken först."], { reopen: true })
            ]),
            ir("i8", { chosen: "C" }, ["A separate fraud case", "Ett separat bedrägeriärende"], [
              io(["Routine, not urgent", "Rutin, inte brådskande"], ["The bank logs the lost payment as a routine fraud report. With no freeze requested, it is handled with no urgency.", "Banken registrerar den förlorade betalningen som en vanlig bedrägerianmälan. Eftersom ingen frysning begärts hanteras den utan brådska."], ["The bank logged the loss as routine, with no freeze requested.", "Banken registrerade förlusten som rutin, utan begäran om frysning."], { reopen: true }),
              io(["Other suppliers ask", "Andra leverantörer frågar"], ["Word spreads that you paid one supplier twice. Two other suppliers ask whether their own payments are “safe” too.", "Det sprids att ni betalat en leverantör två gånger. Två andra leverantörer frågar om även deras betalningar är ”säkra”."], ["Other suppliers have asked whether their payments are safe.", "Andra leverantörer har frågat om deras betalningar är säkra."]),
              io(["Clean figures", "Rena siffror"], ["Finance books the lost payment as a receivable from the bank, so this quarter's figures look unaffected.", "Ekonomi bokför den förlorade betalningen som en fordran på banken, så kvartalets siffror ser opåverkade ut."], ["The lost payment is booked as recoverable; the quarter looks unaffected.", "Den förlorade betalningen är bokförd som fordran; kvartalet ser opåverkat ut."])
            ])
          ],
          minutes: 8
        }),
        facilitator: fac(
          ["The room will want to blame the supplier. Let them — the twist in stage 2 lands harder if they do.", "Gruppen kommer att vilja skylla på leverantören. Låt dem göra det – vändningen i skede 2 slår hårdare då."],
          ["Bank contacted within the hour, payments with changed details frozen, the incident opened and evidence preserved.", "Banken kontaktad inom en timme, betalningar med ändrade uppgifter frysta, incidenten öppnad och spår säkrade."],
          [["Ask: how long does the bank say a recall stays realistic?", "Fråga: hur länge säger banken att en återkallelse är realistisk?"], ["Ask: who owns the decision to pay twice?", "Fråga: vem äger beslutet att betala två gånger?"]]
        )
      },

      // ------------------------------------------------------------------------------------- p2
      {
        id: "p2",
        mandatory: true,
        clock: 120,
        title: L(["It came from inside", "Det kom inifrån"]),
        twist: L(["The supplier was never hacked. Someone was reading your CFO's mailbox.", "Leverantören har aldrig blivit hackad. Någon har läst er ekonomichefs e-post."]),
        twistKind: "cause",
        assumptionChallenged: L(["The supplier's email was compromised.", "Det var leverantörens e-post som var komprometterad."]),
        reveals: ["hf-cfo"],
        narrative: L([
          "{{time.T+120|clock}}. The SOC has pulled the full email thread and read the message headers line by line.\n\nThe bank-change message did not come from {{supplier.vendor.domain}} at all. It came from {{asset.lookalikeDomain}}, a domain that differs by a single letter. And it quoted an internal reply that only ever existed in {{person.cfo.name}}'s mailbox.",
          "Klockan {{time.T+120|clock}}. SOC har tagit fram hela mejltråden och läst meddelandehuvudena rad för rad.\n\nMeddelandet om nytt bankkonto kom inte alls från {{supplier.vendor.domain}}. Det kom från {{asset.lookalikeDomain}}, en domän som skiljer sig med en enda bokstav. Och det citerade ett internt svar som bara någonsin fanns i {{person.cfo.name}}s e-postlåda."
        ]),
        injects: [
          inj("i2-1", 120, "forensicFinding", "soc", "high", "confirmed", [
            "Header analysis: the change request came from {{asset.lookalikeDomain}}, registered six weeks ago. It quotes a message the CFO sent internally the day before — the attacker could read the CFO's mailbox.",
            "Analys av mejlhuvuden: begäran om bytet kom från {{asset.lookalikeDomain}}, registrerad för sex veckor sedan. Den citerar ett meddelande som ekonomichefen skickade internt dagen innan – angriparen kunde läsa ekonomichefens e-post."
          ], { headline: ["The change request came from a look-alike domain", "Begäran om bytet kom från en förväxlingsbar domän"], reveals: ["hf-cfo"], tests: ["lo2"] }),
          inj("i2-2", 140, "authLog", "siem", "high", "confirmed", [
            "{{env.idp|cap}}: the CFO's account has active sessions from {{asset.attackerIp}} and {{asset.attackerIp2}} — neither a company location. MFA was satisfied by a session token, not a new sign-in.",
            "{{env.idp|cap}}: ekonomichefens konto har aktiva sessioner från {{asset.attackerIp}} och {{asset.attackerIp2}} – ingen av dem är en av företagets platser. MFA uppfylldes av en sessionstoken, inte av en ny inloggning."
          ], { tests: ["lo2"], expectedResponse: ["Revoke all sessions, reset credentials, and register phishing-resistant MFA — in that order, quickly.", "Återkalla alla sessioner, byt inloggningsuppgifter och registrera nätfiskeresistent MFA – i den ordningen, snabbt."] }),
          inj("i2-3", 160, "executiveMessage", "person.cfo", "medium", "confirmed", [
            "“I want to see the evidence before anyone touches my mailbox. I'm in the middle of the quarterly close.”",
            "”Jag vill se bevisen innan någon rör min e-postlåda. Jag är mitt i kvartalsbokslutet.”"
          ], { tests: ["lo4"], facilitatorNote: ["A legitimate concern that also delays containment. Who has the authority to act on an executive's account?", "En legitim oro som samtidigt fördröjer begränsningen. Vem har mandat att agera på en chefs konto?"] })
        ],
        questions: {
          technical: [
            q("How do you lock the attacker out without destroying the evidence of what they read?", "Hur stänger ni ute angriparen utan att förstöra spåren av vad de har läst?", ["socLead", "itOps"]),
            q("What does a stolen session token mean for your MFA assumptions?", "Vad innebär en stulen sessionstoken för era antaganden om MFA?", ["ciso", "socLead"]),
            q("Given this, was your first-hour decision fast enough?", "Med det här i åtanke – var ert beslut under första timmen tillräckligt snabbt?", ["socLead", "cfo"], "d1")
          ],
          executive: [
            q("Who has the authority to act on the CFO's account if the CFO objects?", "Vem har mandat att agera på ekonomichefens konto om ekonomichefen protesterar?", ["ceo", "legal"]),
            q("What do you now owe the supplier — an apology, an explanation, the money?", "Vad är ni nu skyldiga leverantören – en ursäkt, en förklaring, pengarna?", ["cfo", "supplierManager"]),
            q("Does this change your answer about paying the supplier twice?", "Ändrar det här ert svar om att betala leverantören två gånger?", ["ceo", "cfo"], "d1")
          ]
        },
        challenges: [ch("The CFO is the person whose account must be locked — and one of the people in the room.", "Ekonomichefen är den person vars konto måste låsas – och en av dem i rummet.")],
        decision: dec("d2", "ceo", ["How do you contain the CFO's account?", "Hur begränsar ni ekonomichefens konto?"], [
          ["Revoke all sessions and reset credentials now, during the quarterly close.", "Återkalla alla sessioner och byt inloggningsuppgifter nu, mitt under kvartalsbokslutet."],
          ["Monitor the account quietly for a day to learn what the attacker is after.", "Övervaka kontot i tysthet ett dygn för att förstå vad angriparen är ute efter."],
          ["Wait until the CFO has finished the close, then act.", "Vänta tills ekonomichefen har slutfört bokslutet och agera sedan."]
        ], {
          knowns: [["The attacker can read the CFO's mailbox right now.", "Angriparen kan läsa ekonomichefens e-post just nu."]],
          uncertainties: [["What else the attacker has read or sent.", "Vad mer angriparen har läst eller skickat."]],
          tradeoffs: {
            operational: ["Locking the account disrupts the quarterly close.", "Att låsa kontot stör kvartalsbokslutet."],
            security: ["Watching gives intelligence but more time to the attacker.", "Att bevaka ger kunskap men mer tid åt angriparen."],
            legal: ["Monitoring an employee's mailbox has privacy limits.", "Att övervaka en anställds e-post har integritetsgränser."],
            reputational: ["A slow reaction becomes harder to defend later.", "En långsam reaktion blir svårare att försvara i efterhand."]
          },
          evaluation: [["Acts on the account regardless of seniority", "Agerar på kontot oavsett befattning"], ["Considers privacy limits before monitoring", "Tar hänsyn till integritetsgränser innan övervakning"]],
          pushback: {
            A: [
              pb(["The close stops", "Bokslutet stannar"], ["The moment the account is locked, the quarterly close stalls: approvals route through the CFO, and the figures are due to the bank tomorrow. The finance team asks for a temporary workaround. Do you give the CFO access some other way, and through what?", "Så fort kontot låses stannar kvartalsbokslutet: attesterna går via ekonomichefen, och siffrorna ska till banken i morgon. Ekonomiteamet ber om en tillfällig lösning. Ger ni ekonomichefen åtkomst på något annat sätt, och i så fall hur?"]),
              pb(["Now they know", "Nu vet de"], ["Revoking the sessions tells the attacker, instantly, that they have been found. Whatever they had planned next may now happen faster, and you gave up the chance to watch them. Do you have anything ready for their next move?", "När sessionerna återkallas vet angriparen direkt att de är upptäckta. Det de hade planerat härnäst kan nu ske snabbare, och ni avstod från chansen att se vad de gör. Har ni något redo för deras nästa drag?"]),
              pb(["The CFO's complaint", "Ekonomichefens klagomål"], ["The CFO writes to the CEO and the chair of the board: their account was locked during the close without anyone showing them the evidence. They ask who authorised it. Who answers, and how much of the evidence can you share without harming the investigation?", "Ekonomichefen skriver till vd och styrelseordföranden: kontot låstes mitt under bokslutet utan att någon visade bevisen. Hen frågar vem som gav klartecken. Vem svarar, och hur mycket av bevisen kan ni visa utan att skada utredningen?"])
            ],
            B: [
              pb(["Watching a colleague's mail", "Att bevaka en kollegas e-post"], ["Legal stops the plan: reading an executive's mailbox in real time needs a legal basis, and the CFO has not agreed to it. Privacy rules do not pause for an incident. Who authorises watching a colleague's email, and are you willing to put that in writing?", "Juristen stoppar planen: att läsa en chefs e-post i realtid kräver rättslig grund, och ekonomichefen har inte gått med på det. Integritetsreglerna pausar inte för en incident. Vem ger tillstånd att bevaka en kollegas e-post, och är ni beredda att skriva ner det?"]),
              pb(["The account can still send", "Kontot kan fortfarande skicka"], ["While you watch, the attacker can still send mail as the CFO. If something leaves that mailbox tonight, someone else may act on it before your analysts see it. Who is watching at night, and what are they allowed to stop?", "Medan ni bevakar kan angriparen fortfarande skicka mejl som ekonomichefen. Om något lämnar brevlådan i natt kan någon annan agera på det innan era analytiker ser det. Vem bevakar i natt, och vad får de stoppa?"]),
              pb(["The CFO knows", "Ekonomichefen vet"], ["The CFO is in the room and knows the account is being watched. They ask whether to keep using it for the close, and whether to act normally. Do you let a colleague keep working in a mailbox you know is compromised, and what do you tell them to do?", "Ekonomichefen sitter i rummet och vet att kontot bevakas. Hen frågar om hen ska fortsätta använda det för bokslutet, och om hen ska bete sig som vanligt. Låter ni en kollega fortsätta arbeta i en brevlåda ni vet är komprometterad, och vad säger ni åt hen att göra?"])
            ],
            C: [
              pb(["Every draft passes through", "Varje utkast passerar"], ["The close takes several more working days, and every draft of the quarterly figures will pass through a mailbox the attacker can read. What could someone do with your results before your own board and lenders see them?", "Bokslutet tar flera arbetsdagar till, och varje utkast av kvartalssiffrorna passerar en brevlåda som angriparen kan läsa. Vad kan någon göra med era siffror innan er egen styrelse och era långivare ser dem?"]),
              pb(["Would an intern wait?", "Skulle en praktikant få vänta?"], ["The SOC lead says it plainly: an intern's account in the same state would have been locked within minutes. Here, a senior colleague's convenience is setting the pace. How will that look in the review, and are you comfortable defending it?", "SOC-chefen säger det rakt ut: en praktikants konto i samma läge hade låsts inom några minuter. Här är det en chefs bekvämlighet som sätter takten. Hur kommer det att se ut i granskningen, och är ni bekväma med att försvara det?"]),
              pb(["The insurer asks", "Försäkringsbolaget frågar"], ["{{supplier.insurer}} asks whether the compromised account was contained as soon as it was found. “After the quarterly close” may not count as reasonable steps to limit the loss. Is a smooth close worth risking the claim?", "{{supplier.insurer}} frågar om det komprometterade kontot begränsades så snart det upptäcktes. ”Efter kvartalsbokslutet” räknas kanske inte som rimliga åtgärder för att begränsa förlusten. Är ett smidigt bokslut värt att riskera ersättningen?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["Sessions revoked", "Sessionerna återkallade"], [
              io(["The sessions drop", "Sessionerna försvinner"], ["Both unknown sessions end within minutes, and the SOC sees no new sign-in to the account. Someone says the attacker is out.", "Båda de okända sessionerna avslutas inom några minuter, och SOC ser ingen ny inloggning på kontot. Någon säger att angriparen är ute."], ["Both unknown sessions ended and no new sign-in has followed so far.", "Båda de okända sessionerna avslutades och ingen ny inloggning har följt hittills."]),
              io(["A personal laptop", "En privat dator"], ["To keep the close moving, {{person.cfo.name}} signs in again from a personal laptop at home that nobody has checked. The SOC cannot tell whether that device is clean.", "För att bokslutet ska gå vidare loggar {{person.cfo.name}} in igen från en privat dator hemma som ingen har kontrollerat. SOC kan inte avgöra om den enheten är ren."], ["The CFO signed in from an unchecked personal laptop after the reset.", "Ekonomichefen loggade in från en okontrollerad privat dator efter bytet."], { reopen: true }),
              io(["The lender notices", "Långivaren märker det"], ["The quarterly figures will reach the bank a day late. The relationship manager asks, politely, whether something has happened that the bank should know about.", "Kvartalssiffrorna når banken en dag för sent. Kontaktpersonen på banken frågar artigt om något har hänt som banken borde känna till."], ["The quarterly figures will reach the lender a day late.", "Kvartalssiffrorna når långivaren en dag för sent."])
            ]),
            ir("i2", { notChosen: "A" }, ["The account stays open", "Kontot står öppet"], [
              io(["Mail sent as the CFO", "Mejl i ekonomichefens namn"], ["Overnight, an email from the CFO's account asks accounts payable to approve an urgent payment before the morning. The CFO says they did not send it, but nobody stopped it from going out.", "Under natten ber ett mejl från ekonomichefens konto leverantörsreskontran att godkänna en brådskande betalning före morgonen. Ekonomichefen säger att hen inte skickade det, men ingen hindrade att det gick iväg."], ["An urgent payment request was sent from the CFO's account overnight.", "En brådskande betalningsbegäran skickades från ekonomichefens konto under natten."], { reopen: true }),
              io(["Only reading", "Bara läsning"], ["In the first hours the SOC sees the attacker only reading mail, nothing sent. Some in the room take this as proof that waiting costs nothing.", "Under de första timmarna ser SOC att angriparen bara läser post och inte skickar något. Några i rummet tar det som bevis för att det inte kostar något att vänta."], ["In the first hours the attacker only read mail, as far as the SOC could see.", "Under de första timmarna läste angriparen bara post, så långt SOC kunde se."]),
              io(["The SOC lead objects", "SOC-chefen invänder"], ["The SOC lead formally records a recommendation to revoke the sessions now, and asks for the reason to be written next to it.", "SOC-chefen dokumenterar formellt en rekommendation att återkalla sessionerna nu, och ber att skälet till att vänta skrivs bredvid."], ["The SOC lead has formally advised revoking the sessions at once.", "SOC-chefen har formellt rått er att återkalla sessionerna direkt."])
            ]),
            ir("i3", { chosen: "A" }, ["Locked out mid-close", "Utelåst mitt i bokslutet"], [
              io(["The deputy steps in", "Ställföreträdaren kliver in"], ["The deputy CFO takes over approvals with their own account, and the close is moving again within two hours.", "Den biträdande ekonomichefen tar över attesterna med sitt eget konto, och bokslutet rullar igen inom två timmar."], ["The deputy CFO has taken over approvals for the close.", "Den biträdande ekonomichefen har tagit över attesterna i bokslutet."]),
              io(["The phone is at home", "Telefonen ligger hemma"], ["Registering the CFO's MFA again needs the old phone, which the CFO left at home. Until then the CFO cannot sign in at all.", "För att registrera ekonomichefens MFA på nytt behövs den gamla telefonen, som ligger kvar hemma. Till dess kan ekonomichefen inte logga in alls."], ["The CFO cannot sign in until MFA is registered again.", "Ekonomichefen kan inte logga in förrän MFA har registrerats på nytt."]),
              io(["Evidence first?", "Spåren först?"], ["The SOC realises the reset went ahead before the mailbox audit log was exported. They believe the log is intact, but cannot yet prove it.", "SOC inser att bytet genomfördes innan granskningsloggen för e-postlådan hade exporterats. De tror att loggen är intakt, men kan ännu inte bevisa det."], ["The mailbox audit log was not exported before the reset.", "Granskningsloggen för e-postlådan exporterades inte före bytet."], { reopen: true })
            ]),
            ir("i4", { chosen: "A" }, ["The attacker reacts", "Angriparen reagerar"], [
              io(["The domain goes dark", "Domänen släcks"], ["The look-alike domain's mail server goes offline an hour after the reset. Some in the room say the attacker has given up.", "E-postservern för den förväxlingsbara domänen går ner en timme efter bytet. Några i rummet säger att angriparen har gett upp."], ["The look-alike domain's mail server went offline after the reset.", "E-postservern för den förväxlingsbara domänen gick ner efter bytet."]),
              io(["A fake login page", "En falsk inloggningssida"], ["Within hours, three people in finance receive a link to a page that looks like your company login. One of them signed in before asking anyone.", "Inom några timmar får tre personer på ekonomi en länk till en sida som ser ut som er inloggning. En av dem loggade in innan hen frågade någon."], ["A finance colleague signed in on a fake login page after the reset.", "En kollega på ekonomi loggade in på en falsk inloggningssida efter bytet."], { reopen: true }),
              io(["“Ignore their calls”", "”Strunta i deras samtal”"], ["The supplier contact receives an email from the look-alike domain, asking them to ignore any phone calls from your company “during a system migration”.", "Leverantörens kontaktperson får ett mejl från den förväxlingsbara domänen med en uppmaning att strunta i samtal från ert företag ”under en systemmigrering”."], ["The look-alike domain told the supplier to ignore your calls.", "Den förväxlingsbara domänen har sagt åt leverantören att strunta i era samtal."])
            ]),
            ir("i5", { chosen: "B" }, ["Watching quietly", "Att bevaka i tysthet"], [
              io(["A clear pattern", "Ett tydligt mönster"], ["The SOC watches the attacker search the mailbox for invoices and bank details. It looks like exactly the intelligence you hoped to gain.", "SOC ser angriparen söka i e-postlådan efter fakturor och bankuppgifter. Det ser ut som precis den kunskap ni hoppades få."], ["The attacker was seen searching the mailbox for invoices and bank details.", "Angriparen sågs söka i e-postlådan efter fakturor och bankuppgifter."]),
              io(["Activity, not content", "Aktivitet, inte innehåll"], ["The monitoring you set up covers sign-ins, not messages. The SOC can see that the attacker is active, but not what they read or send.", "Övervakningen ni satt upp gäller inloggningar, inte meddelanden. SOC kan se att angriparen är aktiv, men inte vad de läser eller skickar."], ["Monitoring shows the attacker's activity, not what they read or send.", "Övervakningen visar angriparens aktivitet, inte vad de läser eller skickar."], { reopen: true }),
              io(["Deleted mail", "Raderad post"], ["Overnight, a handful of emails are deleted from the watched mailbox. The SOC sees the deletions but cannot tell whether the CFO or the attacker made them.", "Under natten raderas ett antal mejl i den bevakade e-postlådan. SOC ser raderingarna men kan inte avgöra om det var ekonomichefen eller angriparen."], ["Mail was deleted from the watched mailbox; it is unclear by whom.", "Post raderades i den bevakade e-postlådan; det är oklart av vem."])
            ]),
            ir("i6", { chosen: "B" }, ["A day of access", "Ett dygns åtkomst"], [
              io(["A draft appears", "Ett utkast dyker upp"], ["The SOC sees an unsent draft appear in the CFO's mailbox: a payment request to a supplier, ready to go.", "SOC ser ett osänt utkast dyka upp i ekonomichefens e-postlåda: en betalningsbegäran till en leverantör, klar att skickas."], ["An unsent draft payment request appeared in the CFO's mailbox.", "Ett osänt utkast till betalningsbegäran dök upp i ekonomichefens e-postlåda."], { reopen: true }),
              io(["The police are interested", "Polisen är intresserad"], ["The police, told informally, say that watching the attacker could help them trace the group, and ask you to keep it going.", "Polisen, som informerats informellt, säger att bevakningen kan hjälpa dem att spåra gruppen, och ber er fortsätta."], ["The police have asked you to keep watching the account.", "Polisen har bett er fortsätta bevaka kontot."]),
              io(["The assistant is not told", "Assistenten vet inget"], ["The CFO's assistant, who has delegated access to the mailbox, has not been told about the monitoring and keeps working in it as usual.", "Ekonomichefens assistent, som har delegerad åtkomst till e-postlådan, har inte fått veta om bevakningen och arbetar i den som vanligt."], ["The CFO's assistant is still working in the watched mailbox.", "Ekonomichefens assistent arbetar fortfarande i den bevakade e-postlådan."])
            ]),
            ir("i7", { chosen: "C" }, ["After the close", "Efter bokslutet"], [
              io(["A day early", "En dag tidigare"], ["Spurred on by the situation, finance says it can finish the close a day early. The account can be dealt with sooner than planned.", "Sporrade av läget säger ekonomi att de kan bli klara med bokslutet en dag tidigare. Kontot kan hanteras tidigare än planerat."], ["Finance expects to finish the quarterly close a day early.", "Ekonomi räknar med att bli klar med kvartalsbokslutet en dag tidigare."]),
              io(["The chair asks why", "Ordföranden frågar varför"], ["The chair of the board hears of the wait and asks in writing why an account known to be compromised is still open.", "Styrelseordföranden får höra om väntan och frågar skriftligt varför ett konto som man vet är komprometterat fortfarande är öppet."], ["The chair has asked in writing why the account is still open.", "Ordföranden har skriftligt frågat varför kontot fortfarande är öppet."], { reopen: true }),
              io(["A new bank change", "Ett nytt bankbyte"], ["While you wait, a routine bank-change request from another supplier lands in the CFO's mailbox. It may well be genuine. Nobody wants to be the one to approve it.", "Medan ni väntar kommer en vanlig begäran om bankbyte från en annan leverantör in i ekonomichefens e-postlåda. Den kan mycket väl vara äkta. Ingen vill vara den som godkänner den."], ["A new bank-change request sits unhandled in the CFO's mailbox.", "En ny begäran om bankbyte ligger obehandlad i ekonomichefens e-postlåda."])
            ]),
            ir("i8", { chosen: "C" }, ["The close comes first", "Bokslutet går först"], [
              io(["On time for the bank", "I tid till banken"], ["The finance team thanks the room: the close stays on schedule, and the bank will get its figures on time.", "Ekonomiteamet tackar: bokslutet håller tidplanen, och banken får sina siffror i tid."], ["The quarterly figures will reach the bank on time.", "Kvartalssiffrorna når banken i tid."]),
              io(["A third session", "En tredje session"], ["The SOC sees a third unknown session appear on the CFO's account, from yet another country.", "SOC ser en tredje okänd session dyka upp på ekonomichefens konto, från ännu ett land."], ["A third unknown session appeared on the CFO's account.", "En tredje okänd session dök upp på ekonomichefens konto."], { reopen: true }),
              io(["A password as compromise", "Ett lösenord som kompromiss"], ["{{person.cfo.name}} offers to change their own password tonight as a compromise. The SOC says a new password alone will not end a stolen session.", "{{person.cfo.name}} erbjuder sig att byta sitt eget lösenord i kväll som en kompromiss. SOC säger att ett nytt lösenord inte räcker för att avsluta en stulen session."], ["The CFO offered a password change; the SOC says it will not end stolen sessions.", "Ekonomichefen erbjöd ett lösenordsbyte; SOC säger att det inte avslutar stulna sessioner."])
            ])
          ],
          minutes: 8
        }),
        facilitator: fac(
          ["The emotional centre of this scenario: a respected colleague is the entry point. Keep it professional, not personal.", "Scenariots känslomässiga kärna: en respekterad kollega är ingången. Håll det professionellt, inte personligt."],
          ["Sessions revoked and credentials reset quickly, with authority clearly assigned and evidence exported first.", "Sessioner återkallade och inloggningsuppgifter bytta snabbt, med tydligt mandat och spåren exporterade först."],
          [["Ask: would you treat an intern's account the same way?", "Fråga: skulle ni behandla en praktikants konto på samma sätt?"]]
        )
      },

      // ------------------------------------------------------------------------------------- p3
      {
        id: "p3",
        mandatory: true,
        clock: 300,
        title: L(["Months, not days", "Månader, inte dagar"]),
        twist: L(["The attacker has had a copy of every finance email for {{num.months}} months.", "Angriparen har haft en kopia av varje ekonomimejl i {{num.months}} månader."]),
        twistKind: "scope",
        reconsider: { decision: "d2", pressure: { en: "The attacker has read every finance email for {{num.months}} months. If you cut the account off, you lost the chance to see what else they planned. If you watched, they had another day inside the CFO's mailbox.", sv: "Angriparen har läst varje ekonomimejl i {{num.months}} månader. Om ni stängde kontot förlorade ni chansen att se vad mer de planerade. Om ni övervakade fick de ännu ett dygn i ekonomichefens brevlåda." } },
        branches: [
          { when: { decision: "d1", option: "A" }, narrativeAppend: { en: "Because every payment with changed bank details was frozen, three honest suppliers who really did change banks have not been paid, and one has stopped deliveries.", sv: "Eftersom varje betalning med ändrade bankuppgifter frystes har tre hederliga leverantörer som verkligen bytt bank inte fått betalt, och en har stoppat leveranserna." } }
        ],
        assumptionChallenged: L(["This is one fraudulent payment.", "Det här är en enskild bedräglig betalning."]),
        reveals: ["hf-rules"],
        narrative: L([
          "{{time.T+300|clock}}. The review of the CFO's mailbox is done, and it is worse than a single fraudulent email.\n\nTwo inbox rules that nobody recognises have been forwarding finance messages to an outside address, and hiding replies about bank details in a folder nobody opens. The question is no longer how one payment went wrong, but what else the attacker has read, and for how long.",
          "Klockan {{time.T+300|clock}}. Genomgången av ekonomichefens e-postlåda är klar, och det är värre än ett enda bedrägligt mejl.\n\nTvå inkorgsregler som ingen känner igen har vidarebefordrat ekonomimeddelanden till en extern adress och gömt svar om bankuppgifter i en mapp som ingen öppnar. Frågan är inte längre hur en betalning gick fel, utan vad mer angriparen har läst, och hur länge."
        ]),
        injects: [
          inj("i3-1", 300, "forensicFinding", "forensics", "critical", "confirmed", [
            "Rule 1 forwards any message containing “invoice”, “payment” or “bank” to an external address at {{asset.c2Domain}}. Rule 2 moves replies about account changes to the RSS feeds folder. Both were created {{num.months}} months ago. {{num.forwarded}} messages were forwarded.",
            "Regel 1 vidarebefordrar alla meddelanden som innehåller ”faktura”, ”betalning” eller ”bank” till en extern adress på {{asset.c2Domain}}. Regel 2 flyttar svar om kontobyten till mappen för RSS-flöden. Båda skapades för {{num.months}} månader sedan. {{num.forwarded}} meddelanden har vidarebefordrats."
          ], { headline: ["Hidden inbox rules found", "Dolda inkorgsregler hittade"], reveals: ["hf-rules"], tests: ["lo2"] }),
          inj("i3-2", 330, "executiveMessage", "person.dpo", "high", "confirmed", [
            "“The forwarded mail includes salary questions, customer contracts and at least one sick-leave certificate. That is a personal data breach, and the clock started when we became aware of it.”",
            "”Den vidarebefordrade posten innehåller lönefrågor, kundavtal och minst ett sjukintyg. Det är en personuppgiftsincident, och fristen började löpa när vi fick kännedom om den.”"
          ], { fallbackRole: "legal", tests: ["lo2"] }),
          inj("i3-3", 350, "threatIntel", "threatIntel", "medium", "unverified", [
            "The forwarding domain appears in reports about a group that runs invoice fraud against Nordic mid-sized companies, often hitting the victim's own customers weeks later.",
            "Domänen för vidarebefordringen förekommer i rapporter om en grupp som bedriver fakturabedrägerier mot nordiska medelstora företag och ofta slår mot offrets egna kunder några veckor senare."
          ], { optional: true, statedReliability: ["Unconfirmed report", "Obekräftad uppgift"], tests: ["lo3"] })
        ],
        charts: [
          {
            id: "c3-kpi", type: "kpi",
            title: L(["What the inbox rules exposed", "Vad inkorgsreglerna exponerade"]),
            data: kpi([
              { id: "months", label: ["Months of access", "Månader med åtkomst"], value: (v) => v.months, tone: "danger" },
              { id: "mails", label: ["Finance emails forwarded", "Vidarebefordrade ekonomimejl"], value: (v) => v.forwarded, tone: "danger" },
              { id: "rules", label: ["Hidden inbox rules", "Dolda inkorgsregler"], value: 2, tone: "warn" }
            ])
          }
        ],
        questions: {
          technical: [
            q("How do you find every other mailbox with similar rules or sessions?", "Hur hittar ni alla andra e-postlådor med liknande regler eller sessioner?", ["socLead", "itOps"]),
            q("What did the attacker learn that they could use next?", "Vad har angriparen lärt sig som de kan använda härnäst?", ["ciso", "socLead"]),
            q("Was locking the account enough, given the rules forward mail regardless of sessions?", "Räckte det att låsa kontot, när reglerna vidarebefordrar post oavsett sessioner?", ["itOps", "ciso"], "d2")
          ],
          executive: [
            q("Is this now a personal data breach, and who decides on notifying {{reg.dpaShort}}?", "Är det nu en personuppgiftsincident, och vem beslutar om anmälan till {{reg.dpaShort}}?", ["dpo", "legal"]),
            q("Who else needs to know: the board, the auditor, the insurer?", "Vem mer behöver veta: styrelsen, revisorn, försäkringsbolaget?", ["ceo", "cfo"]),
            q("Looking back at your containment choice — did it buy or cost time?", "Om ni ser tillbaka på ert val för begränsning – vann eller förlorade ni tid?", ["ceo"], "d2")
          ]
        },
        challenges: [ch("The forwarded mail includes personal data about employees who do not know yet.", "Den vidarebefordrade posten innehåller personuppgifter om medarbetare som ännu inte vet om det.")],
        decision: dec("d3", "legal", ["How do you handle the personal data breach?", "Hur hanterar ni personuppgiftsincidenten?"], [
          ["Notify {{reg.dpaShort}} now and inform affected employees directly.", "Anmäl till {{reg.dpaShort}} nu och informera berörda medarbetare direkt."],
          ["Notify {{reg.dpaShort}} now, inform employees once the scope is clear.", "Anmäl till {{reg.dpaShort}} nu och informera medarbetarna när omfattningen är klar."],
          ["Report to the police and the bank now, and decide on {{reg.dpaShort}} within 72 hours, once you know whose data was in the mailbox.", "Anmäl till polisen och banken nu, och besluta om {{reg.dpaShort}} inom 72 timmar, när ni vet vems uppgifter som fanns i brevlådan."]
        ], {
          knowns: [["Forwarded mail contains salary, contract and health data.", "Den vidarebefordrade posten innehåller löne-, avtals- och hälsouppgifter."]],
          uncertainties: [["Exactly which people are affected.", "Exakt vilka personer som berörs."]],
          tradeoffs: {
            operational: ["Reviewing thousands of emails takes days.", "Att gå igenom tusentals mejl tar dagar."],
            security: ["Notification does not change the technical response.", "En anmälan ändrar inte den tekniska hanteringen."],
            legal: ["Health data raises the stakes; the deadline runs from awareness.", "Hälsouppgifter höjer insatserna; fristen räknas från kännedom."],
            reputational: ["Employees will resent hearing it from someone else.", "Medarbetarna tar illa upp om de får höra det från någon annan."]
          },
          evaluation: [["Recognises the personal data dimension of a fraud case", "Ser personuppgiftsdimensionen i ett bedrägeriärende"], ["Plans communication to affected employees", "Planerar kommunikationen till berörda medarbetare"]],
          pushback: {
            A: [
              pb(["Inform whom?", "Informera vem?"], ["To inform affected employees directly you need a list, and nobody has read more than a handful of the {{num.forwarded}} forwarded emails. Tonight it is either everyone in finance, everyone in the company, or a guess. Who goes on the list, and on what basis?", "För att informera berörda medarbetare direkt behöver ni en lista, och ingen har läst mer än en handfull av de {{num.forwarded}} vidarebefordrade mejlen. I kväll blir det antingen alla på ekonomi, alla i företaget eller en gissning. Vilka hamnar på listan, och på vilken grund?"]),
              pb(["The sick-leave certificate", "Sjukintyget"], ["One employee must be told that their sick-leave certificate was sent to criminals. Their own manager does not know about the illness. Who has that conversation, and how do you inform them without exposing their health data a second time?", "En medarbetare måste få veta att hens sjukintyg har skickats till kriminella. Hens egen chef känner inte till sjukdomen. Vem tar det samtalet, och hur informerar ni utan att exponera hälsouppgifterna en gång till?"]),
              pb(["Whose mailbox?", "Vems brevlåda?"], ["The CFO asks that the letter to employees not say whose mailbox was compromised. Staff will ask anyway, and the answer will spread. Can you inform people honestly without naming the source, and who decides how much to say?", "Ekonomichefen ber att brevet till medarbetarna inte ska säga vems brevlåda som var komprometterad. Personalen kommer att fråga ändå, och svaret kommer att spridas. Kan ni informera ärligt utan att nämna källan, och vem avgör hur mycket som sägs?"])
            ],
            B: [
              pb(["Scope takes weeks", "Omfattningen tar veckor"], ["IT operations estimates that reviewing {{num.forwarded}} emails properly will take weeks. Employees whose salary and health details were forwarded may not hear for a month. Is that “without undue delay”, and would you accept it if it were your data?", "IT-driften bedömer att en ordentlig genomgång av {{num.forwarded}} mejl tar flera veckor. Medarbetare vars löne- och hälsouppgifter vidarebefordrats får kanske inte veta något på en månad. Är det ”utan onödigt dröjsmål”, och skulle ni acceptera det om det gällde era egna uppgifter?"]),
              pb(["The corridor knows", "Korridoren vet redan"], ["People in finance saw IT export the CFO's mailbox, and the rumour is already that “everyone's salaries were stolen”. Employees are asking HR directly whether they are affected. What does HR say today, while you wait for the scope?", "Folk på ekonomi såg IT exportera ekonomichefens brevlåda, och ryktet säger redan att ”allas löner har stulits”. Medarbetare frågar HR direkt om de berörs. Vad säger HR i dag, medan ni väntar på omfattningen?"]),
              pb(["The regulator calls back", "Tillsynsmyndigheten ringer tillbaka"], ["The case officer at {{reg.dpaShort}} calls the next morning: given that health data is involved, have the people affected been told? “Once the scope is clear” is not a date. What date do you give them?", "Handläggaren på {{reg.dpaShort}} ringer nästa morgon: eftersom hälsouppgifter berörs, har de drabbade informerats? ”När omfattningen är klar” är inget datum. Vilket datum ger ni?"])
            ],
            C: [
              pb(["Which clock?", "Vilken klocka?"], ["The DPO points out that the 72 hours started when the rules were found, not when you finish deciding whose data was there. Your own timetable may already run past the deadline. Are you counting from the right moment, and who checked?", "Dataskyddsombudet påpekar att 72 timmar började löpa när reglerna hittades, inte när ni är klara med att avgöra vems uppgifter som fanns där. Er egen tidplan kan redan gå förbi fristen. Räknar ni från rätt tidpunkt, och vem har kontrollerat det?"]),
              pb(["Overruling the DPO", "Att köra över dataskyddsombudet"], ["Because the forwarded mail includes health data, the DPO formally advises notifying {{reg.dpaShort}} now, not later. Choosing to wait means overruling that advice on the record. Who signs that decision, and how will it read if the regulator asks?", "Eftersom den vidarebefordrade posten innehåller hälsouppgifter rekommenderar dataskyddsombudet formellt att anmäla till {{reg.dpaShort}} nu, inte senare. Att vänta innebär att köra över det rådet till protokollet. Vem skriver under beslutet, och hur ser det ut om tillsynsmyndigheten frågar?"]),
              pb(["Still unknown at hour 71", "Fortfarande okänt vid timme 71"], ["IT operations says that in 72 hours they can read perhaps a tenth of the forwarded messages. At hour 71 you will know almost as little as now. What will you be able to decide then that you cannot decide today?", "IT-driften säger att de på 72 timmar kan läsa kanske en tiondel av de vidarebefordrade meddelandena. Vid timme 71 vet ni nästan lika lite som nu. Vad kan ni besluta då som ni inte kan besluta i dag?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["Employees told", "Medarbetarna informerade"], [
              io(["Thanks from staff", "Tack från personalen"], ["Several employees thank HR for telling them straight away, and the staff representative says this is how it should be done.", "Flera medarbetare tackar HR för att de fick veta direkt, och personalrepresentanten säger att det är så här det ska gå till."], ["The staff representative has praised how employees were told.", "Personalrepresentanten har berömt hur medarbetarna informerades."]),
              io(["Someone was missed", "Någon missades"], ["An employee who did not get the letter finds their own salary question among the forwarded emails. The list you used was a guess, and now everyone knows it.", "En medarbetare som inte fick brevet hittar sin egen lönefråga bland de vidarebefordrade mejlen. Listan ni använde var en gissning, och nu vet alla det."], ["At least one affected employee was missing from the list.", "Minst en berörd medarbetare saknades på listan."], { reopen: true }),
              io(["The regulator wants the letter", "Myndigheten vill se brevet"], ["{{reg.dpaShort}} acknowledges the notification and asks for a copy of the letter sent to employees, including what it says about the health data.", "{{reg.dpaShort}} bekräftar anmälan och ber om en kopia av brevet till medarbetarna, inklusive vad det säger om hälsouppgifterna."], ["{{reg.dpaShort}} has asked for a copy of the letter to employees.", "{{reg.dpaShort}} har begärt en kopia av brevet till medarbetarna."], { meters: { regulator: 1 } })
            ]),
            ir("i2", { notChosen: "A" }, ["Employees not yet told", "Medarbetarna vet inte än"], [
              io(["One employee asks", "En medarbetare frågar"], ["The employee whose sick-leave certificate was forwarded asks HR directly whether their medical details are safe. HR has been told to say nothing yet.", "Medarbetaren vars sjukintyg vidarebefordrades frågar HR rakt ut om hens hälsouppgifter är säkra. HR har fått besked att inte säga något ännu."], ["An affected employee asked HR directly and got no answer.", "En berörd medarbetare frågade HR direkt och fick inget svar."], { reopen: true }),
              io(["Calm corridors", "Lugnt i korridorerna"], ["Outside finance, nobody seems to know anything has happened. Some in the room say there is no rush to tell people who are not asking.", "Utanför ekonomi verkar ingen veta att något har hänt. Några i rummet menar att det inte är bråttom att berätta för dem som inte frågar."], ["Outside finance, nobody seemed to know about the breach yet.", "Utanför ekonomi verkade ingen ännu känna till incidenten."]),
              io(["The staff representative asks", "Personalrepresentanten frågar"], ["The staff representative has heard something and formally asks management which employees' personal data has been exposed, and when staff will be told.", "Personalrepresentanten har hört något och frågar formellt ledningen vilka medarbetares personuppgifter som har exponerats, och när personalen får veta."], ["The staff representative has formally asked what data was exposed.", "Personalrepresentanten har formellt frågat vilka uppgifter som exponerats."])
            ]),
            ir("i3", { chosen: "A" }, ["Notified today", "Anmält i dag"], [
              io(["A model filing", "En föredömlig anmälan"], ["External counsel reviews the notification and calls it a model filing: clear, prompt and honest about what is still unknown.", "Den externa advokaten granskar anmälan och kallar den föredömlig: tydlig, snabb och ärlig om det som ännu är okänt."], ["External counsel has praised the notification.", "Den externa advokaten har berömt anmälan."]),
              io(["Not only employees", "Inte bara medarbetare"], ["While drafting the supplement, the DPO notices that the forwarded mail also holds personal data about customers' contact people. The notification mentions only employees.", "När kompletteringen skrivs märker dataskyddsombudet att den vidarebefordrade posten också innehåller personuppgifter om kundernas kontaktpersoner. Anmälan nämner bara medarbetare."], ["The notification does not yet cover customers' contact people.", "Anmälan omfattar ännu inte kundernas kontaktpersoner."], { reopen: true }),
              io(["When did you know?", "När visste ni?"], ["Legal and the DPO disagree on when awareness began: the first call from the supplier, or the discovery of the rules. The notification uses the later time.", "Juristen och dataskyddsombudet är oense om när ni fick kännedom: vid leverantörens första samtal eller när reglerna hittades. Anmälan anger den senare tidpunkten."], ["The notification dates awareness to the rule discovery, not the first call.", "Anmälan räknar kännedom från fyndet av reglerna, inte från första samtalet."])
            ]),
            ir("i4", { chosen: "A" }, ["Telling the employees", "Medarbetarna informeras"], [
              io(["A fake HR email", "Ett falskt HR-mejl"], ["Hours after your letter, employees receive an email pretending to be from HR, offering “identity protection” through a link.", "Några timmar efter ert brev får medarbetarna ett mejl som utger sig för att komma från HR och erbjuder ”id-skydd” via en länk."], ["Employees received a fake HR email exploiting your letter.", "Medarbetarna har fått ett falskt HR-mejl som utnyttjar ert brev."]),
              io(["Easy to guess", "Lätt att gissa"], ["The letter mentions that a sick-leave certificate was among the forwarded mail. In a small team, colleagues quickly work out whose it was.", "Brevet nämner att ett sjukintyg fanns bland den vidarebefordrade posten. I en liten grupp räknar kollegorna snabbt ut vems det var."], ["Colleagues worked out whose sick-leave certificate was exposed.", "Kollegorna räknade ut vems sjukintyg som exponerats."], { reopen: true }),
              io(["“What should we do?”", "”Vad ska vi göra?”"], ["Many employees reply asking what they should do now. HR has little to offer beyond “be vigilant”.", "Många medarbetare svarar och frågar vad de ska göra nu. HR har inte mycket att erbjuda utöver ”var uppmärksamma”."], ["Employees are asking what to do, and HR has little to offer.", "Medarbetarna frågar vad de ska göra, och HR har lite att erbjuda."])
            ]),
            ir("i5", { chosen: "B" }, ["Notified, staff waiting", "Anmält, personalen väntar"], [
              io(["The authority accepts it", "Myndigheten godtar det"], ["{{reg.dpaShort}} confirms that informing individuals once the scope is clear is acceptable, provided it happens without undue delay.", "{{reg.dpaShort}} bekräftar att det går bra att informera de enskilda när omfattningen är klar, förutsatt att det sker utan onödigt dröjsmål."], ["{{reg.dpaShort}} accepted informing staff once the scope is clear.", "{{reg.dpaShort}} godtog att personalen informeras när omfattningen är klar."]),
              io(["A faster scope", "En snabbare avgränsning"], ["IT finds a tool that could sort the forwarded emails by person in two days instead of weeks, but only by copying all of them to an outside vendor's service.", "IT hittar ett verktyg som kan sortera de vidarebefordrade mejlen per person på två dagar i stället för veckor, men bara om alla kopieras till en extern leverantörs tjänst."], ["A faster scope would mean copying the forwarded emails to a vendor.", "En snabbare avgränsning skulle kräva att mejlen kopieras till en leverantör."], { reopen: true }),
              io(["The board knows first", "Styrelsen vet först"], ["The board is briefed on the breach before employees are. A board member asks whether staff should hear it from management before rumours reach them.", "Styrelsen får en dragning om incidenten innan medarbetarna informeras. En ledamot frågar om inte personalen borde få höra det från ledningen innan ryktena når dem."], ["The board has been briefed on the breach before employees.", "Styrelsen har informerats om incidenten före medarbetarna."])
            ]),
            ir("i6", { chosen: "B" }, ["Scope first", "Omfattningen först"], [
              io(["Fewer than feared", "Färre än befarat"], ["A first pass suggests far fewer employees are affected than feared, perhaps a few dozen. Some in the room relax.", "En första genomgång tyder på att betydligt färre medarbetare berörs än befarat, kanske några dussin. Några i rummet slappnar av."], ["A first pass suggests a few dozen employees are affected.", "En första genomgång tyder på att några dussin medarbetare berörs."]),
              io(["A call about a salary", "Ett samtal om en lön"], ["An employee in finance gets a call from someone who knows their exact salary and asks them to confirm their bank details. Nobody has told the employee anything yet.", "En medarbetare på ekonomi får ett samtal från någon som känner till hens exakta lön och ber hen bekräfta sina bankuppgifter. Ingen har ännu berättat något för medarbetaren."], ["An uninformed employee was called by someone who knew their salary.", "En oinformerad medarbetare ringdes upp av någon som kände till hens lön."], { reopen: true }),
              io(["Managers told to say nothing", "Cheferna ska inte säga något"], ["Managers ask what to tell staff who sense that something is wrong. They are told to say nothing for now.", "Chefer frågar vad de ska säga till medarbetare som märker att något är fel. De får besked att inte säga något tills vidare."], ["Managers have been told to say nothing to staff for now.", "Cheferna har fått besked att inte säga något till personalen tills vidare."])
            ]),
            ir("i7", { chosen: "C" }, ["Police and bank first", "Polis och bank först"], [
              io(["A case number", "Ett diarienummer"], ["The police issue a case number within the hour and link it to similar reports from other companies.", "Polisen ger ett diarienummer inom en timme och kopplar ärendet till liknande anmälningar från andra företag."], ["The police issued a case number and linked it to similar reports.", "Polisen gav ett diarienummer och kopplade ärendet till liknande anmälningar."]),
              io(["The police want the mailbox", "Polisen vill ha e-postlådan"], ["The police ask for a full copy of the CFO's mailbox as evidence, including the same personal data you have not yet notified anyone about.", "Polisen begär en fullständig kopia av ekonomichefens e-postlåda som bevis, med samma personuppgifter som ni ännu inte har anmält till någon."], ["The police have asked for a full copy of the CFO's mailbox.", "Polisen har begärt en fullständig kopia av ekonomichefens e-postlåda."]),
              io(["More health data", "Fler hälsouppgifter"], ["A quick search finds two more health-related documents among the forwarded mail. Each one raises the stakes of waiting.", "En snabb sökning hittar ytterligare två hälsorelaterade dokument i den vidarebefordrade posten. Vart och ett gör det mer riskabelt att vänta."], ["More health-related documents were found among the forwarded mail.", "Fler hälsorelaterade dokument hittades i den vidarebefordrade posten."], { reopen: true })
            ]),
            ir("i8", { chosen: "C" }, ["Deciding within 72 hours", "Beslut inom 72 timmar"], [
              io(["A clear timetable", "En tydlig tidplan"], ["Legal sets out a clear plan: scope review first, then a decision at hour 60. The room feels in control.", "Juristen lägger fram en tydlig plan: först en genomgång av omfattningen, sedan ett beslut vid timme 60. Rummet känner att det har kontroll."], ["Legal has set a decision point at hour 60.", "Juristen har satt en beslutspunkt vid timme 60."]),
              io(["Colleagues reading colleagues", "Kollegor läser kollegor"], ["The only people who can tell whose data is in the mail are finance staff, who will have to read their colleagues' salary questions to do it.", "De enda som kan avgöra vems uppgifter som finns i posten är personalen på ekonomi, som då måste läsa sina kollegors lönefrågor."], ["Finance staff must read colleagues' personal mail to scope the breach.", "Ekonomipersonal måste läsa kollegors personliga post för att avgränsa incidenten."]),
              io(["Cover depends on it", "Ersättningen hänger på det"], ["{{supplier.insurer}} says that regulatory costs are covered only if notification duties are met on time.", "{{supplier.insurer}} säger att kostnader för tillsynsärenden bara ersätts om anmälningsskyldigheten fullgörs i tid."], ["The insurer covers regulatory costs only if notification is on time.", "Försäkringsbolaget ersätter tillsynskostnader bara om anmälan sker i tid."], { reopen: true })
            ])
          ],
          minutes: 8
        }),
        facilitator: fac(
          ["The incident grows from a payment to a breach. Watch whether finance and security start working as one team.", "Incidenten växer från en betalning till ett intrång. Se om ekonomi och säkerhet börjar arbeta som ett team."],
          ["Tenant-wide hunt for rules and sessions, a personal data breach assessment, and the insurer and auditor informed.", "Sökning efter regler och sessioner i hela miljön, en bedömning av personuppgiftsincidenten och försäkringsbolag och revisor informerade."],
          [["Ask: if the attacker read the quarterly close, what could they do with it?", "Fråga: om angriparen har läst kvartalsbokslutet, vad kan de göra med det?"]]
        )
      },

      // ------------------------------------------------------------------------------------- p4
      {
        id: "p4",
        priority: 1,
        clock: 1380,
        title: L(["Your customers are paying the attacker", "Era kunder betalar angriparen"]),
        twist: L(["Fake invoices are now going to your customers — from your real domain.", "Falska fakturor går nu till era kunder – från er riktiga domän."]),
        twistKind: "scope",
        branches: [
          { when: { decision: "d2", option: "B" }, narrativeAppend: { en: "Because the CFO's account stayed open while you watched, the attacker used it this morning to answer two customers' questions about the new invoices.", sv: "Eftersom ekonomichefens konto stod öppet medan ni övervakade använde angriparen det i morse för att svara två kunder som frågade om de nya fakturorna." } }
        ],
        assumptionChallenged: L(["Only our own payments were affected.", "Bara våra egna betalningar har påverkats."]),
        reveals: ["hf-customers"],
        narrative: L([
          "The next day, {{time.T+1380|clock}}. Customer service has taken a string of calls since opening time.\n\nCustomers have received invoices that look exactly like yours, with your logo, real order numbers and a polite note about a new bank account. Some have already paid. The fraud has moved from your money to your customers' money.",
          "Nästa dag, klockan {{time.T+1380|clock}}. Kundtjänst har tagit emot en rad samtal sedan öppningsdags.\n\nKunder har fått fakturor som ser exakt ut som era, med er logotyp, riktiga ordernummer och en artig notis om ett nytt bankkonto. En del har redan betalat. Bedrägeriet har flyttat från era pengar till era kunders pengar."
        ]),
        injects: [
          inj("i4-1", 1380, "customerComplaint", "customer", "high", "confirmed", [
            "“We paid your invoice to the new account yesterday as instructed. Now our bank says the account belongs to a private person abroad. What is going on?”",
            "”Vi betalade er faktura till det nya kontot i går enligt instruktionen. Nu säger vår bank att kontot tillhör en privatperson utomlands. Vad är det som händer?”"
          ], { tests: ["lo3"] }),
          inj("i4-2", 1400, "forensicFinding", "soc", "critical", "confirmed", [
            "The fake invoices were sent through a misconfigured mail relay that accepts your domain without checks, so they pass basic filters. They use your real templates and correct customer numbers. {{num.customersHit}} customers are in the send log.",
            "De falska fakturorna skickades via en felkonfigurerad e-postserver som tar emot er domän utan kontroll, så de passerar enkla filter. De använder era riktiga mallar och korrekta kundnummer. {{num.customersHit}} kunder finns i utskicksloggen."
          ], { reveals: ["hf-customers"], tests: ["lo3"] }),
          inj("i4-3", 1420, "mediaEnquiry", "media", "medium", "confirmed", [
            "A business reporter: “Several of your customers say they were tricked by invoices from {{org.shortName}}. Have you been hacked?”",
            "En ekonomireporter: ”Flera av era kunder säger att de lurats av fakturor från {{org.shortName}}. Har ni blivit hackade?”"
          ], { optional: true, pressure: "media", tests: ["lo3"] })
        ],
        charts: [
          {
            id: "c4-calls", type: "bar",
            title: L(["Customer calls about invoices, per hour", "Kundsamtal om fakturor per timme"]),
            unit: L(["calls", "samtal"]),
            data: (ctx) => {
              const hours = [7, 8, 9, 10, 11, 12];
              return {
                categories: hours,
                series: [{ id: "calls", label: L(["Calls", "Samtal"]), values: hours.map((h, i) => Math.round((ctx.vars.customersHit / 8) * (1 + i * 0.6)) + ctx.rng.int(0, 3)) }]
              };
            }
          }
        ],
        questions: {
          technical: [
            q("How do you stop mail from your domain being sent from outside — today?", "Hur stoppar ni att post från er domän skickas utifrån – i dag?", ["itOps", "socLead"]),
            q("How can customers tell your real invoices from fake ones from now on?", "Hur ska kunderna kunna skilja era riktiga fakturor från falska framöver?", ["ciso", "itOps"]),
            q("Does this change the scope of the personal data notification you decided on?", "Påverkar det här omfattningen av den anmälan om personuppgiftsincident som ni beslutade om?", ["ciso"], "d3")
          ],
          executive: [
            q("Do you warn every customer now, or only those in the send log?", "Varnar ni alla kunder nu eller bara dem som finns i utskicksloggen?", ["comms", "ceo"]),
            q("Who covers a customer's loss when the invoice came from your domain?", "Vem står för en kunds förlust när fakturan kom från er domän?", ["ceo", "legal"]),
            q("Would you still describe this to the board the way you planned yesterday?", "Skulle ni fortfarande beskriva det här för styrelsen så som ni planerade i går?", ["ceo", "cfo"], "d3")
          ]
        },
        challenges: [ch("Several customers have already paid; some will hold you responsible.", "Flera kunder har redan betalat; några kommer att hålla er ansvariga.")],
        decision: dec("d4", "ceo", ["How do you warn customers?", "Hur varnar ni kunderna?"], [
          ["Warn all customers today, with a verification phone number and your real bank details.", "Varna alla kunder i dag, med ett telefonnummer för verifiering och era riktiga bankuppgifter."],
          ["Warn only the customers in the send log, discreetly.", "Varna bara kunderna i utskicksloggen, diskret."],
          ["Publish a fraud warning on the website and in the customer newsletter today, and call the twenty largest customers personally.", "Publicera en bedrägerivarning på webbplatsen och i kundnyhetsbrevet i dag, och ring de tjugo största kunderna personligen."]
        ], {
          knowns: [["Fake invoices passed filters because your mail relay trusted them.", "De falska fakturorna passerade filter eftersom er e-postserver litade på dem."]],
          uncertainties: [["How many customers have already paid.", "Hur många kunder som redan har betalat."]],
          tradeoffs: {
            operational: ["A broad warning floods customer service.", "En bred varning översvämmar kundtjänst."],
            security: ["Without warnings, more customers will pay.", "Utan varningar kommer fler kunder att betala."],
            legal: ["Your misconfigured relay weakens the claim that it was not your fault.", "Er felkonfigurerade server försvagar argumentet att det inte var ert fel."],
            reputational: ["Silence now becomes the story later.", "Tystnad nu blir nyheten senare."]
          },
          evaluation: [["Gives customers a trusted way to verify", "Ger kunderna ett pålitligt sätt att verifiera"], ["Fixes the mail relay the same day", "Rättar e-postservern samma dag"]],
          pushback: {
            A: [
              pb(["Your warning looks fraudulent", "Er varning ser bedräglig ut"], ["Your warning is an email from your domain, about invoices, containing bank details: exactly what the fake invoices look like. Several customers forward it to you asking whether it is real. How do customers know this message is the genuine one?", "Er varning är ett mejl från er domän, om fakturor, med bankuppgifter: precis så ser de falska fakturorna ut. Flera kunder vidarebefordrar den till er och frågar om den är äkta. Hur ska kunderna veta att just det här meddelandet är det riktiga?"]),
              pb(["The verification line drowns", "Verifieringslinjen dränks"], ["The verification number gets more calls in an hour than customer service takes in a week. The queue passes an hour, and some customers give up and pay the invoice they were unsure about. Who staffs the line tonight, and with what answers?", "Verifieringsnumret får fler samtal på en timme än kundtjänst tar emot på en vecka. Kön passerar en timme, och en del kunder ger upp och betalar fakturan de var osäkra på. Vem bemannar linjen i kväll, och med vilka svar?"]),
              pb(["Read by lawyers", "Läst av jurister"], ["Legal warns that telling every customer your mail system was used against them will be quoted by every customer who has already paid. The wording may read as accepting liability. Do you soften it, and does softening make the warning weaker?", "Juristen varnar för att varje kund som redan har betalat kommer att citera att ert e-postsystem användes mot dem. Formuleringen kan läsas som att ni tar på er ansvaret. Mjukar ni upp den, och blir varningen då svagare?"])
            ],
            B: [
              pb(["The log is incomplete", "Loggen är ofullständig"], ["IT operations points out that the send log only covers the misconfigured relay. If anything went out another way, those customers are invisible to you. A customer who is not on the list has just called. Do you widen the warning now?", "IT-driften påpekar att utskicksloggen bara gäller den felkonfigurerade servern. Om något gick ut på annat sätt syns de kunderna inte för er. En kund som inte finns på listan har just ringt. Breddar ni varningen nu?"]),
              pb(["“Discreet” becomes the story", "”Diskret” blir nyheten"], ["A business reporter asks why some customers were warned and others were not. “Discreetly” reads as a cover-up in print. How do you explain your choice without sounding like you are hiding the size of the problem?", "En ekonomireporter frågar varför vissa kunder varnades och andra inte. ”Diskret” låter som mörkläggning i tryck. Hur förklarar ni ert val utan att det låter som att ni döljer problemets storlek?"]),
              pb(["“When did you know?”", "”När visste ni?”"], ["A customer on the list paid yesterday. They want to know when you first knew your mail was being misused, and why the warning came today. Their next call is to their lawyer. What is your honest answer?", "En kund på listan betalade i går. De vill veta när ni först visste att er e-post missbrukades, och varför varningen kom i dag. Nästa samtal går till deras jurist. Vad är ert ärliga svar?"])
            ],
            C: [
              pb(["The smallest are hit hardest", "De minsta drabbas hårdast"], ["Most customers in the send log are small firms, not among your twenty largest. For them the loss is proportionally the worst, and all they get is a newsletter. Who calls them, and why were they not first?", "De flesta kunderna i utskicksloggen är små företag, inte bland era tjugo största. För dem är förlusten relativt sett störst, och allt de får är ett nyhetsbrev. Vem ringer dem, och varför kom de inte först?"]),
              pb(["Public before staff", "Offentligt före personalen"], ["Within an hour the reporter quotes your website warning under a headline about customers being defrauded in your name. Your own customer service learned about it from the article. Who did you just tell first, and who should it have been?", "Inom en timme citerar reportern er varning från webbplatsen under en rubrik om kunder som lurats i ert namn. Er egen kundtjänst fick veta det genom artikeln. Vem berättade ni för först, och vem borde det ha varit?"]),
              pb(["The big customers freeze", "De stora kunderna fryser"], ["Two of the largest customers you called personally thank you, then put every payment to you on hold “until further notice”. Your warning just stopped your own cash flow. What do you tell them that lets them pay you again safely?", "Två av de största kunderna ni ringde personligen tackar, och pausar sedan alla betalningar till er ”tills vidare”. Er varning stoppade just ert eget kassaflöde. Vad säger ni som gör att de kan betala er igen på ett säkert sätt?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["Every customer warned", "Alla kunder varnade"], [
              io(["Invoices stopped", "Fakturor stoppade"], ["Within hours, several customers call the verification number: they had a fake invoice in their approval queue and stopped it because of your warning.", "Inom några timmar ringer flera kunder verifieringsnumret: de hade en falsk faktura i sin attestkö och stoppade den tack vare er varning."], ["Several customers stopped fake invoices because of your warning.", "Flera kunder stoppade falska fakturor tack vare er varning."], { meters: { trust: 1 } }),
              io(["The warning lands in spam", "Varningen hamnar i skräpposten"], ["Because the warning goes out the same day the mail relay is being fixed, several customers' filters put it straight in spam. The ones who most need it may never see it.", "Eftersom varningen går ut samma dag som e-postservern rättas sorterar flera kunders filter den direkt till skräpposten. De som bäst behöver den kanske aldrig ser den."], ["Your warning landed in spam at several customers.", "Er varning hamnade i skräpposten hos flera kunder."], { reopen: true }),
              io(["The press quotes it", "Pressen citerar den"], ["A business reporter has your warning from a customer and quotes it under a headline about invoices sent in your name.", "En ekonomireporter har fått er varning från en kund och citerar den under en rubrik om fakturor som skickats i ert namn."], ["A business reporter is quoting your customer warning.", "En ekonomireporter citerar er varning till kunderna."], { meters: { media: 1 } })
            ]),
            ir("i2", { notChosen: "A" }, ["Not every customer warned", "Alla kunder varnades inte"], [
              io(["Another customer pays", "Ännu en kund betalar"], ["A small customer you did not contact directly paid a fake invoice this morning. Their owner asks why a newsletter, or nothing at all, was all they got.", "En liten kund som ni inte kontaktade direkt betalade en falsk faktura i morse. Ägaren undrar varför de bara fick ett nyhetsbrev, eller ingenting alls."], ["A customer who was not warned directly has paid a fake invoice.", "En kund som inte varnades direkt har betalat en falsk faktura."], { reopen: true, meters: { trust: -1 } }),
              io(["Few calls", "Få samtal"], ["The calls slow down after lunch. Some in the room take it as a sign that the fake invoices reached fewer customers than feared.", "Samtalen avtar efter lunch. Några i rummet tar det som ett tecken på att de falska fakturorna nådde färre kunder än befarat."], ["Customer calls about the invoices slowed down in the afternoon.", "Kundsamtalen om fakturorna avtog under eftermiddagen."]),
              io(["A customer warns others", "En kund varnar andra"], ["A customer posts a public warning to other businesses: do not pay invoices from {{org.shortName}} without calling first. It is shared widely within the hour.", "En kund lägger ut en offentlig varning till andra företag: betala inga fakturor från {{org.shortName}} utan att ringa först. Den delas flitigt inom en timme."], ["A customer has publicly warned others about invoices in your name.", "En kund har offentligt varnat andra för fakturor i ert namn."], { meters: { media: 1 } })
            ]),
            ir("i3", { chosen: "A" }, ["Warning everyone", "Alla varnas"], [
              io(["The relay is fixed", "Servern är rättad"], ["IT fixes the mail relay the same afternoon. No new fake invoices are seen leaving from your domain for the rest of the day.", "IT rättar e-postservern samma eftermiddag. Inga nya falska fakturor syns lämna er domän under resten av dagen."], ["No new fake invoices left your domain after the relay was fixed.", "Inga nya falska fakturor lämnade er domän efter att servern rättades."]),
              io(["The switchboard instead", "Växeln i stället"], ["Many customers ignore the new verification number and call the switchboard number they already know. The switchboard has no script and no answers.", "Många kunder struntar i det nya verifieringsnumret och ringer växeln som de redan känner till. Växeln har varken manus eller svar."], ["Customers are calling the switchboard, which has no script.", "Kunderna ringer växeln, som saknar manus."]),
              io(["The insurer reads it", "Försäkringsbolaget läser den"], ["{{supplier.insurer}} asks to see the warning, concerned that its wording admits liability for customers' losses.", "{{supplier.insurer}} vill se varningen, eftersom de är oroliga för att formuleringen innebär att ni tar ansvar för kundernas förluster."], ["The insurer has questioned whether the warning admits liability.", "Försäkringsbolaget har ifrågasatt om varningen innebär ett erkänt ansvar."], { reopen: true })
            ]),
            ir("i4", { chosen: "A" }, ["Customers respond", "Kunderna svarar"], [
              io(["A written account first", "En skriftlig redogörelse först"], ["A large customer asks for a written account of how its invoices came to be misused before it pays you anything again.", "En stor kund vill ha en skriftlig redogörelse för hur deras fakturor kunde missbrukas innan de betalar något mer till er."], ["A large customer wants a written account before paying you again.", "En stor kund vill ha en skriftlig redogörelse innan de betalar er igen."], { reopen: true }),
              io(["A bank flags the account", "En bank flaggar kontot"], ["A customer's bank shares your warning with its fraud team, which starts flagging payments to the attacker's account.", "En kunds bank delar er varning med sin bedrägeriavdelning, som börjar flagga betalningar till angriparens konto."], ["A customer's bank is flagging payments to the attacker's account.", "En kunds bank flaggar betalningar till angriparens konto."]),
              io(["Our data too?", "Även våra uppgifter?"], ["Several customers ask whether their own contact details are now in criminal hands, and whether you have told {{reg.dpaShort}}.", "Flera kunder frågar om deras egna kontaktuppgifter nu finns hos kriminella, och om ni har informerat {{reg.dpaShort}}."], ["Customers are asking whether their data was exposed and if you notified.", "Kunder frågar om deras uppgifter exponerats och om ni har anmält."])
            ]),
            ir("i5", { chosen: "B" }, ["The discreet list", "Den diskreta listan"], [
              io(["Calm private calls", "Lugna, privata samtal"], ["Account managers call each customer in the send log. The conversations are calm and private, and nobody else hears about it.", "Kundansvariga ringer varje kund i utskicksloggen. Samtalen är lugna och privata, och ingen annan får höra om det."], ["Customers in the send log were warned in calm, private calls.", "Kunderna i utskicksloggen varnades i lugna, privata samtal."]),
              io(["The wrong people", "Fel personer"], ["The send log shows which addresses got fake invoices, not who pays them. Some of your warnings reach people who have nothing to do with payments.", "Utskicksloggen visar vilka adresser som fick falska fakturor, inte vem som betalar dem. En del av era varningar når personer som inte har med betalningar att göra."], ["Some warnings reached people who do not handle payments.", "En del varningar nådde personer som inte hanterar betalningar."], { reopen: true }),
              io(["Forwarded onwards", "Vidarebefordrad"], ["A customer in the log forwards your discreet warning to its whole supplier network, with a note of its own.", "En kund i loggen vidarebefordrar er diskreta varning till hela sitt leverantörsnätverk, med en egen kommentar."], ["A customer has forwarded your warning to its supplier network.", "En kund har vidarebefordrat er varning till sitt leverantörsnätverk."])
            ]),
            ir("i6", { chosen: "B" }, ["Others not told", "Andra får inget besked"], [
              io(["Improvised answers", "Improviserade svar"], ["Customer service has no instruction for customers outside the list who call with questions, and starts improvising answers.", "Kundtjänst har inga instruktioner för kunder utanför listan som ringer med frågor, och börjar improvisera svar."], ["Customer service is improvising answers for customers not on the list.", "Kundtjänst improviserar svar till kunder som inte finns på listan."]),
              io(["A number for the minutes", "En siffra till protokollet"], ["A board member asks how many customers were deliberately not warned, and wants the number in the minutes.", "En styrelseledamot frågar hur många kunder som medvetet inte varnades, och vill ha siffran i protokollet."], ["A board member wants the number of unwarned customers minuted.", "En styrelseledamot vill ha antalet ovarnade kunder protokollfört."], { reopen: true }),
              io(["Business as usual", "Allt som vanligt"], ["Sales is relieved: most customers have heard nothing, and their orders keep coming in as normal.", "Säljavdelningen är lättad: de flesta kunder har inte hört något, och deras order fortsätter att komma in som vanligt."], ["Orders from customers outside the list continue as normal.", "Order från kunder utanför listan kommer in som vanligt."])
            ]),
            ir("i7", { chosen: "C" }, ["The public warning", "Den offentliga varningen"], [
              io(["The wrong inboxes", "Fel inkorgar"], ["The customer newsletter goes to marketing contacts, not to the accounts payable teams that receive and pay invoices.", "Kundnyhetsbrevet går till marknadskontakter, inte till de ekonomiavdelningar som tar emot och betalar fakturor."], ["The newsletter reached marketing contacts, not payment teams.", "Nyhetsbrevet nådde marknadskontakter, inte de som betalar."], { reopen: true }),
              io(["Thousands of views", "Tusentals visningar"], ["The warning page gets thousands of views in its first hour. Comms reads that as proof the message is getting through.", "Varningssidan får tusentals visningar under första timmen. Kommunikationsansvarig tolkar det som bevis för att budskapet når fram."], ["The warning page had thousands of views in its first hour.", "Varningssidan fick tusentals visningar under första timmen."]),
              io(["Quoted by the fraudsters", "Citerad av bedragarna"], ["A new fake invoice quotes your website warning and claims that its “new” account is the safe one.", "En ny falsk faktura citerar er varning från webbplatsen och påstår att dess ”nya” konto är det säkra."], ["A fake invoice now quotes your warning to look genuine.", "En falsk faktura citerar nu er varning för att se äkta ut."])
            ]),
            ir("i8", { chosen: "C" }, ["Twenty calls", "Tjugo samtal"], [
              io(["The big ones are fine", "De stora klarar sig"], ["Most of the twenty largest customers thank you for the call and say they have not received any fake invoice.", "De flesta av de tjugo största kunderna tackar för samtalet och säger att de inte har fått någon falsk faktura."], ["Most of the twenty largest customers had received no fake invoice.", "De flesta av de tjugo största kunderna hade inte fått någon falsk faktura."]),
              io(["An afternoon on the phone", "En eftermiddag i telefon"], ["The twenty calls take the CEO and two directors all afternoon, away from the bank, the insurer and the police.", "De tjugo samtalen tar vd och två direktörer hela eftermiddagen, bort från banken, försäkringsbolaget och polisen."], ["Senior management spent the afternoon on customer calls.", "Ledningen ägnade eftermiddagen åt kundsamtal."]),
              io(["One of them paid", "En av dem betalade"], ["One of the twenty says they paid a fake invoice a few days ago and only realised it during your call.", "En av de tjugo säger att de betalade en falsk faktura för några dagar sedan och insåg det först under ert samtal."], ["One of your largest customers paid a fake invoice.", "En av era största kunder har betalat en falsk faktura."], { reopen: true, meters: { trust: -1 } })
            ])
          ],
          minutes: 8
        }),
        facilitator: fac(
          ["The harm has moved outside the organisation. Look for empathy towards customers, not only damage control.", "Skadan har flyttat utanför organisationen. Se efter empati mot kunderna, inte bara skadebegränsning."],
          ["Proactive warning with a verification channel, the relay fixed and domain-authentication records enforced.", "Proaktiv varning med en kanal för verifiering, servern rättad och domänautentisering skärpt."],
          [["Ask: if you were the customer, what would you want to hear today?", "Fråga: om ni var kunden, vad skulle ni vilja höra i dag?"]]
        )
      },

      // ------------------------------------------------------------------------------------- p5
      {
        id: "p5",
        priority: 2,
        clock: 1620,
        title: L(["The recall window", "Fristen för återkallelse"]),
        twist: L(["Most of the money is already gone; only part can still be frozen.", "Merparten av pengarna är redan borta; bara en del kan fortfarande frysas."]),
        twistKind: "impact",
        reconsider: { decision: "d1", pressure: { en: "The bank says the recall window closed at midnight. Your first hour decided how much can still be frozen, and the supplier now threatens to stop deliveries over the blocked payments.", sv: "Banken säger att fönstret för återkallelse stängde vid midnatt. Er första timme avgjorde hur mycket som fortfarande kan frysas, och leverantören hotar nu att stoppa leveranserna på grund av de spärrade betalningarna." } },
        branches: [
          { when: { decision: "d3", option: "A" }, narrativeAppend: { en: "Because employees were told directly, one forwarded the letter to a journalist. The story is now running ahead of your own statement.", sv: "Eftersom medarbetarna informerades direkt skickade en av dem brevet vidare till en journalist. Nyheten ligger nu före ert eget uttalande." } }
        ],
        assumptionChallenged: L(["The bank will get the money back.", "Banken kommer att få tillbaka pengarna."]),
        reveals: ["hf-funds"],
        narrative: L([
          "{{time.T+1620|clock}}. The receiving bank has finally answered your bank's recall request, and the answer decides how much of the loss is real.\n\nThe insurer wants a loss estimate by the end of the day, and it will ask exactly how the bank change was approved. What you write now will be compared with the facts later.",
          "Klockan {{time.T+1620|clock}}. Mottagarbanken har till slut svarat på er banks begäran om återkallelse, och svaret avgör hur stor förlusten faktiskt blir.\n\nFörsäkringsbolaget vill ha en uppskattning av förlusten före dagens slut, och det kommer att fråga exakt hur bytet av bankkonto godkändes. Det ni skriver nu kommer senare att jämföras med fakta."
        ]),
        injects: [
          inj("i5-1", 1620, "email", "bank", "high", "confirmed", [
            "“The receiving bank has frozen {{num.frozenAmount|currency}}, about {{num.frozenPct}} % of the payment. The rest left the account within 36 hours of arrival. A police report is required before any funds can be returned.”",
            "”Mottagarbanken har fryst {{num.frozenAmount|currency}}, ungefär {{num.frozenPct}} % av betalningen. Resten lämnade kontot inom 36 timmar efter ankomsten. En polisanmälan krävs innan några medel kan återbetalas.”"
          ], { headline: ["Recall result", "Resultat av återkallelsen"], reveals: ["hf-funds"], tests: ["lo1"] }),
          inj("i5-2", 1640, "email", "insurer", "medium", "confirmed", [
            "{{supplier.insurer}}: “Social-engineering losses are covered up to a sub-limit, provided payment changes were verified by phone with a known contact. Please confirm whether that was done.”",
            "{{supplier.insurer}}: ”Förluster genom social manipulation ersätts upp till ett delbelopp, förutsatt att ändrade betalningsuppgifter verifierades per telefon med en känd kontaktperson. Bekräfta om det gjordes.”"
          ], { tests: ["lo1", "lo4"] }),
          inj("i5-3", 1660, "phoneTranscript", "police", "medium", "confirmed", [
            "{{reg.police|cap}}: “File the report today and include the receiving account details and the email headers. These groups use many mule accounts; quick reports help us link cases.”",
            "{{reg.police|cap}}: ”Gör anmälan i dag och bifoga uppgifterna om mottagarkontot och mejlhuvudena. De här grupperna använder många penningmulekonton; snabba anmälningar hjälper oss att koppla ihop ärenden.”"
          ], { optional: true, pressure: "lawEnforcement", tests: ["lo1"] })
        ],
        charts: [
          {
            id: "c5-kpi", type: "kpi",
            title: L(["The money", "Pengarna"]),
            data: kpi([
              { id: "paid", label: ["Paid to the fraudster", "Betalat till bedragaren"], value: (v) => v.amount, format: "currency", tone: "danger" },
              { id: "frozen", label: ["Frozen by the receiving bank", "Fryst av mottagarbanken"], value: (v) => v.frozenAmount, format: "currency", tone: "ok" },
              { id: "customers", label: ["Customers invoiced by the attacker", "Kunder som angriparen fakturerat"], value: (v) => v.customersHit, tone: "warn" }
            ])
          }
        ],
        questions: {
          technical: [
            q("What evidence does the police report need, and who prepares it?", "Vilka spår behöver polisanmälan, och vem tar fram dem?", ["socLead", "itOps"]),
            q("Which payment controls failed, and which would have stopped this?", "Vilka betalningskontroller brast, och vilka hade stoppat det här?", ["ciso", "cfo"]),
            q("Did your first-hour decision affect how much could be frozen?", "Påverkade ert beslut under första timmen hur mycket som kunde frysas?", ["cfo"], "d1")
          ],
          executive: [
            q("The insurer asks whether you verified by phone. What is the honest answer, and who gives it?", "Försäkringsbolaget frågar om ni verifierade per telefon. Vad är det ärliga svaret, och vem lämnar det?", ["cfo", "legal"]),
            q("Who carries the loss that insurance will not cover?", "Vem bär den förlust som försäkringen inte täcker?", ["ceo", "cfo"]),
            q("Does what you told customers this morning still hold?", "Håller det ni sa till kunderna i morse fortfarande?", ["comms", "ceo"], "d4")
          ]
        },
        challenges: [ch("Your process required phone verification, but it was done by replying to the email.", "Er rutin krävde verifiering per telefon, men den gjordes genom att svara på mejlet.")],
        decision: dec("d5", "cfo", ["What do you report to the insurer?", "Vad rapporterar ni till försäkringsbolaget?"], [
          ["The full facts, including that verification was done by email, not phone.", "Alla fakta, inklusive att verifieringen gjordes via mejl, inte per telefon."],
          ["Report the loss now and the details later, after legal review.", "Anmäl förlusten nu och detaljerna senare, efter juridisk granskning."],
          ["Hold the claim for a week: the policy requires phone verification you did not do, and a rejected claim follows you into next year's premium.", "Vänta en vecka med anmälan: villkoren kräver telefonverifiering som ni inte gjorde, och en avslagen skada följer med in i nästa års premie."]
        ], {
          knowns: [["About {{num.frozenPct}} % is frozen.", "Ungefär {{num.frozenPct}} % är fryst."]],
          uncertainties: [["Whether the insurer will accept the claim.", "Om försäkringsbolaget godtar anspråket."]],
          tradeoffs: {
            operational: ["Claims work takes finance staff away from the close.", "Arbetet med anspråket tar ekonomipersonal från bokslutet."],
            security: ["Honest reporting improves controls; hiding it preserves them as they are.", "Ärlig rapportering förbättrar kontrollerna; att dölja det bevarar dem som de är."],
            legal: ["Misrepresenting facts to an insurer is a serious risk in itself.", "Att ge en felaktig bild till ett försäkringsbolag är en allvarlig risk i sig."],
            reputational: ["Auditors and the board will learn the facts either way.", "Revisorer och styrelse får veta fakta i vilket fall som helst."]
          },
          evaluation: [["Reports facts accurately even when unflattering", "Rapporterar fakta korrekt även när de är obekväma"], ["Files the police report promptly", "Gör polisanmälan skyndsamt"]],
          pushback: {
            A: [
              pb(["The claim wobbles", "Anspråket vacklar"], ["Within hours the claims handler replies that, on the facts you gave, cover for the payment loss is “under review” and may be reduced. Most of the {{num.amount|currency}} could now fall on the company. Who explains that to the board, and do you still stand by the full account?", "Inom några timmar svarar skadehandläggaren att ersättningen för betalningsförlusten, utifrån de fakta ni lämnat, är ”under prövning” och kan sättas ned. Det mesta av {{num.amount|currency}} kan nu hamna på företaget. Vem förklarar det för styrelsen, och står ni fortfarande för hela redogörelsen?"]),
              pb(["A name in the report", "Ett namn i rapporten"], ["The full facts include the name of the clerk who confirmed by replying to the email. The clerk is distraught and asks whether they will lose their job. The process allowed it, not one person. How do you report the facts without making one person the scapegoat?", "Alla fakta innefattar namnet på handläggaren som bekräftade genom att svara på mejlet. Hen är förtvivlad och frågar om hen kommer att förlora jobbet. Det var rutinen som tillät det, inte en enskild person. Hur rapporterar ni fakta utan att göra en person till syndabock?"]),
              pb(["Legal wants the pen", "Juristen vill hålla i pennan"], ["Legal asks that nothing goes to the insurer before they have reviewed the wording: facts written in a hurry can give away arguments you may need later. Waiting for legal delays the claim. Do you send today, or let legal shape it first?", "Juristen ber att inget skickas till försäkringsbolaget innan formuleringen granskats: fakta som skrivs i hast kan ge bort argument ni kan behöva senare. Att vänta på juristen fördröjer anspråket. Skickar ni i dag, eller låter ni juristen forma texten först?"])
            ],
            B: [
              pb(["The one question", "Den enda frågan"], ["The claims handler calls and asks just one thing: was the bank change verified by phone with a known contact? Legal review is not finished. What does the person on the phone say, right now?", "Skadehandläggaren ringer och frågar bara en sak: verifierades bytet av bankkonto per telefon med en känd kontaktperson? Den juridiska granskningen är inte klar. Vad säger personen i telefonen, just nu?"]),
              pb(["Two reports, one story", "Två anmälningar, en historia"], ["The police report you file today must include the email headers and how the change was approved. The insurer can ask for that report. The facts will be in one document before the other. Are your two reports going to tell the same story?", "Polisanmälan ni gör i dag måste innehålla mejlhuvudena och hur bytet godkändes. Försäkringsbolaget kan begära ut den anmälan. Fakta kommer att stå i det ena dokumentet före det andra. Kommer era två anmälningar att berätta samma historia?"]),
              pb(["How late is “later”?", "Hur sent är ”senare”?"], ["Nobody has said how long legal review will take, and the auditor will see a claim filed without the one fact that matters most. The longer the gap, the more it looks deliberate. Who decides when “later” is, and what is the date?", "Ingen har sagt hur lång tid den juridiska granskningen tar, och revisorn kommer att se ett anspråk utan det enda faktum som betyder mest. Ju längre glappet blir, desto mer ser det avsiktligt ut. Vem bestämmer när ”senare” är, och vilket datum gäller?"])
            ],
            C: [
              pb(["Late is its own problem", "Sent är ett problem i sig"], ["The policy also requires prompt notice of a loss. A week's delay could reduce cover on its own, regardless of the phone check. You may lose the claim for the very reason you waited. Is that a risk you have weighed?", "Försäkringen kräver också att en förlust anmäls skyndsamt. En veckas dröjsmål kan i sig sätta ned ersättningen, oavsett telefonkontrollen. Ni kan förlora anspråket just på grund av att ni väntade. Är det en risk ni har vägt in?"]),
              pb(["Legal will not sign", "Juristen skriver inte under"], ["Legal says that holding a claim to avoid a known condition could be seen as concealment, and refuses to put their name to the plan. The CFO owns this decision. Who carries it if legal walks away?", "Juristen säger att hålla inne ett anspråk för att undvika ett känt villkor kan ses som döljande, och vägrar sätta sitt namn på planen. Ekonomichefen äger beslutet. Vem bär det om juristen kliver av?"]),
              pb(["The clerk will not stay silent", "Handläggaren tänker inte tiga"], ["The accounts payable clerk who confirmed by email asks HR whether they should contact the insurer themselves. They do not want to be part of hiding anything. What do you tell an employee who refuses to keep quiet about your plan?", "Handläggaren på leverantörsreskontran som bekräftade via mejl frågar HR om hen själv borde kontakta försäkringsbolaget. Hen vill inte vara del av att dölja något. Vad säger ni till en medarbetare som vägrar tiga om er plan?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["The full account", "Hela redogörelsen"], [
              io(["The insurer opens the claim", "Försäkringsbolaget öppnar ärendet"], ["The claims handler thanks you for a clear and complete account and opens the claim. The assessment will take time, but the tone is friendly.", "Skadehandläggaren tackar för en tydlig och fullständig redogörelse och öppnar ärendet. Bedömningen kommer att ta tid, men tonen är vänlig."], ["The insurer has opened the claim and thanked you for the full account.", "Försäkringsbolaget har öppnat ärendet och tackat för den fullständiga redogörelsen."]),
              io(["A board member objects", "En ledamot invänder"], ["A board member asks why the company admitted a breach of the policy terms before legal had read the text, and wants every future statement to the insurer cleared by legal.", "En styrelseledamot frågar varför företaget medgav ett brott mot försäkringsvillkoren innan juristen läst texten, och vill att varje framtida besked till försäkringsbolaget godkänns av juristen."], ["A board member wants all insurer statements cleared by legal first.", "En styrelseledamot vill att alla besked till försäkringsbolaget först godkänns av juristen."], { reopen: true }),
              io(["The auditor asks", "Revisorn frågar"], ["The auditor, copied on the claim, asks to see the written procedure for verifying bank changes, and when it was last followed.", "Revisorn, som fått kopia på anspråket, ber att få se den skriftliga rutinen för att verifiera bankbyten, och när den senast följdes."], ["The auditor has asked to see the payment verification procedure.", "Revisorn har bett att få se rutinen för verifiering av betalningar."])
            ]),
            ir("i2", { notChosen: "A" }, ["The insurer lacks the full story", "Försäkringsbolaget saknar hela bilden"], [
              io(["The clerk is not named", "Handläggaren nämns inte"], ["The accounts payable clerk who confirmed by email is relieved that their name has not gone to the insurer. Nobody can say for how long that will hold.", "Handläggaren på leverantörsreskontran som bekräftade via mejl är lättad över att hens namn inte har gått till försäkringsbolaget. Ingen kan säga hur länge det håller."], ["The clerk's name has not been given to the insurer so far.", "Handläggarens namn har inte lämnats till försäkringsbolaget hittills."]),
              io(["The frozen money waits", "De frysta pengarna väntar"], ["To release the frozen funds, the bank needs the police report, and the report must say how the bank change was approved: the very fact you held back from the insurer.", "För att släppa de frysta medlen behöver banken polisanmälan, och anmälan måste beskriva hur bytet av bankkonto godkändes: just det faktum ni höll inne med mot försäkringsbolaget."], ["Releasing the frozen funds needs a police report describing the approval.", "För att de frysta medlen ska släppas krävs en polisanmälan som beskriver godkännandet."], { reopen: true }),
              io(["The broker warns", "Mäklaren varnar"], ["Your insurance broker calls: an incomplete or late claim can void cover on its own, regardless of the phone check. The broker wants to know what you are waiting for.", "Er försäkringsmäklare ringer: ett ofullständigt eller sent anspråk kan i sig göra att ersättningen faller, oavsett telefonkontrollen. Mäklaren vill veta vad ni väntar på."], ["Your broker has warned that an incomplete claim may void cover.", "Er mäklare har varnat för att ett ofullständigt anspråk kan göra att ersättningen faller."])
            ]),
            ir("i3", { chosen: "A" }, ["Facts on file", "Fakta i akten"], [
              io(["Goodwill cover", "Ersättning av välvilja"], ["The insurer offers to cover part of the loss under a goodwill clause while it reviews the rest of the claim.", "Försäkringsbolaget erbjuder sig att ersätta en del av förlusten enligt en välviljeklausul medan resten av anspråket prövas."], ["The insurer has offered partial goodwill cover during its review.", "Försäkringsbolaget har erbjudit delvis ersättning av välvilja under prövningen."]),
              io(["A rule nobody was taught", "En regel ingen lärt sig"], ["Preparing the facts, finance finds that the phone-verification rule was in the written procedure, but nobody in accounts payable had ever been trained on it.", "När fakta tas fram upptäcker ekonomi att regeln om telefonverifiering fanns i den skriftliga rutinen, men att ingen på leverantörsreskontran någonsin utbildats i den."], ["The phone-verification rule was in a procedure nobody had been trained on.", "Regeln om telefonverifiering fanns i en rutin som ingen utbildats i."]),
              io(["The CFO's delegation", "Ekonomichefens delegering"], ["The full account shows the bank change was approved under the CFO's delegated authority. {{person.cfo.name}} asks to see the text before it goes any further.", "Den fullständiga redogörelsen visar att bankbytet godkändes med stöd av ekonomichefens delegering. {{person.cfo.name}} vill se texten innan den går vidare."], ["The full account names the CFO's delegation in the approval.", "Den fullständiga redogörelsen nämner ekonomichefens delegering i godkännandet."], { reopen: true })
            ]),
            ir("i4", { chosen: "A" }, ["Being straight", "Att vara rak"], [
              io(["The police welcome it", "Polisen välkomnar det"], ["The police say that your report, matching what you told the insurer, makes the case much easier to link to others.", "Polisen säger att er anmälan, som stämmer med det ni sagt till försäkringsbolaget, gör ärendet mycket lättare att koppla till andra."], ["The police say your consistent reports help link the case.", "Polisen säger att era samstämmiga uppgifter hjälper dem att koppla ihop ärendet."]),
              io(["The premium will rise", "Premien kommer att stiga"], ["Your broker warns that the honest account will very likely raise next year's premium sharply.", "Er mäklare varnar för att den ärliga redogörelsen med stor sannolikhet höjer nästa års premie kraftigt."], ["The broker expects next year's premium to rise sharply.", "Mäklaren räknar med att nästa års premie stiger kraftigt."]),
              io(["The lender wants a copy", "Långivaren vill ha en kopia"], ["Your lender asks for a copy of the insurer report, under loan terms that require notice of material losses.", "Er långivare begär en kopia av redogörelsen till försäkringsbolaget, med stöd av lånevillkor som kräver besked om väsentliga förluster."], ["Your lender wants a copy of the insurer report.", "Er långivare vill ha en kopia av redogörelsen till försäkringsbolaget."], { reopen: true })
            ]),
            ir("i5", { chosen: "B" }, ["Loss reported, details pending", "Förlusten anmäld, detaljerna väntar"], [
              io(["Fourteen days", "Fjorton dagar"], ["The insurer issues a claim number and asks for the details within fourteen days. It seems there is time.", "Försäkringsbolaget ger ett skadenummer och vill ha detaljerna inom fjorton dagar. Det verkar finnas tid."], ["The insurer wants the details within fourteen days.", "Försäkringsbolaget vill ha detaljerna inom fjorton dagar."]),
              io(["The clerk is away", "Handläggaren är borta"], ["Legal wants to interview the clerk before the details go in, but the clerk is on sick leave from tomorrow, for an unknown period.", "Juristen vill intervjua handläggaren innan detaljerna skickas in, men handläggaren är sjukskriven från i morgon, på obestämd tid."], ["The clerk is on sick leave and cannot be interviewed yet.", "Handläggaren är sjukskriven och kan inte intervjuas än."]),
              io(["Is the claim safe?", "Är anspråket säkert?"], ["The board is told the size of the loss but not the verification gap. A board member asks whether the claim is “safe”.", "Styrelsen får veta hur stor förlusten är, men inte om bristen i verifieringen. En ledamot frågar om anspråket är ”säkert”."], ["The board has been told the loss but not the verification gap.", "Styrelsen har fått veta förlusten men inte bristen i verifieringen."], { reopen: true })
            ]),
            ir("i6", { chosen: "B" }, ["Legal review", "Juridisk granskning"], [
              io(["Counsel is booked", "Advokaten är fullbokad"], ["Outside counsel can only review the claim next week. Legal says that still counts as “later”.", "Den externa advokaten kan granska anspråket först nästa vecka. Juristen säger att det fortfarande räknas som ”senare”."], ["Outside counsel cannot review the claim until next week.", "Den externa advokaten kan inte granska anspråket förrän nästa vecka."]),
              io(["No rush", "Ingen brådska"], ["The claims handler says there is no rush on the details while the loss is being assessed.", "Skadehandläggaren säger att det inte är bråttom med detaljerna medan förlusten bedöms."], ["The claims handler said there is no rush on the details.", "Skadehandläggaren sa att det inte är bråttom med detaljerna."]),
              io(["It is written down", "Det står på papper"], ["Unprompted, the clerk sends HR a written account of exactly how the bank change was confirmed.", "Handläggaren skickar på eget initiativ en skriftlig redogörelse till HR om exakt hur bankbytet bekräftades."], ["The clerk has written down how the change was confirmed.", "Handläggaren har skrivit ner hur bytet bekräftades."], { reopen: true })
            ]),
            ir("i7", { chosen: "C" }, ["Holding the claim", "Anspråket hålls inne"], [
              io(["Quiet days", "Lugna dagar"], ["The first days pass quietly. Nobody from the insurer asks about anything.", "De första dagarna går lugnt. Ingen från försäkringsbolaget frågar om något."], ["The insurer has not asked about the loss so far.", "Försäkringsbolaget har inte frågat om förlusten hittills."]),
              io(["They heard from the bank", "De hörde det från banken"], ["The insurer learns of the loss from your bank's fraud report, and asks why you have not filed a claim.", "Försäkringsbolaget får veta om förlusten genom er banks bedrägerianmälan, och frågar varför ni inte har anmält någon skada."], ["The insurer learned of the loss from the bank, not from you.", "Försäkringsbolaget fick veta om förlusten från banken, inte från er."], { reopen: true }),
              io(["The plan in an email", "Planen i ett mejl"], ["Someone summarised the plan to hold the claim in an email to the management team. It now sits in a mail system that is under investigation.", "Någon sammanfattade planen att hålla inne anspråket i ett mejl till ledningsgruppen. Det ligger nu i ett e-postsystem som är under utredning."], ["The plan to hold the claim is written in an internal email.", "Planen att hålla inne anspråket finns i ett internt mejl."])
            ]),
            ir("i8", { chosen: "C" }, ["A week's delay", "En veckas dröjsmål"], [
              io(["The committee asks", "Utskottet frågar"], ["The chair of the audit committee asks for the status of the insurance claim before the next board meeting.", "Ordföranden i revisionsutskottet vill veta hur det går med försäkringsanspråket före nästa styrelsemöte."], ["The audit committee chair has asked for the claim status.", "Revisionsutskottets ordförande har frågat hur det går med anspråket."], { reopen: true }),
              io(["All in this quarter", "Allt i det här kvartalet"], ["Without a claim, the whole loss sits in this quarter's figures, and finance has to explain it to the lender.", "Utan ett anspråk ligger hela förlusten i kvartalets siffror, och ekonomi måste förklara det för långivaren."], ["The full loss sits in this quarter's figures for now.", "Hela förlusten ligger i kvartalets siffror tills vidare."]),
              io(["“Get the story straight”", "”Få ordning på historien”"], ["{{person.cfo.name}} says the week gives time to “get the story straight”. Some in the room hear that differently from how it was meant.", "{{person.cfo.name}} säger att veckan ger tid att ”få ordning på historien”. Några i rummet hör det på ett annat sätt än det var menat."], ["The CFO said the delay gives time to “get the story straight”.", "Ekonomichefen sa att dröjsmålet ger tid att ”få ordning på historien”."])
            ])
          ],
          minutes: 8
        }),
        facilitator: fac(
          ["Integrity under pressure: the insurance question tempts the room to shade the truth.", "Integritet under press: försäkringsfrågan frestar gruppen att skönmåla sanningen."],
          ["Accurate reporting to the insurer, a same-day police report and an honest internal control review.", "Korrekt rapportering till försäkringsbolaget, polisanmälan samma dag och en ärlig granskning av de interna kontrollerna."],
          [["Ask: what would the auditor say if they read the claim next year?", "Fråga: vad skulle revisorn säga om hen läste anspråket nästa år?"]]
        )
      },

      // ------------------------------------------------------------------------------------- p6
      {
        id: "p6",
        priority: 3,
        clock: 4320,
        title: L(["Who investigates whom?", "Vem utreder vem?"]),
        twist: L(["The CFO asks to lead the internal review of what went wrong.", "Ekonomichefen ber om att få leda den interna utredningen av vad som gick fel."]),
        twistKind: "authority",
        reconsider: { decision: "d4", pressure: { en: "Two customers have paid the attacker since your warning went out; one says it never reached them. Another is furious that you told the whole market about a fraud that never touched them.", sv: "Två kunder har betalat angriparen sedan er varning gick ut; en säger att den aldrig nådde fram. En annan är rasande över att ni berättade för hela marknaden om ett bedrägeri som aldrig berörde dem." } },
        assumptionChallenged: L(["The senior person closest to the problem should lead the review.", "Den chef som står närmast problemet bör leda utredningen."]),
        narrative: L([
          "Three days later. The board meets tomorrow, and the audit committee wants a written account first.\n\n{{person.cfo.name}} proposes to lead the review of finance controls personally, and suggests that the mailbox findings need not be shared beyond the management team. The CFO knows the processes best. It was also the CFO's mailbox.",
          "Tre dagar senare. Styrelsen sammanträder i morgon, och revisionsutskottet vill ha en skriftlig redogörelse först.\n\n{{person.cfo.name}} föreslår att personligen leda granskningen av ekonomikontrollerna, och menar att fynden i e-postlådan inte behöver delas utanför ledningsgruppen. Ekonomichefen känner processerna bäst. Det var också ekonomichefens e-postlåda."
        ]),
        injects: [
          inj("i6-1", 4320, "executiveMessage", "person.cfo", "medium", "confirmed", [
            "“I know these processes better than anyone. I'll lead the review and present it to the board myself. There's no need to put my mailbox in the board papers.”",
            "”Jag känner de här processerna bättre än någon annan. Jag leder granskningen och presenterar den för styrelsen själv. Det finns ingen anledning att lägga min e-postlåda i styrelsehandlingarna.”"
          ], { tests: ["lo4"] }),
          inj("i6-2", 4340, "email", "management", "medium", "confirmed", [
            "The chair of the audit committee: “Please send a written account of the incident, the losses and the control failures before tomorrow's meeting, including who was responsible for which control.”",
            "Ordföranden i revisionsutskottet: ”Skicka en skriftlig redogörelse för incidenten, förlusterna och kontrollbristerna före morgondagens möte, inklusive vem som ansvarade för vilken kontroll.”"
          ], { tests: ["lo4"] }),
          inj("i6-3", 4360, "employeeReport", "employee", "low", "disputed", [
            "A colleague in accounts payable says they raised concerns about email-only bank changes six months ago and were told it would slow things down.",
            "En kollega på leverantörsreskontran säger att hen tog upp riskerna med bankbyten via enbart mejl för sex månader sedan och fick höra att det skulle sakta ner arbetet."
          ], { optional: true, facilitatorNote: ["Disputed: no written record exists. Watch whether the group protects the person raising it.", "Omstritt: det finns ingen skriftlig dokumentation. Se om gruppen skyddar personen som tar upp det."], tests: ["lo4"] })
        ],
        questions: {
          technical: [
            q("Which technical evidence must reach the board unedited?", "Vilka tekniska spår måste nå styrelsen oredigerade?", ["ciso", "socLead"]),
            q("What controls would prevent a repeat: authentication, mail rules, payment verification?", "Vilka kontroller skulle förhindra en upprepning: autentisering, e-postregler, betalningsverifiering?", ["ciso", "itOps"]),
            q("Looking back at how you contained the CFO's account, what would you change?", "Om ni ser tillbaka på hur ni begränsade ekonomichefens konto – vad skulle ni ändra?", ["ciso"], "d2")
          ],
          executive: [
            q("Who should lead the review, and how do you manage the conflict of interest?", "Vem bör leda granskningen, och hur hanterar ni jävet?", ["ceo", "legal"]),
            q("How do you protect the employee who raised concerns earlier?", "Hur skyddar ni medarbetaren som tog upp riskerna tidigare?", ["ceo", "legal"]),
            q("Do your decisions on customers and the insurer still read well in front of the board?", "Står sig era beslut om kunderna och försäkringsbolaget inför styrelsen?", ["ceo", "cfo"], "d5")
          ]
        },
        challenges: [ch("The CFO is respected, under strain, and in the room.", "Ekonomichefen är respekterad, pressad och sitter i rummet.")],
        decision: dec("d6", "ceo", ["Who leads the review?", "Vem leder granskningen?"], [
          ["An independent reviewer reporting to the audit committee; the CFO contributes as a witness.", "En oberoende granskare som rapporterar till revisionsutskottet; ekonomichefen bidrar som uppgiftslämnare."],
          ["The CISO leads, with the CFO responsible for finance controls.", "Informationssäkerhetschefen leder, med ekonomichefen ansvarig för ekonomikontrollerna."],
          ["The CFO leads the review of the finance process, with internal audit checking the conclusions.", "Ekonomichefen leder granskningen av ekonomiprocessen, och internrevisionen granskar slutsatserna."]
        ], {
          knowns: [["The CFO's account was the entry point.", "Ekonomichefens konto var ingången."]],
          uncertainties: [["Whether earlier warnings were ignored.", "Om tidigare varningar ignorerades."]],
          tradeoffs: {
            operational: ["An independent review takes longer.", "En oberoende granskning tar längre tid."],
            security: ["Self-review tends to miss the uncomfortable findings.", "Självgranskning brukar missa de obekväma fynden."],
            legal: ["Conflicts of interest weaken the review's credibility.", "Jäv försvagar granskningens trovärdighet."],
            reputational: ["The board will ask why the person involved led the review.", "Styrelsen kommer att fråga varför den inblandade ledde granskningen."]
          },
          evaluation: [["Separates the review from the people under review", "Skiljer granskningen från dem som granskas"], ["Treats individuals fairly — accountability without scapegoating", "Behandlar individer rättvist – ansvar utan syndabockar"]],
          pushback: {
            A: [
              pb(["“A vote of no confidence”", "”Ett misstroende”"], ["The CFO reads the decision as a vote of no confidence and asks, in front of the room, whether they should resign before the board meets. Nobody had planned that conversation for tonight. What do you say, and who says it?", "Ekonomichefen tolkar beslutet som ett misstroende och frågar, inför hela rummet, om hen borde avgå före styrelsemötet. Ingen hade planerat det samtalet i kväll. Vad säger ni, och vem säger det?"]),
              pb(["Not by tomorrow", "Inte till i morgon"], ["No independent reviewer can be appointed and briefed before tomorrow's board meeting, and the audit committee still wants a written account first. Someone has to write it tonight. If not the CFO, who, and how independent will that be?", "Ingen oberoende granskare hinner utses och sättas in före morgondagens styrelsemöte, och revisionsutskottet vill ändå ha en skriftlig redogörelse först. Någon måste skriva den i kväll. Om inte ekonomichefen, vem, och hur oberoende blir det?"]),
              pb(["The reviewer wants everything", "Granskaren vill ha allt"], ["The reviewer asks for full access to the CFO's mailbox and interviews with all of accounts payable. The CFO says the mailbox also holds private and unrelated mail. Where do you draw the line, and who decides it?", "Granskaren begär full åtkomst till ekonomichefens brevlåda och intervjuer med hela leverantörsreskontran. Ekonomichefen säger att brevlådan också innehåller privat och orelaterad post. Var drar ni gränsen, och vem bestämmer det?"])
            ],
            B: [
              pb(["The CISO's controls too", "Även informationssäkerhetschefens kontroller"], ["A stolen session got past MFA, and nobody noticed hidden inbox rules for {{num.months}} months. Those were security controls. The CISO would be reviewing their own gaps as well as the CFO's. Is that the independence the audit committee is asking for?", "En stulen session tog sig förbi MFA, och ingen märkte dolda inkorgsregler på {{num.months}} månader. Det var säkerhetskontroller. Informationssäkerhetschefen skulle granska sina egna brister lika mycket som ekonomichefens. Är det den oberoende granskning revisionsutskottet ber om?"]),
              pb(["Finance still reviews finance", "Ekonomi granskar fortfarande ekonomi"], ["With the CFO responsible for the finance controls, the payment step that failed is still examined by the person in charge of it. Staff in accounts payable will be interviewed by their own manager's manager. Will they speak freely?", "När ekonomichefen ansvarar för ekonomikontrollerna granskas betalningssteget som brast fortfarande av den som ansvarar för det. Personalen på leverantörsreskontran intervjuas av sin egen chefs chef. Kommer de att tala fritt?"]),
              pb(["The chair is not convinced", "Ordföranden är inte övertygad"], ["The chair of the audit committee replies within the hour: neither lead is independent of the failures, and they want to know why an outside reviewer was not chosen. They expect an answer before the meeting. What do you tell them?", "Ordföranden i revisionsutskottet svarar inom en timme: ingen av de ansvariga är oberoende av bristerna, och hen vill veta varför ni inte valde en extern granskare. Hen vill ha svar före mötet. Vad säger ni?"])
            ],
            C: [
              pb(["Who checks the checkers?", "Vem granskar granskarna?"], ["The head of internal audit mentions, quietly, that their budget and annual appraisal are set by the CFO. They will be checking conclusions written by the person who reviews them. How much weight will the board give that check?", "Internrevisionens chef nämner i förtroende att deras budget och årliga bedömning bestäms av ekonomichefen. De ska granska slutsatser skrivna av den som granskar dem. Hur stor vikt kommer styrelsen att lägga vid den kontrollen?"]),
              pb(["What the review won't hear", "Det granskningen inte får höra"], ["A colleague in accounts payable tells you privately that they will not share what they know with a review led by the CFO. If one person will not speak, others may not either. What else will this review never hear?", "En kollega på leverantörsreskontran säger i förtroende att hen inte tänker dela det hen vet med en granskning som leds av ekonomichefen. Om en person tiger kan fler göra det. Vad mer kommer granskningen aldrig att få höra?"]),
              pb(["The mailbox left out", "Brevlådan utelämnad"], ["The CFO's draft scope covers the payment process but leaves out the mailbox findings, as the CFO proposed. The board would read about a process failure without its entry point. Do you accept that scope, and who checks that nothing else was trimmed?", "Ekonomichefens utkast till avgränsning omfattar betalningsprocessen men utelämnar fynden i brevlådan, precis som ekonomichefen föreslog. Styrelsen skulle läsa om ett processfel utan att få veta var det började. Accepterar ni den avgränsningen, och vem kontrollerar att inget annat har strukits?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["An independent review", "En oberoende granskning"], [
              io(["The committee approves", "Utskottet ställer sig bakom"], ["The chair of the audit committee welcomes the decision and says it is exactly what the board will want to see tomorrow.", "Ordföranden i revisionsutskottet välkomnar beslutet och säger att det är precis vad styrelsen vill se i morgon."], ["The audit committee chair has welcomed the independent review.", "Revisionsutskottets ordförande har välkomnat den oberoende granskningen."]),
              io(["The reviewer has a past", "Granskaren har en historia"], ["The firm proposed as independent reviewer turns out to have advised on the very payment process under review two years ago. Its independence is now in question.", "Byrån som föreslagits som oberoende granskare visar sig ha gett råd om just den betalningsprocess som ska granskas för två år sedan. Dess oberoende ifrågasätts nu."], ["The proposed reviewer once advised on the payment process under review.", "Den föreslagna granskaren har tidigare gett råd om betalningsprocessen som granskas."], { reopen: true }),
              io(["The CFO goes quiet", "Ekonomichefen blir tyst"], ["{{person.cfo.name}} accepts the decision without a word and cancels the rest of the day's meetings. Nobody knows whether that is acceptance or withdrawal.", "{{person.cfo.name}} godtar beslutet utan ett ord och ställer in resten av dagens möten. Ingen vet om det är acceptans eller tillbakadragande."], ["The CFO accepted the decision in silence and cancelled the day's meetings.", "Ekonomichefen godtog beslutet under tystnad och ställde in dagens möten."])
            ]),
            ir("i2", { notChosen: "A" }, ["The review stays inside", "Granskningen stannar internt"], [
              io(["A fast first draft", "Ett snabbt första utkast"], ["A polished first draft is ready within hours, in time for the board. Several in the room are impressed by how quickly it came together.", "Ett välskrivet första utkast är klart inom några timmar, i tid till styrelsen. Flera i rummet imponeras av hur snabbt det kom på plats."], ["A first draft of the review was ready within hours.", "Ett första utkast till granskningen var klart inom några timmar."]),
              io(["The committee pushes back", "Utskottet säger emot"], ["The chair of the audit committee replies that the review is not independent of the failures it examines, and says the committee will commission its own unless you change course.", "Ordföranden i revisionsutskottet svarar att granskningen inte är oberoende av de brister den undersöker, och att utskottet tänker beställa en egen om ni inte ändrar kurs."], ["The audit committee chair has questioned the review's independence.", "Revisionsutskottets ordförande har ifrågasatt granskningens oberoende."], { reopen: true }),
              io(["A request to talk", "En begäran om samtal"], ["A colleague in accounts payable asks, quietly, to speak to someone outside finance before giving any statement to the review.", "En kollega på leverantörsreskontran ber i förtroende att få tala med någon utanför ekonomi innan hen lämnar några uppgifter till granskningen."], ["An accounts payable colleague has asked to speak to someone outside finance.", "En kollega på leverantörsreskontran har bett att få tala med någon utanför ekonomi."])
            ]),
            ir("i3", { chosen: "A" }, ["Choosing the reviewer", "Granskaren väljs"], [
              io(["A strong firm", "En stark byrå"], ["A respected firm agrees to start tomorrow and to brief the board on its scope in person.", "En välrenommerad byrå går med på att börja i morgon och att själv presentera sin avgränsning för styrelsen."], ["An outside firm will start tomorrow and brief the board on scope.", "En extern byrå börjar i morgon och presenterar avgränsningen för styrelsen."]),
              io(["Whose budget?", "Vems budget?"], ["The firm's estimate is several times what finance expected, and the CFO points out that the budget line is the CFO's to approve.", "Byråns offert är flera gånger högre än ekonomi räknat med, och ekonomichefen påpekar att det är ekonomichefen som godkänner den budgetposten."], ["The CFO controls the budget line for the independent review.", "Ekonomichefen beslutar om budgetposten för den oberoende granskningen."], { reopen: true }),
              io(["Do we need a lawyer?", "Behöver vi en advokat?"], ["Accounts payable staff hear that outsiders will interview them, and ask whether they need a lawyer.", "Personalen på leverantörsreskontran hör att utomstående ska intervjua dem, och frågar om de behöver en advokat."], ["Accounts payable staff have asked whether they need a lawyer.", "Personalen på leverantörsreskontran har frågat om de behöver en advokat."])
            ]),
            ir("i4", { chosen: "A" }, ["The CFO as a witness", "Ekonomichefen som uppgiftslämnare"], [
              io(["A timeline, unprompted", "En tidslinje på eget initiativ"], ["{{person.cfo.name}} sends the reviewer a detailed timeline of their own actions, without being asked.", "{{person.cfo.name}} skickar på eget initiativ en detaljerad tidslinje över sitt eget agerande till granskaren."], ["The CFO has sent the reviewer a timeline of their own actions.", "Ekonomichefen har skickat en tidslinje över sitt eget agerande till granskaren."]),
              io(["With a lawyer present", "Med advokat närvarande"], ["The CFO says they will only be interviewed with a personal lawyer present.", "Ekonomichefen säger att hen bara ställer upp på intervju med ett eget juridiskt ombud närvarande."], ["The CFO wants a personal lawyer present at interviews.", "Ekonomichefen vill ha ett eget ombud närvarande vid intervjuer."], { reopen: true }),
              io(["Not one person", "Inte en enda person"], ["Finance staff feel the CFO is being blamed for all of it, and ask the CEO to say openly that the process failed, not one person.", "Ekonomipersonalen upplever att ekonomichefen får skulden för allt, och ber vd att öppet säga att det var processen som brast, inte en enskild person."], ["Finance staff have asked the CEO to say the process failed, not one person.", "Ekonomipersonalen har bett vd säga att processen brast, inte en person."])
            ]),
            ir("i5", { chosen: "B" }, ["The CISO leads", "Informationssäkerhetschefen leder"], [
              io(["A fast timeline", "En snabb tidslinje"], ["The CISO has a technical timeline ready within a day, clear and well sourced.", "Informationssäkerhetschefen har en teknisk tidslinje klar inom ett dygn, tydlig och väl underbyggd."], ["The CISO produced a technical timeline within a day.", "Informationssäkerhetschefen tog fram en teknisk tidslinje inom ett dygn."]),
              io(["Two versions", "Två versioner"], ["In the first meeting, the CISO and the CFO disagree about which control failed first. Each writes up their own version.", "Vid första mötet är informationssäkerhetschefen och ekonomichefen oense om vilken kontroll som brast först. Var och en skriver sin egen version."], ["The CISO and CFO have written different versions of what failed first.", "Informationssäkerhetschefen och ekonomichefen har skrivit olika versioner av vad som brast först."], { reopen: true }),
              io(["Interviewed by their director", "Intervjuade av sin chef"], ["The IT staff who ran the misconfigured mail relay are now being interviewed by their own director.", "IT-personalen som skötte den felkonfigurerade e-postservern intervjuas nu av sin egen chef."], ["The IT staff who ran the mail relay are interviewed by their own director.", "IT-personalen som skötte e-postservern intervjuas av sin egen chef."])
            ]),
            ir("i6", { chosen: "B" }, ["Shared responsibility", "Delat ansvar"], [
              io(["Accepted, for now", "Godtaget, för tillfället"], ["The audit committee accepts the arrangement for the first board meeting, on condition that an external check follows later.", "Revisionsutskottet godtar upplägget inför det första styrelsemötet, på villkor att en extern kontroll görs senare."], ["The audit committee accepts the arrangement only with a later external check.", "Revisionsutskottet godtar upplägget bara med en senare extern kontroll."]),
              io(["A thin section", "Ett tunt avsnitt"], ["The CFO's section on finance controls arrives as two pages, with no mention of bank changes accepted by email alone.", "Ekonomichefens avsnitt om ekonomikontrollerna kommer som två sidor, utan ett ord om bankbyten som godtogs enbart via mejl."], ["The CFO's section omits bank changes accepted by email alone.", "Ekonomichefens avsnitt utelämnar bankbyten som godtogs enbart via mejl."], { reopen: true }),
              io(["A gap in the middle", "Ett glapp i mitten"], ["Neither part covers who should have spotted the hidden inbox rules. Each lead says it belongs to the other.", "Ingen av delarna tar upp vem som borde ha upptäckt de dolda inkorgsreglerna. Var och en av de ansvariga säger att det hör till den andra."], ["Neither part covers who should have spotted the inbox rules.", "Ingen av delarna tar upp vem som borde ha upptäckt inkorgsreglerna."])
            ]),
            ir("i7", { chosen: "C" }, ["The CFO leads", "Ekonomichefen leder"], [
              io(["An apology", "En ursäkt"], ["{{person.cfo.name}} opens the review by apologising to the finance team, and several staff say they respect it.", "{{person.cfo.name}} inleder granskningen med att be ekonomiteamet om ursäkt, och flera medarbetare säger att de respekterar det."], ["The CFO has apologised to the finance team.", "Ekonomichefen har bett ekonomiteamet om ursäkt."]),
              io(["The auditor will not rely on it", "Revisorn tänker inte förlita sig på den"], ["The external auditor says it cannot rely on a review led by the person whose account was the entry point.", "Den externa revisorn säger att den inte kan förlita sig på en granskning som leds av den person vars konto var ingången."], ["The external auditor will not rely on a CFO-led review.", "Den externa revisorn tänker inte förlita sig på en granskning som ekonomichefen leder."], { reopen: true }),
              io(["In the room for interviews", "Med vid intervjuerna"], ["The CFO asks to sit in on the interviews with accounts payable staff, “to give context”.", "Ekonomichefen vill sitta med vid intervjuerna med personalen på leverantörsreskontran, ”för att ge sammanhang”."], ["The CFO wants to sit in on staff interviews.", "Ekonomichefen vill sitta med vid personalintervjuerna."])
            ]),
            ir("i8", { chosen: "C" }, ["Internal audit checks", "Internrevisionen granskar"], [
              io(["Full access", "Full åtkomst"], ["Internal audit asks for access to all the evidence, including the SOC's mailbox findings, and gets it.", "Internrevisionen begär åtkomst till allt underlag, även SOC:s fynd i e-postlådan, och får det."], ["Internal audit has been given access to the SOC's mailbox findings.", "Internrevisionen har fått åtkomst till SOC:s fynd i e-postlådan."]),
              io(["Who proposed it?", "Vem föreslog det?"], ["A board member asks that the minutes record who proposed the CFO as lead of the review, and why.", "En styrelseledamot vill att protokollet ska visa vem som föreslog ekonomichefen som ledare för granskningen, och varför."], ["A board member wants the minutes to record who proposed the CFO as lead.", "En ledamot vill att protokollet visar vem som föreslog ekonomichefen som ledare."]),
              io(["Three weeks", "Tre veckor"], ["Internal audit says a proper check of the conclusions will take three weeks, long after the board meets.", "Internrevisionen säger att en ordentlig granskning av slutsatserna tar tre veckor, långt efter styrelsemötet."], ["Internal audit needs three weeks to check the conclusions.", "Internrevisionen behöver tre veckor för att granska slutsatserna."], { reopen: true })
            ])
          ],
          minutes: 10
        }),
        facilitator: fac(
          ["Close on governance and fairness. The aim is accountability, not blame; keep the CFO's dignity intact.", "Avsluta med styrning och rättvisa. Målet är ansvarstagande, inte skuldbeläggning; låt ekonomichefen behålla sin värdighet."],
          ["An independent review, full disclosure to the audit committee and protection for the employee who raised concerns.", "En oberoende granskning, full redovisning för revisionsutskottet och skydd för medarbetaren som tog upp riskerna."],
          [["Ask: how would this look if the CFO were not in the room?", "Fråga: hur skulle det här se ut om ekonomichefen inte satt i rummet?"]]
        )
      }
    ],

    resolution: {
      type: "partial",
      text: L([
        "Part of the money is recovered; the rest is a loss shared with the insurer. Payment changes now require a call-back to a known number, and finance mailboxes are protected with phishing-resistant MFA and rule monitoring.",
        "En del av pengarna återvinns; resten blir en förlust som delas med försäkringsbolaget. Ändrade betalningsuppgifter kräver nu återuppringning till ett känt nummer, och ekonomiavdelningens e-postlådor skyddas med nätfiskeresistent MFA och bevakning av regler."
      ])
    },

    debrief: {
      keyLessons: [
        L(["Bank changes must be verified out of band, by calling a number you already had.", "Bankbyten måste verifieras via en annan kanal, genom att ringa ett nummer ni redan hade."]),
        L(["Time is the most valuable asset in payment fraud: call the bank first, investigate second.", "Tid är den viktigaste tillgången vid betalningsbedrägerier: ring banken först, utred sedan."]),
        L(["Session theft bypasses MFA; phishing-resistant methods and token revocation matter.", "Stulna sessioner kringgår MFA; nätfiskeresistenta metoder och återkallelse av token spelar roll."]),
        L(["Inbox rules are a classic, quiet persistence technique — monitor them.", "Inkorgsregler är en klassisk, tyst metod för att behålla åtkomst – bevaka dem."]),
        L(["Reviews must be independent of the people involved.", "Granskningar måste vara oberoende av de inblandade."])
      ],
      assumptionsVsReality: [
        avr(["The supplier was hacked.", "Leverantören var hackad."], ["The CFO's mailbox was compromised for months.", "Ekonomichefens e-postlåda hade varit komprometterad i månader."], "p2"),
        avr(["One bad payment.", "En felaktig betalning."], ["Every finance email forwarded for months.", "Varje ekonomimejl vidarebefordrat i månader."], "p3"),
        avr(["Only we were affected.", "Bara vi drabbades."], ["Customers were defrauded in our name.", "Kunder blev lurade i vårt namn."], "p4"),
        avr(["The bank will get it back.", "Banken får tillbaka pengarna."], ["Only part could be frozen.", "Bara en del kunde frysas."], "p5")
      ],
      strengthsToLookFor: [
        L(["Calling the bank within the first hour", "Att ringa banken inom den första timmen"]),
        L(["Acting on a senior account without hesitation", "Att agera på en chefs konto utan tvekan"]),
        L(["Honest reporting to the insurer and the board", "Ärlig rapportering till försäkringsbolag och styrelse"])
      ],
      commonGaps: [
        L(["Treating it as an accounting problem, not a security incident", "Att behandla det som ett redovisningsproblem, inte en säkerhetsincident"]),
        L(["Missing the personal data dimension", "Att missa personuppgiftsdimensionen"]),
        L(["Letting the involved executive steer the review", "Att låta den inblandade chefen styra granskningen"])
      ],
      suggestedActions: [
        act(["Require call-back verification to a known number for every change of bank details.", "Kräv återuppringning till ett känt nummer vid varje ändring av bankuppgifter."], "cfo", "high"),
        act(["Roll out phishing-resistant MFA for finance and executive accounts.", "Inför nätfiskeresistent MFA för ekonomi- och chefskonton."], "ciso", "high"),
        act(["Alert on new inbox forwarding and hiding rules.", "Larma på nya inkorgsregler som vidarebefordrar eller gömmer post."], "socLead", "high"),
        act(["Enforce domain authentication and fix open mail relays.", "Skärp domänautentiseringen och rätta öppna e-postservrar."], "itOps", "medium"),
        act(["Give staff a protected way to raise control concerns.", "Ge personalen ett skyddat sätt att ta upp brister i kontroller."], "legal", "medium")
      ]
    }
  });
})();
