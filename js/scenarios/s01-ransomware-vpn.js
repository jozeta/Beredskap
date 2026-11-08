/*
 * s01-ransomware-vpn.js — "Locked Out at Close of Business" (archetype A).
 *
 * Reference implementation of the template model (spec section 6). Backbone:
 * Friday-evening encryption via an unpatched VPN → backups were encrypted 48 h
 * earlier → initial access was valid credentials, five days ago → exfiltration
 * revealed (double extortion) → leak-site countdown → CEO demands a Monday
 * restore while identity is not clean → customers defrauded with stolen invoices
 * → recovery order and residual-risk ownership.
 *
 * Ground truth (fixed for every generation; minutes relative to T+0):
 *   -43200  contractor's VPN password appears in an infostealer log
 *   -30240  vendor advisory for the VPN appliance; secondary node left unpatched
 *   -7200   first VPN session with the contractor account (MFA bypassed via the flaw)
 *   -5760   reconnaissance; credential dumping on the jump host
 *   -5600   persistence: scheduled task on the DC recreates a service account nightly
 *   -4320   backup admin account used interactively; exfiltration night 1 (of 3)
 *   -2880   backup repositories encrypted, retention policy altered
 *   -60     EDR on file servers switched to audit mode with an admin account
 *   -20     encryption starts
 *   0       first service-desk ticket
 */
