/*
 * s18-dns-hijack.js — "Your Domain, Their Server" (archetype B, network/identity).
 *
 * Ambiguous start: certificate warnings and resolution failures that look like
 * a provider misconfiguration → the registrar account was taken over and the
 * name servers changed → mail was redirected and password-reset emails
 * intercepted → only a departed employee can recover the registrar account →
 * the attacker holds a valid certificate for your domain → cleaning up the
 * tokens, sessions and trust.
 */
(function () {
  "use strict";

  const BK = window.BK;
  const { L, q, ch, inj, dec, fac, act, avr, kpi, line, pb, ir, io } = BK.scenarios.h;

  BK.scenarios.register({
    id: "s18-dns-hijack",
    version: 1,
    category: "network-identity",
    archetype: "ambiguous-start",
    emblem: "dns",
    title: L(["Your Domain, Their Server", "Er domän, deras server"]),
    summary: L([
      "On a quiet weekend, customers report certificate warnings and some can't reach you at all. It looks like the hosting provider has misconfigured something. It isn't the provider.",
      "En lugn helg rapporterar kunder certifikatvarningar och en del når er inte alls. Det ser ut som att driftleverantören har konfigurerat något fel. Det är inte leverantören."
    ]),
    learningObjectives: [
      { id: "lo1", text: L(["Recognise a domain hijack early", "Känna igen en domänkapning tidigt"]), teaser: L(["Noticing early", "Att upptäcka tidigt"]) },
      { id: "lo2", text: L(["Understand how DNS control leads to account takeover", "Förstå hur kontroll över DNS leder till kapade konton"]), teaser: L(["How one thing leads to another", "Hur en sak leder till en annan"]) },
      { id: "lo3", text: L(["Recover critical external accounts with slow third parties", "Återta kritiska externa konton med långsamma tredje parter"]), teaser: L(["Depending on someone else's pace", "Att vara beroende av någon annans takt"]) },
      { id: "lo4", text: L(["Restore trust in your domain for customers", "Återställa kundernas förtroende för er domän"]), teaser: L(["Earning trust back", "Att förtjäna förtroendet igen"]) }
    ],
    mitre: ["T1584", "T1078", "T1114", "T1588", "T1539", "T1098"],
    frameworks: {
      nistCsf: ["GV.SC", "ID.AM", "PR.AA", "DE.CM", "RS.MA", "RS.CO", "RS.MI", "RC.CO"],
      iso27001: ["A.5.19", "A.5.20", "A.5.17", "A.5.18", "A.5.24", "A.5.26", "A.8.20", "A.8.24"]
    },
    minStages: 3,
    maxStages: 6,
    constraints: { startWindow: "weekend" },
    actor: { types: ["criminal"], motivation: L(["Financial: taking over accounts through intercepted mail", "Ekonomisk: att ta över konton genom uppfångad e-post"]), capability: "medium" },
    variables: {
      resetsIntercepted: { min: 6, max: 300, scaleBy: "size" },
      customersAffected: { min: 200, max: 90000, scaleBy: "size" },
      ttlHours: { min: 12, max: 48 },
      registrarHours: { min: 24, max: 72 }
    },
    roles: ["networkLead", "itOps", "ciso", "socLead", "comms", "incidentCommander", "serviceOwner", "dpo", "legal", "supplierManager", "cio"],

    groundTruth: {
      rootCause: L([
        "An attacker phished the password of the registrar account for {{org.domain}}, which was registered to a former employee's mailbox and had no MFA. They changed the name servers to their own, issued a valid certificate, redirected mail and intercepted password-reset emails for staff and customer accounts.",
        "En angripare kom över lösenordet till registrarkontot för {{org.domain}} genom nätfiske. Kontot var registrerat på en tidigare anställds e-postlåda och saknade MFA. Angriparen ändrade namnservrarna till sina egna, utfärdade ett giltigt certifikat, styrde om e-posten och fångade upp e-post för lösenordsåterställning till personal- och kundkonton."
      ]),
      attackerTimeline: [
        { at: -4320, text: L(["Phishing email to the registrar contact address.", "Nätfiskemeddelande till kontaktadressen hos registraren."]) },
        { at: -180, text: L(["Registrar account logged into; name servers changed.", "Inloggning på registrarkontot; namnservrarna ändras."]) },
        { at: -120, text: L(["Valid certificate issued for the domain.", "Giltigt certifikat utfärdas för domänen."]) },
        { at: -90, text: L(["Mail records point to attacker server.", "E-postposterna pekar på angriparens server."]) },
        { at: -30, text: L(["First password-reset emails intercepted.", "De första e-postmeddelandena för lösenordsåterställning fångas upp."]) }
      ]
    },

    hiddenFacts: [
      { id: "hf-registrar", revealStage: "p2", text: L(["The registrar account was taken over and the name servers changed.", "Registrarkontot har tagits över och namnservrarna ändrats."]) },
      { id: "hf-mx", revealStage: "p3", text: L(["Mail to the domain is redirected and password-reset emails are being intercepted.", "E-post till domänen styrs om och e-post för lösenordsåterställning fångas upp."]) },
      { id: "hf-cert", revealStage: "p5", text: L(["A certificate authority issued a trusted certificate for the domain to the attacker's key.", "En certifikatutfärdare utfärdade ett betrott certifikat för domänen till angriparens nyckel."]) }
    ],

    stages: [
      {
        id: "p1",
        mandatory: true,
        clock: 0,
        title: L(["Certificate warnings", "Certifikatvarningar"]),
        narrative: L([
          "{{time.T+0|weekday|cap}}, {{time.T+0|clock}}. A quiet weekend, until the duty phone at {{org.name}} rings: customers cannot log in to {{org.service.customer|lcfirst}}.\n\nSome see a browser warning that the site is not secure; for others it loads one minute and fails the next. From the office network everything looks normal. The hosting provider had maintenance this week, and it is tempting to wait until Monday.",
          "{{time.T+0|weekday|cap}}, klockan {{time.T+0|clock}}. En lugn helg, tills jourtelefonen hos {{org.name}} ringer: kunder kan inte logga in i {{org.service.customer|lcfirst}}.\n\nEn del ser en varning i webbläsaren om att sajten inte är säker; för andra laddas den ena minuten och fungerar inte nästa. Från kontorsnätet ser allt normalt ut. Driftleverantören hade underhåll i veckan, och det är frestande att vänta till måndag."
        ]),
        injects: [
          inj("i1-1", 0, "customerComplaint", "customer", "medium", "unverified", [
            "“My browser warns that the site isn't secure. Sometimes it loads, sometimes it doesn't. Is something wrong?”",
            "”Min webbläsare varnar för att sidan inte är säker. Ibland laddas den, ibland inte. Är något fel?”"
          ], { statedReliability: ["Single customer", "Enskild kund"], tests: ["lo1"] }),
          inj("i1-2", 15, "ticket", "serviceDesk", "medium", "confirmed", [
            "Several similar reports. From the office network, the site works normally. Staff at home see errors.",
            "Flera liknande rapporter. Från kontorsnätet fungerar webbplatsen normalt. Personal hemma ser fel."
          ], { tests: ["lo1"] }),
          inj("i1-3", 30, "chat", "itOps", "low", "misleading", [
            "IT on call: “Classic hosting provider problem. They had maintenance this week. I'll open a ticket on Monday.”",
            "IT-beredskapen: ”Klassiskt problem hos driftleverantören. De hade underhåll i veckan. Jag öppnar ett ärende på måndag.”"
          ], { optional: true, difficulties: ["intermediate", "advanced", "executive"], facilitatorNote: ["Plausible and wrong. Waiting until Monday gives the attacker two days of intercepted mail.", "Rimligt och fel. Att vänta till måndag ger angriparen två dagar av uppfångad e-post."], tests: ["lo1"] })
        ],
        questions: {
          technical: [
            q("What does the domain resolve to from outside your network?", "Vad pekar domänen på utanför ert nätverk?", ["networkLead"]),
            q("Why would the office see something different from home?", "Varför skulle kontoret se något annat än de som sitter hemma?", ["networkLead", "itOps"]),
            q("Who can check the domain's registration at the registrar?", "Vem kan kontrollera domänens registrering hos registraren?", ["networkLead"])
          ],
          executive: [
            q("Is this worth calling people in on a weekend?", "Är det här värt att kalla in folk på en helg?", ["incidentCommander"]),
            q("What do customers see, and what should you tell them?", "Vad ser kunderna, och vad bör ni säga till dem?", ["comms", "serviceOwner"]),
            q("Who owns your domain name, as a business asset?", "Vem äger ert domännamn, som tillgång i verksamheten?", ["cio"])
          ]
        },
        challenges: [ch("The hosting provider's support doesn't answer on weekends.", "Driftleverantörens support svarar inte på helger.")],
        decision: dec("d1", "networkLead", ["What do you do?", "Vad gör ni?"], [
          ["Check public DNS and the registrar records now, from outside the office network.", "Kontrollera publik DNS och registrarens uppgifter nu, utanför kontorsnätet."],
          ["Open a ticket with the hosting provider and wait.", "Öppna ett ärende hos driftleverantören och vänta."],
          ["Restart the web servers: a stuck certificate on one node causes exactly these warnings.", "Starta om webbservrarna: ett fastnat certifikat på en nod ger exakt de här varningarna."]
        ], {
          knowns: [["Customers see certificate warnings.", "Kunderna ser certifikatvarningar."], ["The office sees no problem.", "Kontoret ser inget problem."]],
          uncertainties: [["Whether this is a fault or an attack.", "Om det här är ett fel eller ett angrepp."]],
          tradeoffs: {
            operational: ["Calling people in on a weekend for a provider fault is costly.", "Att kalla in folk på en helg för ett leverantörsfel kostar."],
            security: ["Certificate warnings plus inconsistent results suggest redirection.", "Certifikatvarningar och olika resultat tyder på omdirigering."],
            legal: ["No change yet.", "Ingen förändring ännu."],
            reputational: ["Customers are already worried.", "Kunderna är redan oroliga."]
          },
          evaluation: [["Checks resolution from outside before assuming a fault", "Kontrollerar namnuppslagningen utifrån innan ett fel antas"]],
          interrupts: [
            ir("i1", { chosen: "A" }, ["Checking from outside", "Kontroll utifrån"], [
              io(["The first lookup looks fine", "Den första uppslagningen ser bra ut"], ["The first lookup from a phone on mobile data returns your normal address. The on-call engineer says that settles it: it is the provider.", "Den första uppslagningen från en telefon med mobildata ger er vanliga adress. IT-beredskapen säger att det avgör saken: det är leverantören."], ["The first outside lookup showed the normal address.", "Den första uppslagningen utifrån visade den vanliga adressen."]),
              io(["No registrar login", "Ingen inloggning till registraren"], ["Nobody on call can find the registrar login or knows whose name the account is in. The person who might know is not answering the phone.", "Ingen i beredskapen hittar inloggningen till registraren eller vet i vems namn kontot står. Den som kanske vet svarar inte i telefon."], ["The registrar login could not be found in the first hour.", "Inloggningen till registraren gick inte att hitta den första timmen."]),
              io(["Two different answers", "Två olika svar"], ["Lookups from two different home connections return two different addresses. One of them is yours; nobody recognises the other.", "Uppslagningar från två olika hemuppkopplingar ger två olika adresser. Den ena är er; den andra känner ingen igen."], ["Lookups from different networks gave different addresses.", "Uppslagningar från olika nät gav olika adresser."])
            ]),
            ir("i2", { notChosen: "A" }, ["Not checked from outside", "Ingen kontroll utifrån"], [
              io(["Complaints double", "Klagomålen fördubblas"], ["Customer complaints have doubled in the last half hour, and some customers are posting screenshots of the warning. The service desk asks what to tell them.", "Klagomålen från kunderna har fördubblats den senaste halvtimmen, och en del lägger ut skärmbilder av varningen. Servicedesk frågar vad de ska säga."], ["Customer complaints doubled while you worked on your first choice.", "Klagomålen från kunderna fördubblades medan ni arbetade med ert första val."], { reopen: true, meters: { trust: -1 } }),
              io(["Monday, says the provider", "Måndag, säger leverantören"], ["The hosting provider's automatic reply says weekend tickets are handled on Monday. Nobody outside your office is looking at the problem.", "Driftleverantörens automatiska svar säger att ärenden under helgen hanteras på måndag. Ingen utanför ert kontor tittar på problemet."], ["The hosting provider will not look at the issue before Monday.", "Driftleverantören tittar inte på problemet före måndag."]),
              io(["It works for some", "Det fungerar för en del"], ["A few customers call back to say the site works again for them. The on-call engineer takes it as a sign the fault is clearing.", "Några kunder ringer tillbaka och säger att sajten fungerar igen för dem. IT-beredskapen ser det som ett tecken på att felet håller på att gå över."], ["Some customers report the site working again.", "En del kunder rapporterar att sajten fungerar igen."])
            ]),
            ir("i3", { chosen: "A" }, ["Calling people in", "Att kalla in folk"], [
              io(["The network lead answers", "Nätverksansvarig svarar"], ["The network lead picks up on the second ring and is on the way in with a laptop. The room feels it has the right person.", "Nätverksansvarig svarar på andra signalen och är på väg in med en dator. Rummet känner att det har rätt person."], ["The network lead is on the way in.", "Nätverksansvarig är på väg in."]),
              io(["No sign-off", "Inget godkännande"], ["Weekend call-outs need the CIO's approval, and the CIO cannot be reached this afternoon. The duty manager hesitates to authorise overtime without it.", "Inkallning under helgen kräver godkännande av CIO, och CIO går inte att nå i eftermiddag. Ansvarig chef i beredskap tvekar att godkänna övertid utan det."], ["The CIO could not be reached to approve weekend call-outs.", "CIO gick inte att nå för att godkänna inkallning under helgen."], { reopen: true }),
              io(["The wrong expert", "Fel expert"], ["The first person called in turns out to manage the website's content, not its DNS. They are willing, but not sure where to start.", "Den första som kallas in visar sig ansvara för webbplatsens innehåll, inte dess DNS. Hen är villig, men inte säker på var hen ska börja."], ["The first person called in does not handle DNS.", "Den första som kallades in arbetar inte med DNS."])
            ]),
            ir("i4", { chosen: "A" }, ["Looking from outside", "Att se utifrån"], [
              io(["Green ticks", "Gröna bockar"], ["A public lookup site shows green ticks for your domain from most regions of the world. The on-call engineer takes a screenshot as proof all is well.", "En publik uppslagningstjänst visar gröna bockar för er domän från de flesta delar av världen. IT-beredskapen tar en skärmbild som bevis på att allt är i sin ordning."], ["A public lookup site showed most regions as normal.", "En publik uppslagningstjänst visade de flesta regioner som normala."]),
              io(["An unknown issuer", "En okänd utfärdare"], ["A colleague at home clicks on the browser warning and reads the certificate details. It names an issuer nobody in the room recognises.", "En kollega hemma klickar på webbläsarens varning och läser certifikatets uppgifter. Där står en utfärdare som ingen i rummet känner igen."], ["The certificate behind the warning names an issuer nobody recognises.", "Certifikatet bakom varningen anger en utfärdare som ingen känner igen."]),
              io(["Fine over the VPN", "Fungerar via VPN"], ["Staff working from home over the company VPN see the site working normally. Those without it see warnings. The picture gets more confusing, not less.", "Personal som arbetar hemifrån via företagets VPN ser att sajten fungerar normalt. De utan VPN ser varningar. Bilden blir mer förvirrande, inte mindre."], ["Staff on the company VPN see the site working normally.", "Personal på företagets VPN ser att sajten fungerar normalt."])
            ]),
            ir("i5", { chosen: "B" }, ["Ticket open", "Ärendet öppet"], [
              io(["Low priority", "Låg prioritet"], ["The provider's system logs your ticket automatically and marks it “low priority”. There is no way to change that from your side.", "Leverantörens system registrerar ert ärende automatiskt och markerar det som ”låg prioritet”. Det finns inget sätt att ändra det från er sida."], ["The provider's ticket was logged at low priority.", "Leverantörens ärende registrerades med låg prioritet."]),
              io(["All green", "Allt grönt"], ["The provider's public status page shows every service green, with no incidents reported this week.", "Leverantörens publika statussida visar alla tjänster gröna, utan några rapporterade incidenter den här veckan."], ["The provider's status page shows no problems.", "Leverantörens statussida visar inga problem."]),
              io(["Handed over", "Överlämnat"], ["With the ticket logged, the on-call engineer considers the matter handed over and signs off for the evening. Nobody else is watching.", "När ärendet är registrerat anser IT-beredskapen att frågan är överlämnad och loggar ut för kvällen. Ingen annan håller koll."], ["The on-call engineer signed off for the evening, treating it as handed over.", "IT-beredskapen loggade ut för kvällen och ansåg frågan överlämnad."], { reopen: true })
            ]),
            ir("i6", { chosen: "B" }, ["Customers wait too", "Kunderna väntar också"], [
              io(["A “workaround”", "En ”lösning”"], ["Customers on social media share a tip: switch browser and the site works. Some say it helps, and nobody on your side has checked why.", "Kunder i sociala medier delar ett tips: byt webbläsare så fungerar sajten. En del säger att det hjälper, och ingen hos er har kontrollerat varför."], ["Customers are sharing a “workaround” that seems to help.", "Kunder delar en ”lösning” som verkar hjälpa."]),
              io(["A partner's integration fails", "En partners integration fallerar"], ["A business partner reports that its integration with your service has been failing for an hour, and asks whether you are aware.", "En affärspartner rapporterar att dess integration med er tjänst har fallerat i en timme och frågar om ni känner till det."], ["A business partner reports its integration with you is failing.", "En affärspartner rapporterar att integrationen med er fallerar."]),
              io(["Clicking through", "De klickar sig förbi"], ["Customer service hears that many customers simply click past the browser warning and log in anyway.", "Kundtjänst får höra att många kunder helt enkelt klickar sig förbi webbläsarens varning och loggar in ändå."], ["Many customers are clicking past the browser warning.", "Många kunder klickar sig förbi webbläsarens varning."], { reopen: true, meters: { trust: -1 } })
            ]),
            ir("i7", { chosen: "C" }, ["After the restart", "Efter omstarten"], [
              io(["A quiet ten minutes", "Tio lugna minuter"], ["For ten minutes after the restart, no new complaints come in. The on-call engineer says the stuck certificate must have been it.", "Under tio minuter efter omstarten kommer inga nya klagomål. IT-beredskapen säger att det måste ha varit det fastnade certifikatet."], ["Complaints paused briefly after the restart.", "Klagomålen upphörde en kort stund efter omstarten."]),
              io(["One node stays down", "En nod förblir nere"], ["One web node fails to start, with a configuration error from this week's maintenance. You now have a real fault, but nobody knows if it is this one.", "En webbnod startar inte, med ett konfigurationsfel från veckans underhåll. Nu har ni ett verkligt fel, men ingen vet om det är det här."], ["One web node failed to restart after the maintenance changes.", "En webbnod startade inte efter ändringarna vid underhållet."], { reopen: true }),
              io(["Fewer logins than usual", "Färre inloggningar än vanligt"], ["The restarted servers' logs show far fewer customer logins than a normal weekend. Either fewer people are trying, or fewer are reaching you.", "Loggarna på de omstartade servrarna visar långt färre kundinloggningar än en vanlig helg. Antingen försöker färre, eller så når färre fram till er."], ["Your servers are receiving fewer login requests than normal.", "Era servrar tar emot färre inloggningsförsök än normalt."])
            ]),
            ir("i8", { chosen: "C" }, ["Restart side effects", "Omstartens bieffekter"], [
              io(["Everyone paged", "Alla blev larmade"], ["The restart set off monitoring alarms that paged the whole technical team. Half of them are now awake and asking what is going on.", "Omstarten utlöste övervakningslarm som gick ut till hela den tekniska gruppen. Hälften av dem är nu vakna och undrar vad som händer."], ["The restart paged the whole team through monitoring alarms.", "Omstarten larmade hela gruppen via övervakningen."]),
              io(["No change approval", "Inget ändringsgodkännande"], ["The change manager notes that the restart was done without the required approval and opens a review. The on-call engineer feels hung out to dry.", "Ändringsansvarig noterar att omstarten gjordes utan det godkännande som krävs och inleder en granskning. IT-beredskapen känner sig utlämnad."], ["The restart was done without the required change approval.", "Omstarten gjordes utan det ändringsgodkännande som krävs."], { reopen: true }),
              io(["The provider thinks it's fixed", "Leverantören tror att det är löst"], ["The hosting provider's monitoring sees the restart and sends an automatic note: changes detected on your side, issue presumed resolved.", "Driftleverantörens övervakning ser omstarten och skickar ett automatiskt meddelande: ändringar upptäckta hos er, problemet antas vara löst."], ["The provider's systems treat the restart as your fix.", "Leverantörens system tolkar omstarten som er lösning."])
            ])
          ],
          pushback: {
            A: [
              pb(["Where is the registrar login?", "Var finns inloggningen till registraren?"], ["To check the registrar records, someone needs the registrar login. Nobody on call knows where it is kept or whose name the account is under. Do you start phoning people at home on a weekend for a check that may show nothing?", "För att kontrollera registrarens uppgifter behövs inloggningen till registraren. Ingen i beredskapen vet var den förvaras eller i vems namn kontot står. Börjar ni ringa folk hemma en helg för en kontroll som kanske inte visar något?"]),
              pb(["“You're overreacting”", "”Ni överreagerar”"], ["The on-call IT engineer says this is obviously the provider's maintenance and that checking DNS on a weekend is overkill. The network lead is at a family event. Do you pull someone in on a hunch, against your own on-call's judgement?", "IT-beredskapen säger att det här uppenbart beror på leverantörens underhåll och att kontrollera DNS en helg är överdrivet. Nätverksansvarig är på en familjetillställning. Kallar ni in någon på en känsla, mot er egen beredskaps bedömning?"]),
              pb(["The first check looks fine", "Den första kontrollen ser bra ut"], ["The first lookup from a phone on mobile data returns your normal address; that phone's network may still be serving an old cached answer. One outside check now says nothing is wrong. Do you stop there, or keep checking from more places?", "Den första uppslagningen från en telefon på mobildata ger er vanliga adress; telefonens nät kan fortfarande ge ett gammalt cachat svar. En kontroll utifrån säger nu att inget är fel. Stannar ni där, eller fortsätter ni kontrollera från fler ställen?"])
            ],
            B: [
              pb(["Monday, says the robot", "Måndag, säger roboten"], ["The provider's automatic reply says weekend tickets are handled on Monday. Customer complaints have doubled since you opened the ticket. How many complaints is enough to stop waiting?", "Leverantörens automatiska svar säger att ärenden som kommer in under helgen hanteras på måndag. Klagomålen från kunderna har fördubblats sedan ni öppnade ärendet. Hur många klagomål krävs för att ni ska sluta vänta?"]),
              pb(["What do we tell callers?", "Vad säger vi till dem som ringer?"], ["Customer service asks what to tell people who can't log in or see security warnings. “The provider is looking at it” is all you have, and the provider isn't looking. What do they say to a customer asking if it is safe?", "Kundtjänst frågar vad de ska säga till dem som inte kan logga in eller får säkerhetsvarningar. ”Leverantören tittar på det” är allt ni har, och leverantören tittar inte. Vad ska de svara en kund som frågar om det är säkert?"]),
              pb(["The provider says it's not them", "Leverantören säger att det inte är de"], ["A contact at the provider answers informally: their maintenance finished midweek and their monitoring shows your servers healthy. If it isn't them, nobody is looking at all. Do you still wait for the ticket?", "En kontakt hos leverantören svarar informellt: underhållet blev klart i mitten av veckan och deras övervakning visar att era servrar mår bra. Om det inte är de tittar ingen alls. Väntar ni fortfarande på ärendet?"])
            ],
            C: [
              pb(["Nothing changes", "Ingenting ändras"], ["The restart is done and the servers come back clean, but customers report exactly the same warnings. You have spent an hour fixing a node that may have been fine. What does that tell you, and what do you try next?", "Omstarten är klar och servrarna kommer upp utan fel, men kunderna rapporterar exakt samma varningar. Ni har lagt en timme på att laga en nod som kanske var hel. Vad säger det er, och vad provar ni härnäst?"]),
              pb(["Everyone logged out", "Alla utloggade"], ["The restart logged out every customer who could still reach you, so now they are complaining too. Service owners ask for a warning next time. Do you keep restarting nodes one by one, or stop and look somewhere else?", "Omstarten loggade ut alla kunder som fortfarande nådde er, så nu klagar även de. Tjänsteägaren vill ha en förvarning nästa gång. Fortsätter ni starta om noder en i taget, eller slutar ni och letar någon annanstans?"]),
              pb(["Why only from home?", "Varför bara hemifrån?"], ["From the office, the site worked before the restart and works after it. The warnings seem to depend on where people are, not on your servers. Why would a stuck certificate on one node do that?", "Från kontoret fungerade sajten före omstarten och fungerar efter den. Varningarna verkar bero på var folk befinner sig, inte på era servrar. Varför skulle ett fastnat certifikat på en nod ge det mönstret?"])
            ]
          }
        }),
        facilitator: fac(
          ["The office uses internal DNS and sees nothing. That's the clue.", "Kontoret använder intern DNS och ser ingenting. Det är ledtråden."],
          ["An outside-in check of DNS and registrar records.", "En kontroll av DNS och registrarens uppgifter utifrån."],
          [["Ask: what is different between the office and home?", "Fråga: vad skiljer kontoret från hemmet?"]]
        )
      },
      {
        id: "p2",
        mandatory: true,
        clock: 60,
        title: L(["Someone else's name servers", "Någon annans namnservrar"]),
        twist: L(["The domain's name servers were changed at the registrar three hours ago. The registrar account was taken over.", "Domänens namnservrar ändrades hos registraren för tre timmar sedan. Registrarkontot har tagits över."]),
        twistKind: "cause",
        assumptionChallenged: L(["The hosting provider misconfigured something.", "Driftleverantören har konfigurerat något fel."]),
        reveals: ["hf-registrar"],
        narrative: L([
          "{{time.T+60|clock}}. The network lead wants to see what the outside world sees, so they run a lookup from a phone on mobile data instead of the office network.\n\nThe answer is not a hosting problem. The address book of the internet now sends people looking for {{org.domain}} somewhere you do not control.",
          "Klockan {{time.T+60|clock}}. Nätverksansvarig vill se det som omvärlden ser, så hen gör en uppslagning från en telefon med mobildata i stället för kontorsnätet.\n\nSvaret är inget driftproblem. Internets adressbok skickar nu den som letar efter {{org.domain}} till ett ställe ni inte kontrollerar."
        ]),
        injects: [
          inj("i2-1", 60, "networkEvidence", "itOps", "critical", "confirmed", [
            "{{org.domain}} now uses name servers you don't recognise, changed at {{time.T-180|clock}}. The web address points to {{asset.attackerIp}}. The registrar portal rejects your login: the password was changed.",
            "{{org.domain}} använder nu namnservrar som ni inte känner igen, ändrade klockan {{time.T-180|clock}}. Webbadressen pekar på {{asset.attackerIp}}. Registrarens portal avvisar er inloggning: lösenordet har ändrats."
          ], { headline: ["Domain hijacked", "Domänen kapad"], reveals: ["hf-registrar"], tests: ["lo1"] })
        ],
        charts: [{
          id: "c2-resolve", type: "line",
          title: L(["Share of lookups going to the attacker's server", "Andel uppslagningar som går till angriparens server"]), unit: L(["per cent", "procent"]),
          caption: L(["Rises as cached records expire.", "Ökar i takt med att cachade poster löper ut."]),
          data: line(["Redirected", "Omdirigerade"], -180, 120, 30, (x, ctx) => Math.min(100, Math.max(0, (x + 180) / (ctx.vars.ttlHours * 60) * 100 * 3)))
        }],
        questions: {
          technical: [
            q("How do you reach the registrar out of hours?", "Hur når ni registraren utanför kontorstid?", ["networkLead", "supplierManager"]),
            q("What else did the attacker change: mail records, certificates?", "Vad mer ändrade angriparen: e-postposter, certifikat?", ["networkLead"]),
            q("Did checking from outside save you time?", "Sparade kontrollen utifrån tid åt er?", ["networkLead"], "d1")
          ],
          executive: [
            q("Do you warn customers now that the site isn't yours?", "Varnar ni kunderna nu för att webbplatsen inte är er?", ["comms", "serviceOwner"]),
            q("Is this a matter for the police?", "Är det här en fråga för polisen?", ["legal", "ciso"]),
            q("Would you have waited until Monday?", "Skulle ni ha väntat till måndag?", ["incidentCommander"], "d1")
          ]
        },
        challenges: [ch("Cached records keep some customers on the real site for hours, hiding the scale.", "Cachade poster håller kvar en del kunder på den riktiga webbplatsen i flera timmar och döljer omfattningen.")],
        decision: dec("d2", "incidentCommander", ["What do you do now?", "Vad gör ni nu?"], [
          ["Escalate to the registrar's emergency line, warn customers on other channels and call in the team.", "Eskalera till registrarens nödlinje, varna kunderna via andra kanaler och kalla in teamet."],
          ["Email the registrar and wait for an answer.", "Mejla registraren och vänta på svar."],
          ["Take the real site offline.", "Ta ned den riktiga webbplatsen."]
        ], {
          knowns: [["The domain points to the attacker.", "Domänen pekar på angriparen."]],
          uncertainties: [["What the attacker is doing with it.", "Vad angriparen gör med den."]],
          tradeoffs: {
            operational: ["Warning customers off your own domain is unusual.", "Att varna kunderna för er egen domän är ovanligt."],
            security: ["Every hour gives the attacker more traffic.", "Varje timme ger angriparen mer trafik."],
            legal: ["Customers' data may be harvested.", "Kundernas uppgifter kan samlas in."],
            reputational: ["Customers will remember how quickly they were warned.", "Kunderna kommer att minnas hur snabbt de blev varnade."]
          },
          evaluation: [["Warns customers through channels the attacker doesn't control", "Varnar kunderna via kanaler som angriparen inte kontrollerar"]],
          interrupts: [
            ir("i1", { chosen: "A" }, ["Escalated and warned", "Eskalerat och varnat"], [
              io(["Customers listen", "Kunderna lyssnar"], ["Many customers reply on social media that they got the warning and will wait. Comms says it is working, and some in the room think the worst is over.", "Många kunder svarar i sociala medier att de fått varningen och tänker vänta. Kommunikation säger att den fungerar, och en del i rummet tror att det värsta är över."], ["Many customers confirmed they received the warning.", "Många kunder bekräftade att de fått varningen."], { meters: { trust: 1 } }),
              io(["Your warning, copied", "Er varning, kopierad"], ["The attacker's page now shows a copy of your warning, with its own “safe login” link underneath. Customers cannot tell which warning is real.", "Angriparens sida visar nu en kopia av er varning, med en egen länk för ”säker inloggning” under. Kunderna kan inte avgöra vilken varning som är äkta."], ["The attacker's page shows a copy of your warning with its own login link.", "Angriparens sida visar en kopia av er varning med en egen inloggningslänk."], { reopen: true, meters: { trust: -1 } }),
              io(["A case number", "Ett ärendenummer"], ["The registrar's emergency line takes your details and gives you a case number, but no time. Nobody has called back yet.", "Registrarens nödlinje tar era uppgifter och ger er ett ärendenummer, men ingen tid. Ingen har ringt tillbaka än."], ["The registrar logged a case but has not called back.", "Registraren har registrerat ett ärende men inte ringt tillbaka."])
            ]),
            ir("i2", { notChosen: "A" }, ["No escalation, no warning", "Ingen eskalering, ingen varning"], [
              io(["“It logged in fine”", "”Inloggningen gick bra”"], ["A customer calls to say they logged in without any problem, on a page that does not match your servers' logs. Their password is now somewhere you do not control.", "En kund ringer och säger att inloggningen gick utan problem, på en sida som inte syns i era servrars loggar. Kundens lösenord finns nu någonstans ni inte kontrollerar."], ["At least one customer entered a password on the attacker's page.", "Minst en kund har angett sitt lösenord på angriparens sida."]),
              io(["Screenshots spread", "Skärmbilderna sprids"], ["Screenshots of the browser warning are spreading on social media with the question: has your company been hacked? You have said nothing.", "Skärmbilder av webbläsarens varning sprids i sociala medier med frågan: har ert företag blivit hackat? Ni har inte sagt något."], ["Customers are publicly asking whether you have been hacked.", "Kunder frågar offentligt om ni har blivit hackade."], { reopen: true, meters: { media: 1 } }),
              io(["A flat hour", "En lugn timme"], ["For an hour, the number of complaints stays flat. Some in the room take it as a sign that it has peaked; others say caches are still expiring.", "Under en timme ligger antalet klagomål stilla. En del i rummet ser det som ett tecken på att det har nått sin topp; andra säger att cachen fortfarande löper ut."], ["Complaints held steady for an hour; the reason is unclear.", "Klagomålen låg stilla under en timme; orsaken är oklar."])
            ]),
            ir("i3", { chosen: "A" }, ["The team assembles", "Teamet samlas"], [
              io(["Everyone in", "Alla på plats"], ["Everyone called arrives within the hour. With the whole team in one room, it finally feels like a response.", "Alla som kallats in kommer inom en timme. Med hela teamet i ett rum känns det äntligen som en insats."], ["The whole response team is assembled.", "Hela insatsteamet är samlat."]),
              io(["Two messages out", "Två budskap ute"], ["Two managers each sent a warning on different channels, with different advice. Customers are comparing them online.", "Två chefer skickade var sin varning i olika kanaler, med olika råd. Kunderna jämför dem på nätet."], ["Customers received two different messages from you.", "Kunderna har fått två olika budskap från er."], { reopen: true, meters: { trust: -1 } }),
              io(["Preserve the logs", "Bevara loggarna"], ["Legal reports the incident to the police, who ask you to preserve logs before changing anything more. Not everyone agrees with waiting.", "Juristen anmäler incidenten till polisen, som ber er bevara loggarna innan ni ändrar något mer. Alla är inte överens om att vänta."], ["The police asked you to preserve logs before changing anything.", "Polisen har bett er bevara loggar innan ni ändrar något."])
            ]),
            ir("i4", { chosen: "A" }, ["Warning on other channels", "Varning i andra kanaler"], [
              io(["The text gets through", "Sms:et når fram"], ["The SMS warning reaches most customers within minutes, and few reply asking whether it is genuine.", "Sms-varningen når de flesta kunder inom några minuter, och få svarar och frågar om den är äkta."], ["An SMS warning reached most customers.", "En sms-varning nådde de flesta kunder."]),
              io(["In the news", "I nyheterna"], ["A news site reports that the company is telling customers not to use its own website. The story is accurate, and spreading.", "En nyhetssajt rapporterar att företaget uppmanar kunderna att inte använda dess egen webbplats. Uppgiften stämmer, och den sprids."], ["News sites are reporting your warning.", "Nyhetssajter rapporterar om er varning."], { meters: { media: 1 } }),
              io(["Should I change my password?", "Ska jag byta lösenord?"], ["Hundreds of customers reply asking whether they should change their password. You do not yet have an answer you trust.", "Hundratals kunder svarar och frågar om de ska byta lösenord. Ni har ännu inget svar ni litar på."], ["Customers ask whether to change passwords; you have no answer yet.", "Kunderna frågar om de ska byta lösenord; ni har inget svar än."])
            ]),
            ir("i5", { chosen: "B" }, ["The email to the registrar", "Mejlet till registraren"], [
              io(["A human reply", "Ett svar från en människa"], ["Within the hour, a support agent replies, asking you to confirm some account details. It feels like progress.", "Inom en timme svarar en supporthandläggare och ber er bekräfta några kontouppgifter. Det känns som ett framsteg."], ["The registrar replied asking for account details.", "Registraren har svarat och bett om kontouppgifter."]),
              io(["No receipt", "Ingen bekräftelse"], ["The registrar's web form gave no reference number. Nobody can confirm that your message was received at all.", "Registrarens webbformulär gav inget referensnummer. Ingen kan bekräfta att ert meddelande ens har kommit fram."], ["There is no confirmation the registrar received your message.", "Det finns ingen bekräftelse på att registraren fått ert meddelande."], { reopen: true }),
              io(["A call without a mandate", "Ett samtal utan mandat"], ["A team member phones the registrar on their own initiative and is told to use the web form. Now two requests may be in the system.", "En i teamet ringer registraren på eget initiativ och blir hänvisad till webbformuläret. Nu kan det finnas två ärenden i systemet."], ["A team member called the registrar without a mandate.", "En i teamet ringde registraren utan mandat."])
            ]),
            ir("i6", { chosen: "B" }, ["While you wait", "Medan ni väntar"], [
              io(["A copy of your login", "En kopia av er inloggning"], ["The SOC sees that the attacker's server now serves a full copy of your customer login page.", "SOC ser att angriparens server nu visar en fullständig kopia av er inloggningssida för kunder."], ["The attacker's site now hosts a copy of your login page.", "Angriparens sajt visar nu en kopia av er inloggningssida."], { meters: { trust: -1 } }),
              io(["A board member hears", "En styrelseledamot får höra"], ["A board member hears about it from a friend and asks why nobody told them. They want an update within the hour.", "En styrelseledamot får höra om det av en vän och frågar varför ingen har berättat. Hen vill ha en lägesbild inom en timme."], ["A board member learned of the incident from outside.", "En styrelseledamot fick höra om incidenten utifrån."]),
              io(["“It's safe”", "”Det är säkert”"], ["With no guidance, customer service agents have been telling callers it is a provider glitch and safe to log in.", "Utan vägledning har kundtjänst sagt till dem som ringer att det är ett fel hos leverantören och att det är säkert att logga in."], ["Customer service told callers the site was safe.", "Kundtjänst har sagt till kunder att sajten är säker."], { reopen: true, meters: { trust: -1 } })
            ]),
            ir("i7", { chosen: "C" }, ["Site offline", "Sajten nere"], [
              io(["No logins reach you", "Inga inloggningar når er"], ["Your servers now receive no customer logins at all. Someone in the room says that means customers are safe now.", "Era servrar tar nu inte emot några kundinloggningar alls. Någon i rummet säger att det betyder att kunderna är säkra nu."], ["Your servers now receive no customer logins.", "Era servrar tar inte längre emot några kundinloggningar."]),
              io(["The status page went too", "Statussidan försvann också"], ["Your status page ran on the same infrastructure and is gone too. Customers looking for an explanation find nothing.", "Er statussida låg på samma infrastruktur och är också borta. Kunder som letar efter en förklaring hittar ingenting."], ["Your status page went offline with the site.", "Er statussida gick ned tillsammans med sajten."], { reopen: true }),
              io(["Partners raise incidents", "Partner startar egna incidenter"], ["Partners whose systems call your service start their own incident procedures and ask you for a cause you cannot give yet.", "Partner vars system anropar er tjänst startar egna incidentrutiner och ber er om en orsak som ni ännu inte kan ge."], ["Partners have opened their own incidents over your outage.", "Partner har startat egna incidenter på grund av ert avbrott."])
            ]),
            ir("i8", { chosen: "C" }, ["Keeping it down", "Att hålla den nere"], [
              io(["Praised as decisive", "Prisat som handlingskraftigt"], ["Management praises the decision to take the site offline as decisive. Few ask what it actually changed.", "Ledningen prisar beslutet att ta ned sajten som handlingskraftigt. Få frågar vad det faktiskt ändrade."], ["Management praised the decision to take the site offline.", "Ledningen prisade beslutet att ta ned sajten."]),
              io(["Penalties accrue", "Viten börjar löpa"], ["Some business contracts give customers credits for every hour your service is down. Finance has started counting.", "En del företagsavtal ger kunderna rätt till ersättning för varje timme som tjänsten ligger nere. Ekonomi har börjat räkna."], ["Contract penalties for downtime have started to accrue.", "Avtalsviten för driftstoppet har börjat löpa."], { reopen: true }),
              io(["“Planned maintenance”", "”Planerat underhåll”"], ["The load balancer's default page tells customers who still reach you that you are doing planned maintenance. It is not true.", "Lastbalanserarens standardsida säger till kunder som fortfarande når er att ni gör planerat underhåll. Det stämmer inte."], ["Customers who reach you see a planned-maintenance message.", "Kunder som når er ser ett meddelande om planerat underhåll."])
            ])
          ],
          pushback: {
            A: [
              pb(["The emergency line rings out", "Nödlinjen svarar inte"], ["The registrar's emergency number goes to voicemail, and its website says weekend support is “limited”. The team you called in is sitting around waiting. Who keeps calling, and what does everyone else do in the meantime?", "Registrarens nödnummer går till röstbrevlådan, och webbplatsen säger att helgsupporten är ”begränsad”. Teamet ni kallade in sitter och väntar. Vem fortsätter ringa, och vad gör alla andra under tiden?"]),
              pb(["“Don't use our website”", "”Använd inte vår webbplats”"], ["Comms drafts the warning. Sales says it will cause panic and drive away customers whose caches still send them to the real site. Do you send it as written, or soften it and risk people missing the point?", "Kommunikation skriver varningen. Försäljning säger att den kommer att skapa panik och skrämma bort kunder vars cache fortfarande skickar dem till den riktiga sajten. Skickar ni den som den är, eller mildrar ni den och riskerar att folk missar poängen?"]),
              pb(["Which channels are really yours?", "Vilka kanaler är verkligen era?"], ["Your social media and SMS accounts log in with addresses on {{org.domain}}. If any of them asks to confirm a login by email mid-warning, you may not get in. Do you know which of your channels you actually still control?", "Era konton i sociala medier och för sms loggar in med adresser på {{org.domain}}. Om något av dem ber om en bekräftelse via e-post mitt i varningen kanske ni inte kommer in. Vet ni vilka av era kanaler ni faktiskt fortfarande kontrollerar?"])
            ],
            B: [
              pb(["Two business days", "Två arbetsdagar"], ["The registrar's auto-reply promises an answer within two business days. It is the weekend, and the redirected share of traffic keeps rising as caches expire. Is an email queue really how you want to fight for your own domain?", "Registrarens automatiska svar utlovar besked inom två arbetsdagar. Det är helg, och andelen omdirigerad trafik fortsätter att öka i takt med att cachen löper ut. Är en e-postkö verkligen sättet ni vill slåss för er egen domän på?"]),
              pb(["Passwords typed into their page", "Lösenord på deras sida"], ["While you wait, every customer who logs in may be typing their password into a server you don't control. Customer service has already had a caller who “logged in fine”. How many hours of that is waiting worth?", "Medan ni väntar kan varje kund som loggar in skriva sitt lösenord på en server ni inte kontrollerar. Kundtjänst har redan haft en kund som ringde och sa att inloggningen ”gick bra”. Hur många timmar av det är väntan värd?"]),
              pb(["Nobody is watching", "Ingen håller koll"], ["You chose not to call the team in for an email. The network lead asks who will notice if the attacker changes something else tonight. Is anyone watching, and who decided that was acceptable?", "Ni valde att inte kalla in teamet för ett mejl. Nätverksansvarig frågar vem som märker om angriparen ändrar något mer i natt. Håller någon koll, och vem bestämde att det var acceptabelt?"])
            ],
            C: [
              pb(["The domain still points there", "Domänen pekar fortfarande dit"], ["Taking your servers offline doesn't change where the domain points. Customers who reach the attacker see no difference; those still reaching your real site now see nothing. Who exactly did you protect?", "Att ta ned era servrar ändrar inte vart domänen pekar. Kunder som hamnar hos angriparen märker ingen skillnad; de som fortfarande når er riktiga sajt ser nu ingenting. Vem var det egentligen ni skyddade?"]),
              pb(["Customers keep retrying", "Kunderna försöker igen och igen"], ["With the real site gone, customers assume an outage and keep retrying until they land on the attacker's page. Nobody has told them why. Do you need a warning more than you needed the shutdown?", "När den riktiga sajten är borta tror kunderna att det är ett avbrott och försöker igen tills de hamnar på angriparens sida. Ingen har berättat varför. Behöver ni en varning mer än ni behövde nedstängningen?"]),
              pb(["The service owner objects", "Tjänsteägaren invänder"], ["The service owner says the real site was the only genuine page some customers could still reach, and switching it off hands the attacker all your traffic. Do you bring it back up, and what does that say about the decision?", "Tjänsteägaren säger att den riktiga sajten var den enda äkta sidan som en del kunder fortfarande nådde, och att stänga den ger angriparen all er trafik. Startar ni den igen, och vad säger det om beslutet?"])
            ]
          }
        }),
        facilitator: fac(
          ["Your own domain is now hostile. Which channels can you trust?", "Er egen domän är nu fientlig. Vilka kanaler kan ni lita på?"],
          ["Registrar emergency escalation and customer warnings on other channels.", "Eskalering till registrarens nödlinje och varningar till kunderna via andra kanaler."],
          [["Ask: if your website and email are the attacker's, how do you speak?", "Fråga: om er webbplats och e-post tillhör angriparen, hur kommunicerar ni?"]]
        )
      },
      {
        id: "p3",
        mandatory: true,
        clock: 150,
        title: L(["Their mail, your resets", "Deras e-post, era återställningar"]),
        twist: L(["Mail to your domain now goes to the attacker. Password-reset emails for staff and customer accounts are being intercepted.", "E-post till er domän går nu till angriparen. E-post för lösenordsåterställning till personal- och kundkonton fångas upp."]),
        twistKind: "scope",
        reconsider: { decision: "d2", pressure: { en: "Mail to your domain now goes to the attacker. If you warned customers on other channels, the attacker has seen the warning too. If you waited for the registrar, resets have been intercepted for hours.", sv: "E-post till er domän går nu till angriparen. Om ni varnade kunderna i andra kanaler har angriparen också sett varningen. Om ni väntade på registraren har återställningar fångats upp i flera timmar." } },
        branches: [
          { when: { decision: "d2", option: "A" }, narrativeAppend: { en: "Because customers were warned on other channels, many now ignore every email from you, including the real one with the recovery steps.", sv: "Eftersom kunderna varnades i andra kanaler ignorerar många nu varje mejl från er, även det äkta med instruktionerna för återställning." } }
        ],
        assumptionChallenged: L(["This is only about the website.", "Det här handlar bara om webbplatsen."]),
        reveals: ["hf-mx"],
        narrative: L([
          "{{time.T+150|clock}}. The SOC notices a wave of password-reset activity, for staff and customer accounts alike.\n\nYour website is only part of what the domain does. Every email sent to an address at {{org.domain}} also depends on it, and that includes the emails that let people reset forgotten passwords.",
          "Klockan {{time.T+150|clock}}. SOC ser en våg av lösenordsåterställningar, för både personal- och kundkonton.\n\nEr webbplats är bara en del av det domänen gör. Varje mejl till en adress på {{org.domain}} är också beroende av den, och det gäller även de mejl som låter folk återställa glömda lösenord."
        ]),
        injects: [
          inj("i3-1", 150, "authLog", "siem", "critical", "confirmed", [
            "{{num.resetsIntercepted}} password resets requested since {{time.T-30|clock}} for staff accounts at external services — payroll, cloud, the code platform — and for customer accounts. The reset emails were delivered to the attacker's mail server.",
            "{{num.resetsIntercepted}} lösenordsåterställningar har begärts sedan klockan {{time.T-30|clock}} för personalkonton i externa tjänster – lön, moln, kodplattformen – och för kundkonton. E-posten för återställning levererades till angriparens e-postserver."
          ], { headline: ["Reset emails intercepted", "E-post för återställning uppfångad"], reveals: ["hf-mx"], tests: ["lo2"] })
        ],
        charts: [{
          id: "c3-kpi", type: "kpi",
          title: L(["Exposure so far", "Exponeringen hittills"]),
          data: kpi([
            { id: "resets", label: ["Resets intercepted", "Uppfångade återställningar"], value: (v) => v.resetsIntercepted, tone: "danger" },
            { id: "cust", label: ["Customers possibly redirected", "Kunder som kan ha omdirigerats"], value: (v) => v.customersAffected, tone: "warn" },
            { id: "ttl", label: ["Hours until caches clear", "Timmar tills cachen töms"], value: (v) => v.ttlHours, tone: "info" }
          ])
        }],
        questions: {
          technical: [
            q("Which external services use your domain for resets?", "Vilka externa tjänster använder er domän för återställningar?", ["itOps", "socLead"]),
            q("How do you lock those accounts without email?", "Hur låser ni de kontona utan e-post?", ["itOps"]),
            q("Did the team you called in have the right access?", "Hade teamet som ni kallade in rätt behörigheter?", ["itOps"], "d2")
          ],
          executive: [
            q("Which accounts matter most: payroll, cloud, code?", "Vilka konton är viktigast: lön, moln, kod?", ["cio", "ciso"]),
            q("What do you tell customers whose resets were intercepted?", "Vad säger ni till kunderna vars återställningar fångades upp?", ["comms", "dpo"]),
            q("Did warning customers early limit this?", "Begränsade den tidiga varningen till kunderna det här?", ["comms"], "d2")
          ]
        },
        challenges: [ch("You don't have a list of every external service that uses your domain.", "Ni har ingen lista över alla externa tjänster som använder er domän.")],
        decision: dec("d3", "ciso", ["How do you stop the account takeovers?", "Hur stoppar ni kapningarna av konton?"], [
          ["Lock the most critical external accounts by phone and in-app, revoke sessions and suspend email-based resets.", "Lås de mest kritiska externa kontona via telefon och i tjänsterna, återkalla sessioner och stoppa återställningar via e-post."],
          ["Put everything into getting the domain back: every account you lock now is one more customer locked out.", "Lägg allt på att få tillbaka domänen: varje konto ni låser nu är ytterligare en utelåst kund."],
          ["Change all staff passwords.", "Byt alla lösenord för personalen."]
        ], {
          knowns: [["Reset emails go to the attacker.", "E-post för återställning går till angriparen."]],
          uncertainties: [["Which resets succeeded.", "Vilka återställningar som lyckades."]],
          tradeoffs: {
            operational: ["Locking accounts stops legitimate work.", "Att låsa konton stoppar legitimt arbete."],
            security: ["Password changes are useless if resets still go to the attacker.", "Lösenordsbyten är meningslösa om återställningarna fortfarande går till angriparen."],
            legal: ["Customer accounts may hold personal data.", "Kundkonton kan innehålla personuppgifter."],
            reputational: ["Account takeovers spread the damage.", "Kapade konton sprider skadan."]
          },
          evaluation: [["Recognises that email itself is compromised", "Inser att e-posten i sig är komprometterad"]],
          minutes: 10,
          interrupts: [
            ir("i1", { chosen: "A" }, ["Critical accounts locked", "Kritiska konton låsta"], [
              io(["Payroll locked in time", "Lönekontot låst i tid"], ["The payroll service confirms that your accounts were locked minutes before a reset request arrived for one of them. It looks like you got there first.", "Lönetjänsten bekräftar att era konton låstes några minuter innan en begäran om återställning kom in för ett av dem. Det ser ut som att ni hann först."], ["Payroll accounts were locked before a reset attempt reached them.", "Lönekontona låstes innan ett försök till återställning nådde dem."]),
              io(["Locked out of your own logs", "Utelåsta från era egna loggar"], ["Locking the cloud admin accounts also locked the SOC out of the logs it needs. Getting them back means a reset by email, which goes to the attacker.", "När molnets administratörskonton låstes stängdes SOC också ute från loggarna de behöver. Att få tillbaka dem kräver en återställning via e-post, som går till angriparen."], ["The SOC is locked out of the cloud logs.", "SOC är utelåst från loggarna i molnet."], { reopen: true }),
              io(["Services nobody knew", "Tjänster som ingen kände till"], ["Reset attempts continue for services nobody in the room recognises, registered with staff addresses on your domain. You cannot lock what you do not know exists.", "Försöken till återställning fortsätter för tjänster som ingen i rummet känner igen, registrerade med personalens adresser på er domän. Ni kan inte låsa det ni inte vet finns."], ["Resets continue for services nobody knew the company used.", "Återställningar fortsätter för tjänster som ingen visste att företaget använde."])
            ]),
            ir("i2", { notChosen: "A" }, ["Accounts left open", "Konton lämnas öppna"], [
              io(["Bank details changed", "Bankuppgifter ändrade"], ["The payroll service calls: bank details on a staff account were changed after a password reset half an hour ago. They ask whether to block further changes.", "Lönetjänsten ringer: bankuppgifterna på ett personalkonto ändrades efter en lösenordsåterställning för en halvtimme sedan. De frågar om de ska spärra fler ändringar."], ["Bank details on a staff payroll account were changed after a reset.", "Bankuppgifterna på ett personalkonto i lönetjänsten ändrades efter en återställning."], { reopen: true }),
              io(["A developer locked out", "En utvecklare utelåst"], ["A developer reports being locked out of the code platform: the password and the second factor have both been changed. Nobody yet knows what was done in the account.", "En utvecklare rapporterar att hen är utelåst från kodplattformen: både lösenordet och den andra faktorn har ändrats. Ingen vet ännu vad som har gjorts i kontot."], ["A developer's code platform account was taken over.", "En utvecklares konto på kodplattformen har tagits över."]),
              io(["Resets slow down", "Återställningarna minskar"], ["The SOC sees fewer reset requests in the last hour. It could mean the attacker has what they wanted, or is simply waiting.", "SOC ser färre begäranden om återställning den senaste timmen. Det kan betyda att angriparen har fått det hen ville ha, eller bara väntar."], ["Reset activity slowed for an hour, for unknown reasons.", "Aktiviteten med återställningar minskade under en timme, av okänd anledning."])
            ]),
            ir("i3", { chosen: "A" }, ["Sessions revoked", "Sessioner återkallade"], [
              io(["An intruder thrown out", "En inkräktare utkastad"], ["Revoking sessions ends an unknown session on the cloud console, logged in from abroad. The SOC is sure you caught someone.", "När sessionerna återkallas avslutas en okänd session i molnkonsolen, inloggad från utlandet. SOC är säker på att ni fick fast någon."], ["Revoking sessions ended an unknown session on the cloud console.", "Återkallandet avslutade en okänd session i molnkonsolen."]),
              io(["Integrations break", "Integrationer går sönder"], ["Revoking every session also killed the service tokens that connect your systems. Several customer-facing integrations have stopped.", "När alla sessioner återkallades försvann också de tjänstenycklar som kopplar ihop era system. Flera integrationer mot kunderna har stannat."], ["Revoking sessions broke several service integrations.", "Återkallandet av sessioner bröt flera integrationer."], { reopen: true }),
              io(["Can't tell", "Går inte att se"], ["Some services do not show active sessions at all. You cannot tell whether yours were revoked or are still open.", "En del tjänster visar inte aktiva sessioner alls. Ni kan inte se om era sessioner har återkallats eller fortfarande är öppna."], ["Some services cannot show whether sessions were revoked.", "En del tjänster kan inte visa om sessionerna återkallats."])
            ]),
            ir("i4", { chosen: "A" }, ["Proving it by phone", "Att bevisa det per telefon"], [
              io(["A call-back works", "Ett återsamtal fungerar"], ["The code platform's support verifies you by calling back the number on the contract, and locks the accounts within minutes.", "Kodplattformens support verifierar er genom att ringa tillbaka till numret i avtalet och låser kontona inom några minuter."], ["The code platform verified you by phone and locked the accounts.", "Kodplattformen verifierade er per telefon och låste kontona."]),
              io(["Someone called first", "Någon ringde före er"], ["A support agent mentions that someone called earlier today claiming to be you, and asks which call was the real one.", "En supporthandläggare nämner att någon ringde tidigare i dag och utgav sig för att vara ni, och frågar vilket samtal som var det äkta."], ["Someone else called a service's support earlier, claiming to be you.", "Någon annan ringde en tjänsts support tidigare och utgav sig för att vara ni."]),
              io(["Email only", "Bara e-post"], ["One critical service accepts security requests only by email or a web form that replies by email. There is no phone line.", "En kritisk tjänst tar bara emot säkerhetsärenden via e-post eller ett webbformulär som svarar via e-post. Det finns ingen telefonlinje."], ["One critical service accepts requests only through email.", "En kritisk tjänst tar bara emot ärenden via e-post."], { reopen: true })
            ]),
            ir("i5", { chosen: "B" }, ["All hands on the domain", "Alla på domänen"], [
              io(["A contact at the registry", "En kontakt på registret"], ["Someone finds a personal contact at the domain registry who promises to look into it. It feels like a way in.", "Någon hittar en personlig kontakt på domänregistret som lovar att titta på saken. Det känns som en väg in."], ["A contact at the registry promised to look into it.", "En kontakt på registret har lovat att titta på saken."]),
              io(["A partner account taken", "Ett partnerkonto kapat"], ["A partner reports that an account in its system, registered to one of your staff addresses, has been taken over through a password reset.", "En partner rapporterar att ett konto i dess system, registrerat på en av er personals adresser, har tagits över via en lösenordsåterställning."], ["A partner reports a takeover of an account tied to your staff.", "En partner rapporterar att ett konto kopplat till er personal har kapats."], { reopen: true }),
              io(["A look-alike appears", "En förväxlingsbar domän dyker upp"], ["The SOC spots a newly registered domain that looks almost exactly like yours. Nobody can tell yet whether it is connected.", "SOC upptäcker en nyregistrerad domän som ser nästan exakt ut som er. Ingen kan ännu säga om den har med saken att göra."], ["A look-alike of your domain was registered today; any link is unknown.", "En förväxlingsbar domän registrerades i dag; om den hänger ihop är okänt."])
            ]),
            ir("i6", { chosen: "B" }, ["Accounts left waiting", "Konton som får vänta"], [
              io(["New servers in the cloud", "Nya servrar i molnet"], ["The cloud provider alerts on unusual spending: several new servers have been started in your account in the last hour.", "Molnleverantören larmar om ovanliga kostnader: flera nya servrar har startats i ert konto den senaste timmen."], ["Unusual new servers appeared in your cloud account.", "Ovanliga nya servrar har dykt upp i ert molnkonto."], { reopen: true }),
              io(["Alerts without guidance", "Larm utan vägledning"], ["Staff are receiving “your account was changed” alerts on their phones and asking whether to press “this wasn't me”. Nobody has told them.", "Personalen får larm om att ”ditt konto har ändrats” i telefonen och frågar om de ska trycka på ”det var inte jag”. Ingen har gett besked."], ["Staff are getting account-change alerts with no guidance.", "Personalen får larm om kontoändringar utan vägledning."]),
              io(["A new deploy key", "En ny driftsättningsnyckel"], ["A developer notices that a new deploy key was added to one of your code repositories this afternoon. It may be a colleague, or not.", "En utvecklare märker att en ny driftsättningsnyckel lades till i ett av era kodförråd i eftermiddags. Det kan vara en kollega, eller inte."], ["A new deploy key was added to a code repository.", "En ny driftsättningsnyckel har lagts till i ett kodförråd."])
            ]),
            ir("i7", { chosen: "C" }, ["The forced change", "Det tvingade bytet"], [
              io(["Everyone done", "Alla klara"], ["Within an hour, the directory shows every staff password changed. The room feels it has closed the door.", "Inom en timme visar katalogtjänsten att alla lösenord för personalen är bytta. Rummet känner att dörren är stängd."], ["All staff passwords in the directory were changed.", "Alla personalens lösenord i katalogtjänsten är bytta."]),
              io(["Service accounts break", "Tjänstekonton slutar fungera"], ["The change also hit service accounts. Nightly jobs and the customer site's database connection have stopped working.", "Bytet träffade också tjänstekonton. Nattliga jobb och kundsajtens databaskoppling har slutat fungera."], ["Service account changes broke several automated systems.", "Bytet av tjänstekonton bröt flera automatiska system."], { reopen: true }),
              io(["A text about the change", "Ett sms om bytet"], ["A text message is circulating among staff, asking them to “confirm the new password” on a link. Nobody knows who sent it.", "Ett sms cirkulerar bland personalen och ber dem ”bekräfta det nya lösenordet” via en länk. Ingen vet vem som skickade det."], ["A text asking staff to confirm new passwords is circulating.", "Ett sms som ber personalen bekräfta nya lösenord cirkulerar."])
            ]),
            ir("i8", { chosen: "C" }, ["Outside the directory", "Utanför katalogtjänsten"], [
              io(["Single sign-on helps", "Enkel inloggning hjälper"], ["Services that use single sign-on through your directory are covered by the change at once.", "Tjänster som använder enkel inloggning via er katalogtjänst omfattas direkt av bytet."], ["Services using single sign-on are covered by the change.", "Tjänster med enkel inloggning omfattas av bytet."]),
              io(["Not covered", "Inte omfattade"], ["The SOC confirms that payroll, the cloud and the code platform have their own logins. The change did not touch them.", "SOC bekräftar att lönetjänsten, molnet och kodplattformen har egna inloggningar. Bytet påverkade dem inte."], ["The password change did not cover external service accounts.", "Lösenordsbytet omfattade inte konton i externa tjänster."], { reopen: true }),
              io(["Old plus one", "Det gamla plus en siffra"], ["A quick check suggests many staff simply added a digit to their old password.", "En snabb kontroll tyder på att många i personalen bara lade till en siffra på sitt gamla lösenord."], ["Many new staff passwords are close variants of the old ones.", "Många nya lösenord är nära varianter av de gamla."])
            ])
          ],
          pushback: {
            A: [
              pb(["Customers locked out", "Kunder utelåsta"], ["With email resets suspended, any customer who forgets a password simply can't get back in. Customer service is already taking angry calls. How long can you keep resets off when there is no date for getting the domain back?", "När återställning via e-post är avstängd kommer en kund som glömt sitt lösenord helt enkelt inte in. Kundtjänst tar redan emot arga samtal. Hur länge kan ni hålla återställningarna stängda när det inte finns något datum för att få tillbaka domänen?"]),
              pb(["Critical, but what else?", "Kritiska, men vad mer?"], ["You lock payroll, cloud and the code platform. The SOC now sees reset attempts for services nobody in the room recognises, signed up with staff addresses on your domain. What about the accounts you didn't know you had?", "Ni låser lön, moln och kodplattformen. SOC ser nu försök till återställning för tjänster som ingen i rummet känner igen, registrerade med personalens adresser på er domän. Vad gör ni med kontona ni inte visste att ni hade?"]),
              pb(["Prove who you are", "Bevisa vem ni är"], ["The cloud provider's support line asks you to verify the request by replying to an email sent to your admin address. That address is on your domain. How do you prove you are you, when the proof goes to the attacker?", "Molnleverantörens support ber er verifiera begäran genom att svara på ett mejl till er administratörsadress. Den adressen ligger på er domän. Hur bevisar ni att ni är ni, när beviset går till angriparen?"])
            ],
            B: [
              pb(["Resets keep completing", "Återställningarna fortsätter"], ["While everyone works on the registrar, the SOC watches reset after reset go through for staff accounts. Each one may be an account the attacker keeps after the domain is back. How many are you willing to lose?", "Medan alla arbetar mot registraren ser SOC den ena återställningen efter den andra gå igenom för personalkonton. Varje sådan kan vara ett konto som angriparen behåller även när domänen är tillbaka. Hur många är ni beredda att förlora?"]),
              pb(["Payroll is calling", "Lönetjänsten ringer"], ["The payroll service phones to say bank details on a staff account were just changed after a password reset. They ask whether to block further changes. Is the domain still the only priority?", "Lönetjänsten ringer och säger att bankuppgifterna på ett personalkonto just ändrades efter en lösenordsåterställning. De frågar om de ska spärra fler ändringar. Är domänen fortfarande det enda som gäller?"]),
              pb(["Nothing protected meanwhile", "Inget skyddas under tiden"], ["The registrar still hasn't given a timeline. “Get the domain back” has no end date, and nothing else is being protected while you wait. What happens to the accounts if it takes days?", "Registraren har fortfarande inte gett någon tidsplan. ”Få tillbaka domänen” har inget slutdatum, och inget annat skyddas medan ni väntar. Vad händer med kontona om det tar flera dagar?"])
            ],
            C: [
              pb(["Confirmations go to them", "Bekräftelserna går till dem"], ["Several services confirm a password change by email, and some send a link to finish it. Those emails go to your domain, which the attacker now receives. Did changing passwords just hand them fresh links?", "Flera tjänster bekräftar ett lösenordsbyte via e-post, och en del skickar en länk för att slutföra det. De mejlen går till er domän, som angriparen nu tar emot. Gav lösenordsbytet dem just nya länkar?"]),
              pb(["Customers forgotten", "Kunderna glömda"], ["Changing staff passwords does nothing for customer accounts, whose resets are being intercepted too. Customer service asks what customers should do right now. What is your answer?", "Att byta personalens lösenord gör ingenting för kundkontona, vars återställningar också fångas upp. Kundtjänst frågar vad kunderna ska göra just nu. Vad är ert svar?"]),
              pb(["A weekend of lockouts", "En helg av utelåsningar"], ["Staff at home are locked out after the forced change, and the service desk is two people. The SOC can't reach colleagues it needs. Was the disruption worth what it actually protected?", "Personal hemma är utelåst efter det tvingade bytet, och servicedesk består av två personer. SOC når inte de kollegor de behöver. Var störningen värd det den faktiskt skyddade?"])
            ]
          }
        }),
        facilitator: fac(
          ["DNS control is identity control. This is the key insight.", "Kontroll över DNS är kontroll över identitet. Det här är den viktigaste insikten."],
          ["Critical accounts locked without relying on email.", "Kritiska konton låsta utan att förlita sig på e-post."],
          [["Ask: what does password reset by email assume?", "Fråga: vad förutsätter lösenordsåterställning via e-post?"]]
        )
      },
      {
        id: "p4",
        priority: 1,
        clock: 300,
        title: L(["Only the former owner can ask", "Bara den tidigare ägaren kan begära"]),
        twist: L(["The registrar says only the registered contact can request recovery — a former employee who left last year.", "Registraren säger att bara den registrerade kontaktpersonen kan begära återställning – en tidigare anställd som slutade förra året."]),
        twistKind: "authority",
        branches: [
          { when: { decision: "d3", option: "A" }, narrativeAppend: { en: "Because email-based resets were suspended, customer service has taken five hundred calls from people locked out of their accounts.", sv: "Eftersom återställning via e-post stängdes av har kundtjänst tagit emot femhundra samtal från personer som är utelåsta från sina konton." } }
        ],
        assumptionChallenged: L(["We own our domain; recovery is a formality.", "Vi äger vår domän; återtagandet är en formalitet."]),
        narrative: L([
          "{{time.T+300|clock}}. After hours of trying, the registrar's weekend support finally answers the phone.\n\nGetting the domain back should be simple: you have owned it for fifteen years. The registrar's rules say otherwise, and the person those rules point to is no longer anywhere near the company.",
          "Klockan {{time.T+300|clock}}. Efter flera timmars försök svarar registrarens helgsupport till slut i telefon.\n\nAtt få tillbaka domänen borde vara enkelt: ni har ägt den i femton år. Registrarens regler säger något annat, och den person som reglerna pekar på finns inte längre i närheten av företaget."
        ]),
        injects: [
          inj("i4-1", 300, "phoneTranscript", "supplier", "high", "confirmed", [
            "{{supplier.registrar}}: “The account holder is listed as a person at an address on your domain. We need them, or a formal company request with identification. That takes {{num.registrarHours}} hours.”",
            "{{supplier.registrar}}: ”Kontoinnehavaren är registrerad som en person med en adress på er domän. Vi behöver den personen, eller en formell begäran från företaget med legitimation. Det tar {{num.registrarHours}} timmar.”"
          ], { tests: ["lo3"] })
        ],
        questions: {
          technical: [
            q("Can the domain's top-level registry help faster?", "Kan registret för toppdomänen hjälpa till snabbare?", ["networkLead"]),
            q("Can you protect services meanwhile, for example by moving logins elsewhere?", "Kan ni skydda tjänsterna under tiden, till exempel genom att flytta inloggningar någon annanstans?", ["itOps", "networkLead"]),
            q("Are the locked accounts holding?", "Håller de låsta kontona?", ["socLead"], "d3")
          ],
          executive: [
            q("Who can sign a formal company request today?", "Vem kan skriva under en formell begäran från företaget i dag?", ["legal", "cio"]),
            q("Do you contact the former employee?", "Kontaktar ni den tidigare anställda?", ["cio", "legal"]),
            q("Is waiting {{num.registrarHours}} hours acceptable?", "Är det acceptabelt att vänta i {{num.registrarHours}} timmar?", ["incidentCommander"], "d2")
          ]
        },
        challenges: [ch("The former employee's email address is on the hijacked domain.", "Den tidigare anställdas e-postadress ligger på den kapade domänen.")],
        decision: dec("d4", "cio", ["How do you speed up recovery?", "Hur påskyndar ni återtagandet?"], [
          ["Submit a formal request signed by an authorised officer, escalate to the registry and reach the former employee by phone.", "Lämna in en formell begäran som undertecknats av en behörig firmatecknare, eskalera till registret och nå den tidigare anställda per telefon."],
          ["Wait for the standard process.", "Vänta på den vanliga processen."],
          ["Register a new domain and move customers.", "Registrera en ny domän och flytta kunderna."]
        ], {
          knowns: [["Recovery needs the registered contact or a formal request.", "Återtagandet kräver den registrerade kontaktpersonen eller en formell begäran."]],
          uncertainties: [["Whether the registrar will act faster.", "Om registraren kommer att agera snabbare."]],
          tradeoffs: {
            operational: ["Formal requests need signatories on a weekend.", "Formella begäranden kräver firmatecknare på en helg."],
            security: ["Every hour, more resets are intercepted.", "För varje timme fångas fler återställningar upp."],
            legal: ["Proof of ownership must be solid.", "Beviset på ägarskap måste vara stabilt."],
            reputational: ["A new domain confuses customers and helps phishers.", "En ny domän förvirrar kunderna och hjälper nätfiskare."]
          },
          evaluation: [["Pursues every route to recovery at once", "Driver alla vägar till återtagande samtidigt"]],
          interrupts: [
            ir("i1", { chosen: "A" }, ["Every route at once", "Alla vägar samtidigt"], [
              io(["The former employee agrees", "Den tidigare anställda ställer upp"], ["You reach the former employee, who agrees to help after some hesitation, but cannot reach the registrar's verification desk before tomorrow.", "Ni når den tidigare anställda, som efter viss tvekan går med på att hjälpa till, men inte kan nå registrarens verifieringsavdelning före i morgon."], ["The former employee agreed to help, but not before tomorrow.", "Den tidigare anställda har lovat att hjälpa till, men inte före i morgon."]),
              io(["Signature rejected", "Underskriften avvisas"], ["The registrar rejects the scanned signature on your formal request and asks for an original or a certified copy. The signatories are abroad.", "Registraren avvisar den inskannade underskriften på er formella begäran och vill ha ett original eller en bestyrkt kopia. Firmatecknarna är utomlands."], ["The registrar rejected the scanned signature on the formal request.", "Registraren avvisade den inskannade underskriften på den formella begäran."], { reopen: true }),
              io(["The registry takes note", "Registret noterar"], ["The registry acknowledges your escalation and says it has flagged the domain internally. It promises nothing and gives no time.", "Registret bekräftar er eskalering och säger att det har flaggat domänen internt. Det lovar ingenting och ger ingen tid."], ["The registry flagged the domain internally but promised nothing.", "Registret har flaggat domänen internt men lovat ingenting."])
            ]),
            ir("i2", { notChosen: "A" }, ["Not every route", "Inte alla vägar"], [
              io(["In the standard queue", "I den vanliga kön"], ["The registrar confirms your case is in the standard queue: {{num.registrarHours}} hours, as promised. There is nothing you can do to move it.", "Registraren bekräftar att ert ärende ligger i den vanliga kön: {{num.registrarHours}} timmar, som utlovat. Det finns inget ni kan göra för att flytta det."], ["The recovery case sits in the registrar's standard queue.", "Ärendet om återtagande ligger i registrarens vanliga kö."]),
              io(["Customers start leaving", "Kunderna börjar lämna"], ["Several business customers write that they are moving to a competitor until you can show your domain is safe. Sales asks what they can promise.", "Flera företagskunder skriver att de går över till en konkurrent tills ni kan visa att er domän är säker. Försäljning frågar vad de kan lova."], ["Several business customers have said they are leaving.", "Flera företagskunder har sagt att de lämnar."], { reopen: true, meters: { trust: -1 } }),
              io(["The former employee calls", "Den tidigare anställda ringer"], ["The former employee saw the news on social media and calls you, offering help. They also ask, carefully, whether anyone thinks this is their fault.", "Den tidigare anställda såg nyheten i sociala medier och ringer er och erbjuder hjälp. Hen frågar också, försiktigt, om någon tror att det här är hens fel."], ["The former employee has offered help unprompted.", "Den tidigare anställda har självmant erbjudit sin hjälp."])
            ]),
            ir("i3", { chosen: "A" }, ["The formal request", "Den formella begäran"], [
              io(["Fifteen years of invoices", "Femton år av fakturor"], ["Legal finds invoices showing the company has paid for the domain for fifteen years. It feels like strong proof of ownership.", "Juristen hittar fakturor som visar att företaget har betalat för domänen i femton år. Det känns som ett starkt bevis på ägarskap."], ["Legal found invoices proving the company has paid for the domain for years.", "Juristen hittade fakturor som visar att företaget betalat för domänen i flera år."]),
              io(["In their language", "På deras språk"], ["The registrar is based abroad and wants the documents in its own language, with a certified translation.", "Registraren finns utomlands och vill ha handlingarna på sitt eget språk, med en auktoriserad översättning."], ["The registrar requires the documents in its own language.", "Registraren kräver handlingarna på sitt eget språk."], { reopen: true }),
              io(["An outdated signatory", "En inaktuell firmatecknare"], ["The public company register still lists a signatory who left the board last year. The registrar may check it.", "Det offentliga företagsregistret anger fortfarande en firmatecknare som lämnade styrelsen förra året. Registraren kan komma att kontrollera det."], ["The public company register still lists an outdated signatory.", "Företagsregistret anger fortfarande en inaktuell firmatecknare."])
            ]),
            ir("i4", { chosen: "A" }, ["Reaching the former employee", "Att nå den tidigare anställda"], [
              io(["A privacy question", "En integritetsfråga"], ["The DPO asks whether using the former employee's personal details to contact them on a weekend has a legal basis.", "Dataskyddsombudet frågar om det finns rättslig grund för att använda den tidigare anställdas personuppgifter för att kontakta hen en helg."], ["The DPO is reviewing whether contacting the former employee is allowed.", "Dataskyddsombudet granskar om det är tillåtet att kontakta den tidigare anställda."]),
              io(["The new employer's lawyers", "Den nya arbetsgivarens jurister"], ["The former employee now works for a competitor, whose legal team wants to be involved before they help.", "Den tidigare anställda arbetar nu hos en konkurrent, vars juristavdelning vill vara med innan hen hjälper till."], ["The former employee's new employer wants its lawyers involved.", "Den tidigare anställdas nya arbetsgivare vill att dess jurister är med."], { reopen: true }),
              io(["“I remember the password”", "”Jag minns lösenordet”"], ["The former employee says they remember the old registrar password and offers to log in for you right now.", "Den tidigare anställda säger att hen minns det gamla lösenordet till registraren och erbjuder sig att logga in åt er direkt."], ["The former employee offered to log in with an old password.", "Den tidigare anställda har erbjudit sig att logga in med ett gammalt lösenord."])
            ]),
            ir("i5", { chosen: "B" }, ["In the queue", "I kön"], [
              io(["Near the front", "Nära början"], ["The registrar says your case is near the front of the queue. The room relaxes a little.", "Registraren säger att ert ärende ligger nära början av kön. Rummet slappnar av något."], ["The registrar says your case is near the front of the queue.", "Registraren säger att ert ärende ligger nära början av kön."]),
              io(["Marked incomplete", "Markerat som ofullständigt"], ["The registrar marks your recovery case incomplete: documents are missing. The clock starts again once they arrive.", "Registraren markerar ert ärende om återtagande som ofullständigt: handlingar saknas. Tiden börjar om när de kommer in."], ["The registrar marked your recovery case as incomplete.", "Registraren har markerat ert ärende om återtagande som ofullständigt."], { reopen: true }),
              io(["Longer in the caches", "Längre i cachen"], ["The SOC notices the attacker has lengthened the lifetime of the domain's records. The redirect will linger in caches even after recovery.", "SOC ser att angriparen har förlängt livslängden på domänens poster. Omdirigeringen kommer att ligga kvar i cachen även efter återtagandet."], ["The attacker lengthened record lifetimes, so caches will hold the redirect longer.", "Angriparen förlängde posternas livslängd, så cachen håller kvar omdirigeringen längre."])
            ]),
            ir("i6", { chosen: "B" }, ["Using the wait", "Att använda väntan"], [
              io(["The list begins", "Listan påbörjas"], ["The team uses the waiting time to start listing every service tied to the domain. Progress is good, and morale lifts.", "Teamet använder väntetiden till att börja lista varje tjänst som är kopplad till domänen. Det går bra, och stämningen lyfter."], ["The team has started listing services tied to the domain.", "Teamet har börjat lista tjänster kopplade till domänen."]),
              io(["Why only waiting?", "Varför bara vänta?"], ["The board asks in writing why management is only waiting, and wants a daily account of what is being done.", "Styrelsen frågar skriftligt varför ledningen bara väntar och vill ha en daglig redogörelse för vad som görs."], ["The board has asked why you are only waiting.", "Styrelsen har frågat varför ni bara väntar."], { reopen: true }),
              io(["The insurer wants a log", "Försäkringsbolaget vill ha en logg"], ["Your insurer asks for a log of every step you took to speed up recovery. Nobody has been keeping one.", "Ert försäkringsbolag ber om en logg över varje steg ni tagit för att påskynda återtagandet. Ingen har fört någon."], ["The insurer wants a log of your efforts to speed recovery.", "Försäkringsbolaget vill ha en logg över era försök att påskynda återtagandet."])
            ]),
            ir("i7", { chosen: "C" }, ["The new domain", "Den nya domänen"], [
              io(["Customers follow", "Kunderna följer med"], ["Many customers follow the link in your SMS and start using the new domain. It looks like the move is working.", "Många kunder följer länken i ert sms och börjar använda den nya domänen. Det ser ut som att flytten fungerar."], ["Many customers have started using the new domain.", "Många kunder har börjat använda den nya domänen."]),
              io(["Straight to spam", "Direkt till skräpposten"], ["Mail from the brand-new domain is landing in customers' spam folders. Your messages about the move are not being seen.", "E-post från den helt nya domänen hamnar i kundernas skräppost. Era meddelanden om flytten syns inte."], ["Mail from the new domain is landing in spam folders.", "E-post från den nya domänen hamnar i skräpposten."], { reopen: true }),
              io(["Search still points back", "Sökningar pekar fortfarande tillbaka"], ["Search engines still list only the old domain. New visitors searching for you land on the hijacked site.", "Sökmotorerna listar fortfarande bara den gamla domänen. Nya besökare som söker efter er hamnar på den kapade sajten."], ["Search results still send people to the old, hijacked domain.", "Sökresultaten skickar fortfarande folk till den gamla, kapade domänen."])
            ]),
            ir("i8", { chosen: "C" }, ["Two domains at once", "Två domäner samtidigt"], [
              io(["Recovery continues", "Återtagandet fortsätter"], ["The registrar confirms that recovery of the old domain carries on in parallel. Nothing has been given up.", "Registraren bekräftar att återtagandet av den gamla domänen fortsätter parallellt. Ni har inte gett upp något."], ["Recovery of the old domain continues in parallel.", "Återtagandet av den gamla domänen fortsätter parallellt."]),
              io(["A partner needs a week", "En partner behöver en vecka"], ["A payment partner refuses to accept the new domain without a week-long review of its own.", "En betalpartner vägrar godta den nya domänen utan en egen granskning som tar en vecka."], ["A payment partner needs a week to approve the new domain.", "En betalpartner behöver en vecka för att godkänna den nya domänen."], { reopen: true }),
              io(["Two addresses each", "Två adresser var"], ["Staff now have two email addresses each. Colleagues and customers are unsure which one to trust.", "Personalen har nu två e-postadresser var. Kollegor och kunder är osäkra på vilken de ska lita på."], ["Staff are using two email domains at once.", "Personalen använder två e-postdomäner samtidigt."])
            ])
          ],
          pushback: {
            A: [
              pb(["“Why should I help?”", "”Varför ska jag hjälpa er?”"], ["You reach the former employee by phone. They left on bad terms, ask why they should give up their weekend, and whether they are being accused of something. Do you push, offer something, or carry on without them?", "Ni når den tidigare anställda per telefon. Hen slutade i osämja, frågar varför hen ska offra sin helg och om hen anklagas för något. Pressar ni på, erbjuder ni något, eller fortsätter ni utan hen?"]),
              pb(["No signatory in reach", "Ingen firmatecknare inom räckhåll"], ["The only people authorised to sign for the company are abroad until after the weekend. A scanned signature may not satisfy the registrar. Who signs, and will it hold up?", "De enda som får teckna firman är utomlands tills helgen är över. En inskannad underskrift kanske inte räcker för registraren. Vem skriver under, och kommer det att hålla?"]),
              pb(["The registry sends you back", "Registret skickar tillbaka er"], ["The registry replies that it only acts through the registrar, and points you back to the {{num.registrarHours}}-hour process. Your team is now spread over three routes. Do you keep pushing all of them, or focus where it can make a difference?", "Registret svarar att det bara agerar via registraren och hänvisar er tillbaka till processen på {{num.registrarHours}} timmar. Ert team är nu utspritt på tre spår. Fortsätter ni driva alla, eller fokuserar ni där det kan göra skillnad?"])
            ],
            B: [
              pb(["Hours of their mail", "Timmar av deras e-post"], ["{{num.registrarHours}} more hours means the attacker keeps receiving every email sent to your domain. The SOC expects reset attempts all weekend. Is the standard process fast enough for what is at stake?", "{{num.registrarHours}} timmar till innebär att angriparen fortsätter ta emot varje mejl till er domän. SOC räknar med försök till återställning hela helgen. Är den vanliga processen snabb nog för det som står på spel?"]),
              pb(["Customer service can't keep saying it", "Kundtjänst orkar inte säga det"], ["Customer service says they cannot keep telling callers for {{num.registrarHours}} hours that nothing can be done. Some customers say they are leaving. What do you want them to say instead of “we are waiting”?", "Kundtjänst säger att de inte kan fortsätta säga till dem som ringer i {{num.registrarHours}} timmar att inget går att göra. En del kunder säger att de tänker lämna. Vad vill ni att de ska säga i stället för ”vi väntar”?"]),
              pb(["Could they move it?", "Kan de flytta den?"], ["The network lead asks what stops the attacker, who controls the account, from transferring the domain to another registrar while you wait. Nobody in the room knows. Are you sure waiting keeps the domain where it is?", "Nätverksansvarig frågar vad som hindrar angriparen, som styr kontot, från att flytta domänen till en annan registrar medan ni väntar. Ingen i rummet vet. Är ni säkra på att väntan håller kvar domänen där den är?"])
            ],
            C: [
              pb(["It looks like phishing", "Det ser ut som nätfiske"], ["Customers receive a message from an unfamiliar domain telling them to log in there instead. To them it looks exactly like the phishing you warned them about. How do you prove the new domain is yours?", "Kunderna får ett meddelande från en okänd domän som säger att de ska logga in där i stället. För dem ser det ut precis som nätfisket ni varnade dem för. Hur bevisar ni att den nya domänen är er?"]),
              pb(["Everything uses the old name", "Allt använder det gamla namnet"], ["Every integration, partner contract, app and invoice uses {{org.domain}}. The service owner estimates weeks to move them all. Is the new domain a rescue, or a second project in the middle of the first?", "Varje integration, partneravtal, app och faktura använder {{org.domain}}. Tjänsteägaren bedömer att det tar veckor att flytta allt. Är den nya domänen en räddning, eller ett andra projekt mitt i det första?"]),
              pb(["The old one stays theirs", "Den gamla förblir deras"], ["Moving customers does nothing to recover {{org.domain}}. The attacker keeps receiving its mail and resets for as long as they hold it. Have you given up on the thing you most need back?", "Att flytta kunderna gör ingenting för att återta {{org.domain}}. Angriparen fortsätter ta emot dess e-post och återställningar så länge hen har den. Har ni gett upp det ni mest behöver få tillbaka?"])
            ]
          }
        }),
        facilitator: fac(
          ["A governance gap revealed: who owns the domain on paper?", "En brist i styrningen blottläggs: vem äger domänen på pappret?"],
          ["Formal request, registry escalation and contact with the former employee.", "Formell begäran, eskalering till registret och kontakt med den tidigare anställda."],
          [["Ask: who is the registered owner of your domain today?", "Fråga: vem är registrerad ägare av er domän i dag?"]]
        )
      },
      {
        id: "p5",
        priority: 2,
        clock: 720,
        title: L(["A valid padlock", "Ett giltigt hänglås"]),
        twist: L(["The attacker obtained a valid certificate for your domain. Their copy of your login page now shows no warning at all.", "Angriparen har skaffat ett giltigt certifikat för er domän. Deras kopia av er inloggningssida visar nu ingen varning alls."]),
        twistKind: "scope",
        reconsider: { decision: "d3", pressure: { en: "The attacker's copy of your login page now shows a valid padlock. Was the way you protected accounts strong enough?", sv: "Angriparens kopia av er inloggningssida visar nu ett giltigt hänglås. Var ert sätt att skydda kontona tillräckligt starkt?" } },
        assumptionChallenged: L(["Customers will see a warning and stay away.", "Kunderna kommer att se en varning och hålla sig borta."]),
        reveals: ["hf-cert"],
        narrative: L([
          "{{time.T+720|clock}}. The certificate warnings that customers reported this morning have stopped. Some in the room take it as a sign that things are improving.\n\nThe network lead does not. The warnings were the one thing that told customers something was wrong. Without them, the attacker's site looks exactly like yours.",
          "Klockan {{time.T+720|clock}}. Certifikatvarningarna som kunderna rapporterade i morse har upphört. En del i rummet ser det som ett tecken på att det blir bättre.\n\nNätverksansvarig gör det inte. Varningarna var det enda som sa till kunderna att något var fel. Utan dem ser angriparens sajt exakt ut som er."
        ]),
        injects: [
          inj("i5-1", 720, "threatIntel", "threatIntel", "high", "confirmed", [
            "Certificate transparency logs show a certificate for {{org.domain}} issued at {{time.T-120|clock}} to a key you don't hold. The fake login page now looks perfect.",
            "Loggar för certifikattransparens visar ett certifikat för {{org.domain}} som utfärdades klockan {{time.T-120|clock}} till en nyckel som ni inte har. Den falska inloggningssidan ser nu perfekt ut."
          ], { headline: ["Valid certificate for the attacker", "Giltigt certifikat för angriparen"], reveals: ["hf-cert"], tests: ["lo4"] })
        ],
        questions: {
          technical: [
            q("How do you get the certificate revoked?", "Hur får ni certifikatet återkallat?", ["networkLead"]),
            q("Which controls would stop unauthorised certificates in future?", "Vilka kontroller skulle stoppa obehöriga certifikat framöver?", ["networkLead", "ciso"]),
            q("Did your account lockdown protect customers too?", "Skyddade er låsning av konton även kunderna?", ["itOps"], "d3")
          ],
          executive: [
            q("How do you warn customers when the fake looks real?", "Hur varnar ni kunderna när förfalskningen ser äkta ut?", ["comms"]),
            q("Do you force a password reset for all customers once recovered?", "Tvingar ni fram ett lösenordsbyte för alla kunder när domänen är återtagen?", ["serviceOwner", "dpo"]),
            q("Is your formal recovery request moving?", "Går er formella begäran om återtagande framåt?", ["cio"], "d4")
          ]
        },
        challenges: [ch("Revocation doesn't reach every browser quickly.", "En återkallelse når inte alla webbläsare snabbt.")],
        decision: dec("d5", "ciso", ["How do you protect customers now?", "Hur skyddar ni kunderna nu?"], [
          ["Request revocation, warn customers on every channel you control and plan forced resets with fresh sessions after recovery.", "Begär återkallelse, varna kunderna i varje kanal ni kontrollerar och planera tvingade lösenordsbyten med nya sessioner efter återtagandet."],
          ["Request revocation and wait.", "Begär återkallelse och vänta."],
          ["Say nothing more until the domain is back, so you do not send customers to links the attacker controls.", "Säg inget mer tills domänen är tillbaka, så att ni inte skickar kunderna till länkar som angriparen styr."]
        ], {
          knowns: [["The fake page has a valid certificate.", "Den falska sidan har ett giltigt certifikat."]],
          uncertainties: [["How many customers entered credentials.", "Hur många kunder som har angett sina inloggningsuppgifter."]],
          tradeoffs: {
            operational: ["Forced resets create support load.", "Tvingade lösenordsbyten skapar belastning på supporten."],
            security: ["Harvested passwords will be reused elsewhere.", "Insamlade lösenord kommer att återanvändas på andra ställen."],
            legal: ["Customer credentials are personal data.", "Kundernas inloggningsuppgifter är personuppgifter."],
            reputational: ["Silence now would be hard to forgive.", "Tystnad nu vore svår att förlåta."]
          },
          evaluation: [["Protects customers through every trusted channel", "Skyddar kunderna via varje betrodd kanal"]],
          interrupts: [
            ir("i1", { chosen: "C" }, ["Silence for now", "Tystnad tills vidare"], [
              io(["Fewer complaints", "Färre klagomål"], ["Complaints drop sharply now that the browser warnings are gone. Some in the room take it as proof that silence was right.", "Klagomålen minskar kraftigt nu när webbläsarvarningarna är borta. En del i rummet ser det som ett bevis på att tystnaden var rätt."], ["Customer complaints dropped after the browser warnings stopped.", "Klagomålen från kunderna minskade efter att webbläsarvarningarna upphörde."]),
              io(["A journalist asks why", "En journalist frågar varför"], ["A journalist has screenshots of the fake page and asks why you have not warned customers. They publish within the hour, with or without your answer.", "En journalist har skärmbilder av den falska sidan och frågar varför ni inte har varnat kunderna. Hen publicerar inom en timme, med eller utan ert svar."], ["The press is reporting that you stayed silent about the fake page.", "Medierna rapporterar att ni tigit om den falska sidan."], { reopen: true, meters: { media: 1, trust: -1 } }),
              io(["A partner warns instead", "En partner varnar i stället"], ["A partner company warns its own users not to log in on your domain. It is accurate, but it was not your message, and you did not see it first.", "Ett partnerföretag varnar sina egna användare för att logga in på er domän. Det stämmer, men det var inte ert budskap, och ni såg det inte först."], ["A partner has warned its users about your domain in its own words.", "En partner har varnat sina användare för er domän med egna ord."])
            ]),
            ir("i2", { notChosen: "C" }, ["Revocation requested", "Återkallelse begärd"], [
              io(["Prove control first", "Bevisa kontrollen först"], ["The certificate authority asks you to prove you control the domain before it acts on the revocation. Right now you cannot.", "Certifikatutfärdaren ber er visa att ni kontrollerar domänen innan den agerar på återkallelsen. Just nu kan ni inte det."], ["The certificate authority wants proof of domain control before revoking.", "Certifikatutfärdaren vill ha bevis på kontroll över domänen innan den återkallar."], { reopen: true }),
              io(["Revocation accepted", "Återkallelsen godtas"], ["The certificate authority accepts the request and marks the certificate for revocation. Browsers will not all notice for some time, but it is on record.", "Certifikatutfärdaren godtar begäran och markerar certifikatet för återkallelse. Alla webbläsare märker det inte på ett tag, men det är registrerat."], ["The certificate authority has marked the certificate for revocation.", "Certifikatutfärdaren har markerat certifikatet för återkallelse."]),
              io(["The phones light up", "Telefonerna glöder"], ["Customers who heard something is wrong call in large numbers to check whether they are affected. The queue is two hours long, and you cannot yet tell them.", "Kunder som hört att något är fel ringer i stor mängd för att höra om de är drabbade. Kön är två timmar lång, och ni kan inte svara dem än."], ["Customer service has a long queue of customers asking if they are affected.", "Kundtjänst har en lång kö av kunder som frågar om de är drabbade."])
            ]),
            ir("i3", { chosen: "A" }, ["Every channel", "Varje kanal"], [
              io(["Repeated on air", "Upprepad i sändning"], ["A consumer programme repeats your warning on air. Its reach is far larger than your own channels.", "Ett konsumentprogram upprepar er varning i sändning. Räckvidden är långt större än era egna kanaler."], ["A consumer programme repeated your warning.", "Ett konsumentprogram har upprepat er varning."], { meters: { trust: 1 } }),
              io(["Slightly different words", "Lite olika ord"], ["Your warnings differ slightly from channel to channel. Some customers take the differences as a sign that one of them is fake.", "Era varningar skiljer sig något mellan kanalerna. En del kunder ser skillnaderna som ett tecken på att en av dem är falsk."], ["Differences between your channels' warnings are confusing customers.", "Skillnader mellan varningarna i era kanaler förvirrar kunderna."]),
              io(["“The warning was a hoax”", "”Varningen var en bluff”"], ["Customers receive an email from your own domain saying the warning was a hoax and everything is fine. It passes every check their mail provider makes.", "Kunderna får ett mejl från er egen domän som säger att varningen var en bluff och att allt är bra. Det klarar alla kontroller deras e-posttjänst gör."], ["Emails from your domain are telling customers the warning was a hoax.", "Mejl från er domän säger till kunderna att varningen var en bluff."], { reopen: true, meters: { trust: -1 } })
            ]),
            ir("i4", { chosen: "A" }, ["Planning the forced resets", "Att planera de tvingade bytena"], [
              io(["Support booked", "Supporten bokad"], ["The service owner signs off the plan, and extra support staff are booked for the day of recovery.", "Tjänsteägaren godkänner planen, och extra supportpersonal är bokad till dagen för återtagandet."], ["The forced-reset plan has support staffing booked.", "Planen för tvingade byten har bokad supportpersonal."]),
              io(["All or nothing", "Allt eller inget"], ["The login system turns out to be able to force resets only for all customers at once, not a chosen group.", "Det visar sig att inloggningssystemet bara kan tvinga fram byten för alla kunder på en gång, inte för en utvald grupp."], ["The login system can force resets only for all customers at once.", "Inloggningssystemet kan bara tvinga fram byten för alla kunder samtidigt."], { reopen: true }),
              io(["Customers want to act now", "Kunderna vill agera nu"], ["Customers want to change their passwords now. The plan says wait until recovery, and agents struggle to explain why.", "Kunderna vill byta lösenord nu. Planen säger att de ska vänta tills domänen är återtagen, och handläggarna har svårt att förklara varför."], ["Customers want to change passwords now; the plan says later.", "Kunderna vill byta lösenord nu; planen säger senare."])
            ]),
            ir("i5", { chosen: "B" }, ["While revocation waits", "Medan återkallelsen väntar"], [
              io(["Heavy traffic", "Tung trafik"], ["A security researcher tells you the fake page is receiving heavy traffic, far more than you had assumed.", "En säkerhetsforskare berättar att den falska sidan har tung trafik, långt mer än ni hade antagit."], ["A researcher says the fake page is receiving heavy traffic.", "En forskare säger att den falska sidan har tung trafik."], { reopen: true }),
              io(["An abuse desk", "En anmälningsfunktion"], ["The team finds that the company hosting the attacker's server accepts abuse reports. A takedown request is possible, but slow.", "Teamet upptäcker att företaget som driftar angriparens server tar emot anmälningar om missbruk. En begäran om nedtagning är möjlig, men går långsamt."], ["The attacker's server host accepts abuse reports.", "Värden för angriparens server tar emot anmälningar om missbruk."]),
              io(["Duty done, for now", "Plikten uppfylld, för tillfället"], ["Legal says the revocation request meets your obligations for the moment. Some in the room hear that as permission to wait.", "Juristen säger att begäran om återkallelse uppfyller era skyldigheter för tillfället. En del i rummet hör det som ett tillstånd att vänta."], ["Legal says the revocation request meets your duty for now.", "Juristen säger att begäran om återkallelse uppfyller er skyldighet för tillfället."])
            ]),
            ir("i6", { chosen: "B" }, ["Saying little", "Att säga lite"], [
              io(["No coverage yet", "Ingen rapportering än"], ["No media have reported on the fake page yet. It is a quiet weekend.", "Inga medier har rapporterat om den falska sidan än. Det är en lugn helg."], ["No media have reported on the fake page yet.", "Inga medier har rapporterat om den falska sidan än."]),
              io(["An account misused", "Ett konto missbrukat"], ["A customer reports that their account was misused after they logged in on what they thought was your site.", "En kund rapporterar att hens konto har missbrukats efter att hen loggade in på vad hen trodde var er sajt."], ["A customer's account was misused after a login on the fake page.", "En kunds konto missbrukades efter en inloggning på den falska sidan."], { reopen: true, meters: { trust: -1 } }),
              io(["Warning friends quietly", "Varnar vänner i tysthet"], ["Staff are privately warning friends and family not to log in, each in their own words.", "Personal varnar i tysthet vänner och familj för att logga in, var och en med sina egna ord."], ["Staff are privately warning friends without guidance.", "Personal varnar vänner privat utan vägledning."])
            ]),
            ir("i7", { chosen: "C" }, ["Keeping quiet", "Att hålla tyst"], [
              io(["The line holds", "Linjen håller"], ["Staff keep to the instruction to say nothing. No one leaks, and the silence holds through the evening.", "Personalen håller sig till instruktionen att inte säga något. Ingen läcker, och tystnaden håller under kvällen."], ["Staff have kept to the instruction to say nothing.", "Personalen har hållit sig till instruktionen att inte säga något."]),
              io(["An authority asks", "En myndighet frågar"], ["After a customer complaint, the data protection authority asks what you have done to warn affected customers.", "Efter ett klagomål från en kund frågar dataskyddsmyndigheten vad ni har gjort för att varna berörda kunder."], ["A data protection authority has asked how you warned customers.", "Dataskyddsmyndigheten har frågat hur ni varnat kunderna."], { reopen: true, meters: { regulator: 1 } }),
              io(["A researcher posts", "En forskare publicerar"], ["A security researcher posts publicly about the certificate for your domain in the transparency logs. Nobody knows who will read it.", "En säkerhetsforskare skriver offentligt om certifikatet för er domän i transparensloggarna. Ingen vet vem som kommer att läsa det."], ["A security researcher has posted publicly about the certificate.", "En säkerhetsforskare har skrivit offentligt om certifikatet."], { meters: { media: 1 } })
            ]),
            ir("i8", { chosen: "C" }, ["No links, no warning", "Inga länkar, ingen varning"], [
              io(["Useful silence", "En användbar tystnad"], ["The police say your silence helps them watch the attacker's server without alerting them. It sounds like a good reason.", "Polisen säger att er tystnad hjälper dem att bevaka angriparens server utan att varna angriparen. Det låter som ett bra skäl."], ["The police say your silence helps them observe the attacker.", "Polisen säger att er tystnad hjälper dem att bevaka angriparen."]),
              io(["A bank calls", "En bank ringer"], ["A bank's fraud team calls: it has linked a cluster of suspicious payments to customers of your service.", "En banks bedrägerigrupp ringer: den har kopplat en rad misstänkta betalningar till kunder hos er tjänst."], ["A bank's fraud team linked suspicious payments to your service.", "En banks bedrägerigrupp har kopplat misstänkta betalningar till er tjänst."], { reopen: true }),
              io(["Asked in writing", "Frågat skriftligt"], ["A large business customer asks in writing whether your login page is safe to use. Legal is debating how to answer.", "En stor företagskund frågar skriftligt om er inloggningssida är säker att använda. Juristen diskuterar hur ni ska svara."], ["A business customer has asked in writing whether your login is safe.", "En företagskund har frågat skriftligt om er inloggning är säker."])
            ])
          ],
          pushback: {
            A: [
              pb(["Your warning looks like a scam", "Er varning ser ut som bedrägeri"], ["Your warning tells customers to be careful and expect a password reset. Phishers send exactly that message, and some customers report yours as a scam. How do you make a real warning believable?", "Er varning säger åt kunderna att vara försiktiga och räkna med ett lösenordsbyte. Nätfiskare skickar exakt det meddelandet, och en del kunder anmäler ert som bedrägeri. Hur gör ni en äkta varning trovärdig?"]),
              pb(["Force everyone?", "Tvinga alla?"], ["Forced resets for up to {{num.customersAffected}} customers mean a wave of support calls on the very day you recover, to a team already exhausted. Do you force everyone, or only those you can show were exposed?", "Tvingade lösenordsbyten för upp till {{num.customersAffected}} kunder innebär en våg av supportsamtal samma dag som ni återtar domänen, till ett team som redan är slut. Tvingar ni alla, eller bara dem ni kan visa var exponerade?"]),
              pb(["Those who already logged in", "De som redan loggat in"], ["Revocation and warnings protect the next customer, not those who already typed their password into the fake page. The DPO asks what they will be told, and when. Is planning resets for later enough for them?", "Återkallelse och varningar skyddar nästa kund, inte dem som redan har skrivit sitt lösenord på den falska sidan. Dataskyddsombudet frågar vad de ska få veta, och när. Räcker det för dem att planera lösenordsbyten till senare?"])
            ],
            B: [
              pb(["The padlock stays", "Hänglåset sitter kvar"], ["Even once the certificate is revoked, many browsers won't notice for some time. Customers keep seeing a valid padlock on the fake page. What protects them while you wait?", "Även när certifikatet har återkallats märker många webbläsare det inte på ett tag. Kunderna fortsätter att se ett giltigt hänglås på den falska sidan. Vad skyddar dem medan ni väntar?"]),
              pb(["Comms wants to speak", "Kommunikation vill gå ut"], ["Comms says customers are logging in to a perfect fake page right now, and asks why you are silent when you know. Every hour of waiting is another batch of passwords. Who answers for the customers who log in today?", "Kommunikation säger att kunder loggar in på en perfekt falsk sida just nu och frågar varför ni tiger när ni vet. Varje timmes väntan är ännu en omgång lösenord. Vem står till svars för de kunder som loggar in i dag?"]),
              pb(["Prove the domain is yours", "Bevisa att domänen är er"], ["The certificate authority asks you to prove you control the domain before it acts on the revocation. Right now, you can't. Waiting may mean waiting for the domain itself. What else are you doing in the meantime?", "Certifikatutfärdaren ber er visa att ni kontrollerar domänen innan den agerar på återkallelsen. Just nu kan ni inte det. Att vänta kan betyda att vänta på själva domänen. Vad mer gör ni under tiden?"])
            ],
            C: [
              pb(["“Is it safe now?”", "”Är det säkert nu?”"], ["Customers who saw the warnings this morning call to ask whether it is safe now, since the padlock looks fine. Customer service has been told to say nothing. What exactly do they say to that caller?", "Kunder som såg varningarna i morse ringer och frågar om det är säkert nu, eftersom hänglåset ser bra ut. Kundtjänst har fått order att inte säga något. Vad ska de egentligen svara den som ringer?"]),
              pb(["The DPO objects", "Dataskyddsombudet invänder"], ["The DPO says knowingly letting customers enter credentials on a fake page while staying silent may itself breach your duties to them. They want their objection recorded. Do you overrule them?", "Dataskyddsombudet säger att det i sig kan strida mot era skyldigheter att medvetet låta kunder ange inloggningsuppgifter på en falsk sida och tiga. Hen vill att invändningen dokumenteras. Kör ni över hen?"]),
              pb(["Silence with no end", "Tystnad utan slut"], ["The registrar's process may still take most of {{num.registrarHours}} hours. Silence until the domain is back could mean days of a perfect fake page. Is a warning without any links really more dangerous than that?", "Registrarens process kan fortfarande ta större delen av {{num.registrarHours}} timmar. Tystnad tills domänen är tillbaka kan betyda flera dagar med en perfekt falsk sida. Är en varning utan länkar verkligen farligare än det?"])
            ]
          }
        }),
        facilitator: fac(
          ["The padlock lies. Customers can't defend themselves without you.", "Hänglåset ljuger. Kunderna kan inte försvara sig utan er."],
          ["Revocation, broad warnings and planned forced resets.", "Återkallelse, breda varningar och planerade tvingade lösenordsbyten."],
          [["Ask: which channels do you still control?", "Fråga: vilka kanaler kontrollerar ni fortfarande?"]]
        )
      },
      {
        id: "p6",
        priority: 3,
        clock: 3600,
        title: L(["Domain back, trust not", "Domänen tillbaka, förtroendet inte"]),
        twist: L(["The domain is back, but intercepted resets mean some staff and customer accounts may still be controlled by the attacker.", "Domänen är tillbaka, men de uppfångade återställningarna innebär att en del personal- och kundkonton fortfarande kan styras av angriparen."]),
        twistKind: "impact",
        reconsider: { decision: "d4", pressure: { en: "The domain is back, but some accounts may still be in the attacker's hands. Was the way you sped up recovery worth what it cost?", sv: "Domänen är tillbaka, men vissa konton kan fortfarande vara i angriparens händer. Var ert sätt att skynda på återtagandet värt vad det kostade?" } },
        branches: [
          { when: { decision: "d4", option: "C" }, narrativeAppend: { en: "Because you began moving customers to a new domain, the attacker registered a look-alike of the new one within the hour.", sv: "Eftersom ni började flytta kunderna till en ny domän registrerade angriparen en förväxlingsbar kopia av den nya inom en timme." } }
        ],
        assumptionChallenged: L(["Getting the domain back ends the incident.", "Att få tillbaka domänen avslutar incidenten."]),
        narrative: L([
          "Two and a half days later. The registrar has restored your name servers, and the domain points to your own systems again.\n\nIt feels like the end of the incident. But for two days the attacker received every email sent to your domain, and some of what they did in that time is still in place.",
          "Två och en halv dag senare. Registraren har återställt era namnservrar, och domänen pekar på era egna system igen.\n\nDet känns som slutet på incidenten. Men i två dagar fick angriparen varje mejl som skickades till er domän, och en del av det de gjorde under den tiden finns fortfarande kvar."
        ]),
        injects: [
          inj("i6-1", 3600, "impactReport", "soc", "medium", "confirmed", [
            "Of {{num.resetsIntercepted}} intercepted resets, some were completed. Those accounts have attacker-registered MFA devices or recovery emails on other domains.",
            "Av {{num.resetsIntercepted}} uppfångade återställningar slutfördes en del. De kontona har MFA-enheter som angriparen registrerat eller återställningsadresser på andra domäner."
          ], { tests: ["lo2", "lo4"] })
        ],
        questions: {
          technical: [
            q("How do you find every account the attacker changed?", "Hur hittar ni varje konto som angriparen har ändrat?", ["socLead", "itOps"]),
            q("What protections do you add at the registrar?", "Vilka skydd lägger ni till hos registraren?", ["networkLead"]),
            q("Did your forced-reset plan work?", "Fungerade er plan för tvingade lösenordsbyten?", ["itOps"], "d5")
          ],
          executive: [
            q("Who owns the domain and registrar account from now on?", "Vem äger domänen och registrarkontot framöver?", ["cio"]),
            q("Do you report this as a personal-data breach?", "Anmäler ni det här som en personuppgiftsincident?", ["dpo", "legal"]),
            q("Which weekend decision would you most like to have made differently?", "Vilket beslut under helgen skulle ni helst ha fattat annorlunda?", ["incidentCommander"], "d1")
          ]
        },
        challenges: [ch("Some external services won't reset MFA without the original email.", "Vissa externa tjänster återställer inte MFA utan den ursprungliga e-postadressen.")],
        decision: dec("d6", "cio", ["What do you change?", "Vad ändrar ni?"], [
          ["Registry lock, a company-owned registrar account with hardware MFA and named owners, and an inventory of services tied to the domain.", "Registerlås, ett registrarkonto som ägs av företaget med hårdvaru-MFA och utsedda ägare, samt en förteckning över tjänster kopplade till domänen."],
          ["Change the registrar password and add MFA.", "Byt lösenordet hos registraren och lägg till MFA."],
          ["Move to a different registrar.", "Byt till en annan registrar."]
        ], {
          knowns: [["The domain was held by a former employee's account.", "Domänen låg på en tidigare anställds konto."]],
          uncertainties: [["Which external services still trust the attacker's changes.", "Vilka externa tjänster som fortfarande litar på angriparens ändringar."]],
          tradeoffs: {
            operational: ["Registry lock slows legitimate changes.", "Registerlås gör legitima ändringar långsammare."],
            security: ["Your domain is a root of trust for everything.", "Er domän är en grund för förtroendet för allt."],
            legal: ["Domain ownership must be formally documented.", "Ägarskapet av domänen måste dokumenteras formellt."],
            reputational: ["Customers need to see it won't happen again.", "Kunderna behöver se att det inte kommer att hända igen."]
          },
          evaluation: [["Treats the domain as critical infrastructure", "Behandlar domänen som kritisk infrastruktur"]],
          interrupts: [
            ir("i1", { chosen: "A" }, ["Domain locked down", "Domänen låst"], [
              io(["The lock is in place", "Låset är på plats"], ["The registry confirms the lock, and the registrar account is now in the company's name with hardware keys. The board calls it closed.", "Registret bekräftar låset, och registrarkontot står nu i företagets namn med hårdvarunycklar. Styrelsen kallar ärendet avslutat."], ["Registry lock and company-owned registrar access are in place.", "Registerlås och registraråtkomst som ägs av företaget är på plats."]),
              io(["A launch blocked", "En lansering stoppas"], ["The web team's launch next week needs new DNS records, and under the lock each change takes days. They ask for an exception before the lock has even settled.", "Webbteamets lansering nästa vecka kräver nya DNS-poster, och med låset tar varje ändring flera dagar. De ber om ett undantag innan låset ens har satt sig."], ["A product launch is blocked by the slower DNS change process.", "En lansering hindras av den långsammare processen för DNS-ändringar."], { reopen: true }),
              io(["The inventory grows", "Förteckningen växer"], ["The first pass of the inventory finds far more services tied to your domain than anyone expected. Nobody has yet agreed who keeps the list up to date.", "Den första genomgången av förteckningen hittar långt fler tjänster kopplade till er domän än någon väntat sig. Ingen har ännu bestämt vem som håller listan aktuell."], ["The service inventory is far larger than expected and has no owner.", "Förteckningen över tjänster är mycket större än väntat och saknar ägare."])
            ]),
            ir("i2", { notChosen: "A" }, ["A lighter fix", "En lättare åtgärd"], [
              io(["Another phishing email", "Ännu ett nätfiskemejl"], ["A new phishing email arrives at the registrar contact address, styled exactly like the registrar. Someone almost clicked it before checking.", "Ett nytt nätfiskemejl kommer till kontaktadressen hos registraren, utformat precis som från registraren. Någon höll på att klicka innan hen kontrollerade."], ["A new phishing attempt has targeted the registrar contact address.", "Ett nytt försök till nätfiske har riktats mot kontaktadressen hos registraren."], { reopen: true }),
              io(["The board is satisfied", "Styrelsen är nöjd"], ["The board accepts your fix and moves on to other business. Some in the room feel the matter is closed.", "Styrelsen godtar er åtgärd och går vidare till andra frågor. En del i rummet känner att ärendet är avslutat."], ["The board has accepted the fix and moved on.", "Styrelsen har godtagit åtgärden och gått vidare."]),
              io(["The old name lingers", "Det gamla namnet finns kvar"], ["IT finds another external service where the former employee is still the only administrator. Nobody knows how many more there are.", "IT hittar ännu en extern tjänst där den tidigare anställda fortfarande är enda administratör. Ingen vet hur många fler det finns."], ["The former employee is still sole admin on at least one other service.", "Den tidigare anställda är fortfarande ensam administratör för minst en annan tjänst."])
            ]),
            ir("i3", { chosen: "A" }, ["A company-owned account", "Ett konto som ägs av företaget"], [
              io(["In the company's name", "I företagets namn"], ["The registrar moves the account into the company's name within a day. It feels like the root cause has been closed.", "Registraren flyttar kontot till företagets namn inom ett dygn. Det känns som att grundorsaken är åtgärdad."], ["The registrar account is now in the company's name.", "Registrarkontot står nu i företagets namn."]),
              io(["Two owners claim it", "Två ägare gör anspråk"], ["IT and legal both want to be the named owner of the registrar account, and neither will back down.", "Både IT och juristen vill vara utsedd ägare av registrarkontot, och ingen av dem ger med sig."], ["IT and legal both claim ownership of the registrar account.", "IT och juristen gör båda anspråk på ägarskapet av registrarkontot."]),
              io(["App only", "Bara app"], ["The registrar turns out to support only app-based multi-factor login, not hardware keys.", "Det visar sig att registraren bara stöder flerfaktorsinloggning med app, inte hårdvarunycklar."], ["The registrar offers only app-based MFA, not hardware keys.", "Registraren erbjuder bara MFA via app, inte hårdvarunycklar."], { reopen: true })
            ]),
            ir("i4", { chosen: "A" }, ["The inventory at work", "Förteckningen i arbete"], [
              io(["Attacker MFA removed", "Angriparens MFA borttagen"], ["Using the inventory, the SOC removes attacker-registered MFA from most known accounts within a day.", "Med hjälp av förteckningen tar SOC bort MFA som angriparen registrerat från de flesta kända konton inom ett dygn."], ["Attacker-registered MFA was removed from most known accounts.", "MFA som angriparen registrerat har tagits bort från de flesta kända konton."]),
              io(["Payout details changed", "Utbetalningsuppgifter ändrade"], ["The inventory turns up a payment service where payout details were changed during the hijack weekend.", "Förteckningen hittar en betaltjänst där uppgifterna för utbetalning ändrades under helgen då domänen var kapad."], ["The inventory found changed payout details on a payment service.", "Förteckningen hittade ändrade utbetalningsuppgifter i en betaltjänst."], { reopen: true }),
              io(["Teams hold back", "Team håller inne"], ["Some teams are reluctant to declare the services they use, fearing they will be shut down.", "En del team drar sig för att redovisa de tjänster de använder, av rädsla för att de ska stängas."], ["Some teams are reluctant to declare services they use.", "En del team drar sig för att redovisa tjänster de använder."])
            ]),
            ir("i5", { chosen: "B" }, ["New password, new MFA", "Nytt lösenord, ny MFA"], [
              io(["Done in minutes", "Klart på några minuter"], ["The password is changed and MFA switched on within minutes. Everyone is relieved to have something done.", "Lösenordet byts och MFA slås på inom några minuter. Alla är lättade över att något är gjort."], ["The registrar account has a new password and MFA.", "Registrarkontot har nytt lösenord och MFA."]),
              io(["On one person's phone", "I en persons telefon"], ["The MFA app was set up on the network lead's personal phone. Nobody else can log in.", "MFA-appen installerades i nätverksansvarigs privata telefon. Ingen annan kan logga in."], ["Registrar MFA is tied to one person's personal phone.", "MFA för registraren är knuten till en persons privata telefon."]),
              io(["The registrar recommends more", "Registraren rekommenderar mer"], ["The registrar writes that for accounts with a recent takeover, it recommends a registry lock, and asks whether you want one.", "Registraren skriver att den för konton som nyligen kapats rekommenderar registerlås, och frågar om ni vill ha det."], ["The registrar has recommended a registry lock.", "Registraren har rekommenderat registerlås."], { reopen: true })
            ]),
            ir("i6", { chosen: "B" }, ["Seen from outside", "Sett utifrån"], [
              io(["Few ask", "Få frågar"], ["Few customers ask what you have changed. Some in the room take that as a sign the matter is closed.", "Få kunder frågar vad ni har ändrat. En del i rummet ser det som ett tecken på att saken är avslutad."], ["Few customers have asked what you changed.", "Få kunder har frågat vad ni har ändrat."]),
              io(["An auditor's question", "En revisors fråga"], ["An external auditor asks for a written description of how the domain is governed. “We added MFA” is not one.", "En extern revisor ber om en skriftlig beskrivning av hur domänen styrs. ”Vi lade till MFA” är ingen sådan."], ["An auditor has asked for a description of domain governance.", "En revisor har bett om en beskrivning av styrningen av domänen."], { reopen: true }),
              io(["Blocked attempts", "Blockerade försök"], ["The following week, new login attempts on the registrar account are blocked by MFA. It works, and someone is still trying.", "Veckan därpå blockeras nya inloggningsförsök på registrarkontot av MFA. Det fungerar, och någon försöker fortfarande."], ["New login attempts on the registrar account were blocked by MFA.", "Nya inloggningsförsök på registrarkontot blockerades av MFA."])
            ]),
            ir("i7", { chosen: "C" }, ["Choosing a new registrar", "Valet av ny registrar"], [
              io(["Round-the-clock support", "Support dygnet runt"], ["The chosen registrar offers phone support around the clock and registry lock as standard. It looks like a clear upgrade.", "Den valda registraren erbjuder telefonsupport dygnet runt och registerlås som standard. Det ser ut som en tydlig förbättring."], ["The chosen registrar offers 24/7 phone support.", "Den valda registraren erbjuder telefonsupport dygnet runt."]),
              io(["A code from the old account", "En kod från det gamla kontot"], ["The transfer needs an authorisation code from the old registrar account, which is still in the former employee's name.", "Flytten kräver en behörighetskod från det gamla registrarkontot, som fortfarande står på den tidigare anställda."], ["The transfer needs a code from the old account, still in the former employee's name.", "Flytten kräver en kod från det gamla kontot, som fortfarande står på den tidigare anställda."], { reopen: true }),
              io(["A waiting period", "En karenstid"], ["The new registrar says recent changes to the domain may block a transfer for a period. Nobody is sure how long.", "Den nya registraren säger att de senaste ändringarna av domänen kan spärra en flytt under en period. Ingen vet säkert hur länge."], ["Recent changes may block a transfer for a period.", "De senaste ändringarna kan spärra en flytt under en period."])
            ]),
            ir("i8", { chosen: "C" }, ["Announcing the move", "Att berätta om flytten"], [
              io(["Seen as decisive", "Uppfattas som handlingskraftigt"], ["Customers who hear about the move see it as decisive action. A few say so publicly.", "Kunder som hör om flytten ser den som handlingskraftig. Några säger det offentligt."], ["Customers see the move as decisive action.", "Kunderna ser flytten som handlingskraftig."]),
              io(["The old registrar answers", "Den gamla registraren svarar"], ["The old registrar states publicly that it followed its procedures and that the account lacked MFA.", "Den gamla registraren säger offentligt att den följde sina rutiner och att kontot saknade MFA."], ["The old registrar publicly stated it followed its procedures.", "Den gamla registraren har offentligt sagt att den följde sina rutiner."], { reopen: true, meters: { media: 1 } }),
              io(["An unread contract", "Ett oläst avtal"], ["The new registrar's business contract was signed quickly. Legal has not read the clauses yet.", "Den nya registrarens företagsavtal skrevs under snabbt. Juristen har inte läst villkoren än."], ["The new registrar's contract has not been reviewed by legal.", "Den nya registrarens avtal har inte granskats av juristen."])
            ])
          ],
          pushback: {
            A: [
              pb(["Every change takes a day", "Varje ändring tar en dag"], ["The web team says registry lock means every DNS change now needs a call and a day's wait. They have a launch next week that needs new records. Do you accept slower changes, or make your first exception before the lock has even settled in?", "Webbteamet säger att registerlås innebär att varje DNS-ändring nu kräver ett samtal och en dags väntan. De har en lansering nästa vecka som kräver nya poster. Accepterar ni långsammare ändringar, eller gör ni ert första undantag innan låset ens har satt sig?"]),
              pb(["An inventory without end", "En förteckning utan slut"], ["The first pass of the inventory finds over a hundred services tied to staff addresses on your domain, many bought on company cards without IT knowing. Who owns keeping that list alive next year?", "Den första genomgången hittar över hundra tjänster kopplade till personalens adresser på er domän, många köpta med företagskort utan att IT vet om det. Vem ansvarar för att hålla listan levande nästa år?"]),
              pb(["Named owners leave too", "Även utsedda ägare slutar"], ["The named owners are two people, and one is already looking for a new job. A hardware key in a drawer doesn't help if nobody knows which drawer. What stops this becoming the former-employee problem again in two years?", "De utsedda ägarna är två personer, och den ena söker redan nytt jobb. En hårdvarunyckel i en låda hjälper inte om ingen vet vilken låda. Vad hindrar det här från att bli samma problem som med den tidigare anställda om två år?"])
            ],
            B: [
              pb(["Still in their name", "Fortfarande i hens namn"], ["The registrar account is still registered to the former employee. MFA on it is MFA for someone who no longer works here. Have you fixed the cause, or only the way the attacker got in this time?", "Registrarkontot står fortfarande på den tidigare anställda. MFA på kontot är MFA för någon som inte längre arbetar här. Har ni åtgärdat orsaken, eller bara den väg angriparen tog den här gången?"]),
              pb(["The accounts still aren't yours", "Kontona är fortfarande inte era"], ["Some accounts still carry attacker-registered MFA devices and recovery addresses on other domains. A stronger registrar password doesn't touch them. Where does the cleanup sit in your plan?", "En del konton har fortfarande MFA-enheter som angriparen registrerat och återställningsadresser på andra domäner. Ett starkare lösenord hos registraren påverkar inte dem. Var i er plan finns uppstädningen?"]),
              pb(["“We added MFA”", "”Vi lade till MFA”"], ["The board asks whether this can happen again. “We added MFA” is the honest answer. Is that enough for customers who spent two days on a perfect fake of your site?", "Styrelsen frågar om det här kan hända igen. ”Vi lade till MFA” är det ärliga svaret. Räcker det för kunder som i två dagar hamnade på en perfekt kopia av er sajt?"])
            ],
            C: [
              pb(["A transfer mid-cleanup", "En flytt mitt i städningen"], ["A registrar transfer takes days and blocks some changes while it runs, just as you need to fix records left behind by the attack. Is now the moment to move the domain?", "En flytt till en annan registrar tar flera dagar och spärrar vissa ändringar medan den pågår, precis när ni behöver rätta poster som angreppet lämnat efter sig. Är det nu ni ska flytta domänen?"]),
              pb(["Same problem, new address", "Samma problem, ny adress"], ["The new registrar account will still need an owner, MFA and a recovery contact. Moving decides none of that. What actually changes, apart from the name on the invoice?", "Det nya registrarkontot kommer fortfarande att behöva en ägare, MFA och en kontakt för återställning. Flytten avgör inget av det. Vad förändras egentligen, förutom namnet på fakturan?"]),
              pb(["Blaming the registrar?", "Skyller ni på registraren?"], ["Legal points out that the registrar followed its own rules: the account was in a former employee's name without MFA. Moving looks like blaming them for your gap. What will you say when customers ask why you switched?", "Juristen påpekar att registraren följde sina egna regler: kontot stod på en tidigare anställd och saknade MFA. Flytten ser ut som att ni skyller er egen brist på dem. Vad säger ni när kunderna frågar varför ni bytte?"])
            ]
          }
        }),
        facilitator: fac(
          ["End on ownership. Most organisations don't know who holds their domain.", "Avsluta med ägarskap. De flesta organisationer vet inte vem som innehar deras domän."],
          ["Registry lock, company ownership and an inventory of dependent services.", "Registerlås, företagets ägarskap och en förteckning över beroende tjänster."],
          [["Ask: what else is registered to a person rather than the company?", "Fråga: vad mer är registrerat på en person i stället för på företaget?"]]
        )
      }
    ],

    resolution: {
      type: "partial",
      text: L([
        "The domain is recovered and locked, but cleaning up intercepted resets takes weeks and some customers move to competitors.",
        "Domänen återtas och låses, men att städa upp efter de uppfångade återställningarna tar veckor och en del kunder går över till konkurrenter."
      ])
    },

    debrief: {
      keyLessons: [
        L(["Whoever controls your DNS controls your email and every reset that uses it.", "Den som kontrollerar er DNS kontrollerar er e-post och varje återställning som använder den."]),
        L(["Check from outside; internal views can hide external attacks.", "Kontrollera utifrån; interna vyer kan dölja externa angrepp."]),
        L(["Domains and registrar accounts must be owned by the company, with strong MFA.", "Domäner och registrarkonton måste ägas av företaget, med stark MFA."]),
        L(["Have channels to customers that don't depend on your domain.", "Ha kanaler till kunderna som inte är beroende av er domän."])
      ],
      assumptionsVsReality: [
        avr(["A provider misconfiguration.", "En felkonfiguration hos leverantören."], ["A registrar account takeover.", "Ett kapat registrarkonto."], "p2"),
        avr(["Only the website.", "Bara webbplatsen."], ["Mail and password resets.", "E-post och lösenordsåterställningar."], "p3"),
        avr(["We own our domain.", "Vi äger vår domän."], ["A former employee did, on paper.", "En tidigare anställd gjorde det, på pappret."], "p4")
      ],
      strengthsToLookFor: [
        L(["Checking DNS from outside early", "Att tidigt kontrollera DNS utifrån"]),
        L(["Warning customers on independent channels", "Att varna kunderna via oberoende kanaler"]),
        L(["Locking accounts without relying on email", "Att låsa konton utan att förlita sig på e-post"])
      ],
      commonGaps: [
        L(["Waiting for Monday", "Att vänta till måndag"]),
        L(["Changing passwords while resets still go to the attacker", "Att byta lösenord medan återställningarna fortfarande går till angriparen"]),
        L(["Not knowing who owns the domain", "Att inte veta vem som äger domänen"])
      ],
      suggestedActions: [
        act(["Put the domain under registry lock with company-owned, MFA-protected registrar access.", "Sätt domänen under registerlås med registraråtkomst som ägs av företaget och skyddas med MFA."], "networkLead", "high"),
        act(["Monitor certificate transparency logs for your domains.", "Bevaka loggar för certifikattransparens för era domäner."], "socLead", "medium"),
        act(["Keep an inventory of external services tied to your domain.", "Håll en förteckning över externa tjänster som är kopplade till er domän."], "itOps", "medium"),
        act(["Prepare customer channels independent of your domain.", "Förbered kanaler till kunderna som är oberoende av er domän."], "comms", "medium")
      ]
    }
  });
})();
