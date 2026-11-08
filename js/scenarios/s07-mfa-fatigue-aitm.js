/*
 * s07-mfa-fatigue-aitm.js — "Approve, Approve, Approve" (archetype A).
 *
 * Repeated MFA prompts at night → one user approved → but the real foothold is
 * a session token stolen through an adversary-in-the-middle page, which a
 * password reset does not revoke → mailbox and files searched → internal
 * phishing from a trusted account → an OAuth app consent keeps access after
 * every reset → personal data exposure → blame versus design → the cost of
 * phishing-resistant MFA.
 */
(function () {
  "use strict";

  const BK = window.BK;
  const { L, q, ch, inj, dec, fac, act, avr, kpi, line, pb, ir, io } = BK.scenarios.h;

  BK.scenarios.register({
    id: "s07-mfa-fatigue-aitm",
    version: 1,
    category: "identity",
    archetype: "obvious-incident-hidden-secondary",
    emblem: "mfa",
    title: L(["Approve, Approve, Approve", "Godkänn, godkänn, godkänn"]),
    summary: L([
      "Dozens of sign-in prompts in the middle of the night, and finally someone taps “approve”. Resetting the password feels like the end of it. It is the beginning.",
      "Dussintals inloggningsförfrågningar mitt i natten, och till slut trycker någon på ”godkänn”. Att byta lösenordet känns som slutet på saken. Det är början."
    ]),
    learningObjectives: [
      { id: "lo1", text: L(["Contain an identity compromise beyond a password reset", "Begränsa ett identitetsintrång bortom ett lösenordsbyte"]), teaser: L(["What it takes to be sure", "Vad som krävs för att vara säker"]) },
      { id: "lo2", text: L(["Scope mailbox and file access by an attacker", "Avgränsa en angripares åtkomst till e-post och filer"]), teaser: L(["Mapping what was touched", "Att kartlägga vad som har rörts"]) },
      { id: "lo3", text: L(["Stop internal phishing spreading through trust", "Stoppa intern nätfiske som sprids genom förtroende"]), teaser: L(["How trust spreads", "Hur förtroende sprids"]) },
      { id: "lo4", text: L(["Treat users as part of the defence, not the cause", "Behandla användare som en del av försvaret, inte som orsaken"]), teaser: L(["How you see your colleagues", "Hur ni ser på era kollegor"]) }
    ],
    mitre: ["T1621", "T1557", "T1539", "T1078", "T1114", "T1213", "T1534", "T1528", "T1098"],
    frameworks: {
      nistCsf: ["PR.AA", "PR.AT", "DE.CM", "DE.AE", "RS.MA", "RS.AN", "RS.MI", "RS.CO", "ID.IM"],
      iso27001: ["A.5.16", "A.5.17", "A.5.18", "A.5.24", "A.5.26", "A.5.34", "A.6.3", "A.6.8", "A.8.5", "A.8.16"]
    },
    minStages: 4,
    maxStages: 8,
    constraints: { startWindow: "night", sectors: ["finance", "public", "education", "technology", "healthcare"] },
    actor: { types: ["criminal"], motivation: L(["Access to mailboxes and data for fraud and resale", "Åtkomst till e-post och data för bedrägerier och vidareförsäljning"]), capability: "medium" },
    variables: {
      prompts: { min: 20, max: 90 },
      phished: { min: 40, max: 1200, scaleBy: "size" },
      clickers: { min: 3, max: 60, scaleBy: "size" },
      files: { min: 100, max: 6000, step: 10, scaleBy: "size" },
      employees: { min: 80, max: 9000, step: 10, scaleBy: "size" }
    },
    roles: ["incidentCommander", "ciso", "socLead", "itOps", "cloudLead", "hr", "legal", "dpo", "comms", "ceo"],

    groundTruth: {
      rootCause: L([
        "A payroll administrator entered their password on an adversary-in-the-middle page the previous afternoon; the attacker captured a session token. At night the attacker also triggered {{num.prompts}} push prompts until one was approved, to register a new device. The session token, which a password reset does not revoke, was used to search mail and files, send internal phishing, and grant an OAuth app permanent mail access.",
        "En löneadministratör angav sitt lösenord på en nätfiskesida av typen adversary-in-the-middle eftermiddagen innan; angriparen fångade en sessionstoken. På natten utlöste angriparen dessutom {{num.prompts}} MFA-förfrågningar tills en godkändes, för att registrera en ny enhet. Sessionstoken, som inte återkallas av ett lösenordsbyte, användes för att söka i e-post och filer, skicka internt nätfiske och ge en OAuth-app permanent åtkomst till e-posten."
      ]),
      attackerTimeline: [
        { at: -600, text: L(["Payroll administrator signs in through an adversary-in-the-middle page; session token captured.", "Löneadministratören loggar in via en nätfiskesida av typen adversary-in-the-middle; sessionstoken fångas."]) },
        { at: -20, text: L(["Push prompt flood begins.", "Flödet av MFA-förfrågningar börjar."]) },
        { at: 0, text: L(["A prompt is approved; a new device is registered.", "En förfrågan godkänns; en ny enhet registreras."]) },
        { at: 30, text: L(["Mailbox and file shares searched for salary, invoice and password.", "E-post och filresurser genomsöks efter lön, faktura och lösenord."]) },
        { at: 90, text: L(["OAuth app granted mail access.", "En OAuth-app ges åtkomst till e-posten."]) },
        { at: 380, text: L(["Internal phishing sent from the trusted account.", "Internt nätfiske skickas från det betrodda kontot."]) }
      ]
    },

    hiddenFacts: [
      { id: "hf-aitm", revealStage: "p2", text: L(["The foothold is a session token stolen through an adversary-in-the-middle page; resetting the password does not revoke it.", "Fotfästet är en sessionstoken som stulits via en nätfiskesida av typen adversary-in-the-middle; ett lösenordsbyte återkallar den inte."]) },
      { id: "hf-access", revealStage: "p3", text: L(["The attacker searched the mailbox and downloaded {{num.files}} files from shared folders.", "Angriparen sökte i e-posten och laddade ner {{num.files}} filer från delade mappar."]) },
      { id: "hf-spread", revealStage: "p4", text: L(["{{num.clickers}} colleagues entered credentials on the internal phishing page.", "{{num.clickers}} kollegor angav sina inloggningsuppgifter på den interna nätfiskesidan."]) },
      { id: "hf-oauth", revealStage: "p5", text: L(["An OAuth app with permanent mail access was granted consent and survives password resets.", "En OAuth-app med permanent åtkomst till e-posten har fått samtycke och överlever lösenordsbyten."]) }
    ],

    stages: [
      {
        id: "p1",
        mandatory: true,
        clock: 0,
        title: L(["Prompts in the night", "Förfrågningar mitt i natten"]),
        narrative: L([
          "{{time.T+0|day|cap}}, {{time.T+0|clock}}. The security on-call phone rings in the middle of the night. A payroll administrator's account received {{num.prompts}} sign-in prompts in twenty minutes, and the last one was approved.\n\nThe administrator is awake now, embarrassed, and says the phone would not stop buzzing. Somebody abroad is signed in to an account that can see every salary in the company. It is still dark, and most of the team is asleep.",
          "{{time.T+0|day|cap}}, klockan {{time.T+0|clock}}. Säkerhetsjourens telefon ringer mitt i natten. En lönehandläggares konto fick {{num.prompts}} inloggningsförfrågningar på tjugo minuter, och den sista godkändes.\n\nHandläggaren är vaken nu, generad, och säger att telefonen inte slutade surra. Någon utomlands är inloggad på ett konto som kan se varje lön i företaget. Det är fortfarande mörkt, och större delen av teamet sover."
        ]),
        injects: [
          inj("i1-1", 0, "siemAlert", "siem", "high", "confirmed", [
            "{{num.prompts}} MFA push requests to one user in 20 minutes; the last approved. Successful sign-in from {{asset.attackerIp}} in another country, followed by a new authentication device being registered.",
            "{{num.prompts}} MFA-förfrågningar till en användare på 20 minuter; den sista godkänd. Lyckad inloggning från {{asset.attackerIp}} i ett annat land, följt av att en ny autentiseringsenhet registrerades."
          ], { headline: ["MFA fatigue pattern", "Mönster för MFA-trötthet"], tests: ["lo1"] }),
          inj("i1-2", 15, "sms", "employee", "medium", "confirmed", [
            "The administrator replies to the on-call text: “Sorry, my phone kept buzzing and I pressed yes to make it stop. Is something wrong?”",
            "Administratören svarar på jourens sms: ”Förlåt, telefonen slutade inte surra och jag tryckte ja för att få tyst på den. Är något fel?”"
          ], {
            tests: ["lo4"],
            meta: {
              thread: [
                { side: "out", name: L(["On call", "Jouren"]), text: L(["Your account approved 40 sign-in prompts in ten minutes. Was that you?", "Ditt konto har godkänt 40 inloggningsförfrågningar på tio minuter. Var det du?"]) },
                { side: "in", text: L(["Sorry, my phone kept buzzing and I pressed yes to make it stop. Is something wrong?", "Förlåt, telefonen slutade inte surra och jag tryckte ja för att få tyst på den. Är något fel?"]) }
              ]
            }
          })
        ],
        charts: [{
          id: "c1-prompts", type: "line", markers: "injects",
          title: L(["MFA prompts per minute", "MFA-förfrågningar per minut"]), unit: L(["prompts", "förfrågningar"]),
          data: line(["Prompts", "Förfrågningar"], -40, 10, 2, (x, ctx) => (x < -20 || x > 0 ? 0 : (ctx.vars.prompts / 10) * (0.6 + ctx.rng.float(0, 0.8))))
        }],
        questions: {
          technical: [
            q("What do you do to the account right now, at night?", "Vad gör ni med kontot just nu, mitt i natten?", ["socLead", "itOps"]),
            q("What can the attacker do with a newly registered device?", "Vad kan angriparen göra med en nyregistrerad enhet?", ["socLead", "cloudLead"]),
            q("Is a password reset enough?", "Räcker det med ett nytt lösenord?", ["ciso", "socLead"])
          ],
          executive: [
            q("Who can authorise disabling an account at night?", "Vem kan godkänna att ett konto spärras nattetid?", ["incidentCommander", "ciso"]),
            q("How do you respond to the user who approved the prompt?", "Hur bemöter ni användaren som godkände förfrågan?", ["hr", "ciso"]),
            q("Does anyone need to be woken up?", "Behöver någon väckas?", ["incidentCommander"])
          ]
        },
        challenges: [ch("Payroll runs tomorrow and this account is needed for it.", "Lönekörningen görs i morgon och det här kontot behövs för den.")],
        decision: dec("d1", "incidentCommander", ["What do you do with the account tonight?", "Vad gör ni med kontot i natt?"], [
          ["Disable it, revoke all sessions, remove the new device and reset the password.", "Spärra det, återkalla alla sessioner, ta bort den nya enheten och byt lösenord."],
          ["Reset the password and remove the new device; keep the account active for payroll.", "Byt lösenord och ta bort den nya enheten; låt kontot vara aktivt för lönekörningen."],
          ["Keep the account running for tonight's payroll run, tell the user to deny every prompt, and reset it at 06:00.", "Låt kontot vara igång för nattens lönekörning, be användaren neka varje förfrågan och återställ det klockan 06.00."]
        ], {
          knowns: [["A prompt was approved and a new device registered.", "En förfrågan godkändes och en ny enhet registrerades."]],
          uncertainties: [["How the attacker got the password in the first place.", "Hur angriparen fick tag på lösenordet från början."]],
          tradeoffs: {
            operational: ["Disabling the account may delay payroll.", "Att spärra kontot kan försena lönekörningen."],
            security: ["A reset alone may not end an active session.", "Ett nytt lösenord räcker kanske inte för att avsluta en aktiv session."],
            legal: ["Payroll data is personal data.", "Lönedata är personuppgifter."],
            reputational: ["Late salaries are visible to every employee.", "Försenade löner märks för varje anställd."]
          },
          evaluation: [["Revokes sessions, not just the password", "Återkallar sessioner, inte bara lösenordet"], ["Thanks the user for reporting", "Tackar användaren för rapporteringen"]],
          pushback: {
            A: [
              pb(["Payroll will not run", "Lönekörningen går inte"], ["Finance's duty manager calls back: the payroll batch runs under this account, and with it disabled, every employee may be paid late. They ask you to switch it back on for one hour, under supervision. Do you hold the line, or let the run through on an account someone abroad just used?", "Ekonomis jourhavande ringer tillbaka: lönekörningen går under det här kontot, och när det är spärrat kan varje anställd få lönen sent. Hen ber er slå på det i en timme, under uppsikt. Står ni fast, eller släpper ni igenom körningen på ett konto som någon utomlands nyss använde?"]),
              pb(["Who signed off?", "Vem godkände?"], ["The payroll administrator's manager is woken by the user's texts and is furious: nobody asked before a payroll account was locked in the middle of a pay cycle. Who in your organisation has the authority to do this at night, and can you show where that is written?", "Löneadministratörens chef väcks av användarens sms och är upprörd: ingen frågade innan ett lönekonto spärrades mitt i en lönecykel. Vem i er organisation har mandat att göra det här nattetid, och kan ni visa var det står?"]),
              pb(["No safe way back", "Ingen säker väg tillbaka"], ["With the device removed and the password reset, the user now has no working sign-in method at all. The service desk can only verify identity in person, during office hours. How do you hand the account back safely, and how do you know it is really the user asking for it?", "När enheten är borttagen och lösenordet bytt har användaren inte längre något sätt att logga in. Servicedesken kan bara kontrollera identitet på plats, under kontorstid. Hur lämnar ni tillbaka kontot på ett säkert sätt, och hur vet ni att det verkligen är användaren som ber om det?"])
            ],
            B: [
              pb(["Does a reset end it?", "Avslutar ett byte det?"], ["The SOC analyst asks a simple question: does a password reset end a session that is already open? Nobody on call can answer with certainty. Do you keep an account that can see every salary active on an assumption, or revoke the sessions too and risk payroll?", "SOC-analytikern ställer en enkel fråga: avslutar ett lösenordsbyte en session som redan är öppen? Ingen i jouren kan svara säkert. Låter ni ett konto som ser varje lön vara aktivt på ett antagande, eller återkallar ni sessionerna också och riskerar lönekörningen?"]),
              pb(["The data protection officer objects", "Dataskyddsombudet invänder"], ["Reached by phone, the data protection officer asks why an account with access to every salary stays open after a confirmed sign-in from abroad. If anything more is read before morning, how will you explain that payroll convenience outweighed it?", "Dataskyddsombudet nås på telefon och frågar varför ett konto med åtkomst till alla löner hålls öppet efter en bekräftad inloggning från utlandet. Om något mer läses före morgonen, hur förklarar ni att det var viktigare att lönen gick smidigt?"]),
              pb(["Enrolling again at night", "Ny registrering mitt i natten"], ["To run payroll, the user must now register a new device, at night, through the same kind of push prompt that was just abused. Nobody can see the user. Who confirms that the person enrolling is really them, and not whoever approved themselves in an hour ago?", "För att kunna köra lönen måste användaren nu registrera en ny enhet, mitt i natten, via samma sorts förfrågan som nyss missbrukades. Ingen ser användaren. Vem bekräftar att det verkligen är hen som registrerar sig, och inte den som släppte in sig själv för en timme sedan?"])
            ],
            C: [
              pb(["They no longer need prompts", "De behöver inga förfrågningar längre"], ["The SOC points out that the attacker already has a registered device of their own. It signs in without asking the user anything. What exactly does telling the user to deny every prompt protect against, and is it worth the hours until the reset?", "SOC påpekar att angriparen redan har en egen registrerad enhet. Den loggar in utan att fråga användaren om något. Vad exakt skyddar det mot att be användaren neka varje förfrågan, och är det värt timmarna fram till bytet?"]),
              pb(["One tired person on guard", "En trött person på vakt"], ["The user texts again: the phone keeps buzzing, they are exhausted and have to work in the morning. They ask whether they can switch the phone off. Do you really make the person who approved one prompt by mistake your only line of defence until morning?", "Användaren sms:ar igen: telefonen surrar fortfarande, hen är utmattad och ska jobba i morgon. Hen undrar om telefonen får stängas av. Gör ni verkligen den person som godkände en förfrågan av misstag till ert enda försvar fram till morgonen?"]),
              pb(["Who owns the open hours?", "Vem äger de öppna timmarna?"], ["Until the reset, someone abroad can see every salary and bank account number in the company. Your incident log will show you knew and chose to wait. Who signs off on that exposure window, by name, and would they sign it again if asked tomorrow?", "Fram till bytet kan någon utomlands se varje lön och kontonummer i företaget. Er incidentlogg kommer att visa att ni visste och valde att vänta. Vem står för det fönstret, med namn, och skulle hen skriva under igen om frågan kom i morgon?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["The account is locked", "Kontot är spärrat"], [
              io(["The sign-ins stop", "Inloggningarna upphör"], ["The foreign sign-ins stop the moment the account is disabled, and the SOC sees nothing more on it for the rest of the hour. Someone on the call suggests everyone can go back to bed.", "De utländska inloggningarna upphör i samma stund som kontot spärras, och SOC ser ingenting mer på det under resten av timmen. Någon i samtalet föreslår att alla kan gå och lägga sig igen."], ["No further sign-ins were seen in the first hour after the lockout.", "Inga fler inloggningar syntes under första timmen efter spärren."]),
              io(["Finance demands it back", "Ekonomi kräver det tillbaka"], ["The payroll batch cannot start without the account. Finance's duty manager escalates to the CFO, who calls and asks you to switch it back on now, or explain to every employee why salaries will be late.", "Lönekörningen kan inte starta utan kontot. Ekonomis jourhavande eskalerar till ekonomichefen, som ringer och ber er slå på det igen nu, eller förklara för varje anställd varför lönerna blir sena."], ["The CFO has demanded that the payroll account be switched back on.", "Ekonomichefen har krävt att lönekontot slås på igen."], { reopen: true }),
              io(["Removal still pending", "Borttagningen väntar"], ["The admin console shows the removal of the new device as “pending”. Nobody on call knows whether that means it is already gone or still able to sign in.", "Administrationskonsolen visar borttagningen av den nya enheten som ”väntande”. Ingen i jouren vet om det betyder att den redan är borta eller fortfarande kan logga in."], ["The device removal showed as pending; nobody confirmed it took effect.", "Borttagningen av enheten visades som väntande; ingen bekräftade att den slog igenom."])
            ]),
            ir("i2", { notChosen: "A" }, ["The account stays open", "Kontot förblir öppet"], [
              io(["A quiet night", "En lugn natt"], ["No new prompts arrive and no new device appears. The payroll run starts on time, and the on-call team writes “contained” in the log.", "Inga nya förfrågningar kommer och ingen ny enhet dyker upp. Lönekörningen startar i tid, och jouren skriver ”begränsat” i loggen."], ["The night log says “contained”; the payroll run started on time.", "Nattens logg säger ”begränsat”; lönekörningen startade i tid."]),
              io(["The DPO objects", "Dataskyddsombudet invänder"], ["The data protection officer hears that an account with access to every salary is still active after a confirmed foreign sign-in, and demands in writing that it is locked now, payroll or not.", "Dataskyddsombudet får höra att ett konto med åtkomst till varje lön fortfarande är aktivt efter en bekräftad utländsk inloggning, och kräver skriftligt att det spärras nu, lönekörning eller inte."], ["The data protection officer has objected in writing to keeping the account open.", "Dataskyddsombudet har skriftligt invänt mot att kontot hålls öppet."], { reopen: true }),
              io(["Traffic from abroad", "Trafik från utlandet"], ["Twenty minutes after your change, the SOC still sees traffic from abroad on the account. It could be a connection that has not timed out yet, or something else. Nobody can say which.", "Tjugo minuter efter er ändring ser SOC fortfarande trafik från utlandet på kontot. Det kan vara en anslutning som inte har löpt ut ännu, eller något annat. Ingen kan säga vilket."], ["Foreign traffic was seen on the account after the change; the cause is unclear.", "Utländsk trafik syntes på kontot efter ändringen; orsaken är oklar."])
            ]),
            ir("i3", { chosen: "A" }, ["The user is locked out", "Användaren är utelåst"], [
              io(["A check for the morning", "En kontroll till morgonen"], ["The service desk agrees to verify the administrator by video call with their manager in the morning, then hand the account back. Everyone on call agrees it sounds watertight.", "Servicedesken kommer överens om att kontrollera administratörens identitet via videosamtal med chefen på morgonen och sedan lämna tillbaka kontot. Alla i jouren tycker att det låter vattentätt."], ["A video identity check with the manager is planned for the morning.", "En identitetskontroll via video med chefen är planerad till morgonen."]),
              io(["A caller asks to unlock", "Någon ringer och vill låsa upp"], ["The service desk gets a call from someone saying they are the payroll administrator and need a temporary code to finish payroll. The voice sounds tired, and the agent cannot tell whether it is really them.", "Servicedesken får ett samtal från någon som säger sig vara löneadministratören och behöver en tillfällig kod för att slutföra lönen. Rösten låter trött, och handläggaren kan inte avgöra om det verkligen är hen."], ["An unverified caller asked the service desk to unlock the account.", "En oidentifierad person har bett servicedesken låsa upp kontot."]),
              io(["“Am I being fired?”", "”Får jag sparken?”"], ["The administrator texts the on-call phone asking whether being locked out means they are in trouble. Nobody from HR is reachable at this hour to answer.", "Administratören sms:ar jourtelefonen och frågar om utelåsningen betyder att hen är i trubbel. Ingen från HR går att nå vid den här tiden för att svara."], ["The user believes the lockout is a punishment.", "Användaren tror att spärren är ett straff."])
            ]),
            ir("i4", { chosen: "A" }, ["Revoking everything", "Allt återkallas"], [
              io(["A clean audit trail", "Ett rent spår i loggen"], ["The revocation log lists every closed session with a timestamp. The CISO says it will look very good in any later review.", "Loggen över återkallelsen visar varje stängd session med tidsstämpel. CISO säger att det kommer att se mycket bra ut vid en senare granskning."], ["Every revoked session was logged with a timestamp.", "Varje återkallad session loggades med tidsstämpel."]),
              io(["The bank rejects the file", "Banken avvisar filen"], ["The payroll file prepared for the bank was signed with the disabled account. The bank's system now rejects it, and nobody on call knows how to sign it under another name.", "Lönefilen som förberetts för banken var signerad med det spärrade kontot. Bankens system avvisar den nu, och ingen i jouren vet hur den kan signeras i någon annans namn."], ["The bank rejects the payroll file signed by the disabled account.", "Banken avvisar lönefilen som signerades med det spärrade kontot."], { reopen: true }),
              io(["Up to an hour", "Upp till en timme"], ["The identity provider's support line says a full revocation can take up to an hour to reach every application. Which applications are slowest, they cannot say.", "Identitetsleverantörens support säger att en fullständig återkallelse kan ta upp till en timme att nå alla applikationer. Vilka som är långsammast kan de inte säga."], ["Revocation may take up to an hour to reach every application.", "Återkallelsen kan ta upp till en timme att nå alla applikationer."])
            ]),
            ir("i5", { chosen: "B" }, ["The new password", "Det nya lösenordet"], [
              io(["Sent by text", "Skickat per sms"], ["The service desk sends the new password by text message to the administrator's phone, the same phone that has been buzzing all night. Nobody checked who else can read those messages.", "Servicedesken skickar det nya lösenordet per sms till administratörens telefon, samma telefon som har surrat hela natten. Ingen har kontrollerat vem mer som kan läsa de meddelandena."], ["The new password was sent by text to the user's phone.", "Det nya lösenordet skickades per sms till användarens telefon."]),
              io(["Two people know it", "Två personer vet det"], ["Finance's duty manager asks to be given the new password as well, in case the administrator falls asleep before payroll finishes. The on-call team agrees.", "Ekonomis jourhavande ber att också få det nya lösenordet, ifall administratören somnar innan lönekörningen är klar. Jouren går med på det."], ["Finance's duty manager also knows the new password.", "Ekonomis jourhavande känner också till det nya lösenordet."]),
              io(["The old password works", "Det gamla lösenordet fungerar"], ["A payroll application caches sign-ins and still accepts the old password for a while after the reset. Nobody knows how long, or which other applications behave the same way.", "En löneapplikation sparar inloggningar och godtar fortfarande det gamla lösenordet en tid efter bytet. Ingen vet hur länge, eller vilka andra applikationer som beter sig likadant."], ["A payroll application accepted the old password after the reset.", "En löneapplikation godtog det gamla lösenordet efter bytet."], { reopen: true })
            ]),
            ir("i6", { chosen: "B" }, ["Who watches the account?", "Vem bevakar kontot?"], [
              io(["Half-hourly all clear", "Klart besked varje halvtimme"], ["An analyst is assigned to watch the account and reports “no new sign-ins” every half hour. The room relaxes with each message.", "En analytiker får i uppdrag att bevaka kontot och rapporterar ”inga nya inloggningar” varje halvtimme. Rummet slappnar av för varje meddelande."], ["The analyst reported no new sign-ins through the night.", "Analytikern rapporterade inga nya inloggningar under natten."]),
              io(["Pulled away", "Bortkallad"], ["The only analyst on call is pulled away to an unrelated outage alarm. For most of the night, nobody watches the account at all.", "Den enda analytikern i jouren kallas bort till ett larm om ett orelaterat avbrott. Under större delen av natten bevakar ingen kontot alls."], ["Nobody watched the account for most of the night.", "Ingen bevakade kontot under större delen av natten."], { reopen: true }),
              io(["Finance will check totals", "Ekonomi kontrollerar summorna"], ["Finance's duty manager offers to check the payroll totals in the morning and flag anything odd. It is a check of amounts, not of who looked at what.", "Ekonomis jourhavande erbjuder sig att kontrollera lönesummorna på morgonen och flagga för allt konstigt. Det är en kontroll av belopp, inte av vem som tittade på vad."], ["Finance will check payroll totals in the morning.", "Ekonomi kontrollerar lönesummorna på morgonen."])
            ]),
            ir("i7", { chosen: "C" }, ["The phone goes quiet", "Telefonen tystnar"], [
              io(["No more prompts", "Inga fler förfrågningar"], ["The prompts stop entirely soon after the decision. The administrator reports a quiet phone, thanks you and goes back to sleep.", "Förfrågningarna upphör helt strax efter beslutet. Administratören rapporterar att telefonen är tyst, tackar och lägger sig igen."], ["No further prompts reached the user after the decision.", "Inga fler förfrågningar nådde användaren efter beslutet."]),
              io(["A different prompt", "En annan sorts förfrågan"], ["The administrator gets a new kind of prompt asking them to type in a code. It looks official, and they ask whether this one is safe to approve. Nobody on call can say where it comes from.", "Administratören får en ny sorts förfrågan som ber hen skriva in en kod. Den ser officiell ut, och hen frågar om den här är säker att godkänna. Ingen i jouren kan säga var den kommer ifrån."], ["The user received a different kind of prompt of unclear origin.", "Användaren fick en annan sorts förfrågan med oklart ursprung."]),
              io(["A useful screenshot", "En användbar skärmbild"], ["Before going to bed, the administrator sends a screenshot of the approved prompt. It shows a location abroad and a device name the SOC can search for.", "Innan hen lägger sig skickar administratören en skärmbild av den godkända förfrågan. Den visar en plats utomlands och ett enhetsnamn som SOC kan söka på."], ["The user's screenshot shows the prompt's location and device name.", "Användarens skärmbild visar förfrågans plats och enhetsnamn."])
            ]),
            ir("i8", { chosen: "C" }, ["The reset at dawn", "Bytet i gryningen"], [
              io(["Nobody owned it", "Ingen ägde det"], ["The night team hands over without mentioning the planned reset, and the morning shift only finds it in the log. The reset happens, but well after the agreed time.", "Nattjouren lämnar över utan att nämna det planerade bytet, och morgonskiftet hittar det först i loggen. Bytet görs, men långt efter den överenskomna tiden."], ["The scheduled reset happened late; nobody owned the handover.", "Det planerade bytet gjordes sent; ingen ägde överlämningen."]),
              io(["Payroll still running", "Lönekörningen pågår"], ["At reset time the payroll batch is still running on the account. Finance asks for two more hours: a reset now would stop the run halfway.", "När det är dags för bytet pågår lönekörningen fortfarande på kontot. Ekonomi ber om två timmar till: ett byte nu skulle stoppa körningen halvvägs."], ["Finance has asked to postpone the reset until payroll finishes.", "Ekonomi har bett om att bytet skjuts upp tills lönekörningen är klar."], { reopen: true }),
              io(["The insurer asks", "Försäkringsbolaget frågar"], ["Your cyber insurer's hotline, notified overnight, asks in writing why a compromised account was knowingly left active for hours.", "Cyberförsäkringens jourlinje, som kontaktades under natten, frågar skriftligt varför ett kapat konto medvetet lämnades aktivt i flera timmar."], ["The insurer has asked in writing why the account was left active.", "Försäkringsbolaget har skriftligt frågat varför kontot lämnades aktivt."])
            ])
          ]
        }),
        facilitator: fac(
          ["Many groups stop at the password reset. Note whether anyone mentions sessions and tokens.", "Många grupper stannar vid lösenordsbytet. Notera om någon nämner sessioner och token."],
          ["All sessions revoked, the rogue device removed and the account locked until morning, with a plan for payroll.", "Alla sessioner återkallade, den okända enheten borttagen och kontot låst till morgonen, med en plan för lönekörningen."],
          [["Ask: what exactly does a password reset invalidate?", "Fråga: vad exakt blir ogiltigt vid ett lösenordsbyte?"]]
        )
      },
      {
        id: "p2",
        mandatory: true,
        clock: 240,
        title: L(["The prompts were a distraction", "Förfrågningarna var en avledning"]),
        twist: L(["The attacker was already in through a stolen session token — the prompts were only to add a device.", "Angriparen var redan inne via en stulen sessionstoken – förfrågningarna var bara till för att lägga till en enhet."]),
        twistKind: "cause",
        branches: [
          { when: { decision: "d1", option: "A" }, narrativeAppend: { en: "Because the account was disabled, the payroll run that depended on it failed at 05:00, and finance asks who switched it off.", sv: "Eftersom kontot stängdes av misslyckades lönekörningen som var beroende av det klockan 05.00, och ekonomi frågar vem som stängde av det." } }
        ],
        assumptionChallenged: L(["The approved prompt was how the attacker got in.", "Den godkända förfrågan var vägen in för angriparen."]),
        reveals: ["hf-aitm"],
        narrative: L([
          "{{time.T+240|clock}}. The password was reset overnight and the attacker's sign-in was blocked. Most of the team believes the incident is over.\n\nThe morning shift reviews the sign-in logs from the previous day, to write up the night's events. They scroll back further than anyone did in the night, and stop at something that happened hours before the first prompt.",
          "Klockan {{time.T+240|clock}}. Lösenordet byttes under natten och angriparens inloggning blockerades. De flesta i teamet tror att incidenten är över.\n\nMorgonskiftet går igenom inloggningsloggarna från föregående dag för att skriva ihop nattens händelser. De bläddrar längre bakåt än någon gjorde under natten, och stannar vid något som hände timmar före den första förfrågan."
        ]),
        injects: [
          inj("i2-1", 240, "authLog", "siem", "critical", "confirmed", [
            "Yesterday at {{time.T-600|clock}} the user signed in through a page hosted on {{asset.phishDomain}} that relayed the real login. From then on, a second session from {{asset.attackerIp2}} used the same token — before any of the night's prompts.",
            "I går klockan {{time.T-600|clock}} loggade användaren in via en sida på {{asset.phishDomain}} som förmedlade den riktiga inloggningen. Därefter använde en andra session från {{asset.attackerIp2}} samma token – före alla nattens förfrågningar."
          ], { headline: ["Session token replayed", "Sessionstoken återanvänd"], reveals: ["hf-aitm"], tests: ["lo1"] }),
          inj("i2-2", 260, "email", "employee", "low", "confirmed", [
            "The user forwards the email they clicked yesterday: a “shared payroll document” with a sign-in page that looked exactly like yours.",
            "Användaren vidarebefordrar mejlet hen klickade på i går: ett ”delat lönedokument” med en inloggningssida som såg exakt ut som er."
          ], { optional: true, tests: ["lo4"] })
        ],
        questions: {
          technical: [
            q("Which tokens and sessions must be revoked, and how do you confirm they are gone?", "Vilka token och sessioner måste återkallas, och hur bekräftar ni att de är borta?", ["cloudLead", "socLead"]),
            q("Who else received the same phishing email?", "Vilka fler fick samma nätfiskemejl?", ["socLead"]),
            q("Did last night's action actually cut off the attacker?", "Stängde nattens åtgärd verkligen ute angriparen?", ["socLead"], "d1")
          ],
          executive: [
            q("Does this change how you see the user's “mistake”?", "Ändrar det här hur ni ser på användarens ”misstag”?", ["hr", "ciso"]),
            q("Do you warn all staff about the phishing email now?", "Varnar ni all personal för nätfiskemejlet nu?", ["comms", "ciso"]),
            q("Would you choose differently last night, knowing this?", "Skulle ni ha valt annorlunda i natt, med den här vetskapen?", ["incidentCommander"], "d1")
          ]
        },
        challenges: [ch("MFA was on and working — and it did not stop this.", "MFA var påslaget och fungerade – och det stoppade inte det här.")],
        decision: dec("d2", "ciso", ["How do you contain the token theft?", "Hur begränsar ni tokenstölden?"], [
          ["Revoke all sessions for the user, block the phishing domain and hunt for other victims of the same email.", "Återkalla alla användarens sessioner, blockera nätfiskedomänen och sök efter fler offer för samma mejl."],
          ["Revoke the user's sessions only.", "Återkalla endast användarens sessioner."],
          ["Block the phishing domain and wait for more signs.", "Blockera nätfiskedomänen och invänta fler tecken."]
        ], {
          knowns: [["The token was replayed from another address.", "Token återanvändes från en annan adress."]],
          uncertainties: [["Who else entered credentials on the page.", "Vilka fler som angav inloggningsuppgifter på sidan."]],
          tradeoffs: {
            operational: ["Mass session revocation logs everyone out.", "Massåterkallelse av sessioner loggar ut alla."],
            security: ["Narrow action misses other victims.", "En snäv åtgärd missar andra offer."],
            legal: ["Unknown scope makes notification harder.", "En okänd omfattning gör anmälan svårare."],
            reputational: ["A second victim tomorrow undermines today's response.", "Ett andra offer i morgon undergräver dagens hantering."]
          },
          evaluation: [["Hunts for other recipients of the same lure", "Söker efter andra mottagare av samma bete"]],
          pushback: {
            A: [
              pb(["The hunt costs the morning", "Sökningen kostar förmiddagen"], ["Hunting for every recipient means the mail team searching all mailboxes and the sign-in logs of everyone who got the lure. Two people have to drop planned work all morning, on payroll day. Whose work stops, and for how long are you willing to keep looking?", "Att leta upp varje mottagare innebär att e-postteamet söker i alla brevlådor och i inloggningsloggarna för alla som fick betet. Två personer måste lägga undan planerat arbete hela förmiddagen, på lönedagen. Vems arbete stannar, och hur länge är ni beredda att fortsätta leta?"]),
              pb(["Signed out again", "Utloggad igen"], ["Revoking all sessions signs the payroll administrator out of everything, for the second time in a few hours, in the middle of fixing the night's payroll. Finance asks whether the user is being punished. How do you explain it, and do you hold off until payroll is done?", "Att återkalla alla sessioner loggar ut löneadministratören från allt, för andra gången på några timmar, mitt i arbetet med att rätta nattens lönekörning. Ekonomi undrar om användaren straffas. Hur förklarar ni det, och väntar ni tills lönen är klar?"]),
              pb(["One domain of many", "En domän av många"], ["Your threat intelligence contact notes that relay kits like this one usually move to a new domain within a day. You have blocked one name. Does the block give you real protection, or a feeling of closure that stops you looking further?", "Er kontakt inom hotunderrättelser påpekar att den här sortens förmedlingssidor brukar flytta till en ny domän inom ett dygn. Ni har blockerat ett namn. Ger blockeringen ett verkligt skydd, eller en känsla av att vara klara som gör att ni slutar leta?"])
            ],
            B: [
              pb(["Same email, next desk", "Samma mejl, nästa skrivbord"], ["The user mentions that a payroll colleague got the same “shared payroll document” email yesterday and asked whether it was real. You have only revoked one person's sessions. Do you still limit the action to one account?", "Användaren nämner att en kollega på lön fick samma mejl om ett ”delat lönedokument” i går och frågade om det var äkta. Ni har bara återkallat en persons sessioner. Begränsar ni fortfarande åtgärden till ett konto?"]),
              pb(["The page is still open", "Sidan är fortfarande öppen"], ["The phishing domain is still reachable from your network. Anyone who opens the same email today lands on the same relay page and loses their session the same way. Why leave it open, and who answers for the next victim?", "Nätfiskedomänen går fortfarande att nå från ert nät. Den som öppnar samma mejl i dag hamnar på samma förmedlande sida och förlorar sin session på samma sätt. Varför låta den vara öppen, och vem står till svars för nästa offer?"]),
              pb(["One person in the report", "En person i rapporten"], ["Management reads your summary: MFA was bypassed by a relay page, and the response was to sign out one employee. The CEO asks whether anyone looked further. What do you answer, and does a one-account action still feel proportionate?", "Ledningen läser er sammanfattning: MFA kringgicks via en förmedlande sida, och åtgärden var att logga ut en anställd. Vd frågar om någon har tittat vidare. Vad svarar ni, och känns en åtgärd för ett enda konto fortfarande rimlig?"])
            ],
            C: [
              pb(["The stolen session lives on", "Den stulna sessionen lever vidare"], ["Blocking the domain stops new victims, but the session already replayed from another address is untouched. Nothing on your list ends it. What signs are you waiting for that the logs have not already shown you?", "Att blockera domänen stoppar nya offer, men sessionen som redan återanvänts från en annan adress är orörd. Inget i er åtgärd avslutar den. Vilka tecken väntar ni på som loggarna inte redan har visat?"]),
              pb(["Is it safe to log in?", "Är det säkert att logga in?"], ["The payroll administrator asks whether it is safe to sign in and finish today's payroll. The session that was stolen has not been revoked. What do you tell them, and would you sign in to that account yourself?", "Löneadministratören frågar om det är säkert att logga in och slutföra dagens lönekörning. Sessionen som stals har inte återkallats. Vad säger ni till hen, och skulle ni själva logga in på det kontot?"]),
              pb(["Signs you will not see", "Tecken ni inte ser"], ["The SOC warns that a replayed token looks like an ordinary sign-in: right user, right password, MFA already satisfied. There may be no new sign to wait for. How will you know when to act, and what is the cost if you never do?", "SOC varnar för att en återanvänd token ser ut som en vanlig inloggning: rätt användare, rätt lösenord, MFA redan godkänd. Det kanske inte kommer några nya tecken att vänta på. Hur vet ni när ni ska agera, och vad kostar det om ni aldrig gör det?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["The hunt for other victims", "Jakten på fler offer"], [
              io(["Nobody else", "Ingen annan"], ["The first pass through the mail and sign-in logs finds nobody else who entered credentials on yesterday's page. The CISO calls it good news, and the hunt team is stood down for the morning.", "Den första genomgången av e-post- och inloggningsloggarna hittar ingen annan som angav sina uppgifter på gårdagens sida. CISO kallar det goda nyheter, och sökteamet avlöses för förmiddagen."], ["The first hunt found no other victims of yesterday's lure.", "Den första sökningen hittade inga fler offer för gårdagens bete."]),
              io(["The block hits a supplier", "Blockeringen träffar en leverantör"], ["The phishing domain sat on a shared hosting service, and your block also cut off the portal of the payroll provider. Finance cannot submit next month's changes, and wants the block lifted.", "Nätfiskedomänen låg hos en delad webbhotellstjänst, och er blockering stängde även ute lönetjänstleverantörens portal. Ekonomi kan inte skicka in nästa månads ändringar och vill att blockeringen hävs."], ["The domain block also cut off the payroll provider's portal.", "Domänblockeringen stängde även ute lönetjänstleverantörens portal."], { reopen: true }),
              io(["One recipient on leave", "En mottagare är ledig"], ["The hunt finds three more people who received the same email. Two say they never clicked. The third is on leave abroad and does not answer.", "Sökningen hittar tre personer till som fick samma mejl. Två säger att de aldrig klickade. Den tredje är ledig utomlands och svarar inte."], ["One other recipient of the lure is on leave and could not be reached.", "En annan mottagare av betet är ledig och har inte gått att nå."])
            ]),
            ir("i2", { notChosen: "A" }, ["Nobody looked further", "Ingen letade vidare"], [
              io(["Silence", "Tystnad"], ["Hours pass with no new alerts. Management takes the silence as proof that the threat ended with the user's sessions.", "Timmar går utan nya larm. Ledningen tar tystnaden som bevis på att hotet upphörde med användarens sessioner."], ["No new alerts came in the hours after the decision.", "Inga nya larm kom under timmarna efter beslutet."]),
              io(["Dozens of mailboxes", "Dussintals brevlådor"], ["A quick search by a curious analyst shows the same lure reached dozens of mailboxes yesterday. Nobody has checked who signed in. The CISO wants to know why that was not part of the plan.", "En snabb sökning av en nyfiken analytiker visar att samma bete nådde dussintals brevlådor i går. Ingen har kontrollerat vilka som loggade in. CISO vill veta varför det inte ingick i planen."], ["The lure reached dozens of mailboxes; nobody has checked who signed in.", "Betet nådde dussintals brevlådor; ingen har kontrollerat vilka som loggade in."], { reopen: true }),
              io(["A colleague asks", "En kollega frågar"], ["An employee forwards the same “shared payroll document” email to the service desk, asking if it is genuine. They opened it yesterday, but cannot remember whether they signed in.", "En anställd vidarebefordrar samma mejl om ett ”delat lönedokument” till servicedesken och frågar om det är äkta. Hen öppnade det i går men minns inte om hen loggade in."], ["Another employee opened the lure yesterday; whether they signed in is unknown.", "En annan anställd öppnade betet i går; om hen loggade in är okänt."])
            ]),
            ir("i3", { chosen: "A" }, ["Searching the mailboxes", "Sökningen i brevlådorna"], [
              io(["A narrow approval", "Ett snävt godkännande"], ["The data protection officer approves the search, limited to the lure's sender and subject line. The hunt goes ahead within those limits.", "Dataskyddsombudet godkänner sökningen, begränsad till betets avsändare och ämnesrad. Sökningen genomförs inom de ramarna."], ["The mailbox search is limited to the lure's sender and subject.", "Sökningen i brevlådorna är begränsad till betets avsändare och ämne."]),
              io(["Reading staff mail?", "Läsa personalens e-post?"], ["The staff representatives say that searching employees' mailboxes needs consultation first. Legal advises pausing the hunt until that has happened.", "Personalföreträdarna säger att en sökning i de anställdas brevlådor kräver förhandling först. Juristerna råder er att pausa sökningen tills det har skett."], ["Staff representatives have challenged the search of employee mailboxes.", "Personalföreträdarna har ifrågasatt sökningen i de anställdas brevlådor."], { reopen: true }),
              io(["Similar, not identical", "Liknande, inte identiska"], ["The search also turns up emails with slightly different subjects and senders but the same kind of “shared document” link. Nobody can say whether they belong to the same campaign.", "Sökningen hittar också mejl med något annorlunda ämnen och avsändare men samma sorts länk till ett ”delat dokument”. Ingen kan säga om de hör till samma kampanj."], ["Similar emails were found; whether they are linked is unclear.", "Liknande mejl hittades; om de hänger ihop är oklart."])
            ]),
            ir("i4", { chosen: "A" }, ["After the revocation", "Efter återkallelsen"], [
              io(["The second session ends", "Den andra sessionen upphör"], ["The SOC watches the session from the foreign address drop the moment the revocation runs. It is the first clear win of the day.", "SOC ser sessionen från den utländska adressen försvinna i samma stund som återkallelsen körs. Det är dagens första tydliga seger."], ["The replayed session was seen ending after the revocation.", "Den återanvända sessionen sågs upphöra efter återkallelsen."]),
              io(["The phone keeps syncing", "Telefonen fortsätter synka"], ["The administrator notices that the mail app on their phone is still fetching new messages after the revocation. IT cannot say whether mobile apps were covered.", "Administratören märker att e-postappen i telefonen fortfarande hämtar nya meddelanden efter återkallelsen. IT kan inte säga om mobilapparna omfattades."], ["The user's phone kept syncing mail after the revocation.", "Användarens telefon fortsatte synka e-post efter återkallelsen."]),
              io(["“Can we say it's over?”", "”Kan vi säga att det är över?”"], ["The CEO reads your summary and wants to send all staff a short message saying the incident is closed and handled well.", "Vd läser er sammanfattning och vill skicka ett kort meddelande till all personal om att incidenten är avslutad och väl hanterad."], ["The CEO wants to announce that the incident is closed.", "Vd vill meddela att incidenten är avslutad."])
            ]),
            ir("i5", { chosen: "B" }, ["One account cleaned", "Ett konto rensat"], [
              io(["Ticket closed", "Ärendet stängt"], ["The stolen session disappears from the logs within seconds of the revocation. The SOC closes the ticket and moves on.", "Den stulna sessionen försvinner ur loggarna inom några sekunder efter återkallelsen. SOC stänger ärendet och går vidare."], ["The SOC closed the ticket once the stolen session disappeared.", "SOC stängde ärendet när den stulna sessionen försvann."]),
              io(["The lure, opened again", "Betet öppnas igen"], ["Asked to sign back in, the administrator opens yesterday's “shared payroll document” email again out of habit, because it is still in the inbox. Nobody knows whether they got as far as signing in.", "När administratören ombeds logga in igen öppnar hen av gammal vana gårdagens mejl om ett ”delat lönedokument”, eftersom det ligger kvar i inkorgen. Ingen vet om hen hann logga in."], ["The user opened the original lure again after the revocation.", "Användaren öppnade det ursprungliga betet igen efter återkallelsen."], { reopen: true }),
              io(["The delegate", "Ersättaren"], ["A payroll colleague has delegated access to the administrator's mailbox to cover holidays. Their sessions were not touched, and nobody knows whether that matters.", "En lönekollega har delegerad åtkomst till administratörens brevlåda för att täcka semestrar. Kollegans sessioner har inte rörts, och ingen vet om det spelar någon roll."], ["A colleague with delegated mailbox access was not included.", "En kollega med delegerad åtkomst till brevlådan omfattades inte."])
            ]),
            ir("i6", { chosen: "B" }, ["A light touch", "En lätt hand"], [
              io(["Payroll fixed by midday", "Lönen rättad till lunch"], ["With only one account touched, the administrator is back at work quickly and the night's payroll problems are fixed by midday. Finance praises the light touch.", "Eftersom bara ett konto berördes är administratören snabbt tillbaka i arbete och nattens lönebekymmer är rättade till lunch. Ekonomi berömmer den lätta handen."], ["The payroll corrections were finished by midday.", "Lönerättelserna var klara till lunch."]),
              io(["A dissent on record", "En reservation till protokollet"], ["The SOC lead writes a formal dissent in the incident log: the action is too narrow, and they want the decision escalated.", "SOC-chefen skriver en formell reservation i incidentloggen: åtgärden är för snäv, och hen vill att beslutet eskaleras."], ["The SOC lead has logged a formal dissent against the narrow action.", "SOC-chefen har lagt en formell reservation mot den snäva åtgärden."], { reopen: true }),
              io(["Two countries", "Två länder"], ["Going back through the logs, an analyst sees that the account was used from two different countries. Nobody can say whether that means one attacker or two.", "När en analytiker går tillbaka i loggarna syns det att kontot användes från två olika länder. Ingen kan säga om det betyder en angripare eller två."], ["The account was used from two countries; the link is unclear.", "Kontot användes från två länder; sambandet är oklart."])
            ]),
            ir("i7", { chosen: "C" }, ["The domain block", "Domänblockeringen"], [
              io(["The block catches clicks", "Blockeringen fångar klick"], ["The proxy shows that three staff tried to reach the phishing page this morning and were stopped by the block. It feels like proof the choice was right.", "Proxyn visar att tre anställda försökte nå nätfiskesidan i morse och stoppades av blockeringen. Det känns som ett bevis på att valet var rätt."], ["The block stopped three attempts to reach the page this morning.", "Blockeringen stoppade tre försök att nå sidan i morse."]),
              io(["Only on the office network", "Bara på kontorsnätet"], ["The network team admits the block only works on the office network. Staff working from home or on their phones can reach the page as before.", "Nätverksteamet medger att blockeringen bara fungerar på kontorsnätet. Personal som arbetar hemifrån eller i telefonen når sidan som förut."], ["The block does not cover staff off the office network.", "Blockeringen omfattar inte personal utanför kontorsnätet."], { reopen: true }),
              io(["“Looking into it”", "”Vi tittar på det”"], ["The hosting provider's abuse team replies that the domain has been flagged and they are looking into it. Nobody knows what that means in practice, or when.", "Webbhotellets avdelning för missbruk svarar att domänen har flaggats och att de tittar på saken. Ingen vet vad det betyder i praktiken, eller när."], ["The host says it is looking into the domain; nothing more.", "Webbhotellet säger att de tittar på domänen; inget mer."])
            ]),
            ir("i8", { chosen: "C" }, ["Waiting for signs", "I väntan på tecken"], [
              io(["Read as closed", "Läst som avslutat"], ["The night team hands over with the note “wait for more signs”. The day team reads it as “incident closed” and stops looking.", "Nattjouren lämnar över med anteckningen ”invänta fler tecken”. Dagskiftet läser det som ”incidenten avslutad” och slutar titta."], ["The day shift read the handover as the incident being closed.", "Dagskiftet läste överlämningen som att incidenten var avslutad."]),
              io(["Proportionate, says management", "Rimligt, säger ledningen"], ["Management reads “phishing domain blocked” and calls it a proportionate response. Nobody asks what happened to the session that was already stolen.", "Ledningen läser ”nätfiskedomänen blockerad” och kallar det en rimlig åtgärd. Ingen frågar vad som hände med sessionen som redan hade stulits."], ["Management has accepted the domain block as proportionate.", "Ledningen har godtagit domänblockeringen som rimlig."]),
              io(["When did it end?", "När upphörde det?"], ["Legal asks for the time the attacker's access ended, in case anything must be reported. Nobody can give one, because nothing on your list ended it.", "Juristerna vill veta när angriparens åtkomst upphörde, ifall något måste anmälas. Ingen kan ange en tidpunkt, eftersom inget i er åtgärd avslutade den."], ["Nobody can say when the attacker's access ended.", "Ingen kan säga när angriparens åtkomst upphörde."], { reopen: true })
            ])
          ]
        }),
        facilitator: fac(
          ["The core misconception: MFA was beaten without being “broken”.", "Den centrala missuppfattningen: MFA kringgicks utan att ”knäckas”."],
          ["Token revocation, the phishing domain blocked and a hunt across all recipients.", "Återkallelse av token, nätfiskedomänen blockerad och en sökning bland alla mottagare."],
          [["Ask: what kind of MFA would have stopped a relayed login?", "Fråga: vilken typ av MFA hade stoppat en förmedlad inloggning?"]]
        )
      },
      {
        id: "p3",
        mandatory: true,
        clock: 300,
        title: L(["What they read", "Vad de läste"]),
        twist: L(["The attacker spent hours in the mailbox and shared folders, not minutes.", "Angriparen tillbringade timmar i e-posten och de delade mapparna, inte minuter."]),
        twistKind: "scope",
        reconsider: { decision: "d1", pressure: { en: "The prompts were a distraction: the attacker was already in with a stolen session. If you disabled the account, payroll ran late for nothing. If you kept it active, the attacker kept reading.", sv: "Förfrågningarna var en avledning: angriparen var redan inne med en stulen session. Om ni stängde av kontot gick lönen sent i onödan. Om ni lät det vara aktivt fortsatte angriparen att läsa." } },
        assumptionChallenged: L(["The attacker only had a few minutes.", "Angriparen hade bara några minuter på sig."]),
        reveals: ["hf-access"],
        narrative: L([
          "{{time.T+300|clock}}. The audit logs for mail and file activity have been exported for the whole period the attacker was inside.\n\nThe analysts start reading them in silence. A payroll account opens doors to salaries, bank details and HR folders, and the logs show which of those doors were opened.",
          "Klockan {{time.T+300|clock}}. Granskningsloggarna för e-post och filaktivitet har exporterats för hela perioden då angriparen var inne.\n\nAnalytikerna börjar läsa dem under tystnad. Ett lönekonto öppnar dörrar till löner, bankuppgifter och HR-mappar, och loggarna visar vilka av de dörrarna som öppnades."
        ]),
        injects: [
          inj("i3-1", 300, "logExcerpt", "siem", "high", "confirmed", [
            "Mail searches for “salary”, “bank”, “invoice” and “password”. {{num.files}} files downloaded from payroll and HR folders in {{env.fileShare}}, including salary lists and sick-leave records.",
            "Sökningar i e-posten efter ”lön”, ”bank”, ”faktura” och ”lösenord”. {{num.files}} filer nedladdade från löne- och HR-mappar i {{env.fileShare}}, bland annat lönelistor och sjukfrånvarouppgifter."
          ], { headline: ["Mail and file access", "Åtkomst till e-post och filer"], reveals: ["hf-access"], tests: ["lo2"] })
        ],
        charts: [{
          id: "c3-actions", type: "bar",
          title: L(["Attacker actions per hour", "Angriparens åtgärder per timme"]), unit: L(["actions", "åtgärder"]),
          caption: L(["Hours after the stolen session was first used.", "Timmar efter att den stulna sessionen först användes."]),
          data: (ctx) => {
            const hours = [0, 1, 2, 3, 4, 5, 6];
            return { categories: hours, series: [
              { id: "search", label: L(["Searches", "Sökningar"]), values: hours.map(() => 4 + ctx.rng.int(0, 12)) },
              { id: "dl", label: L(["Downloads", "Nedladdningar"]), values: hours.map((h) => (h >= 2 ? Math.round(ctx.vars.files / 5) + ctx.rng.int(0, 20) : 0)) }
            ] };
          }
        }],
        questions: {
          technical: [
            q("Which files and messages contain personal data, and how many people?", "Vilka filer och meddelanden innehåller personuppgifter, och om hur många personer?", ["socLead", "itOps"]),
            q("What could the attacker do next with “password” search results?", "Vad kan angriparen göra härnäst med resultaten av sökningen på ”lösenord”?", ["ciso", "socLead"]),
            q("Did your containment cover file shares as well as mail?", "Omfattade er begränsning filresurser lika väl som e-post?", ["cloudLead"], "d2")
          ],
          executive: [
            q("Is this a reportable personal data breach?", "Är det här en anmälningspliktig personuppgiftsincident?", ["dpo", "legal"]),
            q("Do you tell all staff that salary data was taken?", "Berättar ni för all personal att löneuppgifter har tagits?", ["hr", "comms"]),
            q("Would a faster decision last night have limited this?", "Hade ett snabbare beslut i natt begränsat det här?", ["ceo"], "d1")
          ]
        },
        challenges: [ch("Employees' salaries and sick leave are in the downloaded files.", "Anställdas löner och sjukfrånvaro finns i de nedladdade filerna.")],
        decision: dec("d3", "legal", ["How do you handle the exposed personal data?", "Hur hanterar ni de exponerade personuppgifterna?"], [
          ["Notify {{reg.dpaShort}} and inform affected employees directly.", "Anmäl till {{reg.dpaShort}} och informera berörda anställda direkt."],
          ["Notify {{reg.dpaShort}}; inform employees after the investigation.", "Anmäl till {{reg.dpaShort}}; informera de anställda efter utredningen."],
          ["Assess further before deciding.", "Utred vidare innan ni beslutar."]
        ], {
          knowns: [["Salary and sick-leave data were downloaded.", "Löne- och sjukfrånvarouppgifter har laddats ner."]],
          uncertainties: [["Whether the data will be used for fraud.", "Om uppgifterna kommer att användas för bedrägerier."]],
          tradeoffs: {
            operational: ["Telling everyone triggers questions to HR.", "Att berätta för alla ger många frågor till HR."],
            security: ["Informed staff can spot follow-up fraud.", "Informerad personal kan känna igen bedrägeriförsök som följer."],
            legal: ["Health-related data raises the risk level.", "Hälsorelaterade uppgifter höjer risknivån."],
            reputational: ["Staff trust depends on hearing it from you.", "Personalens förtroende beror på att de får höra det från er."]
          },
          evaluation: [["Recognises health data in sick-leave records", "Ser hälsouppgifterna i sjukfrånvarouppgifterna"]],
          pushback: {
            A: [
              pb(["HR cannot take the calls", "HR klarar inte samtalen"], ["HR has a small team, and telling every affected employee today means hundreds of conversations about salaries and sick leave. Many will ask exactly which file held their data, which you cannot yet say. Who answers them, and what do you say when you do not know?", "HR är ett litet team, och att informera varje berörd anställd i dag innebär hundratals samtal om löner och sjukfrånvaro. Många kommer att fråga exakt vilken fil deras uppgifter låg i, vilket ni ännu inte kan svara på. Vem tar samtalen, och vad säger ni när ni inte vet?"]),
              pb(["Managers ask you to wait", "Cheferna ber er vänta"], ["Line managers ask to be told first: some employees on long sick leave are fragile, and a generic message saying their health data was taken could do real harm. Do you delay to tailor the message, or send it now as decided?", "Chefer ber om att få veta först: några medarbetare är långtidssjukskrivna och sköra, och ett allmänt meddelande om att deras hälsouppgifter har tagits kan göra verklig skada. Skjuter ni upp för att anpassa budskapet, eller skickar ni nu som beslutat?"]),
              pb(["The list may change", "Listan kan ändras"], ["The analysts warn that the log review is only half done: by tomorrow the list of affected people may grow, or some names may drop off. Do you inform now and correct later, and how many corrections can your staff's trust survive?", "Analytikerna varnar för att genomgången av loggarna bara är halvklar: i morgon kan listan över berörda ha vuxit, eller några namn ha fallit bort. Informerar ni nu och rättar senare, och hur många rättelser tål personalens förtroende?"])
            ],
            B: [
              pb(["The floor already knows", "Golvet vet redan"], ["Staff have noticed the night's commotion around payroll, and rumours are spreading that salary data was stolen. People stop HR in the corridor to ask if their details are safe. You decided not to tell them yet. What do you say now?", "Personalen har märkt nattens oro kring lön, och rykten sprids om att löneuppgifter har stulits. Folk stoppar HR i korridoren och frågar om deras uppgifter är säkra. Ni har beslutat att inte berätta än. Vad säger ni nu?"]),
              pb(["Without undue delay", "Utan onödigt dröjsmål"], ["Legal counsel points out that health data in sick-leave records probably means a high risk to the people concerned, and then they must be told without undue delay. Can you defend waiting for an investigation with no end date?", "Den juridiska rådgivaren påpekar att hälsouppgifter i sjukfrånvaroregister troligen innebär en hög risk för de berörda, och då ska de informeras utan onödigt dröjsmål. Kan ni försvara att vänta på en utredning utan slutdatum?"]),
              pb(["Weeks, not days", "Veckor, inte dagar"], ["The analysts estimate that a full investigation will take weeks. Employees would learn that their salary and sick leave were exposed long after the authority did. Will they accept that, and what will they think of the reason?", "Analytikerna bedömer att en fullständig utredning tar veckor. De anställda skulle få veta att deras lön och sjukfrånvaro exponerats långt efter att myndigheten fick veta det. Kommer de att acceptera det, och vad kommer de att tycka om skälet?"])
            ],
            C: [
              pb(["The deadline is running", "Fristen löper"], ["The notification deadline for {{reg.dpaShort}} started when you confirmed the download, not when you finish assessing. Nobody in the room has said when it ends. Who is tracking it, and what more do you need to know before it runs out?", "Fristen för anmälan till {{reg.dpaShort}} började löpa när ni bekräftade nedladdningen, inte när ni är klara med bedömningen. Ingen i rummet har sagt när den går ut. Vem håller koll på den, och vad mer behöver ni veta innan den löper ut?"]),
              pb(["The DPO sees no doubt", "Dataskyddsombudet ser inget tvivel"], ["The data protection officer says the assessment is already done: sick-leave records are health data, and they were downloaded. Further assessment looks like delay. What exactly are you still assessing, and would you put that in writing?", "Dataskyddsombudet säger att bedömningen redan är gjord: sjukfrånvarouppgifter är hälsouppgifter, och de har laddats ner. Mer utredning ser ut som förhalning. Vad exakt utreder ni fortfarande, och skulle ni skriva ner det?"]),
              pb(["A direct question", "En direkt fråga"], ["An employee who heard about the night writes to HR asking plainly whether their salary and sick leave were in the stolen files. HR asks you what to answer. Yes, no, or “we are looking into it” — and what will they think of that answer later?", "En anställd som hört om natten skriver till HR och frågar rakt ut om hens lön och sjukfrånvaro fanns i de stulna filerna. HR frågar er vad de ska svara. Ja, nej eller ”vi undersöker saken” – och vad kommer hen att tycka om svaret senare?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["Employees are told", "De anställda får veta"], [
              io(["Thanks from staff", "Tack från personalen"], ["Replies come in thanking HR for being straight with people. The staff representatives say this is how it should be done, and ask to be kept in the loop.", "Svar strömmar in där personal tackar HR för att ni var raka. Personalföreträdarna säger att det är så här det ska gå till och vill hållas informerade."], ["Staff representatives have praised the direct information.", "Personalföreträdarna har berömt den direkta informationen."]),
              io(["The message leaks", "Meddelandet läcker"], ["Within an hour, a photo of your message to staff is posted online. A local journalist calls to ask how many employees' salaries and sick-leave records were taken.", "Inom en timme läggs en bild av ert meddelande till personalen ut på nätet. En lokal journalist ringer och frågar hur många anställdas löner och sjukfrånvarouppgifter som har tagits."], ["Your message to staff is public and a journalist is asking questions.", "Ert meddelande till personalen är offentligt och en journalist ställer frågor."], { meters: { media: 1 } }),
              io(["The authority wants more", "Myndigheten vill ha mer"], ["{{reg.dpaShort}} acknowledges the notification and asks for a list of the affected data categories and people by tomorrow. You do not have it yet, and you have already told staff more than you can document.", "{{reg.dpaShort}} bekräftar anmälan och begär en lista över berörda kategorier av uppgifter och personer till i morgon. Ni har den inte ännu, och ni har redan berättat mer för personalen än ni kan dokumentera."], ["{{reg.dpaShort}} wants the affected categories and people listed by tomorrow.", "{{reg.dpaShort}} vill ha berörda kategorier och personer listade till i morgon."], { meters: { regulator: 1 } })
            ]),
            ir("i2", { notChosen: "A" }, ["Staff are not told yet", "Personalen vet inget ännu"], [
              io(["Rumours spread", "Rykten sprids"], ["People in IT talk, and by lunch the corridors know that salary files were taken. Employees ask their managers why they had to hear it from colleagues.", "Folk på IT pratar, och vid lunch vet korridorerna att lönefiler har tagits. Anställda frågar sina chefer varför de fick höra det från kollegor."], ["Rumours about stolen salary data are spreading among staff.", "Rykten om stulna löneuppgifter sprids bland personalen."]),
              io(["Staff representatives demand it", "Personalföreträdarna kräver det"], ["The staff representatives formally demand that employees are told today, pointing out that sick-leave records are health data. They say they will inform their members themselves if you do not.", "Personalföreträdarna kräver formellt att de anställda informeras i dag, och påpekar att sjukfrånvarouppgifter är hälsouppgifter. De säger att de själva kommer att informera sina medlemmar om ni inte gör det."], ["Staff representatives have formally demanded that employees be told.", "Personalföreträdarna har formellt krävt att de anställda informeras."], { reopen: true }),
              io(["Time to get it right", "Tid att göra rätt"], ["Nobody has asked yet. Legal says the extra hours let the team check exactly whose data was in the files, so that what you eventually say will be accurate.", "Ingen har frågat ännu. Juristerna säger att de extra timmarna låter teamet kontrollera exakt vems uppgifter som fanns i filerna, så att det ni till slut säger blir korrekt."], ["No employee had asked about the breach when the decision was made.", "Ingen anställd hade frågat om incidenten när beslutet fattades."])
            ]),
            ir("i3", { chosen: "A" }, ["Telling people personally", "Att berätta personligen"], [
              io(["Called by their manager", "Uppringda av sin chef"], ["Managers phone each employee on long-term sick leave before the general message goes out. It takes all afternoon, but nobody in that group hears it from an email.", "Cheferna ringer varje långtidssjukskriven medarbetare innan det allmänna meddelandet går ut. Det tar hela eftermiddagen, men ingen i den gruppen får veta det via ett mejl."], ["Employees on long-term sick leave were told personally by phone.", "Långtidssjukskrivna medarbetare informerades personligen per telefon."]),
              io(["A complaint to the authority", "Ett klagomål till myndigheten"], ["One employee, upset that their sick leave was mentioned in a call at all, files a complaint with {{reg.dpaShort}} about how they were told.", "En medarbetare, upprörd över att sjukfrånvaron alls nämndes i ett samtal, lämnar in ett klagomål till {{reg.dpaShort}} om hur hen informerades."], ["An employee has complained to {{reg.dpaShort}} about how they were told.", "En medarbetare har klagat till {{reg.dpaShort}} på hur hen informerades."], { meters: { regulator: 1 } }),
              io(["People who have left", "De som har slutat"], ["The files include former employees. HR has no current contact details for many of them, and no plan for how to reach them.", "Filerna innehåller tidigare anställda. HR saknar aktuella kontaktuppgifter till många av dem, och har ingen plan för hur de ska nås."], ["Former employees are in the files and many cannot be reached.", "Tidigare anställda finns i filerna och många går inte att nå."])
            ]),
            ir("i4", { chosen: "A" }, ["The day after telling", "Dagen efter beskedet"], [
              io(["The authority is content", "Myndigheten är nöjd"], ["{{reg.dpaShort}} replies that informing employees directly meets its expectations for now, and asks only for a final report later.", "{{reg.dpaShort}} svarar att den direkta informationen till de anställda uppfyller deras förväntningar tills vidare, och begär bara en slutrapport senare."], ["{{reg.dpaShort}} found the direct information adequate for now.", "{{reg.dpaShort}} fann den direkta informationen tillräcklig tills vidare."]),
              io(["“Should I change banks?”", "”Ska jag byta bank?”"], ["Employees ask their managers whether they should change bank accounts or warn their families. Managers have no guidance and give different answers.", "Anställda frågar sina chefer om de ska byta bankkonto eller varna sina familjer. Cheferna har ingen vägledning och ger olika svar."], ["Managers have no guidance for questions about bank details.", "Cheferna saknar vägledning för frågor om bankuppgifter."]),
              io(["A quiet inbox", "En tyst inkorg"], ["Almost nobody replies to the message. HR cannot tell whether people have read it, understood it, or simply not opened it.", "Nästan ingen svarar på meddelandet. HR kan inte avgöra om folk har läst det, förstått det eller helt enkelt inte öppnat det."], ["Few employees responded; nobody knows how many read it.", "Få anställda svarade; ingen vet hur många som läste det."])
            ]),
            ir("i5", { chosen: "B" }, ["The authority replies", "Myndigheten svarar"], [
              io(["A plain receipt", "Ett enkelt kvitto"], ["{{reg.dpaShort}} acknowledges the notification with a standard receipt and no questions. The room takes it as a sign that the approach is accepted.", "{{reg.dpaShort}} bekräftar anmälan med ett standardkvitto och inga frågor. Rummet tar det som ett tecken på att upplägget godtas."], ["{{reg.dpaShort}} acknowledged the notification without questions so far.", "{{reg.dpaShort}} har hittills bekräftat anmälan utan frågor."]),
              io(["They ask for a date", "De vill ha ett datum"], ["{{reg.dpaShort}} asks on what date the affected employees will be told, given that health data is involved. You do not have a date.", "{{reg.dpaShort}} frågar vilket datum de berörda anställda kommer att informeras, eftersom hälsouppgifter berörs. Ni har inget datum."], ["{{reg.dpaShort}} has asked when employees will be informed.", "{{reg.dpaShort}} har frågat när de anställda kommer att informeras."], { reopen: true, meters: { regulator: 1 } }),
              io(["A document others can request", "En handling som andra kan begära ut"], ["Legal warns that your notification may become a document journalists can request from the authority, possibly before employees have been told.", "Juristerna varnar för att er anmälan kan bli en handling som journalister kan begära ut från myndigheten, kanske innan de anställda har informerats."], ["Legal warns the notification could become known before staff are told.", "Juristerna varnar för att anmälan kan bli känd innan personalen informeras."])
            ]),
            ir("i6", { chosen: "B" }, ["Investigating first", "Utredningen först"], [
              io(["An exact list soon", "En exakt lista snart"], ["The analysts promise an exact list of affected people within two days. Waiting for it suddenly looks sensible.", "Analytikerna lovar en exakt lista över berörda inom två dagar. Att vänta på den ser plötsligt förnuftigt ut."], ["Analysts promise an exact list of affected people within two days.", "Analytikerna lovar en exakt lista över berörda inom två dagar."]),
              io(["HR is in the files", "HR finns i filerna"], ["HR staff are themselves in the stolen files and are asked to keep quiet about it. One of them refuses to keep a secret about their own data.", "HR-personalen finns själv i de stulna filerna och ombeds att inte säga något. En av dem vägrar hålla tyst om sina egna uppgifter."], ["An HR employee in the files objects to keeping it secret.", "En HR-medarbetare som finns i filerna motsätter sig att hålla det hemligt."], { reopen: true }),
              io(["The insurer's advice", "Försäkringsbolagets råd"], ["Lawyers for your cyber insurer advise against telling staff anything until their own review is done. It supports your choice, but for their reasons.", "Cyberförsäkringens jurister avråder från att säga något till personalen innan deras egen granskning är klar. Det stöder ert val, men av deras skäl."], ["The insurer's lawyers advised against telling staff before their review.", "Försäkringsbolagets jurister avrådde från att informera personalen före deras granskning."])
            ]),
            ir("i7", { chosen: "C" }, ["The assessment", "Bedömningen"], [
              io(["Some files were empty", "Några filer var tomma"], ["The assessment finds that part of the downloaded files were blank templates. The number of people affected looks lower than feared.", "Bedömningen visar att en del av de nedladdade filerna var tomma mallar. Antalet berörda ser lägre ut än befarat."], ["Some downloaded files turned out to be blank templates.", "En del nedladdade filer visade sig vara tomma mallar."]),
              io(["The board wants a decision", "Styrelsen vill ha ett beslut"], ["The board chair calls and asks for a recommendation by the end of the day. “Still assessing” will not be accepted as an answer.", "Styrelseordföranden ringer och vill ha en rekommendation före dagens slut. ”Vi utreder fortfarande” godtas inte som svar."], ["The board chair wants a decision by the end of the day.", "Styrelseordföranden vill ha ett beslut före dagens slut."], { reopen: true }),
              io(["Advisers disagree", "Rådgivarna är oense"], ["Two advisers disagree on whether sick-leave dates on their own count as health data. Each writes a convincing memo.", "Två rådgivare är oense om huruvida datum för sjukfrånvaro i sig räknas som hälsouppgifter. Båda skriver ett övertygande PM."], ["Advisers disagree on whether sick-leave dates are health data.", "Rådgivarna är oense om sjukfrånvarodatum är hälsouppgifter."])
            ]),
            ir("i8", { chosen: "C" }, ["Holding position", "Avvaktande läge"], [
              io(["A diligent record", "En noggrann dokumentation"], ["Legal keeps a detailed log of every step of the assessment. They say it will show diligence if anyone asks later.", "Juristerna för en detaljerad logg över varje steg i bedömningen. De säger att den kommer att visa noggrannhet om någon frågar senare."], ["Legal keeps a detailed log of the assessment.", "Juristerna för en detaljerad logg över bedömningen."]),
              io(["Another folder", "En mapp till"], ["The analysts find another downloaded folder that holds ID numbers and bank details. The assessment has to start over on that part.", "Analytikerna hittar ytterligare en nedladdad mapp med personnummer och bankuppgifter. Bedömningen måste börja om för den delen."], ["Another downloaded folder with ID numbers and bank details was found.", "Ytterligare en nedladdad mapp med personnummer och bankuppgifter hittades."]),
              io(["“We are assessing”", "”Vi utreder”"], ["Comms has one approved line if anyone asks: “we are assessing the situation”. The CEO thinks it sounds evasive but has nothing better to offer.", "Kommunikation har en godkänd formulering om någon frågar: ”vi utreder situationen”. Vd tycker att den låter undanglidande men har inget bättre att erbjuda."], ["The only approved line is that the situation is being assessed.", "Den enda godkända formuleringen är att situationen utreds."])
            ])
          ]
        }),
        facilitator: fac(
          ["Scope grows quietly. Keep the focus on the people in the files.", "Omfattningen växer i det tysta. Håll fokus på människorna i filerna."],
          ["Notification, direct information to staff and a scoped list of affected people.", "Anmälan, direkt information till personalen och en avgränsad lista över berörda."],
          [["Ask: what would a fraudster do with a salary list?", "Fråga: vad skulle en bedragare göra med en lönelista?"]]
        )
      },
      {
        id: "p4",
        mandatory: true,
        clock: 420,
        title: L(["From a colleague you trust", "Från en kollega ni litar på"]),
        twist: L(["The attacker sent phishing from the compromised account to {{num.phished}} colleagues — and some clicked.", "Angriparen skickade nätfiske från det kapade kontot till {{num.phished}} kollegor – och några klickade."]),
        twistKind: "scope",
        branches: [
          { when: { decision: "d3", option: "A" }, narrativeAppend: { en: "Because employees were told directly what was read, several have asked for copies of everything the attacker saw about them.", sv: "Eftersom medarbetarna fick veta direkt vad som lästes har flera begärt kopior av allt som angriparen såg om dem." } }
        ],
        assumptionChallenged: L(["The compromise is contained to one user.", "Intrånget är begränsat till en användare."]),
        reveals: ["hf-spread"],
        narrative: L([
          "{{time.T+420|clock}}. The working day has started, and the service desk begins receiving calls.\n\nStaff are asking about a “salary adjustment” email that seems to come from payroll, from a colleague many of them know by name. It looks routine, and it arrived just as people sat down with their first coffee.",
          "Klockan {{time.T+420|clock}}. Arbetsdagen har börjat och servicedesken börjar ta emot samtal.\n\nPersonal frågar om ett mejl om ”lönejustering” som verkar komma från lön, från en kollega som många av dem känner till namnet. Det ser rutinmässigt ut, och det kom precis när folk satte sig med sitt första kaffe."
        ]),
        injects: [
          inj("i4-1", 420, "phishingEmail", "employee", "high", "confirmed", [
            "“Your salary adjustment for next month is ready. Please confirm your details in the attached link before Friday.” Sent from the compromised payroll account to {{num.phished}} colleagues.",
            "”Din lönejustering för nästa månad är klar. Bekräfta dina uppgifter via länken nedan före fredag.” Skickat från det kapade lönekontot till {{num.phished}} kollegor."
          ], { meta: { from: "{{person.hr.email}}", subject: L(["Your salary adjustment", "Din lönejustering"]) }, tests: ["lo3"] }),
          inj("i4-2", 450, "authLog", "siem", "critical", "confirmed", [
            "{{num.clickers}} users have signed in through the same relay page since the email was sent. Their sessions are now being replayed.",
            "{{num.clickers}} användare har loggat in via samma förmedlande sida sedan mejlet skickades. Deras sessioner återanvänds nu."
          ], { reveals: ["hf-spread"], tests: ["lo3"] })
        ],
        charts: [{
          id: "c4-kpi", type: "kpi",
          title: L(["Internal phishing reach", "Det interna nätfiskets räckvidd"]),
          data: kpi([
            { id: "sent", label: ["Colleagues who received it", "Kollegor som fick det"], value: (v) => v.phished, tone: "warn" },
            { id: "clicked", label: ["Colleagues who entered credentials", "Kollegor som angav uppgifter"], value: (v) => v.clickers, tone: "danger" }
          ])
        }],
        questions: {
          technical: [
            q("How do you pull the email from every mailbox?", "Hur tar ni bort mejlet ur alla e-postlådor?", ["itOps", "socLead"]),
            q("How do you revoke sessions for everyone who clicked, fast?", "Hur återkallar ni snabbt sessionerna för alla som klickade?", ["cloudLead", "socLead"]),
            q("Did your hunt for other victims include internal senders?", "Omfattade er sökning efter fler offer även interna avsändare?", ["socLead"], "d2")
          ],
          executive: [
            q("What do you tell all staff — and through which channel, if email is not trusted?", "Vad säger ni till all personal – och genom vilken kanal, om e-posten inte är betrodd?", ["comms", "hr"]),
            q("How do people know which emails from colleagues to trust today?", "Hur ska medarbetarna veta vilka mejl från kollegor de kan lita på i dag?", ["ciso", "comms"]),
            q("Does this change the scope of what you notify?", "Ändrar det här omfattningen av det ni anmäler?", ["dpo"], "d3")
          ]
        },
        challenges: [ch("Your normal channel for warning staff is the email system being abused.", "Er vanliga kanal för att varna personalen är det e-postsystem som missbrukas.")],
        decision: dec("d4", "ciso", ["How do you stop the spread?", "Hur stoppar ni spridningen?"], [
          ["Purge the email everywhere, revoke sessions for all who clicked and warn staff through another channel.", "Rensa bort mejlet överallt, återkalla sessionerna för alla som klickade och varna personalen via en annan kanal."],
          ["Purge the email and reset passwords for those who clicked.", "Rensa bort mejlet och byt lösenord för dem som klickade."],
          ["Send an all-staff email warning.", "Skicka en varning via mejl till all personal."]
        ], {
          knowns: [["{{num.clickers}} colleagues entered credentials.", "{{num.clickers}} kollegor har angett sina uppgifter."]],
          uncertainties: [["Whether more lures are on the way.", "Om fler beten är på väg."]],
          tradeoffs: {
            operational: ["Mass revocation interrupts work.", "Massåterkallelse avbryter arbetet."],
            security: ["Password resets alone leave stolen sessions alive.", "Enbart nya lösenord låter stulna sessioner leva vidare."],
            legal: ["More victims, more personal data at risk.", "Fler offer innebär fler personuppgifter i riskzonen."],
            reputational: ["Staff will judge how quickly you warned them.", "Personalen kommer att bedöma hur snabbt ni varnade dem."]
          },
          evaluation: [["Revokes sessions for every victim", "Återkallar sessioner för varje offer"], ["Warns staff outside the compromised channel", "Varnar personalen utanför den komprometterade kanalen"]],
          pushback: {
            A: [
              pb(["Which channel reaches everyone?", "Vilken kanal når alla?"], ["The intranet uses the same sign-in, and HR only has mobile numbers for some staff. You need to reach {{num.phished}} recipients through something other than email, quickly. Which channel, and how will people know your warning is genuine and not the next lure?", "Intranätet använder samma inloggning, och HR har bara mobilnummer till en del av personalen. Ni behöver nå {{num.phished}} mottagare via något annat än e-post, snabbt. Vilken kanal, och hur ska folk veta att er varning är äkta och inte nästa bete?"]),
              pb(["Signed out mid-meeting", "Utloggad mitt i mötet"], ["Revoking sessions for everyone who clicked signs out a senior manager in the middle of a client presentation and several staff in the middle of urgent work. They demand to know who decided it. Do you make exceptions, and for whom?", "Att återkalla sessionerna för alla som klickade loggar ut en högre chef mitt i en kundpresentation och flera medarbetare mitt i brådskande arbete. De kräver att få veta vem som beslutade det. Gör ni undantag, och för vem?"]),
              pb(["Is the list complete?", "Är listan komplett?"], ["Your list of victims comes from sign-ins through the relay page. Some colleagues say they opened the link on personal phones, outside anything you log. Are you sure you have found everyone, and what do you do about those you cannot see?", "Er lista över offer bygger på inloggningar via den förmedlande sidan. Några kollegor säger att de öppnade länken i privata telefoner, utanför allt ni loggar. Är ni säkra på att ni har hittat alla, och vad gör ni med dem ni inte ser?"])
            ],
            B: [
              pb(["You learned this morning", "Ni lärde er det i morse"], ["Your own team found this morning that a password reset did not end the stolen session on the payroll account. The {{num.clickers}} colleagues who clicked lost their sessions the same way. Why should a reset work for them when it did not before?", "Ert eget team upptäckte i morse att ett lösenordsbyte inte avslutade den stulna sessionen på lönekontot. De {{num.clickers}} kollegor som klickade förlorade sina sessioner på samma sätt. Varför skulle ett byte fungera för dem när det inte gjorde det förut?"]),
              pb(["Nobody told the readers", "Ingen sa något till läsarna"], ["The email is gone from the inboxes, but nobody was told it was fake. Some recipients forwarded it to colleagues before the purge, and others are still waiting for their “salary adjustment”. What do those people believe right now, and who corrects it?", "Mejlet är borta ur inkorgarna, men ingen har fått veta att det var falskt. Några mottagare vidarebefordrade det till kollegor före rensningen, och andra väntar fortfarande på sin ”lönejustering”. Vad tror de personerna just nu, och vem rättar det?"]),
              pb(["The service desk drowns", "Servicedesken drunknar"], ["Forcing {{num.clickers}} password resets at once floods the service desk with locked-out colleagues, while staff with questions about the email cannot get through. Is the desk dealing with the right problem, and who decides which calls come first?", "Att tvinga fram {{num.clickers}} lösenordsbyten på en gång fyller servicedesken med utelåsta kollegor, medan personal med frågor om mejlet inte kommer fram. Hanterar desken rätt problem, och vem bestämmer vilka samtal som går först?"])
            ],
            C: [
              pb(["Your warning looks like phishing", "Er varning ser ut som nätfiske"], ["Your warning arrives in the same inbox, from an internal sender, about salaries — just like the lure. Several staff report your warning as phishing and delete it. How are people supposed to tell your email from the attacker's?", "Er varning kommer till samma inkorg, från en intern avsändare, och handlar om löner – precis som betet. Flera anställda rapporterar er varning som nätfiske och raderar den. Hur ska folk kunna skilja ert mejl från angriparens?"]),
              pb(["Sessions still being replayed", "Sessioner återanvänds fortfarande"], ["A warning tells people not to click. It does nothing for the {{num.clickers}} colleagues who already did, whose sessions are being replayed right now. What protects them while you wait for everyone to read their email?", "En varning säger åt folk att inte klicka. Den gör ingenting för de {{num.clickers}} kollegor som redan har gjort det, och vars sessioner återanvänds just nu. Vad skyddar dem medan ni väntar på att alla ska läsa sin e-post?"]),
              pb(["Reply-all storm", "Svara alla-storm"], ["Within minutes, dozens of colleagues reply to all, asking whether they are affected and whether they should click to check. Your warning is buried under questions, and some include the original link. Do you send another email, or stop using email for this?", "Inom några minuter svarar dussintals kollegor alla och frågar om de är drabbade och om de ska klicka för att kontrollera. Er varning drunknar i frågor, och några innehåller den ursprungliga länken. Skickar ni ett nytt mejl, eller slutar ni använda e-post för det här?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["Every stolen session revoked", "Alla stulna sessioner återkallade"], [
              io(["The replay stops", "Återanvändningen upphör"], ["Within minutes the replayed sessions drop off, and the relay page logs nothing new. The SOC lead says this is the first time today the graphs have gone flat.", "Inom några minuter försvinner de återanvända sessionerna, och den förmedlande sidan loggar inget nytt. SOC-chefen säger att det är första gången i dag som graferna har planat ut."], ["Session replay through the relay stopped after the revocation.", "Återanvändningen av sessioner via den förmedlande sidan upphörde efter återkallelsen."]),
              io(["Cut off mid-meeting", "Utloggad mitt i ett möte"], ["A senior manager was signed out in the middle of a call with a key customer. The CEO asks you to pause any further revocations until someone explains why it had to happen without warning.", "En högre chef loggades ut mitt i ett samtal med en viktig kund. Vd ber er pausa alla ytterligare återkallelser tills någon förklarar varför det måste ske utan förvarning."], ["The CEO has asked you to pause further session revocations.", "Vd har bett er pausa ytterligare återkallelser av sessioner."], { reopen: true }),
              io(["Is the warning real?", "Är varningen äkta?"], ["Your text-message warning reaches staff, but several report it to the service desk as phishing. It asks them to act on a security matter, just like the email it warns about.", "Er varning via sms når personalen, men flera anmäler den till servicedesken som nätfiske. Den ber dem agera i en säkerhetsfråga, precis som mejlet den varnar för."], ["Some staff distrust your warning and have reported it as phishing.", "En del av personalen misstror er varning och har anmält den som nätfiske."])
            ]),
            ir("i2", { notChosen: "A" }, ["Stolen sessions left running", "Stulna sessioner lever kvar"], [
              io(["New passwords, same sessions", "Nya lösenord, samma sessioner"], ["The SOC sees sessions belonging to users who clicked still being used from abroad, including some whose passwords were just changed. Whatever you did has not reached them.", "SOC ser att sessioner som tillhör användare som klickade fortfarande används från utlandet, även för några vars lösenord just har bytts. Det ni gjorde har inte nått dem."], ["Stolen sessions are still in use from abroad after your action.", "Stulna sessioner används fortfarande från utlandet efter er åtgärd."], { reopen: true }),
              io(["Which email is real?", "Vilket mejl är äkta?"], ["The service desk is overwhelmed by staff who cannot tell whether the salary email, your follow-up or a third message from payroll is genuine. Some have stopped opening email at all.", "Servicedesken översvämmas av personal som inte kan avgöra om lönemejlet, er uppföljning eller ett tredje meddelande från lön är äkta. En del har slutat öppna e-post helt."], ["Staff cannot tell genuine messages from fake ones.", "Personalen kan inte skilja äkta meddelanden från falska."]),
              io(["An hour of calm", "En timme av lugn"], ["The relay page records no new sign-ins for an hour. Some in the room say the spread is over and it is time to focus on the paperwork.", "Den förmedlande sidan registrerar inga nya inloggningar på en timme. Några i rummet säger att spridningen är över och att det är dags att fokusera på dokumentationen."], ["No new sign-ins through the relay were seen for an hour.", "Inga nya inloggningar via den förmedlande sidan syntes på en timme."])
            ]),
            ir("i3", { chosen: "A" }, ["The purge", "Rensningen"], [
              io(["Gone in minutes", "Borta på några minuter"], ["The purge removes the salary email from every mailbox within minutes. The mail team reports zero copies left.", "Rensningen tar bort lönemejlet ur alla brevlådor på några minuter. E-postteamet rapporterar att inga kopior finns kvar."], ["The lure was purged from all mailboxes.", "Betet rensades bort ur alla brevlådor."]),
              io(["Genuine mail deleted", "Äkta mejl raderade"], ["The purge search was too broad and also deleted genuine payroll emails about salaries, including real notices sent this week.", "Sökningen för rensningen var för bred och raderade även äkta mejl från lön om löner, bland annat riktiga besked som skickats i veckan."], ["Genuine payroll emails were deleted in the purge.", "Äkta lönemejl raderades i rensningen."], { reopen: true }),
              io(["Copies in the archive", "Kopior i arkivet"], ["The lure is still in the retention archive that legal keeps, which the purge cannot touch and many staff can search.", "Betet finns kvar i det bevarandearkiv som juristerna förvaltar, som rensningen inte kan röra och som många anställda kan söka i."], ["Copies remain in a retention archive the purge cannot reach.", "Kopior finns kvar i ett bevarandearkiv som rensningen inte når."])
            ]),
            ir("i4", { chosen: "A" }, ["Signing back in", "Att logga in igen"], [
              io(["Back within the hour", "Tillbaka inom en timme"], ["Most of the people whose sessions were revoked sign back in within the hour without needing help.", "De flesta vars sessioner återkallades loggar in igen inom en timme utan att behöva hjälp."], ["Most revoked users signed back in within the hour.", "De flesta med återkallade sessioner loggade in igen inom en timme."]),
              io(["Denying their own prompts", "Nekar sina egna förfrågningar"], ["Signing back in means a push prompt, and staff have just been warned about unexpected prompts. Several deny their own sign-in and lock themselves out.", "Att logga in igen innebär en MFA-förfrågan, och personalen har just varnats för oväntade förfrågningar. Flera nekar sin egen inloggning och låser ute sig själva."], ["Some staff denied their own sign-in prompts and are locked out.", "En del anställda nekade sina egna inloggningsförfrågningar och är utelåsta."]),
              io(["A contractor", "En konsult"], ["One of the victims is a contractor whose account belongs to their own company's directory. You cannot revoke it; their employer has to, and is slow to answer.", "Ett av offren är en konsult vars konto tillhör det egna företagets katalog. Ni kan inte återkalla det; arbetsgivaren måste göra det och är sen att svara."], ["One victim is a contractor whose sessions you cannot revoke.", "Ett offer är en konsult vars sessioner ni inte kan återkalla."])
            ]),
            ir("i5", { chosen: "B" }, ["The resets", "Lösenordsbytena"], [
              io(["All green", "Allt grönt"], ["Every affected password is changed within the hour, and the dashboard turns green. The room ticks the spread off as handled.", "Varje berört lösenord byts inom en timme, och översikten blir grön. Rummet bockar av spridningen som hanterad."], ["All clickers' passwords were reset within the hour.", "Alla som klickade fick nya lösenord inom en timme."]),
              io(["Verified with stolen details", "Kontroll med stulna uppgifter"], ["The service desk verifies callers asking for a new password by employee number and manager name, both of which were in the files that were downloaded.", "Servicedesken kontrollerar den som ringer och vill ha nytt lösenord med anställningsnummer och chefens namn, båda uppgifter som fanns i de nedladdade filerna."], ["Service desk identity checks rely on details from the stolen files.", "Servicedeskens identitetskontroll bygger på uppgifter från de stulna filerna."], { reopen: true }),
              io(["One exception", "Ett undantag"], ["A senior manager among those who clicked refuses a reset in the middle of closing a deal. The CISO grants an exception until tomorrow.", "En högre chef bland dem som klickade vägrar byta lösenord mitt i en affärsavslutning. CISO beviljar ett undantag till i morgon."], ["One senior manager was exempted from the reset until tomorrow.", "En högre chef undantogs från lösenordsbytet till i morgon."])
            ]),
            ir("i6", { chosen: "B" }, ["After the purge", "Efter rensningen"], [
              io(["The calls stop", "Samtalen upphör"], ["Once the email is gone, calls about it stop. The service desk thinks the spread is over.", "När mejlet är borta upphör samtalen om det. Servicedesken tror att spridningen är över."], ["Calls about the salary email stopped after the purge.", "Samtalen om lönemejlet upphörde efter rensningen."]),
              io(["Auto-replies", "Autosvar"], ["The lure triggered hundreds of out-of-office replies, now sitting in the payroll mailbox with names, phone numbers and who is away until when.", "Betet utlöste hundratals frånvaromeddelanden, som nu ligger i lönebrevlådan med namn, telefonnummer och vem som är borta till när."], ["Auto-replies with staff absences and numbers sit in the payroll mailbox.", "Autosvar med personalens frånvaro och nummer ligger i lönebrevlådan."]),
              io(["Offline phones", "Telefoner utan nät"], ["Phones that were offline during the purge still show the email when they reconnect. Some staff open it for the first time hours later.", "Telefoner som saknade nät under rensningen visar fortfarande mejlet när de kopplar upp igen. En del anställda öppnar det för första gången flera timmar senare."], ["Some phones still showed the lure after the purge.", "En del telefoner visade fortfarande betet efter rensningen."])
            ]),
            ir("i7", { chosen: "C" }, ["The warning email", "Varningsmejlet"], [
              io(["Reports pour in", "Rapporterna strömmar in"], ["After reading the warning, dozens of staff forward the lure to the security mailbox. For the first time, the SOC has a fuller list of who received it.", "Efter att ha läst varningen vidarebefordrar dussintals anställda betet till säkerhetsbrevlådan. För första gången har SOC en fylligare lista över vilka som fick det."], ["Staff forwarded the lure to security after the warning.", "Personalen vidarebefordrade betet till säkerhet efter varningen."]),
              io(["It reached them too", "Den nådde dem också"], ["The all-staff warning also landed in the compromised payroll mailbox. Whoever is using it now knows you have noticed.", "Varningen till all personal hamnade också i den kapade lönebrevlådan. Den som använder den vet nu att ni har märkt det."], ["Your warning also reached the compromised mailbox.", "Er varning nådde även den kapade brevlådan."]),
              io(["“The genuine follow-up”", "”Den äkta uppföljningen”"], ["A message appears in some inboxes quoting your warning and calling itself “the genuine follow-up”, with a link. Nobody can tell whether it is the attacker or a colleague's clumsy forward.", "Ett meddelande dyker upp i vissa inkorgar som citerar er varning och kallar sig ”den äkta uppföljningen”, med en länk. Ingen kan avgöra om det är angriparen eller en kollegas klumpiga vidarebefordran."], ["A message quoting your warning, with a link, is circulating.", "Ett meddelande som citerar er varning, med en länk, cirkulerar."], { reopen: true })
            ]),
            ir("i8", { chosen: "C" }, ["Nothing more than a warning", "Inget mer än en varning"], [
              io(["“I did enter it”", "”Jag skrev faktiskt in det”"], ["Several staff reply that they did enter their password on the page and ask what to do now. Nobody has prepared an answer.", "Flera anställda svarar att de faktiskt angav sitt lösenord på sidan och frågar vad de ska göra nu. Ingen har förberett något svar."], ["Several staff admitted entering their password and await instructions.", "Flera anställda har medgett att de angav lösenordet och väntar på besked."]),
              io(["No disruption", "Inga störningar"], ["Managers praise the warning for causing no disruption at all: nobody was signed out, and work went on as normal.", "Cheferna berömmer varningen för att den inte orsakade några störningar alls: ingen loggades ut, och arbetet fortsatte som vanligt."], ["Managers praised the warning for causing no disruption.", "Cheferna berömde varningen för att den inte störde arbetet."]),
              io(["Caught by the filter", "Fastnade i filtret"], ["The mail filter quarantines your own warning as suspicious for part of the staff. Nobody knows exactly how many never received it.", "E-postfiltret sätter er egen varning i karantän som misstänkt för en del av personalen. Ingen vet exakt hur många som aldrig fick den."], ["The mail filter quarantined the warning for part of the staff.", "E-postfiltret satte varningen i karantän för en del av personalen."])
            ])
          ]
        }),
        facilitator: fac(
          ["Trust is the attack surface. Watch whether the group reuses email to warn about email.", "Förtroende är angreppsytan. Se om gruppen använder e-post för att varna för e-post."],
          ["A purge, session revocation for every victim and a warning through a trusted channel.", "Rensning, återkallelse av sessioner för varje offer och en varning via en betrodd kanal."],
          [["Ask: how will staff know your warning is genuine?", "Fråga: hur ska personalen veta att er varning är äkta?"]]
        )
      },
      {
        id: "p5",
        priority: 1,
        clock: 1440,
        title: L(["An app that never logs out", "En app som aldrig loggar ut"]),
        twist: L(["An OAuth app the attacker consented to still reads the mailbox — after every reset.", "En OAuth-app som angriparen godkände läser fortfarande e-posten – efter varje byte."]),
        twistKind: "scope",
        reconsider: { decision: "d2", pressure: { en: "An app the attacker consented to still reads the mailbox after every reset. Was revoking sessions enough, or did it only look enough?", sv: "En app som angriparen gav sitt medgivande till läser fortfarande brevlådan efter varje återställning. Räckte det att återkalla sessionerna, eller såg det bara ut att räcka?" } },
        assumptionChallenged: L(["Resetting passwords and revoking sessions removed all access.", "Nya lösenord och återkallade sessioner tog bort all åtkomst."]),
        reveals: ["hf-oauth"],
        narrative: L([
          "The next day, {{time.T+1440|clock}}. Every affected password has been reset, every session revoked, and the relay page is blocked. The team expected a quiet day.\n\nInstead, the logs show mail still being read from an unfamiliar location. No password was used and no prompt was sent. Something is still inside, and it does not care about passwords.",
          "Nästa dag, klockan {{time.T+1440|clock}}. Varje berört lösenord har bytts, varje session har återkallats och den förmedlande sidan är blockerad. Teamet räknade med en lugn dag.\n\nI stället visar loggarna att e-post fortfarande läses från en okänd plats. Inget lösenord användes och ingen förfrågan skickades. Något finns fortfarande kvar, och det bryr sig inte om lösenord."
        ]),
        injects: [
          inj("i5-1", 1440, "forensicFinding", "soc", "critical", "confirmed", [
            "An application called “Mail Archive Helper” has delegated access to read and send mail for the payroll account and two of the users who clicked. Consent was granted through the stolen sessions. App access is not revoked by a password reset.",
            "En applikation som heter ”Mail Archive Helper” har delegerad åtkomst att läsa och skicka e-post för lönekontot och två av användarna som klickade. Samtycket gavs via de stulna sessionerna. Appens åtkomst återkallas inte av ett lösenordsbyte."
          ], { headline: ["Malicious app consent", "Skadligt samtycke till app"], reveals: ["hf-oauth"], tests: ["lo1"] })
        ],
        questions: {
          technical: [
            q("How do you find every app consent granted in the last weeks?", "Hur hittar ni varje samtycke till appar som har getts de senaste veckorna?", ["cloudLead", "socLead"]),
            q("Should users be able to consent to apps at all?", "Ska användare över huvud taget kunna ge samtycke till appar?", ["cloudLead", "ciso"]),
            q("Which of your earlier actions assumed a reset was enough?", "Vilka av era tidigare åtgärder förutsatte att ett lösenordsbyte räckte?", ["socLead"], "d4")
          ],
          executive: [
            q("Does the continued access change what you must notify?", "Ändrar den fortsatta åtkomsten vad ni måste anmäla?", ["dpo", "legal"]),
            q("Who signs off that the attacker is really out?", "Vem intygar att angriparen verkligen är ute?", ["ciso", "ceo"]),
            q("Does this change your view on last night's first decision?", "Ändrar det här er syn på nattens första beslut?", ["incidentCommander"], "d1")
          ]
        },
        challenges: [ch("Blocking user consent will break apps some teams rely on.", "Att spärra användarnas samtycke kommer att slå ut appar som vissa team är beroende av.")],
        decision: dec("d5", "ciso", ["How do you remove persistent access?", "Hur tar ni bort den bestående åtkomsten?"], [
          ["Revoke the app everywhere, review all recent consents and require admin approval for new apps.", "Återkalla appen överallt, granska alla nya samtycken och kräv administratörsgodkännande för nya appar."],
          ["Revoke this app only.", "Återkalla bara den här appen."],
          ["Monitor the app to learn what it collects.", "Bevaka appen för att se vad den samlar in."]
        ], {
          knowns: [["App consent survived every reset.", "Samtycket till appen överlevde alla byten."]],
          uncertainties: [["Whether other apps were consented.", "Om andra appar har fått samtycke."]],
          tradeoffs: {
            operational: ["Admin approval slows legitimate tools.", "Administratörsgodkännande saktar ner legitima verktyg."],
            security: ["Any consent left behind is a backdoor.", "Varje samtycke som lämnas kvar är en bakdörr."],
            legal: ["Continued access extends the breach.", "Fortsatt åtkomst förlänger incidenten."],
            reputational: ["“Still reading our mail” would be devastating.", "”Läser fortfarande vår e-post” vore förödande."]
          },
          evaluation: [["Treats app consents as persistence", "Behandlar samtycken till appar som persistens"]],
          pushback: {
            A: [
              pb(["Apps teams depend on", "Appar som team är beroende av"], ["The consent review finds dozens of apps that staff have approved, including a scheduling tool one department uses every day. Nobody can vouch for half of them. Do you revoke everything you cannot vouch for, and who explains it to the teams that stop working?", "Granskningen av samtycken hittar dussintals appar som personalen har godkänt, bland annat ett planeringsverktyg som en avdelning använder varje dag. Ingen kan gå i god för hälften av dem. Återkallar ni allt ni inte kan gå i god för, och vem förklarar det för de team som slutar fungera?"]),
              pb(["A queue at the cloud team", "Kö hos molnteamet"], ["With admin approval required, every new app request now goes to a small cloud team that is still cleaning up the incident. Within a day the queue is long and managers complain. Who approves, how fast, and what happens when people find ways around it?", "När administratörsgodkännande krävs går varje ny appförfrågan till ett litet molnteam som fortfarande städar efter incidenten. Inom ett dygn är kön lång och chefer klagar. Vem godkänner, hur snabbt, och vad händer när folk hittar vägar runt det?"]),
              pb(["How far back?", "Hur långt bakåt?"], ["The audit log for app consents only goes back a limited time. Anything granted before that is just a list of apps with no record of who approved them or when. Does your review really cover everything, and what do you do about the consents you cannot explain?", "Granskningsloggen för samtycken till appar sträcker sig bara en begränsad tid bakåt. Allt som godkändes före det är bara en lista med appar utan uppgift om vem som godkände dem eller när. Täcker er granskning verkligen allt, och vad gör ni med samtyckena ni inte kan förklara?"])
            ],
            B: [
              pb(["Only one name checked", "Bara ett namn kontrollerat"], ["The stolen sessions could have approved other apps for other users, under other harmless-sounding names. You have removed the one you found. How do you know there is not another, and what would make you look?", "De stulna sessionerna kan ha godkänt andra appar för andra användare, under andra oskyldigt klingande namn. Ni har tagit bort den ni hittade. Hur vet ni att det inte finns fler, och vad skulle få er att leta?"]),
              pb(["Nothing stops the next one", "Inget stoppar nästa"], ["Users can still approve any app on their own. Tomorrow, one more phished session could grant the next “helper” app the same access. Have you removed the threat, or only this copy of it?", "Användarna kan fortfarande godkänna vilken app som helst på egen hand. I morgon kan ännu en kapad session ge nästa ”hjälpapp” samma åtkomst. Har ni tagit bort hotet, eller bara den här kopian av det?"]),
              pb(["Can you sign that it ended?", "Kan ni intyga att det är slut?"], ["The data protection officer needs to state in the notification when the attacker's access ended. With one app revoked and no wider review, can anyone sign that statement, and what happens if it later proves wrong?", "Dataskyddsombudet måste ange i anmälan när angriparens åtkomst upphörde. Med en enda app återkallad och ingen bredare granskning, kan någon skriva under på det, och vad händer om det senare visar sig vara fel?"])
            ],
            C: [
              pb(["It is reading your response", "Den läser er hantering"], ["Every hour you watch, the app keeps reading the payroll mailbox, including today's messages about the incident and about affected staff. Is what you learn worth letting the attacker read your response plans as you write them?", "Varje timme ni bevakar fortsätter appen att läsa lönebrevlådan, inklusive dagens meddelanden om incidenten och om berörd personal. Är det ni lär er värt att angriparen läser era planer medan ni skriver dem?"]),
              pb(["It can also send", "Den kan också skicka"], ["The app has permission to send mail as payroll, not only to read it. If it sends the next lure while you are watching, staff will have been phished by an account you knew was compromised. Who answers for that?", "Appen har behörighet att skicka e-post som lön, inte bara att läsa. Om den skickar nästa bete medan ni bevakar har personalen blivit lurad av ett konto som ni visste var kapat. Vem står till svars för det?"]),
              pb(["Legal wants it in writing", "Juristerna vill ha det skriftligt"], ["Legal says that knowingly letting an outsider keep access to personal data extends the breach, and must be reported that way. They want a written decision, with a name and a time limit. Who signs it?", "Juristerna säger att om ni medvetet låter en utomstående behålla åtkomst till personuppgifter förlängs incidenten, och det måste anmälas så. De vill ha ett skriftligt beslut, med namn och tidsgräns. Vem skriver under?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["The consent sweep", "Genomgången av samtycken"], [
              io(["The reading stops", "Läsningen upphör"], ["Mail access from the unfamiliar location ends as soon as the app is revoked. The SOC confirms nothing has read the mailbox since.", "Åtkomsten till e-posten från den okända platsen upphör så fort appen återkallas. SOC bekräftar att ingenting har läst brevlådan sedan dess."], ["Mail reading from the unknown location stopped when the app was revoked.", "Läsningen av e-post från den okända platsen upphörde när appen återkallades."]),
              io(["Payroll integration revoked", "Lönekopplingen återkallad"], ["The sweep also removed the payroll provider's integration, which used the same kind of consent. Next month's salary changes cannot be sent until it is restored, and admin approval for it is now your bottleneck.", "Genomgången tog även bort lönetjänstleverantörens koppling, som använde samma typ av samtycke. Nästa månads löneändringar kan inte skickas förrän den är återställd, och administratörsgodkännandet för den är nu er flaskhals."], ["The payroll provider's integration was revoked in the sweep.", "Lönetjänstleverantörens koppling återkallades i genomgången."], { reopen: true }),
              io(["Two unknown apps", "Två okända appar"], ["The review finds two more apps with mail access that nobody recognises. They may be leftovers from an old pilot, or something else. Their owners cannot be found today.", "Granskningen hittar två appar till med åtkomst till e-post som ingen känner igen. De kan vara rester från ett gammalt pilotprojekt, eller något annat. Deras ägare går inte att hitta i dag."], ["Two unrecognised apps with mail access were found; their purpose is unclear.", "Två okända appar med åtkomst till e-post hittades; deras syfte är oklart."])
            ]),
            ir("i2", { notChosen: "A" }, ["Other consents unchecked", "Andra samtycken okontrollerade"], [
              io(["A new consent today", "Ett nytt samtycke i dag"], ["An employee reports that this morning they accepted an access request from an app that “looked like the old one”. Users can still consent to apps, and nobody has checked what this one is.", "En anställd berättar att hen i morse godkände en begäran om åtkomst från en app som ”såg ut som den gamla”. Användare kan fortfarande ge samtycke till appar, och ingen har kontrollerat vad den här är."], ["A user consented to an unfamiliar app today; nobody has checked it.", "En användare gav i dag samtycke till en okänd app; ingen har kontrollerat den."], { reopen: true }),
              io(["Audit wants proof", "Revisionen vill ha bevis"], ["Internal audit asks for evidence that no other app still has access to mail or files. Nobody can produce it, because nobody has looked.", "Internrevisionen begär belägg för att ingen annan app fortfarande har åtkomst till e-post eller filer. Ingen kan ta fram det, eftersom ingen har tittat."], ["Internal audit has asked for proof that no other app has access.", "Internrevisionen har begärt belägg för att ingen annan app har åtkomst."]),
              io(["A familiar name?", "Ett bekant namn?"], ["Someone in IT says “Mail Archive Helper” sounds like a tool a team tried last year. Others think it is a lookalike. The discussion takes up the rest of the meeting.", "Någon på IT säger att ”Mail Archive Helper” låter som ett verktyg som ett team testade förra året. Andra tror att det är en efterapning. Diskussionen tar upp resten av mötet."], ["Some in IT believe the app's name resembles an old trial tool.", "Några på IT tror att appens namn liknar ett gammalt testverktyg."])
            ]),
            ir("i3", { chosen: "A" }, ["Admin approval in force", "Administratörsgodkännande gäller"], [
              io(["The first block", "Den första spärren"], ["Within hours, the new rule stops a consent request from an app nobody has heard of. The cloud lead calls it proof that the policy works.", "Inom några timmar stoppar den nya regeln en begäran om samtycke från en app som ingen har hört talas om. Molnansvarig kallar det ett bevis på att regeln fungerar."], ["Admin approval blocked a consent request from an unknown app.", "Administratörsgodkännandet stoppade en begäran från en okänd app."]),
              io(["A missed deadline", "En missad tidsfrist"], ["A team's reporting tool needs fresh approval, and its report to an external body is due today. The approval does not come in time.", "Ett teams rapporteringsverktyg behöver nytt godkännande, och teamets rapport till en extern instans ska in i dag. Godkännandet kommer inte i tid."], ["A team missed an external deadline waiting for app approval.", "Ett team missade en extern tidsfrist i väntan på godkännande av en app."]),
              io(["Mail goes home", "E-posten går hem"], ["Some staff start forwarding work mail to personal accounts so they can keep using their own tools.", "En del anställda börjar vidarebefordra jobbmejl till privata konton för att kunna fortsätta använda sina egna verktyg."], ["Some staff forward work mail to personal accounts to avoid approval.", "En del anställda vidarebefordrar jobbmejl till privata konton för att slippa godkännandet."], { reopen: true })
            ]),
            ir("i4", { chosen: "A" }, ["What the sweep shows", "Vad genomgången visar"], [
              io(["Nothing else recent", "Inget annat nyligen"], ["The review of the past month's consents finds nothing else suspicious. The team is confident the problem is gone.", "Granskningen av den senaste månadens samtycken hittar inget annat misstänkt. Teamet är säkert på att problemet är borta."], ["The past month's consents showed nothing else suspicious.", "Den senaste månadens samtycken visade inget annat misstänkt."]),
              io(["Whole mailboxes copied", "Hela brevlådor kopierade"], ["The app's activity log shows it had downloaded the full contents of three mailboxes before it was revoked.", "Appens aktivitetslogg visar att den hade laddat ner hela innehållet i tre brevlådor innan den återkallades."], ["The app copied three whole mailboxes before it was revoked.", "Appen kopierade tre hela brevlådor innan den återkallades."], { meters: { regulator: 1 } }),
              io(["What about our contacts?", "Vad gäller våra kontakter?"], ["The two other users whose mail the app could read ask whether they must warn the customers and partners they write to. Nobody has an answer.", "De två andra användarna vars e-post appen kunde läsa frågar om de måste varna de kunder och partner de skriver till. Ingen har något svar."], ["Two affected users ask whether their contacts must be warned.", "Två berörda användare frågar om deras kontakter måste varnas."])
            ]),
            ir("i5", { chosen: "B" }, ["One app removed", "En app borttagen"], [
              io(["Told to the board", "Meddelat styrelsen"], ["The removal takes ten minutes. The CIO tells the board that the persistent access is gone.", "Borttagningen tar tio minuter. CIO meddelar styrelsen att den bestående åtkomsten är borta."], ["The CIO has told the board the persistent access is gone.", "CIO har meddelat styrelsen att den bestående åtkomsten är borta."]),
              io(["Tokens already issued", "Redan utfärdade token"], ["The cloud provider's documentation says tokens already issued to the app may stay valid for a while after consent is removed. Nobody knows how long that is here.", "Molnleverantörens dokumentation säger att token som redan har utfärdats till appen kan vara giltiga en tid efter att samtycket tagits bort. Ingen vet hur länge det gäller här."], ["Tokens already issued to the app may stay valid for a while.", "Token som redan utfärdats till appen kan vara giltiga en tid."]),
              io(["Evidence removed too", "Spåren försvann också"], ["Removing the app also removed details the investigators wanted about what it accessed. They are not pleased.", "När appen togs bort försvann även uppgifter som utredarna ville ha om vad den hade åtkomst till. De är inte nöjda."], ["Removing the app also removed details investigators wanted.", "Borttagningen av appen raderade även uppgifter som utredarna ville ha."], { reopen: true })
            ]),
            ir("i6", { chosen: "B" }, ["The rest of the tenant", "Resten av miljön"], [
              io(["A quiet afternoon", "En lugn eftermiddag"], ["No new consents appear in the logs for the rest of the day. The room relaxes.", "Inga nya samtycken dyker upp i loggarna under resten av dagen. Rummet slappnar av."], ["No new consents appeared for the rest of the day.", "Inga nya samtycken dök upp under resten av dagen."]),
              io(["One user at a time", "En användare i taget"], ["The service desk finds it has no way to see which apps a user has approved. Only the cloud team can check, one account at a time.", "Servicedesken upptäcker att den inte kan se vilka appar en användare har godkänt. Bara molnteamet kan kontrollera det, ett konto i taget."], ["Only the cloud team can check app consents, one user at a time.", "Bara molnteamet kan kontrollera samtycken till appar, en användare i taget."], { reopen: true }),
              io(["Used by many", "Används av många"], ["The app's publisher page says it is used by hundreds of organisations. Nobody can tell whether they are all victims or the app is partly legitimate.", "Appens utgivarsida säger att den används av hundratals organisationer. Ingen kan avgöra om alla är offer eller om appen delvis är legitim."], ["The app is listed as used by many organisations; its nature is unclear.", "Appen anges användas av många organisationer; dess natur är oklar."])
            ]),
            ir("i7", { chosen: "C" }, ["Watching the app", "Bevakningen av appen"], [
              io(["A clear pattern", "Ett tydligt mönster"], ["Monitoring shows the app reading the mailbox on a fixed hourly schedule. The investigators finally have a clear picture of how it works.", "Bevakningen visar att appen läser brevlådan enligt ett fast schema varje timme. Utredarna får äntligen en tydlig bild av hur den fungerar."], ["The app reads the mailbox on an hourly schedule.", "Appen läser brevlådan enligt ett schema varje timme."]),
              io(["Times, not content", "Tider, inte innehåll"], ["The logs show only when mail was accessed, not which messages. You are learning far less than you hoped.", "Loggarna visar bara när e-posten lästes, inte vilka meddelanden. Ni lär er betydligt mindre än ni hoppades."], ["Monitoring shows access times but not which messages were read.", "Bevakningen visar åtkomsttider men inte vilka meddelanden som lästes."]),
              io(["A week or not a day", "En vecka eller inte en dag till"], ["The SOC asks for a full week of monitoring to map the attacker's infrastructure. The data protection officer says not one more day.", "SOC vill ha en hel veckas bevakning för att kartlägga angriparens infrastruktur. Dataskyddsombudet säger inte en dag till."], ["The SOC and the DPO disagree on how long monitoring may run.", "SOC och dataskyddsombudet är oense om hur länge bevakningen får pågå."], { reopen: true })
            ]),
            ir("i8", { chosen: "C" }, ["While you watch", "Medan ni bevakar"], [
              io(["Nothing sent", "Inget skickat"], ["During the first day of monitoring the app reads but sends nothing. The gamble seems to be paying off.", "Under bevakningens första dag läser appen men skickar ingenting. Chansningen verkar löna sig."], ["The app sent no mail during the first day of monitoring.", "Appen skickade ingen e-post under bevakningens första dag."]),
              io(["A new location", "En ny plats"], ["The app's traffic suddenly comes from a different location. The monitoring team loses its picture of who is behind it.", "Appens trafik kommer plötsligt från en annan plats. Bevakningsteamet tappar bilden av vem som ligger bakom."], ["The app's traffic now comes from a new location.", "Appens trafik kommer nu från en ny plats."]),
              io(["The user asks why", "Användaren frågar varför"], ["The payroll administrator sees “Mail Archive Helper” in their account's app list and asks why it is still allowed if it is malicious.", "Löneadministratören ser ”Mail Archive Helper” i kontots applista och frågar varför den fortfarande är tillåten om den är skadlig."], ["The payroll administrator has asked why the app is still allowed.", "Löneadministratören har frågat varför appen fortfarande är tillåten."])
            ])
          ]
        }),
        facilitator: fac(
          ["The persistence lesson for cloud identity.", "Lärdomen om persistens för identiteter i molnet."],
          ["All suspicious consents revoked and admin approval required for new apps.", "Alla misstänkta samtycken återkallade och administratörsgodkännande krävs för nya appar."],
          [["Ask: what else survives a password reset?", "Fråga: vad mer överlever ett lösenordsbyte?"]]
        )
      },
      {
        id: "p6",
        priority: 2,
        clock: 1500,
        title: L(["Salaries in the wrong hands", "Löner i fel händer"]),
        twist: L(["Employees start receiving fraud attempts that quote their own salary.", "Anställda börjar få bedrägeriförsök som citerar deras egen lön."]),
        twistKind: "impact",
        branches: [
          { when: { decision: "d4", option: "A" }, narrativeAppend: { en: "Because sessions were revoked for everyone who clicked, the sales team was signed out in the middle of a customer tender and lost the morning.", sv: "Eftersom sessionerna återkallades för alla som klickade loggades säljteamet ut mitt i ett kundanbud och förlorade förmiddagen." } }
        ],
        assumptionChallenged: L(["The stolen data has not been used yet.", "De stulna uppgifterna har inte använts ännu."]),
        narrative: L([
          "{{time.T+1500|clock}}. HR forwards several text messages that employees received on their private phones over lunch.\n\nThe messages look like they come from payroll, and they are frighteningly specific. The staff who received them want to know how a stranger could know such details about them.",
          "Klockan {{time.T+1500|clock}}. HR vidarebefordrar flera sms som anställda fick på sina privata telefoner under lunchen.\n\nMeddelandena ser ut att komma från lön, och de är skrämmande specifika. De anställda som fick dem vill veta hur en främling kan känna till sådana detaljer om dem."
        ]),
        injects: [
          inj("i6-1", 1500, "sms", "employee", "high", "confirmed", [
            "“Hi, this is payroll. Your salary of [exact amount] could not be paid. Confirm your bank login here to receive it today.”",
            "”Hej, det här är lönefunktionen. Din lön på [exakt belopp] kunde inte betalas ut. Bekräfta din bankinloggning här för att få den i dag.”"
          ], { tests: ["lo2", "lo4"] })
        ],
        questions: {
          technical: [
            q("How can employees verify real messages from payroll?", "Hur kan anställda verifiera äkta meddelanden från lönefunktionen?", ["itOps", "ciso"]),
            q("What else from the files could be used against staff?", "Vad mer i filerna kan användas mot personalen?", ["socLead"]),
            q("Did the persistent access you removed still leak data first?", "Hann den bestående åtkomst ni tog bort läcka data först?", ["socLead"], "d5")
          ],
          executive: [
            q("What support do you give employees targeted by fraud?", "Vilket stöd ger ni anställda som utsätts för bedrägeriförsök?", ["hr", "ceo"]),
            q("Do you report the fraud attempts to the police?", "Polisanmäler ni bedrägeriförsöken?", ["legal"]),
            q("Did you inform staff early enough with your earlier decision?", "Informerade ni personalen tillräckligt tidigt med ert tidigare beslut?", ["hr"], "d3")
          ]
        },
        challenges: [ch("The fraud uses real salary figures, so it is very convincing.", "Bedrägerierna använder verkliga lönebelopp och är därför mycket övertygande.")],
        decision: dec("d6", "ceo", ["How do you protect employees?", "Hur skyddar ni de anställda?"], [
          ["A clear all-staff warning, a verification number and practical help for anyone who responded.", "En tydlig varning till all personal, ett nummer för verifiering och praktisk hjälp till alla som har svarat."],
          ["A warning on the intranet.", "En varning på intranätet."],
          ["Advise staff to contact their bank.", "Råd till personalen att kontakta sin bank."]
        ], {
          knowns: [["Fraud messages quote real salaries.", "Bedrägerimeddelandena citerar verkliga löner."]],
          uncertainties: [["How many employees have responded.", "Hur många anställda som har svarat."]],
          tradeoffs: {
            operational: ["Helping individuals takes HR time.", "Att hjälpa enskilda tar tid för HR."],
            security: ["Warnings reduce successful fraud.", "Varningar minskar antalet lyckade bedrägerier."],
            legal: ["Duty of care towards employees.", "Arbetsgivarens omsorgsplikt mot de anställda."],
            reputational: ["Staff will remember who helped them.", "Personalen kommer att minnas vem som hjälpte dem."]
          },
          evaluation: [["Offers practical help, not only warnings", "Erbjuder praktisk hjälp, inte bara varningar"]],
          pushback: {
            A: [
              pb(["Who answers the number?", "Vem svarar i numret?"], ["Within an hour of announcing the verification number, there is a queue of worried employees. HR and payroll are the only people who can answer, and they are also handling the incident. Who staffs the line, and for how many days?", "Inom en timme efter att verifieringsnumret gått ut finns en kö av oroliga anställda. HR och lön är de enda som kan svara, och de hanterar också incidenten. Vem bemannar linjen, och i hur många dagar?"]),
              pb(["Do you pay them back?", "Ersätter ni dem?"], ["One employee gave away their bank login and has lost money. They ask whether the employer will cover it, since the salary details came from your systems. If you pay one, you may have to pay all. What does “practical help” mean in money?", "En anställd lämnade ut sin bankinloggning och har förlorat pengar. Hen frågar om arbetsgivaren står för det, eftersom löneuppgifterna kom från era system. Betalar ni för en kan ni behöva betala för alla. Vad betyder ”praktisk hjälp” i pengar?"]),
              pb(["A fake verification number", "Ett falskt verifieringsnummer"], ["Hours after your warning, staff receive a new text claiming to come from your verification service, with a different number. Your own safeguard is now a lure. How do people know which number is real, and do you change it?", "Några timmar efter er varning får personal ett nytt sms som påstås komma från er verifieringstjänst, med ett annat nummer. Ert eget skydd har blivit ett bete. Hur ska folk veta vilket nummer som är äkta, och byter ni det?"])
            ],
            B: [
              pb(["The most exposed see it last", "De mest utsatta ser det sist"], ["Employees on sick leave, whose details were in the files, rarely open the intranet, and neither do many staff without desks. The people most likely to be targeted are the least likely to see your notice. How do you reach them?", "Sjukskrivna medarbetare, vars uppgifter fanns i filerna, öppnar sällan intranätet, och det gör inte heller många utan eget skrivbord. De som mest troligt blir måltavlor är de som minst troligt ser ert meddelande. Hur når ni dem?"]),
              pb(["Click here to stay safe", "Klicka här för att vara säker"], ["To read the warning, staff must follow a link and sign in, days after being told not to trust sign-in links about salaries. Some refuse to click. Is the intranet the right channel for a warning about this kind of fraud?", "För att läsa varningen måste personalen följa en länk och logga in, några dagar efter att de fått höra att de inte ska lita på inloggningslänkar om löner. En del vägrar klicka. Är intranätet rätt kanal för en varning om just det här bedrägeriet?"]),
              pb(["Already too late for some", "Redan för sent för några"], ["HR reports that several employees have already answered the texts and entered their bank logins. A notice on the intranet does nothing for them. Who helps the people who already fell for it, and is a notice really your whole response?", "HR meddelar att flera anställda redan har svarat på sms:en och angett sina bankinloggningar. Ett meddelande på intranätet gör ingenting för dem. Vem hjälper dem som redan har gått på det, och är ett meddelande verkligen hela er insats?"])
            ],
            C: [
              pb(["The bank needs a transaction", "Banken behöver en transaktion"], ["Employees who call their banks are told there is little to do until a specific fraudulent payment appears. They come back to HR, frustrated. Is pointing them to the bank help, or a way of passing the problem on?", "Anställda som ringer sin bank får höra att det inte går att göra mycket förrän en specifik bedräglig betalning syns. De kommer tillbaka till HR, frustrerade. Är det hjälp att hänvisa till banken, eller ett sätt att lämpa över problemet?"]),
              pb(["Your leak, our problem", "Er läcka, vårt problem"], ["The union representative puts it bluntly: the employer's systems leaked staff salaries, and the employer's advice is for staff to call their own banks. They ask what the company itself will do. What is your answer?", "Det fackliga ombudet säger det rakt ut: arbetsgivarens system läckte personalens löner, och arbetsgivarens råd är att de anställda ska ringa sin egen bank. Hen frågar vad företaget självt tänker göra. Vad svarar ni?"]),
              pb(["The next trick is different", "Nästa trick är ett annat"], ["The files contain more than salaries: names, managers, sick leave. The next message might not ask for a bank login at all, but pretend to be a manager or a health service. Does advice about the bank cover what is coming?", "Filerna innehåller mer än löner: namn, chefer, sjukfrånvaro. Nästa meddelande kanske inte alls ber om en bankinloggning, utan utger sig för att vara en chef eller vården. Täcker råd om banken det som kan komma?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["The verification line opens", "Verifieringsnumret öppnar"], [
              io(["The line is busy", "Linjen är upptagen"], ["The verification number rings all afternoon. Several employees had already given away their bank login, and HR helps them call their banks before money moves.", "Verifieringsnumret ringer hela eftermiddagen. Flera anställda hade redan lämnat ut sin bankinloggning, och HR hjälper dem att ringa sina banker innan pengar flyttas."], ["Several employees had responded to the fraud and are getting help.", "Flera anställda hade svarat på bedrägeriet och får nu hjälp."]),
              io(["The fraudsters copy it", "Bedragarna kopierar det"], ["By evening, a new wave of text messages quotes your verification number with one digit changed. Your own warning has become part of the lure.", "Till kvällen citerar en ny våg sms ert verifieringsnummer med en siffra ändrad. Er egen varning har blivit en del av betet."], ["Fraud messages now imitate your verification number.", "Bedrägerimeddelandena efterliknar nu ert verifieringsnummer."], { reopen: true }),
              io(["Who pays it back?", "Vem betalar tillbaka?"], ["Employees who lost money ask whether the company will compensate them, since the data came from your systems. Legal has no answer yet.", "Anställda som har förlorat pengar frågar om företaget kommer att ersätta dem, eftersom uppgifterna kom från era system. Juristerna har inget svar ännu."], ["Employees who lost money have asked for compensation.", "Anställda som har förlorat pengar har begärt ersättning."])
            ]),
            ir("i2", { notChosen: "A" }, ["No direct help offered", "Ingen direkt hjälp erbjuden"], [
              io(["Savings gone", "Sparpengarna borta"], ["An employee gave their bank login to the fake payroll message and lost their savings. Their partner calls HR in tears and asks why the company did not warn them directly.", "En anställd lämnade ut sin bankinloggning till det falska lönemeddelandet och förlorade sina sparpengar. Hens partner ringer HR gråtande och frågar varför företaget inte varnade dem direkt."], ["At least one employee lost savings to the fraud.", "Minst en anställd har förlorat sparpengar på bedrägeriet."], { reopen: true }),
              io(["A staff-run chat", "En chatt som personalen driver"], ["Employees set up their own group chat to warn each other. It catches some fraud, but it is also spreading a rumour that the company sold their data.", "Anställda startar en egen gruppchatt för att varna varandra. Den fångar en del bedrägerier, men sprider också ett rykte om att företaget har sålt deras uppgifter."], ["A staff-run chat is spreading both warnings and rumours.", "En chatt som personalen driver sprider både varningar och rykten."]),
              io(["Fewer than feared", "Färre än befarat"], ["The banks report only a handful of suspicious logins from your staff. It looks like the fraud reached fewer people than feared, though nobody knows how many messages were sent.", "Bankerna rapporterar bara ett fåtal misstänkta inloggningar från er personal. Det ser ut som att bedrägeriet nådde färre än befarat, men ingen vet hur många meddelanden som skickades."], ["Banks have seen only a few suspicious logins from staff so far.", "Bankerna har hittills bara sett ett fåtal misstänkta inloggningar från personalen."])
            ]),
            ir("i3", { chosen: "A" }, ["The all-staff warning", "Varningen till all personal"], [
              io(["Reports instead of replies", "Rapporter i stället för svar"], ["Staff start reporting the texts instead of answering them. HR collects dozens of reports within an hour.", "Personalen börjar rapportera sms:en i stället för att svara på dem. HR samlar in dussintals rapporter inom en timme."], ["Staff have reported dozens of fraud texts to HR.", "Personalen har rapporterat dussintals bedrägeri-sms till HR."]),
              io(["Families targeted", "Familjerna blir måltavlor"], ["A new wave of messages reaches employees' relatives, quoting the employee's salary and asking for help with a “failed payment”. Your warning only went to staff.", "En ny våg meddelanden når de anställdas anhöriga, citerar den anställdes lön och ber om hjälp med en ”misslyckad betalning”. Er varning gick bara till personalen."], ["Fraud messages have started reaching employees' relatives.", "Bedrägerimeddelanden har börjat nå de anställdas anhöriga."], { reopen: true }),
              io(["Evidence for the police", "Bevis till polisen"], ["Legal files a police report. The police ask for a screenshot of every fraud message, and staff must send in what is on their private phones.", "Juristerna gör en polisanmälan. Polisen vill ha en skärmbild av varje bedrägerimeddelande, och personalen måste skicka in det som finns i deras privata telefoner."], ["The police want screenshots of every fraud message.", "Polisen vill ha skärmbilder av varje bedrägerimeddelande."])
            ]),
            ir("i4", { chosen: "A" }, ["Practical help", "Praktisk hjälp"], [
              io(["A priority line", "En prioriterad linje"], ["The company's own bank opens a priority line for affected staff, whichever bank they use. It is the most practical help anyone has offered.", "Företagets egen bank öppnar en prioriterad linje för berörd personal, oavsett vilken bank de har. Det är den mest praktiska hjälp någon har erbjudit."], ["The company's bank opened a priority line for affected staff.", "Företagets bank har öppnat en prioriterad linje för berörd personal."]),
              io(["Too ashamed to ask", "För skamsna för att be"], ["Getting help means admitting you gave away your bank login. HR hears that some who did will not come forward.", "Att få hjälp innebär att erkänna att man lämnat ut sin bankinloggning. HR får höra att en del som gjorde det inte tänker höra av sig."], ["Some victims will not come forward for help.", "En del drabbade tänker inte be om hjälp."]),
              io(["The next payroll", "Nästa lönekörning"], ["Support work has pulled HR and payroll staff away from preparing the next salary run, which is now behind schedule.", "Stödarbetet har dragit bort HR- och lönepersonal från förberedelserna inför nästa lönekörning, som nu ligger efter."], ["Support work has put the next payroll run behind schedule.", "Stödarbetet har gjort att nästa lönekörning ligger efter."])
            ]),
            ir("i5", { chosen: "B" }, ["The notice is posted", "Meddelandet publiceras"], [
              io(["Most staff opened it", "De flesta öppnade det"], ["The intranet statistics show most staff opened the notice within a day. It looks like a success.", "Intranätets statistik visar att de flesta anställda öppnade meddelandet inom ett dygn. Det ser ut som en framgång."], ["Most staff opened the intranet notice within a day.", "De flesta anställda öppnade meddelandet på intranätet inom ett dygn."]),
              io(["A fake copy", "En falsk kopia"], ["A new fraud text links to a convincing copy of your intranet notice, complete with a sign-in page.", "Ett nytt bedrägeri-sms länkar till en övertygande kopia av ert intranätmeddelande, komplett med en inloggningssida."], ["A fake copy of your notice with a sign-in page is circulating.", "En falsk kopia av ert meddelande med en inloggningssida cirkulerar."], { reopen: true }),
              io(["Too careful", "För försiktigt"], ["Legal softened the wording so much that staff do not understand that they are personally targeted.", "Juristerna mildrade formuleringarna så mycket att personalen inte förstår att de själva är måltavlor."], ["The notice left staff unsure whether they are personally at risk.", "Meddelandet lämnade personalen osäker på om de själva är i riskzonen."])
            ]),
            ir("i6", { chosen: "B" }, ["Who sees it", "Vem som ser det"], [
              io(["Pinned up in depots", "Uppsatt i depåerna"], ["Some managers print the notice and pin it up where staff without desks can see it. It reaches people the intranet would not.", "En del chefer skriver ut meddelandet och sätter upp det där personal utan skrivbord ser det. Det når folk som intranätet inte skulle nå."], ["Managers have pinned printed copies up for staff without desks.", "Chefer har satt upp utskrifter för personal utan skrivbord."]),
              io(["The union wants meetings", "Facket vill ha möten"], ["The union says a notice on the intranet is not enough and demands meetings with affected staff this week.", "Facket säger att ett meddelande på intranätet inte räcker och kräver möten med berörd personal den här veckan."], ["The union has demanded direct meetings with affected staff.", "Facket har krävt direkta möten med berörd personal."], { reopen: true }),
              io(["Salaries in the comments", "Löner i kommentarerna"], ["Comments are open on the notice. Employees post the fraud texts they got, salary figures included, for colleagues to see.", "Kommentarer är öppna på meddelandet. Anställda lägger ut de bedrägeri-sms de fått, lönebelopp och allt, så att kollegorna ser dem."], ["Staff posted fraud texts quoting their salaries in the comments.", "Anställda har lagt ut bedrägeri-sms med sina löner i kommentarerna."])
            ]),
            ir("i7", { chosen: "C" }, ["Calling the bank", "Att ringa banken"], [
              io(["Banks act fast", "Bankerna agerar snabbt"], ["Several banks block online access quickly for staff who call. Those employees feel protected.", "Flera banker spärrar snabbt internetbanken för anställda som ringer. De anställda känner sig skyddade."], ["Several banks quickly blocked access for staff who called.", "Flera banker spärrade snabbt åtkomsten för anställda som ringde."]),
              io(["Hours in the queue", "Timmar i kö"], ["The banks' phone lines are jammed. Staff wait for hours, and some give up before getting through.", "Bankernas telefonlinjer är överbelastade. Personalen väntar i timmar, och en del ger upp innan de kommer fram."], ["Staff wait hours to reach their banks; some have given up.", "Personalen väntar i timmar på sina banker; en del har gett upp."]),
              io(["A letter from you", "Ett brev från er"], ["Banks ask for written confirmation from the employer that the data was stolen, before treating cases as fraud. HR has no template.", "Bankerna vill ha skriftlig bekräftelse från arbetsgivaren på att uppgifterna har stulits innan de behandlar ärendena som bedrägerier. HR har ingen mall."], ["Banks want written confirmation of the breach from the employer.", "Bankerna vill ha skriftlig bekräftelse på incidenten från arbetsgivaren."], { reopen: true })
            ]),
            ir("i8", { chosen: "C" }, ["Left to themselves", "Lämnade åt sig själva"], [
              io(["Few calls to HR", "Få samtal till HR"], ["Hardly anyone contacts HR about the fraud. Management takes it as a sign the advice is working.", "Nästan ingen kontaktar HR om bedrägerierna. Ledningen tar det som ett tecken på att rådet fungerar."], ["Few employees have contacted HR about the fraud.", "Få anställda har kontaktat HR om bedrägerierna."]),
              io(["“Call your bank”", "”Ring er bank”"], ["A local newspaper reports that the company's answer to the leak of staff salaries was to tell staff to call their banks.", "En lokaltidning rapporterar att företagets svar på läckan av personalens löner var att be dem ringa sina banker."], ["A local paper has reported the “call your bank” advice.", "En lokaltidning har rapporterat om rådet att ringa banken."], { meters: { media: 1 } }),
              io(["The bank calls you", "Banken ringer er"], ["Staff start receiving calls from people claiming to be their bank, following up “your report”. Nobody knows how they knew.", "Anställda börjar få samtal från personer som påstår sig ringa från deras bank och följer upp ”er anmälan”. Ingen vet hur de visste."], ["Staff have received calls from people posing as their bank.", "Anställda har fått samtal från personer som utger sig för att vara deras bank."])
            ])
          ]
        }),
        facilitator: fac(
          ["The harm reaches people's private lives. Look for care.", "Skadan når människors privatliv. Se efter omsorg."],
          ["A fast, clear warning, verification routes and help for victims.", "En snabb och tydlig varning, sätt att verifiera och hjälp till de drabbade."],
          [["Ask: what would make this fraud fail?", "Fråga: vad skulle få det här bedrägeriet att misslyckas?"]]
        )
      },
      {
        id: "p7",
        priority: 3,
        clock: 2880,
        title: L(["Whose fault?", "Vems fel?"]),
        twist: L(["HR wants to discipline the user who pressed “approve”. Security says the design was the failure.", "HR vill vidta disciplinåtgärder mot användaren som tryckte ”godkänn”. Säkerhet menar att det var utformningen som brast."]),
        twistKind: "authority",
        reconsider: { decision: "d4", pressure: { en: "HR wants to discipline the user. Some of the colleagues who clicked are senior managers. Does the way you handled the spread treat everyone the same?", sv: "HR vill vidta disciplinåtgärder mot användaren. Några av kollegorna som klickade är högre chefer. Behandlar ert sätt att hantera spridningen alla lika?" } },
        assumptionChallenged: L(["User error caused this incident.", "Ett användarfel orsakade den här incidenten."]),
        narrative: L([
          "Two days later. The immediate incident is under control, and a meeting about consequences is called.\n\nIt quickly turns into an argument about responsibility. One person approved a prompt they did not start, and clicked a link before that. The room has to decide whether that person is the cause, or the last line of a defence that was built to fail.",
          "Två dagar senare. Den akuta incidenten är under kontroll, och ett möte om konsekvenser kallas in.\n\nDet blir snabbt ett gräl om ansvar. En person godkände en förfrågan som hen inte själv hade startat, och klickade på en länk innan dess. Rummet måste avgöra om den personen är orsaken, eller den sista linjen i ett försvar som var byggt för att brista."
        ]),
        injects: [
          inj("i7-1", 2880, "executiveMessage", "person.hr", "medium", "disputed", [
            "“The user approved a prompt they did not initiate and clicked a phishing link. Training was mandatory. There have to be consequences.”",
            "”Användaren godkände en förfrågan hen inte själv hade startat och klickade på en nätfiskelänk. Utbildningen var obligatorisk. Det måste få konsekvenser.”"
          ], { facilitatorNote: ["Disputed: the session was stolen before the prompts, by a page indistinguishable from the real one. Punishing the reporter discourages reporting.", "Omstritt: sessionen stals före förfrågningarna, av en sida som inte gick att skilja från den riktiga. Att straffa den som rapporterade avskräcker andra från att rapportera."], tests: ["lo4"] }),
          inj("i7-2", 2900, "employeeReport", "employee", "low", "confirmed", [
            "Two other employees admit they also approved strange prompts last month but didn't report it, “because people get in trouble”.",
            "Två andra anställda medger att de också godkände konstiga förfrågningar förra månaden men inte rapporterade det, ”för att man får problem”."
          ], { optional: true, tests: ["lo4"] })
        ],
        questions: {
          technical: [
            q("Which technical controls would make this mistake impossible?", "Vilka tekniska kontroller skulle göra det här misstaget omöjligt?", ["ciso", "cloudLead"]),
            q("How do you encourage reporting of odd prompts?", "Hur uppmuntrar ni rapportering av konstiga förfrågningar?", ["socLead"]),
            q("Did your app-consent decision close what the user could not have prevented?", "Stängde ert beslut om samtycken det som användaren inte kunde ha förhindrat?", ["cloudLead"], "d5")
          ],
          executive: [
            q("What message does disciplining the user send to everyone else?", "Vilket budskap skickar en disciplinåtgärd mot användaren till alla andra?", ["hr", "ceo"]),
            q("Who is accountable for the MFA design?", "Vem ansvarar för hur MFA är utformat?", ["ciso", "ceo"]),
            q("How does this fit with how you have supported staff so far?", "Hur går det här ihop med hur ni har stöttat personalen hittills?", ["hr"], "d6")
          ]
        },
        challenges: [ch("Other employees hid similar events out of fear.", "Andra anställda har dolt liknande händelser av rädsla.")],
        decision: dec("d7", "ceo", ["How do you handle accountability?", "Hur hanterar ni ansvarsfrågan?"], [
          ["No sanctions for the user; thank them for reporting and fix the design.", "Inga sanktioner mot användaren; tacka för rapporteringen och rätta utformningen."],
          ["A formal reminder of training obligations.", "En formell påminnelse om utbildningskraven."],
          ["Disciplinary action as HR proposes.", "Disciplinåtgärder enligt HR:s förslag."]
        ], {
          knowns: [["The session was stolen before the prompts.", "Sessionen stals före förfrågningarna."]],
          uncertainties: [["How many similar events went unreported.", "Hur många liknande händelser som aldrig rapporterades."]],
          tradeoffs: {
            operational: ["Sanctions do not change how logins work.", "Sanktioner ändrar inte hur inloggningen fungerar."],
            security: ["Fear suppresses the reports you depend on.", "Rädsla kväver de rapporter ni är beroende av."],
            legal: ["Disciplinary action needs a fair basis.", "Disciplinåtgärder kräver ett rättvist underlag."],
            reputational: ["A just culture attracts honesty.", "En rättvis kultur lockar fram ärlighet."]
          },
          evaluation: [["Distinguishes design failure from individual blame", "Skiljer mellan brister i utformningen och individuell skuld"]],
          pushback: {
            A: [
              pb(["Then why mandatory training?", "Varför då obligatorisk utbildning?"], ["HR replies that the user also clicked the link before the prompts, and the training was mandatory. If nothing follows, staff who took it seriously will ask what it was for. What do you say to them?", "HR svarar att användaren också klickade på länken före förfrågningarna, och att utbildningen var obligatorisk. Om inget händer kommer de som tog den på allvar att fråga vad den var till för. Vad säger ni till dem?"]),
              pb(["Last year was different", "I fjol var det annorlunda"], ["An employee who received a written warning last year for a careless click asks why this case gets thanks instead. Is your new principle fair if it only applies from today, and do you revisit the old case?", "En anställd som fick en skriftlig varning i fjol för ett slarvigt klick frågar varför det här fallet får tack i stället. Är er nya princip rättvis om den bara gäller från i dag, och tar ni upp det gamla fallet igen?"]),
              pb(["Fix the design — who, when?", "Rätta utformningen – vem, när?"], ["“Fix the design” has no owner and no date yet. Without both, staff may hear “no sanctions” as “no change”. Who owns the fix, by when, and what will you tell people if it slips?", "”Rätta utformningen” har ännu ingen ägare och inget datum. Utan båda kan personalen höra ”inga sanktioner” som ”ingen förändring”. Vem äger åtgärden, till när, och vad säger ni om den drar ut på tiden?"])
            ],
            B: [
              pb(["Reminded of what?", "Påmind om vad?"], ["The training taught staff to look for spelling mistakes and odd senders. The page the user signed in to looked exactly like the real one. What exactly is the user being reminded to do that would have helped here?", "Utbildningen lärde personalen att leta efter stavfel och konstiga avsändare. Sidan som användaren loggade in på såg exakt ut som den riktiga. Vad exakt påminns användaren om att göra som hade hjälpt här?"]),
              pb(["A note in the file", "En anteckning i akten"], ["Two employees just admitted hiding strange prompts “because people get in trouble”. A formal reminder in the user's file is a mild version of exactly that. Will the next person who approves a prompt by mistake report it?", "Två anställda har just medgett att de dolde konstiga förfrågningar ”för att man får problem”. En formell påminnelse i användarens akt är en mild variant av just det. Kommer nästa person som godkänner en förfrågan av misstag att rapportera det?"]),
              pb(["The managers who clicked", "Cheferna som klickade"], ["Some of the colleagues who entered credentials on the internal phishing page are senior managers. Do they get the same formal reminder, and if not, what does that tell staff about who the rules are for?", "Några av kollegorna som angav sina uppgifter på den interna nätfiskesidan är högre chefer. Får de samma formella påminnelse, och om inte, vad säger det till personalen om vem reglerna gäller för?"])
            ],
            C: [
              pb(["Reports dry up", "Rapporterna tystnar"], ["A week after word of the disciplinary case spreads, the service desk notices that reports of suspicious prompts have stopped entirely. Either the attacks stopped, or the reporting did. Which is more likely, and how will you find out?", "En vecka efter att det spridits att ett disciplinärende har inletts märker servicedesken att rapporterna om misstänkta förfrågningar har upphört helt. Antingen upphörde angreppen, eller rapporteringen. Vilket är troligast, och hur tar ni reda på det?"]),
              pb(["The union will contest", "Facket kommer att bestrida"], ["The union says your own logs show the session was stolen before the prompts, through a page nobody could tell from the real one. They will contest any sanction and use your logs to do it. Can you defend the case with your own evidence against you?", "Facket säger att era egna loggar visar att sessionen stals före förfrågningarna, via en sida som ingen kunde skilja från den riktiga. De kommer att bestrida varje sanktion och använda era loggar för att göra det. Kan ni försvara ärendet när er egen bevisning talar emot er?"]),
              pb(["All of them, then?", "Alla, alltså?"], ["{{num.clickers}} colleagues entered their credentials on the internal phishing page, some of them senior managers. If one user is disciplined for being fooled, are they all? If not, how do you explain the difference?", "{{num.clickers}} kollegor angav sina uppgifter på den interna nätfiskesidan, några av dem högre chefer. Om en användare får en disciplinåtgärd för att ha blivit lurad, får alla det? Om inte, hur förklarar ni skillnaden?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["No blame for the user", "Ingen skuld på användaren"], [
              io(["Reports come in", "Rapporterna kommer"], ["Over the next days, several employees report odd prompts and strange sign-in pages they had kept to themselves. The SOC finds one of them worth investigating.", "Under de följande dagarna rapporterar flera anställda konstiga förfrågningar och märkliga inloggningssidor som de hade hållit för sig själva. SOC bedömer att en av dem är värd att utreda."], ["Previously hidden reports of odd prompts are now coming in.", "Tidigare dolda rapporter om konstiga förfrågningar kommer nu in."]),
              io(["HR goes to the board", "HR går till styrelsen"], ["The HR director says the decision undermines every training requirement the company has, and takes the disagreement to the board.", "HR-chefen säger att beslutet undergräver alla utbildningskrav som företaget har, och tar oenigheten vidare till styrelsen."], ["HR has taken its disagreement to the board.", "HR har tagit sin oenighet vidare till styrelsen."]),
              io(["The user asks to move", "Användaren vill byta"], ["The user is relieved, but asks to move to another team: colleagues still look at them as “the one who let them in”. Nobody is sure whether that is a failure of the decision or of the culture around it.", "Användaren är lättad men ber att få byta team: kollegorna ser fortfarande på hen som ”den som släppte in dem”. Ingen är säker på om det är beslutet eller kulturen runt det som har brustit."], ["The user has asked to move to another team.", "Användaren har bett att få byta team."])
            ]),
            ir("i2", { notChosen: "A" }, ["The user is held to account", "Användaren ställs till svars"], [
              io(["Reporting dries up", "Rapporterna tystnar"], ["The SOC notices that reports of suspicious prompts have almost stopped this week. Nobody believes the prompts have stopped.", "SOC märker att rapporterna om misstänkta förfrågningar nästan har upphört den här veckan. Ingen tror att förfrågningarna har upphört."], ["Reports of suspicious prompts have dropped to almost none.", "Rapporterna om misstänkta förfrågningar har nästan upphört."]),
              io(["Representatives object", "Företrädarna invänder"], ["The staff representatives point out that the session was stolen before any prompt arrived, and formally challenge singling out one employee. They ask for the decision to be reviewed.", "Personalföreträdarna påpekar att sessionen stals innan någon förfrågan kom, och ifrågasätter formellt att en enskild anställd pekas ut. De begär att beslutet omprövas."], ["Staff representatives have formally challenged the decision.", "Personalföreträdarna har formellt ifrågasatt beslutet."], { reopen: true }),
              io(["Managers approve", "Cheferna gillar det"], ["Several managers say the decision shows that security is finally taken seriously. They want the same line applied to anyone who clicks next time.", "Flera chefer säger att beslutet visar att säkerheten äntligen tas på allvar. De vill att samma linje gäller alla som klickar nästa gång."], ["Several managers want the same line applied to future clicks.", "Flera chefer vill att samma linje gäller framtida klick."])
            ]),
            ir("i3", { chosen: "A" }, ["The thank-you", "Tacket"], [
              io(["A changed view", "En ändrad syn"], ["The CEO thanks the user in an all-staff message without naming them. Several staff write back that it changed how they think about reporting.", "Vd tackar användaren i ett meddelande till all personal utan att nämna namnet. Flera anställda skriver tillbaka att det ändrade hur de ser på att rapportera."], ["Staff have responded positively to the CEO's thank-you.", "Personalen har tagit emot vd:s tack positivt."]),
              io(["The insurer asks", "Försäkringsbolaget frågar"], ["Your cyber insurer asks for the user's training records and how the breach of policy was handled. Your answer is “it was not treated as a breach”.", "Cyberförsäkringen begär användarens utbildningsintyg och hur regelbrottet hanterades. Ert svar är att ”det behandlades inte som ett regelbrott”."], ["The insurer has asked for training records and how the case was handled.", "Försäkringsbolaget har begärt utbildningsintyg och hur ärendet hanterades."]),
              io(["A different message", "Ett annat budskap"], ["Some managers tell their own teams privately that “clicking still has consequences here”, which is not what the CEO said.", "En del chefer säger privat till sina team att ”klick får fortfarande konsekvenser här”, vilket inte är vad vd sa."], ["Some managers are sending their teams a different message.", "En del chefer ger sina team ett annat budskap."], { reopen: true })
            ]),
            ir("i4", { chosen: "A" }, ["What the stance signals", "Vad hållningen signalerar"], [
              io(["The chair agrees", "Ordföranden instämmer"], ["The board chair endorses the no-blame decision in writing and asks for it to become company policy.", "Styrelseordföranden ställer sig skriftligt bakom beslutet att inte skuldbelägga och vill att det blir företagets policy."], ["The board chair has endorsed the decision in writing.", "Styrelseordföranden har skriftligt ställt sig bakom beslutet."]),
              io(["Is training cut?", "Stryks utbildningen?"], ["The training team hears the decision as a sign their programme is being dropped, and asks whether it has a future.", "Utbildningsteamet uppfattar beslutet som ett tecken på att deras program läggs ner och frågar om det har någon framtid."], ["The training team fears its programme will be dropped.", "Utbildningsteamet befarar att deras program läggs ner."]),
              io(["Another prompt approved", "Ännu en godkänd förfrågan"], ["An employee reports straight away that they approved a strange prompt this morning, citing the decision. The SOC now has a possible new incident to look at.", "En anställd rapporterar direkt att hen godkände en konstig förfrågan i morse, med hänvisning till beslutet. SOC har nu en möjlig ny incident att titta på."], ["Another employee reported approving a strange prompt this week.", "En annan anställd rapporterade i veckan att hen godkänt en konstig förfrågan."])
            ]),
            ir("i5", { chosen: "B" }, ["The reminder letter", "Påminnelsebrevet"], [
              io(["Signed without fuss", "Underskrivet utan protester"], ["The user signs the reminder without objection and says they understand. HR closes the matter.", "Användaren skriver under påminnelsen utan invändningar och säger att hen förstår. HR avslutar ärendet."], ["The user signed the reminder without objection.", "Användaren skrev under påminnelsen utan invändningar."]),
              io(["Off sick", "Sjukskriven"], ["The day after receiving the letter, the user goes on sick leave. Their manager says it is stress.", "Dagen efter att ha fått brevet blir användaren sjukskriven. Chefen säger att det är stress."], ["The user is on sick leave after receiving the reminder.", "Användaren är sjukskriven efter att ha fått påminnelsen."], { reopen: true }),
              io(["Everyone gets one", "Alla får en"], ["To be fair, HR sends the same formal reminder to all staff. Many read it as a threat.", "För att vara rättvis skickar HR samma formella påminnelse till all personal. Många läser den som ett hot."], ["All staff received a formal reminder about training duties.", "All personal har fått en formell påminnelse om utbildningskraven."])
            ]),
            ir("i6", { chosen: "B" }, ["The training records", "Utbildningsintygen"], [
              io(["Top marks", "Högsta betyg"], ["The records show the user completed the training last year with full marks. The reminder now looks odd.", "Intygen visar att användaren genomförde utbildningen förra året med full poäng. Påminnelsen ser nu märklig ut."], ["The user had completed the training with full marks.", "Användaren hade genomfört utbildningen med full poäng."]),
              io(["Many never did it", "Många gjorde den aldrig"], ["HR finds that a large share of staff, including several senior managers, never completed the mandatory training.", "HR upptäcker att en stor del av personalen, däribland flera högre chefer, aldrig genomförde den obligatoriska utbildningen."], ["Many staff, including senior managers, never completed the training.", "Många anställda, även högre chefer, har aldrig genomfört utbildningen."], { reopen: true }),
              io(["A free module", "En gratis modul"], ["The training supplier offers a new module free of charge. Some see help, others a sales pitch.", "Utbildningsleverantören erbjuder en ny modul utan kostnad. En del ser hjälp, andra ett säljförsök."], ["The training supplier has offered a new module for free.", "Utbildningsleverantören har erbjudit en ny modul gratis."])
            ]),
            ir("i7", { chosen: "C" }, ["The disciplinary case", "Disciplinärendet"], [
              io(["Quietly under way", "I det tysta"], ["HR opens the case and the user is moved to reduced duties. There is no visible reaction yet.", "HR inleder ärendet och användaren flyttas till begränsade arbetsuppgifter. Ännu syns ingen reaktion."], ["A disciplinary case is open and the user is on reduced duties.", "Ett disciplinärende har inletts och användaren har begränsade uppgifter."]),
              io(["The SOC says no", "SOC säger nej"], ["HR asks the SOC for the logs to support the case. The SOC lead refuses to hand over incident logs for that purpose.", "HR ber SOC om loggarna som underlag för ärendet. SOC-chefen vägrar lämna ut incidentloggar för det syftet."], ["The SOC lead has refused to supply logs for the disciplinary case.", "SOC-chefen har vägrat lämna loggar till disciplinärendet."], { reopen: true }),
              io(["A lawyer's letter", "Ett advokatbrev"], ["The user's lawyer asks for all documentation from the incident, including your own analysis of how the session was stolen.", "Användarens advokat begär all dokumentation från incidenten, även er egen analys av hur sessionen stals."], ["The user's lawyer has requested all incident documentation.", "Användarens advokat har begärt all dokumentation från incidenten."])
            ]),
            ir("i8", { chosen: "C" }, ["How staff read it", "Hur personalen tolkar det"], [
              io(["Clicks drop", "Klicken minskar"], ["In a phishing test the following week, far fewer people click. Some managers credit the disciplinary case.", "I ett nätfisketest veckan efter klickar betydligt färre. En del chefer tillskriver det disciplinärendet."], ["Click rates in a phishing test dropped the week after.", "Andelen klick i ett nätfisketest sjönk veckan efter."]),
              io(["“Punished for being hacked”", "”Straffad för att ha blivit hackad”"], ["A journalist writes about the employee who faces discipline for being fooled by a page nobody could tell from the real one.", "En journalist skriver om den anställda som riskerar disciplinåtgärder för att ha blivit lurad av en sida som ingen kunde skilja från den riktiga."], ["A journalist has reported on the disciplinary case.", "En journalist har rapporterat om disciplinärendet."], { meters: { media: 1 } }),
              io(["An unreported approval", "Ett godkännande som inte rapporterades"], ["The SOC finds in the logs that another employee approved an unexpected prompt this week and never told anyone.", "SOC hittar i loggarna att en annan anställd godkände en oväntad förfrågan i veckan och aldrig sa något."], ["Logs show an unreported approved prompt from another employee.", "Loggarna visar en orapporterad godkänd förfrågan från en annan anställd."])
            ])
          ]
        }),
        facilitator: fac(
          ["A just-culture discussion. Don't lecture; let the evidence carry it.", "En diskussion om rättvis kultur. Föreläs inte; låt fakta tala."],
          ["No sanction for the reporter, and investment in phishing-resistant methods.", "Ingen sanktion för den som rapporterade, och investering i nätfiskeresistenta metoder."],
          [["Ask: would you have spotted the fake page?", "Fråga: hade ni själva upptäckt den falska sidan?"]]
        )
      },
      {
        id: "p8",
        priority: 4,
        clock: 4320,
        title: L(["The price of the fix", "Priset för lösningen"]),
        twist: L(["Phishing-resistant MFA breaks legacy apps — and last year's audit already recommended it.", "Nätfiskeresistent MFA slår ut äldre applikationer – och förra årets revision rekommenderade det redan."]),
        twistKind: "impact",
        assumptionChallenged: L(["The fix is a simple setting.", "Lösningen är en enkel inställning."]),
        narrative: L([
          "Three days later. The board receives the incident summary and asks for a remediation plan with costs and dates.\n\nEveryone agrees that pressing “approve” should never be enough again. The difficulty is what the real fix costs, what it breaks, and why it was not already in place.",
          "Tre dagar senare. Styrelsen får incidentsammanfattningen och begär en åtgärdsplan med kostnader och datum.\n\nAlla är överens om att ett tryck på ”godkänn” aldrig mer ska räcka. Svårigheten är vad den riktiga lösningen kostar, vad den slår ut och varför den inte redan fanns på plats."
        ]),
        injects: [
          inj("i8-1", 4320, "impactReport", "person.cloudLead", "medium", "confirmed", [
            "Moving all {{num.employees}} employees to security keys or device-bound passkeys means replacing three legacy applications that only support passwords, and buying keys. Estimated six months.",
            "Att flytta alla {{num.employees}} anställda till säkerhetsnycklar eller enhetsbundna passkeys innebär att tre äldre applikationer som bara stöder lösenord måste ersättas, och att nycklar måste köpas in. Uppskattningsvis sex månader."
          ], { fallbackRole: "itOps", tests: ["lo1"] }),
          inj("i8-2", 4340, "email", "management", "medium", "confirmed", [
            "The chair of the audit committee: “Last year's audit recommended phishing-resistant MFA for privileged and finance staff. Why was this not done?”",
            "Ordföranden i revisionsutskottet: ”Förra årets revision rekommenderade nätfiskeresistent MFA för privilegierad personal och ekonomipersonal. Varför genomfördes det inte?”"
          ], { tests: ["lo1"] })
        ],
        questions: {
          technical: [
            q("Who gets phishing-resistant MFA first, and why?", "Vem får nätfiskeresistent MFA först, och varför?", ["ciso", "cloudLead"]),
            q("What interim controls reduce risk until the rollout is done?", "Vilka tillfälliga kontroller minskar risken tills införandet är klart?", ["cloudLead", "socLead"]),
            q("Which of your containment steps would have been unnecessary with phishing-resistant MFA?", "Vilka av era begränsningssteg hade varit onödiga med nätfiskeresistent MFA?", ["ciso"], "d2")
          ],
          executive: [
            q("How do you answer the audit committee honestly?", "Hur svarar ni revisionsutskottet ärligt?", ["ceo", "ciso"]),
            q("Do you fund the full rollout now?", "Finansierar ni hela införandet nu?", ["ceo"]),
            q("Does your stance on accountability apply to the ignored audit too?", "Gäller er hållning i ansvarsfrågan även den ignorerade revisionen?", ["ceo"], "d7")
          ]
        },
        challenges: [ch("Six months and replacing legacy systems — for something that was recommended a year ago.", "Sex månader och utbyte av äldre system – för något som rekommenderades för ett år sedan.")],
        decision: dec("d8", "ceo", ["What is the remediation plan?", "Vilken är åtgärdsplanen?"], [
          ["Phishing-resistant MFA for privileged, finance and HR staff within a month, everyone within six.", "Nätfiskeresistent MFA för privilegierad personal, ekonomi och HR inom en månad, för alla inom sex."],
          ["Number matching and location rules now; phishing-resistant MFA next year.", "Sifferkontroll och platsregler nu; nätfiskeresistent MFA nästa år."],
          ["Awareness training for everyone now, and phishing-resistant MFA only where the legacy apps allow it.", "Utbildning i medvetenhet för alla nu, och nätfiskeresistent MFA bara där de äldre apparna tillåter det."]
        ], {
          knowns: [["Push MFA was bypassed by session theft.", "Push-MFA kringgicks genom stöld av sessionen."]],
          uncertainties: [["How quickly legacy apps can be replaced.", "Hur snabbt äldre applikationer kan ersättas."]],
          tradeoffs: {
            operational: ["Replacing legacy apps disrupts teams.", "Att ersätta äldre applikationer stör arbetet i flera team."],
            security: ["Number matching does not stop relayed logins.", "Sifferkontroll stoppar inte förmedlade inloggningar."],
            legal: ["Ignoring audit findings twice is hard to defend.", "Att ignorera revisionsfynd två gånger är svårt att försvara."],
            reputational: ["The board expects a credible plan.", "Styrelsen förväntar sig en trovärdig plan."]
          },
          evaluation: [["Prioritises the highest-risk users first", "Prioriterar användarna med högst risk först"], ["Addresses the root cause, not only awareness", "Åtgärdar grundorsaken, inte bara medvetenheten"]],
          pushback: {
            A: [
              pb(["First movers use old apps", "De första använder gamla appar"], ["The legacy applications that only support passwords are used mostly by finance and HR, exactly the groups you move first. Within a month they either lose those applications or get exceptions. Which, and how is an exception different from no change?", "De äldre applikationerna som bara stöder lösenord används mest av ekonomi och HR, just de grupper ni flyttar först. Inom en månad förlorar de antingen applikationerna eller får undantag. Vilket blir det, och hur skiljer sig ett undantag från ingen förändring?"]),
              pb(["Not in the budget", "Inte i budgeten"], ["The finance director says keys, replacement applications and project staff were not in this year's budget. The money has to come from somewhere. What do you stop doing to pay for it, and who agrees to that?", "Ekonomichefen säger att nycklar, nya applikationer och projektpersonal inte fanns i årets budget. Pengarna måste tas någonstans. Vad slutar ni göra för att betala för det, och vem går med på det?"]),
              pb(["Lost keys, locked-out staff", "Borttappade nycklar, utelåst personal"], ["The service desk asks what happens when someone loses their key on a business trip or leaves it at home. Every lost key is a locked-out employee and a recovery process an attacker could also try. Who designs that process before the rollout?", "Servicedesken frågar vad som händer när någon tappar sin nyckel på en tjänsteresa eller glömmer den hemma. Varje borttappad nyckel är en utelåst medarbetare och en återställningsprocess som en angripare också kan pröva. Vem utformar den processen före införandet?"])
            ],
            B: [
              pb(["It would not have stopped this", "Det hade inte stoppat det här"], ["Number matching asks the user to type a number shown on the login page. On the relay page, the user would have seen the right number and typed it. What does this plan stop that actually happened here?", "Sifferkontroll ber användaren skriva in en siffra som visas på inloggningssidan. På den förmedlande sidan hade användaren sett rätt siffra och skrivit in den. Vad stoppar planen som faktiskt hände här?"]),
              pb(["Deferred again", "Uppskjutet igen"], ["The audit committee chair notes that last year's recommendation was deferred, and the new plan defers it again, to next year. How is this different from what happened last time, and what would you say to the committee in twelve months?", "Ordföranden i revisionsutskottet konstaterar att förra årets rekommendation sköts upp, och den nya planen skjuter upp den igen, till nästa år. Hur skiljer sig det från förra gången, och vad skulle ni säga till utskottet om tolv månader?"]),
              pb(["Exceptions on day one", "Undantag redan första dagen"], ["Location rules block sign-ins from unexpected countries. On day one, staff who travel and colleagues working abroad ask for exceptions, and a manager insists. How many exceptions before the rule means nothing?", "Platsregler blockerar inloggningar från oväntade länder. Redan första dagen ber personal som reser och kollegor som arbetar utomlands om undantag, och en chef står på sig. Hur många undantag innan regeln inte betyder något?"])
            ],
            C: [
              pb(["Training against a perfect copy", "Utbildning mot en perfekt kopia"], ["The page that fooled the user was indistinguishable from the real sign-in. Your own accountability discussion concluded that much. What will awareness training teach people to spot that they could not have spotted this time?", "Sidan som lurade användaren gick inte att skilja från den riktiga inloggningen. Det kom ni själva fram till i diskussionen om ansvar. Vad ska utbildningen lära folk att upptäcka som de inte hade kunnat upptäcka den här gången?"]),
              pb(["Where the old apps live", "Där de gamla apparna finns"], ["The cloud lead points out that the legacy applications are mostly used by payroll, finance and HR. “Only where the apps allow it” means the people attackers target first stay on push prompts. Is that the plan you want to present?", "Molnansvarig påpekar att de äldre applikationerna främst används av lön, ekonomi och HR. ”Bara där apparna tillåter det” betyder att de som angripare riktar in sig på först blir kvar på push-förfrågningar. Är det den planen ni vill lägga fram?"]),
              pb(["It sounds like blame", "Det låter som skuld"], ["After the debate about accountability, staff hear “training for everyone” as “this was your fault”. Some say so openly. Does this plan undo the message you have just tried to send, and how would you explain it to the user who reported?", "Efter debatten om ansvar hör personalen ”utbildning för alla” som ”det här var ert fel”. En del säger det öppet. Upphäver planen det budskap ni just försökt skicka, och hur skulle ni förklara den för användaren som rapporterade?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["The fast rollout", "Det snabba införandet"], [
              io(["The board signs off", "Styrelsen godkänner"], ["The board approves the funding the same day, and the audit committee chair says this is the answer they wanted a year ago.", "Styrelsen godkänner finansieringen samma dag, och ordföranden i revisionsutskottet säger att det här är det svar de ville ha för ett år sedan."], ["The board has approved funding for the rollout.", "Styrelsen har godkänt finansieringen av införandet."]),
              io(["Keys arrive late", "Nycklarna dröjer"], ["The supplier can deliver security keys in the quantity you need only in two months. The one-month promise to the board cannot be kept as planned.", "Leverantören kan leverera säkerhetsnycklar i den mängd ni behöver först om två månader. Löftet till styrelsen om en månad kan inte hållas som planerat."], ["Security keys cannot be delivered in quantity for two months.", "Säkerhetsnycklar kan inte levereras i den mängden förrän om två månader."], { reopen: true }),
              io(["Finance needs an exception", "Ekonomi behöver ett undantag"], ["One of the legacy applications that only supports passwords is the finance system. Finance staff, first in line for the new MFA, will need an exception for exactly the system attackers want most.", "En av de äldre applikationerna som bara stöder lösenord är ekonomisystemet. Ekonomipersonalen, först i tur för den nya MFA:n, kommer att behöva ett undantag för just det system som angripare helst vill åt."], ["The finance system needs an exception to the new MFA.", "Ekonomisystemet behöver ett undantag från den nya MFA:n."])
            ]),
            ir("i2", { notChosen: "A" }, ["The slower path", "Den långsammare vägen"], [
              io(["A new lure", "Ett nytt bete"], ["The SOC detects a new campaign of relay phishing pages aimed at finance and HR staff, built like the one that started all this. The plan you chose does not stop it for months.", "SOC upptäcker en ny kampanj med förmedlande nätfiskesidor riktad mot ekonomi- och HR-personal, uppbyggd som den som startade allt det här. Den plan ni valde stoppar den inte på flera månader."], ["A new relay phishing campaign is targeting finance and HR staff.", "En ny kampanj med förmedlande nätfiske riktar sig mot ekonomi- och HR-personal."], { reopen: true }),
              io(["Deferred, on the record", "Uppskjutet, till protokollet"], ["The audit committee asks for it to be minuted that the recommendation has now been deferred a second time, and by whom.", "Revisionsutskottet begär att det förs till protokollet att rekommendationen nu har skjutits upp en andra gång, och av vem."], ["The audit committee minuted that the recommendation was deferred again.", "Revisionsutskottet har protokollfört att rekommendationen sköts upp igen."]),
              io(["Nothing breaks", "Ingenting går sönder"], ["The legacy application owners are relieved: nothing needs replacing this year and the teams keep working as before. The first weeks go smoothly.", "Ägarna till de äldre applikationerna är lättade: ingenting behöver ersättas i år och teamen arbetar vidare som förut. De första veckorna går smidigt."], ["No legacy application was disrupted in the first weeks.", "Ingen äldre applikation stördes under de första veckorna."])
            ]),
            ir("i3", { chosen: "A" }, ["The first groups", "De första grupperna"], [
              io(["A smooth first wave", "En smidig första våg"], ["The first fifty HR and finance staff enrol in a day, and the service desk gets only a handful of calls.", "De första femtio på HR och ekonomi registreras på en dag, och servicedesken får bara en handfull samtal."], ["The first enrolment wave went smoothly.", "Den första registreringsvågen gick smidigt."]),
              io(["Not on my phone", "Inte i min telefon"], ["Some staff refuse to use their personal phones for passkeys, and the union backs them. Keys for all of them were not in the plan.", "En del anställda vägrar använda sina privata telefoner för passkeys, och facket stöder dem. Nycklar till alla dem fanns inte med i planen."], ["Some staff refuse to use personal phones for passkeys.", "En del anställda vägrar använda privata telefoner för passkeys."]),
              io(["Shared admin accounts", "Delade administratörskonton"], ["Several privileged accounts turn out to be shared by a whole team. A security key belongs to one person, and nobody has decided what to do.", "Flera privilegierade konton visar sig delas av ett helt team. En säkerhetsnyckel tillhör en person, och ingen har bestämt vad som ska göras."], ["Shared admin accounts cannot use personal keys as planned.", "Delade administratörskonton kan inte använda personliga nycklar som planerat."], { reopen: true })
            ]),
            ir("i4", { chosen: "A" }, ["Six months for everyone", "Sex månader för alla"], [
              io(["One app sooner", "En app tidigare"], ["A supplier offers to replace one of the legacy applications sooner than planned, at no extra cost.", "En leverantör erbjuder sig att ersätta en av de äldre applikationerna tidigare än planerat, utan extra kostnad."], ["One legacy application can be replaced earlier than planned.", "En äldre applikation kan ersättas tidigare än planerat."]),
              io(["The same people", "Samma personer"], ["The rollout needs the cloud team, who are also running the consent review and admin approvals. One of the two has to slip.", "Införandet behöver molnteamet, som också sköter granskningen av samtycken och administratörsgodkännandena. Det ena av de två måste skjutas upp."], ["The cloud team cannot run the rollout and the consent work at once.", "Molnteamet kan inte driva införandet och arbetet med samtycken samtidigt."], { reopen: true }),
              io(["Push until their turn", "Push tills det blir deras tur"], ["Most staff will stay on push prompts for months until their turn comes. The SOC asks for interim alerting that nobody has budgeted for.", "De flesta anställda blir kvar på push-förfrågningar i månader tills det blir deras tur. SOC vill ha tillfälliga larm som ingen har budgeterat för."], ["Most staff remain on push prompts until their turn.", "De flesta anställda är kvar på push-förfrågningar tills det blir deras tur."])
            ]),
            ir("i5", { chosen: "B" }, ["Number matching goes live", "Sifferkontrollen införs"], [
              io(["Floods stop working", "Flödena slutar fungera"], ["In the first week, prompt floods against staff stop getting any approvals. The dashboard shows a clean line.", "Under den första veckan får flöden av förfrågningar mot personalen inte längre några godkännanden. Översikten visar en ren linje."], ["Prompt floods stopped getting approvals after number matching.", "Flöden av förfrågningar slutade ge godkännanden efter sifferkontrollen."]),
              io(["Three times the calls", "Tre gånger så många samtal"], ["Staff mistype numbers and lock themselves out. Service desk calls triple in the first week.", "Personalen skriver fel siffror och låser ute sig själva. Samtalen till servicedesken tredubblas under första veckan."], ["Number matching tripled service desk calls in its first week.", "Sifferkontrollen tredubblade samtalen till servicedesken under första veckan."]),
              io(["A local address", "En lokal adress"], ["The SOC notes that location rules do not stop a sign-in routed through an address in your own country, which is easy to rent.", "SOC påpekar att platsreglerna inte stoppar en inloggning som går via en adress i ert eget land, något som är lätt att hyra."], ["Location rules do not stop sign-ins routed through local addresses.", "Platsreglerna stoppar inte inloggningar som går via lokala adresser."], { reopen: true })
            ]),
            ir("i6", { chosen: "B" }, ["Next year's budget", "Nästa års budget"], [
              io(["Pencilled in", "Inskrivet med blyerts"], ["The board pencils phishing-resistant MFA into next year's budget. It feels settled.", "Styrelsen skriver in nätfiskeresistent MFA med blyerts i nästa års budget. Det känns avgjort."], ["Phishing-resistant MFA is pencilled into next year's budget.", "Nätfiskeresistent MFA finns preliminärt i nästa års budget."]),
              io(["The insurer's condition", "Försäkringsbolagets villkor"], ["Your cyber insurer says renewal requires phishing-resistant MFA for privileged users within three months, or a much higher premium.", "Cyberförsäkringen säger att en förnyelse kräver nätfiskeresistent MFA för privilegierade användare inom tre månader, annars blir premien mycket högre."], ["The insurer requires phishing-resistant MFA for privileged users at renewal.", "Försäkringsbolaget kräver nätfiskeresistent MFA för privilegierade användare vid förnyelsen."], { reopen: true }),
              io(["“MFA is fixed”", "”MFA är fixat”"], ["Staff hear “MFA has been updated” and believe the problem is solved. Some stop paying attention to sign-in pages.", "Personalen hör att ”MFA har uppdaterats” och tror att problemet är löst. En del slutar vara uppmärksamma på inloggningssidor."], ["Many staff believe the MFA problem is now solved.", "Många anställda tror att MFA-problemet nu är löst."])
            ]),
            ir("i7", { chosen: "C" }, ["The training campaign", "Utbildningskampanjen"], [
              io(["Near-total completion", "Nästan alla klara"], ["Almost every employee completes the training within two weeks. The board is pleased with the numbers.", "Nästan alla anställda genomför utbildningen inom två veckor. Styrelsen är nöjd med siffrorna."], ["Almost all staff completed the training within two weeks.", "Nästan all personal genomförde utbildningen inom två veckor."]),
              io(["A salary simulation", "En simulering om lön"], ["A phishing simulation in the training imitates a salary email. After the fraud, staff are furious.", "En nätfiskesimulering i utbildningen efterliknar ett lönemejl. Efter bedrägerierna är personalen rasande."], ["A training simulation about salaries upset staff.", "En utbildningssimulering om löner upprörde personalen."], { meters: { trust: -1 } }),
              io(["Shift workers missed", "Skiftarbetare missade"], ["Staff on shifts cannot attend the sessions. A third of them are still untrained, and nobody owns a plan for them.", "Skiftarbetande personal kan inte delta i passen. En tredjedel av dem är fortfarande outbildade, och ingen äger en plan för dem."], ["A third of shift workers have not been trained.", "En tredjedel av de skiftarbetande har inte utbildats."])
            ]),
            ir("i8", { chosen: "C" }, ["Where the legacy apps allow it", "Där de äldre apparna tillåter det"], [
              io(["More than expected", "Mer än väntat"], ["IT finds that two of the three legacy applications can sit behind a proxy that supports phishing-resistant sign-in.", "IT upptäcker att två av de tre äldre applikationerna kan placeras bakom en proxy som stöder nätfiskeresistent inloggning."], ["Two legacy applications can sit behind a phishing-resistant proxy.", "Två äldre applikationer kan placeras bakom en nätfiskeresistent proxy."]),
              io(["One password everywhere", "Ett lösenord överallt"], ["Staff with keys for some apps and passwords for others get confused, and many reuse the same password everywhere.", "Personal med nycklar för vissa appar och lösenord för andra blir förvirrade, och många använder samma lösenord överallt."], ["Mixed sign-in methods have led to widespread password reuse.", "Blandade inloggningsmetoder har lett till utbredd återanvändning av lösenord."]),
              io(["Why only partial?", "Varför bara delvis?"], ["A peer organisation's full rollout is praised in the trade press. Your board asks why you chose a partial one.", "En annan organisations fullständiga införande hyllas i fackpressen. Er styrelse frågar varför ni valde ett delvis införande."], ["The board has asked why the rollout is only partial.", "Styrelsen har frågat varför införandet bara är delvis."], { reopen: true })
            ])
          ]
        }),
        facilitator: fac(
          ["Close on investment and governance.", "Avsluta med investeringar och styrning."],
          ["A phased, funded rollout of phishing-resistant MFA starting with high-risk roles.", "Ett stegvist och finansierat införande av nätfiskeresistent MFA, med början i roller med hög risk."],
          [["Ask: what would make you act on next year's audit finding?", "Fråga: vad skulle få er att agera på nästa års revisionsfynd?"]]
        )
      }
    ],

    resolution: {
      type: "resolved",
      text: L([
        "All sessions and malicious consents are removed, staff are supported, and phishing-resistant MFA is rolled out — starting with the people attackers target first.",
        "Alla sessioner och skadliga samtycken är borttagna, personalen får stöd och nätfiskeresistent MFA införs – med början hos dem som angripare riktar in sig på först."
      ])
    },

    debrief: {
      keyLessons: [
        L(["Push MFA can be relayed and fatigued; phishing-resistant methods stop both.", "Push-MFA kan förmedlas och tröttas ut; nätfiskeresistenta metoder stoppar båda."]),
        L(["Password resets do not revoke sessions or app consents.", "Lösenordsbyten återkallar inte sessioner eller samtycken till appar."]),
        L(["A compromised colleague is the most convincing phishing source.", "En kapad kollega är den mest övertygande avsändaren av nätfiske."]),
        L(["Thank people who report; blame suppresses the signals you need.", "Tacka dem som rapporterar; skuldbeläggning kväver de signaler ni behöver."])
      ],
      assumptionsVsReality: [
        avr(["The approved prompt let them in.", "Den godkända förfrågan släppte in dem."], ["A stolen session token did.", "En stulen sessionstoken gjorde det."], "p2"),
        avr(["They had minutes.", "De hade minuter på sig."], ["They had hours in mail and files.", "De hade timmar i e-post och filer."], "p3"),
        avr(["One user affected.", "En användare drabbad."], ["Internal phishing spread it.", "Internt nätfiske spred det."], "p4"),
        avr(["A reset removes access.", "Ett lösenordsbyte tar bort åtkomsten."], ["An app consent survived.", "Ett samtycke till en app överlevde."], "p5")
      ],
      strengthsToLookFor: [
        L(["Revoking sessions, not just passwords", "Att återkalla sessioner, inte bara lösenord"]),
        L(["Warning staff through a trusted channel", "Att varna personalen via en betrodd kanal"]),
        L(["Supporting the user who reported", "Att stötta användaren som rapporterade"])
      ],
      commonGaps: [
        L(["Stopping at the password reset", "Att stanna vid lösenordsbytet"]),
        L(["Missing app consents as persistence", "Att missa samtycken till appar som persistens"]),
        L(["Blaming the user", "Att skylla på användaren"])
      ],
      suggestedActions: [
        act(["Roll out phishing-resistant MFA, starting with privileged, finance and HR staff.", "Inför nätfiskeresistent MFA, med början hos privilegierad personal, ekonomi och HR."], "ciso", "high"),
        act(["Require admin approval for app consents.", "Kräv administratörsgodkännande för samtycken till appar."], "cloudLead", "high"),
        act(["Alert on MFA prompt floods and new device registrations.", "Larma på flöden av MFA-förfrågningar och registrering av nya enheter."], "socLead", "high"),
        act(["Create a blame-free way to report suspicious prompts.", "Skapa ett sätt att rapportera misstänkta förfrågningar utan skuldbeläggning."], "hr", "medium"),
        act(["Track audit recommendations to closure.", "Följ upp revisionens rekommendationer tills de är åtgärdade."], "ceo", "medium")
      ]
    }
  });
})();