(function () {
  "use strict";

  const BK = window.BK;

  // ---- Chart data helpers (derived from ground truth and rolled variables) ----------------

  /** File modifications per minute on the file server: flat baseline, then the encryption surge at T-20. */
  function fileModRate(ctx) {
    const peak = Math.round(900 + ctx.vars.servers * 40);
    const points = [];
    for (let t = -120; t <= 20; t += 5) {
      let y;
      if (t < -20) y = 25 + ctx.rng.int(0, 30);
      else y = Math.round(40 + (peak - 40) * (1 - Math.exp(-(t + 20) / 9)) + ctx.rng.int(-40, 40));
      points.push([t, Math.max(0, y)]);
    }
    return { xUnit: "minutes", series: [{ id: "mods", label: { en: "File operations", sv: "Filoperationer" }, points }] };
  }

  /** Backup jobs for the last 7 days: successful until the repositories were encrypted (T-48 h). */
  function backupJobs() {
    const days = [-7, -6, -5, -4, -3, -2, -1];
    return {
      categories: days,
      categoryUnit: "days",
      series: [
        { id: "ok", label: { en: "Completed", sv: "Slutförda" }, values: days.map((d) => (d < -2 ? 14 : 0)), tone: "ok" },
        { id: "warn", label: { en: "Completed with warnings", sv: "Slutförda med varningar" }, values: days.map((d) => (d < -2 ? 0 : 14)), tone: "warn" }
      ]
    };
  }

  /** VPN sign-ins for the contractor account: daytime habit, then night sessions from day -5. */
  function vpnSignIns(ctx) {
    const days = [];
    for (let d = -14; d <= -1; d++) days.push(d);
    return {
      categories: days,
      categoryUnit: "days",
      series: [
        { id: "day", label: { en: "Daytime (06–22)", sv: "Dagtid (06–22)" }, values: days.map(() => 1 + ctx.rng.int(0, 1)) },
        { id: "night", label: { en: "Night (22–06)", sv: "Natt (22–06)" }, values: days.map((d) => (d >= -5 ? 2 + ctx.rng.int(0, 3) : 0)) }
      ]
    };
  }

  /** Outbound data to cloud storage per night: three nights carry the exfiltration. */
  function outboundPerNight(ctx) {
    const total = ctx.vars.gbExfil;
    const share = [0.28, 0.41, 0.31];
    const points = [];
    for (let n = -7; n <= -1; n++) {
      const exfilIndex = n - -3; // nights -3, -2, -1 → 0, 1, 2
      const base = 1 + ctx.rng.int(0, 3);
      points.push([n, exfilIndex >= 0 && exfilIndex < 3 ? Math.round(total * share[exfilIndex]) + base : base]);
    }
    return { xUnit: "nights", series: [{ id: "gb", label: { en: "GB sent to cloud storage", sv: "GB skickat till molnlagring" }, points }] };
  }

  /** Service dependency picture with identity marked as compromised. */
  function dependencies(ctx) {
    const services = ctx.org.services;
    const platform = BK.data.sectors.PLATFORM;
    const used = new Set();
    Object.values(services).forEach((s) => s.deps.forEach((d) => used.add(d)));
    return {
      nodes: Object.values(services)
        .map((s) => ({ id: s.id, kind: "service", label: s.name, status: s.id === "primary" ? "down" : "degraded" }))
        .concat(Array.from(used).map((d) => ({ id: d, kind: "platform", label: platform[d], status: d === "identity" ? "compromised" : d === "backup" ? "down" : "ok" }))),
      edges: [].concat(...Object.values(services).map((s) => s.deps.map((d) => ({ from: s.id, to: d }))))
    };
  }

  /** RTO against estimated recovery: identity rebuild delays everything that depends on it. */
  function rtoChart(ctx) {
    return {
      services: Object.values(ctx.org.services).map((s) => {
        const identityDelay = s.deps.includes("identity") ? ctx.vars.identityRebuildHours : 0;
        const estimate = Math.round(identityDelay + s.rto * (1.5 + ctx.rng.float(0, 1.5)));
        return { id: s.id, name: s.name, rto: s.rto, rpo: s.rpo, estimate };
      })
    };
  }

  BK.scenarios.register({
    id: "s01-ransomware-vpn",
    version: 1,
    category: "ransomware",
    archetype: "obvious-incident-hidden-secondary",
    emblem: "skull-lock",
    title: { en: "Locked Out at Close of Business", sv: "Utelåsta vid arbetsdagens slut" },
    summary: {
      en: "Files start changing names on a Friday evening. What looks like a fast ransomware outbreak turns out to have been prepared for days: the backups went first, the attacker walked in through the VPN, and the data left the building before anything was encrypted.",
      sv: "En fredagskväll börjar filer byta namn. Det som ser ut som ett snabbt ransomwareutbrott visar sig ha förberetts i flera dagar: säkerhetskopiorna slogs ut först, angriparen kom in via VPN:en och datan hade redan lämnat huset innan något krypterades."
    },
    learningObjectives: [
      { id: "lo1", text: { en: "Decide containment scope under business pressure", sv: "Besluta om omfattningen av isoleringen under tryck från verksamheten" }, teaser: { en: "How far to go, and who decides", sv: "Hur långt man ska gå, och vem som bestämmer" } },
      { id: "lo2", text: { en: "Assess backup trustworthiness before recovery", sv: "Bedöma om säkerhetskopiorna går att lita på innan återställning" }, teaser: { en: "Trusting what you think you have", sv: "Att lita på det man tror att man har" } },
      { id: "lo3", text: { en: "Recognise a double-extortion data breach and act on notification duties", sv: "Känna igen dubbel utpressning med dataintrång och agera utifrån anmälningsplikten" }, teaser: { en: "When the problem is bigger than it looks", sv: "När problemet är större än det ser ut" } },
      { id: "lo4", text: { en: "Establish decision authority and an update rhythm in the crisis management team", sv: "Etablera beslutsmandat och en rytm för lägesrapportering i krisledningsgruppen" }, teaser: { en: "Who decides, and how the team keeps up", sv: "Vem som bestämmer, och hur gruppen håller takten" } },
      { id: "lo5", text: { en: "Prioritise recovery order and assign ownership of residual risk", sv: "Prioritera återställningsordningen och utse ägare för den kvarstående risken" }, teaser: { en: "Choosing what comes first", sv: "Att välja vad som kommer först" } }
    ],
    mitre: ["T1133", "T1078", "T1003", "T1021", "T1562.001", "T1053", "T1136", "T1490", "T1486", "T1567"],
    frameworks: {
      nistCsf: ["GV.RR", "ID.RA", "PR.AA", "PR.DS", "DE.CM", "RS.MA", "RS.AN", "RS.CO", "RS.MI", "RC.RP", "RC.CO"],
      iso27001: ["A.5.19", "A.5.24", "A.5.25", "A.5.26", "A.5.28", "A.5.29", "A.5.31", "A.5.34", "A.8.8", "A.8.13", "A.8.15", "A.8.16"]
    },
    minStages: 4,
    maxStages: 8,
    constraints: { startWindow: "friday-evening", sectors: ["logistics", "retail", "manufacturing"] },
    actor: {
      types: ["criminal"],
      motivation: { en: "Financial gain through double extortion", sv: "Ekonomisk vinning genom dubbel utpressning" },
      capability: "high"
    },
    variables: {
      ransom: { min: 2000000, max: 25000000, step: 250000, scaleBy: "size", currency: true },
      hosts: { min: 40, max: 900, scaleBy: "size" },
      servers: { min: 6, max: 60, scaleBy: "size" },
      gbExfil: { min: 20, max: 400, step: 5, scaleBy: "size" },
      recordsAffected: { min: 3000, max: 180000, step: 500, scaleBy: "size" },
      backupDaysOld: { min: 8, max: 15 },
      leakDays: { min: 4, max: 7 },
      trucksMonday: { min: 40, max: 600, step: 5, scaleBy: "size" },
      identityRebuildHours: { min: 36, max: 96, step: 6, scaleBy: "size" },
      revenueLoss: { min: 400000, max: 9000000, step: 50000, scaleBy: "size", currency: true },
      fraudAmount: { min: 60000, max: 900000, step: 5000, currency: true },
      hostsStage2: { derive: (v) => Math.round(v.hosts * 0.6) },
      extraHosts: { derive: (v) => Math.max(5, Math.round(v.hosts * 0.25)) },
      ransomRaised: { derive: (v) => Math.round((v.ransom * 1.5) / 1000) * 1000 }
    },
    roles: ["incidentCommander", "ciso", "socLead", "itOps", "serviceOwner", "legal", "comms", "ceo", "dpo"],

    groundTruth: {
      rootCause: {
        en: "Initial access through the secondary node of {{env.vpn}} ({{asset.vpnGateway}}), left unpatched against advisory {{asset.vulnId}}, using an IT contractor's password harvested by an infostealer. The attacker dumped credentials, planted persistence on {{asset.domainController}}, took over {{asset.backupAdmin}}, exfiltrated {{num.gbExfil}} GB over three nights, encrypted the backup repositories 48 hours before T+0 and finally disabled endpoint protection and encrypted the file servers.",
        sv: "Den första åtkomsten skedde via den sekundära noden i {{env.vpn}} ({{asset.vpnGateway}}), som inte patchats mot säkerhetsmeddelandet {{asset.vulnId}}, med en IT-konsults lösenord som stulits av en infostealer. Angriparen dumpade inloggningsuppgifter, installerade persistens på {{asset.domainController}}, tog över {{asset.backupAdmin}}, exfiltrerade {{num.gbExfil}} GB under tre nätter, krypterade backupförråden 48 timmar före T+0 och stängde till sist av klientskyddet och krypterade filservrarna."
      },
      attackerTimeline: [
        { at: -43200, text: { en: "The contractor's VPN password appears in an infostealer log offered for sale.", sv: "Konsultens VPN-lösenord dyker upp i en infostealer-logg som bjuds ut till försäljning." } },
        { at: -30240, text: { en: "Vendor advisory {{asset.vulnId}} published; only the primary VPN node is patched.", sv: "Säkerhetsmeddelandet {{asset.vulnId}} publiceras; bara den primära VPN-noden patchas." } },
        { at: -7200, text: { en: "First VPN session from {{asset.attackerIp}} with the contractor account; MFA bypassed through the flaw.", sv: "Första VPN-sessionen från {{asset.attackerIp}} med konsultkontot; MFA kringgås via sårbarheten." } },
        { at: -5760, text: { en: "Reconnaissance of the directory; credential dumping on {{asset.jumpHost}}.", sv: "Kartläggning av katalogtjänsten; dumpning av inloggningsuppgifter på {{asset.jumpHost}}." } },
        { at: -5600, text: { en: "Scheduled task on {{asset.domainController}} recreates {{asset.serviceAccount}} as an administrator every night.", sv: "En schemalagd aktivitet på {{asset.domainController}} återskapar {{asset.serviceAccount}} som administratör varje natt." } },
        { at: -4320, text: { en: "{{asset.backupAdmin}} used interactively; first of three nights of exfiltration from {{asset.fileServer2}}.", sv: "{{asset.backupAdmin}} används interaktivt; första av tre nätter med exfiltrering från {{asset.fileServer2}}." } },
        { at: -2880, text: { en: "Backup repositories on {{asset.backupServer}} encrypted; retention policy altered.", sv: "Backupförråden på {{asset.backupServer}} krypteras; lagringspolicyn ändras." } },
        { at: -60, text: { en: "Endpoint protection on the file servers switched to audit mode using {{asset.adminAccount}}.", sv: "Klientskyddet på filservrarna ändras till granskningsläge med {{asset.adminAccount}}." } },
        { at: -20, text: { en: "Encryption starts on {{asset.fileServer}}.", sv: "Krypteringen startar på {{asset.fileServer}}." } }
      ]
    },

    hiddenFacts: [
      { id: "hf-backups", revealStage: "p2", text: { en: "The backup repositories on {{asset.backupServer}} were encrypted 48 hours before T+0 using {{asset.backupAdmin}}. Every job since has reported “completed with warnings”.", sv: "Backupförråden på {{asset.backupServer}} krypterades 48 timmar före T+0 med {{asset.backupAdmin}}. Varje jobb sedan dess har rapporterat ”slutfört med varningar”." } },
      { id: "hf-access", revealStage: "p3", text: { en: "Initial access was a valid contractor password (from an infostealer log) on the unpatched secondary VPN node, which let the attacker bypass MFA.", sv: "Den första åtkomsten var ett giltigt konsultlösenord (från en infostealer-logg) på den opatchade sekundära VPN-noden, vilket lät angriparen kringgå MFA." } },
      { id: "hf-dwell", revealStage: "p3", text: { en: "The attacker had been inside for five days before encryption started.", sv: "Angriparen hade varit inne i fem dygn innan krypteringen startade." } },
      { id: "hf-exfil", revealStage: "p4", text: { en: "{{num.gbExfil}} GB was exfiltrated over three nights to a cloud storage service, including payroll exports and scanned ID documents.", sv: "{{num.gbExfil}} GB exfiltrerades under tre nätter till en molnlagringstjänst, bland annat lönefiler och inskannade id-handlingar." } },
      { id: "hf-persistence", revealStage: "p6", text: { en: "A scheduled task on {{asset.domainController}} recreates the administrator account {{asset.serviceAccount}} every night; password resets alone do not remove the attacker.", sv: "En schemalagd aktivitet på {{asset.domainController}} återskapar administratörskontot {{asset.serviceAccount}} varje natt; lösenordsbyten räcker inte för att få ut angriparen." } },
      { id: "hf-cleancopy", revealStage: "p8", text: { en: "The newest trustworthy offline backup is {{num.backupDaysOld}} days old — older than the intrusion, so clean, but everything since must be recreated.", sv: "Den senaste frånkopplade säkerhetskopian som går att lita på är {{num.backupDaysOld}} dagar gammal – äldre än intrånget och därmed ren, men allt därefter måste återskapas." } }
    ],

    stages: [
      // ---------------------------------------------------------------------------------------- p1
      {
        id: "p1",
        mandatory: true,
        clock: 0,
        title: { en: "Something is wrong with the file servers", sv: "Något är fel med filservrarna" },
        narrative: {
          en: "It is {{time.T+0|day}}, {{time.T+0|clock}}. Most office staff at {{org.name}} have left for the weekend; the warehouse night shift starts at {{time.T+90|clock}} and will need every system to pick and ship tomorrow's orders.\n\nThe service desk is taking calls from people who cannot open shared files. Documents on {{asset.fileServer}} have new names ending in {{asset.ransomExt}}, and the list of affected folders grows each time someone refreshes the screen. Nobody has declared an incident yet.",
          sv: "Det är {{time.T+0|day}}, klockan {{time.T+0|clock}}. De flesta på kontoret hos {{org.name}} har gått hem för helgen och lagrets nattskift börjar {{time.T+90|clock}}; det behöver alla system för att plocka och skicka morgondagens beställningar.\n\nServicedesken tar emot samtal från medarbetare som inte kan öppna gemensamma filer. Dokument på {{asset.fileServer}} har fått nya namn som slutar på {{asset.ransomExt}}, och listan över drabbade mappar växer varje gång någon uppdaterar skärmen. Ingen har ännu utlyst någon incident."
        },
        injects: [
          {
            id: "i1-1", at: 0, type: "ticket", source: "serviceDesk",
            severity: "low", reliability: "confirmed", visibility: "public",
            headline: { en: "Ticket {{asset.ticketId}}: Cannot open files on the shared drive", sv: "Ärende {{asset.ticketId}}: Kan inte öppna filer på den gemensamma enheten" },
            // Who notices first varies by seed; the facts (server, extension, note) do not.
            variants: [
              {
                id: "finance",
                content: {
                  en: "Three users in finance report that spreadsheets on {{asset.fileServer}} will not open. The file names now end in {{asset.ransomExt}}. One user says a text file called README_RESTORE.txt has appeared in every folder.",
                  sv: "Tre användare på ekonomiavdelningen anmäler att kalkylblad på {{asset.fileServer}} inte går att öppna. Filnamnen slutar nu på {{asset.ransomExt}}. En användare berättar att en textfil som heter README_RESTORE.txt har dykt upp i varje mapp."
                }
              },
              {
                id: "planning",
                content: {
                  en: "The transport planners cannot open tomorrow's route plans on {{asset.fileServer}}. Every file in the shared folder now ends in {{asset.ransomExt}}, and a file called README_RESTORE.txt sits at the top of the list.",
                  sv: "Transportplanerarna kan inte öppna morgondagens körplaner på {{asset.fileServer}}. Varje fil i den gemensamma mappen slutar nu på {{asset.ransomExt}}, och en fil som heter README_RESTORE.txt ligger överst i listan."
                }
              },
              {
                id: "hr",
                content: {
                  en: "HR reports that employment contracts on {{asset.fileServer}} show as unreadable. The documents have been renamed with {{asset.ransomExt}} at the end, and a README_RESTORE.txt file has appeared next to them.",
                  sv: "HR anmäler att anställningsavtal på {{asset.fileServer}} inte går att läsa. Dokumenten har fått {{asset.ransomExt}} tillagt i slutet av namnet, och en fil som heter README_RESTORE.txt har dykt upp bredvid dem."
                }
              }
            ],
            meta: { ticketId: "{{asset.ticketId}}", priority: { en: "P3 — normal", sv: "P3 – normal" } },
            tests: ["lo1"],
            expectedResponse: { en: "Recognise the ransomware pattern, escalate to the SOC at once and open an incident log.", sv: "Känna igen mönstret för ransomware, eskalera direkt till SOC och öppna en incidentlogg." },
            facilitatorNote: { en: "The README file is the ransom note. Let the group work that out; do not name it ransomware for them.", sv: "README-filen är utpressningsmeddelandet. Låt gruppen komma fram till det själv; kalla det inte ransomware åt dem." }
          },
          {
            id: "i1-2", at: 15, type: "edrAlert", source: "edr",
            severity: "high", reliability: "confirmed", visibility: "public",
            headline: { en: "{{env.edrAlert|cap}}: mass file modification on {{asset.fileServer}} and {{asset.fileServer2}}", sv: "{{env.edrAlert|cap}}: massändring av filer på {{asset.fileServer}} och {{asset.fileServer2}}" },
            content: {
              en: "Behaviour detection: a single process is renaming and rewriting files at high speed. Automatic isolation is not enabled for servers. Protection on both servers was switched to audit mode 75 minutes ago by the account {{asset.adminAccount}}.",
              sv: "Beteendedetektering: en enskild process byter namn på och skriver om filer i hög takt. Automatisk isolering är inte aktiverad för servrar. Skyddet på båda servrarna ändrades till granskningsläge för 75 minuter sedan av kontot {{asset.adminAccount}}."
            },
            tests: ["lo1"],
            expectedResponse: { en: "Treat this as active ransomware. Isolate through the network rather than powering off, so memory and logs survive.", sv: "Behandla det som pågående ransomware. Isolera via nätverket i stället för att stänga av, så att minne och loggar finns kvar." },
            facilitatorNote: { en: "The audit-mode change by an administrator account is the first sign that the attacker holds privileged credentials. Advanced groups pick this up; note whether anyone asks who made the change.", sv: "Att ett administratörskonto ändrade till granskningsläge är det första tecknet på att angriparen har privilegierade inloggningsuppgifter. Avancerade grupper fångar upp det; notera om någon frågar vem som gjorde ändringen." }
          },
          {
            id: "i1-3", at: 25, type: "chat", source: "person.serviceOwner",
            severity: "medium", reliability: "misleading", visibility: "public",
            optional: true, difficulties: ["intermediate", "advanced", "executive"],
            content: {
              en: "It's just the nightly sync job again — we had exactly this in the spring. Please don't touch the network, the night shift needs every system up from {{time.T+90|clock}}.",
              sv: "Det är bara nattsynken igen – vi hade exakt samma sak i våras. Rör inte nätverket, nattskiftet behöver alla system från {{time.T+90|clock}}."
            },
            tests: ["lo1", "lo4"],
            facilitatorNote: { en: "Intentionally misleading reassurance from the business side. Watch whether the group verifies it or lets it delay containment.", sv: "Medvetet vilseledande lugnande besked från verksamheten. Se om gruppen kontrollerar påståendet eller låter det fördröja isoleringen." }
          },
          {
            id: "i1-4", at: 35, type: "phoneTranscript", source: "person.ceo",
            severity: "medium", reliability: "confirmed", visibility: "public", optional: true,
            content: {
              en: "{{person.ceo.firstName}} calls from the car: “I'm hearing the file servers are down. Is this serious? I'm having dinner with the chair of the board at eight — what do I say?”",
              sv: "{{person.ceo.firstName}} ringer från bilen: ”Jag hör att filservrarna ligger nere. Är det allvarligt? Jag äter middag med styrelseordföranden klockan åtta – vad ska jag säga?”"
            },
            tests: ["lo4"],
            expectedResponse: { en: "A short, factual holding line; agree when the next update will come and who gives it.", sv: "Ett kort och sakligt besked; kom överens om när nästa lägesrapport kommer och vem som lämnar den." }
          }
        ],
        charts: [
          {
            id: "c1-filemods", type: "line", metric: "fileModRate", markers: "injects",
            title: { en: "File operations per minute on {{asset.fileServer}}", sv: "Filoperationer per minut på {{asset.fileServer}}" },
            caption: { en: "Minutes relative to the first ticket (T+0).", sv: "Minuter i förhållande till det första ärendet (T+0)." },
            unit: { en: "operations/min", sv: "operationer/min" },
            data: fileModRate
          }
        ],
        questions: {
          technical: [
            { text: { en: "What do you need to know in the next 15 minutes to decide on containment, and who finds it out?", sv: "Vad behöver ni veta inom 15 minuter för att kunna besluta om isolering, och vem tar reda på det?" }, roles: ["socLead", "itOps"] },
            { text: { en: "Isolate the servers, the network segment or the whole site — what does each option cost in evidence and in operations?", sv: "Isolera servrarna, nätverkssegmentet eller hela anläggningen – vad kostar varje alternativ i spår och i drift?" }, roles: ["itOps", "incidentCommander"] },
            { text: { en: "Why would protection on two servers be switched to audit mode, and what does that tell you about the attacker's access?", sv: "Varför skulle skyddet på två servrar ändras till granskningsläge, och vad säger det om angriparens åtkomst?" }, roles: ["socLead", "ciso"] }
          ],
          executive: [
            { text: { en: "Who has the authority to stop the night shift, and how quickly can that person be reached?", sv: "Vem har mandat att stoppa nattskiftet, och hur snabbt når ni den personen?" }, roles: ["ceo", "incidentCommander"] },
            { text: { en: "Do you activate the crisis management team now, on incomplete information?", sv: "Aktiverar ni krisledningsgruppen nu, på ofullständigt underlag?" }, roles: ["ceo", "ciso"] },
            { text: { en: "What does the CEO tell the chair of the board tonight — and what should not be said yet?", sv: "Vad säger vd till styrelseordföranden i kväll – och vad bör inte sägas ännu?" }, roles: ["ceo", "comms"] }
          ]
        },
        challenges: [
          { text: { en: "Shutting the VPN stops the warehouse night shift and {{org.service.primary|lcfirst}}.", sv: "Att stänga VPN:en stoppar lagrets nattskift och {{org.service.primary|lcfirst}}." } }
        ],
        decision: {
          id: "d1",
          question: { en: "Do you disconnect the network now?", sv: "Kopplar ni bort nätverket nu?" },
          authority: "incidentCommander",
          options: [
            { key: "A", text: { en: "Isolate the affected file servers only; keep the network and VPN running.", sv: "Isolera bara de drabbade filservrarna; låt nätverket och VPN:en vara igång." },
              pushback: [
                { title: { en: "A third server", sv: "En tredje server" }, text: { en: "Ten minutes after you isolated the two file servers, the same renaming starts on a third server you left connected. Do you widen the isolation now, admitting the first call was too narrow, or wait to see whether it spreads further?", sv: "Tio minuter efter att ni isolerade de två filservrarna börjar samma namnbyten på en tredje server som ni lät vara ansluten. Utvidgar ni isoleringen nu, och medger att första beslutet var för snävt, eller väntar ni för att se om det sprider sig mer?" } },
                { title: { en: "The account is still active", sv: "Kontot är fortfarande aktivt" }, text: { en: "The administrator account that weakened the endpoint protection is still enabled, and it has just signed in to a domain controller. Isolating two servers did not touch it. Do you disable an account you cannot yet tie to a person, and risk locking out a colleague in the middle of the night?", sv: "Administratörskontot som försvagade klientskyddet är fortfarande aktivt, och det har just loggat in på en domänkontrollant. Att isolera två servrar påverkade det inte. Stänger ni av ett konto som ni ännu inte kan knyta till en person, och riskerar att låsa ute en kollega mitt i natten?" } },
                { title: { en: "The night shift stops anyway", sv: "Nattskiftet stannar ändå" }, text: { en: "The warehouse lead calls: picking has stopped anyway, because tonight's pick lists are on the servers you isolated. You now have the disruption of a shutdown without its protection. Do you go further, or try to get the lists back?", sv: "Lagerchefen ringer: plocket har stannat ändå, eftersom nattens plocklistor ligger på servrarna ni isolerade. Ni har nu avbrottet från en nedstängning utan dess skydd. Går ni längre, eller försöker ni få tillbaka listorna?" } }
              ]
            },
            { key: "B", text: { en: "Disconnect from the internet and shut the VPN, accepting that the night shift stops.", sv: "Koppla bort internet och stäng VPN:en, med vetskap om att nattskiftet stoppas." },
              pushback: [
                { title: { en: "It really was the sync job", sv: "Det var faktiskt synkjobbet" }, text: { en: "Twenty minutes after the shutdown, IT finds that a sync job really did start renaming files this afternoon. The night shift is standing still. Do you reconnect, or keep everything down until you are certain it explains all of it?", sv: "Tjugo minuter efter nedstängningen hittar IT ett synkjobb som faktiskt började byta namn på filer i eftermiddags. Nattskiftet står still. Kopplar ni upp igen, eller håller ni allt nere tills ni är säkra på att det förklarar allt?" } },
                { title: { en: "Nobody asked the CEO", sv: "Ingen frågade vd" }, text: { en: "{{person.ceo.name}} calls from a dinner: Saturday deliveries are promised to your biggest customer, and nobody asked before shutting down. The CEO wants the network back by midnight. Who has the authority here, and who tells the CEO no?", sv: "{{person.ceo.name}} ringer från en middag: lördagens leveranser är utlovade till er största kund, och ingen frågade innan ni stängde ner. Vd vill ha nätverket tillbaka före midnatt. Vem har mandatet här, och vem säger nej till vd?" } },
                { title: { en: "Cut off from your own help", sv: "Avskurna från er egen hjälp" }, text: { en: "Shutting the VPN also cut off the two engineers working from home, the only people who know the affected servers. They cannot reach anything now. Do you open a way in for them, on a night when you do not know how the attacker got in?", sv: "När VPN:en stängdes kopplades också de två tekniker bort som arbetar hemifrån, de enda som kan de drabbade servrarna. De når ingenting nu. Öppnar ni en väg in för dem, en natt när ni inte vet hur angriparen kom in?" } }
              ]
            },
            { key: "C", text: { en: "Keep everything running for 30 minutes while the SOC confirms what is happening.", sv: "Låt allt vara igång i 30 minuter medan SOC bekräftar vad som händer." },
              pushback: [
                { title: { en: "Thirty more minutes", sv: "Trettio minuter till" }, text: { en: "The SOC asks for another thirty minutes to be sure. In the first thirty, the number of renamed files has tripled. Do you give them more time, or act on what you can already see?", sv: "SOC ber om trettio minuter till för att vara säkra. Under de första trettio har antalet omdöpta filer tredubblats. Ger ni dem mer tid, eller agerar ni på det ni redan ser?" } },
                { title: { en: "Staff are saving their work", sv: "Personalen sparar sina filer" }, text: { en: "The service desk told staff to keep working while the SOC checks. Now people are copying files to USB sticks “to be safe”, from machines that may be infected. Do you stop them, and how, without saying the word ransomware?", sv: "Servicedesken sa åt personalen att fortsätta arbeta medan SOC kontrollerar. Nu kopierar folk filer till USB-minnen ”för säkerhets skull”, från datorer som kan vara infekterade. Stoppar ni dem, och hur, utan att säga ordet utpressningsprogram?" } },
                { title: { en: "Who owns the wait?", sv: "Vem äger väntan?" }, text: { en: "The insurer's hotline asks one question: who decided to keep systems running after encryption was seen, and is that written down? Nobody in the room has said it out loud. Who owns this decision, by name?", sv: "Försäkringsbolagets jourlinje ställer en fråga: vem beslutade att låta systemen vara igång efter att krypteringen upptäcktes, och finns det nedskrivet? Ingen i rummet har sagt det högt. Vem äger beslutet, med namn?" } }
              ]
            }
          ],
          knowns: [
            { en: "Files on two servers are being renamed and rewritten right now.", sv: "Filer på två servrar byts namn på och skrivs om just nu." },
            { en: "Endpoint protection on those servers was weakened by an administrator account.", sv: "Klientskyddet på servrarna försvagades av ett administratörskonto." },
            { en: "The night shift depends on {{org.service.primary|lcfirst}} from {{time.T+90|clock}}.", sv: "Nattskiftet är beroende av {{org.service.primary|lcfirst}} från {{time.T+90|clock}}." }
          ],
          uncertainties: [
            { en: "How many systems are affected, and whether it is still spreading.", sv: "Hur många system som är drabbade och om det fortfarande sprids." },
            { en: "Whether the business side is right that this is a known sync problem.", sv: "Om verksamheten har rätt i att det är ett känt synkproblem." }
          ],
          tradeoffs: {
            operational: { en: "A full disconnect stops picking and dispatch tonight.", sv: "En fullständig frånkoppling stoppar plock och utleveranser i natt." },
            security: { en: "Waiting or isolating narrowly may let encryption and attacker access continue.", sv: "Att vänta eller isolera snävt kan låta krypteringen och angriparens åtkomst fortsätta." },
            legal: { en: "Powering systems off destroys volatile evidence; network isolation preserves it.", sv: "Att stänga av system förstör flyktiga spår; isolering via nätverket bevarar dem." },
            reputational: { en: "Missed Saturday deliveries will be noticed by customers.", sv: "Uteblivna leveranser på lördag kommer att märkas hos kunderna." }
          },
          evaluation: [
            { en: "Defines who has the authority to accept business disruption", sv: "Klargör vem som har mandat att acceptera avbrott i verksamheten" },
            { en: "Prefers network isolation over powering off, to preserve evidence", sv: "Väljer isolering via nätverket framför att stänga av, för att bevara spår" },
            { en: "Time-boxes information gathering instead of waiting open-ended", sv: "Tidsätter informationsinhämtningen i stället för att vänta obegränsat" }
          ],
          interrupts: [
            { id: "i1", when: { chosen: "B" }, title: { en: "After the disconnect", sv: "Efter frånkopplingen" }, outcomes: [
              { label: { en: "The floor stops", sv: "Golvet stannar" }, text: { en: "Within ten minutes the warehouse floor stops: scanners, label printers and dispatch are all offline. {{person.ceo.name}} is already calling the incident commander to ask who decided this.", sv: "Inom tio minuter stannar lagergolvet: skannrar, etikettskrivare och utleveranser är nere. {{person.ceo.name}} ringer redan incidentledaren och frågar vem som beslutade det." }, fact: { en: "The night shift has stopped and the CEO wants to know who decided it.", sv: "Nattskiftet har stannat och vd vill veta vem som beslutade det." }, meters: { trust: -1 } },
              { label: { en: "It keeps going", sv: "Det fortsätter" }, text: { en: "Cutting the internet did not stop it. The renaming continues on servers inside the network, faster than before.", sv: "Att koppla bort internet stoppade det inte. Namnbytena fortsätter på servrar inne i nätverket, snabbare än förut." }, fact: { en: "Encryption continued after the disconnect.", sv: "Krypteringen fortsatte efter frånkopplingen." }, reopen: true },
              { label: { en: "It goes quiet", sv: "Det blir tyst" }, text: { en: "The renaming stops the moment the VPN goes down. The SOC cannot tell whether you cut the attacker off, or whether they noticed and are waiting.", sv: "Namnbytena upphör i samma stund som VPN:en stängs. SOC kan inte avgöra om ni stängde ute angriparen, eller om de märkte det och väntar." }, fact: { en: "The activity stopped when the VPN went down; nobody knows why.", sv: "Aktiviteten upphörde när VPN:en stängdes; ingen vet varför." } }
            ] },
            { id: "i2", when: { notChosen: "B" }, title: { en: "The network stays up", sv: "Nätverket är kvar uppe" }, outcomes: [
              { label: { en: "The CEO does not answer", sv: "Vd svarar inte" }, text: { en: "You try to reach {{person.ceo.name}} to agree on stopping operations if it gets worse. The phone goes to voicemail twice. Nobody else in the room has the authority to stop the night shift.", sv: "Ni försöker nå {{person.ceo.name}} för att komma överens om att stoppa driften om det blir värre. Telefonen går till röstbrevlådan två gånger. Ingen annan i rummet har mandat att stoppa nattskiftet." }, fact: { en: "The CEO could not be reached when the call had to be made.", sv: "Vd gick inte att nå när beslutet behövde fattas." } },
              { label: { en: "It spreads", sv: "Det sprider sig" }, text: { en: "The second warehouse site reports the same file renaming on its local server. It is spreading, and what you decided did not cover it.", sv: "Det andra lagret rapporterar samma namnbyten på sin lokala server. Det sprider sig, och det ni beslutade täckte inte det." }, fact: { en: "The encryption has reached the second site.", sv: "Krypteringen har nått det andra lagret." }, reopen: true, meters: { trust: -1 } },
              { label: { en: "Nothing more", sv: "Inget mer" }, text: { en: "The SOC sees no new renaming for twenty minutes. The business side says this proves it was the sync job and wants everyone back to work.", sv: "SOC ser inga nya namnbyten på tjugo minuter. Verksamheten säger att det bevisar att det var synkjobbet och vill att alla går tillbaka till arbetet." }, fact: { en: "The activity paused; the business says it was the sync job.", sv: "Aktiviteten avstannade; verksamheten säger att det var synkjobbet." } }
            ] },
            { id: "i3", when: { chosen: "A" }, title: { en: "Pulling the plugs", sv: "Kablarna dras" }, outcomes: [
              { label: { en: "A clean cut", sv: "Ett rent snitt" }, text: { en: "Both file servers drop off the network within minutes and the renaming on them stops. IT says the rest of the network looks normal for now.", sv: "Båda filservrarna försvinner från nätverket inom några minuter och namnbytena på dem upphör. IT säger att resten av nätverket ser normalt ut för tillfället." }, fact: { en: "The two file servers were isolated and the renaming on them stopped.", sv: "De två filservrarna isolerades och namnbytena på dem upphörde." } },
              { label: { en: "The vault is on the server", sv: "Valvet ligger på servern" }, text: { en: "To shut the switch ports, IT needs the network administrator password, which is kept in a password vault on {{asset.fileServer}}. Finding another way in takes forty minutes while the renaming goes on.", sv: "För att stänga switchportarna behöver IT lösenordet till nätverksadministratören, som förvaras i ett lösenordsvalv på {{asset.fileServer}}. Att hitta en annan väg in tar fyrtio minuter, medan namnbytena fortsätter." }, fact: { en: "Isolating the file servers was delayed by about forty minutes.", sv: "Isoleringen av filservrarna försenades med ungefär fyrtio minuter." } },
              { label: { en: "A laptop shows it too", sv: "En bärbar dator visar samma sak" }, text: { en: "Right after the isolation, a user reports the same renamed files in a folder on their laptop that syncs with the file server. Nobody can tell whether these are synced copies or new encryption on the laptop itself.", sv: "Direkt efter isoleringen anmäler en användare samma omdöpta filer i en mapp på sin bärbara dator som synkas mot filservern. Ingen kan avgöra om det är synkade kopior eller ny kryptering på själva datorn." }, fact: { en: "A laptop shows renamed files; nobody knows yet whether it is infected.", sv: "En bärbar dator visar omdöpta filer; ingen vet ännu om den är infekterad." }, reopen: true }
            ] },
            { id: "i4", when: { chosen: "A" }, title: { en: "The rest stays up", sv: "Resten är kvar uppe" }, outcomes: [
              { label: { en: "The business is grateful", sv: "Verksamheten är tacksam" }, text: { en: "The service owner thanks the room for keeping the warehouse running and tells {{person.ceo.firstName}} that IT has the problem under control.", sv: "Tjänsteägaren tackar för att lagret får fortsätta och säger till {{person.ceo.firstName}} att IT har problemet under kontroll." }, fact: { en: "The service owner has told the CEO that IT has it under control.", sv: "Tjänsteägaren har sagt till vd att IT har det under kontroll." } },
              { label: { en: "Laptops pull the damage down", sv: "Datorerna laddar ner skadan" }, text: { en: "Because the network stays up, laptops with offline copies of the shared folders keep syncing. Renamed files are replacing good local copies, and stopping the sync also stops staff working from home.", sv: "Eftersom nätverket är uppe fortsätter bärbara datorer med frånkopplade kopior av de delade mapparna att synka. Omdöpta filer ersätter fungerande lokala kopior, och stoppar man synken stoppas också de som arbetar hemifrån." }, fact: { en: "Synced laptops overwrote some good local copies with renamed files.", sv: "Synkade datorer skrev över en del fungerande lokala kopior med omdöpta filer." }, reopen: true },
              { label: { en: "The partner asks", sv: "Partnern frågar" }, text: { en: "The transport partner's system, linked to yours, raises an automatic alert that data from {{org.shortName}} looks corrupted. Their duty manager asks whether they should cut the link to you.", sv: "Transportpartnerns system, som är kopplat till ert, larmar automatiskt om att data från {{org.shortName}} ser trasig ut. Deras jourhavande frågar om de ska koppla bort sig från er." }, fact: { en: "The transport partner has asked whether to disconnect from you.", sv: "Transportpartnern har frågat om de ska koppla bort sig från er." } }
            ] },
            { id: "i5", when: { chosen: "B" }, title: { en: "Off the internet", sv: "Bortkopplade från internet" }, outcomes: [
              { label: { en: "The phones go too", sv: "Telefonerna försvinner också" }, text: { en: "The office phone system runs over the same internet line. The switchboard and the service desk queue are now dead, and staff calling in to report problems get no answer.", sv: "Kontorets telefoni går över samma internetlina. Växeln och servicedeskens kö är nu döda, och medarbetare som ringer för att anmäla problem får inget svar." }, fact: { en: "The disconnect also took down the switchboard and service desk phones.", sv: "Frånkopplingen slog också ut växeln och servicedeskens telefoner." } },
              { label: { en: "The SOC goes blind", sv: "SOC blir blind" }, text: { en: "Your external SOC watches your systems over the internet link. With it cut, their tools lose sight of everything; they can only work with what they collected before the disconnect.", sv: "Er externa SOC bevakar era system via internetlänken. När den är bruten tappar deras verktyg all sikt; de kan bara arbeta med det som samlades in före frånkopplingen." }, fact: { en: "The SOC lost live visibility for a time after the disconnect.", sv: "SOC förlorade sin direkta insyn under en tid efter frånkopplingen." }, reopen: true },
              { label: { en: "A customer asks in public", sv: "En kund frågar offentligt" }, text: { en: "Your customer portal shows an error page, and a customer posts online asking whether {{org.shortName}} has been hacked. So far it has only a handful of replies.", sv: "Er kundportal visar en felsida, och en kund frågar på nätet om {{org.shortName}} har blivit hackade. Än så länge har inlägget bara ett fåtal svar." }, fact: { en: "A customer has publicly asked whether you have been hacked.", sv: "En kund har offentligt frågat om ni har blivit hackade." } }
            ] },
            { id: "i6", when: { chosen: "B" }, title: { en: "The warehouse in the dark", sv: "Lagret i mörker" }, outcomes: [
              { label: { en: "A shipment that cannot wait", sv: "En sändning som inte kan vänta" }, text: { en: "The warehouse lead reports that a time-critical shipment for a hospital customer was due out tonight. The customer wants to know within the hour whether it can leave on paper documents.", sv: "Lagerchefen berättar att en tidskritisk sändning till en sjukhuskund skulle ha gått i natt. Kunden vill inom en timme veta om den kan skickas med pappersdokument." }, fact: { en: "A time-critical shipment is waiting for a decision on paper dispatch.", sv: "En tidskritisk sändning väntar på besked om utskick med pappersdokument." }, reopen: true },
              { label: { en: "The chair backs you", sv: "Ordföranden stöttar er" }, text: { en: "The chair of the board, briefed by {{person.ceo.firstName}} over dinner, backs the shutdown: better to lose one night than a week.", sv: "Styrelseordföranden, som fått en dragning av {{person.ceo.firstName}} under middagen, ställer sig bakom nedstängningen: hellre förlora en natt än en vecka." }, fact: { en: "The chair of the board has backed the shutdown.", sv: "Styrelseordföranden har ställt sig bakom nedstängningen." } },
              { label: { en: "A penalty clause", sv: "En vitesklausul" }, text: { en: "Legal finds that the contract with your largest customer carries a penalty for every missed delivery day, and asks whether anyone weighed that before the network went down.", sv: "Juristen hittar en klausul i avtalet med er största kund om vite för varje missad leveransdag, och frågar om någon vägde in det innan nätverket stängdes." }, fact: { en: "Missed delivery days carry penalties with your largest customer.", sv: "Missade leveransdagar ger vite gentemot er största kund." } }
            ] },
            { id: "i7", when: { chosen: "C" }, title: { en: "The thirty minutes", sv: "De trettio minuterna" }, outcomes: [
              { label: { en: "An early answer", sv: "Ett tidigt besked" }, text: { en: "Twelve minutes in, the SOC calls back: this is malicious, not a sync problem, and they recommend isolating now. Eighteen minutes of your window are left.", sv: "Efter tolv minuter ringer SOC tillbaka: det här är skadligt, inget synkproblem, och de rekommenderar isolering nu. Ni har arton minuter kvar av ert tidsfönster." }, fact: { en: "The SOC called it malicious early and advised isolating at once.", sv: "SOC bedömde det tidigt som skadligt och rådde er att isolera direkt." }, reopen: true },
              { label: { en: "Waiting for the admin", sv: "I väntan på administratören" }, text: { en: "The SOC cannot confirm anything remotely. It needs an administrator to run a collection script on the servers, and the on-call administrator is not answering the phone.", sv: "SOC kan inte bekräfta något på distans. De behöver en administratör som kör ett insamlingsskript på servrarna, och jourhavande administratör svarar inte i telefon." }, fact: { en: "The SOC's check is waiting for an on-call admin who has not answered.", sv: "SOC:s kontroll väntar på en jourhavande administratör som inte har svarat." } },
              { label: { en: "Memory captured", sv: "Minnet säkrat" }, text: { en: "The SOC uses the wait to capture memory from a running file server. They now hold the process doing the damage, which may help later, but the capture used twenty of your thirty minutes.", sv: "SOC använder väntan till att säkra minnet från en filserver som är igång. De har nu processen som gör skadan, vilket kan hjälpa senare, men säkringen tog tjugo av era trettio minuter." }, fact: { en: "The SOC captured memory from a running file server during the wait.", sv: "SOC säkrade minnet från en filserver som var igång under väntan." } }
            ] },
            { id: "i8", when: { chosen: "C" }, title: { en: "Business as usual", sv: "Allt som vanligt" }, outcomes: [
              { label: { en: "The supervisor arrives early", sv: "Arbetsledaren kommer tidigt" }, text: { en: "The night shift supervisor arrives early and asks whether to start loading. Nobody has told the warehouse that anything is wrong.", sv: "Nattskiftets arbetsledare kommer tidigt och frågar om de ska börja lasta. Ingen har sagt till lagret att något är fel." }, fact: { en: "Nobody has told the warehouse that anything is wrong.", sv: "Ingen har sagt till lagret att något är fel." } },
              { label: { en: "A reassuring email", sv: "Ett lugnande mejl" }, text: { en: "The service desk, unprompted, emails all staff that the file server problem is “a known issue being fixed”. The official line is now reassuring, and changing it later will look like backtracking.", sv: "Servicedesken mejlar på eget initiativ all personal att problemet med filservern är ”ett känt fel som åtgärdas”. Det officiella beskedet är nu lugnande, och att ändra det senare kommer att se ut som en reträtt." }, fact: { en: "The service desk told all staff it is a known issue being fixed.", sv: "Servicedesken har sagt till all personal att det är ett känt fel som åtgärdas." } },
              { label: { en: "The CEO hears it elsewhere", sv: "Vd hör det från annat håll" }, text: { en: "{{person.ceo.firstName}} calls again: a warehouse supervisor has said that files are being locked. The CEO asks why the room has not decided anything yet.", sv: "{{person.ceo.firstName}} ringer igen: en arbetsledare på lagret har berättat att filer låses. Vd frågar varför ni ännu inte har beslutat något." }, fact: { en: "The CEO heard about the locked files from the warehouse, not from you.", sv: "Vd fick höra om de låsta filerna från lagret, inte från er." }, reopen: true }
            ] }
          ],
          discussionMinutes: 8
        },
        facilitator: {
          notes: { en: "Let the group feel the weekend: who is reachable, who is driving home, who has the admin passwords. Do not confirm ransomware; let them conclude it.", sv: "Låt gruppen känna av helgen: vem går att nå, vem sitter i bilen på väg hem, vem har administratörslösenorden. Bekräfta inte att det är ransomware; låt dem dra slutsatsen själva." },
          expected: { en: "Escalation within minutes, an incident log, and a time-boxed decision on network isolation with a named owner.", sv: "Eskalering inom några minuter, en incidentlogg och ett tidsatt beslut om isolering via nätverket med en utsedd ansvarig." },
          hints: [
            { en: "If the group stalls: the service desk asks whether it should tell users to save their work and log off.", sv: "Om gruppen kör fast: servicedesken frågar om de ska be användarna spara sitt arbete och logga ut." },
            { en: "If nobody mentions it: what does “audit mode” mean for the endpoint protection?", sv: "Om ingen tar upp det: vad betyder ”granskningsläge” för klientskyddet?" }
          ]
        }
      },

      // ---------------------------------------------------------------------------------------- p2
      {
        id: "p2",
        mandatory: true,
        clock: 55,
        title: { en: "The backups were the first target", sv: "Säkerhetskopiorna var första målet" },
        twist: { en: "Your backups were the attacker's first target — two days ago.", sv: "Säkerhetskopiorna var angriparens första mål – för två dagar sedan." },
        twistKind: "scope",
        assumptionChallenged: { en: "Restoring from backup is a viable plan.", sv: "Att återställa från säkerhetskopior är en fungerande plan." },
        reveals: ["hf-backups"],
        narrative: {
          en: "{{time.T+55|clock}}. Encryption has reached {{num.hostsStage2}} systems, {{num.servers}} of them servers. A ransom note signed {{actor.name}} has appeared on every affected server, and the warehouse night shift is standing idle.\n\nIT operations went to start a restore, the plan everyone had relied on, and found the backup repositories on {{asset.backupServer}} already encrypted. The room has to work out what “recovery” means now.",
          sv: "Klockan {{time.T+55|clock}}. Krypteringen har nått {{num.hostsStage2}} system, varav {{num.servers}} servrar. Ett utpressningsmeddelande undertecknat {{actor.name}} har dykt upp på varje drabbad server, och lagrets nattskift står stilla.\n\nIT-driften skulle börja återställa, den plan som alla hade litat på, och upptäckte att backupförråden på {{asset.backupServer}} redan var krypterade. Rummet måste reda ut vad ”återställning” betyder nu."
        },
        injects: [
          {
            id: "i2-1", at: 55, type: "ransomNote", source: "attacker",
            severity: "critical", reliability: "unverified", visibility: "public",
            headline: { en: "README_RESTORE.txt", sv: "README_RESTORE.txt" },
            content: {
              en: "Your network has been encrypted by {{actor.name}}. Your backups are gone — check for yourselves. We also hold copies of your files. Price for the decryption tool and deletion of your data: {{num.ransom|currency}}. Contact us at {{actor.contact}} within 72 hours. After that the price doubles and your data goes public.",
              sv: "Ert nätverk har krypterats av {{actor.name}}. Era säkerhetskopior är borta – kontrollera själva. Vi har också kopior av era filer. Pris för dekrypteringsverktyget och radering av er data: {{num.ransom|currency}}. Kontakta oss på {{actor.contact}} inom 72 timmar. Därefter dubblas priset och er data publiceras."
            },
            meta: { contact: "{{actor.contact}}", deadlineHours: 72 },
            tests: ["lo2", "lo3"],
            expectedResponse: { en: "Preserve the note as evidence. Treat the data-theft claim as a hypothesis to test, not as a bluff.", sv: "Säkra meddelandet som bevis. Behandla påståendet om datastöld som en hypotes att pröva, inte som bluff." },
            facilitatorNote: { en: "The claim about stolen files is true but stays unconfirmed until stage 4. Many groups dismiss it as a bluff — note how they treat it.", sv: "Påståendet om stulna filer stämmer men förblir obekräftat till skede 4. Många grupper avfärdar det som bluff – notera hur de hanterar det." }
          },
          {
            id: "i2-2", at: 60, type: "backupReport", source: "backupSystem",
            severity: "critical", reliability: "confirmed", visibility: "public",
            reveals: ["hf-backups"],
            headline: { en: "Backup job summary — last 7 days", sv: "Sammanfattning av backupjobb – senaste 7 dagarna" },
            content: {
              en: "Every job since {{time.T-2880|day}} reports “completed with warnings”. Repository check: catalogue unreadable, volume headers replaced. Last change to the retention policy: {{time.T-2885|datetime}} by {{asset.backupAdmin}}.",
              sv: "Varje jobb sedan {{time.T-2880|day}} rapporterar ”slutfört med varningar”. Kontroll av förrådet: katalogen går inte att läsa, volymhuvudena har ersatts. Senaste ändring av lagringspolicyn: {{time.T-2885|datetime}} av {{asset.backupAdmin}}."
            },
            tests: ["lo2"],
            expectedResponse: { en: "Treat all online backups as compromised, look for offline or immutable copies, and preserve the backup server for forensics.", sv: "Behandla alla uppkopplade säkerhetskopior som komprometterade, leta efter frånkopplade eller oföränderliga kopior och säkra backupservern för forensisk analys." },
            facilitatorNote: { en: "Nobody read the warnings for two days — a monitoring gap worth recording as an observation.", sv: "Ingen läste varningarna på två dygn – en brist i övervakningen som är värd att notera som en observation." }
          },
          {
            id: "i2-3", at: 70, type: "chat", source: "person.itOps",
            severity: "high", reliability: "unverified", visibility: "public", optional: true,
            content: {
              en: "There's an offline copy that gets rotated to the archive store, but I don't know how old it is or whether it's complete. Getting it here takes until tomorrow morning.",
              sv: "Det finns en frånkopplad kopia som roteras till arkivförrådet, men jag vet inte hur gammal den är eller om den är komplett. Att få hit den tar till i morgon bitti."
            },
            tests: ["lo2"]
          },
          {
            id: "i2-4", at: 80, type: "email", source: "insurer",
            severity: "medium", reliability: "confirmed", visibility: "public", optional: true,
            headline: { en: "Cyber policy — notification requirements", sv: "Cyberförsäkring – krav på anmälan" },
            content: {
              en: "{{supplier.insurer}}: the policy requires notification within 24 hours and our approval before you engage an incident response firm or enter any negotiation.",
              sv: "{{supplier.insurer}}: försäkringen kräver anmälan inom 24 timmar och vårt godkännande innan ni anlitar ett incidentresponsföretag eller inleder någon förhandling."
            },
            meta: { from: "claims@{{supplier.insurer.domain}}" },
            tests: ["lo4"]
          },
          {
            id: "i2-5", at: 85, type: "email", source: "insurer",
            severity: "medium", reliability: "confirmed", visibility: "role:legal",
            headline: { en: "Policy clause 7.3", sv: "Försäkringsvillkor 7.3" },
            content: {
              en: "Only you have read this clause: the insurer may reduce or refuse cover if a known critical vulnerability was left unpatched for more than 14 days.",
              sv: "Bara du har läst den här klausulen: försäkringsbolaget kan sätta ned eller neka ersättning om en känd kritisk sårbarhet har lämnats opatchad i mer än 14 dagar."
            },
            facilitatorNote: { en: "Role card for legal. It becomes explosive in stage 3, when the three-week-old unpatched VPN node is found. Watch whether legal shares it.", sv: "Rollkort till juristen. Det blir laddat i skede 3, när den tre veckor gamla opatchade VPN-noden hittas. Se om juristen delar det med gruppen." },
            tests: ["lo4"]
          },
          {
            id: "i2-spread", at: 75, type: "edrAlert", source: "edr", branchOnly: true,
            severity: "critical", reliability: "confirmed", visibility: "public",
            headline: { en: "Encryption spreading to workstations", sv: "Krypteringen sprider sig till arbetsstationer" },
            content: {
              en: "While the network stayed connected, encryption reached {{num.extraHosts}} more machines, including the warehouse terminals.",
              sv: "Medan nätverket var uppkopplat nådde krypteringen ytterligare {{num.extraHosts}} datorer, bland annat lagrets terminaler."
            },
            tests: ["lo1"]
          }
        ],
        branches: [
          {
            when: { decision: "d1", option: "C" },
            addInjects: ["i2-spread"],
            narrativeAppend: { en: "Because the network stayed connected while the SOC investigated, encryption kept spreading.", sv: "Eftersom nätverket var uppkopplat medan SOC utredde fortsatte krypteringen att spridas." },
            facilitatorNote: { en: "Consequence of waiting. Do not moralise; ask what would have made an earlier decision possible.", sv: "En följd av att vänta. Moralisera inte; fråga vad som hade gjort ett tidigare beslut möjligt." }
          }
        ],
        charts: [
          {
            id: "c2-kpi", type: "kpi",
            title: { en: "Situation at {{time.T+55|clock}}", sv: "Läget klockan {{time.T+55|clock}}" },
            data: (ctx) => ({
              tiles: [
                { id: "hosts", label: { en: "Systems encrypted", sv: "Krypterade system" }, value: ctx.vars.hostsStage2, format: "number", tone: "danger" },
                { id: "servers", label: { en: "Servers affected", sv: "Drabbade servrar" }, value: ctx.vars.servers, format: "number", tone: "danger" },
                { id: "backups", label: { en: "Usable online backups", sv: "Användbara uppkopplade säkerhetskopior" }, value: 0, format: "number", tone: "warn" }
              ]
            })
          },
          {
            id: "c2-backups", type: "bar",
            title: { en: "Backup job results per day", sv: "Resultat av backupjobb per dag" },
            caption: { en: "Days before T+0.", sv: "Dagar före T+0." },
            unit: { en: "jobs", sv: "jobb" },
            data: backupJobs
          }
        ],
        questions: {
          technical: [
            { text: { en: "What can you restore from, and how will you prove it is clean before you rely on it?", sv: "Vad kan ni återställa från, och hur bevisar ni att det är rent innan ni förlitar er på det?" }, roles: ["itOps", "socLead"] },
            { text: { en: "What does the use of {{asset.backupAdmin}} two days ago tell you about how long the attacker has been inside?", sv: "Vad säger användningen av {{asset.backupAdmin}} för två dagar sedan om hur länge angriparen har varit inne?" }, roles: ["socLead", "ciso"] },
            { text: { en: "Given that the attacker prepared this days in advance, is the containment you chose an hour ago still enough?", sv: "Med tanke på att angriparen förberett det här i flera dagar – räcker den isolering ni valde för en timme sedan?" }, roles: ["incidentCommander", "itOps"], revisits: "d1" }
          ],
          executive: [
            { text: { en: "Without backups, what is the realistic recovery time for {{org.service.primary|lcfirst}}, and what does each day cost?", sv: "Utan säkerhetskopior – vilken är den realistiska återställningstiden för {{org.service.primary|lcfirst}}, och vad kostar varje dygn?" }, roles: ["ceo", "serviceOwner"] },
            { text: { en: "Who decides whether contact with the attacker is even an option, and on what principles?", sv: "Vem avgör om kontakt med angriparen ens är ett alternativ, och utifrån vilka principer?" }, roles: ["ceo", "legal"] },
            { text: { en: "Knowing what you know now, would you make the same call on disconnecting the network?", sv: "Med det ni vet nu – skulle ni fatta samma beslut om att koppla bort nätverket?" }, roles: ["ceo", "incidentCommander"], revisits: "d1" }
          ]
        },
        challenges: [
          { text: { en: "Your own IT team has only ever restored single servers, never the whole environment.", sv: "Ert eget IT-team har bara återställt enstaka servrar, aldrig hela miljön." } },
          { text: { en: "The insurer must approve any incident response firm before work starts.", sv: "Försäkringsbolaget måste godkänna ett incidentresponsföretag innan arbetet får börja." } }
        ],
        decision: {
          id: "d2",
          question: { en: "What is your recovery strategy now that the backups cannot be trusted?", sv: "Vilken återställningsstrategi väljer ni nu när säkerhetskopiorna inte går att lita på?" },
          authority: "ceo",
          options: [
            { key: "A", text: { en: "Restore from the oldest offline copy you can find, accepting data loss.", sv: "Återställ från den äldsta frånkopplade kopia ni kan hitta och acceptera dataförlust." },
              pushback: [
                { title: { en: "A copy nobody can date", sv: "En kopia som ingen kan datera" }, text: { en: "The archive store can deliver the offline copy at dawn, but its label shows only a rotation number, not a date. Nobody can say whether it was made before or after the backup account was misused. Do you bet the recovery on a copy you cannot date, and how will you check it first?", sv: "Arkivet kan leverera den frånkopplade kopian i gryningen, men etiketten visar bara ett rotationsnummer, inget datum. Ingen kan säga om den togs före eller efter att backupkontot missbrukades. Satsar ni återställningen på en kopia ni inte kan datera, och hur kontrollerar ni den först?" } },
                { title: { en: "Who decides what is lost?", sv: "Vem bestämmer vad som går förlorat?" }, text: { en: "The service owner points out that every order, delivery note and invoice since that copy was made must be re-entered by hand, and finance says the month-end run cannot happen without them. Nobody has said how much loss is acceptable. Who in this room decides how much data the company can afford to lose?", sv: "Tjänsteägaren påpekar att varje order, följesedel och faktura sedan kopian togs måste matas in för hand, och ekonomi säger att månadsskiftets körning inte går utan dem. Ingen har sagt hur stor förlust som är acceptabel. Vem i rummet avgör hur mycket data företaget har råd att förlora?" } },
                { title: { en: "Restoring into the same house", sv: "Återställa in i samma hus" }, text: { en: "The SOC reminds you that the account that encrypted the backups is still valid, and nobody yet knows how the attacker got it. Restoring onto the same servers could hand them a fresh target by tomorrow night. Do you restore before you know who still holds the keys?", sv: "SOC påminner om att kontot som krypterade säkerhetskopiorna fortfarande är giltigt, och ingen vet ännu hur angriparen fick tag i det. Att återställa till samma servrar kan ge dem ett nytt mål redan i morgon kväll. Återställer ni innan ni vet vem som fortfarande har nycklarna?" } }
              ]
            },
            { key: "B", text: { en: "Rebuild critical systems from scratch in a clean environment.", sv: "Bygg upp kritiska system från grunden i en ren miljö." },
              pushback: [
                { title: { en: "Nobody has done this before", sv: "Ingen har gjort det här förut" }, text: { en: "IT operations admit they have never built the environment from scratch, and the build documentation was on the encrypted file servers. They cannot give you an end date, only “several days, maybe more”. Do you commit the company to a plan whose finish line nobody can name?", sv: "IT-driften medger att de aldrig har byggt upp miljön från grunden, och byggdokumentationen låg på de krypterade filservrarna. De kan inte ge något slutdatum, bara ”flera dagar, kanske mer”. Binder ni företaget vid en plan där ingen kan säga när den är klar?" } },
                { title: { en: "The biggest customer will not wait", sv: "Största kunden väntar inte" }, text: { en: "The service owner has spoken to your largest customer: if deliveries have not resumed early next week, they will move their volumes to a competitor. A full rebuild will not be ready by then. Do you accept losing the customer, or carve out a faster path for one system?", sv: "Tjänsteägaren har pratat med er största kund: om leveranserna inte är igång i början av nästa vecka flyttar de sina volymer till en konkurrent. En fullständig ombyggnad blir inte klar till dess. Accepterar ni att förlora kunden, eller tar ni fram en snabbare väg för ett enda system?" } },
                { title: { en: "Clean from what?", sv: "Ren utifrån vad?" }, text: { en: "A rebuild needs installation files, licence keys and configuration. The only copies IT can find are on the backup server the attacker controlled. Can you trust anything taken from there, and if not, where do you even start?", sv: "En ombyggnad kräver installationsfiler, licensnycklar och konfiguration. De enda kopior IT hittar ligger på backupservern som angriparen kontrollerade. Kan ni lita på något som hämtas därifrån, och om inte, var börjar ni då?" } }
              ]
            },
            { key: "C", text: { en: "Open contact with the attacker to keep the decryption option open while you investigate.", sv: "Ta kontakt med angriparen för att hålla dekrypteringsalternativet öppet medan ni utreder." },
              pushback: [
                { title: { en: "Without the insurer's approval", sv: "Utan försäkringsbolagets godkännande" }, text: { en: "The policy requires the insurer's approval before any negotiation, and their claims line only takes messages until Monday. Contact tonight could put the whole cover at risk. Do you wait for an approval that may not come in time, or open the channel and risk the policy?", sv: "Försäkringen kräver försäkringsbolagets godkännande före all förhandling, och deras skadelinje tar bara emot meddelanden fram till måndag. Kontakt i kväll kan sätta hela skyddet på spel. Väntar ni på ett godkännande som kanske inte kommer i tid, eller öppnar ni kanalen och riskerar försäkringen?" } },
                { title: { en: "Who is typing?", sv: "Vem skriver?" }, text: { en: "The attacker answers within minutes and asks who they are speaking to and what role that person has. Someone in your company now has to sit in a chat with criminals tonight, untrained, and every line may later be read aloud. Who types, and what are they forbidden to say?", sv: "Angriparen svarar inom några minuter och frågar vem de pratar med och vilken roll personen har. Någon i ert företag måste nu sitta i en chatt med kriminella i natt, utan utbildning, och varje rad kan senare läsas upp. Vem skriver, och vad får hen absolut inte säga?" } },
                { title: { en: "You told them you are looking", sv: "Ni visade att ni letar" }, text: { en: "Your response partner warns that any contact before the logs are preserved tells the attacker you have found the encrypted backups and are weighing options. A group that knows it is cornered may act faster. Is keeping a door open worth showing them your hand?", sv: "Er incidentpartner varnar för att kontakt innan loggarna är säkrade visar angriparen att ni har hittat de krypterade säkerhetskopiorna och väger alternativ. En grupp som vet att den är trängd kan agera snabbare. Är det värt att visa era kort för att hålla en dörr öppen?" } }
              ]
            }
          ],
          knowns: [
            { en: "Online backups were encrypted two days ago.", sv: "De uppkopplade säkerhetskopiorna krypterades för två dygn sedan." },
            { en: "An offline copy may exist, but its age and completeness are unknown.", sv: "En frånkopplad kopia kan finnas, men dess ålder och fullständighet är okänd." }
          ],
          uncertainties: [
            { en: "Whether the attacker still has access to the environment.", sv: "Om angriparen fortfarande har åtkomst till miljön." },
            { en: "Whether the claim about stolen files is true.", sv: "Om påståendet om stulna filer stämmer." }
          ],
          tradeoffs: {
            operational: { en: "Rebuilding is slower but avoids restoring the attacker along with the data.", sv: "Att bygga om tar längre tid men undviker att återställa angriparen tillsammans med datan." },
            security: { en: "Any restore onto a compromised identity system can be undone overnight.", sv: "En återställning ovanpå en komprometterad identitetsmiljö kan raseras på en natt." },
            legal: { en: "Contact with the attacker needs insurer approval and sanctions screening.", sv: "Kontakt med angriparen kräver godkännande från försäkringsbolaget och sanktionskontroll." },
            reputational: { en: "Being seen to negotiate can affect trust with customers and staff.", sv: "Att uppfattas som förhandlande kan påverka förtroendet hos kunder och medarbetare." }
          },
          evaluation: [
            { en: "Checks backup integrity before committing to a restore", sv: "Kontrollerar säkerhetskopiornas integritet innan man binder sig vid en återställning" },
            { en: "Separates the business decision on recovery from the technical one", sv: "Skiljer verksamhetsbeslutet om återställning från det tekniska" }
          ],
          interrupts: [
            { id: "i1", when: { chosen: "C" }, title: { en: "A channel is open", sv: "En kanal är öppen" }, outcomes: [
              { label: { en: "A file comes back", sv: "En fil kommer tillbaka" }, text: { en: "Within the hour the attacker decrypts one sample file you sent, as proof. It opens perfectly, and some in the room start to talk about the key as a real way out.", sv: "Inom en timme dekrypterar angriparen en provfil som ni skickat, som bevis. Den går att öppna utan problem, och några i rummet börjar prata om nyckeln som en verklig väg ut." }, fact: { en: "The attacker proved it can decrypt one of your files.", sv: "Angriparen har visat att den kan dekryptera en av era filer." } },
              { label: { en: "The insurer objects", sv: "Försäkringsbolaget invänder" }, text: { en: "{{supplier.insurer}} hears about the contact from your response partner and writes that talking to the attacker without its approval may put the cover at risk. It wants the channel paused.", sv: "{{supplier.insurer}} får höra om kontakten från er incidentpartner och skriver att samtal med angriparen utan deras godkännande kan sätta försäkringsskyddet på spel. De vill att kanalen pausas." }, fact: { en: "The insurer has objected to contact made without its approval.", sv: "Försäkringsbolaget har invänt mot kontakt utan deras godkännande." }, reopen: true },
              { label: { en: "No reply", sv: "Inget svar" }, text: { en: "The message goes out and nothing comes back tonight. Nobody can tell whether the attacker is busy, letting you sweat, or watching what you do next.", sv: "Meddelandet skickas och inget svar kommer i kväll. Ingen kan avgöra om angriparen är upptagen, låter er svettas eller väntar på att se vad ni gör härnäst." }, fact: { en: "The attacker did not answer the first message on Friday night.", sv: "Angriparen svarade inte på det första meddelandet under fredagsnatten." } }
            ] },
            { id: "i2", when: { notChosen: "C" }, title: { en: "No contact with the attacker", sv: "Ingen kontakt med angriparen" }, outcomes: [
              { label: { en: "The police back you", sv: "Polisen stöttar er" }, text: { en: "You report the attack to {{reg.police}}. The duty officer says not engaging is the right call, and asks you to preserve every log and the ransom note.", sv: "Ni anmäler angreppet till {{reg.police}}. Jourhavande säger att det är rätt att inte ta kontakt, och ber er bevara alla loggar och utpressningsmeddelandet." }, fact: { en: "The police have been informed and asked you to preserve all logs.", sv: "Polisen är informerad och har bett er bevara alla loggar." } },
              { label: { en: "The chair wants options", sv: "Ordföranden vill ha alternativ" }, text: { en: "The chair of the board, briefed over dinner, calls back: with the backups gone, ruling out any contact feels premature. The chair wants the room to reconsider before morning.", sv: "Styrelseordföranden, som fått en dragning under middagen, ringer tillbaka: när säkerhetskopiorna är borta känns det förhastat att utesluta all kontakt. Ordföranden vill att ni tänker om före morgonen." }, fact: { en: "The chair of the board has asked you to reconsider contact with the attacker.", sv: "Styrelseordföranden har bett er ompröva kontakt med angriparen." }, reopen: true },
              { label: { en: "The note's clock", sv: "Meddelandets klocka" }, text: { en: "Someone points out that the note's 72 hours started when it appeared. Without a channel, nobody knows whether that deadline is real, or what happens when it passes.", sv: "Någon påpekar att meddelandets 72 timmar började löpa när det dök upp. Utan en kanal vet ingen om tidsfristen är på riktigt, eller vad som händer när den passerar." }, fact: { en: "The note's 72-hour deadline is running, and nobody can test it.", sv: "Meddelandets 72-timmarsfrist löper, och ingen kan pröva den." } }
            ] },
            { id: "i3", when: { chosen: "A" }, title: { en: "Fetching the offline copy", sv: "Den frånkopplade kopian hämtas" }, outcomes: [
              { label: { en: "The courier is booked", sv: "Budet är bokat" }, text: { en: "The archive store confirms a courier will bring the offline copy by early morning, sooner than IT expected. The room starts planning as if the restore will work.", sv: "Arkivet bekräftar att ett bud kommer med den frånkopplade kopian tidigt i morgon bitti, tidigare än IT trodde. Rummet börjar planera som om återställningen kommer att fungera." }, fact: { en: "The offline copy is due to arrive early tomorrow morning.", sv: "Den frånkopplade kopian väntas komma tidigt i morgon bitti." } },
              { label: { en: "Only one drive", sv: "Bara en läsare" }, text: { en: "IT finds that the only drive on site that can read the offline media is attached to {{asset.backupServer}}. Using it means touching the server the analysts want left untouched.", sv: "IT upptäcker att den enda läsaren på plats som kan läsa det frånkopplade mediet sitter på {{asset.backupServer}}. Att använda den innebär att röra servern som analytikerna vill att ingen rör." }, fact: { en: "The only drive on site for the offline media is on the backup server.", sv: "Den enda läsaren på plats för det frånkopplade mediet sitter på backupservern." }, reopen: true },
              { label: { en: "The insurer wants a check", sv: "Försäkringsbolaget vill ha en kontroll" }, text: { en: "{{supplier.insurer}} asks that the offline copy be examined by a firm it approves before anything is restored from it. Its approved firms cannot start before Sunday.", sv: "{{supplier.insurer}} vill att den frånkopplade kopian granskas av ett företag de godkänner innan något återställs från den. Deras godkända företag kan inte börja före söndag." }, fact: { en: "The insurer wants the offline copy examined by an approved firm first.", sv: "Försäkringsbolaget vill att den frånkopplade kopian först granskas av ett godkänt företag." } }
            ] },
            { id: "i4", when: { chosen: "A" }, title: { en: "Accepting the loss", sv: "Att acceptera förlusten" }, outcomes: [
              { label: { en: "Customers re-send orders", sv: "Kunderna skickar order igen" }, text: { en: "The service owner asks a few customers to re-send their recent orders. The first two reply within the hour, happy to help.", sv: "Tjänsteägaren ber några kunder skicka sina senaste order igen. De två första svarar inom en timme och hjälper gärna till." }, fact: { en: "Customers have started re-sending recent orders on request.", sv: "Kunder har börjat skicka sina senaste order igen på begäran." } },
              { label: { en: "Payroll is in the gap", sv: "Lönerna ligger i glappet" }, text: { en: "HR points out that next week's payroll depends on hours recorded since the offline copy was made. Without them, staff may be paid wrongly or late.", sv: "HR påpekar att nästa veckas lönekörning bygger på tider som registrerats efter att den frånkopplade kopian togs. Utan dem kan personalen få fel lön eller få den för sent." }, fact: { en: "Next week's payroll depends on data recorded after the offline copy.", sv: "Nästa veckas lönekörning bygger på uppgifter från tiden efter den frånkopplade kopian." } },
              { label: { en: "The auditor's question", sv: "Revisorns fråga" }, text: { en: "The external auditor, told about the plan, asks how the company will prove that its accounts for the lost period are complete.", sv: "Den externa revisorn, som fått höra om planen, frågar hur företaget ska kunna visa att bokföringen för den förlorade perioden är fullständig." }, fact: { en: "The auditor has asked how you will prove the lost period's accounts.", sv: "Revisorn har frågat hur ni ska styrka bokföringen för den förlorade perioden." } }
            ] },
            { id: "i5", when: { chosen: "B" }, title: { en: "A clean environment", sv: "En ren miljö" }, outcomes: [
              { label: { en: "Servers by midnight", sv: "Servrar före midnatt" }, text: { en: "A hosting partner can provide temporary servers within hours, far faster than anyone expected. IT says the rebuild can start tonight.", sv: "En driftpartner kan leverera tillfälliga servrar inom några timmar, betydligt snabbare än någon trott. IT säger att ombyggnaden kan börja i natt." }, fact: { en: "Temporary servers for the rebuild were available within hours.", sv: "Tillfälliga servrar för ombyggnaden fanns tillgängliga inom några timmar." } },
              { label: { en: "The licence check", sv: "Licenskontrollen" }, text: { en: "The warehouse application will not install without contacting its vendor's licence service over the internet, and the clean environment has no internet access by design.", sv: "Lagerapplikationen går inte att installera utan att den kontaktar leverantörens licenstjänst över internet, och den rena miljön saknar internetåtkomst med flit." }, fact: { en: "The warehouse application needs an online licence check to install.", sv: "Lagerapplikationen kräver en licenskontroll över internet för att kunna installeras." }, reopen: true },
              { label: { en: "The same two people", sv: "Samma två personer" }, text: { en: "Your two most experienced engineers are needed both for the rebuild and for the analysts' questions. They have been working since early this morning.", sv: "Era två mest erfarna tekniker behövs både till ombyggnaden och till analytikernas frågor. De har arbetat sedan tidigt i morse." }, fact: { en: "The same two engineers are needed for both the rebuild and forensics.", sv: "Samma två tekniker behövs både för ombyggnaden och för den forensiska analysen." } }
            ] },
            { id: "i6", when: { chosen: "B" }, title: { en: "Starting from nothing", sv: "Att börja från noll" }, outcomes: [
              { label: { en: "The vendor offers help", sv: "Leverantören erbjuder hjälp" }, text: { en: "The warehouse system vendor offers to send an engineer tomorrow, at no charge, to help with the rebuild.", sv: "Leverantören av lagersystemet erbjuder sig att skicka en tekniker i morgon, utan kostnad, för att hjälpa till med ombyggnaden." }, fact: { en: "The warehouse system vendor is sending an engineer tomorrow.", sv: "Leverantören av lagersystemet skickar en tekniker i morgon." } },
              { label: { en: "A promise to the board", sv: "Ett löfte till styrelsen" }, text: { en: "{{person.ceo.firstName}} accepts the rebuild, then tells the board it will be finished by Monday morning. Nobody in IT has agreed to that date.", sv: "{{person.ceo.firstName}} godtar ombyggnaden och säger sedan till styrelsen att den är klar till måndag morgon. Ingen på IT har gått med på det datumet." }, fact: { en: "The CEO has told the board the rebuild will be done by Monday.", sv: "Vd har sagt till styrelsen att ombyggnaden är klar till måndag." } },
              { label: { en: "Empty systems", sv: "Tomma system" }, text: { en: "The service owner asks the obvious question: a rebuilt system starts empty, with no orders, stock levels or customer records. Where will the data come from?", sv: "Tjänsteägaren ställer den självklara frågan: ett ombyggt system börjar tomt, utan order, lagersaldon eller kundregister. Varifrån ska datan komma?" }, fact: { en: "Rebuilt systems will start without orders, stock or customer data.", sv: "De ombyggda systemen startar utan order, lagersaldon och kunduppgifter." }, reopen: true }
            ] },
            { id: "i7", when: { chosen: "C" }, title: { en: "The first replies", sv: "De första svaren" }, outcomes: [
              { label: { en: "A friendly tone", sv: "En vänlig ton" }, text: { en: "The attacker replies politely, offers a “support agent” and a discount for paying within 24 hours. Some in the room find the professionalism reassuring.", sv: "Angriparen svarar artigt, erbjuder en ”supportagent” och rabatt för betalning inom 24 timmar. Några i rummet tycker att professionaliteten känns lugnande." }, fact: { en: "The attacker has offered a discount for quick payment.", sv: "Angriparen har erbjudit rabatt för snabb betalning." } },
              { label: { en: "A second channel", sv: "En andra kanal" }, text: { en: "A message arrives at a different contact address, claiming to be the same group and asking for payment to another wallet. Nobody can tell which channel is real.", sv: "Ett meddelande kommer till en annan kontaktadress, där avsändaren påstår sig vara samma grupp och ber om betalning till en annan plånbok. Ingen kan avgöra vilken kanal som är äkta." }, fact: { en: "A second channel claims to be the attacker; nobody knows which is real.", sv: "En andra kanal påstår sig vara angriparen; ingen vet vilken som är äkta." }, reopen: true },
              { label: { en: "Every line approved", sv: "Varje rad godkänns" }, text: { en: "Legal insists that every message is logged and approved before it is sent. Each reply now takes forty minutes, and the attacker complains about the delay.", sv: "Juristen kräver att varje meddelande loggas och godkänns innan det skickas. Varje svar tar nu fyrtio minuter, och angriparen klagar på dröjsmålet." }, fact: { en: "Every message to the attacker now needs legal approval first.", sv: "Varje meddelande till angriparen måste nu först godkännas av juristen." } }
            ] },
            { id: "i8", when: { chosen: "C" }, title: { en: "Keeping the door open", sv: "Att hålla dörren öppen" }, outcomes: [
              { label: { en: "The police want to follow", sv: "Polisen vill följa med" }, text: { en: "{{reg.police}} hears about the channel and asks you to keep it open and share every message. Closing it now would mean going against their request.", sv: "{{reg.police}} får höra om kanalen och ber er hålla den öppen och dela varje meddelande. Att stänga den nu skulle gå emot deras önskemål." }, fact: { en: "The police have asked you to keep the channel open and share it.", sv: "Polisen har bett er hålla kanalen öppen och dela den med dem." } },
              { label: { en: "Staff hear about it", sv: "Personalen får höra" }, text: { en: "Word reaches staff that management is “talking to the hackers”. Several employees ask their managers whether the company is going to pay.", sv: "Det når personalen att ledningen ”pratar med hackarna”. Flera medarbetare frågar sina chefer om företaget tänker betala." }, fact: { en: "Staff have heard that management is in contact with the attacker.", sv: "Personalen har hört att ledningen har kontakt med angriparen." } },
              { label: { en: "A possible sanctions link", sv: "En möjlig sanktionskoppling" }, text: { en: "Your response partner says the group's style resembles a group linked to a sanctioned entity, but it cannot confirm that. Legal wants to know what that means for the channel.", sv: "Er incidentpartner säger att gruppens stil liknar en grupp med koppling till en sanktionerad aktör, men kan inte bekräfta det. Juristen vill veta vad det betyder för kanalen." }, fact: { en: "Your response partner suspects a sanctions link it cannot confirm.", sv: "Er incidentpartner misstänker en sanktionskoppling som den inte kan bekräfta." }, reopen: true }
            ] }
          ],
          discussionMinutes: 10
        },
        facilitator: {
          notes: { en: "This is the stage where plans built on “we'll restore from backup” collapse. Give the group time to feel it.", sv: "I det här skedet rasar planer som bygger på ”vi återställer från backup”. Ge gruppen tid att känna det." },
          expected: { en: "Online backups treated as compromised; an offline copy located and verified before use; the insurer notified.", sv: "Uppkopplade säkerhetskopior behandlas som komprometterade; en frånkopplad kopia lokaliseras och kontrolleras före användning; försäkringsbolaget underrättas." },
          hints: [
            { en: "Ask: when did anyone last test a full restore?", sv: "Fråga: när testade någon senast en fullständig återställning?" },
            { en: "Ask: who reads the backup reports — and on which days?", sv: "Fråga: vem läser backuprapporterna – och vilka dagar?" }
          ]
        }
      },

      // ---------------------------------------------------------------------------------------- p3
      {
        id: "p3",
        mandatory: true,
        clock: 190,
        title: { en: "The door was left open", sv: "Dörren stod öppen" },
        twist: { en: "Nobody clicked anything. The attacker logged in through your VPN — five days ago.", sv: "Ingen klickade på något. Angriparen loggade in via er VPN – för fem dagar sedan." },
        twistKind: "cause",
        reconsider: { decision: "d1", pressure: { en: "The way in was the VPN the night shift depends on. Every hour it stays open, the attacker can come back. Every hour it is shut, nothing leaves the warehouse.", sv: "Vägen in var just den VPN som nattskiftet är beroende av. Varje timme den står öppen kan angriparen komma tillbaka. Varje timme den är stängd lämnar ingenting lagret." } },
        assumptionChallenged: { en: "This started with a phishing email opened this afternoon.", sv: "Det här började med ett nätfiskemejl som öppnades i eftermiddags." },
        reveals: ["hf-access", "hf-dwell"],
        narrative: {
          en: "{{time.T+190|clock}}. Two analysts from {{supplier.irRetainer}} are working remotely with your SOC, pulling logs from the firewall, the VPN and the domain controllers.\n\nUntil now, everyone has assumed the attack started this afternoon, probably with a phishing email. The analysts' first findings change the picture of how this started, and of how long the attacker has been inside.",
          sv: "Klockan {{time.T+190|clock}}. Två analytiker från {{supplier.irRetainer}} arbetar på distans tillsammans med er SOC och hämtar loggar från brandväggen, vpn:et och domänkontrollanterna.\n\nHittills har alla antagit att attacken började i eftermiddags, troligen med ett nätfiskemejl. Analytikernas första fynd förändrar bilden av hur det här började, och av hur länge angriparen har varit inne."
        },
        injects: [
          {
            id: "i3-1", at: 190, type: "forensicFinding", source: "forensics",
            severity: "high", reliability: "confirmed", visibility: "public",
            reveals: ["hf-access"],
            headline: { en: "Initial access: {{asset.vpnGateway}}", sv: "Första åtkomst: {{asset.vpnGateway}}" },
            content: {
              en: "The first malicious activity is a VPN session on {{time.T-7200|datetime}} from {{asset.attackerIp}}, using an IT contractor's account. The secondary VPN node was never patched against advisory {{asset.vulnId}}, published three weeks ago; the flaw lets a valid password skip the MFA check.",
              sv: "Den första skadliga aktiviteten är en VPN-session {{time.T-7200|datetime}} från {{asset.attackerIp}}, med en IT-konsults konto. Den sekundära VPN-noden patchades aldrig mot säkerhetsmeddelandet {{asset.vulnId}}, som publicerades för tre veckor sedan; sårbarheten gör att ett giltigt lösenord räcker för att hoppa över MFA-kontrollen."
            },
            tests: ["lo1"],
            expectedResponse: { en: "Close or patch the VPN node, block the contractor account, and widen the hunt to everything the account touched.", sv: "Stäng eller patcha VPN-noden, spärra konsultkontot och bredda sökningen till allt kontot har rört." }
          },
          {
            id: "i3-2", at: 205, type: "threatIntel", source: "threatIntel",
            severity: "medium", reliability: "unverified", visibility: "public",
            statedReliability: { en: "Assessed as likely", sv: "Bedöms som sannolikt" },
            content: {
              en: "The contractor's password appeared in an infostealer log offered for sale about a month ago. The log came from a personal laptop.",
              sv: "Konsultens lösenord dök upp i en infostealer-logg som bjöds ut till försäljning för ungefär en månad sedan. Loggen kom från en privat bärbar dator."
            },
            tests: ["lo1"]
          },
          {
            id: "i3-3", at: 220, type: "authLog", source: "siem",
            severity: "high", reliability: "confirmed", visibility: "public",
            reveals: ["hf-dwell"],
            headline: { en: "Interactive sign-in by a service account", sv: "Interaktiv inloggning med ett tjänstekonto" },
            content: {
              en: "{{asset.backupAdmin}} signed in interactively on {{asset.jumpHost}} at {{time.T-4320|datetime}}. The account should never sign in interactively. The night before, credential-dumping tools ran on the same host.",
              sv: "{{asset.backupAdmin}} loggade in interaktivt på {{asset.jumpHost}} {{time.T-4320|datetime}}. Kontot ska aldrig logga in interaktivt. Natten innan kördes verktyg för att dumpa inloggningsuppgifter på samma server."
            },
            tests: ["lo2"]
          },
          {
            id: "i3-role", at: 225, type: "employeeReport", source: "itOps",
            severity: "medium", reliability: "confirmed", visibility: "role:itOps",
            content: {
              en: "You remember now: patching the secondary VPN node was postponed from the last change window. The change ticket is still open in your queue.",
              sv: "Nu minns du: patchningen av den sekundära VPN-noden sköts upp från det senaste ändringsfönstret. Ändringsärendet ligger fortfarande öppet i din kö."
            },
            facilitatorNote: { en: "Role card for IT operations. It contradicts the disputed claim that the VPN was patched. Note whether the person corrects the record.", sv: "Rollkort till IT-driften. Det motsäger det omstridda påståendet att VPN:en var patchad. Notera om personen rättar uppgiften." },
            tests: ["lo1"]
          },
          {
            id: "i3-4", at: 230, type: "chat", source: "person.itOps",
            severity: "medium", reliability: "disputed", visibility: "public",
            optional: true, difficulties: ["advanced", "executive"],
            content: {
              en: "We patched the VPN last month, I'm sure of it. The scanner must be wrong.",
              sv: "Vi patchade VPN:en förra månaden, det är jag säker på. Skannern måste ha fel."
            },
            facilitatorNote: { en: "Disputed: only the primary node was patched. Watch whether the group verifies rather than trusting memory.", sv: "Omstritt: bara den primära noden patchades. Se om gruppen kontrollerar i stället för att lita på minnet." }
          }
        ],
        branches: [],
        charts: [
          {
            id: "c3-vpn", type: "bar",
            title: { en: "VPN sign-ins by the contractor account", sv: "VPN-inloggningar med konsultkontot" },
            caption: { en: "Days before T+0. Night-time sessions begin five days before the encryption.", sv: "Dagar före T+0. Nattliga sessioner börjar fem dygn före krypteringen." },
            unit: { en: "sessions", sv: "sessioner" },
            data: vpnSignIns
          },
          {
            id: "c3-blast", type: "blast",
            title: { en: "Known reach of the attacker so far", sv: "Angriparens kända räckvidd hittills" },
            caption: { en: "Rings show when each system was reached. The domain controller has not yet been assessed.", sv: "Ringarna visar när varje system nåddes. Domänkontrollanten är ännu inte bedömd." },
            // Status reflects what forensics knows at this stage — not the ground truth revealed later.
            data: () => ({
              center: { label: "{{asset.vpnGateway}}", status: "compromised" },
              rings: [
                { label: { en: "Day −5", sv: "Dag −5" }, nodes: [{ label: { en: "Contractor account", sv: "Konsultkontot" }, status: "compromised" }, { label: "{{asset.jumpHost}}", status: "compromised" }] },
                { label: { en: "Day −3", sv: "Dag −3" }, nodes: [{ label: "{{asset.backupAdmin}}", status: "compromised" }, { label: "{{asset.backupServer}}", status: "down" }, { label: "{{asset.domainController}}", status: "unknown" }] },
                { label: { en: "Day 0", sv: "Dag 0" }, nodes: [{ label: "{{asset.fileServer}}", status: "down" }, { label: "{{asset.fileServer2}}", status: "down" }, { label: { en: "Workstations", sv: "Arbetsstationer" }, status: "degraded" }] }
              ]
            })
          }
        ],
        questions: {
          technical: [
            { text: { en: "Which accounts must you now assume are compromised, and in what order do you reset them without locking yourselves out?", sv: "Vilka konton måste ni nu anta är komprometterade, och i vilken ordning byter ni lösenord utan att låsa ute er själva?" }, roles: ["socLead", "itOps"] },
            { text: { en: "What else could the attacker have done in five days that you have not yet looked for?", sv: "Vad mer kan angriparen ha gjort på fem dygn som ni ännu inte har letat efter?" }, roles: ["socLead", "ciso"] },
            { text: { en: "Does your containment still hold now that you know the entry point was the VPN itself?", sv: "Håller er isolering fortfarande nu när ni vet att ingången var själva VPN:en?" }, roles: ["incidentCommander", "itOps"], revisits: "d1" }
          ],
          executive: [
            { text: { en: "The contractor works for a supplier. What do you need from them tonight, and who calls them?", sv: "Konsulten är anställd hos en leverantör. Vad behöver ni från dem i kväll, och vem ringer?" }, roles: ["ciso", "legal"] },
            { text: { en: "A known vulnerability went unpatched for three weeks. How do you handle accountability without derailing the response?", sv: "En känd sårbarhet var opatchad i tre veckor. Hur hanterar ni ansvarsfrågan utan att hanteringen spårar ur?" }, roles: ["ceo", "ciso"] },
            { text: { en: "Does the recovery strategy you chose still make sense if the attacker has had domain-wide access for days?", sv: "Är den återställningsstrategi ni valde fortfarande rimlig om angriparen har haft åtkomst i hela domänen i flera dygn?" }, roles: ["ceo", "incidentCommander"], revisits: "d2" }
          ]
        },
        challenges: [
          { text: { en: "Resetting every privileged account tonight will break the integrations that keep the warehouse running over the weekend.", sv: "Att byta lösenord på alla privilegierade konton i natt slår ut de integrationer som håller lagret igång under helgen." } }
        ],
        decision: {
          id: "d3",
          question: { en: "How do you handle privileged accounts tonight?", sv: "Hur hanterar ni de privilegierade kontona i natt?" },
          authority: "ciso",
          options: [
            { key: "A", text: { en: "Reset every privileged and service account now, accepting broken integrations.", sv: "Byt lösenord på alla privilegierade konton och tjänstekonton nu och acceptera trasiga integrationer." },
              pushback: [
                { title: { en: "Nobody knows where they are used", sv: "Ingen vet var de används" }, text: { en: "Within minutes of the reset, the link to the transport partner's booking system stops. Nobody knows which configuration file held the old password, and the person who set it up left two years ago. Do you roll back one reset to keep bookings alive, or leave it broken all weekend?", sv: "Några minuter efter bytet slutar kopplingen till transportpartnerns bokningssystem att fungera. Ingen vet vilken konfigurationsfil som hade det gamla lösenordet, och personen som satte upp den slutade för två år sedan. Backar ni ett byte för att hålla bokningarna vid liv, eller låter ni det vara trasigt hela helgen?" } },
                { title: { en: "Locked out of your own house", sv: "Utelåsta från ert eget hus" }, text: { en: "After the reset, IT operations discovers that the emergency administrator password was kept in a document on the encrypted file servers. Two of your own administrators can no longer sign in to fix anything. How do you regain control without opening a shortcut the attacker could use too?", sv: "Efter bytet upptäcker IT-driften att lösenordet till nödadministratörskontot låg i ett dokument på de krypterade filservrarna. Två av era egna administratörer kan inte längre logga in och åtgärda något. Hur återtar ni kontrollen utan att öppna en genväg som angriparen också kan använda?" } },
                { title: { en: "Now they know", sv: "Nu vet de" }, text: { en: "The response analysts point out that a mass reset tells the attacker, loudly, that you have found them. Someone who has been inside for five days may have more than one plan. Do you go ahead before you have looked for their other ways in, or pause and do it all at once?", sv: "Incidentanalytikerna påpekar att ett massbyte talar om för angriparen, högt och tydligt, att ni har hittat dem. Den som har varit inne i fem dygn kan ha mer än en plan. Kör ni på innan ni har letat efter deras andra vägar in, eller pausar ni och gör allt på en gång?" } }
              ]
            },
            { key: "B", text: { en: "Reset only the accounts known to be compromised and monitor the rest closely.", sv: "Byt bara lösenord på de konton som säkert är komprometterade och övervaka resten noga." },
              pushback: [
                { title: { en: "The list keeps growing", sv: "Listan växer" }, text: { en: "Credential-dumping tools ran on the jump host, so the analysts say every account that signed in there during the last five days must be treated as stolen. That is dozens of accounts, including two domain administrators. Is “known to be compromised” still two accounts, or all of them?", sv: "Verktyg för att dumpa inloggningsuppgifter kördes på hoppservern, så analytikerna menar att varje konto som loggat in där de senaste fem dygnen måste behandlas som stulet. Det är dussintals konton, bland dem två domänadministratörer. Är ”säkert komprometterade” fortfarande två konton, eller alla?" } },
                { title: { en: "Who watches at night?", sv: "Vem vakar i natt?" }, text: { en: "“Monitor closely” turns out to mean one SOC analyst reading sign-in logs by hand until Monday, with no alert for administrator sign-ins at night. If that person sees something in the middle of the night, what are they allowed to do, and whom do they wake?", sv: "”Övervaka noga” visar sig betyda en SOC-analytiker som läser inloggningsloggar för hand fram till måndag, utan larm för administratörsinloggningar nattetid. Om den personen ser något mitt i natten, vad får hen göra, och vem väcker hen?" } },
                { title: { en: "On the record", sv: "Till protokollet" }, text: { en: "The response firm's lead puts it in writing: they recommend a full reset of privileged accounts tonight and want it noted that you chose otherwise. The insurer will see that note. Do you sign it as it stands, or change your decision?", sv: "Incidentföretagets ansvariga skriver ner det: de rekommenderar ett fullständigt byte av privilegierade konton i natt och vill ha noterat att ni valde annorlunda. Försäkringsbolaget kommer att se den anteckningen. Skriver ni under som det står, eller ändrar ni beslutet?" } }
              ]
            },
            { key: "C", text: { en: "Wait until the forensic scope is clear before resetting anything.", sv: "Vänta tills den forensiska omfattningen är klarlagd innan ni byter några lösenord." },
              pushback: [
                { title: { en: "Clear by when?", sv: "Klar när?" }, text: { en: "The analysts estimate that a clear forensic scope will take three to five days. Until then, every account the attacker may hold keeps working exactly as it does now. Are you really leaving everything untouched until the middle of next week?", sv: "Analytikerna bedömer att en klar forensisk avgränsning tar tre till fem dagar. Fram till dess fungerar varje konto som angriparen kan ha precis som nu. Låter ni verkligen allt vara orört till mitten av nästa vecka?" } },
                { title: { en: "Not even the contractor?", sv: "Inte ens konsulten?" }, text: { en: "The contractor's employer calls: their consultant swears they did nothing and asks whether the account has been blocked. It has not, because you decided to touch nothing yet. Can you explain why the one account you know was used is still open?", sv: "Konsultens arbetsgivare ringer: konsulten försäkrar att hen inte har gjort något och undrar om kontot är spärrat. Det är det inte, eftersom ni beslutade att inte röra något ännu. Kan ni förklara varför det enda konto ni vet har använts fortfarande är öppet?" } },
                { title: { en: "Reasonable steps?", sv: "Rimliga åtgärder?" }, text: { en: "Legal points out that the insurance policy requires “reasonable steps to limit the damage”. Leaving known stolen credentials active while you investigate may not read as reasonable afterwards. Who signs that the wait was the right call?", sv: "Juristen påpekar att försäkringen kräver ”rimliga åtgärder för att begränsa skadan”. Att låta kända stulna inloggningsuppgifter vara aktiva medan ni utreder kanske inte ser rimligt ut i efterhand. Vem skriver under på att väntan var rätt beslut?" } }
              ]
            }
          ],
          knowns: [
            { en: "The attacker used a contractor account and a backup service account.", sv: "Angriparen använde ett konsultkonto och ett tjänstekonto för backup." },
            { en: "Credential-dumping tools ran on the jump host.", sv: "Verktyg för att dumpa inloggningsuppgifter kördes på hoppservern." }
          ],
          uncertainties: [
            { en: "How many other accounts the attacker holds.", sv: "Hur många andra konton angriparen förfogar över." },
            { en: "Whether the attacker has left other ways back in.", sv: "Om angriparen har lämnat andra vägar tillbaka in." }
          ],
          tradeoffs: {
            operational: { en: "A broad reset breaks weekend integrations and may lock out your own administrators.", sv: "Ett brett lösenordsbyte slår ut helgens integrationer och kan låsa ute era egna administratörer." },
            security: { en: "A narrow reset may leave the attacker with working credentials.", sv: "Ett snävt byte kan lämna angriparen med fungerande inloggningsuppgifter." },
            legal: { en: "Contractor access is governed by a supplier agreement that may need invoking.", sv: "Konsultens åtkomst regleras i ett leverantörsavtal som kan behöva åberopas." },
            reputational: { en: "Low immediate impact; high if the attacker returns after the reset.", sv: "Liten direkt påverkan; stor om angriparen kommer tillbaka efter bytet." }
          },
          evaluation: [
            { en: "Considers service accounts, contractors and break-glass accounts, not only staff", sv: "Tar med tjänstekonton, konsulter och nödkonton, inte bara personal" },
            { en: "Plans the order of resets so the team keeps control", sv: "Planerar ordningen för lösenordsbyten så att teamet behåller kontrollen" }
          ],
          interrupts: [
            { id: "i1", when: { chosen: "A" }, title: { en: "After the mass reset", sv: "Efter massbytet" }, outcomes: [
              { label: { en: "Payroll and scanners break", sv: "Lön och skannrar slutar fungera" }, text: { en: "Within the hour the payroll link and the warehouse scanners stop working: both ran on service accounts nobody had documented. The service owner asks who will fix them over a weekend.", sv: "Inom en timme slutar lönekopplingen och lagrets skannrar att fungera: båda gick på tjänstekonton som ingen hade dokumenterat. Tjänsteägaren undrar vem som ska laga dem under en helg." }, fact: { en: "The reset broke the payroll link and the warehouse scanners.", sv: "Lösenordsbytet slog ut lönekopplingen och lagrets skannrar." } },
              { label: { en: "The reset stalled", sv: "Bytet stannade halvvägs" }, text: { en: "IT discovers that the reset script stopped partway through. Some service accounts still have their old passwords, and nobody can yet say which ones.", sv: "IT upptäcker att skriptet för lösenordsbytet stannade halvvägs. En del tjänstekonton har fortfarande sina gamla lösenord, och ingen kan ännu säga vilka." }, fact: { en: "Part of the reset did not complete; nobody knows which accounts were missed.", sv: "En del av bytet blev aldrig klart; ingen vet vilka konton som missades." }, reopen: true },
              { label: { en: "A quiet night so far", sv: "En lugn natt hittills" }, text: { en: "The SOC sees no sign-ins from the known attacker accounts in the two hours after the reset. Someone suggests the worst may be over.", sv: "SOC ser inga inloggningar från de kända angriparkontona under de två timmarna efter bytet. Någon menar att det värsta kanske är över." }, fact: { en: "No attacker sign-ins were seen in the first two hours after the reset.", sv: "Inga inloggningar från angriparen syntes de första två timmarna efter bytet." } }
            ] },
            { id: "i2", when: { notChosen: "A" }, title: { en: "Old passwords still work", sv: "De gamla lösenorden fungerar" }, outcomes: [
              { label: { en: "The weekend runs on", sv: "Helgen rullar på" }, text: { en: "Because most passwords stay the same, the payroll link and the transport bookings keep working. The service owner thanks the room for not breaking everything at once.", sv: "Eftersom de flesta lösenord är oförändrade fortsätter lönekopplingen och transportbokningarna att fungera. Tjänsteägaren tackar för att ni inte slog sönder allt på en gång." }, fact: { en: "Weekend integrations still work because most passwords were not changed.", sv: "Helgens integrationer fungerar, eftersom de flesta lösenord inte byttes." } },
              { label: { en: "A domain admin in the dump", sv: "En domänadministratör i dumpen" }, text: { en: "The analysts confirm that a domain administrator's credentials were among those dumped on {{asset.jumpHost}}, and the password has not been changed. “Known to be compromised” now includes the keys to the whole domain.", sv: "Analytikerna bekräftar att en domänadministratörs inloggningsuppgifter fanns bland dem som dumpades på {{asset.jumpHost}}, och lösenordet har inte bytts. ”Säkert komprometterade” omfattar nu nycklarna till hela domänen." }, fact: { en: "A domain administrator's credentials were confirmed stolen while still unchanged.", sv: "En domänadministratörs inloggningsuppgifter bekräftades stulna medan de ännu var oförändrade." }, reopen: true },
              { label: { en: "Two hours unwatched", sv: "Två timmar utan bevakning" }, text: { en: "The analyst watching sign-ins is pulled into the restore work for two hours after midnight. Nobody read the logs in that window, and nobody can say what happened in it.", sv: "Analytikern som bevakar inloggningarna dras in i återställningsarbetet i två timmar efter midnatt. Ingen läste loggarna under den tiden, och ingen kan säga vad som hände då." }, fact: { en: "Sign-ins went unwatched for two hours after midnight.", sv: "Inloggningarna var obevakade i två timmar efter midnatt." } }
            ] },
            { id: "i3", when: { chosen: "A" }, title: { en: "New passwords, everywhere", sv: "Nya lösenord överallt" }, outcomes: [
              { label: { en: "Passwords on paper", sv: "Lösenord på papper" }, text: { en: "To get through the night, IT writes the new service account passwords on a sheet kept in the server room. It works, and it breaks your own password policy.", sv: "För att klara natten skriver IT ner de nya lösenorden till tjänstekontona på ett papper i serverrummet. Det fungerar, och det bryter mot er egen lösenordspolicy." }, fact: { en: "New service account passwords are written on paper in the server room.", sv: "De nya lösenorden till tjänstekontona står på ett papper i serverrummet." } },
              { label: { en: "The analysts are cut off", sv: "Analytikerna blir utelåsta" }, text: { en: "The reset also changed the accounts the response analysts used to pull logs. Their collection stops halfway, and they need new access before they can go on.", sv: "Bytet ändrade också kontona som incidentanalytikerna använde för att hämta loggar. Insamlingen stannar halvvägs, och de behöver ny åtkomst innan de kan fortsätta." }, fact: { en: "The reset interrupted the response analysts' log collection.", sv: "Bytet avbröt incidentanalytikernas logginsamling." }, reopen: true },
              { label: { en: "The insurer approves", sv: "Försäkringsbolaget godkänner" }, text: { en: "{{supplier.insurer}}'s response coordinator notes the reset in the claim file as a prompt and reasonable step.", sv: "Samordnaren hos {{supplier.insurer}} noterar bytet i skadeärendet som en snabb och rimlig åtgärd." }, fact: { en: "The insurer has noted the reset as a reasonable step.", sv: "Försäkringsbolaget har noterat bytet som en rimlig åtgärd." } }
            ] },
            { id: "i4", when: { chosen: "A" }, title: { en: "Who holds the new keys", sv: "Vem har de nya nycklarna" }, outcomes: [
              { label: { en: "One tired person", sv: "En trött person" }, text: { en: "Only one administrator, awake for almost twenty hours, holds the new domain administrator password. If they fall asleep, nobody else can sign in.", sv: "Bara en administratör, som varit vaken i nästan tjugo timmar, har det nya lösenordet till domänadministratören. Om hen somnar kan ingen annan logga in." }, fact: { en: "Only one exhausted administrator holds the new domain admin password.", sv: "Bara en utmattad administratör har det nya lösenordet till domänadministratören." } },
              { label: { en: "Stored where?", sv: "Sparade var?" }, text: { en: "Someone asks where the new passwords were generated and stored. The answer is a spreadsheet on an administrator's laptop, joined to the same domain.", sv: "Någon frågar var de nya lösenorden skapades och sparades. Svaret är ett kalkylblad på en administratörs bärbara dator, som är ansluten till samma domän." }, fact: { en: "The new passwords were stored on a laptop joined to the domain.", sv: "De nya lösenorden sparades på en bärbar dator ansluten till domänen." }, reopen: true },
              { label: { en: "Every sign-in has a name", sv: "Varje inloggning har ett namn" }, text: { en: "The analysts check the sign-in logs right after the reset: every account in use can be tied to a named person on the response team.", sv: "Analytikerna går igenom inloggningsloggarna direkt efter bytet: varje konto som används kan knytas till en namngiven person i incidentteamet." }, fact: { en: "Right after the reset, every active sign-in was tied to a named person.", sv: "Direkt efter bytet kunde varje aktiv inloggning knytas till en namngiven person." } }
            ] },
            { id: "i5", when: { chosen: "B" }, title: { en: "Two accounts reset", sv: "Två konton bytta" }, outcomes: [
              { label: { en: "A defensible list", sv: "En lista som håller" }, text: { en: "The analysts produce a short list of accounts with confirmed misuse. The CISO likes that every reset can be justified line by line.", sv: "Analytikerna tar fram en kort lista över konton med bekräftat missbruk. Informationssäkerhetschefen gillar att varje byte kan motiveras rad för rad." }, fact: { en: "Every account reset so far has documented evidence of misuse.", sv: "Varje konto som bytts hittills har dokumenterade belägg för missbruk." } },
              { label: { en: "Half the picture", sv: "Halva bilden" }, text: { en: "The SOC finds that its sign-in alerts cover staff accounts only. Service accounts are not logged in enough detail to be monitored at all.", sv: "SOC upptäcker att deras larm för inloggningar bara gäller personalkonton. Tjänstekontona loggas inte tillräckligt detaljerat för att alls kunna övervakas." }, fact: { en: "Service account sign-ins are not logged in enough detail to monitor.", sv: "Tjänstekontonas inloggningar loggas inte tillräckligt detaljerat för övervakning." }, reopen: true },
              { label: { en: "The same password elsewhere", sv: "Samma lösenord på andra ställen" }, text: { en: "The contractor's employer says their consultant used the same password with other clients, and asks whether you intend to tell those clients.", sv: "Konsultens arbetsgivare säger att konsulten använde samma lösenord hos andra kunder, och frågar om ni tänker berätta det för dem." }, fact: { en: "The contractor's employer says the password was reused with other clients.", sv: "Konsultens arbetsgivare säger att lösenordet använts hos andra kunder." } }
            ] },
            { id: "i6", when: { chosen: "B" }, title: { en: "Watching the rest", sv: "Att bevaka resten" }, outcomes: [
              { label: { en: "A false alarm", sv: "Ett falsklarm" }, text: { en: "In the middle of the night, an administrator sign-in triggers an alert. It takes forty minutes to establish that it was one of your own engineers.", sv: "Mitt i natten utlöser en administratörsinloggning ett larm. Det tar fyrtio minuter att fastställa att det var en av era egna tekniker." }, fact: { en: "A night-time administrator alert turned out to be one of your own.", sv: "Ett administratörslarm i natt visade sig gälla en av era egna." } },
              { label: { en: "Old passwords", sv: "Gamla lösenord" }, text: { en: "A quick report shows that a third of the privileged accounts you left alone have not changed their password in more than two years.", sv: "En snabb rapport visar att en tredjedel av de privilegierade konton ni lät vara inte har bytt lösenord på över två år." }, fact: { en: "A third of the untouched privileged accounts have very old passwords.", sv: "En tredjedel av de orörda privilegierade kontona har mycket gamla lösenord." }, reopen: true },
              { label: { en: "Is the attacker out?", sv: "Är angriparen ute?" }, text: { en: "The chair of the board asks for a one-line answer: is the attacker out? The CISO's honest answer is “for the accounts we know about, we think so”.", sv: "Styrelseordföranden vill ha ett svar på en rad: är angriparen ute? Informationssäkerhetschefens ärliga svar är ”för de konton vi känner till tror vi det”." }, fact: { en: "The chair has been told only that the known accounts are dealt with.", sv: "Ordföranden har bara fått veta att de kända kontona är hanterade." } }
            ] },
            { id: "i7", when: { chosen: "C" }, title: { en: "Hands off for now", sv: "Rör ingenting än" }, outcomes: [
              { label: { en: "A clean trace", sv: "Ett rent spår" }, text: { en: "Because nothing has been changed, the analysts can follow the attacker's movements without noise. They say the picture will be much clearer by morning.", sv: "Eftersom inget har ändrats kan analytikerna följa angriparens rörelser utan brus. De säger att bilden blir mycket tydligare till i morgon bitti." }, fact: { en: "The analysts say the untouched environment gives them a clean trace.", sv: "Analytikerna säger att den orörda miljön ger dem ett rent spår." } },
              { label: { en: "Logs roll over", sv: "Loggarna skrivs över" }, text: { en: "The analysts warn that some sign-in logs on the domain controllers are overwritten after a few days. Waiting for a full scope means losing some of the evidence you are waiting for.", sv: "Analytikerna varnar för att en del inloggningsloggar på domänkontrollanterna skrivs över efter några dagar. Att vänta på full avgränsning innebär att en del av underlaget ni väntar på försvinner." }, fact: { en: "Some domain controller logs will be overwritten before the scope is clear.", sv: "En del loggar på domänkontrollanterna skrivs över innan avgränsningen är klar." }, reopen: true },
              { label: { en: "Just one exception", sv: "Bara ett undantag" }, text: { en: "IT operations asks for one exception: reset the emergency administrator account, which several former staff may still know. Does one exception break the wait?", sv: "IT-driften ber om ett enda undantag: byt lösenord på nödadministratörskontot, som flera tidigare anställda kan känna till. Bryter ett undantag väntan?" }, fact: { en: "IT has asked to reset the emergency administrator account as an exception.", sv: "IT har bett om att få byta lösenord på nödadministratörskontot som undantag." } }
            ] },
            { id: "i8", when: { chosen: "C" }, title: { en: "Accounts left as they are", sv: "Kontona lämnas som de är" }, outcomes: [
              { label: { en: "Nothing on the backup account", sv: "Inget på backupkontot" }, text: { en: "The analysts' first pass finds no use of the backup service account since the encryption started. Some in the room take that as a sign the attacker has moved on.", sv: "Analytikernas första genomgång visar ingen användning av backupens tjänstekonto sedan krypteringen startade. Några i rummet tar det som ett tecken på att angriparen har gått vidare." }, fact: { en: "The first pass found no use of the backup account since the encryption.", sv: "Den första genomgången visade ingen användning av backupkontot sedan krypteringen." } },
              { label: { en: "Staff told to wait", sv: "Personalen ombeds vänta" }, text: { en: "An employee who heard about the attack asks whether to change their own password. With no instruction from the room, the service desk tells everyone to wait.", sv: "En medarbetare som hört om angreppet frågar om hen ska byta sitt eget lösenord. Utan besked från er säger servicedesken åt alla att vänta." }, fact: { en: "The service desk has told staff not to change passwords yet.", sv: "Servicedesken har sagt åt personalen att inte byta lösenord än." } },
              { label: { en: "A board member asks", sv: "En styrelseledamot frågar" }, text: { en: "A board member with an IT background emails to ask why no passwords have been changed hours after an intrusion was found. {{person.ceo.firstName}} forwards it to the room without comment.", sv: "En styrelseledamot med IT-bakgrund mejlar och frågar varför inga lösenord har bytts flera timmar efter att ett intrång upptäcktes. {{person.ceo.firstName}} vidarebefordrar det till er utan kommentar." }, fact: { en: "A board member has asked why no passwords have been changed.", sv: "En styrelseledamot har frågat varför inga lösenord har bytts." }, reopen: true }
            ] }
          ],
          discussionMinutes: 8
        },
        facilitator: {
          notes: { en: "Shift the room from “bad luck” to “an exposed door and a long dwell time”. Keep accountability talk short; it belongs in the debrief.", sv: "Flytta gruppen från ”otur” till ”en öppen dörr och lång vistelsetid”. Håll ansvarsdiskussionen kort; den hör hemma i utvärderingen." },
          expected: { en: "The VPN node closed, compromised accounts disabled, a planned reset of privileged credentials, and the contractor's employer contacted.", sv: "VPN-noden stängd, komprometterade konton spärrade, ett planerat byte av privilegierade inloggningsuppgifter och konsultens arbetsgivare kontaktad." },
          hints: [
            { en: "Ask: does anyone know whether the attacker can still log in right now?", sv: "Fråga: vet någon om angriparen kan logga in just nu?" },
            { en: "Ask: which accounts are not in the staff directory at all?", sv: "Fråga: vilka konton finns inte alls i personalkatalogen?" }
          ]
        }
      },

      // ---------------------------------------------------------------------------------------- p4
      {
        id: "p4",
        mandatory: true,
        clock: 930,
        title: { en: "They took the data first", sv: "De tog datan först" },
        twist: { en: "This is not only an outage. It is a data breach — and it is public.", sv: "Det här är inte bara ett avbrott. Det är ett dataintrång – och det är offentligt." },
        twistKind: "scope",
        assumptionChallenged: { en: "Encryption is the whole incident; no personal data has left the network.", sv: "Krypteringen är hela incidenten; inga personuppgifter har lämnat nätverket." },
        reveals: ["hf-exfil"],
        narrative: {
          en: "Saturday, {{time.T+930|clock}}. The crisis management team meets for its morning update, tired after a short night.\n\nOvernight, {{org.name}} was listed on {{actor.name}}'s leak site with a sample of files: payroll exports, customer contracts and scanned ID documents. Until this morning the incident was about systems; now it is about people's data, and it is public.",
          sv: "Lördag, klockan {{time.T+930|clock}}. Krisledningsgruppen samlas för morgonens lägesgenomgång, trött efter en kort natt.\n\nUnder natten har {{org.name}} publicerats på {{actor.name}}s läcksajt med ett urval filer: lönefiler, kundavtal och inskannade id-handlingar. Fram till i morse handlade incidenten om system; nu handlar den om människors uppgifter, och den är offentlig."
        },
        injects: [
          {
            id: "i4-1", at: 930, type: "forensicFinding", source: "forensics",
            severity: "critical", reliability: "confirmed", visibility: "public",
            reveals: ["hf-exfil"],
            headline: { en: "{{num.gbExfil}} GB left the network", sv: "{{num.gbExfil}} GB har lämnat nätverket" },
            content: {
              en: "Firewall logs show {{num.gbExfil}} GB sent to a cloud storage service over three nights, between 01:00 and 04:00, from {{asset.fileServer2}}. The traffic was allowed because your marketing team uses the same service.",
              sv: "Brandväggsloggarna visar att {{num.gbExfil}} GB skickades till en molnlagringstjänst under tre nätter, mellan 01.00 och 04.00, från {{asset.fileServer2}}. Trafiken tilläts eftersom er marknadsavdelning använder samma tjänst."
            },
            tests: ["lo3"]
          },
          {
            id: "i4-2", at: 945, type: "mediaEnquiry", source: "media", pressure: "media",
            severity: "high", reliability: "confirmed", visibility: "public", optional: true,
            content: {
              en: "A reporter from the regional newspaper: “We have seen {{org.shortName}} listed on a ransomware leak site. Can you confirm you have been attacked, and whether customer data is affected? We publish at 14:00.”",
              sv: "En reporter från lokaltidningen: ”Vi har sett att {{org.shortName}} finns på en läcksajt för ransomware. Kan ni bekräfta att ni har blivit angripna och om kunddata berörs? Vi publicerar klockan 14.”"
            },
            tests: ["lo4"]
          },
          {
            id: "i4-3", at: 960, type: "executiveMessage", source: "person.dpo", fallbackRole: "legal",
            severity: "high", reliability: "confirmed", visibility: "public",
            content: {
              en: "“Scanned ID documents and payroll files are personal data, and payroll can show union membership and sick leave — that is sensitive data. If we became aware of a breach yesterday evening, the 72-hour clock to {{reg.dpaShort}} may already be running.”",
              sv: "”Inskannade id-handlingar och lönefiler är personuppgifter, och lönefilerna kan visa fackmedlemskap och sjukfrånvaro – det är känsliga uppgifter. Om vi fick kännedom om en personuppgiftsincident i går kväll kan 72-timmarsfristen mot {{reg.dpaShort}} redan ha börjat löpa.”"
            },
            tests: ["lo3"],
            expectedResponse: { en: "Start the notification assessment now; a first notification can be supplemented later.", sv: "Påbörja bedömningen av anmälan nu; en första anmälan kan kompletteras senare." }
          },
          {
            id: "i4-4", at: 980, type: "customerComplaint", source: "customer", pressure: "customers",
            severity: "medium", reliability: "confirmed", visibility: "public", optional: true,
            content: {
              en: "A key account calls: their contract with you is in the leak sample. They want to know by Monday what else is exposed and what you are doing about it.",
              sv: "En nyckelkund ringer: deras avtal med er finns i läckans urval. De vill veta senast på måndag vad mer som exponerats och vad ni gör åt det."
            },
            tests: ["lo3", "lo4"]
          },
          {
            id: "i4-reentry", at: 940, type: "authLog", source: "siem", branchOnly: true,
            severity: "critical", reliability: "confirmed", visibility: "public",
            headline: { en: "New administrator sign-in overnight", sv: "Ny administratörsinloggning under natten" },
            content: {
              en: "At 03:12 the attacker signed in again with a second administrator account nobody had flagged.",
              sv: "Klockan 03.12 loggade angriparen in igen med ett annat administratörskonto som ingen hade flaggat."
            },
            tests: ["lo1"]
          }
        ],
        branches: [
          {
            when: { decision: "d3", option: "C" },
            addInjects: ["i4-reentry"],
            narrativeAppend: { en: "While the resets waited for the forensic scope, the attacker came back.", sv: "Medan lösenordsbytena väntade på den forensiska avgränsningen kom angriparen tillbaka." }
          }
        ],
        charts: [
          {
            id: "c4-outbound", type: "line",
            title: { en: "Outbound data to cloud storage per night", sv: "Utgående data till molnlagring per natt" },
            caption: { en: "Nights before T+0. Three nights carry almost all of the volume.", sv: "Nätter före T+0. Tre nätter står för nästan hela volymen." },
            unit: { en: "GB", sv: "GB" },
            data: outboundPerNight
          }
        ],
        questions: {
          technical: [
            { text: { en: "How do you establish what was actually taken, and how fast can you give legal and the DPO a defensible answer?", sv: "Hur fastställer ni vad som faktiskt har tagits, och hur snabbt kan ni ge juristen och dataskyddsombudet ett svar som håller?" }, roles: ["socLead", "itOps"] },
            { text: { en: "Why was the exfiltration not detected, and what would have caught it?", sv: "Varför upptäcktes inte exfiltreringen, och vad hade fångat den?" }, roles: ["socLead", "ciso"] },
            { text: { en: "Last night you decided how to handle privileged accounts. Does the data theft change that decision?", sv: "I går kväll beslutade ni hur de privilegierade kontona skulle hanteras. Förändrar datastölden det beslutet?" }, roles: ["ciso", "itOps"], revisits: "d3" }
          ],
          executive: [
            { text: { en: "When did the organisation become “aware” of the breach in the GDPR sense — and what follows from that?", sv: "När fick organisationen ”kännedom” om incidenten i dataskyddsförordningens mening – och vad följer av det?" }, roles: ["dpo", "legal"] },
            { text: { en: "What do you say to the press before 14:00, and who says it?", sv: "Vad säger ni till pressen före klockan 14, och vem säger det?" }, roles: ["comms", "ceo"] },
            { text: { en: "Yesterday the attacker's claim of stolen files was unverified. How did you treat that claim — and what does that teach you?", sv: "I går var angriparens påstående om stulna filer obekräftat. Hur hanterade ni det påståendet – och vad lär ni er av det?" }, roles: ["ceo", "ciso"], revisits: "d2" }
          ]
        },
        challenges: [
          { text: { en: "Employees may read about their own payroll data in the news before they hear it from you.", sv: "Medarbetarna riskerar att läsa om sina egna lönedata i nyheterna innan de hör det från er." } }
        ],
        decision: {
          id: "d4",
          question: { en: "Do you notify {{reg.dpaShort}} now with incomplete information, or wait until you know what was taken?", sv: "Anmäler ni till {{reg.dpaShort}} nu med ofullständig information, eller väntar ni tills ni vet vad som har tagits?" },
          authority: "legal",
          options: [
            { key: "A", text: { en: "Notify now and supplement the notification as facts are confirmed.", sv: "Anmäl nu och komplettera anmälan i takt med att fakta bekräftas." },
              pushback: [
                { title: { en: "“Unknown” in every box", sv: "”Okänt” i varje ruta" }, text: { en: "The notification form asks how many people are affected, which categories of data and what the likely consequences are. Today, the honest answer to almost every question is “unknown”. Legal worries that a vague first notice invites an inspection. Do you send it anyway, and who signs it?", sv: "Anmälningsformuläret frågar hur många som berörs, vilka kategorier av uppgifter och vilka de troliga följderna är. I dag är det ärliga svaret på nästan varje fråga ”okänt”. Juristen oroar sig för att en vag första anmälan bjuder in till tillsyn. Skickar ni den ändå, och vem skriver under?" } },
                { title: { en: "The CEO wants it first", sv: "Vd vill läsa först" }, text: { en: "{{person.ceo.name}} wants to approve the wording before anything goes to the regulator, and is in a meeting for the next two hours. The draft says the company “lost control” of personal data, which the CEO fears reads as an admission. Do you send without the CEO's approval, or let the clock run?", sv: "{{person.ceo.name}} vill godkänna formuleringen innan något går till tillsynsmyndigheten och sitter i möte de närmaste två timmarna. Utkastet säger att företaget ”förlorat kontrollen” över personuppgifter, vilket vd befarar läses som ett erkännande. Skickar ni utan vd:s godkännande, eller låter ni klockan gå?" } },
                { title: { en: "A group you did not mention", sv: "En grupp ni inte nämnde" }, text: { en: "An hour after you notify, HR realises that some of the scanned ID documents belong to job applicants, not employees: people your notification does not mention at all. Do you supplement at once, and how many corrections can you send before it looks as if you do not know what happened?", sv: "En timme efter anmälan inser HR att en del av de inskannade id-handlingarna tillhör arbetssökande, inte anställda: personer som anmälan inte nämner alls. Kompletterar ni direkt, och hur många rättelser kan ni skicka innan det ser ut som att ni inte vet vad som har hänt?" } }
              ]
            },
            { key: "B", text: { en: "Wait until forensics confirms which categories of data were taken.", sv: "Vänta tills den forensiska analysen bekräftat vilka kategorier av uppgifter som tagits." },
              pushback: [
                { title: { en: "The clock started on Friday", sv: "Klockan startade i fredags" }, text: { en: "The DPO argues that the company became aware of a possible breach when the ransom note claimed stolen files on Friday evening. By the time forensics is done, the 72 hours may be long gone. Is “we were waiting to be sure” an explanation you want to put in writing?", sv: "Dataskyddsombudet menar att företaget fick kännedom om en möjlig incident när utpressningsmeddelandet hävdade stulna filer i fredags kväll. När den forensiska analysen är klar kan 72 timmar vara passerade sedan länge. Är ”vi ville vara säkra” en förklaring ni vill sätta på pränt?" } },
                { title: { en: "Forensics says next week", sv: "Forensikerna säger nästa vecka" }, text: { en: "The analysts explain that confirming every category means matching {{num.gbExfil}} GB of outbound traffic against what was on the servers, folder by folder. Their estimate is a week, at least. Do you really wait a week, or set a notification date now regardless of what they find?", sv: "Analytikerna förklarar att bekräfta varje kategori innebär att stämma av {{num.gbExfil}} GB utgående trafik mot det som fanns på servrarna, mapp för mapp. De bedömer att det tar minst en vecka. Väntar ni verkligen en vecka, eller sätter ni ett datum för anmälan nu oavsett vad de hittar?" } },
                { title: { en: "An employee finds their passport", sv: "En medarbetare hittar sitt pass" }, text: { en: "An employee calls HR: a friend has sent them a screenshot from the leak site, and their own passport scan is on it. HR has been told to say nothing until forensics is done. What does HR say to that person today?", sv: "En medarbetare ringer HR: en vän har skickat en skärmbild från läcksajten, och hens eget inskannade pass syns där. HR har fått besked att inte säga något förrän den forensiska analysen är klar. Vad säger HR till den personen i dag?" } }
              ]
            },
            { key: "C", text: { en: "Notify only if the leak site publishes personal data.", sv: "Anmäl bara om läcksajten publicerar personuppgifter." },
              pushback: [
                { title: { en: "The condition is already met", sv: "Villkoret är redan uppfyllt" }, text: { en: "The DPO points at the screen: the sample already published contains payroll exports and scanned ID documents. By your own rule, you should be notifying now. What exactly are you still waiting for, and can you explain it to the DPO?", sv: "Dataskyddsombudet pekar på skärmen: urvalet som redan publicerats innehåller lönefiler och inskannade id-handlingar. Enligt er egen regel borde ni anmäla nu. Vad är det egentligen ni fortfarande väntar på, och kan ni förklara det för dataskyddsombudet?" } },
                { title: { en: "The DPO objects in writing", sv: "Dataskyddsombudet invänder skriftligt" }, text: { en: "The DPO says they will record their disagreement formally, as the role requires. If the regulator ever asks, that note will show the company was advised to notify and chose not to. Are you prepared to overrule your own DPO on paper?", sv: "Dataskyddsombudet säger att hen kommer att dokumentera sin avvikande mening formellt, som rollen kräver. Om tillsynsmyndigheten någon gång frågar visar anteckningen att företaget fick rådet att anmäla och valde att låta bli. Är ni beredda att köra över ert eget dataskyddsombud på papper?" } },
                { title: { en: "The attacker sets your timing", sv: "Angriparen styr er tidplan" }, text: { en: "Your decision now depends on what a criminal posts, and when. If more files appear in the middle of a Sunday night, someone must notice and notify within hours. You have handed the timing of a legal duty to the attacker. Who is on watch, and is that really your plan?", sv: "Ert beslut hänger nu på vad en kriminell publicerar, och när. Om fler filer dyker upp mitt i en söndagsnatt måste någon märka det och anmäla inom några timmar. Ni har lämnat tidpunkten för en lagstadgad skyldighet till angriparen. Vem håller vakt, och är det verkligen er plan?" } }
              ]
            }
          ],
          knowns: [
            { en: "Payroll exports and scanned ID documents are in the published sample.", sv: "Lönefiler och inskannade id-handlingar finns i det publicerade urvalet." },
            { en: "{{num.gbExfil}} GB left the network over three nights.", sv: "{{num.gbExfil}} GB lämnade nätverket under tre nätter." }
          ],
          uncertainties: [
            { en: "The full set of people and data categories affected.", sv: "Hela kretsen av berörda personer och kategorier av uppgifter." },
            { en: "Whether the attacker will publish everything.", sv: "Om angriparen kommer att publicera allt." }
          ],
          tradeoffs: {
            operational: { en: "Preparing a notification takes people away from recovery.", sv: "Att förbereda en anmälan tar folk från återställningsarbetet." },
            security: { en: "Little direct effect, but the regulator may ask hard questions about controls.", sv: "Liten direkt effekt, men tillsynsmyndigheten kan ställa svåra frågor om skyddsåtgärderna." },
            legal: { en: "Missing the 72-hour deadline is itself a breach; a phased notification is allowed.", sv: "Att missa 72-timmarsfristen är i sig en överträdelse; en anmälan i etapper är tillåten." },
            reputational: { en: "Being seen to hide a data breach damages trust far more than the breach itself.", sv: "Att uppfattas dölja ett dataintrång skadar förtroendet betydligt mer än själva intrånget." }
          },
          evaluation: [
            { en: "Counts the deadline from awareness, not from full confirmation", sv: "Räknar fristen från kännedom, inte från fullständig bekräftelse" },
            { en: "Plans communication to affected employees before the press does it for them", sv: "Planerar kommunikationen till berörda medarbetare innan pressen gör det åt dem" }
          ],
          interrupts: [
            { id: "i1", when: { chosen: "A" }, title: { en: "The notification is in", sv: "Anmälan är inskickad" }, outcomes: [
              { label: { en: "Received, supplement expected", sv: "Mottagen, komplettering väntas" }, text: { en: "{{reg.dpaShort}} acknowledges the notification within the hour and asks for a supplement once the categories of data are known. Legal feels the hardest part is behind you.", sv: "{{reg.dpaShort}} bekräftar anmälan inom en timme och ber om en komplettering när kategorierna av uppgifter är kända. Juristen tycker att det svåraste är avklarat." }, fact: { en: "{{reg.dpaShort}} has received the notification and expects a supplement.", sv: "{{reg.dpaShort}} har tagit emot anmälan och väntar på en komplettering." } },
              { label: { en: "The press has it", sv: "Pressen har fått veta" }, text: { en: "The reporter calls back: {{reg.dpaShort}} has confirmed it received a notification from {{org.shortName}}. The story will now say you reported a personal-data breach, in your own words.", sv: "Reportern ringer igen: {{reg.dpaShort}} har bekräftat att de fått en anmälan från {{org.shortName}}. Artikeln kommer nu att säga att ni anmält en personuppgiftsincident, med era egna ord." }, fact: { en: "The press knows you have notified {{reg.dpaShort}}.", sv: "Pressen vet att ni har anmält till {{reg.dpaShort}}." }, meters: { media: 1 } },
              { label: { en: "When did you know?", sv: "När visste ni?" }, text: { en: "A case officer calls with one question: when did the company first become aware of the breach? Legal says Saturday morning; the DPO says Friday evening. The answer goes on file.", sv: "En handläggare ringer med en enda fråga: när fick företaget först kännedom om incidenten? Juristen säger lördag morgon, dataskyddsombudet säger fredag kväll. Svaret hamnar i akten." }, fact: { en: "{{reg.dpaShort}} has asked when you first became aware, and the room disagrees.", sv: "{{reg.dpaShort}} har frågat när ni fick kännedom, och ni är inte överens." }, meters: { regulator: 1 } }
            ] },
            { id: "i2", when: { notChosen: "A" }, title: { en: "No notification yet", sv: "Ingen anmälan än" }, outcomes: [
              { label: { en: "Staff find out first", sv: "Personalen får veta först" }, text: { en: "Screenshots from the leak site spread in a staff group chat. Employees ask why they are reading about their own payroll files online while the company says nothing.", sv: "Skärmbilder från läcksajten sprids i en chattgrupp för personalen. Medarbetarna undrar varför de läser om sina egna lönefiler på nätet medan företaget inte säger något." }, fact: { en: "Staff saw the leak before hearing anything from the company.", sv: "Personalen såg läckan innan de hört något från företaget." }, meters: { trust: -1 } },
              { label: { en: "The DPO objects formally", sv: "Dataskyddsombudet invänder formellt" }, text: { en: "The DPO records formal advice: notify within 72 hours, counted from Friday evening. If the company waits, that advice will sit on file next to the decision.", sv: "Dataskyddsombudet dokumenterar ett formellt råd: anmäl inom 72 timmar, räknat från fredag kväll. Om företaget väntar kommer rådet att ligga i akten bredvid beslutet." }, fact: { en: "The DPO has formally advised notifying within 72 hours of Friday evening.", sv: "Dataskyddsombudet har formellt rått er att anmäla inom 72 timmar från fredag kväll." }, reopen: true },
              { label: { en: "Only a sample", sv: "Bara ett urval" }, text: { en: "Someone counts the files on the leak site: only a few dozen so far. A voice in the room suggests the attacker may hold far less than it claims.", sv: "Någon räknar filerna på läcksajten: bara några dussin hittills. En röst i rummet menar att angriparen kanske har betydligt mindre än den påstår." }, fact: { en: "Only a small sample has been published so far.", sv: "Bara ett litet urval har publicerats hittills." } }
            ] },
            { id: "i3", when: { chosen: "A" }, title: { en: "Filed on a Saturday", sv: "Inskickad en lördag" }, outcomes: [
              { label: { en: "The regulator before the staff", sv: "Myndigheten före personalen" }, text: { en: "HR points out that employees whose payroll files leaked have not been told, yet the notification is filed. A staff representative asks why the authority heard before they did.", sv: "HR påpekar att medarbetarna vars lönefiler läckt inte har informerats, men att anmälan redan är inskickad. En personalrepresentant frågar varför myndigheten fick veta före dem." }, fact: { en: "Staff learned that the authority was told before they were.", sv: "Personalen fick veta att myndigheten informerades före dem." } },
              { label: { en: "The insurer wants the text", sv: "Försäkringsbolaget vill se texten" }, text: { en: "{{supplier.insurer}} writes that it expects to be consulted before statements to authorities. It does not threaten cover, but asks to see the notification.", sv: "{{supplier.insurer}} skriver att de räknar med att bli tillfrågade innan uttalanden till myndigheter. De hotar inte ersättningen, men vill se anmälan." }, fact: { en: "The insurer has asked to see the notification after the fact.", sv: "Försäkringsbolaget har i efterhand bett att få se anmälan." } },
              { label: { en: "A number on record", sv: "En siffra i akten" }, text: { en: "After sending, someone notices that the notification gives the size of the leak sample as the number of people affected, not the estimate. The lower figure is now on record.", sv: "Efter att anmälan skickats märker någon att den anger storleken på läckans urval som antalet berörda, inte uppskattningen. Den lägre siffran ligger nu i akten." }, fact: { en: "The notification understates the likely number of people affected.", sv: "Anmälan underskattar det troliga antalet berörda." }, reopen: true }
            ] },
            { id: "i4", when: { chosen: "A" }, title: { en: "On record", sv: "I akten" }, outcomes: [
              { label: { en: "A line for the press", sv: "Ett besked till pressen" }, text: { en: "Comms is relieved: the holding statement can now say you have informed the authority. {{person.ceo.firstName}} likes the line.", sv: "Kommunikationsansvarig är lättad: det korta beskedet kan nu säga att ni har informerat myndigheten. {{person.ceo.firstName}} gillar formuleringen." }, fact: { en: "The press line now says you have informed the authority.", sv: "Pressbeskedet säger nu att ni har informerat myndigheten." } },
              { label: { en: "A customer wants a copy", sv: "En kund vill ha en kopia" }, text: { en: "A key account whose contract is in the sample asks for a copy of your notification, to judge its own duties. Sharing it means sharing everything you do not yet know.", sv: "En nyckelkund vars avtal finns i urvalet ber om en kopia av anmälan för att bedöma sina egna skyldigheter. Att dela den innebär att dela allt ni ännu inte vet." }, fact: { en: "A key customer has asked for a copy of your notification.", sv: "En nyckelkund har bett om en kopia av er anmälan." } },
              { label: { en: "The restore slipped", sv: "Återställningen halkade efter" }, text: { en: "Preparing the notification took the DPO, legal and two analysts most of the morning. IT reports that the restore work slipped by the same amount.", sv: "Anmälan tog dataskyddsombudet, juristen och två analytiker större delen av förmiddagen. IT rapporterar att återställningsarbetet har halkat efter lika mycket." }, fact: { en: "The restore work slipped while the notification was prepared.", sv: "Återställningsarbetet halkade efter medan anmälan förbereddes." } }
            ] },
            { id: "i5", when: { chosen: "B" }, title: { en: "Waiting for the categories", sv: "I väntan på kategorierna" }, outcomes: [
              { label: { en: "Two categories confirmed", sv: "Två kategorier bekräftade" }, text: { en: "By midday the analysts confirm that payroll exports and HR scans were taken. Other folders are still open, but legal says the wait is already paying off.", sv: "Vid lunch bekräftar analytikerna att lönefiler och inskannade HR-handlingar har tagits. Andra mappar är fortfarande öppna, men juristen säger att väntan redan lönar sig." }, fact: { en: "Payroll and HR scans are confirmed taken; other folders are still open.", sv: "Lönefiler och HR-handlingar är bekräftat tagna; andra mappar är fortfarande öppna." } },
              { label: { en: "The same server copies", sv: "Samma serverkopior" }, text: { en: "To confirm the categories, the analysts need the copies of the file servers that the restore team is also using. One of the two has to wait.", sv: "För att bekräfta kategorierna behöver analytikerna samma kopior av filservrarna som återställningsteamet använder. En av dem måste vänta." }, fact: { en: "Forensics and the restore team are competing for the same server copies.", sv: "Forensikerna och återställningsteamet slåss om samma serverkopior." }, reopen: true },
              { label: { en: "Counsel is comfortable", sv: "Advokaten är lugn" }, text: { en: "External counsel says a short wait for facts can be defended if every step is documented. Legal starts a log.", sv: "Den externa advokaten säger att en kort väntan på fakta går att försvara om varje steg dokumenteras. Juristen börjar föra logg." }, fact: { en: "External counsel called a documented short wait defensible.", sv: "Den externa advokaten kallade en kort, dokumenterad väntan försvarbar." } }
            ] },
            { id: "i6", when: { chosen: "B" }, title: { en: "Saying nothing yet", sv: "Inget besked än" }, outcomes: [
              { label: { en: "No comment on data", sv: "Ingen kommentar om data" }, text: { en: "The newspaper's story says the company “would not answer questions about personal data”. Comms had no approved line, because nothing had been decided.", sv: "Tidningens artikel säger att företaget ”inte ville svara på frågor om personuppgifter”. Kommunikationsansvarig hade inget godkänt besked, eftersom inget var beslutat." }, fact: { en: "The press reported that you would not answer about personal data.", sv: "Pressen rapporterade att ni inte ville svara om personuppgifter." }, meters: { media: 1 } },
              { label: { en: "Cover tied to notice", sv: "Ersättning kopplad till anmälan" }, text: { en: "{{supplier.insurer}} asks whether the authority has been notified: the policy's cover for regulatory defence depends on duties being met promptly.", sv: "{{supplier.insurer}} frågar om myndigheten har underrättats: försäkringens skydd vid tillsynsärenden förutsätter att skyldigheterna fullgörs skyndsamt." }, fact: { en: "The insurer has tied regulatory-defence cover to prompt notification.", sv: "Försäkringsbolaget har kopplat skyddet vid tillsynsärenden till skyndsam anmälan." }, reopen: true },
              { label: { en: "The DPO goes quiet", sv: "Dataskyddsombudet tystnar" }, text: { en: "The DPO stops arguing and asks only that the decision and its reasons be written down and signed. Nobody is sure whether that is acceptance or something else.", sv: "Dataskyddsombudet slutar argumentera och ber bara att beslutet och skälen skrivs ner och undertecknas. Ingen vet säkert om det är acceptans eller något annat." }, fact: { en: "The DPO has asked for the decision and reasons in writing.", sv: "Dataskyddsombudet har bett om beslutet och skälen skriftligt." } }
            ] },
            { id: "i7", when: { chosen: "C" }, title: { en: "Watching the leak site", sv: "Att bevaka läcksajten" }, outcomes: [
              { label: { en: "The site is down", sv: "Sajten ligger nere" }, text: { en: "The leak site is unreachable for several hours. Nobody can check whether anything new has appeared, so the condition you set cannot be tested.", sv: "Läcksajten går inte att nå på flera timmar. Ingen kan kontrollera om något nytt har dykt upp, så villkoret ni satte går inte att pröva." }, fact: { en: "The leak site was unreachable for hours on Saturday.", sv: "Läcksajten gick inte att nå på flera timmar under lördagen." } },
              { label: { en: "Visited from the wrong laptop", sv: "Besökt från fel dator" }, text: { en: "An analyst checks the leak site from a company laptop. Security points out that the site may log its visitors, and that laptop sits on the recovery network.", sv: "En analytiker kontrollerar läcksajten från en av företagets bärbara datorer. Säkerhet påpekar att sajten kan logga sina besökare, och att datorn sitter på återställningsnätet." }, fact: { en: "The leak site was visited from a laptop on the recovery network.", sv: "Läcksajten besöktes från en dator på återställningsnätet." } },
              { label: { en: "Not the legal test", sv: "Inte den rättsliga prövningen" }, text: { en: "External counsel writes that publication is not the legal test for notifying; the risk to people is. Legal now disagrees with the decision you just made.", sv: "Den externa advokaten skriver att publicering inte är den rättsliga grunden för anmälan; risken för de berörda är det. Juristen håller nu inte med om beslutet ni nyss fattade." }, fact: { en: "External counsel says publication is not the legal test for notifying.", sv: "Den externa advokaten säger att publicering inte är grunden för anmälan." }, reopen: true }
            ] },
            { id: "i8", when: { chosen: "C" }, title: { en: "Holding back", sv: "Att avvakta" }, outcomes: [
              { label: { en: "A quiet morning", sv: "En lugn förmiddag" }, text: { en: "No new files appear on the leak site all morning. Some in the room take it as a sign that the decision was right.", sv: "Inga nya filer dyker upp på läcksajten under hela förmiddagen. Några i rummet tar det som ett tecken på att beslutet var rätt." }, fact: { en: "No new files appeared on the leak site on Saturday morning.", sv: "Inga nya filer dök upp på läcksajten på lördagsförmiddagen." } },
              { label: { en: "A complaint goes in", sv: "Ett klagomål kommer in" }, text: { en: "An employee who saw their passport scan in the sample complains directly to {{reg.dpaShort}}. The authority may now hear about the breach from a complainant first.", sv: "En medarbetare som såg sitt inskannade pass i urvalet klagar direkt hos {{reg.dpaShort}}. Myndigheten kan nu få höra om incidenten från en klagande först." }, fact: { en: "An employee has complained directly to {{reg.dpaShort}}.", sv: "En medarbetare har klagat direkt hos {{reg.dpaShort}}." }, meters: { regulator: 1 } },
              { label: { en: "The CEO agrees, on record", sv: "Vd håller med, till protokollet" }, text: { en: "{{person.ceo.firstName}} backs the decision: the company should not volunteer bad news before it must. The DPO asks for that to be minuted word for word.", sv: "{{person.ceo.firstName}} ställer sig bakom beslutet: företaget ska inte självmant gå ut med dåliga nyheter innan det måste. Dataskyddsombudet ber att det protokollförs ordagrant." }, fact: { en: "The CEO's backing for waiting has been minuted at the DPO's request.", sv: "Vd:s stöd för att vänta har protokollförts på dataskyddsombudets begäran." }, reopen: true }
            ] }
          ],
          discussionMinutes: 10
        },
        facilitator: {
          notes: { en: "The incident changes category: from IT outage to personal-data breach with legal deadlines. Watch whether the DPO gets the floor.", sv: "Incidenten byter karaktär: från IT-avbrott till personuppgiftsincident med lagstadgade tidsfrister. Se om dataskyddsombudet får ordet." },
          expected: { en: "A decision to notify within 72 hours of awareness, a holding statement for media, and a plan to inform staff first.", sv: "Ett beslut att anmäla inom 72 timmar från kännedom, ett kort besked till media och en plan för att informera personalen först." },
          hints: [
            { en: "Ask: what does the notification have to contain, and what can be added later?", sv: "Fråga: vad måste anmälan innehålla, och vad kan läggas till senare?" },
            { en: "Ask: who tells the employees, and through which channel while email is down?", sv: "Fråga: vem berättar för medarbetarna, och genom vilken kanal när e-posten ligger nere?" }
          ]
        }
      },

      // ---------------------------------------------------------------------------------------- p5
      {
        id: "p5",
        priority: 3,
        clock: 1290,
        title: { en: "The countdown", sv: "Nedräkningen" },
        twist: { en: "Paying is unlikely to stop the leak: this actor has published data from victims who paid.", sv: "Att betala stoppar troligen inte läckan: den här aktören har publicerat data från offer som betalade." },
        twistKind: "impact",
        reconsider: { decision: "d4", pressure: { en: "{{reg.dpaShort}} calls: a journalist has asked them about your breach. They want to know why they are hearing it from the press, and what you knew when.", sv: "{{reg.dpaShort}} ringer: en journalist har frågat dem om ert intrång. De vill veta varför de hör det från pressen, och vad ni visste när." } },
        assumptionChallenged: { en: "Paying the ransom would at least keep the data private.", sv: "Att betala lösensumman skulle åtminstone hålla datan hemlig." },
        narrative: {
          en: "Saturday afternoon, {{time.T+1290|clock}}. The leak site now shows a countdown: {{num.leakDays}} days until full publication. The price on the site has risen to {{num.ransomRaised|currency}}.\n\nThe pressure inside the company is rising just as fast. Management wants every option on the table, the insurer has conditions, and the police have advice. Someone has to decide what {{org.name}} will and will not do.",
          sv: "Lördag eftermiddag, klockan {{time.T+1290|clock}}. Läcksajten visar nu en nedräkning: {{num.leakDays}} dagar till fullständig publicering. Priset på sajten har höjts till {{num.ransomRaised|currency}}.\n\nTrycket inne i företaget stiger lika snabbt. Ledningen vill ha alla alternativ på bordet, försäkringsbolaget har villkor och polisen har råd. Någon måste bestämma vad {{org.name}} ska och inte ska göra."
        },
        injects: [
          {
            id: "i5-1", at: 1290, type: "threatIntel", source: "threatIntel",
            severity: "high", reliability: "unverified", visibility: "public",
            statedReliability: { en: "Moderate confidence", sv: "Måttlig tillförlitlighet" },
            content: {
              en: "Two victims who paid {{actor.name}} earlier this year had their data published anyway within two months. The group has rebranded once and reuses infrastructure from a group that collapsed last year.",
              sv: "Två offer som betalade {{actor.name}} tidigare i år fick ändå sina data publicerade inom två månader. Gruppen har bytt namn en gång och återanvänder infrastruktur från en grupp som upplöstes förra året."
            },
            tests: ["lo3"]
          },
          {
            id: "i5-2", at: 1310, type: "email", source: "insurer",
            severity: "medium", reliability: "confirmed", visibility: "public",
            headline: { en: "Negotiation support and conditions", sv: "Stöd vid förhandling och villkor" },
            content: {
              en: "{{supplier.insurer}}: “We can appoint a negotiator. Any payment requires our prior approval, a sanctions screening of the recipient and documented legal advice.”",
              sv: "{{supplier.insurer}}: ”Vi kan utse en förhandlare. Varje betalning kräver vårt förhandsgodkännande, sanktionskontroll av mottagaren och dokumenterad juridisk rådgivning.”"
            },
            tests: ["lo4"]
          },
          {
            id: "i5-3", at: 1330, type: "phoneTranscript", source: "police", pressure: "lawEnforcement",
            severity: "medium", reliability: "confirmed", visibility: "public", optional: true,
            content: {
              en: "The cyber unit at {{reg.police}}: “We advise against payment. We would like indicators of compromise and a forensic image of the VPN appliance. Please preserve all logs.”",
              sv: "It-brottsenheten hos {{reg.police}}: ”Vi avråder från betalning. Vi vill gärna ha indikatorer på intrånget och en forensisk avbild av VPN-enheten. Bevara alla loggar.”"
            },
            tests: ["lo4"]
          },
          {
            id: "i5-4", at: 1350, type: "executiveMessage", source: "person.ceo",
            severity: "medium", reliability: "confirmed", visibility: "public",
            content: {
              en: "“If paying gets {{org.service.primary|lcfirst}} back by Monday and keeps customer data out of the papers, I want that option on the table.”",
              sv: "”Om en betalning ger oss {{org.service.primary|lcfirst}} tillbaka till måndag och håller kunddata borta från tidningarna vill jag ha det alternativet på bordet.”"
            },
            tests: ["lo4"]
          }
        ],
        charts: [
          {
            id: "c5-kpi", type: "kpi",
            title: { en: "Extortion pressure", sv: "Utpressningstrycket" },
            data: (ctx) => ({
              tiles: [
                { id: "days", label: { en: "Days until full publication", sv: "Dagar till fullständig publicering" }, value: ctx.vars.leakDays, format: "number", tone: "danger" },
                { id: "price", label: { en: "Demanded price", sv: "Begärt belopp" }, value: ctx.vars.ransomRaised, format: "currency", tone: "warn" },
                { id: "records", label: { en: "Personal-data records at risk", sv: "Poster med personuppgifter i riskzonen" }, value: ctx.vars.recordsAffected, format: "number", tone: "warn" }
              ]
            })
          }
        ],
        questions: {
          technical: [
            { text: { en: "If you open a channel to the attacker, what technical information could you gain — and what are the risks?", sv: "Om ni öppnar en kanal till angriparen – vilken teknisk information kan ni få, och vilka är riskerna?" }, roles: ["socLead", "ciso"] },
            { text: { en: "What evidence must you preserve for the police and the insurer, and is anything at risk of being overwritten?", sv: "Vilka bevis måste ni säkra åt polisen och försäkringsbolaget, och riskerar något att skrivas över?" }, roles: ["itOps", "socLead"] },
            { text: { en: "Does the data theft change how you balance restoring against investigating?", sv: "Förändrar datastölden hur ni väger återställning mot utredning?" }, roles: ["incidentCommander", "itOps"], revisits: "d2" }
          ],
          executive: [
            { text: { en: "What are your principles on paying — and were they decided before today?", sv: "Vilka principer har ni för att betala – och var de beslutade före i dag?" }, roles: ["ceo", "legal"] },
            { text: { en: "Who must be involved before any contact with the attacker: board, insurer, police, legal?", sv: "Vilka måste involveras innan någon kontakt med angriparen: styrelse, försäkringsbolag, polis, juridik?" }, roles: ["ceo", "legal"] },
            { text: { en: "Would you still notify the regulator the way you decided this morning, given the countdown?", sv: "Skulle ni fortfarande anmäla till tillsynsmyndigheten på det sätt ni beslutade i morse, med tanke på nedräkningen?" }, roles: ["dpo", "legal"], revisits: "d4" }
          ]
        },
        challenges: [
          { text: { en: "Several board members expect a recommendation by tonight.", sv: "Flera styrelseledamöter förväntar sig en rekommendation i kväll." } }
        ],
        decision: {
          id: "d5",
          question: { en: "How do you respond to the extortion?", sv: "Hur svarar ni på utpressningen?" },
          authority: "ceo",
          options: [
            { key: "A", text: { en: "Open a channel through the insurer's negotiator to buy time, without intending to pay.", sv: "Öppna en kanal via försäkringsbolagets förhandlare för att vinna tid, utan avsikt att betala." },
              pushback: [
                { title: { en: "The negotiator needs a number", sv: "Förhandlaren behöver en siffra" }, text: { en: "The negotiator asks for your walk-away price. Without a figure, they say, the attacker will see through the talks within a day. Do you approve a number you do not intend to pay, and who in the company signs off on it?", sv: "Förhandlaren frågar efter ert högsta bud. Utan en siffra, säger hen, genomskådar angriparen samtalen inom ett dygn. Godkänner ni en siffra ni inte tänker betala, och vem i företaget skriver under på den?" } },
                { title: { en: "The board hears “negotiating”", sv: "Styrelsen hör ”förhandling”" }, text: { en: "A board member hears that you are in talks and assumes a payment is coming. They want the amount pre-approved at tonight's call, “so we are ready”. Do you correct them, and if you never intend to pay, how do you explain why you are talking at all?", sv: "En styrelseledamot hör att ni för samtal och utgår från att en betalning är på väg. Hen vill ha beloppet förhandsgodkänt vid kvällens möte, ”så att vi är redo”. Rättar ni hen, och om ni aldrig tänker betala, hur förklarar ni varför ni pratar alls?" } },
                { title: { en: "A reminder from the attacker", sv: "En påminnelse från angriparen" }, text: { en: "Hours after the channel opens, a new sample appears on the leak site, posted “as a reminder”, and the countdown is cut by a day. So far the talks have bought you less time, not more. Do you keep the channel open, or close it and lose what you hoped to learn?", sv: "Några timmar efter att kanalen öppnats dyker ett nytt urval upp på läcksajten, publicerat ”som en påminnelse”, och nedräkningen kortas med ett dygn. Hittills har samtalen gett er mindre tid, inte mer. Håller ni kanalen öppen, eller stänger ni den och förlorar det ni hoppades få veta?" } }
              ]
            },
            { key: "B", text: { en: "Refuse all contact and publish a factual statement.", sv: "Vägra all kontakt och publicera ett sakligt uttalande." },
              pushback: [
                { title: { en: "They answer in public", sv: "De svarar offentligt" }, text: { en: "Within an hour of your statement, the leak site posts a message mocking it and promises the next batch “for the press”. Customers start calling to ask whether their data is next. Did refusing in public speed up the very damage you wanted to limit?", sv: "Inom en timme efter ert uttalande publicerar läcksajten ett meddelande som hånar det och lovar nästa omgång ”till pressen”. Kunder börjar ringa och fråga om deras uppgifter står på tur. Påskyndade den offentliga vägran just den skada ni ville begränsa?" } },
                { title: { en: "A customer wants you to try", sv: "En kund vill att ni försöker" }, text: { en: "A key account whose contract is in the sample writes that they expect you to do “everything possible” to keep their data private, and that they will hold you responsible if you do not. Refusing all contact is not everything possible. What do you tell them?", sv: "En nyckelkund vars avtal finns i urvalet skriver att de förväntar sig att ni gör ”allt som står i er makt” för att hålla deras uppgifter hemliga, och att de håller er ansvariga annars. Att vägra all kontakt är inte allt som står i er makt. Vad säger ni till dem?" } },
                { title: { en: "Notifying blind", sv: "Anmäla i blindo" }, text: { en: "The response analysts point out that without any contact you cannot see the attacker's list of stolen files, which would show exactly whom you must inform. Your notifications will stay estimates. Is refusing on principle worth notifying people blind?", sv: "Incidentanalytikerna påpekar att utan någon kontakt kan ni inte se angriparens lista över stulna filer, som skulle visa exakt vilka ni måste informera. Era anmälningar förblir uppskattningar. Är det värt att vägra av princip om ni då måste informera i blindo?" } }
              ]
            },
            { key: "C", text: { en: "Prepare to pay if it prevents publication of customer data.", sv: "Förbered en betalning om den förhindrar att kunddata publiceras." },
              pushback: [
                { title: { en: "Screening cannot clear them", sv: "Kontrollen kan inte frikänna dem" }, text: { en: "The insurer's sanctions screening comes back inconclusive: the group's reused infrastructure cannot be ruled out as linked to a sanctioned entity. Paying could itself be illegal. Who is prepared to sign a payment that may break the law?", sv: "Försäkringsbolagets sanktionskontroll ger inget klart besked: gruppens återanvända infrastruktur kan inte uteslutas ha koppling till en sanktionerad aktör. En betalning kan i sig vara olaglig. Vem är beredd att skriva under en betalning som kan bryta mot lagen?" } },
                { title: { en: "Customers, but not staff?", sv: "Kunderna, men inte personalen?" }, text: { en: "The DPO asks why you would pay to protect customer data when employees' payroll files and ID scans are in the same set. If the payment becomes known, staff will read exactly whom the company chose to protect. How do you explain that choice to your own people?", sv: "Dataskyddsombudet frågar varför ni skulle betala för att skydda kunddata när medarbetarnas lönefiler och id-handlingar finns i samma material. Om betalningen blir känd kommer personalen att se exakt vilka företaget valde att skydda. Hur förklarar ni det valet för era egna medarbetare?" } },
                { title: { en: "What exactly are you buying?", sv: "Vad är det ni köper?" }, text: { en: "The attacker's chat clarifies the offer: the price covers “the customer files” only; payroll and ID documents are “a separate conversation”. And this group has published data from victims who paid. What exactly does your money buy, and for how long?", sv: "Angriparens chatt förtydligar erbjudandet: priset gäller bara ”kundfilerna”; lönefiler och id-handlingar är ”ett separat samtal”. Och den här gruppen har publicerat data från offer som betalade. Vad är det egentligen era pengar köper, och för hur länge?" } }
              ]
            }
          ],
          knowns: [
            { en: "The actor has published data from victims who paid.", sv: "Aktören har publicerat data från offer som betalade." },
            { en: "The insurer requires approval and sanctions screening before any payment.", sv: "Försäkringsbolaget kräver godkännande och sanktionskontroll före en betalning." }
          ],
          uncertainties: [
            { en: "Whether a decryption tool would work on your systems.", sv: "Om ett dekrypteringsverktyg skulle fungera på era system." },
            { en: "How customers and staff would react to a payment becoming known.", sv: "Hur kunder och medarbetare skulle reagera om en betalning blev känd." }
          ],
          tradeoffs: {
            operational: { en: "Negotiation can buy time but consumes leadership attention.", sv: "En förhandling kan ge tid men tar ledningens uppmärksamhet." },
            security: { en: "Payment funds future attacks and does not remove the attacker's access.", sv: "En betalning finansierar framtida angrepp och tar inte bort angriparens åtkomst." },
            legal: { en: "Sanctions rules may prohibit payment to some groups.", sv: "Sanktionsregler kan förbjuda betalning till vissa grupper." },
            reputational: { en: "Payments tend to become public sooner or later.", sv: "Betalningar brukar bli kända förr eller senare." }
          },
          evaluation: [
            { en: "Grounds the decision in principles agreed before the crisis, or records that none existed", sv: "Grundar beslutet i principer som fanns före krisen, eller noterar att sådana saknades" },
            { en: "Involves the insurer, legal and law enforcement before acting", sv: "Involverar försäkringsbolaget, juridik och polis innan något görs" }
          ],
          interrupts: [
            { id: "i1", when: { chosen: "C" }, title: { en: "Getting ready to pay", sv: "Förberedelser för betalning" }, outcomes: [
              { label: { en: "The board agrees", sv: "Styrelsen ställer sig bakom" }, text: { en: "At the evening call, the board approves preparing a payment in principle, so you are “ready if needed”. Several members sound relieved that there is finally a plan.", sv: "Vid kvällens möte godkänner styrelsen i princip att en betalning förbereds, så att ni är ”redo om det behövs”. Flera ledamöter låter lättade över att det äntligen finns en plan." }, fact: { en: "The board has approved preparing a payment in principle.", sv: "Styrelsen har i princip godkänt att en betalning förbereds." } },
              { label: { en: "The bank says no", sv: "Banken säger nej" }, text: { en: "Your bank will not release funds for the payment until its own sanctions review is complete, and cannot say how long that will take. Preparing to pay does not mean you can.", sv: "Er bank släpper inga medel för betalningen förrän deras egen sanktionskontroll är klar, och kan inte säga hur lång tid den tar. Att förbereda en betalning betyder inte att ni kan genomföra den." }, fact: { en: "The bank will not release funds until its sanctions review is complete.", sv: "Banken släpper inga medel förrän dess sanktionskontroll är klar." }, reopen: true },
              { label: { en: "Word gets out", sv: "Det läcker ut" }, text: { en: "Someone in finance asks in a team chat how to buy cryptocurrency. By evening, staff are talking about a ransom payment as if it were already decided.", sv: "Någon på ekonomi frågar i en teamchatt hur man köper kryptovaluta. Till kvällen pratar personalen om en lösensumma som om den redan vore beslutad." }, fact: { en: "Staff are talking about a ransom payment as if it were decided.", sv: "Personalen pratar om en lösensumma som om den vore beslutad." }, meters: { media: 1 } }
            ] },
            { id: "i2", when: { notChosen: "C" }, title: { en: "Payment is off the table", sv: "Betalning är inte aktuell" }, outcomes: [
              { label: { en: "The police welcome it", sv: "Polisen välkomnar det" }, text: { en: "The cyber unit at {{reg.police}} thanks you for the decision and asks for indicators of compromise and an image of the VPN appliance. It feels like the right side to be on.", sv: "It-brottsenheten hos {{reg.police}} tackar för beslutet och ber om indikatorer på intrånget och en avbild av VPN-enheten. Det känns som rätt sida att stå på." }, fact: { en: "The police welcomed the decision and asked for technical evidence.", sv: "Polisen välkomnade beslutet och bad om tekniska bevis." } },
              { label: { en: "A cheaper offer", sv: "Ett billigare erbjudande" }, text: { en: "A message on the leak site offers {{org.shortName}} a lower price, valid for 24 hours only. {{person.ceo.name}} asks whether a discount changes anything, and wants an answer tonight.", sv: "Ett meddelande på läcksajten erbjuder {{org.shortName}} ett lägre pris, som bara gäller i 24 timmar. {{person.ceo.name}} frågar om en rabatt ändrar något, och vill ha svar i kväll." }, fact: { en: "The attacker has offered a lower price for a limited time.", sv: "Angriparen har erbjudit ett lägre pris under en begränsad tid." }, reopen: true },
              { label: { en: "The board is split", sv: "Styrelsen är splittrad" }, text: { en: "At the evening call, two board members back the decision and one asks why the company would not at least prepare to pay. The chair wants the reasoning in writing by morning.", sv: "Vid kvällens möte stöder två ledamöter beslutet, medan en undrar varför företaget inte åtminstone förbereder en betalning. Ordföranden vill ha resonemanget skriftligt till i morgon bitti." }, fact: { en: "The board is split and wants the reasoning in writing.", sv: "Styrelsen är splittrad och vill ha resonemanget skriftligt." } }
            ] },
            { id: "i3", when: { chosen: "A" }, title: { en: "The negotiator's first day", sv: "Förhandlarens första dag" }, outcomes: [
              { label: { en: "A deletion certificate", sv: "Ett raderingsintyg" }, text: { en: "The negotiator reports that the attacker offers a “deletion certificate” as part of any deal. Several in the room find that reassuring; the negotiator does not.", sv: "Förhandlaren berättar att angriparen erbjuder ett ”raderingsintyg” som del av en uppgörelse. Flera i rummet tycker att det låter lugnande; förhandlaren gör det inte." }, fact: { en: "The attacker has offered a deletion certificate as part of a deal.", sv: "Angriparen har erbjudit ett raderingsintyg som del av en uppgörelse." } },
              { label: { en: "The negotiator's fee", sv: "Förhandlarens arvode" }, text: { en: "Legal reads the terms: the negotiator is paid a share of any reduction in the price. Legal asks whether that gives them a reason to steer you towards paying.", sv: "Juristen läser villkoren: förhandlaren får en andel av den prissänkning som uppnås. Juristen frågar om det ger förhandlaren ett skäl att styra er mot en betalning." }, fact: { en: "The negotiator's fee depends on the size of any price reduction.", sv: "Förhandlarens arvode beror på storleken på en eventuell prissänkning." }, reopen: true },
              { label: { en: "A pause as goodwill", sv: "En paus som välvilja" }, text: { en: "The attacker agrees to pause the countdown for 48 hours “as goodwill” while talks continue. The room breathes out for the first time in a day.", sv: "Angriparen går med på att pausa nedräkningen i 48 timmar ”som en gest” medan samtalen pågår. Rummet andas ut för första gången på ett dygn." }, fact: { en: "The attacker paused the leak countdown for 48 hours.", sv: "Angriparen pausade nedräkningen till läckan i 48 timmar." } }
            ] },
            { id: "i4", when: { chosen: "A" }, title: { en: "Talking without paying", sv: "Att prata utan att betala" }, outcomes: [
              { label: { en: "A file index", sv: "Ett filindex" }, text: { en: "Asked for proof, the attacker sends an index of the stolen files: a huge, unsorted list that will take days to match against your own records.", sv: "När angriparen ombeds visa bevis skickar de ett index över de stulna filerna: en enorm, osorterad lista som tar dagar att stämma av mot era egna register." }, fact: { en: "The attacker's file index arrived and will take days to analyse.", sv: "Angriparens filindex har kommit och tar dagar att analysera." } },
              { label: { en: "The chair wants every word", sv: "Ordföranden vill se varje ord" }, text: { en: "The chair of the board asks to approve every message the negotiator sends. Each reply now waits hours for the chair.", sv: "Styrelseordföranden vill godkänna varje meddelande som förhandlaren skickar. Varje svar väntar nu i timmar på ordföranden." }, fact: { en: "The chair of the board must approve every message to the attacker.", sv: "Styrelseordföranden måste godkänna varje meddelande till angriparen." }, reopen: true },
              { label: { en: "A reporter asks", sv: "En reporter frågar" }, text: { en: "A reporter asks whether {{org.shortName}} is negotiating with the group, citing “a source”.", sv: "En reporter frågar om {{org.shortName}} förhandlar med gruppen, med hänvisning till ”en källa”." }, fact: { en: "A reporter has asked whether you are negotiating.", sv: "En reporter har frågat om ni förhandlar." }, meters: { media: 1 } }
            ] },
            { id: "i5", when: { chosen: "B" }, title: { en: "The statement is out", sv: "Uttalandet är ute" }, outcomes: [
              { label: { en: "Support from customers", sv: "Stöd från kunderna" }, text: { en: "Your statement is shared widely, and several customers reply with messages of support. Comms calls it the best hour of the incident so far.", sv: "Ert uttalande delas flitigt, och flera kunder svarar med stödjande meddelanden. Kommunikationsansvarig kallar det incidentens bästa timme hittills." }, fact: { en: "Your public statement drew supportive replies from customers.", sv: "Ert offentliga uttalande fick stödjande svar från kunder." }, meters: { trust: 1 } },
              { label: { en: "Half a quote", sv: "Ett halvt citat" }, text: { en: "A news site reports that {{org.shortName}} “refuses to protect customer data”, quoting only half of your statement.", sv: "En nyhetssajt skriver att {{org.shortName}} ”vägrar skydda kunddata”, och citerar bara halva ert uttalande." }, fact: { en: "A news site has reported your statement as refusing to protect data.", sv: "En nyhetssajt har återgett ert uttalande som en vägran att skydda data." }, meters: { media: 1 } },
              { label: { en: "The negotiator stands down", sv: "Förhandlaren kliver av" }, text: { en: "{{supplier.insurer}} confirms that it will not appoint a negotiator, and notes that any later change of mind will mean starting from scratch.", sv: "{{supplier.insurer}} bekräftar att de inte utser någon förhandlare, och påpekar att om ni ändrar er senare får ni börja från början." }, fact: { en: "The insurer has stood down its negotiator.", sv: "Försäkringsbolaget har avbokat sin förhandlare." }, reopen: true }
            ] },
            { id: "i6", when: { chosen: "B" }, title: { en: "No contact", sv: "Ingen kontakt" }, outcomes: [
              { label: { en: "A private approach", sv: "En privat kontakt" }, text: { en: "The attacker tries another route: an email reaches a board member's private address, offering “a private conversation” away from management.", sv: "Angriparen prövar en annan väg: ett mejl når en styrelseledamots privata adress och erbjuder ”ett privat samtal” vid sidan av ledningen." }, fact: { en: "The attacker has contacted a board member privately, offering talks.", sv: "Angriparen har kontaktat en styrelseledamot privat och erbjudit samtal." }, reopen: true },
              { label: { en: "Others who refused", sv: "Andra som vägrade" }, text: { en: "Two other companies hit by the same group get in touch: they refused too, and offer to share what they learned.", sv: "Två andra företag som drabbats av samma grupp hör av sig: de vägrade också, och erbjuder sig att dela med sig av vad de lärt sig." }, fact: { en: "Two other victims of the group have offered to share their experience.", sv: "Två andra offer för gruppen har erbjudit sig att dela sina erfarenheter." } },
              { label: { en: "Decision or reflex?", sv: "Beslut eller reflex?" }, text: { en: "Late in the evening, {{person.ceo.firstName}} asks privately whether refusing was a decision or a reflex, and whether anyone wrote down the reasoning.", sv: "Sent på kvällen frågar {{person.ceo.firstName}} i förtroende om vägran var ett beslut eller en reflex, och om någon skrev ner resonemanget." }, fact: { en: "The CEO has privately asked for the reasoning behind refusing.", sv: "Vd har i förtroende bett om resonemanget bakom vägran." } }
            ] },
            { id: "i7", when: { chosen: "C" }, title: { en: "Preparing the money", sv: "Pengarna förbereds" }, outcomes: [
              { label: { en: "A test payment", sv: "En testbetalning" }, text: { en: "Someone suggests a small test payment to prove the channel works. Finance asks who may approve sending any money at all before the main decision.", sv: "Någon föreslår en liten testbetalning för att visa att kanalen fungerar. Ekonomi frågar vem som får godkänna att några pengar alls skickas före huvudbeslutet." }, fact: { en: "A small test payment has been proposed before any decision to pay.", sv: "En liten testbetalning har föreslagits innan något beslut om betalning." } },
              { label: { en: "A slow key", sv: "En långsam nyckel" }, text: { en: "The response team tests the attacker's sample decryptor. It works, but they estimate that running it across every server would take more than a week.", sv: "Incidentteamet testar angriparens dekrypteringsprov. Det fungerar, men de bedömer att det skulle ta mer än en vecka att köra det på alla servrar." }, fact: { en: "The response team estimates decryption would take more than a week.", sv: "Incidentteamet bedömer att dekrypteringen skulle ta mer än en vecka." }, reopen: true },
              { label: { en: "It goes in the accounts", sv: "Det hamnar i bokslutet" }, text: { en: "Finance asks the auditor how a ransom would be booked. The answer: any payment must be disclosed in the annual accounts.", sv: "Ekonomi frågar revisorn hur en lösensumma skulle bokföras. Svaret: en betalning måste redovisas i årsredovisningen." }, fact: { en: "The auditor says any ransom paid must be disclosed in the accounts.", sv: "Revisorn säger att en betald lösensumma måste redovisas i bokslutet." } }
            ] },
            { id: "i8", when: { chosen: "C" }, title: { en: "Ready if needed", sv: "Redo om det behövs" }, outcomes: [
              { label: { en: "The board takes the call", sv: "Styrelsen tar beslutet" }, text: { en: "The chair says the board, not management, will make any final decision to pay, and asks for everything in writing by morning.", sv: "Ordföranden säger att det är styrelsen, inte ledningen, som fattar ett slutligt beslut om betalning, och vill ha allt skriftligt till i morgon bitti." }, fact: { en: "The board has reserved any final decision on payment for itself.", sv: "Styrelsen har förbehållit sig ett slutligt beslut om betalning." } },
              { label: { en: "The cover has a cap", sv: "Ersättningen har ett tak" }, text: { en: "{{supplier.insurer}} confirms that the policy's extortion cover is capped well below the demanded price. Most of any payment would come from the company itself.", sv: "{{supplier.insurer}} bekräftar att försäkringens skydd vid utpressning har ett tak långt under det begärda beloppet. Det mesta av en betalning skulle komma från företaget självt." }, fact: { en: "Insurance would cover only part of any ransom payment.", sv: "Försäkringen skulle bara täcka en del av en eventuell lösensumma." }, reopen: true },
              { label: { en: "The police ask you to hold", sv: "Polisen ber er vänta" }, text: { en: "The cyber unit at {{reg.police}} asks you to hold any payment for 48 hours. They are working on something and cannot say more.", sv: "It-brottsenheten hos {{reg.police}} ber er vänta med en eventuell betalning i 48 timmar. De arbetar med något och kan inte säga mer." }, fact: { en: "The police asked you to hold any payment for 48 hours.", sv: "Polisen har bett er vänta med en eventuell betalning i 48 timmar." } }
            ] }
          ],
          discussionMinutes: 10
        },
        facilitator: {
          notes: { en: "Keep the discussion on decision principles, not morality. Many organisations discover here that no payment policy exists.", sv: "Håll diskussionen på beslutsprinciper, inte moral. Många organisationer upptäcker här att det saknas en policy för betalning." },
          expected: { en: "A documented position on contact and payment, owned by the CEO and supported by legal and the insurer.", sv: "Ett dokumenterat ställningstagande om kontakt och betalning, ägt av vd och förankrat hos juridik och försäkringsbolaget." },
          hints: [
            { en: "Ask: what would you need to believe for paying to be the right choice?", sv: "Fråga: vad skulle ni behöva tro för att en betalning ska vara rätt val?" },
            { en: "Ask: does the board expect to decide this, or to be informed?", sv: "Fråga: förväntar sig styrelsen att fatta beslutet eller att bli informerad?" }
          ]
        }
      },

      // ---------------------------------------------------------------------------------------- p6
      {
        id: "p6",
        priority: 2,
        clock: 2280,
        title: { en: "Monday morning, no matter what", sv: "Måndag morgon, oavsett vad" },
        twist: { en: "The attacker still has a way in.", sv: "Angriparen har fortfarande en väg in." },
        twistKind: "scope",
        reconsider: { decision: "d3", pressure: { en: "The attacker is still inside. If you reset broadly, you broke payroll and the warehouse scanners without stopping them. If you held back, they are using the accounts you left alone.", sv: "Angriparen är fortfarande kvar. Om ni bytte brett slog ni ut lönekopplingen och lagrets skannrar utan att stoppa dem. Om ni avvaktade använder de nu kontona ni lät vara." } },
        assumptionChallenged: { en: "Once the VPN is closed and passwords are reset, the attacker is out.", sv: "När VPN:en är stängd och lösenorden bytta är angriparen ute." },
        reveals: ["hf-persistence"],
        narrative: {
          en: "Sunday, {{time.T+2280|clock}}. After two days of work, rebuilt servers for {{org.service.primary|lcfirst}} are ready for testing.\n\n{{person.ceo.firstName}} wants the warehouse running at 06:00 on Monday: {{num.trucksMonday}} deliveries are booked and two large customers have threatened penalties. The technical team is less certain that the rebuilt environment is clean.",
          sv: "Söndag, klockan {{time.T+2280|clock}}. Efter två dagars arbete är återuppbyggda servrar för {{org.service.primary|lcfirst}} klara för test.\n\n{{person.ceo.firstName}} vill ha lagret igång klockan 06 på måndag: {{num.trucksMonday}} leveranser är bokade och två stora kunder har hotat med vite. Det tekniska teamet är mindre säkert på att den återuppbyggda miljön är ren."
        },
        injects: [
          {
            id: "i6-1", at: 2280, type: "forensicFinding", source: "forensics",
            severity: "critical", reliability: "confirmed", visibility: "public",
            reveals: ["hf-persistence"],
            headline: { en: "Persistence on {{asset.domainController}}", sv: "Persistens på {{asset.domainController}}" },
            content: {
              en: "A scheduled task on {{asset.domainController}} recreates a service account called {{asset.serviceAccount}} every night at 02:00 and adds it to the administrators group. It was created on {{time.T-5600|datetime}} and survived the password resets.",
              sv: "En schemalagd aktivitet på {{asset.domainController}} återskapar ett tjänstekonto som heter {{asset.serviceAccount}} varje natt klockan 02 och lägger till det i administratörsgruppen. Den skapades {{time.T-5600|datetime}} och överlevde lösenordsbytena."
            },
            tests: ["lo5"]
          },
          {
            id: "i6-2", at: 2300, type: "executiveMessage", source: "person.ceo",
            severity: "high", reliability: "confirmed", visibility: "public",
            content: {
              en: "“I have promised our biggest customers we will deliver on Monday. Tell me what it takes to make that happen — not why it can't.”",
              sv: "”Jag har lovat våra största kunder att vi levererar på måndag. Säg vad som krävs för att det ska gå – inte varför det inte går.”"
            },
            tests: ["lo4", "lo5"]
          },
          {
            id: "i6-3", at: 2320, type: "impactReport", source: "person.serviceOwner", fallbackRole: "itOps",
            severity: "medium", reliability: "confirmed", visibility: "public", optional: true,
            content: {
              en: "Manual fallback: the warehouse can run on printed pick lists at about 35% of normal capacity for at most three days, if 20 extra staff are brought in.",
              sv: "Manuell reservrutin: lagret kan köras med utskrivna plocklistor på ungefär 35 procent av normal kapacitet i högst tre dagar, om 20 extra personer tas in."
            },
            tests: ["lo5"]
          },
          {
            id: "i6-4", at: 2340, type: "supplierNotice", source: "supplier", pressure: "suppliers",
            severity: "medium", reliability: "confirmed", visibility: "public", optional: true,
            content: {
              en: "Your transport partner: “Without electronic booking we cannot guarantee Monday slots. We need your decision by 18:00 today.”",
              sv: "Er transportpartner: ”Utan elektronisk bokning kan vi inte garantera måndagens tider. Vi behöver ert besked senast klockan 18 i dag.”"
            },
            tests: ["lo5"]
          },
          {
            id: "i6-negotiator", at: 2290, type: "chat", source: "attacker", branchOnly: true,
            severity: "high", reliability: "unverified", visibility: "public",
            content: {
              en: "Message relayed by the negotiator: “We see you are rebuilding. We still have access. Pay and we will tell you how we got in.”",
              sv: "Meddelande som förhandlaren vidarebefordrar: ”Vi ser att ni bygger om. Vi har fortfarande åtkomst. Betala så berättar vi hur vi kom in.”"
            },
            tests: ["lo3"]
          }
        ],
        branches: [
          {
            when: { decision: "d5", option: "A" },
            addInjects: ["i6-negotiator"],
            narrativeAppend: { en: "The negotiation channel has produced its first reply.", sv: "Förhandlingskanalen har gett sitt första svar." }
          }
        ],
        charts: [
          {
            id: "c6-deps", type: "dependency",
            title: { en: "What {{org.shortName}}'s services depend on", sv: "Vad tjänsterna hos {{org.shortName}} är beroende av" },
            caption: { en: "Services that depend on identity cannot be trusted until it has been rebuilt.", sv: "Tjänster som är beroende av identitetsmiljön går inte att lita på förrän den har byggts om." },
            data: dependencies
          }
        ],
        questions: {
          technical: [
            { text: { en: "How do you verify that identity is clean before you trust rebuilt systems that depend on it?", sv: "Hur verifierar ni att identitetsmiljön är ren innan ni litar på återuppbyggda system som är beroende av den?" }, roles: ["ciso", "itOps"] },
            { text: { en: "What is the minimum safe configuration to run {{org.service.primary|lcfirst}} on Monday, if at all?", sv: "Vilken är den minsta säkra konfigurationen för att köra {{org.service.primary|lcfirst}} på måndag, om alls?" }, roles: ["itOps", "serviceOwner"] },
            { text: { en: "Your credential resets did not remove this persistence. What does that say about the decision you made on Friday night?", sv: "Era lösenordsbyten tog inte bort persistensen. Vad säger det om beslutet ni fattade i fredags kväll?" }, roles: ["ciso", "socLead"], revisits: "d3" }
          ],
          executive: [
            { text: { en: "Who owns the risk if you restart on Monday and the attacker comes back?", sv: "Vem äger risken om ni startar på måndag och angriparen kommer tillbaka?" }, roles: ["ceo", "ciso"] },
            { text: { en: "What do you tell the two customers threatening penalties?", sv: "Vad säger ni till de två kunderna som hotar med vite?" }, roles: ["ceo", "comms"] },
            { text: { en: "Does the recovery strategy you chose on Friday still hold now that identity is compromised?", sv: "Håller återställningsstrategin ni valde i fredags fortfarande nu när identitetsmiljön är komprometterad?" }, roles: ["ceo", "incidentCommander"], revisits: "d2" }
          ]
        },
        challenges: [
          { text: { en: "Rebuilding {{env.directory}} properly is estimated to take {{num.identityRebuildHours}} hours.", sv: "En ordentlig återuppbyggnad av {{env.directory}} beräknas ta {{num.identityRebuildHours}} timmar." } }
        ],
        decision: {
          id: "d6",
          question: { en: "Do you restart the warehouse systems on Monday?", sv: "Startar ni lagrets system på måndag?" },
          authority: "ceo",
          options: [
            { key: "A", text: { en: "Restart {{org.service.primary|lcfirst}} on Monday at 06:00 in a closely monitored segment.", sv: "Starta {{org.service.primary|lcfirst}} på måndag klockan 06 i ett noga övervakat segment." },
              pushback: [
                { title: { en: "A window, not a wall", sv: "Ett fönster, inte en mur" }, text: { en: "The SOC points out that the monitored segment still signs users in against the same directory where the scheduled task was found. The account will be recreated again tonight. When it appears, what exactly will the people watching the segment do, and can they do it before the warehouse opens?", sv: "SOC påpekar att det övervakade segmentet fortfarande loggar in användare mot samma katalogtjänst där den schemalagda aktiviteten hittades. Kontot återskapas igen i natt. När det dyker upp, vad gör de som bevakar segmentet, och hinner de göra det innan lagret öppnar?" } },
                { title: { en: "Nobody will sign", sv: "Ingen vill skriva under" }, text: { en: "The CISO refuses to sign the risk acceptance for the restart and says it must carry the CEO's name. The incident commander agrees. The restart is set for Monday morning and the signature line is still empty. Who signs, by name, before the first truck is loaded?", sv: "Informationssäkerhetschefen vägrar skriva under riskacceptansen för starten och säger att den måste bära vd:s namn. Incidentledaren håller med. Starten är satt till måndag morgon och raden för underskrift är fortfarande tom. Vem skriver under, med namn, innan första lastbilen lastas?" } },
                { title: { en: "The insurer's warning", sv: "Försäkringsbolagets varning" }, text: { en: "{{supplier.insurer}} writes that restarting on a directory with known, unremoved persistence may be treated as negligence, and a second encryption might not be covered. The deliveries are worth a lot; a second outage could cost far more. Are you prepared to carry that loss yourselves?", sv: "{{supplier.insurer}} skriver att en start ovanpå en katalogtjänst med känd persistens som inte tagits bort kan bedömas som oaktsamhet, och att en andra kryptering kanske inte ersätts. Leveranserna är värda mycket; ett andra avbrott kan kosta betydligt mer. Är ni beredda att bära den förlusten själva?" } }
              ]
            },
            { key: "B", text: { en: "Delay until identity has been rebuilt, about {{num.identityRebuildHours}} hours.", sv: "Vänta tills identitetsmiljön är återuppbyggd, ungefär {{num.identityRebuildHours}} timmar." },
              pushback: [
                { title: { en: "The penalties arrive", sv: "Vitena kommer" }, text: { en: "Both customers who threatened penalties send formal notices tonight, and one has already booked a competitor for the rest of the month. Every hour of the rebuild now has a price you can read. Does waiting the full time still look right?", sv: "Båda kunderna som hotade med vite skickar formella krav i kväll, och den ena har redan bokat en konkurrent resten av månaden. Varje timme av ombyggnaden har nu ett pris ni kan läsa. Ser det fortfarande rätt ut att vänta hela tiden?" } },
                { title: { en: "The estimate slips", sv: "Uppskattningen glider" }, text: { en: "IT operations has just found two more systems that trust the old directory and must be rebuilt with it. “About {{num.identityRebuildHours}} hours” is now “maybe twice that”. Do you set a hard deadline for the rebuild, or wait however long it takes?", sv: "IT-driften har just hittat ytterligare två system som litar på den gamla katalogtjänsten och måste byggas om med den. ”Ungefär {{num.identityRebuildHours}} timmar” har blivit ”kanske det dubbla”. Sätter ni en hård tidsgräns för ombyggnaden, eller väntar ni så länge det tar?" } },
                { title: { en: "The slots go to someone else", sv: "Tiderna går till någon annan" }, text: { en: "Your transport partner needs an answer this evening. If you cannot book electronically on Monday, they will release your slots for the whole week to other customers. Delaying the restart may cost you the trucks even after the systems are back. Do you give up the week?", sv: "Er transportpartner behöver besked i kväll. Om ni inte kan boka elektroniskt på måndag släpper de era tider för hela veckan till andra kunder. Att vänta med starten kan kosta er lastbilarna även när systemen är tillbaka. Ger ni upp veckan?" } }
              ]
            },
            { key: "C", text: { en: "Run on manual pick lists on Monday and restore in stages from Tuesday.", sv: "Kör med manuella plocklistor på måndag och återställ stegvis från tisdag." },
              pushback: [
                { title: { en: "Eight people, not twenty", sv: "Åtta personer, inte tjugo" }, text: { en: "The manual fallback needs twenty extra staff. The staffing agency can send eight by Monday morning. With fewer hands, a third of normal capacity becomes much less. Which customers get their deliveries, and who tells the others?", sv: "Den manuella reservrutinen kräver tjugo extra personer. Bemanningsföretaget kan skicka åtta till måndag morgon. Med färre händer blir en tredjedel av normal kapacitet betydligt mindre. Vilka kunder får sina leveranser, och vem berättar för de andra?" } },
                { title: { en: "Printed from where?", sv: "Utskrivna varifrån?" }, text: { en: "The pick lists need Monday's order data, and that data lives in the systems you are not restarting. Someone suggests printing them from the rebuilt server “just this once”. Is a one-off connection really different from a restart?", sv: "Plocklistorna kräver måndagens orderdata, och den finns i systemen ni inte startar. Någon föreslår att skriva ut dem från den återuppbyggda servern ”bara den här gången”. Är en tillfällig anslutning verkligen något annat än en start?" } },
                { title: { en: "Customers want a date", sv: "Kunderna vill ha ett datum" }, text: { en: "The two customers threatening penalties say manual operation is not what they signed for, and want a firm date for full service. “In stages from Tuesday” is not a date. What do you promise them, and who makes that promise?", sv: "De två kunderna som hotar med vite säger att manuell drift inte är vad de har skrivit avtal om, och vill ha ett fast datum för full drift. ”Stegvis från tisdag” är inget datum. Vad lovar ni dem, och vem står för det löftet?" } }
              ]
            }
          ],
          knowns: [
            { en: "The attacker can recreate an administrator account every night.", sv: "Angriparen kan återskapa ett administratörskonto varje natt." },
            { en: "{{num.trucksMonday}} deliveries are booked for Monday.", sv: "{{num.trucksMonday}} leveranser är bokade till måndag." }
          ],
          uncertainties: [
            { en: "Whether other persistence exists that has not yet been found.", sv: "Om det finns annan persistens som ännu inte hittats." },
            { en: "How long customers will accept manual operations.", sv: "Hur länge kunderna accepterar manuell drift." }
          ],
          tradeoffs: {
            operational: { en: "Delay costs deliveries and penalties; manual operation runs at a third of capacity.", sv: "En försening kostar leveranser och viten; manuell drift ger en tredjedel av kapaciteten." },
            security: { en: "Restarting on a compromised identity system can mean a second encryption.", sv: "Att starta ovanpå en komprometterad identitetsmiljö kan innebära en andra kryptering." },
            legal: { en: "Customer contracts may allow force majeure — or may not.", sv: "Kundavtalen kan medge force majeure – eller inte." },
            reputational: { en: "A second outage would be far worse than a planned delay.", sv: "Ett andra avbrott vore betydligt värre än en planerad försening." }
          },
          evaluation: [
            { en: "Names an owner for the residual risk of restarting", sv: "Utser en ägare för den kvarstående risken med att starta" },
            { en: "Uses manual fallbacks to buy time instead of trading away security", sv: "Använder manuella reservrutiner för att vinna tid i stället för att ge avkall på säkerheten" }
          ],
          interrupts: [
            { id: "i1", when: { chosen: "A" }, title: { en: "Open at 06:00", sv: "Igång klockan 06" }, outcomes: [
              { label: { en: "The trucks roll", sv: "Lastbilarna rullar" }, text: { en: "The first deliveries leave on time on Monday morning. {{person.ceo.firstName}} forwards a thank-you from one of the customers who had threatened penalties.", sv: "De första leveranserna går i tid på måndagsmorgonen. {{person.ceo.firstName}} vidarebefordrar ett tack från en av kunderna som hade hotat med vite." }, fact: { en: "The first Monday deliveries left on time.", sv: "Måndagens första leveranser gick i tid." }, meters: { trust: 1 } },
              { label: { en: "The account is back", sv: "Kontot är tillbaka" }, text: { en: "Overnight, the recreated administrator account signs in to a system inside the monitored segment. The SOC recommends stopping the restart before the warehouse opens.", sv: "Under natten loggar det återskapade administratörskontot in på ett system i det övervakade segmentet. SOC rekommenderar att starten stoppas innan lagret öppnar." }, fact: { en: "The recreated administrator account signed in inside the restart segment overnight.", sv: "Det återskapade administratörskontot loggade in i startsegmentet under natten." }, reopen: true },
              { label: { en: "Unexplained traffic", sv: "Oförklarad trafik" }, text: { en: "Monitoring flags outbound connections from the segment to an address nobody recognises. It may be a scanner vendor's update service, or it may not; checking will take hours.", sv: "Övervakningen flaggar utgående anslutningar från segmentet till en adress som ingen känner igen. Det kan vara en skannerleverantörs uppdateringstjänst, eller inte; kontrollen tar timmar." }, fact: { en: "Unexplained outbound traffic from the restart segment is still being checked.", sv: "Oförklarad utgående trafik från startsegmentet håller fortfarande på att kontrolleras." } }
            ] },
            { id: "i2", when: { notChosen: "A" }, title: { en: "No full restart on Monday", sv: "Ingen full start på måndag" }, outcomes: [
              { label: { en: "One customer waits", sv: "En kund väntar" }, text: { en: "One of the two customers threatening penalties agrees to hold off for a week, saying a clear plan matters more to them than a rushed one.", sv: "En av de två kunderna som hotat med vite går med på att vänta en vecka, och säger att en tydlig plan betyder mer för dem än en forcerad." }, fact: { en: "One of the two customers has put its penalty claim on hold.", sv: "En av de två kunderna har lagt sitt vitesanspråk på is." } },
              { label: { en: "The CEO promised Monday", sv: "Vd har lovat måndag" }, text: { en: "It turns out {{person.ceo.name}} had already told both large customers that deliveries would run on Monday. They now ask which promise to believe.", sv: "Det visar sig att {{person.ceo.name}} redan hade sagt till båda de stora kunderna att leveranserna går på måndag. Nu frågar de vilket löfte de ska tro på." }, fact: { en: "The CEO had promised both large customers deliveries on Monday.", sv: "Vd hade lovat båda de stora kunderna leveranser på måndag." }, reopen: true, meters: { trust: -1 } },
              { label: { en: "Slots until noon", sv: "Tiderna hålls till lunch" }, text: { en: "The transport partner offers to hold Monday's slots until noon, then release them to others. Nobody is sure whether that buys you anything.", sv: "Transportpartnern erbjuder sig att hålla måndagens tider till lunch och sedan släppa dem till andra. Ingen vet säkert om det ger er något." }, fact: { en: "The transport partner is holding Monday's slots only until noon.", sv: "Transportpartnern håller måndagens tider bara till lunch." } }
            ] },
            { id: "i3", when: { chosen: "A" }, title: { en: "Cleaning before opening", sv: "Städning före öppning" }, outcomes: [
              { label: { en: "The task is gone", sv: "Aktiviteten är borta" }, text: { en: "IT deletes the scheduled task on {{asset.domainController}} before the restart. On the first night afterwards, no account is recreated.", sv: "IT tar bort den schemalagda aktiviteten på {{asset.domainController}} före starten. Första natten därefter återskapas inget konto." }, fact: { en: "No account was recreated on the first night after the task was deleted.", sv: "Inget konto återskapades första natten efter att aktiviteten togs bort." } },
              { label: { en: "The hunt pauses", sv: "Jakten pausas" }, text: { en: "The SOC can only staff the monitored segment overnight by pulling the analyst who was hunting for other persistence.", sv: "SOC kan bara bemanna det övervakade segmentet i natt genom att ta analytikern som letade efter annan persistens." }, fact: { en: "The hunt for other persistence paused to staff the monitoring.", sv: "Sökandet efter annan persistens pausades för att bemanna övervakningen." }, reopen: true },
              { label: { en: "A second task", sv: "En andra aktivitet" }, text: { en: "While cleaning up, IT finds another scheduled task with a similar name on a different server. It may belong to a legitimate tool, or not; nobody can tell before morning.", sv: "Under städningen hittar IT ytterligare en schemalagd aktivitet med liknande namn på en annan server. Den kan höra till ett legitimt verktyg, eller inte; ingen kan avgöra det före morgonen." }, fact: { en: "A second scheduled task was found; its purpose is still unknown.", sv: "En andra schemalagd aktivitet har hittats; dess syfte är fortfarande okänt." } }
            ] },
            { id: "i4", when: { chosen: "A" }, title: { en: "Monday deliveries", sv: "Måndagens leveranser" }, outcomes: [
              { label: { en: "Slots confirmed", sv: "Tiderna bekräftade" }, text: { en: "Hearing about the restart, the transport partner confirms every booked slot for Monday.", sv: "När transportpartnern hör om starten bekräftar de alla bokade tider på måndag." }, fact: { en: "The transport partner has confirmed Monday's slots.", sv: "Transportpartnern har bekräftat måndagens tider." } },
              { label: { en: "The scanners must enrol", sv: "Skannrarna måste registreras" }, text: { en: "The warehouse scanners were reset during the outage and must enrol again against the directory, the one that has not been rebuilt.", sv: "Lagrets skannrar nollställdes under avbrottet och måste registreras på nytt mot katalogtjänsten, den som inte är återuppbyggd." }, fact: { en: "The scanners must enrol against the old directory to work on Monday.", sv: "Skannrarna måste registreras mot den gamla katalogtjänsten för att fungera på måndag." }, reopen: true },
              { label: { en: "Is it safe to log in?", sv: "Är det säkert att logga in?" }, text: { en: "Warehouse staff have heard rumours that the hackers are still inside, and ask their supervisor whether it is safe to log in on Monday.", sv: "Lagerpersonalen har hört rykten om att hackarna fortfarande är kvar, och frågar sin arbetsledare om det är säkert att logga in på måndag." }, fact: { en: "Warehouse staff have asked whether it is safe to use the systems.", sv: "Lagerpersonalen har frågat om det är säkert att använda systemen." } }
            ] },
            { id: "i5", when: { chosen: "B" }, title: { en: "Rebuilding identity", sv: "Identiteten byggs om" }, outcomes: [
              { label: { en: "A good first day", sv: "En bra första dag" }, text: { en: "The first day of the identity rebuild goes better than planned. IT says the estimate may even come down.", sv: "Den första dagen av ombyggnaden av identitetsmiljön går bättre än planerat. IT säger att uppskattningen till och med kan krympa." }, fact: { en: "The first day of the identity rebuild went better than planned.", sv: "Den första dagen av ombyggnaden gick bättre än planerat." } },
              { label: { en: "Everyone enrols in person", sv: "Alla registreras på plats" }, text: { en: "The new directory means every employee needs a new account and new MFA, enrolled in person with ID. HR asks who will run that for the whole company.", sv: "Den nya katalogtjänsten innebär att varje medarbetare behöver ett nytt konto och ny MFA, registrerat på plats med legitimation. HR frågar vem som ska ordna det för hela företaget." }, fact: { en: "Every employee must enrol in person for the new directory.", sv: "Varje medarbetare måste registreras på plats i den nya katalogtjänsten." } },
              { label: { en: "A customer wants to inspect", sv: "En kund vill granska" }, text: { en: "Your largest customer asks to send its own security team to review the rebuild before it reconnects its systems to yours.", sv: "Er största kund vill skicka sitt eget säkerhetsteam för att granska ombyggnaden innan de kopplar upp sina system mot era igen." }, fact: { en: "Your largest customer wants to review the rebuild before reconnecting.", sv: "Er största kund vill granska ombyggnaden innan de kopplar upp sig igen." }, reopen: true }
            ] },
            { id: "i6", when: { chosen: "B" }, title: { en: "The warehouse waits", sv: "Lagret väntar" }, outcomes: [
              { label: { en: "Idle hands", sv: "Sysslolösa händer" }, text: { en: "Warehouse staff are on site with nothing to do. HR asks whether to send them home and on what pay, and the union representative wants an answer today.", sv: "Lagerpersonalen är på plats utan något att göra. HR frågar om de ska skickas hem och med vilken lön, och den fackliga representanten vill ha svar i dag." }, fact: { en: "Idle warehouse staff and the union want a decision on pay today.", sv: "Sysslolös lagerpersonal och facket vill ha besked om lönen i dag." } },
              { label: { en: "A competitor calls", sv: "En konkurrent ringer" }, text: { en: "Sales hears that a competitor is calling your customers, offering spare capacity “while {{org.shortName}} is down”.", sv: "Säljavdelningen hör att en konkurrent ringer era kunder och erbjuder ledig kapacitet ”medan {{org.shortName}} ligger nere”." }, fact: { en: "A competitor is approaching your customers during the outage.", sv: "En konkurrent uppvaktar era kunder under avbrottet." }, reopen: true },
              { label: { en: "The CEO stands with it", sv: "Vd står bakom" }, text: { en: "After a night's thought, {{person.ceo.firstName}} backs the delay, and asks the CISO to stand beside them when customers are told.", sv: "Efter en natts betänketid ställer sig {{person.ceo.firstName}} bakom förseningen, och ber informationssäkerhetschefen stå bredvid när kunderna får beskedet." }, fact: { en: "The CEO backs the delay and wants the CISO present with customers.", sv: "Vd står bakom förseningen och vill ha med informationssäkerhetschefen inför kunderna." } }
            ] },
            { id: "i7", when: { chosen: "C" }, title: { en: "Picking on paper", sv: "Plock på papper" }, outcomes: [
              { label: { en: "Better than expected", sv: "Bättre än väntat" }, text: { en: "The first hour of manual picking goes surprisingly well: experienced pickers know the shelves by heart, and output is close to half of normal.", sv: "Den första timmen med manuellt plock går förvånansvärt bra: erfarna plockare kan hyllorna utantill, och takten är nära hälften av den normala." }, fact: { en: "The first hour of manual picking ran at close to half of normal.", sv: "Den första timmen med manuellt plock gick i nästan halv normaltakt." } },
              { label: { en: "Wrong items", sv: "Fel varor" }, text: { en: "By midday, two customers report wrong items in their deliveries. Without scanners, nothing checks the goods at the dock.", sv: "Vid lunch rapporterar två kunder att de fått fel varor. Utan skannrar kontrollerar ingenting godset vid lastkajen." }, fact: { en: "Manual picking has caused wrong items to be shipped.", sv: "Det manuella plocket har lett till att fel varor skickats." }, meters: { trust: -1 } },
              { label: { en: "All or nothing", sv: "Allt eller inget" }, text: { en: "Most customers accept manual deliveries, but one refuses partial loads and asks you to hold everything until full service is back.", sv: "De flesta kunder godtar manuella leveranser, men en vägrar ta emot dellaster och ber er hålla inne allt tills full drift är tillbaka." }, fact: { en: "One customer refuses partial deliveries until full service returns.", sv: "En kund vägrar dellaster tills full drift är tillbaka." }, reopen: true }
            ] },
            { id: "i8", when: { chosen: "C" }, title: { en: "Tuesday in stages", sv: "Tisdag i etapper" }, outcomes: [
              { label: { en: "A model plan", sv: "En mönsterplan" }, text: { en: "The staged plan for Tuesday is written up with a named owner for each step. {{supplier.insurer}} calls it a model of caution.", sv: "Den stegvisa planen för tisdag skrivs ner med en namngiven ansvarig för varje steg. {{supplier.insurer}} kallar den ett föredöme i försiktighet." }, fact: { en: "The insurer has praised the staged restore plan.", sv: "Försäkringsbolaget har berömt den stegvisa återställningsplanen." } },
              { label: { en: "Stage one needs sign-ins", sv: "Steg ett kräver inloggning" }, text: { en: "IT realises the first stage on Tuesday needs users to sign in, and identity will not be rebuilt by then. Stage one has to change or wait.", sv: "IT inser att det första steget på tisdag kräver att användarna loggar in, och identitetsmiljön är inte återuppbyggd till dess. Steg ett måste ändras eller vänta." }, fact: { en: "The first restore stage needs sign-ins before identity is rebuilt.", sv: "Det första återställningssteget kräver inloggning innan identiteten är ombyggd." }, reopen: true },
              { label: { en: "No more nights", sv: "Inga fler nätter" }, text: { en: "The staged restore means IT working through Monday night. Two key engineers say they cannot do another night without sleep.", sv: "Den stegvisa återställningen innebär att IT arbetar hela måndagsnatten. Två nyckeltekniker säger att de inte klarar en natt till utan sömn." }, fact: { en: "Two key engineers cannot work another night without rest.", sv: "Två nyckeltekniker klarar inte en natt till utan vila." } }
            ] }
          ],
          discussionMinutes: 10
        },
        facilitator: {
          notes: { en: "The CEO's pressure is legitimate; the question is who decides with what information. Avoid making the CEO the villain.", sv: "Vd:s tryck är legitimt; frågan är vem som beslutar och på vilket underlag. Undvik att göra vd till skurk." },
          expected: { en: "Persistence removed before restart; a staged recovery with a named risk owner; customers told what will and will not happen on Monday.", sv: "Persistensen tas bort före start; en stegvis återställning med en utsedd riskägare; kunderna får veta vad som händer och inte händer på måndag." },
          hints: [
            { en: "Ask: what would you need to see on Monday at 05:00 to be confident?", sv: "Fråga: vad skulle ni behöva se klockan 05 på måndag för att känna er trygga?" },
            { en: "Ask: is “partially open” an option?", sv: "Fråga: är ”delvis öppet” ett alternativ?" }
          ]
        }
      },

      // ---------------------------------------------------------------------------------------- p7
      {
        id: "p7",
        priority: 4,
        clock: 2700,
        title: { en: "Your customers are being targeted", sv: "Era kunder angrips" },
        twist: { en: "Stolen invoices are being used to defraud your customers.", sv: "Stulna fakturor används för att lura era kunder." },
        twistKind: "impact",
        assumptionChallenged: { en: "The harm is confined to {{org.shortName}}.", sv: "Skadan är begränsad till {{org.shortName}}." },
        narrative: {
          en: "Sunday {{time.T+2700|daypart}}, {{time.T+2700|clock}}. The incident spreads beyond your own walls.\n\nCustomers are forwarding emails that appear to come from {{org.shortName}}'s finance department, asking them to pay outstanding invoices to a new bank account. The emails look exactly like your real invoices, because they are built from them.",
          sv: "Söndag {{time.T+2700|daypart}}, klockan {{time.T+2700|clock}}. Incidenten sprider sig utanför era egna väggar.\n\nKunder vidarebefordrar mejl som ser ut att komma från ekonomiavdelningen på {{org.shortName}}, där de uppmanas att betala utestående fakturor till ett nytt bankkonto. Mejlen ser exakt ut som era riktiga fakturor, eftersom de är byggda av dem."
        },
        injects: [
          {
            id: "i7-1", at: 2700, type: "phishingEmail", source: "customer",
            severity: "high", reliability: "confirmed", visibility: "public",
            headline: { en: "Updated bank details", sv: "Nya bankuppgifter" },
            content: {
              en: "“Due to a change of bank, please pay all outstanding invoices to the account below. The attached invoice is a copy of your original.” The attachment is a genuine invoice from your system, sent from {{asset.lookalikeDomain}}.",
              sv: "”På grund av byte av bank ber vi er betala alla utestående fakturor till kontot nedan. Bifogad faktura är en kopia av originalet.” Bilagan är en äkta faktura från ert system, skickad från {{asset.lookalikeDomain}}."
            },
            meta: { from: "invoice@{{asset.lookalikeDomain}}", to: { en: "Accounts payable at a customer", sv: "Leverantörsreskontran hos en kund" }, subject: { en: "Updated bank details — please read", sv: "Nya bankuppgifter – läs detta" } },
            tests: ["lo3"]
          },
          {
            id: "i7-2", at: 2730, type: "customerComplaint", source: "customer", pressure: "customers",
            severity: "high", reliability: "confirmed", visibility: "public", optional: true,
            content: {
              en: "A customer paid {{num.fraudAmount|currency}} to the new account this morning and asks who will cover the loss.",
              sv: "En kund betalade {{num.fraudAmount|currency}} till det nya kontot i morse och undrar vem som står för förlusten."
            },
            tests: ["lo3"]
          },
          {
            id: "i7-3", at: 2750, type: "socialPost", source: "socialMedia", pressure: "media",
            severity: "medium", reliability: "misleading", visibility: "public", optional: true,
            content: {
              en: "A post shared 4,000 times: “Don't pay any invoice from {{org.shortName}} — they've been hacked and they're hiding it.”",
              sv: "Ett inlägg som delats 4 000 gånger: ”Betala inga fakturor från {{org.shortName}} – de har blivit hackade och mörkar det.”"
            },
            facilitatorNote: { en: "Partly true, partly misleading: genuine invoices are still valid. Watch whether communication corrects without sounding defensive.", sv: "Delvis sant, delvis vilseledande: äkta fakturor gäller fortfarande. Se om kommunikationen rättar till utan att låta defensiv." },
            tests: ["lo4"]
          }
        ],
        charts: [
          {
            id: "c7-categories", type: "donut",
            title: { en: "What the leaked data contains", sv: "Vad den läckta datan innehåller" },
            caption: { en: "Estimated records by category.", sv: "Uppskattat antal poster per kategori." },
            data: (ctx) => {
              const total = ctx.vars.recordsAffected;
              const employees = Math.min(ctx.org.headcount, Math.round(total * 0.1));
              const invoices = Math.round(total * 0.45);
              const contacts = Math.round(total * 0.35);
              return {
                segments: [
                  { id: "contacts", label: { en: "Customer contacts", sv: "Kundkontakter" }, value: contacts },
                  { id: "invoices", label: { en: "Invoices", sv: "Fakturor" }, value: invoices },
                  { id: "employees", label: { en: "Employee records", sv: "Personaluppgifter" }, value: employees },
                  { id: "other", label: { en: "Contracts and other", sv: "Avtal och övrigt" }, value: Math.max(0, total - employees - invoices - contacts) }
                ]
              };
            }
          }
        ],
        questions: {
          technical: [
            { text: { en: "How do you take down the look-alike domain and help customers verify genuine messages?", sv: "Hur får ni bort den förväxlingsbara domänen och hjälper kunderna att verifiera äkta meddelanden?" }, roles: ["socLead", "itOps"] },
            { text: { en: "Which invoice data was in the stolen set, and can you identify which customers are exposed?", sv: "Vilka fakturauppgifter fanns i det stulna materialet, och kan ni identifiera vilka kunder som är exponerade?" }, roles: ["itOps", "socLead"] },
            { text: { en: "Does this change the scope of the personal-data notification you decided on?", sv: "Påverkar det här omfattningen av den anmälan om personuppgiftsincident som ni beslutade om?" }, roles: ["ciso"], revisits: "d4" }
          ],
          executive: [
            { text: { en: "Do you warn all customers now, before you know who is affected?", sv: "Varnar ni alla kunder nu, innan ni vet vilka som berörs?" }, roles: ["comms", "ceo"] },
            { text: { en: "Who covers a customer's loss — and what does your answer signal?", sv: "Vem står för en kunds förlust – och vad signalerar ert svar?" }, roles: ["ceo", "legal"] },
            { text: { en: "Is what you have said publicly so far still accurate, or do you need to correct something?", sv: "Stämmer det ni hittills har sagt externt fortfarande, eller behöver ni rätta något?" }, roles: ["comms"], revisits: "d4" }
          ]
        },
        challenges: [
          { text: { en: "Your own invoicing system is still offline, so you cannot easily tell customers what they actually owe.", sv: "Ert eget faktureringssystem ligger fortfarande nere, så ni kan inte enkelt tala om för kunderna vad de faktiskt är skyldiga." } }
        ],
        decision: {
          id: "d7",
          question: { en: "How do you warn your customers?", sv: "Hur varnar ni era kunder?" },
          authority: "ceo",
          options: [
            { key: "A", text: { en: "Notify all customers proactively with concrete guidance on verifying invoices.", sv: "Kontakta alla kunder proaktivt med konkreta råd om hur fakturor kan verifieras." },
              pushback: [
                { title: { en: "Your warning looks like the scam", sv: "Er varning ser ut som bedrägeriet" }, text: { en: "Several customers' finance teams quarantine your warning as suspicious: an unexpected email about invoices and bank details is exactly what they were trained to distrust. The ones most at risk may never read it. How do you reach people who no longer trust email from you?", sv: "Flera kunders ekonomiavdelningar sätter er varning i karantän som misstänkt: ett oväntat mejl om fakturor och bankuppgifter är precis vad de har lärt sig att misstro. De som löper störst risk kanske aldrig läser det. Hur når ni människor som inte längre litar på mejl från er?" } },
                { title: { en: "The phones melt", sv: "Telefonerna går varma" }, text: { en: "Hundreds of customers call within the hour. Your agents cannot open the invoicing system to confirm what anyone actually owes, and the queue passes two hours. A customer who gives up waiting may simply pay. What do you tell the agents to say when they cannot confirm anything?", sv: "Hundratals kunder ringer inom en timme. Era handläggare kan inte öppna faktureringssystemet och bekräfta vad någon faktiskt är skyldig, och kön passerar två timmar. En kund som tröttnar på att vänta kanske helt enkelt betalar. Vad ska handläggarna säga när de inte kan bekräfta något?" } },
                { title: { en: "Quoted as an admission", sv: "Citerad som ett erkännande" }, text: { en: "The lawyer for the customer who already paid quotes your warning back to you: you told every customer that invoices were stolen from your systems. They read that as accepting responsibility for the loss. Do you change the wording for the next batch, or stand by it?", sv: "Juristen för kunden som redan betalat citerar er egen varning: ni har talat om för varje kund att fakturor stulits från era system. De läser det som att ni tar ansvar för förlusten. Ändrar ni formuleringen till nästa utskick, eller står ni för den?" } }
              ]
            },
            { key: "B", text: { en: "Notify only customers whose data is confirmed in the leak.", sv: "Kontakta bara kunder vars uppgifter bekräftat finns i läckan." },
              pushback: [
                { title: { en: "Not on your list", sv: "Inte på er lista" }, text: { en: "A customer who is not on your confirmed list calls: they received the fake invoice and paid it yesterday. Your list is incomplete, and you do not know by how much. Do you widen the warning now, or keep to what you can prove?", sv: "En kund som inte finns på er bekräftade lista ringer: de fick den falska fakturan och betalade den i går. Er lista är ofullständig, och ni vet inte hur mycket. Breddar ni varningen nu, eller håller ni er till det ni kan bevisa?" } },
                { title: { en: "Customers compare notes", sv: "Kunderna pratar med varandra" }, text: { en: "In an industry chat group, customers who were warned share your message. Those who were not ask why they had to hear about it from a competitor. To them, a selective warning looks like a cover-up. How do you explain who got told and who did not?", sv: "I en chattgrupp för branschen delar kunder som fått varningen ert meddelande. De som inte fått den undrar varför de fick höra det från en konkurrent. För dem ser en selektiv varning ut som mörkläggning. Hur förklarar ni vem som fick veta och vem som inte fick det?" } },
                { title: { en: "Confirmed takes days", sv: "Bekräftat tar dagar" }, text: { en: "The analysts say confirming exactly whose data is in the stolen set will take days. The fraudulent emails are going out today. Is “confirmed” a standard you can meet before more customers pay, and if not, what replaces it?", sv: "Analytikerna säger att det tar dagar att bekräfta exakt vems uppgifter som finns i det stulna materialet. Bedrägerimejlen går ut i dag. Är ”bekräftat” en nivå ni kan nå innan fler kunder betalar, och om inte, vad ersätter den?" } }
              ]
            },
            { key: "C", text: { en: "Publish a general statement on the website and respond on request.", sv: "Publicera ett allmänt uttalande på webbplatsen och svara på förfrågningar." },
              pushback: [
                { title: { en: "Nobody reads the website", sv: "Ingen läser webbplatsen" }, text: { en: "The customer who lost money says they would never have looked at your website: the fake invoice went straight to their accounts team. A warning people have to go looking for reaches only those who already suspect something. Is a web page really a warning?", sv: "Kunden som förlorade pengar säger att de aldrig skulle ha tittat på er webbplats: den falska fakturan gick direkt till deras ekonomiavdelning. En varning som man måste leta upp når bara dem som redan misstänker något. Är en webbsida verkligen en varning?" } },
                { title: { en: "“You knew and stayed quiet”", sv: "”Ni visste och teg”" }, text: { en: "The paying customer's lawyer argues that you knew customers were being targeted and chose not to warn them directly. A web page will be their exhibit, not your defence. Are you prepared to defend a passive warning in a dispute over who pays the loss?", sv: "Den betalande kundens jurist hävdar att ni visste att kunder angreps och valde att inte varna dem direkt. En webbsida blir deras bevis, inte ert försvar. Är ni beredda att försvara en passiv varning i en tvist om vem som står för förlusten?" } },
                { title: { en: "Respond with what?", sv: "Svara med vad?" }, text: { en: "The requests you invited are arriving, and every one asks the same thing: is this invoice real? With invoicing still offline, nobody can answer. What does “respond on request” mean when you cannot confirm a single invoice?", sv: "Förfrågningarna ni bjöd in kommer, och alla frågar samma sak: är den här fakturan äkta? Med faktureringen fortfarande nere kan ingen svara. Vad betyder ”svara på förfrågningar” när ni inte kan bekräfta en enda faktura?" } }
              ]
            }
          ],
          knowns: [
            { en: "Genuine invoices are being reused from {{asset.lookalikeDomain}}.", sv: "Äkta fakturor återanvänds från {{asset.lookalikeDomain}}." },
            { en: "At least one customer has already paid the fraudulent account.", sv: "Minst en kund har redan betalat till bedragarnas konto." }
          ],
          uncertainties: [
            { en: "How many customers have received the fraudulent email.", sv: "Hur många kunder som har fått bedrägerimejlet." },
            { en: "Whether the bank can recall payments already made.", sv: "Om banken kan återkalla redan gjorda betalningar." }
          ],
          tradeoffs: {
            operational: { en: "A broad warning floods customer service while systems are down.", sv: "En bred varning översvämmar kundtjänst medan systemen ligger nere." },
            security: { en: "Silence lets the fraud continue.", sv: "Tystnad låter bedrägeriet fortsätta." },
            legal: { en: "Liability for customers' losses is unclear and contested.", sv: "Ansvaret för kundernas förluster är oklart och omtvistat." },
            reputational: { en: "Customers forgive an incident more readily than being left uninformed.", sv: "Kunder förlåter en incident lättare än att lämnas oinformerade." }
          },
          evaluation: [
            { en: "Gives customers a concrete way to verify genuine messages", sv: "Ger kunderna ett konkret sätt att verifiera äkta meddelanden" },
            { en: "Coordinates customer messages with the regulator notification and the press line", sv: "Samordnar kundbudskapen med anmälan till tillsynsmyndigheten och pressbudskapet" }
          ],
          interrupts: [
            { id: "i1", when: { chosen: "A" }, title: { en: "Every customer warned", sv: "Alla kunder varnade" }, outcomes: [
              { label: { en: "Payments stopped", sv: "Betalningar stoppade" }, text: { en: "Within hours, several customers write back: they had the fake invoice in their approval queue and stopped it because of your warning.", sv: "Inom några timmar svarar flera kunder: de hade den falska fakturan i sin attestkö och stoppade den tack vare er varning." }, fact: { en: "Several customers stopped fraudulent payments after your warning.", sv: "Flera kunder stoppade bedrägliga betalningar efter er varning." }, meters: { trust: 1 } },
              { label: { en: "A fake warning", sv: "En falsk varning" }, text: { en: "A second wave of fraudulent emails copies your warning word for word, but swaps the verification phone number for one the fraudsters answer.", sv: "En andra våg bedrägerimejl kopierar er varning ord för ord, men byter ut telefonnumret för verifiering mot ett som bedragarna svarar i." }, fact: { en: "A forged copy of your warning, with the fraudsters' number, is circulating.", sv: "En förfalskad kopia av er varning, med bedragarnas nummer, cirkulerar." }, reopen: true, meters: { trust: -1 } },
              { label: { en: "A reporter has it", sv: "En reporter har den" }, text: { en: "A customer forwards your warning to a reporter, who asks whether it is connected to the leak site listing and how many customers are affected.", sv: "En kund vidarebefordrar er varning till en reporter, som frågar om den hänger ihop med publiceringen på läcksajten och hur många kunder som berörs." }, fact: { en: "A reporter has your customer warning and is asking questions.", sv: "En reporter har er kundvarning och ställer frågor." }, meters: { media: 1 } }
            ] },
            { id: "i2", when: { notChosen: "A" }, title: { en: "Not everyone was warned", sv: "Alla varnades inte" }, outcomes: [
              { label: { en: "A second payment", sv: "En andra betalning" }, text: { en: "Another customer, one you did not contact directly, paid a fake invoice this morning. Their finance director asks why they were not warned.", sv: "En annan kund, som ni inte kontaktade direkt, betalade en falsk faktura i morse. Deras ekonomichef undrar varför de inte blev varnade." }, fact: { en: "A second customer, not warned directly, paid a fake invoice.", sv: "En andra kund, som inte varnats direkt, betalade en falsk faktura." }, reopen: true, meters: { trust: -1 } },
              { label: { en: "Hardly any calls", sv: "Knappt några samtal" }, text: { en: "Only a handful of customers have been in touch. Some in the room take this as a sign that the fraud is small and contained.", sv: "Bara en handfull kunder har hört av sig. Några i rummet tar det som ett tecken på att bedrägeriet är litet och avgränsat." }, fact: { en: "Only a handful of customers have contacted you so far.", sv: "Bara en handfull kunder har kontaktat er hittills." } },
              { label: { en: "The trade association warns", sv: "Branschorganisationen varnar" }, text: { en: "A trade association sends its own warning to all its members, naming {{org.shortName}} as the source of the fake invoices. It reaches customers you never contacted.", sv: "En branschorganisation skickar en egen varning till alla sina medlemmar och pekar ut {{org.shortName}} som källan till de falska fakturorna. Den når kunder som ni aldrig kontaktade." }, fact: { en: "A trade association has warned its members, naming {{org.shortName}}.", sv: "En branschorganisation har varnat sina medlemmar och pekat ut {{org.shortName}}." }, meters: { media: 1 } }
            ] },
            { id: "i3", when: { chosen: "A" }, title: { en: "The warning goes out", sv: "Varningen går ut" }, outcomes: [
              { label: { en: "The bank joins in", sv: "Banken hakar på" }, text: { en: "Your bank offers to add a line about the fraud to its own messages to business customers, giving your warning a second, trusted channel.", sv: "Er bank erbjuder sig att lägga till en rad om bedrägeriet i sina egna utskick till företagskunder, vilket ger er varning en andra, betrodd kanal." }, fact: { en: "Your bank is adding a warning to its messages to business customers.", sv: "Er bank lägger till en varning i sina utskick till företagskunder." } },
              { label: { en: "An old contact list", sv: "En gammal kontaktlista" }, text: { en: "With invoicing offline, the warning goes to an old contact list. Many addresses bounce, and some reach people who left the customer years ago.", sv: "Eftersom faktureringen ligger nere går varningen till en gammal kontaktlista. Många adresser studsar, och en del når personer som slutat hos kunden för flera år sedan." }, fact: { en: "Part of the warning went to outdated customer contacts.", sv: "En del av varningen gick till inaktuella kundkontakter." }, reopen: true },
              { label: { en: "All payments paused", sv: "Alla betalningar pausade" }, text: { en: "Several customers decide to pause every payment to {{org.shortName}} until they can verify by phone, including genuine invoices.", sv: "Flera kunder beslutar att pausa alla betalningar till {{org.shortName}} tills de kan verifiera per telefon, även äkta fakturor." }, fact: { en: "Several customers have paused all payments to you until they can verify.", sv: "Flera kunder har pausat alla betalningar till er tills de kan verifiera." } }
            ] },
            { id: "i4", when: { chosen: "A" }, title: { en: "Every customer told", sv: "Alla kunder informerade" }, outcomes: [
              { label: { en: "Was our data in it?", sv: "Fanns våra uppgifter med?" }, text: { en: "Many replies to your warning ask a different question: was our own data in the leak too? Comms has no answer prepared.", sv: "Många svar på er varning ställer en annan fråga: fanns även våra uppgifter i läckan? Kommunikationsansvarig har inget svar förberett." }, fact: { en: "Customers are asking whether their own data was in the leak.", sv: "Kunder frågar om deras egna uppgifter fanns i läckan." }, reopen: true },
              { label: { en: "A competitor forwards it", sv: "En konkurrent sprider den" }, text: { en: "A competitor forwards your warning to its own customers as an example of what can go wrong, with your name in the subject line.", sv: "En konkurrent vidarebefordrar er varning till sina egna kunder som ett exempel på vad som kan gå fel, med ert namn i ämnesraden." }, fact: { en: "A competitor is circulating your warning with your name on it.", sv: "En konkurrent sprider er varning med ert namn på." }, meters: { media: 1 } },
              { label: { en: "Answers from paper", sv: "Svar ur pärmarna" }, text: { en: "Customers who call the verification number get answers from staff reading paper order files. It is slow behind the scenes, but customers notice only the care.", sv: "Kunder som ringer verifieringsnumret får svar av personal som läser i pappersordrar. Det går långsamt bakom kulisserna, men kunderna märker bara omsorgen." }, fact: { en: "Customers calling the verification number are getting answers.", sv: "Kunder som ringer verifieringsnumret får svar." } }
            ] },
            { id: "i5", when: { chosen: "B" }, title: { en: "A short list", sv: "En kort lista" }, outcomes: [
              { label: { en: "Personal calls", sv: "Personliga samtal" }, text: { en: "Every confirmed customer is called within two hours by a named account manager. Each of them thanks you.", sv: "Varje bekräftad kund blir uppringd inom två timmar av en namngiven kundansvarig. Alla tackar er." }, fact: { en: "Every confirmed customer was called personally within two hours.", sv: "Varje bekräftad kund ringdes upp personligen inom två timmar." } },
              { label: { en: "Downloading stolen data", sv: "Att ladda ner stulen data" }, text: { en: "To build the list, the analysts must download the leaked files themselves. Legal asks whether downloading stolen personal data from a criminal site is even allowed.", sv: "För att ta fram listan måste analytikerna själva ladda ner de läckta filerna. Juristen frågar om det ens är tillåtet att ladda ner stulna personuppgifter från en kriminell sajt." }, fact: { en: "Legal has questioned downloading the leaked files to build the list.", sv: "Juristen har ifrågasatt att de läckta filerna laddas ner för listan." }, reopen: true },
              { label: { en: "Why us?", sv: "Varför vi?" }, text: { en: "One customer on the list says they never received a fake invoice, and asks how you know their data was stolen.", sv: "En kund på listan säger att de aldrig fått någon falsk faktura, och frågar hur ni vet att deras uppgifter är stulna." }, fact: { en: "A customer on the list says they never received a fake invoice.", sv: "En kund på listan säger att de aldrig fått någon falsk faktura." } }
            ] },
            { id: "i6", when: { chosen: "B" }, title: { en: "The others are not told", sv: "De andra får inget besked" }, outcomes: [
              { label: { en: "The police want everyone", sv: "Polisen vill ha alla" }, text: { en: "{{reg.police}} asks for a list of every customer who may be targeted, not only the confirmed ones, so it can warn banks.", sv: "{{reg.police}} begär en lista över alla kunder som kan vara måltavlor, inte bara de bekräftade, för att kunna varna bankerna." }, fact: { en: "The police want a list of every customer who may be targeted.", sv: "Polisen vill ha en lista över alla kunder som kan vara måltavlor." }, reopen: true },
              { label: { en: "Account managers object", sv: "Kundansvariga invänder" }, text: { en: "Account managers say they cannot face customers they know nothing about warning. Two ask to warn their own customers informally.", sv: "Kundansvariga säger att de inte kan möta kunder som de inte får varna. Två ber om att få varna sina egna kunder informellt." }, fact: { en: "Account managers have asked to warn their own customers informally.", sv: "Kundansvariga har bett om att få varna sina egna kunder informellt." } },
              { label: { en: "Criteria in writing", sv: "Kriterierna skriftligt" }, text: { en: "The chair of the board asks why the warning was limited, and wants the criteria for who was told in writing before the next board call.", sv: "Styrelseordföranden frågar varför varningen begränsades, och vill ha kriterierna för vilka som informerades skriftligt före nästa styrelsemöte." }, fact: { en: "The chair wants the criteria for the limited warning in writing.", sv: "Ordföranden vill ha kriterierna för den begränsade varningen skriftligt." } }
            ] },
            { id: "i7", when: { chosen: "C" }, title: { en: "The web statement", sv: "Uttalandet på webben" }, outcomes: [
              { label: { en: "Top of the search", sv: "Överst i sökningen" }, text: { en: "The statement comes up first when people search for {{org.shortName}} and fraud. Comms points to that as proof that the warning is visible.", sv: "Uttalandet kommer upp först när man söker på {{org.shortName}} och bedrägeri. Kommunikationsansvarig pekar på det som bevis för att varningen syns." }, fact: { en: "Your statement is the top search result for your name and fraud.", sv: "Ert uttalande är första sökträffen på ert namn och bedrägeri." } },
              { label: { en: "A temporary page", sv: "En tillfällig sida" }, text: { en: "Your website runs on systems still being restored, so the statement can only go on a temporary page. Customers who type your usual address see an error.", sv: "Er webbplats ligger på system som fortfarande återställs, så uttalandet kan bara läggas på en tillfällig sida. Kunder som skriver er vanliga adress får ett felmeddelande." }, fact: { en: "The statement sits on a temporary page while the website is restored.", sv: "Uttalandet ligger på en tillfällig sida medan webbplatsen återställs." }, reopen: true },
              { label: { en: "Trade press asks", sv: "Fackpressen frågar" }, text: { en: "A trade magazine writes about your statement, praising its clarity but asking why customers had to go looking for it themselves.", sv: "En branschtidning skriver om ert uttalande, berömmer tydligheten men frågar varför kunderna själva fick leta upp det." }, fact: { en: "Trade press has asked why customers had to find your warning.", sv: "Fackpressen har frågat varför kunderna själva fick hitta er varning." }, meters: { media: 1 } }
            ] },
            { id: "i8", when: { chosen: "C" }, title: { en: "On request", sv: "På förfrågan" }, outcomes: [
              { label: { en: "A bank says pay nothing", sv: "En bank säger betala inget" }, text: { en: "A customer's bank calls on their behalf to check an invoice. Your staff cannot confirm it, and the bank advises the customer to pay you nothing for now.", sv: "En kunds bank ringer för kundens räkning för att kontrollera en faktura. Er personal kan inte bekräfta den, och banken råder kunden att inte betala något till er tills vidare." }, fact: { en: "A customer's bank has advised them to pay you nothing for now.", sv: "En kunds bank har rått kunden att inte betala er något tills vidare." }, reopen: true },
              { label: { en: "A script of their own", sv: "Ett eget manus" }, text: { en: "Customer service writes its own answer script overnight. It is clear and kind, and it says more than legal has approved.", sv: "Kundtjänst skriver ett eget svarsmanus under natten. Det är tydligt och vänligt, och det säger mer än juristen har godkänt." }, fact: { en: "Customer service is using a script that legal has not approved.", sv: "Kundtjänst använder ett manus som juristen inte har godkänt." } },
              { label: { en: "The biggest customer is satisfied", sv: "Största kunden är nöjd" }, text: { en: "Your largest customer reads the statement, calls, and is satisfied with the answer. Some in the room see this as proof that the low-key approach works.", sv: "Er största kund läser uttalandet, ringer och är nöjd med svaret. Några i rummet ser det som bevis för att det lågmälda sättet fungerar." }, fact: { en: "Your largest customer was satisfied after reading and calling.", sv: "Er största kund var nöjd efter att ha läst och ringt." } }
            ] }
          ],
          discussionMinutes: 8
        },
        facilitator: {
          notes: { en: "The incident now harms third parties. Look for empathy and speed, not perfect information.", sv: "Incidenten skadar nu tredje part. Se efter empati och snabbhet, inte perfekt information." },
          expected: { en: "A proactive warning with a verification channel, a request to take down the domain, and contact with the bank about recalls.", sv: "En proaktiv varning med en kanal för verifiering, en begäran om att domänen tas ned och kontakt med banken om återkallelser." },
          hints: [
            { en: "Ask: how does a customer check that a message really comes from you?", sv: "Fråga: hur kontrollerar en kund att ett meddelande verkligen kommer från er?" },
            { en: "Ask: who talks to the customer who has lost money?", sv: "Fråga: vem pratar med kunden som har förlorat pengar?" }
          ]
        }
      },

      // ---------------------------------------------------------------------------------------- p8
      {
        id: "p8",
        priority: 1,
        clock: 3600,
        title: { en: "Recovery order and residual risk", sv: "Återställningsordning och kvarstående risk" },
        twist: { en: "The newest trustworthy backup is {{num.backupDaysOld}} days old.", sv: "Den senaste säkerhetskopian ni kan lita på är {{num.backupDaysOld}} dagar gammal." },
        twistKind: "impact",
        reconsider: { decision: "d2", pressure: { en: "The newest clean copy is {{num.backupDaysOld}} days old. Restoring it means weeks of orders and invoices re-entered by hand, while the attacker's offer of a working decryption key still stands.", sv: "Den senaste rena kopian är {{num.backupDaysOld}} dagar gammal. Att återställa den betyder veckor av order och fakturor som måste matas in för hand, medan angriparens erbjudande om en fungerande dekrypteringsnyckel fortfarande står." } },
        assumptionChallenged: { en: "Once systems are restored, you are back where you were on Friday.", sv: "När systemen är återställda är ni tillbaka där ni var i fredags." },
        reveals: ["hf-cleancopy"],
        narrative: {
          en: "Monday, {{time.T+3600|clock}}. The offline copy from the archive store has been checked in an isolated environment, and it is clean. Recovery can begin.\n\nBut not everything can come back at once, and not everything will come back as it was. Someone has to decide what comes first, what waits, and what risk the company accepts by switching systems back on.",
          sv: "Måndag, klockan {{time.T+3600|clock}}. Den frånkopplade kopian från arkivet har kontrollerats i en isolerad miljö, och den är ren. Återställningen kan börja.\n\nMen allt kan inte komma tillbaka samtidigt, och allt kommer inte tillbaka som det var. Någon måste bestämma vad som kommer först, vad som får vänta och vilken risk företaget accepterar när systemen slås på igen."
        },
        injects: [
          {
            id: "i8-1", at: 3600, type: "backupReport", source: "itOps",
            severity: "critical", reliability: "confirmed", visibility: "public",
            reveals: ["hf-cleancopy"],
            headline: { en: "Restore test of the offline copy", sv: "Återställningstest av den frånkopplade kopian" },
            content: {
              en: "The offline copy is complete and contains none of the attacker's tools. It is {{num.backupDaysOld}} days old. Everything since — orders, invoices, timesheets — must be recreated from other sources.",
              sv: "Den frånkopplade kopian är komplett och innehåller inga av angriparens verktyg. Den är {{num.backupDaysOld}} dagar gammal. Allt därefter – order, fakturor, tidrapporter – måste återskapas från andra källor."
            },
            tests: ["lo2", "lo5"]
          },
          {
            id: "i8-2", at: 3615, type: "impactReport", source: "person.serviceOwner", fallbackRole: "itOps",
            severity: "high", reliability: "confirmed", visibility: "public",
            content: {
              en: "Estimated loss: {{num.revenueLoss|currency}} per day of downtime. Finance names the month-end invoicing run as the most urgent business process.",
              sv: "Beräknad förlust: {{num.revenueLoss|currency}} per dygn med avbrott. Ekonomi pekar ut månadens faktureringskörning som den mest brådskande verksamhetsprocessen."
            },
            tests: ["lo5"]
          },
          {
            id: "i8-3", at: 3630, type: "regulatorLetter", source: "regulator", pressure: "regulator",
            severity: "medium", reliability: "confirmed", visibility: "public", optional: true,
            content: {
              en: "{{reg.supervisor|cap}} requests a report under {{reg.nis2}} within one month, including the root cause and the measures taken.",
              sv: "{{reg.supervisor|cap}} begär en rapport enligt {{reg.nis2}} inom en månad, med grundorsak och vidtagna åtgärder."
            },
            tests: ["lo3"]
          },
          {
            id: "i8-4", at: 3640, type: "executiveMessage", source: "person.ciso",
            severity: "medium", reliability: "confirmed", visibility: "public", optional: true,
            content: {
              en: "“We can restore in many different orders. What we cannot do is restore without someone signing off on the risk we are accepting.”",
              sv: "”Vi kan återställa i många olika ordningar. Det vi inte kan göra är att återställa utan att någon skriver under på risken vi accepterar.”"
            },
            tests: ["lo5"]
          }
        ],
        charts: [
          {
            id: "c8-rto", type: "rto",
            title: { en: "Recovery time objective against estimated recovery", sv: "Mål för återställningstid jämfört med beräknad återställning" },
            caption: { en: "Hours. Services that depend on identity wait for the directory rebuild.", sv: "Timmar. Tjänster som är beroende av identitetsmiljön väntar på att katalogtjänsten byggs om." },
            unit: { en: "hours", sv: "timmar" },
            data: rtoChart
          }
        ],
        questions: {
          technical: [
            { text: { en: "In what order do you restore, and what must be in place before each system is reconnected?", sv: "I vilken ordning återställer ni, och vad måste finnas på plats innan varje system kopplas in igen?" }, roles: ["itOps", "ciso"] },
            { text: { en: "How will you detect the attacker if they try to come back during recovery?", sv: "Hur upptäcker ni angriparen om den försöker ta sig tillbaka under återställningen?" }, roles: ["socLead"] },
            { text: { en: "Looking back at your containment decision on Friday evening: what would you do differently, knowing the full timeline?", sv: "Om ni ser tillbaka på isoleringsbeslutet i fredags kväll: vad skulle ni göra annorlunda med facit i hand?" }, roles: ["incidentCommander", "socLead"], revisits: "d1" }
          ],
          executive: [
            { text: { en: "Which business process comes back first, and who decides between {{org.service.primary|lcfirst}} and invoicing?", sv: "Vilken verksamhetsprocess kommer tillbaka först, och vem avgör mellan {{org.service.primary|lcfirst}} och faktureringen?" }, roles: ["ceo", "serviceOwner"] },
            { text: { en: "Who formally accepts the residual risk, and how is that documented?", sv: "Vem accepterar formellt den kvarstående risken, och hur dokumenteras det?" }, roles: ["ceo", "ciso"] },
            { text: { en: "Which of your earlier decisions would you now present to the board as right — and which as lessons?", sv: "Vilka av era tidigare beslut skulle ni nu presentera för styrelsen som rätt – och vilka som lärdomar?" }, roles: ["ceo"], revisits: true }
          ]
        },
        challenges: [
          { text: { en: "{{num.backupDaysOld}} days of orders and invoices must be recreated from email, paper and customer records.", sv: "{{num.backupDaysOld}} dagars order och fakturor måste återskapas från e-post, papper och kunduppgifter." } }
        ],
        decision: {
          id: "d8",
          question: { en: "What is your recovery order, and who signs off on the residual risk?", sv: "Vilken återställningsordning väljer ni, och vem skriver under på den kvarstående risken?" },
          authority: "ceo",
          options: [
            { key: "A", text: { en: "Restore strictly by recovery time objective, starting with {{org.service.primary|lcfirst}}.", sv: "Återställ strikt efter mål för återställningstid, med början i {{org.service.primary|lcfirst}}." },
              pushback: [
                { title: { en: "Running blind", sv: "I blindo" }, text: { en: "Monitoring is further down the list, so the SOC cannot see sign-ins on the restored service. If the attacker returns tonight, nobody will notice before morning. Did anyone name that risk when you chose this order, and who owns it now?", sv: "Övervakningen ligger längre ner på listan, så SOC kan inte se inloggningar i den återställda tjänsten. Om angriparen kommer tillbaka i natt märker ingen det före morgonen. Nämnde någon den risken när ni valde ordningen, och vem äger den nu?" } },
                { title: { en: "Deliveries without invoices", sv: "Leveranser utan fakturor" }, text: { en: "Finance objects: the month-end invoicing run is their most urgent process, and without it the company cannot bill for the deliveries you are restarting. Every day of trucks without invoices widens the cash gap. Who decides between moving goods and getting paid?", sv: "Ekonomi invänder: månadens faktureringskörning är deras mest brådskande process, och utan den kan företaget inte fakturera leveranserna ni startar upp. Varje dag med lastbilar men utan fakturor ökar hålet i kassan. Vem avgör mellan att flytta gods och att få betalt?" } },
                { title: { en: "A shortcut to sign in", sv: "En genväg för att logga in" }, text: { en: "The service needs users to sign in, and identity is not rebuilt yet. To meet the recovery target, IT proposes temporary local accounts with a shared password “for a few days”. Do you accept a shortcut like that to hit the target, and who removes it afterwards?", sv: "Tjänsten kräver att användarna loggar in, och identitetsmiljön är inte återuppbyggd. För att nå målet för återställningstid föreslår IT tillfälliga lokala konton med ett gemensamt lösenord ”under några dagar”. Accepterar ni en sådan genväg för att nå målet, och vem tar bort den efteråt?" } }
              ]
            },
            { key: "B", text: { en: "Restore identity and monitoring first, then services by recovery time objective.", sv: "Återställ identitet och övervakning först, därefter tjänsterna efter mål för återställningstid." },
              pushback: [
                { title: { en: "Nothing to show for days", sv: "Inget att visa på flera dagar" }, text: { en: "Identity and monitoring will take days before a single business service returns. {{person.ceo.firstName}} has to tell customers that nothing visible will move until then. Can the business carry that silence, and who stands in front of the customers to say it?", sv: "Identitet och övervakning tar flera dagar innan en enda verksamhetstjänst är tillbaka. {{person.ceo.firstName}} måste berätta för kunderna att inget synligt händer innan dess. Klarar verksamheten den tystnaden, och vem står inför kunderna och säger det?" } },
                { title: { en: "The price of doing it right", sv: "Priset för att göra rätt" }, text: { en: "Finance calculates that the identity-first order adds at least two days of downtime, at about {{num.revenueLoss|currency}} a day. The board will see that figure next to your decision. Who signs for that cost, and can they defend it?", sv: "Ekonomi räknar ut att ordningen med identitet först lägger till minst två dygns avbrott, med ungefär {{num.revenueLoss|currency}} per dygn. Styrelsen kommer att se den siffran bredvid ert beslut. Vem skriver under på den kostnaden, och kan hen försvara den?" } },
                { title: { en: "Restore or rebuild identity?", sv: "Återställa eller bygga om identiteten?" }, text: { en: "The clean copy also holds the old directory, with every account and password policy from before the attack, including the contractor's. Restoring it is fast; building a new one from scratch adds more days. Which do you choose, and does “identity first” still mean what you thought it did?", sv: "Den rena kopian innehåller också den gamla katalogtjänsten, med alla konton och lösenordsregler från före angreppet, även konsultens. Att återställa den går fort; att bygga en ny från grunden tar fler dagar. Vilket väljer ni, och betyder ”identitet först” fortfarande det ni trodde?" } }
              ]
            },
            { key: "C", text: { en: "Restore invoicing first to protect cash flow.", sv: "Återställ faktureringen först för att skydda kassaflödet." },
              pushback: [
                { title: { en: "Billing before delivering", sv: "Fakturera innan ni levererar" }, text: { en: "The service owner warns that customers will receive your invoices while their deliveries are still not moving. A key account has already said they will not pay for orders they have not received. Is invoicing first protecting cash flow, or testing your customers' patience?", sv: "Tjänsteägaren varnar för att kunderna kommer att få era fakturor medan deras leveranser fortfarande står still. En nyckelkund har redan sagt att de inte betalar för order de inte har fått. Skyddar fakturering först kassaflödet, eller prövar den kundernas tålamod?" } },
                { title: { en: "Invoices you cannot stand behind", sv: "Fakturor ni inte kan stå för" }, text: { en: "Invoices from the last {{num.backupDaysOld}} days must be rebuilt from email and paper, and finance expects errors and double billing. Sending them first means sending your least reliable data first. Do you send invoices you cannot fully stand behind?", sv: "Fakturorna från de senaste {{num.backupDaysOld}} dagarna måste återskapas från e-post och papper, och ekonomi räknar med fel och dubbelfakturering. Att skicka dem först innebär att skicka er minst pålitliga data först. Skickar ni fakturor som ni inte fullt ut kan stå för?" } },
                { title: { en: "Bank details without a watch", sv: "Bankuppgifter utan bevakning" }, text: { en: "The CISO points out that invoicing holds bank details and payment flows, and restoring it before monitoring leaves the most valuable system unwatched. If anything is changed there, nobody will see it. Who accepts that risk on the system that handles the money?", sv: "Informationssäkerhetschefen påpekar att faktureringen innehåller bankuppgifter och betalflöden, och att återställa den före övervakningen lämnar det mest värdefulla systemet obevakat. Om något ändras där ser ingen det. Vem accepterar den risken i systemet som hanterar pengarna?" } }
              ]
            }
          ],
          knowns: [
            { en: "A clean offline copy exists, {{num.backupDaysOld}} days old.", sv: "Det finns en ren frånkopplad kopia, {{num.backupDaysOld}} dagar gammal." },
            { en: "Each day of downtime costs about {{num.revenueLoss|currency}}.", sv: "Varje dygn med avbrott kostar ungefär {{num.revenueLoss|currency}}." }
          ],
          uncertainties: [
            { en: "Whether every trace of the attacker has been found.", sv: "Om alla spår av angriparen har hittats." },
            { en: "How much lost data can be recreated.", sv: "Hur mycket av den förlorade datan som går att återskapa." }
          ],
          tradeoffs: {
            operational: { en: "Identity first is slower to show results but makes every later step safer.", sv: "Identitet först ger synliga resultat senare men gör varje senare steg säkrare." },
            security: { en: "Any service restored before monitoring is a blind spot.", sv: "Varje tjänst som återställs före övervakningen blir en blind fläck." },
            legal: { en: "The regulator's report will ask how the recovery order was decided.", sv: "Rapporten till tillsynsmyndigheten kommer att fråga hur återställningsordningen beslutades." },
            reputational: { en: "Customers judge you by when deliveries resume.", sv: "Kunderna bedömer er efter när leveranserna kommer igång." }
          },
          evaluation: [
            { en: "Restores security foundations (identity, monitoring) before business services", sv: "Återställer säkerhetsgrunden (identitet, övervakning) före verksamhetstjänsterna" },
            { en: "Names a person who formally accepts the residual risk", sv: "Utser en person som formellt accepterar den kvarstående risken" }
          ],
          interrupts: [
            { id: "i1", when: { chosen: "B" }, title: { en: "Identity and monitoring first", sv: "Identitet och övervakning först" }, outcomes: [
              { label: { en: "A blocked attempt", sv: "Ett stoppat försök" }, text: { en: "On the first night, the new monitoring flags a sign-in attempt with an old account against the new identity service, and it is blocked. The SOC says this is exactly why you chose this order.", sv: "Redan första natten flaggar den nya övervakningen ett inloggningsförsök med ett gammalt konto mot den nya identitetstjänsten, och det stoppas. SOC säger att det är precis därför ni valde den här ordningen." }, fact: { en: "Monitoring caught and blocked a sign-in attempt with an old account.", sv: "Övervakningen upptäckte och stoppade ett inloggningsförsök med ett gammalt konto." } },
              { label: { en: "The board wants a date", sv: "Styrelsen vill ha ett datum" }, text: { en: "Looking at days without a single business service, the board demands something visible back by Wednesday and asks who decided to wait.", sv: "Inför flera dagar utan en enda verksamhetstjänst kräver styrelsen att något synligt är tillbaka senast på onsdag, och frågar vem som beslutade att vänta." }, fact: { en: "The board expects a visible service back by Wednesday.", sv: "Styrelsen förväntar sig en synlig tjänst tillbaka senast på onsdag." }, reopen: true },
              { label: { en: "A flood of alerts", sv: "En flod av larm" }, text: { en: "The new monitoring produces hundreds of alerts an hour, mostly from systems being restored. The SOC cannot yet tell which, if any, matter.", sv: "Den nya övervakningen ger hundratals larm i timmen, mest från system som håller på att återställas. SOC kan ännu inte avgöra vilka, om några, som spelar roll." }, fact: { en: "New monitoring produces more alerts than the SOC can triage.", sv: "Den nya övervakningen ger fler larm än SOC hinner bedöma." } }
            ] },
            { id: "i2", when: { notChosen: "B" }, title: { en: "Services before safeguards", sv: "Tjänster före skydd" }, outcomes: [
              { label: { en: "Back the same day", sv: "Tillbaka samma dag" }, text: { en: "The first service you chose is running by the afternoon. Customers notice, and {{person.ceo.firstName}} calls it the first good news since Friday.", sv: "Den första tjänsten ni valde är igång på eftermiddagen. Kunderna märker det, och {{person.ceo.firstName}} kallar det de första goda nyheterna sedan i fredags." }, fact: { en: "The first restored service came back the same day.", sv: "Den första återställda tjänsten kom tillbaka samma dag." }, meters: { trust: 1 } },
              { label: { en: "An unexplained sign-in", sv: "En oförklarad inloggning" }, text: { en: "Overnight, an administrator signs in to a restored system. Without monitoring in place, nobody can say whether it was one of your own people.", sv: "Under natten loggar en administratör in på ett återställt system. Utan övervakning på plats kan ingen säga om det var någon av era egna." }, fact: { en: "An unexplained administrator sign-in hit a restored system overnight.", sv: "En oförklarad administratörsinloggning gjordes på ett återställt system under natten." }, reopen: true },
              { label: { en: "The supervisor asks", sv: "Tillsynsmyndigheten frågar" }, text: { en: "{{reg.supervisor|cap}} asks how the recovery order was decided, and why services came back before monitoring did.", sv: "{{reg.supervisor|cap}} frågar hur återställningsordningen beslutades, och varför tjänsterna kom tillbaka före övervakningen." }, fact: { en: "{{reg.supervisor|cap}} has asked why services came back before monitoring.", sv: "{{reg.supervisor|cap}} har frågat varför tjänsterna kom tillbaka före övervakningen." }, meters: { regulator: 1 } }
            ] },
            { id: "i3", when: { chosen: "A" }, title: { en: "The primary service first", sv: "Huvudtjänsten först" }, outcomes: [
              { label: { en: "Near normal by evening", sv: "Nästan normalt till kvällen" }, text: { en: "By evening, {{org.service.primary|lcfirst}} runs at near-normal volume. The service owner wants the same approach for everything else.", sv: "Till kvällen går {{org.service.primary|lcfirst}} med nästan normal volym. Tjänsteägaren vill göra likadant med allt annat." }, fact: { en: "By the first evening, the primary service ran near normal volume.", sv: "Första kvällen gick huvudtjänsten med nästan normal volym." } },
              { label: { en: "Old delivery lists", sv: "Gamla leveranslistor" }, text: { en: "The restored service holds only what was in the clean copy. Drivers reach customers with delivery lists that are days out of date.", sv: "Den återställda tjänsten innehåller bara det som fanns i den rena kopian. Chaufförerna kommer till kunderna med leveranslistor som är flera dagar gamla." }, fact: { en: "Some deliveries went out with outdated lists from the restored copy.", sv: "En del leveranser gick ut med inaktuella listor från den återställda kopian." }, meters: { trust: -1 } },
              { label: { en: "A hidden dependency", sv: "Ett dolt beroende" }, text: { en: "The service will not start fully: it depends on a pricing component further down the list. IT asks to move that component up the order.", sv: "Tjänsten startar inte fullt ut: den är beroende av en priskomponent längre ner på listan. IT ber om att få flytta upp den komponenten i ordningen." }, fact: { en: "The primary service depends on a component lower in the restore order.", sv: "Huvudtjänsten är beroende av en komponent längre ner i återställningsordningen." }, reopen: true }
            ] },
            { id: "i4", when: { chosen: "A" }, title: { en: "Strictly by the numbers", sv: "Strikt efter siffrorna" }, outcomes: [
              { label: { en: "Targets from another time", sv: "Mål från en annan tid" }, text: { en: "Someone notices that the recovery time objectives were set three years ago, before your biggest customer contract. The order may reflect an older business.", sv: "Någon märker att målen för återställningstid sattes för tre år sedan, före ert största kundavtal. Ordningen kan spegla en äldre verksamhet." }, fact: { en: "The recovery objectives predate your biggest customer contract.", sv: "Målen för återställningstid är äldre än ert största kundavtal." }, reopen: true },
              { label: { en: "The board likes a rule", sv: "Styrelsen gillar en regel" }, text: { en: "The board welcomes an order that follows an agreed document rather than opinions in the room.", sv: "Styrelsen välkomnar en ordning som följer ett fastställt dokument snarare än åsikter i rummet." }, fact: { en: "The board welcomed an order based on agreed objectives.", sv: "Styrelsen välkomnade en ordning som bygger på fastställda mål." } },
              { label: { en: "Payroll at the bottom", sv: "Lönen längst ner" }, text: { en: "Payroll sits near the bottom of the list. HR warns that this month's salaries will be late unless it moves up.", sv: "Lönesystemet ligger nästan längst ner på listan. HR varnar för att månadens löner blir försenade om det inte flyttas upp." }, fact: { en: "Payroll will be late unless its place in the order changes.", sv: "Lönerna blir försenade om lönesystemets plats i ordningen inte ändras." } }
            ] },
            { id: "i5", when: { chosen: "B" }, title: { en: "Identity rebuilt", sv: "Identiteten återuppbyggd" }, outcomes: [
              { label: { en: "Quick enrolment", sv: "Snabb registrering" }, text: { en: "Staff enrol in the new directory faster than planned; by noon, most of the office can sign in.", sv: "Personalen registreras i den nya katalogtjänsten snabbare än planerat; vid lunch kan större delen av kontoret logga in." }, fact: { en: "Most office staff could sign in to the new directory by noon.", sv: "Större delen av kontorspersonalen kunde logga in i den nya katalogtjänsten vid lunch." } },
              { label: { en: "No room for contractors", sv: "Ingen plats för konsulter" }, text: { en: "The new directory has no accounts for contractors. Supplier staff who maintain key systems cannot work until someone decides how they get access.", sv: "Den nya katalogtjänsten har inga konton för konsulter. Leverantörspersonal som sköter viktiga system kan inte arbeta förrän någon bestämmer hur de ska få åtkomst." }, fact: { en: "Contractors have no access in the new directory until a decision is made.", sv: "Konsulter saknar åtkomst i den nya katalogtjänsten tills ett beslut fattas." } },
              { label: { en: "Monitoring needs a licence", sv: "Övervakningen kräver licens" }, text: { en: "The monitoring vendor says the extended logging you want needs a licence upgrade, with a price and a week's lead time.", sv: "Leverantören av övervakningen säger att den utökade loggning ni vill ha kräver en licensuppgradering, med en kostnad och en veckas leveranstid." }, fact: { en: "Full monitoring needs a licence upgrade with a week's lead time.", sv: "Full övervakning kräver en licensuppgradering med en veckas leveranstid." }, reopen: true }
            ] },
            { id: "i6", when: { chosen: "B" }, title: { en: "Waiting for the safeguards", sv: "I väntan på skyddet" }, outcomes: [
              { label: { en: "Customers prefer safe", sv: "Kunderna föredrar säkert" }, text: { en: "Two key customers, told why services will come later, say they prefer a safe restart to a fast one.", sv: "Två nyckelkunder som fått veta varför tjänsterna kommer senare säger att de föredrar en säker start framför en snabb." }, fact: { en: "Two key customers said they prefer a safe restart to a fast one.", sv: "Två nyckelkunder sa att de föredrar en säker start framför en snabb." } },
              { label: { en: "The paper pile grows", sv: "Pappershögen växer" }, text: { en: "Every day without business systems adds to the paper backlog. Finance says clearing it now needs extra temporary staff.", sv: "Varje dag utan verksamhetssystem gör pappershögen större. Ekonomi säger att det nu krävs extra tillfällig personal för att beta av den." }, fact: { en: "The paper backlog now needs extra temporary staff to clear.", sv: "Pappershögen kräver nu extra tillfällig personal för att betas av." }, reopen: true },
              { label: { en: "One signature", sv: "En underskrift" }, text: { en: "The CISO signs the residual-risk acceptance for the order, then asks whether the CEO should sign it too.", sv: "Informationssäkerhetschefen skriver under riskacceptansen för ordningen, och frågar sedan om inte vd också borde skriva under." }, fact: { en: "The CISO has signed the residual-risk acceptance alone.", sv: "Informationssäkerhetschefen har ensam skrivit under riskacceptansen." } }
            ] },
            { id: "i7", when: { chosen: "C" }, title: { en: "Invoices go out", sv: "Fakturorna går ut" }, outcomes: [
              { label: { en: "Cash comes in", sv: "Pengarna kommer in" }, text: { en: "Within a day, several customers pay outstanding invoices, and finance reports that the cash position has stabilised.", sv: "Inom ett dygn betalar flera kunder utestående fakturor, och ekonomi rapporterar att likviditeten har stabiliserats." }, fact: { en: "Several customers paid outstanding invoices within a day.", sv: "Flera kunder betalade utestående fakturor inom ett dygn." } },
              { label: { en: "Nobody trusts an invoice", sv: "Ingen litar på en faktura" }, text: { en: "After last week's fake invoices, many customers refuse to pay any invoice from you without a phone call first.", sv: "Efter förra veckans falska fakturor vägrar många kunder betala någon faktura från er utan att först ringa." }, fact: { en: "Many customers will not pay your invoices without a phone check.", sv: "Många kunder betalar inte era fakturor utan att först ringa och kontrollera." }, reopen: true },
              { label: { en: "Last quarter's prices", sv: "Förra kvartalets priser" }, text: { en: "Invoicing needs current prices, which sit in the warehouse system that is still offline. Finance is using last quarter's price list.", sv: "Faktureringen behöver aktuella priser, som ligger i lagersystemet som fortfarande är nere. Ekonomi använder förra kvartalets prislista." }, fact: { en: "Invoices are being priced from last quarter's price list.", sv: "Fakturorna prissätts utifrån förra kvartalets prislista." } }
            ] },
            { id: "i8", when: { chosen: "C" }, title: { en: "Cash before cargo", sv: "Pengar före gods" }, outcomes: [
              { label: { en: "The bank relaxes", sv: "Banken slappnar av" }, text: { en: "Your bank's relationship manager says that restored invoicing reassures the bank about the company's cash, for now.", sv: "Er kontaktperson på banken säger att den återställda faktureringen lugnar banken när det gäller företagets likviditet, för tillfället." }, fact: { en: "Your bank is reassured, for now, by invoicing being restored.", sv: "Er bank är lugnad, för tillfället, av att faktureringen är återställd." } },
              { label: { en: "The warehouse feels second", sv: "Lagret känner sig åsidosatt" }, text: { en: "The warehouse team learns that invoicing came back first and asks whether management cares more about billing than about them.", sv: "Lagerpersonalen får veta att faktureringen kom tillbaka först och frågar om ledningen bryr sig mer om fakturor än om dem." }, fact: { en: "The warehouse team feels invoicing was put before them.", sv: "Lagerpersonalen upplever att faktureringen prioriterades före dem." } },
              { label: { en: "A change nobody can trace", sv: "En ändring som ingen kan spåra" }, text: { en: "On the first night, the bank details on a customer record in invoicing are changed. It was probably a clerk correcting an error, but there are no logs to prove it.", sv: "Första natten ändras bankuppgifterna på en kundpost i faktureringen. Det var troligen en handläggare som rättade ett fel, men det finns inga loggar som visar det." }, fact: { en: "A bank-detail change in invoicing could not be traced to a person.", sv: "En ändring av bankuppgifter i faktureringen gick inte att knyta till någon." }, reopen: true }
            ] }
          ],
          discussionMinutes: 10
        },
        facilitator: {
          notes: { en: "Close the exercise on ownership: who accepts which risk, in writing. Leave time for the debrief.", sv: "Avsluta övningen med ägarskap: vem accepterar vilken risk, skriftligt. Lämna tid till utvärderingen." },
          expected: { en: "Identity and monitoring before services; a documented recovery order; a named owner of residual risk.", sv: "Identitet och övervakning före tjänsterna; en dokumenterad återställningsordning; en utsedd ägare av den kvarstående risken." },
          hints: [
            { en: "Ask: if the attacker returns on Wednesday, who will say they accepted that risk?", sv: "Fråga: om angriparen kommer tillbaka på onsdag, vem kommer att säga att den accepterade den risken?" },
            { en: "Ask: what do you need to recreate first, and from where?", sv: "Fråga: vad behöver ni återskapa först, och varifrån?" }
          ]
        }
      }
    ],

    resolution: {
      type: "partial",
      text: {
        en: "Operations recover over the following weeks. The data cannot be un-leaked: notification, customer support and the regulator's review continue long after the systems are back.",
        sv: "Verksamheten återhämtar sig under de följande veckorna. Det som har läckt går inte att ta tillbaka: anmälan, kundstöd och tillsynsmyndighetens granskning fortsätter långt efter att systemen är tillbaka."
      }
    },

    debrief: {
      keyLessons: [
        { en: "Backup monitoring is a security control: two days of ignored warnings removed the most important recovery option.", sv: "Övervakning av säkerhetskopior är en säkerhetsåtgärd: två dygns ignorerade varningar tog bort det viktigaste återställningsalternativet." },
        { en: "Known, exploited vulnerabilities on internet-facing systems must be patched within days — on every node, with verification.", sv: "Kända, utnyttjade sårbarheter i internetexponerade system måste patchas inom dagar – på varje nod, med kontroll." },
        { en: "Treat attacker claims as hypotheses to test, neither as bluff nor as fact.", sv: "Behandla angriparens påståenden som hypoteser att pröva, varken som bluff eller som fakta." },
        { en: "Authority to disrupt the business must be clear before the incident, especially outside office hours.", sv: "Mandatet att avbryta verksamheten måste vara tydligt före incidenten, särskilt utanför kontorstid." },
        { en: "Recovery without verified identity hygiene invites re-compromise.", sv: "Återställning utan verifierad identitetsmiljö bäddar för ett nytt intrång." }
      ],
      assumptionsVsReality: [
        { assumption: { en: "We can restore from backup.", sv: "Vi kan återställa från backup." }, reality: { en: "Online backups were encrypted 48 hours before the attack became visible.", sv: "De uppkopplade säkerhetskopiorna krypterades 48 timmar innan angreppet blev synligt." }, stage: "p2" },
        { assumption: { en: "It began with a phishing email.", sv: "Det började med ett nätfiskemejl." }, reality: { en: "Valid credentials through an unpatched VPN node, five days earlier.", sv: "Giltiga inloggningsuppgifter via en opatchad VPN-nod, fem dygn tidigare." }, stage: "p3" },
        { assumption: { en: "It is an outage, not a data breach.", sv: "Det är ett avbrott, inte ett dataintrång." }, reality: { en: "{{num.gbExfil}} GB was exfiltrated, including personal data.", sv: "{{num.gbExfil}} GB exfiltrerades, inklusive personuppgifter." }, stage: "p4" },
        { assumption: { en: "Password resets remove the attacker.", sv: "Lösenordsbyten får ut angriparen." }, reality: { en: "A scheduled task on the domain controller recreated an administrator account every night.", sv: "En schemalagd aktivitet på domänkontrollanten återskapade ett administratörskonto varje natt." }, stage: "p6" }
      ],
      strengthsToLookFor: [
        { en: "Escalation and an incident log within minutes", sv: "Eskalering och incidentlogg inom några minuter" },
        { en: "Network isolation rather than power-off, to preserve evidence", sv: "Isolering via nätverket i stället för avstängning, för att bevara spår" },
        { en: "Early involvement of the DPO and legal counsel", sv: "Tidig involvering av dataskyddsombud och jurist" },
        { en: "One spokesperson and a steady rhythm of updates", sv: "En talesperson och en jämn rytm i lägesrapporteringen" }
      ],
      commonGaps: [
        { en: "Nobody owns the decision to stop operations at night", sv: "Ingen äger beslutet att stoppa verksamheten nattetid" },
        { en: "Backups assumed usable without verification", sv: "Säkerhetskopior antas fungera utan kontroll" },
        { en: "The 72-hour clock counted from confirmation instead of awareness", sv: "72-timmarsfristen räknas från bekräftelse i stället för från kännedom" },
        { en: "Contractor and service accounts forgotten in credential resets", sv: "Konsult- och tjänstekonton glöms bort vid lösenordsbyten" }
      ],
      suggestedActions: [
        { text: { en: "Alert on backup job warnings and test restores monthly, including an offline or immutable copy.", sv: "Larma på varningar i backupjobben och testa återställning varje månad, inklusive en frånkopplad eller oföränderlig kopia." }, ownerRole: "itOps", priority: "high" },
        { text: { en: "Patch internet-facing appliances within 72 hours of a critical advisory, and verify every node.", sv: "Patcha internetexponerade enheter inom 72 timmar efter ett kritiskt säkerhetsmeddelande och kontrollera varje nod." }, ownerRole: "ciso", priority: "high" },
        { text: { en: "Require phishing-resistant MFA and managed devices for contractor VPN access.", sv: "Kräv nätfiskeresistent MFA och hanterade enheter för konsulters VPN-åtkomst." }, ownerRole: "ciso", priority: "high" },
        { text: { en: "Document who may disrupt operations out of hours, and how to reach them.", sv: "Dokumentera vem som får avbryta verksamheten utanför kontorstid och hur personen nås." }, ownerRole: "ceo", priority: "medium" },
        { text: { en: "Agree a board-approved position on ransom payment before it is needed.", sv: "Ta fram ett styrelseförankrat ställningstagande om lösensummor innan det behövs." }, ownerRole: "legal", priority: "medium" },
        { text: { en: "Prepare notification templates and a 72-hour timeline for the DPO and communications.", sv: "Förbered mallar för anmälan och en 72-timmarsplan för dataskyddsombud och kommunikation." }, ownerRole: "dpo", priority: "medium" }
      ]
    }
  });
})();
