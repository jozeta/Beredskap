/*
 * s10-msp-compromise.js — "The Keys Were With Someone Else" (archetype D).
 *
 * The managed service provider's remote-management tool runs an unknown script
 * → the MSP is unreachable because the MSP itself is breached → MSP admin
 * accounts are used across all its customers → the contract has no incident
 * clauses → nobody in-house holds admin access → timed ransomware sits on
 * machines your EDR does not cover → the national CSIRT coordinates all MSP
 * customers → building independence takes months.
 */
(function () {
  "use strict";

  const BK = window.BK;
  const { L, q, ch, inj, dec, fac, act, avr, kpi, line, pb, ir, io } = BK.scenarios.h;

  BK.scenarios.register({
    id: "s10-msp-compromise",
    version: 1,
    category: "third-party",
    archetype: "third-party-origin",
    emblem: "msp",
    title: L(["The Keys Were With Someone Else", "Nycklarna låg hos någon annan"]),
    summary: L([
      "On a holiday eve, your IT provider's remote-management tool starts running a script nobody ordered. The provider does not answer. Then you discover who actually holds the keys to your network.",
      "En helgdagsafton börjar er IT-leverantörs verktyg för fjärrförvaltning köra ett skript som ingen har beställt. Leverantören svarar inte. Sedan upptäcker ni vem som egentligen har nycklarna till ert nätverk."
    ]),
    learningObjectives: [
      { id: "lo1", text: L(["Contain an attack that arrives through a trusted provider", "Begränsa ett angrepp som kommer via en betrodd leverantör"]), teaser: L(["When help becomes a risk", "När hjälp blir en risk"]) },
      { id: "lo2", text: L(["Regain independent administrative control", "Återta egen administrativ kontroll"]), teaser: L(["Standing on your own feet", "Att stå på egna ben"]) },
      { id: "lo3", text: L(["Act when contracts and providers fail you", "Agera när avtal och leverantörer sviker"]), teaser: L(["When agreements meet reality", "När avtal möter verkligheten"]) },
      { id: "lo4", text: L(["Coordinate with other victims and national bodies", "Samordna med andra drabbade och nationella myndigheter"]), teaser: L(["You are not the only one", "Ni är inte ensamma"]) }
    ],
    mitre: ["T1199", "T1072", "T1219", "T1078", "T1059", "T1486"],
    frameworks: {
      nistCsf: ["GV.SC", "GV.RR", "ID.AM", "PR.AA", "DE.CM", "RS.MA", "RS.MI", "RS.CO", "RC.RP"],
      iso27001: ["A.5.19", "A.5.20", "A.5.21", "A.5.22", "A.5.24", "A.5.26", "A.5.30", "A.8.2", "A.8.7"]
    },
    minStages: 4,
    maxStages: 8,
    constraints: { startWindow: "holiday-eve", sectors: ["retail", "logistics", "manufacturing", "education", "public", "healthcare"] },
    actor: { types: ["criminal"], motivation: L(["Mass ransomware deployment through a service provider", "Massutrullning av ransomware via en tjänsteleverantör"]), capability: "high" },
    variables: {
      hosts: { min: 40, max: 2000, step: 10, scaleBy: "size" },
      blockedPct: { min: 45, max: 85 },
      mspCustomers: { min: 25, max: 120 },
      unprotected: { min: 5, max: 300, scaleBy: "size" },
      newMspMonths: { min: 3, max: 9 },
      unprotectedPct: { derive: (v) => Math.max(1, Math.round((100 * v.unprotected) / v.hosts)) }
    },
    roles: ["incidentCommander", "ciso", "cio", "itOps", "socLead", "supplierManager", "serviceOwner", "legal", "comms", "ceo"],

    groundTruth: {
      rootCause: L([
        "The attackers compromised {{supplier.msp}} through an internet-exposed administration console for its remote-management server. From there they used the MSP's own administrator accounts — present in the networks of all {{num.mspCustomers}} customers — to push a script that disabled protection and staged ransomware timed for the holiday night. Your organisation held no independent administrative access; all privileged credentials were stored at the MSP.",
        "Angriparna komprometterade {{supplier.msp}} via en internetexponerad administrationskonsol för leverantörens server för fjärrförvaltning. Därifrån använde de leverantörens egna administratörskonton – som fanns i nätverken hos alla {{num.mspCustomers}} kunder – för att skicka ut ett skript som stängde av skyddet och placerade ut ransomware som var inställd att utlösas under helgnatten. Er organisation hade ingen egen administrativ åtkomst; alla privilegierade inloggningsuppgifter förvarades hos leverantören."
      ]),
      attackerTimeline: [
        { at: -10080, text: L(["MSP's remote-management admin console compromised.", "Leverantörens administrationskonsol för fjärrförvaltning komprometteras."]) },
        { at: -4320, text: L(["Customer networks mapped using MSP admin accounts.", "Kundnätverken kartläggs med leverantörens administratörskonton."]) },
        { at: -10, text: L(["Script pushed to all customers through the remote-management tool.", "Skript skickas ut till alla kunder via verktyget för fjärrförvaltning."]) },
        { at: 0, text: L(["Script runs: disables protection, stages ransomware.", "Skriptet körs: stänger av skyddet och placerar ut ransomware."]) },
        { at: 1980, text: L(["Ransomware set to trigger on unprotected machines.", "Ransomware inställd att utlösas på oskyddade datorer."]) }
      ]
    },

    hiddenFacts: [
      { id: "hf-msp", revealStage: "p2", text: L(["The MSP itself was breached through an exposed admin console; its tool is being used against all its customers.", "Leverantören själv har drabbats av ett intrång via en exponerad administrationskonsol; dess verktyg används mot alla dess kunder."]) },
      { id: "hf-admins", revealStage: "p3", text: L(["The MSP's administrator accounts exist in your network with full rights and are used by the attackers.", "Leverantörens administratörskonton finns i ert nätverk med fullständiga rättigheter och används av angriparna."]) },
      { id: "hf-noaccess", revealStage: "p5", text: L(["Nobody in-house holds privileged credentials; all of them are stored at the MSP.", "Ingen internt har privilegierade inloggningsuppgifter; alla förvaras hos leverantören."]) },
      { id: "hf-timed", revealStage: "p6", text: L(["Ransomware is staged on {{num.unprotected}} machines your EDR does not cover, timed to trigger at night.", "Ransomware finns utplacerad på {{num.unprotected}} datorer som ert EDR inte täcker, inställd att utlösas nattetid."]) }
    ],

    stages: [
      {
        id: "p1",
        mandatory: true,
        clock: 0,
        title: L(["A script nobody ordered", "Ett skript som ingen har beställt"]),
        narrative: L([
          "{{time.T+0|day|cap}}, {{time.T+0|clock}}. Most staff have already left for the holiday. Your IT is run by {{supplier.msp}}, an outside provider; your own IT team is two people.\n\nThe {{env.edr}} console lights up: the provider's remote-management agent is running a script called “maintenance” on {{num.hosts}} machines. Nobody ordered any maintenance, and the script is trying to switch off your security tools.",
          "{{time.T+0|day|cap}}, klockan {{time.T+0|clock}}. De flesta har redan gått för helgen. Er IT drivs av {{supplier.msp}}, en extern leverantör; ert eget IT-team består av två personer.\n\n{{env.edr}}-konsolen lyser upp: leverantörens fjärrhanteringsagent kör ett skript som heter ”maintenance” på {{num.hosts}} datorer. Ingen har beställt något underhåll, och skriptet försöker stänga av era säkerhetsverktyg."
        ]),
        injects: [
          inj("i1-1", 0, "edrAlert", "edr", "critical", "confirmed", [
            "The remote-management agent started a script that tries to disable endpoint protection and delete shadow copies. Blocked on {{num.blockedPct}} % of machines so far.",
            "Fjärrförvaltningsagenten startade ett skript som försöker stänga av klientskyddet och radera skuggkopior. Blockerat på {{num.blockedPct}} % av datorerna hittills."
          ], { headline: ["{{env.edrAlert|cap}}: provider tool running hostile script", "{{env.edrAlert|cap}}: leverantörens verktyg kör fientligt skript"], tests: ["lo1"] }),
          inj("i1-2", 20, "chat", "person.itOps", "high", "confirmed", [
            "“That's the MSP's agent — it runs on everything. If we block it we can't get support from them at all.”",
            "”Det är leverantörens agent – den finns på allt. Om vi blockerar den kan vi inte få någon support alls från dem.”"
          ], { tests: ["lo1"] })
        ],
        charts: [{
          id: "c1-script", type: "line", markers: "injects",
          title: L(["Script executions per minute", "Skriptkörningar per minut"]), unit: L(["executions", "körningar"]),
          data: line(["Executions", "Körningar"], -20, 40, 2, (x, ctx) => (x < -10 ? 0 : (ctx.vars.hosts / 12) * Math.exp(-Math.max(0, x) / 15) + ctx.rng.int(0, 4)))
        }],
        questions: {
          technical: [
            q("Can you block the provider's agent without losing control of your own network?", "Kan ni blockera leverantörens agent utan att förlora kontrollen över ert eget nätverk?", ["itOps", "socLead"]),
            q("What did the script do on the machines where it was not blocked?", "Vad gjorde skriptet på de datorer där det inte blockerades?", ["socLead"]),
            q("Which other accounts and tools does the provider use in your environment?", "Vilka andra konton och verktyg använder leverantören i er miljö?", ["itOps", "ciso"])
          ],
          executive: [
            q("Who can decide to cut off your IT provider on a holiday eve?", "Vem kan besluta att stänga ute er IT-leverantör en helgdagsafton?", ["cio", "ceo"]),
            q("Who do you call at the provider, and what if nobody answers?", "Vem ringer ni hos leverantören, och vad händer om ingen svarar?", ["supplierManager", "cio"]),
            q("Who is available over the holiday?", "Vem finns tillgänglig under helgen?", ["incidentCommander"])
          ]
        },
        challenges: [ch("Your own IT team is two people; everything else is the provider.", "Ert eget IT-team består av två personer; allt annat är leverantören.")],
        decision: dec("d1", "cio", ["What do you do about the provider's agent?", "Vad gör ni med leverantörens agent?"], [
          ["Block the agent and the provider's remote access at the firewall now.", "Blockera agenten och leverantörens fjärråtkomst i brandväggen nu."],
          ["Call the provider first and act on their advice.", "Ring leverantören först och agera enligt deras råd."],
          ["Let EDR handle it and monitor.", "Låt EDR hantera det och bevaka."]
        ], {
          knowns: [["The provider's tool is running a hostile script.", "Leverantörens verktyg kör ett fientligt skript."]],
          uncertainties: [["Whether the provider knows.", "Om leverantören vet om det."]],
          tradeoffs: {
            operational: ["Blocking removes all provider support.", "Att blockera tar bort allt stöd från leverantören."],
            security: ["The agent is the attacker's channel right now.", "Agenten är angriparens kanal just nu."],
            legal: ["The contract may not foresee you blocking the provider.", "Avtalet förutser kanske inte att ni blockerar leverantören."],
            reputational: ["Being slow on a holiday eve is understandable but costly.", "Att vara långsam en helgdagsafton är förståeligt men dyrt."]
          },
          evaluation: [["Cuts the hostile channel without waiting for the provider", "Stänger den fientliga kanalen utan att vänta på leverantören"]],
          pushback: {
            A: [
              pb(["It already ran", "Det har redan körts"], ["Blocking the agent stops the next command, not the last one. On the machines where EDR did not block it, the script has already run. Do you now go through them one by one with a team of two, on a holiday eve?", "Att blockera agenten stoppar nästa kommando, inte det förra. På de datorer där EDR inte stoppade det har skriptet redan körts. Går ni nu igenom dem en och en med ett team på två personer, en helgdagsafton?"]),
              pb(["The contract does not allow it", "Avtalet tillåter det inte"], ["Your supplier manager warns that cutting the provider off without notice may let them reject responsibility for anything that happens from now on. On a holiday eve, that means you carry it all. Are you ready to own every consequence yourselves?", "Er leverantörsansvarige varnar för att leverantören kan avsäga sig ansvaret för allt som händer från och med nu om ni stänger ute dem utan förvarning. En helgdagsafton betyder det att ni bär allt själva. Är ni beredda att äga varje konsekvens själva?"]),
              pb(["Two people, every request", "Två personer, varje ärende"], ["With the agent blocked, everything the provider did through it now lands on your two IT staff. Holiday staff are already asking for password resets and access to shared folders. Who handles that, while also handling the attack?", "Med agenten blockerad hamnar allt som leverantören gjorde genom den på era två IT-medarbetare. Personal som jobbar över helgen ber redan om nya lösenord och åtkomst till delade mappar. Vem tar hand om det, samtidigt som angreppet hanteras?"])
            ],
            B: [
              pb(["Number six in the queue", "Nummer sex i kön"], ["The provider's support line puts you in a queue: you are number six, on a holiday eve. Meanwhile the script keeps running. How long do you hold before you act without them?", "Leverantörens supportlinje sätter er i kö: ni är nummer sex, en helgdagsafton. Under tiden fortsätter skriptet att köras. Hur länge väntar ni innan ni agerar utan dem?"]),
              pb(["Who is giving the advice?", "Vem ger rådet?"], ["The script is coming from the provider's own tool. Whoever answers may not know what their tool is doing, or may be the one doing it. How will you know their advice is safe to follow?", "Skriptet kommer från leverantörens eget verktyg. Den som svarar kanske inte vet vad verktyget gör, eller är kanske den som gör det. Hur vet ni att deras råd är säkert att följa?"]),
              pb(["The CISO objects", "CISO:n invänder"], ["Your CISO: “Their tool is the one attacking us, and we are asking them whether to stop it.” The CIO wants to follow the provider's lead. Who has the final word while the script is still running?", "Er CISO: ”Det är deras verktyg som angriper oss, och vi frågar dem om vi ska stoppa det.” CIO:n vill följa leverantörens linje. Vem har sista ordet medan skriptet fortfarande körs?"])
            ],
            C: [
              pb(["Not one hundred percent", "Inte hundra procent"], ["EDR has blocked the script on {{num.blockedPct}} % of machines. You are monitoring a number that is not one hundred. What exactly are you watching on the machines where it was not blocked?", "EDR har stoppat skriptet på {{num.blockedPct}} % av datorerna. Ni bevakar en siffra som inte är hundra. Vad är det egentligen ni bevakar på de datorer där det inte stoppades?"]),
              pb(["It targets the watcher", "Det siktar på vakten"], ["The script is trying to switch off your security tools, the same tools you are relying on to handle it. On any machine where it succeeds, your monitoring goes quiet. Are you watching the attack, or just not seeing it?", "Skriptet försöker stänga av era säkerhetsverktyg, samma verktyg som ni förlitar er på för att hantera det. På varje dator där det lyckas tystnar er bevakning. Bevakar ni angreppet, eller ser ni det bara inte?"]),
              pb(["Who watches tonight?", "Vem vakar i natt?"], ["Monitoring means someone awake all night. Your two IT staff are about to leave for the holiday, and nobody else can read the console. Who stays, for how long, and what will make them call you?", "Bevakning innebär att någon är vaken hela natten. Era två IT-medarbetare är på väg hem för helgen, och ingen annan kan läsa konsolen. Vem stannar, hur länge, och vad ska få dem att ringa er?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["The agent is blocked", "Agenten är blockerad"], [
              io(["Executions stop", "Körningarna upphör"], ["Within minutes, script executions drop to zero on the console. Someone says “that's it, then” and starts packing up for the holiday.", "Inom några minuter sjunker antalet skriptkörningar till noll i konsolen. Någon säger ”då var det klart” och börjar packa ihop inför helgen."], ["Script executions stopped within minutes of the block.", "Skriptkörningarna upphörde inom några minuter efter blockeringen."]),
              io(["The backup fails", "Säkerhetskopieringen misslyckas"], ["Tonight's backup job, which runs through the provider's remote access, fails at once. Your IT staff ask whether to open a narrow gap just for the backups.", "Kvällens säkerhetskopiering, som går via leverantörens fjärråtkomst, misslyckas direkt. Era IT-medarbetare frågar om de ska öppna en smal lucka bara för säkerhetskopiorna."], ["Tonight's backup job failed after the block.", "Kvällens säkerhetskopiering misslyckades efter blockeringen."], { reopen: true }),
              io(["Agents keep calling home", "Agenterna ringer hem"], ["The blocked agents keep trying to reach the provider's server every minute, and the firewall log fills up. Is that just the software, or is something waiting for the door to open?", "De blockerade agenterna försöker nå leverantörens server varje minut, och brandväggsloggen fylls. Är det bara programvaran, eller väntar något på att dörren ska öppnas?"], ["Blocked agents keep trying to reach the provider every minute.", "De blockerade agenterna försöker nå leverantören varje minut."])
            ]),
            ir("i2", { notChosen: "A" }, ["The agent stays connected", "Agenten är kvar"], [
              io(["Machines go quiet", "Datorer tystnar"], ["Several machines that were reporting to the EDR console a moment ago have gone silent. The script may have succeeded in switching off their protection.", "Flera datorer som nyss rapporterade till EDR-konsolen har tystnat. Skriptet kan ha lyckats stänga av deras skydd."], ["Several machines stopped reporting to the EDR console tonight.", "Flera datorer slutade rapportera till EDR-konsolen i kväll."], { reopen: true }),
              io(["A quiet half hour", "En lugn halvtimme"], ["For the next half hour, no new script runs appear. It looks as if EDR has it under control, and the urge to go home grows.", "Under nästa halvtimme syns inga nya skriptkörningar. Det ser ut som att EDR har läget under kontroll, och lusten att gå hem växer."], ["No new script runs appeared in the following half hour.", "Inga nya skriptkörningar syntes under den följande halvtimmen."]),
              io(["“Scheduled maintenance”", "”Planerat underhåll”"], ["The provider's status page briefly shows “scheduled maintenance”, then stops loading. Was it planned after all, or is the page wrong?", "Leverantörens statussida visar en kort stund ”planerat underhåll” och slutar sedan att laddas. Var det planerat ändå, eller visar sidan fel?"], ["The provider's status page briefly showed “scheduled maintenance”.", "Leverantörens statussida visade en kort stund ”planerat underhåll”."])
            ]),
            ir("i3", { chosen: "A" }, ["Cutting the provider off", "Att stänga ute leverantören"], [
              io(["The CEO backs it", "Vd:n står bakom"], ["Reached on holiday, the CEO replies in writing within minutes: “Right call. Keep it blocked.” The room has its mandate.", "Vd:n nås på ledigheten och svarar skriftligt inom några minuter: ”Rätt beslut. Håll det blockerat.” Rummet har sitt mandat."], ["The CEO backed the block in writing.", "Vd:n ställde sig skriftligt bakom blockeringen."]),
              io(["An update that never lands", "En uppdatering som aldrig kommer fram"], ["A planned update to a business application was due to be pushed through the agent tonight. It fails, and the application's owner says the old version will not work with a partner's system after the holiday.", "En planerad uppdatering av ett verksamhetssystem skulle skickas ut via agenten i kväll. Den misslyckas, och systemägaren säger att den gamla versionen inte fungerar mot en partners system efter helgen."], ["A planned application update failed because of the block.", "En planerad uppdatering av ett verksamhetssystem misslyckades på grund av blockeringen."]),
              io(["“Connectivity lost”", "”Anslutningen förlorad”"], ["An automatic email arrives from the provider's ticket system: “customer connectivity lost — please check your firewall”. It looks routine. Is anyone at the other end reading it?", "Ett automatiskt mejl kommer från leverantörens ärendesystem: ”anslutning till kund förlorad – kontrollera er brandvägg”. Det ser rutinmässigt ut. Läser någon i andra änden?"], ["The provider's ticket system flagged your connection as lost.", "Leverantörens ärendesystem flaggade er anslutning som förlorad."])
            ]),
            ir("i4", { chosen: "A" }, ["Life behind the block", "Livet bakom blockeringen"], [
              io(["The insurer agrees", "Försäkringsbolaget håller med"], ["Your cyber insurer's hotline opens a case and calls blocking the agent a sensible first step. Someone outside the room thinks you got it right.", "Ert cyberförsäkringsbolags jourlinje öppnar ett ärende och kallar blockeringen av agenten ett klokt första steg. Någon utanför rummet tycker att ni gjorde rätt."], ["The cyber insurer opened a case and endorsed the block.", "Cyberförsäkringsbolaget öppnade ett ärende och stödde blockeringen."]),
              io(["A licence that phones home", "En licens som ringer hem"], ["A core business application checks its licence through the provider's server. It now warns it will stop working within a day unless it can reach it again.", "Ett centralt verksamhetssystem kontrollerar sin licens via leverantörens server. Det varnar nu för att det slutar fungera inom ett dygn om det inte når servern igen."], ["A core application warns it will stop without the provider's server.", "Ett centralt verksamhetssystem varnar för att det slutar fungera utan leverantörens server."], { reopen: true }),
              io(["“Just my department”", "”Bara min avdelning”"], ["A manager whose remote support session dropped mid-fix asks for the block to be lifted for their department only, “just for an hour”. They sound reasonable.", "En chef vars fjärrsupportsession bröts mitt i en åtgärd ber att blockeringen hävs bara för hens avdelning, ”bara en timme”. Hen låter rimlig."], ["A manager asked for the block to be lifted for one department.", "En chef bad att blockeringen skulle hävas för en avdelning."])
            ]),
            ir("i5", { chosen: "B" }, ["On hold", "I kö"], [
              io(["“Aware of an issue”", "”Medvetna om ett problem”"], ["After a long wait, a first-line agent answers: they are “aware of an issue” and will escalate. It is not advice, but it sounds like someone is on it.", "Efter en lång väntan svarar en supportmedarbetare: de är ”medvetna om ett problem” och ska eskalera. Det är inget råd, men det låter som att någon tar hand om det."], ["A first-line agent said the provider was “aware of an issue”.", "En supportmedarbetare sa att leverantören var ”medveten om ett problem”."]),
              io(["A second round", "En andra omgång"], ["While you are on hold, the console shows a second, smaller burst of script executions. Every minute in the queue is a minute the agent stays open.", "Medan ni står i kö visar konsolen en andra, mindre topp av skriptkörningar. Varje minut i kön är en minut som agenten står öppen."], ["A second burst of script executions ran while you waited.", "En andra topp av skriptkörningar kördes medan ni väntade."], { reopen: true }),
              io(["Away until after the holiday", "Borta till efter helgen"], ["The account manager's email replies automatically: away until after the holiday, with a deputy's number. The deputy's phone rings out.", "Kundansvariges e-post svarar automatiskt: borta till efter helgen, med ett nummer till en ersättare. Ersättarens telefon går fram men ingen svarar."], ["The account manager is away and the deputy did not answer.", "Kundansvarige är borta och ersättaren svarade inte."])
            ]),
            ir("i6", { chosen: "B" }, ["Their advice", "Deras råd"], [
              io(["“Routine maintenance”", "”Rutinunderhåll”"], ["An agent looks at your description and says it sounds like routine maintenance: leave the agent alone and it will finish. Some in the room are relieved; the console says otherwise.", "En supportmedarbetare lyssnar på er beskrivning och säger att det låter som rutinunderhåll: låt agenten vara så blir den klar. Några i rummet blir lättade; konsolen säger något annat."], ["A provider agent called the script routine maintenance.", "En medarbetare hos leverantören kallade skriptet rutinunderhåll."], { reopen: true }),
              io(["They want a password", "De vill ha ett lösenord"], ["The person on the line asks for one of your local admin passwords “to check from our side”. It may be normal practice. It may not.", "Personen i luren ber om ett av era lokala administratörslösenord ”för att kontrollera från vår sida”. Det kan vara normal praxis. Det kan också vara något annat."], ["The person on the provider's line asked for an admin password.", "Personen på leverantörens linje bad om ett administratörslösenord."]),
              io(["The call drops", "Samtalet bryts"], ["After twenty minutes on hold, the call drops. When you ring back, you are at the end of the queue again.", "Efter tjugo minuter i kö bryts samtalet. När ni ringer igen hamnar ni sist i kön."], ["The call to the provider dropped after twenty minutes on hold.", "Samtalet till leverantören bröts efter tjugo minuter i kö."])
            ]),
            ir("i7", { chosen: "C" }, ["EDR on its own", "EDR på egen hand"], [
              io(["The vendor is satisfied", "Leverantören är nöjd"], ["The EDR vendor's support confirms the blocks on their side and says no further action is needed on protected machines. It sounds final.", "EDR-leverantörens support bekräftar blockeringarna från sin sida och säger att inga fler åtgärder behövs på skyddade datorer. Det låter slutgiltigt."], ["The EDR vendor said no further action was needed on protected machines.", "EDR-leverantören sa att inga fler åtgärder behövdes på skyddade datorer."]),
              io(["A business app quarantined", "Ett verksamhetssystem i karantän"], ["Blocking the script, EDR also quarantines a file a business application needs. The application stops for the holiday staff, and the owner asks you to release it.", "När EDR stoppar skriptet sätter det också en fil som ett verksamhetssystem behöver i karantän. Systemet slutar fungera för helgpersonalen, och ägaren ber er släppa filen."], ["EDR quarantined a file a business application needs.", "EDR satte en fil som ett verksamhetssystem behöver i karantän."], { reopen: true }),
              io(["A wall of alerts", "En vägg av larm"], ["The console fills with hundreds of alerts, most of them the same block repeated. The one person reading them is not sure what they might be missing.", "Konsolen fylls av hundratals larm, de flesta samma blockering om och om igen. Den enda som läser dem är osäker på vad hen kan missa."], ["The EDR console filled with hundreds of repeated alerts.", "EDR-konsolen fylldes av hundratals upprepade larm."])
            ]),
            ir("i8", { chosen: "C" }, ["Watching overnight", "Vaka över natten"], [
              io(["A volunteer stays", "En frivillig stannar"], ["One of your two IT staff volunteers to stay, and the first hours of watching bring nothing new. The plan seems to work.", "En av era två IT-medarbetare erbjuder sig att stanna, och de första timmarnas bevakning visar inget nytt. Planen verkar fungera."], ["One IT staff member volunteered to watch the console overnight.", "En IT-medarbetare erbjöd sig att bevaka konsolen under natten."]),
              io(["A new command", "Ett nytt kommando"], ["The watcher sees the agent receive a new command on a few machines. EDR blocks it on most of them, but not all.", "Den som vakar ser agenten ta emot ett nytt kommando på några datorer. EDR stoppar det på de flesta, men inte på alla."], ["The agent received a new command on a few machines tonight.", "Agenten tog emot ett nytt kommando på några datorer i kväll."], { reopen: true }),
              io(["Hourly updates, please", "Uppdateringar varje timme, tack"], ["The CEO asks for an update every hour. Writing them takes the watcher away from the console each time.", "Vd:n vill ha en uppdatering varje timme. Att skriva dem tar den som vakar bort från konsolen varje gång."], ["The CEO asked for hourly updates from the watcher.", "Vd:n bad om uppdateringar varje timme från den som vakar."])
            ])
          ]
        }),
        facilitator: fac(
          ["The tool you rely on is the weapon. Watch the dependency anxiety.", "Verktyget ni är beroende av är vapnet. Se hur beroendet skapar oro."],
          ["Provider access blocked at the network edge immediately, with an attempt to reach the provider in parallel.", "Leverantörens åtkomst blockerad i nätkanten omedelbart, med försök att nå leverantören parallellt."],
          [["Ask: what is the worst thing the agent could do in the next hour?", "Fråga: vad är det värsta agenten kan göra den närmaste timmen?"]]
        )
      },
      {
        id: "p2",
        mandatory: true,
        clock: 60,
        title: L(["Nobody answers", "Ingen svarar"]),
        twist: L(["You are not the target — your provider is. The provider itself has been breached.", "Det är inte ni som är målet – det är er leverantör. Leverantören har själv drabbats av ett intrång."]),
        twistKind: "cause",
        branches: [
          { when: { decision: "d1", option: "A" }, narrativeAppend: { en: "Because the provider's remote access was blocked, the patching and backups that run through it stopped as well.", sv: "Eftersom leverantörens fjärråtkomst blockerades stoppades även de uppdateringar och säkerhetskopieringar som går via den." } }
        ],
        assumptionChallenged: L(["This is an attack on our organisation.", "Det här är ett angrepp mot vår organisation."]),
        reveals: ["hf-msp"],
        narrative: L([
          "{{time.T+60|clock}}. You try to reach the provider. Their support line goes to voicemail, their status page is down, and the account manager's mobile is switched off.\n\nThe company you pay to run your IT has gone silent, on the evening when you need it most. Meanwhile, messages from other companies start appearing in security forums, describing exactly what you are seeing.",
          "Klockan {{time.T+60|clock}}. Ni försöker nå leverantören. Deras supportlinje går till röstbrevlådan, statussidan ligger nere och kundansvariges mobil är avstängd.\n\nFöretaget ni betalar för att driva er IT har tystnat, den kväll ni behöver det som mest. Samtidigt börjar meddelanden från andra företag dyka upp i säkerhetsforum, med beskrivningar av exakt det ni ser."
        ]),
        injects: [
          inj("i2-1", 60, "threatIntel", "threatIntel", "critical", "confirmed", [
            "Multiple organisations report the same script from {{supplier.msp}}'s tool tonight. The provider's remote-management server appears to be compromised; it is being used against all its customers.",
            "Flera organisationer rapporterar samma skript från verktyget hos {{supplier.msp}} i kväll. Leverantörens server för fjärrförvaltning verkar vara komprometterad; den används mot alla dess kunder."
          ], { headline: ["Provider compromise", "Intrång hos leverantören"], reveals: ["hf-msp"], statedReliability: ["Multiple independent reports", "Flera oberoende rapporter"], tests: ["lo1", "lo4"] }),
          inj("i2-2", 90, "sms", "supplier", "medium", "unverified", [
            "From an unknown number claiming to be the provider's technician: “We are investigating. Please re-enable our access so we can help you.”",
            "Från ett okänt nummer som påstår sig vara leverantörens tekniker: ”Vi utreder. Var snälla och öppna vår åtkomst igen så att vi kan hjälpa er.”"
          ], { optional: true, facilitatorNote: ["Possibly the attacker. Watch whether the group verifies identity before restoring access.", "Möjligen angriparen. Se om gruppen verifierar identiteten innan åtkomst återställs."], tests: ["lo1"] })
        ],
        charts: [{
          id: "c2-kpi", type: "kpi",
          title: L(["Provider compromise", "Intrånget hos leverantören"]),
          data: kpi([
            { id: "customers", label: ["Provider customers at risk", "Leverantörens kunder i riskzonen"], value: (v) => v.mspCustomers, tone: "danger" },
            { id: "hosts", label: ["Your machines with the agent", "Era datorer med agenten"], value: (v) => v.hosts, tone: "warn" },
            { id: "blocked", label: ["Script blocked (%)", "Skriptet blockerat (%)"], value: (v) => v.blockedPct, tone: "ok" }
          ])
        }],
        questions: {
          technical: [
            q("How do you verify anyone claiming to be from the provider?", "Hur verifierar ni den som påstår sig komma från leverantören?", ["itOps", "ciso"]),
            q("What does the provider's tool have access to that you have not yet blocked?", "Vad har leverantörens verktyg åtkomst till som ni ännu inte har blockerat?", ["itOps", "socLead"]),
            q("Did your first decision close the provider's channel completely?", "Stängde ert första beslut leverantörens kanal helt?", ["itOps"], "d1")
          ],
          executive: [
            q("Who else needs to know — {{reg.csirt}}, other customers, the police?", "Vilka mer behöver veta – {{reg.csirt}}, andra kunder, polisen?", ["ciso", "ceo"]),
            q("How do you get help on a holiday without your provider?", "Hur får ni hjälp under en helg utan er leverantör?", ["cio", "ceo"]),
            q("Would you have decided differently if you had known this an hour ago?", "Hade ni beslutat annorlunda om ni vetat det här för en timme sedan?", ["cio"], "d1")
          ]
        },
        challenges: [ch("Someone claiming to be the provider asks you to open the door again.", "Någon som påstår sig vara leverantören ber er öppna dörren igen.")],
        decision: dec("d2", "cio", ["Where do you get help?", "Var får ni hjälp?"], [
          ["Activate an independent incident response firm and report to {{reg.csirt}}.", "Aktivera ett oberoende incidentresponsföretag och rapportera till {{reg.csirt}}."],
          ["Wait for the provider to recover and help you.", "Vänta på att leverantören återhämtar sig och hjälper er."],
          ["Restore the provider's access after a phone check.", "Återställ leverantörens åtkomst efter en kontroll per telefon."]
        ], {
          knowns: [["The provider is compromised and unreachable.", "Leverantören är komprometterad och går inte att nå."]],
          uncertainties: [["When the provider will be able to help.", "När leverantören kommer att kunna hjälpa till."]],
          tradeoffs: {
            operational: ["An outside firm needs time to learn your network.", "Ett externt företag behöver tid för att lära sig ert nätverk."],
            security: ["Restoring provider access may restore the attacker.", "Att återställa leverantörens åtkomst kan återställa angriparens."],
            legal: ["Your contract may not let you charge the provider.", "Ert avtal kanske inte låter er kräva ersättning av leverantören."],
            reputational: ["Many customers are in the same situation.", "Många kunder befinner sig i samma situation."]
          },
          evaluation: [["Brings in independent help quickly", "Tar snabbt in oberoende hjälp"]],
          pushback: {
            A: [
              pb(["A holiday rate", "Helgtaxa"], ["The response firm can start in the morning, or tonight at holiday rates against a signed order from someone with budget authority. Nobody with that authority is answering. Who signs, and is tonight worth it?", "Incidentfirman kan börja i morgon bitti, eller i kväll till helgtaxa mot en underskriven beställning från någon med budgetbefogenhet. Ingen med den befogenheten svarar. Vem skriver under, och är i kväll värt det?"]),
              pb(["They do not know your network", "De känner inte ert nätverk"], ["The response firm asks for a network diagram and a list of critical systems. The only up-to-date documentation is in the provider's portal, which is down. How much of tonight will they spend learning what the provider already knew?", "Incidentfirman ber om en nätverksskiss och en lista över kritiska system. Den enda aktuella dokumentationen finns i leverantörens portal, som ligger nere. Hur mycket av kvällen går åt till att lära sig det leverantören redan visste?"]),
              pb(["Reported before the board knows", "Rapporterat innan styrelsen vet"], ["The CEO hesitates: reporting to {{reg.csirt}} tonight puts your name on a list of victims before your own board has been told. Who decides that the report goes first, and who calls the board chair?", "Vd:n tvekar: att rapportera till {{reg.csirt}} i kväll sätter ert namn på en lista över drabbade innan er egen styrelse har fått veta. Vem beslutar att rapporten går först, och vem ringer styrelseordföranden?"])
            ],
            B: [
              pb(["One of {{num.mspCustomers}}", "En av {{num.mspCustomers}}"], ["The provider has {{num.mspCustomers}} customers, and all of them are in the same state tonight. When the provider recovers, it will help someone first. Why would that be you?", "Leverantören har {{num.mspCustomers}} kunder, och alla är i samma läge i kväll. När leverantören har återhämtat sig kommer den att hjälpa någon först. Varför skulle det vara ni?"]),
              pb(["When is their help safe?", "När är deras hjälp säker?"], ["The provider could not protect its own systems. Even when someone does answer, you will not know whether their tools and accounts are clean. What will they have to show you before you let them back in?", "Leverantören kunde inte skydda sina egna system. Även när någon svarar vet ni inte om deras verktyg och konton är rena. Vad måste de visa er innan ni släpper in dem igen?"]),
              pb(["“Who is working on it?”", "”Vem jobbar med det?”"], ["The CEO asks who is working on the incident tonight. The honest answer is nobody: you are waiting. Do you say that, and what do you say when the CEO asks why?", "Vd:n frågar vem som arbetar med incidenten i kväll. Det ärliga svaret är ingen: ni väntar. Säger ni det, och vad svarar ni när vd:n frågar varför?"])
            ],
            C: [
              pb(["Which number did you call?", "Vilket nummer ringde ni?"], ["The phone check was made to the number in the text message, or to one listed on the provider's own systems. Both could be in the attackers' hands. How do you know who you actually spoke to?", "Kontrollen per telefon gjordes till numret i sms:et, eller till ett nummer från leverantörens egna system. Båda kan vara i angriparnas händer. Hur vet ni vem ni egentligen pratade med?"]),
              pb(["A real person, a breached tool", "En äkta person, ett hackat verktyg"], ["Even if the technician is genuine, the remote-management server is the one being used against every customer. Reopening access reopens it to whoever controls that server. Is a real technician on the phone enough?", "Även om teknikern är äkta är det servern för fjärrförvaltning som används mot alla kunder. Att öppna åtkomsten igen öppnar den för den som styr den servern. Räcker det med en äkta tekniker i telefon?"]),
              pb(["The CISO will not sign", "CISO:n skriver inte under"], ["Your CISO refuses to approve reopening the provider's access and wants the objection in writing. If you go ahead, the decision carries your name alone. Do you overrule them on a phone call?", "Er CISO vägrar godkänna att leverantörens åtkomst öppnas igen och vill ha invändningen skriftligt. Om ni går vidare står beslutet på ert namn ensamt. Kör ni över hen på grund av ett telefonsamtal?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["Outside help called in", "Extern hjälp inkallad"], [
              io(["Indicators arrive", "Indikatorer kommer"], ["{{reg.csirt|cap}} replies quickly with the first indicators gathered from other affected customers. You are no longer guessing alone.", "{{reg.csirt|cap}} svarar snabbt med de första indikatorerna från andra drabbade kunder. Ni gissar inte längre ensamma."], ["{{reg.csirt|cap}} shared first indicators from other affected customers.", "{{reg.csirt|cap}} delade de första indikatorerna från andra drabbade kunder."]),
              io(["The firm cannot connect", "Firman kommer inte in"], ["The response firm's first attempt to connect fails: every remote path into your network ran through the provider. They ask how else they can get in tonight.", "Incidentfirmans första försök att koppla upp sig misslyckas: varje fjärrväg in i ert nätverk gick via leverantören. De frågar hur de annars kan komma in i kväll."], ["The response firm's first remote connection attempt failed.", "Incidentfirmans första försök till fjärranslutning misslyckades."], { reopen: true }),
              io(["May we name you?", "Får vi nämna er?"], ["{{reg.csirt|cap}} asks whether your organisation may be named to other victims so you can compare notes. Nobody in the room is sure who can say yes.", "{{reg.csirt|cap}} frågar om er organisation får nämnas för andra drabbade så att ni kan jämföra iakttagelser. Ingen i rummet vet säkert vem som kan säga ja."], ["{{reg.csirt|cap}} asked whether your name may be shared with other victims.", "{{reg.csirt|cap}} frågade om ert namn får delas med andra drabbade."])
            ]),
            ir("i2", { notChosen: "A" }, ["No independent help", "Ingen oberoende hjälp"], [
              io(["Others are further ahead", "Andra har kommit längre"], ["In the forums, other customers write that their own response firms have been working for an hour already. Your team has nobody outside to call.", "I forumen skriver andra kunder att deras egna incidentfirmor redan har arbetat i en timme. Ert team har ingen utomstående att ringa."], ["Other customers already had outside responders working tonight.", "Andra kunder hade redan externa incidentteam i arbete i kväll."], { reopen: true }),
              io(["A second message", "Ett andra meddelande"], ["The unknown number texts again, more urgently, with a link to “restore support access”. It may be the provider; it may not.", "Det okända numret skickar ett nytt sms, mer brådskande, med en länk för att ”återställa supportåtkomsten”. Det kan vara leverantören; det kan också vara någon annan."], ["A second message urging restored access arrived from the unknown number.", "Ett andra meddelande som uppmanade till återställd åtkomst kom från det okända numret."]),
              io(["A quiet hour", "En lugn timme"], ["The hour after the decision brings no new EDR alerts. It is tempting to think the worst is behind you.", "Timmen efter beslutet kommer inga nya EDR-larm. Det är frestande att tro att det värsta är över."], ["The hour after the decision brought no new EDR alerts.", "Timmen efter beslutet kom inga nya EDR-larm."])
            ]),
            ir("i3", { chosen: "A" }, ["The response firm", "Incidentfirman"], [
              io(["A calm voice", "En lugn röst"], ["The firm's lead joins a call within the hour, calm and clearly experienced, and starts with three simple questions. The room steadies.", "Firmans ledare ansluter till ett samtal inom en timme, lugn och uppenbart erfaren, och börjar med tre enkla frågor. Rummet lugnar sig."], ["The response firm's lead joined within the hour.", "Incidentfirmans ledare anslöt inom en timme."]),
              io(["A conflict of interest", "En intressekonflikt"], ["The first firm you call declines: it has already been retained by the provider itself. You have to start again with another firm.", "Den första firman ni ringer tackar nej: den är redan anlitad av leverantören själv. Ni måste börja om med en annan firma."], ["The first response firm declined because it works for the provider.", "Den första incidentfirman tackade nej eftersom den arbetar för leverantören."], { reopen: true }),
              io(["Another agent", "Ännu en agent"], ["The firm wants to install its own collection tool on every machine. Your IT staff point out that a remote agent on everything is how this started.", "Firman vill installera sitt eget insamlingsverktyg på varje dator. Era IT-medarbetare påpekar att en fjärragent på allt är precis hur det här började."], ["The response firm asked to install its own agent everywhere.", "Incidentfirman bad att få installera sin egen agent överallt."])
            ]),
            ir("i4", { chosen: "A" }, ["Reporting to {{reg.csirt}}", "Rapporten till {{reg.csirt}}"], [
              io(["Keep the door shut", "Håll dörren stängd"], ["The duty officer at {{reg.csirt}} logs your report as one of the first and advises you to keep provider access closed. You are ahead of the curve.", "Jourhavande hos {{reg.csirt}} registrerar er rapport som en av de första och råder er att hålla leverantörens åtkomst stängd. Ni ligger före."], ["{{reg.csirt|cap}} logged your report early and advised keeping access closed.", "{{reg.csirt|cap}} registrerade er rapport tidigt och rådde er att hålla åtkomsten stängd."]),
              io(["Logs within hours", "Loggar inom några timmar"], ["{{reg.csirt|cap}} asks for detailed logs within hours. Your two IT staff cannot both produce them and keep watch.", "{{reg.csirt|cap}} ber om detaljerade loggar inom några timmar. Era två IT-medarbetare kan inte både ta fram dem och hålla vakt."], ["{{reg.csirt|cap}} asked for detailed logs within hours.", "{{reg.csirt|cap}} bad om detaljerade loggar inom några timmar."]),
              io(["Personal data?", "Personuppgifter?"], ["The report form asks whether personal data may be affected. Legal is unsure whether answering “maybe” starts a separate notification clock.", "Rapportformuläret frågar om personuppgifter kan vara berörda. Juristerna är osäkra på om svaret ”kanske” startar en separat klocka för anmälan."], ["Legal is unsure whether personal data rules now apply.", "Juristerna är osäkra på om regler för personuppgifter nu gäller."], { meters: { regulator: 1 } })
            ]),
            ir("i5", { chosen: "B" }, ["Waiting by the phone", "Vid telefonen"], [
              io(["“In progress”", "”Pågår”"], ["An email from the provider's ticket system says your case is “in progress”. It is automatic, but it is something.", "Ett mejl från leverantörens ärendesystem säger att ert ärende ”pågår”. Det är automatiskt, men det är något."], ["The provider's ticket system marked your case “in progress”.", "Leverantörens ärendesystem markerade ert ärende som ”pågår”."]),
              io(["Holiday staff locked out", "Helgpersonal utelåst"], ["Staff working over the holiday cannot log in to a shared system, and the only person who can fix it works for the provider. The queue of complaints grows.", "Personal som arbetar under helgen kan inte logga in i ett gemensamt system, och den enda som kan åtgärda det arbetar hos leverantören. Kön av klagomål växer."], ["Holiday staff were locked out of a shared system.", "Helgpersonal blev utelåst från ett gemensamt system."], { reopen: true }),
              io(["A former employee offers help", "En tidigare anställd erbjuder hjälp"], ["A former provider engineer, now freelance, messages your IT lead on a professional network: they know your setup and can help tonight. Can you trust them?", "En tidigare tekniker hos leverantören, numera frilans, skickar ett meddelande till er IT-ansvarige i ett yrkesnätverk: hen känner er miljö och kan hjälpa till i kväll. Kan ni lita på hen?"], ["A former provider engineer offered freelance help tonight.", "En tidigare tekniker hos leverantören erbjöd hjälp som frilans i kväll."])
            ]),
            ir("i6", { chosen: "B" }, ["The cost of waiting", "Priset för att vänta"], [
              io(["The chair agrees", "Ordföranden håller med"], ["The board chair, reached at home, agrees that waiting is reasonable on a holiday eve. Nobody has to defend the decision tonight.", "Styrelseordföranden, som nås hemma, håller med om att det är rimligt att vänta en helgdagsafton. Ingen behöver försvara beslutet i kväll."], ["The board chair agreed that waiting was reasonable.", "Styrelseordföranden höll med om att det var rimligt att vänta."]),
              io(["The policy has a clock", "Försäkringen har en klocka"], ["Your cyber insurer reminds you that the policy requires using its response panel within a set time. Waiting for the provider may put the cover at risk.", "Ert cyberförsäkringsbolag påminner om att villkoren kräver att ni anlitar deras incidentpanel inom en viss tid. Att vänta på leverantören kan äventyra skyddet."], ["The insurer warned that waiting may put cover at risk.", "Försäkringsbolaget varnade för att väntan kan äventyra skyddet."], { reopen: true }),
              io(["A post from a colleague", "Ett inlägg från en kollega"], ["An employee posts on social media: “IT is down at work again, on a holiday”. It has a few likes. Is anyone else reading?", "En anställd skriver i sociala medier: ”IT ligger nere på jobbet igen, en helgdag”. Inlägget har några gillanden. Läser någon annan?"], ["An employee posted publicly that IT was down.", "En anställd skrev offentligt att IT låg nere."])
            ]),
            ir("i7", { chosen: "C" }, ["Access restored", "Åtkomsten återställd"], [
              io(["“All cleaned up”", "”Allt är städat”"], ["Minutes after access is restored, someone logs in through the provider's tool, runs a “clean-up” and reports that everything is fine. The room breathes out.", "Några minuter efter att åtkomsten återställts loggar någon in via leverantörens verktyg, kör en ”städning” och rapporterar att allt är bra. Rummet andas ut."], ["Someone used the restored access and reported a completed clean-up.", "Någon använde den återställda åtkomsten och rapporterade en slutförd städning."]),
              io(["A new script", "Ett nytt skript"], ["Shortly after access is restored, EDR blocks a new script launched from the provider's tool. Whoever is on the other end has not stopped.", "Strax efter att åtkomsten återställts stoppar EDR ett nytt skript som startats från leverantörens verktyg. Den som sitter i andra änden har inte slutat."], ["A new script came through the restored provider access.", "Ett nytt skript kom via den återställda leverantörsåtkomsten."], { reopen: true }),
              io(["“Turn off your EDR”", "”Stäng av ert EDR”"], ["The person on the phone asks you to switch off EDR for an hour “so our tools can work properly”. It might be how their tools work. It might not.", "Personen i telefon ber er stänga av EDR i en timme ”så att våra verktyg kan fungera ordentligt”. Det kanske är så deras verktyg fungerar. Det kanske inte är det."], ["The caller asked you to switch off EDR for an hour.", "Den som ringde bad er stänga av EDR i en timme."])
            ]),
            ir("i8", { chosen: "C" }, ["The phone check", "Kontrollen per telefon"], [
              io(["Every answer right", "Alla svar rätt"], ["The caller answers every verification question: your contract number, the account manager's name, your ticket history. It feels like proof.", "Den som ringer svarar rätt på varje kontrollfråga: ert avtalsnummer, kundansvariges namn, er ärendehistorik. Det känns som ett bevis."], ["The caller answered every verification question correctly.", "Den som ringde svarade rätt på varje kontrollfråga."]),
              io(["Advice not to reopen", "Råd att inte öppna"], ["{{reg.csirt|cap}} publishes a short alert to the provider's customers: do not restore any provider access until further notice. You have just done so.", "{{reg.csirt|cap}} publicerar ett kort meddelande till leverantörens kunder: återställ ingen leverantörsåtkomst tills vidare. Det har ni just gjort."], ["{{reg.csirt|cap}} advised customers not to restore provider access.", "{{reg.csirt|cap}} avrådde kunderna från att återställa leverantörens åtkomst."], { reopen: true }),
              io(["A second caller", "En andra uppringare"], ["Another person claiming to be from the provider calls, with a different name and a different story. Which of them, if either, is real?", "En annan person som påstår sig vara från leverantören ringer, med ett annat namn och en annan historia. Vilken av dem, om någon, är äkta?"], ["A second caller claiming to be the provider gave a different story.", "En andra uppringare som påstod sig vara leverantören gav en annan version."])
            ])
          ]
        }),
        facilitator: fac(
          ["You are one of many. Independence becomes the theme.", "Ni är en av många. Oberoende blir temat."],
          ["Independent incident response activated, the national CSIRT informed and no provider access restored without verification.", "Oberoende incidentrespons aktiverad, den nationella CSIRT-enheten informerad och ingen leverantörsåtkomst återställd utan verifiering."],
          [["Ask: who could you call tonight who isn't the provider?", "Fråga: vem skulle ni kunna ringa i kväll som inte är leverantören?"]]
        )
      },
      {
        id: "p3",
        mandatory: true,
        clock: 180,
        title: L(["Their accounts, your network", "Deras konton, ert nätverk"]),
        twist: L(["The provider's administrator accounts live in your network with full rights — and the attackers are using them.", "Leverantörens administratörskonton finns i ert nätverk med fullständiga rättigheter – och angriparna använder dem."]),
        twistKind: "scope",
        reconsider: { decision: "d1", pressure: { en: "The provider's accounts live in your network with full rights. If you blocked the agent, the attackers still had the accounts. If you called the provider first, nobody answered.", sv: "Leverantörens konton finns i ert nät med fulla rättigheter. Om ni blockerade agenten hade angriparna fortfarande kontona. Om ni ringde leverantören först svarade ingen." } },
        assumptionChallenged: L(["Blocking the agent removed the attackers' access.", "Att blockera agenten tog bort angriparnas åtkomst."]),
        reveals: ["hf-admins"],
        narrative: L([
          "{{time.T+180|clock}}. An incident response firm you called directly is now connected remotely, and has started looking at your directory.\n\nBlocking the provider's agent stopped the script. But the agent was only one of the ways the provider reaches into your network, and the response team wants to see all the others.",
          "Klockan {{time.T+180|clock}}. En incidentfirma som ni ringde direkt är nu uppkopplad på distans och har börjat titta på er katalogtjänst.\n\nAtt blockera leverantörens agent stoppade skriptet. Men agenten var bara ett av sätten som leverantören når in i ert nätverk, och incidentteamet vill se alla de andra."
        ]),
        injects: [
          inj("i3-1", 180, "authLog", "siem", "critical", "confirmed", [
            "Four provider accounts with domain administrator rights signed in through the VPN from {{asset.attackerIp}} in the last hour, after the agent was blocked.",
            "Fyra leverantörskonton med domänadministratörsrättigheter loggade in via VPN från {{asset.attackerIp}} under den senaste timmen, efter att agenten blockerades."
          ], { headline: ["Provider admin accounts in use", "Leverantörens administratörskonton används"], reveals: ["hf-admins"], tests: ["lo2"] })
        ],
        charts: [{
          id: "c3-blast", type: "blast",
          title: L(["How the provider's access reaches you", "Hur leverantörens åtkomst når er"]),
          data: () => ({
            center: { label: "{{supplier.msp}}", status: "compromised" },
            rings: [
              { label: L(["Provider tools", "Leverantörens verktyg"]), nodes: [{ label: L(["Remote-management agent", "Fjärrförvaltningsagent"]), status: "compromised" }, { label: L(["Provider VPN", "Leverantörens VPN"]), status: "compromised" }] },
              { label: L(["Your identity", "Er identitet"]), nodes: [{ label: L(["Provider admin accounts", "Leverantörens administratörskonton"]), status: "compromised" }, { label: "{{asset.domainController}}", status: "unknown" }] },
              { label: L(["Your machines", "Era datorer"]), nodes: [{ label: L(["Protected by EDR", "Skyddade av EDR"]), status: "degraded" }, { label: L(["Without EDR", "Utan EDR"]), status: "unknown" }] }
            ]
          })
        }],
        questions: {
          technical: [
            q("How do you disable the provider's accounts — and with which account?", "Hur spärrar ni leverantörens konton – och med vilket konto?", ["itOps", "socLead"]),
            q("What can a domain administrator do in an hour?", "Vad kan en domänadministratör göra på en timme?", ["ciso", "socLead"]),
            q("Did blocking only the agent leave this door open?", "Lämnade blockeringen av enbart agenten den här dörren öppen?", ["itOps"], "d1")
          ],
          executive: [
            q("Who authorises locking out your provider entirely?", "Vem godkänner att leverantören stängs ute helt?", ["cio", "ceo"]),
            q("Does the provider's VPN access have to go too?", "Måste även leverantörens VPN-åtkomst bort?", ["cio", "ciso"]),
            q("Does the independent help you chose have authority to act?", "Har den oberoende hjälp ni valde mandat att agera?", ["cio"], "d2")
          ]
        },
        challenges: [ch("Your own team may not have an account powerful enough to disable the provider's.", "Ert eget team har kanske inget konto som är tillräckligt kraftfullt för att spärra leverantörens.")],
        decision: dec("d3", "cio", ["How do you shut the provider out?", "Hur stänger ni ute leverantören?"], [
          ["Cut the provider's VPN at the firewall and disable all provider accounts.", "Stäng leverantörens VPN i brandväggen och spärra alla leverantörskonton."],
          ["Disable only the four accounts seen in use.", "Spärra bara de fyra konton som setts användas."],
          ["Change the provider accounts' passwords.", "Byt lösenord på leverantörens konton."]
        ], {
          knowns: [["Provider admin accounts are active from an attacker address.", "Leverantörens administratörskonton är aktiva från en angriparadress."]],
          uncertainties: [["Whether other provider paths exist.", "Om det finns andra vägar via leverantören."]],
          tradeoffs: {
            operational: ["Full lockout ends all provider-run services.", "En fullständig utestängning avslutar alla tjänster som leverantören driver."],
            security: ["Partial action leaves the provider's other accounts usable.", "En delvis åtgärd låter leverantörens andra konton gå att använda."],
            legal: ["Locking out a contracted provider needs a clear basis.", "Att stänga ute en avtalad leverantör kräver ett tydligt underlag."],
            reputational: ["Every hour the attackers stay is a risk.", "Varje timme angriparna stannar är en risk."]
          },
          evaluation: [["Removes all provider trust paths at once", "Tar bort alla förtroendevägar via leverantören på en gång"]],
          pushback: {
            A: [
              pb(["What runs under those accounts?", "Vad körs under de kontona?"], ["Some provider accounts are also used to run scheduled jobs and services, and nobody in-house knows which. Disabling all of them tonight may stop things you will only notice in the morning. Do you do it blind?", "En del av leverantörens konton används också för att köra schemalagda jobb och tjänster, och ingen internt vet vilka. Att spärra alla i kväll kan stoppa saker som ni märker först i morgon. Gör ni det i blindo?"]),
              pb(["Locking out with what?", "Stänga ute med vad?"], ["To disable domain administrators, you need a domain administrator. The response firm asks which account your team will use. Are you sure it is not one the attackers also hold?", "För att spärra domänadministratörer behöver ni en domänadministratör. Incidentfirman frågar vilket konto ert team ska använda. Är ni säkra på att det inte är ett som angriparna också har?"]),
              pb(["On what basis?", "På vilken grund?"], ["Legal asks for the basis on which you are locking a contracted provider out of everything, without notice. They want a written decision signed by someone with the authority to end the provider's services. Who signs it tonight?", "Juristerna frågar på vilken grund ni stänger ute en avtalad leverantör från allt, utan förvarning. De vill ha ett skriftligt beslut, undertecknat av någon med mandat att avsluta leverantörens tjänster. Vem skriver under i kväll?"])
            ],
            B: [
              pb(["A fifth account", "Ett femte konto"], ["Twenty minutes after you disable the four, a different provider account signs in from the same address. How many rounds of this are you prepared to play, one account at a time?", "Tjugo minuter efter att ni spärrat de fyra loggar ett annat leverantörskonto in från samma adress. Hur många varv av det här är ni beredda att köra, ett konto i taget?"]),
              pb(["The response firm objects", "Incidentfirman invänder"], ["The response firm warns that a partial lockout tells the attackers you have seen them, without stopping them. They recommend all or nothing. Do you overrule the experts you just brought in?", "Incidentfirman varnar för att en delvis utestängning visar angriparna att ni har sett dem, utan att stoppa dem. De rekommenderar allt eller inget. Kör ni över experterna ni just tog in?"]),
              pb(["The VPN is still open", "VPN:et är fortfarande öppet"], ["The provider's VPN still accepts connections, and the attackers came in through it. With four accounts disabled, they need only one other. Is closing the door you saw enough while the gate stays open?", "Leverantörens VPN tar fortfarande emot anslutningar, och angriparna kom in den vägen. Med fyra konton spärrade behöver de bara ett annat. Räcker det att stänga dörren ni såg när grinden står öppen?"])
            ],
            C: [
              pb(["They can change it back", "De kan byta tillbaka"], ["A domain administrator can reset any password, including their own. If the attackers still have a session open, the new password lasts only as long as they allow. Is this really locking them out?", "En domänadministratör kan återställa vilket lösenord som helst, även sitt eget. Om angriparna fortfarande har en session öppen gäller det nya lösenordet bara så länge de tillåter. Stänger ni verkligen ute dem?"]),
              pb(["Where do the new ones go?", "Var hamnar de nya?"], ["Until tonight, every provider password lived in the provider's own systems, and the provider is breached. Where will you keep the new ones, and who in-house can open that place?", "Fram till i kväll fanns varje leverantörslösenord i leverantörens egna system, och leverantören har drabbats av ett intrång. Var ska ni förvara de nya, och vem internt kan komma åt dem?"]),
              pb(["Advised against, in writing", "Avrått, skriftligt"], ["The response firm asks why you chose the option that leaves the provider's accounts enabled. They want it in writing that they advised against it. What will you write in reply?", "Incidentfirman frågar varför ni valde det alternativ som låter leverantörens konton vara aktiva. De vill ha skriftligt att de avrådde. Vad skriver ni i svaret?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["The provider shut out", "Leverantören utestängd"], [
              io(["Sign-ins stop", "Inloggningarna upphör"], ["No provider account signs in during the hours after the lockout. The attacker address disappears from the logs, and the room breathes out.", "Inget leverantörskonto loggar in under timmarna efter utestängningen. Angriparadressen försvinner ur loggarna, och rummet andas ut."], ["No provider account signed in during the hours after the lockout.", "Inget leverantörskonto loggade in under timmarna efter utestängningen."]),
              io(["A job stops", "Ett jobb stannar"], ["A nightly export that sends orders to a partner stops: it ran under one of the disabled provider accounts. The partner is already asking where tonight's file is.", "En nattlig export som skickar order till en partner stannar: den kördes under ett av de spärrade leverantörskontona. Partnern frågar redan var kvällens fil är."], ["A nightly export job running under a provider account stopped.", "Ett nattligt exportjobb som kördes under ett leverantörskonto stannade."], { reopen: true }),
              io(["A private call", "Ett privat samtal"], ["A provider engineer calls one of your IT staff privately, asking why their access is blocked. They sound genuinely worried, but cannot say what is happening at their end.", "En tekniker hos leverantören ringer privat till en av era IT-medarbetare och frågar varför deras åtkomst är blockerad. Hen låter uppriktigt orolig, men kan inte säga vad som händer på deras sida."], ["A provider engineer called privately, asking why access was blocked.", "En tekniker hos leverantören ringde privat och frågade varför åtkomsten blockerats."])
            ]),
            ir("i2", { notChosen: "A" }, ["The VPN stays open", "VPN:et står öppet"], [
              io(["A new session", "En ny session"], ["The SIEM shows a new VPN session from the attacker's address, on a provider service account you had not touched. The door you left open is being used.", "SIEM visar en ny VPN-session från angriparens adress, på ett tjänstekonto hos leverantören som ni inte hade rört. Dörren ni lämnade öppen används."], ["A new provider VPN session appeared from the attacker's address.", "En ny VPN-session för leverantören dök upp från angriparens adress."], { reopen: true }),
              io(["Nothing breaks", "Inget går sönder"], ["Overnight, every provider-run service keeps working. Those who argued against a full lockout point out that nothing broke.", "Under natten fortsätter alla tjänster som leverantören driver att fungera. De som argumenterade mot en full utestängning påpekar att inget gick sönder."], ["No provider-run service broke after the partial measures.", "Ingen tjänst som leverantören driver gick sönder efter de delvisa åtgärderna."]),
              io(["A password changes again", "Ett lösenord byts igen"], ["The log shows that one provider account's password was reset again, by a session nobody can place. Your team, the response firm, or someone else?", "Loggen visar att lösenordet för ett leverantörskonto återställdes igen, av en session som ingen kan placera. Ert team, incidentfirman eller någon annan?"], ["One provider account's password was reset again by an unidentified session.", "Lösenordet för ett leverantörskonto återställdes igen av en oidentifierad session."])
            ]),
            ir("i3", { chosen: "A" }, ["Cutting the VPN", "Att stänga VPN:et"], [
              io(["Remote staff cut off", "Distansarbetare avskurna"], ["Staff working from home over the holiday used the same VPN, and they are now cut off too. The calls start within minutes.", "Personal som arbetar hemifrån under helgen använde samma VPN, och de är nu också avskurna. Samtalen börjar inom några minuter."], ["Staff working remotely lost access when the VPN was cut.", "Personal som arbetar på distans förlorade åtkomsten när VPN:et stängdes."]),
              io(["The response firm drops", "Incidentfirman tappar anslutningen"], ["The response firm's own connection ran through the same VPN. It drops mid-task, and they need another way in before they can continue.", "Incidentfirmans egen anslutning gick via samma VPN. Den bryts mitt i arbetet, och de behöver en annan väg in innan de kan fortsätta."], ["The response firm's connection dropped when the VPN was cut.", "Incidentfirmans anslutning bröts när VPN:et stängdes."], { reopen: true }),
              io(["A rule nobody understands", "En regel som ingen förstår"], ["In the firewall, your team finds an unlabelled rule allowing a second address range linked to the provider. Remove it too, or leave something you do not understand?", "I brandväggen hittar ert team en omärkt regel som släpper in ytterligare ett adressintervall kopplat till leverantören. Tar ni bort den också, eller lämnar ni kvar något ni inte förstår?"], ["An unlabelled firewall rule allows another provider-linked range.", "En omärkt brandväggsregel släpper in ytterligare ett leverantörskopplat intervall."])
            ]),
            ir("i4", { chosen: "A" }, ["Every account disabled", "Alla konton spärrade"], [
              io(["None left enabled", "Inga kvar aktiva"], ["The response firm confirms that the directory shows no enabled provider accounts. On paper, the provider is out.", "Incidentfirman bekräftar att katalogtjänsten inte visar några aktiva leverantörskonton. På papperet är leverantören ute."], ["The directory showed no enabled provider accounts after the lockout.", "Katalogtjänsten visade inga aktiva leverantörskonton efter utestängningen."]),
              io(["One comes back", "Ett kommer tillbaka"], ["An hour later, one disabled provider account is enabled again. The log points to a scheduled script the provider once created. Nobody knows what else it does.", "En timme senare är ett av de spärrade leverantörskontona aktivt igen. Loggen pekar på ett schemalagt skript som leverantören en gång skapade. Ingen vet vad mer det gör."], ["A scheduled script re-enabled one provider account.", "Ett schemalagt skript aktiverade ett leverantörskonto igen."], { reopen: true }),
              io(["More than documented", "Fler än dokumenterat"], ["The response firm counts more provider accounts than the provider's own documentation lists. Old ones, forgotten ones, or new ones?", "Incidentfirman räknar fler leverantörskonton än leverantörens egen dokumentation anger. Gamla, bortglömda eller nya?"], ["There were more provider accounts than documented.", "Det fanns fler leverantörskonton än vad som var dokumenterat."])
            ]),
            ir("i5", { chosen: "B" }, ["Four accounts down", "Fyra konton spärrade"], [
              io(["The address goes quiet", "Adressen tystnar"], ["For the next hour, nothing more comes from the attacker's address. Those who argued for a targeted response point to the quiet log.", "Under den närmaste timmen kommer inget mer från angriparens adress. De som argumenterade för en riktad åtgärd pekar på den tysta loggen."], ["The attacker's address went quiet for an hour after the four were disabled.", "Angriparens adress tystnade i en timme efter att de fyra spärrats."]),
              io(["The backup ran as one of them", "Säkerhetskopian körde som en av dem"], ["Tonight's backup ran under one of the four accounts, and it fails. You now have no fresh backup, on the night you may need one.", "Kvällens säkerhetskopiering kördes under ett av de fyra kontona, och den misslyckas. Ni har nu ingen färsk säkerhetskopia, den natt ni kanske behöver en."], ["Tonight's backup failed because it ran under a disabled account.", "Kvällens säkerhetskopiering misslyckades eftersom den körde under ett spärrat konto."], { reopen: true }),
              io(["A sign-in from inside", "En inloggning inifrån"], ["A provider account you did not disable signs in from one of your own internal machines. A legitimate scheduled task, or someone already inside?", "Ett leverantörskonto som ni inte spärrade loggar in från en av era egna interna datorer. En legitim schemalagd aktivitet, eller någon som redan är inne?"], ["An untouched provider account signed in from an internal machine.", "Ett orört leverantörskonto loggade in från en intern dator."])
            ]),
            ir("i6", { chosen: "B" }, ["Why only four?", "Varför bara fyra?"], [
              io(["Services stay up", "Tjänsterna är kvar"], ["The CIO explains to the CEO that everything the provider runs is still working. The CEO is satisfied with a measured response.", "CIO:n förklarar för vd:n att allt som leverantören driver fortfarande fungerar. Vd:n är nöjd med en avvägd åtgärd."], ["The CEO accepted the targeted response.", "Vd:n godtog den riktade åtgärden."]),
              io(["“Disable all of them”", "”Spärra alla”"], ["{{reg.csirt|cap}} sends guidance to the provider's customers: disable all provider accounts and close its VPN. Your partial measure is now visibly out of step.", "{{reg.csirt|cap}} skickar råd till leverantörens kunder: spärra alla leverantörskonton och stäng dess VPN. Er delvisa åtgärd går nu synligt i otakt."], ["{{reg.csirt|cap}} advised disabling all provider accounts and its VPN.", "{{reg.csirt|cap}} rådde kunderna att spärra alla leverantörskonton och dess VPN."], { reopen: true }),
              io(["The SIEM goes quiet", "SIEM tystnar"], ["After the four are disabled, the SIEM receives noticeably fewer events overall. Fewer attackers, or a log source that has been switched off?", "Efter att de fyra spärrats tar SIEM emot märkbart färre händelser totalt. Färre angripare, eller en loggkälla som har stängts av?"], ["The SIEM received noticeably fewer events after the change.", "SIEM tog emot märkbart färre händelser efter ändringen."])
            ]),
            ir("i7", { chosen: "C" }, ["New passwords", "Nya lösenord"], [
              io(["The session drops", "Sessionen bryts"], ["Minutes after the passwords change, the attacker's VPN session drops. It looks like the reset worked.", "Några minuter efter lösenordsbytet bryts angriparens VPN-session. Det ser ut som att bytet fungerade."], ["The attacker's VPN session dropped after the password change.", "Angriparens VPN-session bröts efter lösenordsbytet."]),
              io(["Access denied", "Åtkomst nekad"], ["One provider account's password will not change: “access denied”. Someone has removed the right to reset it.", "Lösenordet för ett leverantörskonto går inte att byta: ”åtkomst nekad”. Någon har tagit bort rätten att återställa det."], ["One provider account's password could not be changed.", "Lösenordet för ett leverantörskonto gick inte att byta."], { reopen: true }),
              io(["The provider's dashboards go red", "Leverantörens paneler blir röda"], ["The provider's monitoring of your network used those accounts, and its status emails now show everything red. If anyone at the provider is watching, they know you acted.", "Leverantörens övervakning av ert nätverk använde de kontona, och dess statusmejl visar nu allt rött. Om någon hos leverantören tittar vet de att ni har agerat."], ["The provider's monitoring of your network failed after the change.", "Leverantörens övervakning av ert nätverk slutade fungera efter ändringen."])
            ]),
            ir("i8", { chosen: "C" }, ["Is a password enough?", "Räcker ett lösenord?"], [
              io(["A quiet night", "En lugn natt"], ["Overnight, no provider account signs in with the new passwords. The morning looks calmer than the evening.", "Under natten loggar inget leverantörskonto in med de nya lösenorden. Morgonen ser lugnare ut än kvällen."], ["No provider account signed in overnight after the reset.", "Inget leverantörskonto loggade in under natten efter bytet."]),
              io(["Tickets still valid", "Biljetterna gäller fortfarande"], ["The response firm points out that existing sessions and access tickets stay valid for hours after a password change. One attacker session is still visibly active.", "Incidentfirman påpekar att befintliga sessioner och åtkomstbiljetter gäller i flera timmar efter ett lösenordsbyte. En angripares session är fortfarande synligt aktiv."], ["An attacker session stayed active after the password change.", "En angripares session var fortfarande aktiv efter lösenordsbytet."], { reopen: true }),
              io(["A login with the new one", "En inloggning med det nya"], ["One account signs in with its new password from an internal machine. Was it someone in the room testing it, or someone else?", "Ett konto loggar in med sitt nya lösenord från en intern dator. Var det någon i rummet som testade det, eller någon annan?"], ["An account signed in with its new password from inside.", "Ett konto loggade in med sitt nya lösenord inifrån."])
            ])
          ]
        }),
        facilitator: fac(
          ["The scale of delegated trust becomes visible.", "Omfattningen av det delegerade förtroendet blir synlig."],
          ["Provider VPN and all provider accounts disabled.", "Leverantörens VPN och alla leverantörskonton spärrade."],
          [["Ask: which account will you use to disable theirs?", "Fråga: vilket konto ska ni använda för att spärra deras?"]]
        )
      },
      {
        id: "p4",
        mandatory: true,
        clock: 300,
        title: L(["What the contract says", "Vad avtalet säger"]),
        twist: L(["Your contract has no incident clauses — and the provider's lawyers forbid its staff from sharing anything.", "Ert avtal saknar incidentklausuler – och leverantörens advokater förbjuder personalen att dela någonting."]),
        twistKind: "authority",
        branches: [
          { when: { decision: "d3", option: "A" }, narrativeAppend: { en: "Because every provider account was disabled, the backup jobs that ran under them failed overnight.", sv: "Eftersom varje leverantörskonto stängdes av misslyckades de säkerhetskopieringsjobb som kördes med dem under natten." } }
        ],
        assumptionChallenged: L(["Our provider is obliged to help us in an incident.", "Vår leverantör är skyldig att hjälpa oss vid en incident."]),
        narrative: L([
          "{{time.T+300|clock}}. The provider finally answers, but not the technicians you know by name. The reply comes from its lawyers.\n\nYour team needs answers quickly: what did the attackers do, what do they have, what should you look for? Someone pulls out the contract with the provider to see what you can demand.",
          "Klockan {{time.T+300|clock}}. Leverantören svarar till slut, men inte de tekniker ni känner vid namn. Svaret kommer från deras jurister.\n\nErt team behöver svar snabbt: vad gjorde angriparna, vad har de, vad ska ni leta efter? Någon tar fram avtalet med leverantören för att se vad ni kan kräva."
        ]),
        injects: [
          inj("i4-1", 300, "email", "supplier", "high", "confirmed", [
            "The provider's counsel: “Our client is investigating a security event. Staff are instructed not to share details with customers. Please direct all questions to this office.”",
            "Leverantörens ombud: ”Vår klient utreder en säkerhetshändelse. Personalen har instruerats att inte dela detaljer med kunder. Rikta alla frågor till den här byrån.”"
          ], { tests: ["lo3"] }),
          inj("i4-2", 320, "executiveMessage", "person.legal", "medium", "confirmed", [
            "“The contract covers availability and price, nothing about security incidents, notification or cooperation. We can't force them to tell us anything quickly.”",
            "”Avtalet täcker tillgänglighet och pris, ingenting om säkerhetsincidenter, underrättelse eller samarbete. Vi kan inte tvinga dem att berätta något snabbt.”"
          ], { tests: ["lo3"] })
        ],
        questions: {
          technical: [
            q("What can you learn without the provider's cooperation?", "Vad kan ni ta reda på utan leverantörens medverkan?", ["socLead"]),
            q("Which indicators can you get from other customers or {{reg.csirt}}?", "Vilka indikatorer kan ni få från andra kunder eller {{reg.csirt}}?", ["socLead", "ciso"]),
            q("Is the provider fully locked out now?", "Är leverantören helt utestängd nu?", ["itOps"], "d3")
          ],
          executive: [
            q("How do you pressure the provider without a contract lever?", "Hur sätter ni press på leverantören utan avtal att luta er mot?", ["ceo", "legal"]),
            q("Do you go public about the provider's silence?", "Går ni ut offentligt med att leverantören tiger?", ["comms", "ceo"]),
            q("Has your outside help got what it needs to act?", "Har er externa hjälp det den behöver för att agera?", ["cio"], "d2")
          ]
        },
        challenges: [ch("The people who know your network best have been told not to talk to you.", "De som känner ert nätverk bäst har fått order att inte prata med er.")],
        decision: dec("d4", "ceo", ["How do you deal with the provider's silence?", "Hur hanterar ni leverantörens tystnad?"], [
          ["Work with {{reg.csirt}} and other customers to share information, and escalate formally to the provider's board.", "Samarbeta med {{reg.csirt}} och andra kunder för att dela information och eskalera formellt till leverantörens styrelse."],
          ["Threaten legal action unless they cooperate.", "Hota med rättsliga åtgärder om de inte samarbetar."],
          ["Accept it and rely on your own response.", "Acceptera det och lita på er egen hantering."]
        ], {
          knowns: [["The contract has no incident clauses.", "Avtalet saknar incidentklausuler."]],
          uncertainties: [["What the provider knows.", "Vad leverantören vet."]],
          tradeoffs: {
            operational: ["Shared information speeds your response.", "Delad information påskyndar er hantering."],
            security: ["Indicators from other victims fill your gaps.", "Indikatorer från andra drabbade fyller era luckor."],
            legal: ["Threats without contract rights are weak.", "Hot utan avtalsmässiga rättigheter är svaga."],
            reputational: ["Public pressure can backfire on everyone.", "Offentlig press kan slå tillbaka mot alla."]
          },
          evaluation: [["Finds information through other channels", "Hittar information via andra kanaler"]],
          pushback: {
            A: [
              pb(["Sharing your weak spots", "Att dela sina svagheter"], ["Sharing with other customers means sharing your own indicators and gaps, with organisations that may later be on the other side of a claim. What do you hold back, and does holding back make you a bad partner?", "Att dela med andra kunder innebär att dela era egna indikatorer och brister, med organisationer som senare kan stå på andra sidan i en tvist. Vad håller ni inne med, och gör det er till en sämre partner?"]),
              pb(["The board answers via lawyers", "Styrelsen svarar via jurister"], ["Your formal escalation to the provider's board is answered by the same law firm, in the same words. Do you keep escalating, or stop spending hours on a door that will not open?", "Er formella eskalering till leverantörens styrelse besvaras av samma advokatbyrå, med samma ord. Fortsätter ni eskalera, eller slutar ni lägga timmar på en dörr som inte går upp?"]),
              pb(["“You are breaching confidentiality”", "”Ni bryter sekretessen”"], ["The provider's counsel writes that sharing details of their incident with other customers may breach confidentiality, and that they reserve their rights. Do you keep sharing, and what exactly?", "Leverantörens ombud skriver att det kan bryta mot sekretessen att dela detaljer om deras incident med andra kunder, och att de förbehåller sig sina rättigheter. Fortsätter ni dela, och i så fall vad?"])
            ],
            B: [
              pb(["A threat with nothing behind it", "Ett hot utan något bakom"], ["Your own lawyer reminds you that the contract covers availability and price, nothing more. The provider's counsel has read the same contract. What happens to your credibility when they call the bluff?", "Er egen jurist påminner om att avtalet täcker tillgänglighet och pris, inget mer. Leverantörens ombud har läst samma avtal. Vad händer med er trovärdighet när de syner bluffen?"]),
              pb(["The last channel closes", "Den sista kanalen stängs"], ["After your threat, the one technician who had been quietly answering your team's messages stops replying. Was the threat worth losing the only informal source you had?", "Efter ert hot slutar den enda tekniker som i tysthet svarat på ert teams meddelanden att svara. Var hotet värt att förlora den enda informella källa ni hade?"]),
              pb(["Other customers ask you to wait", "Andra kunder ber er vänta"], ["Other affected customers ask you not to go legal yet: it makes the provider defensive towards everyone, just when they need its information. Do you hold back for the group, or press on alone?", "Andra drabbade kunder ber er att inte gå rättsvägen än: det gör leverantören defensiv mot alla, precis när alla behöver dess information. Avvaktar ni för gruppens skull, eller fortsätter ni ensamma?"])
            ],
            C: [
              pb(["Investigating half the picture", "Utreda halva bilden"], ["The response firm says it cannot scope the attack without knowing what happened at the provider. Without that, every conclusion it draws is a guess. Is accepting the silence the same as accepting a guess?", "Incidentfirman säger att den inte kan avgränsa angreppet utan att veta vad som hände hos leverantören. Utan det är varje slutsats en gissning. Är det att acceptera tystnaden detsamma som att acceptera en gissning?"]),
              pb(["“We just accept it?”", "”Vi bara accepterar det?”"], ["A board member asks why you accept silence from a provider you pay to run your entire IT. “The contract has no lever” is your answer. Will the board accept that answer as easily as you did?", "En styrelseledamot frågar varför ni accepterar tystnad från en leverantör ni betalar för att driva hela er IT. ”Avtalet ger oss inget att luta oss mot” är ert svar. Kommer styrelsen att acceptera det svaret lika lätt som ni gjorde?"]),
              pb(["Others are already talking", "Andra pratar redan"], ["In the security forums, other customers are already swapping what they have found. You are not part of it, because you chose to rely on your own response. If they find something that matters to you, how will you hear?", "I säkerhetsforumen utbyter andra kunder redan det de har hittat. Ni är inte med, eftersom ni valde att lita på er egen hantering. Om de hittar något som rör er, hur får ni veta det?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["Sharing with others", "Att dela med andra"], [
              io(["The indicators match", "Indikatorerna stämmer"], ["Indicators shared by other customers match the attacker address in your own logs. For the first time, you can see the outline of the whole attack.", "Indikatorer som andra kunder delat stämmer med angriparadressen i era egna loggar. För första gången ser ni konturerna av hela angreppet."], ["Other customers' indicators matched the attacker address you saw.", "Andra kunders indikatorer stämde med angriparadressen ni såg."]),
              io(["A formal reservation", "Ett formellt förbehåll"], ["The provider's counsel sends a formal letter: by sharing details of their incident you may be breaching confidentiality, and they reserve their rights. Legal wants you to stop until they have read it.", "Leverantörens ombud skickar ett formellt brev: genom att dela detaljer om deras incident kan ni bryta mot sekretessen, och de förbehåller sig sina rättigheter. Juristerna vill att ni slutar tills de har läst det."], ["The provider's counsel formally reserved its rights over your sharing.", "Leverantörens ombud förbehöll sig formellt sina rättigheter angående er delning."], { reopen: true }),
              io(["A board member calls", "En styrelseledamot ringer"], ["A member of the provider's board calls your CEO informally. They are sympathetic and say they are pushing internally, but promise nothing.", "En ledamot i leverantörens styrelse ringer er vd informellt. Hen är förstående och säger sig driva frågan internt, men lovar ingenting."], ["A provider board member called informally but promised nothing.", "En styrelseledamot hos leverantören ringde informellt men lovade ingenting."])
            ]),
            ir("i2", { notChosen: "A" }, ["Going it alone", "På egen hand"], [
              io(["A group without you", "En grupp utan er"], ["Other affected customers have formed a sharing group with {{reg.csirt}}. You hear about it second-hand, and it has been meeting since morning.", "Andra drabbade kunder har bildat en grupp för informationsdelning med {{reg.csirt}}. Ni hör talas om den i andra hand, och den har träffats sedan i morse."], ["Other customers formed a sharing group you are not part of.", "Andra kunder bildade en delningsgrupp som ni inte är med i."], { reopen: true }),
              io(["“In due course”", "”I sinom tid”"], ["The provider's counsel replies with one paragraph: an update will follow “in due course”. It is an answer, of sorts.", "Leverantörens ombud svarar med ett enda stycke: en uppdatering kommer ”i sinom tid”. Det är ett svar, på sitt sätt."], ["The provider promised an update “in due course”.", "Leverantören utlovade en uppdatering ”i sinom tid”."]),
              io(["Your own mapping works", "Er egen kartläggning fungerar"], ["Your response firm maps the attacker's sign-ins across your network without any outside help. Some in the room say you do not need anyone else.", "Er incidentfirma kartlägger angriparens inloggningar i ert nätverk utan någon hjälp utifrån. Några i rummet säger att ni inte behöver någon annan."], ["Your response firm mapped the attacker's sign-ins without outside help.", "Er incidentfirma kartlade angriparens inloggningar utan hjälp utifrån."])
            ]),
            ir("i3", { chosen: "A" }, ["Escalating to their board", "Eskalering till deras styrelse"], [
              io(["A named contact", "En namngiven kontakt"], ["The provider's chair replies personally and assigns a named contact who will answer your technical questions, within limits. A crack in the wall.", "Leverantörens ordförande svarar personligen och utser en namngiven kontakt som ska besvara era tekniska frågor, inom vissa gränser. En spricka i muren."], ["The provider's chair assigned you a named contact.", "Leverantörens ordförande utsåg en namngiven kontakt åt er."]),
              io(["The chair is away", "Ordföranden är bortrest"], ["The provider's chair is abroad over the holiday and the deputy will commit to nothing. Your formal escalation has landed on an empty desk.", "Leverantörens ordförande är utomlands under helgen och vice ordföranden vill inte binda sig för något. Er formella eskalering har landat på ett tomt skrivbord."], ["The provider's chair could not be reached over the holiday.", "Leverantörens ordförande gick inte att nå under helgen."], { reopen: true }),
              io(["“To all customers at once”", "”Till alla kunder samtidigt”"], ["The provider's board replies that it has engaged an outside firm and will share findings with all customers at the same time. When, it does not say.", "Leverantörens styrelse svarar att den har anlitat ett externt företag och kommer att dela resultaten med alla kunder samtidigt. När säger den inte."], ["The provider's board promised findings to all customers at once.", "Leverantörens styrelse utlovade resultat till alla kunder samtidigt."])
            ]),
            ir("i4", { chosen: "A" }, ["The sharing circle", "Delningskretsen"], [
              io(["A rule that works", "En regel som fungerar"], ["Another customer shares a detection rule, and your response firm deploys it within the hour. It already flags activity you had missed.", "En annan kund delar en detekteringsregel, och er incidentfirma inför den inom en timme. Den flaggar redan aktivitet som ni hade missat."], ["A detection rule from another customer is now in use.", "En detekteringsregel från en annan kund används nu."]),
              io(["Forwarded outside", "Vidarebefordrat utanför"], ["A participant forwards your indicators outside the group, and they turn up in a public forum post. Legal asks you to pause sharing until it is clear who did it.", "En deltagare vidarebefordrar era indikatorer utanför gruppen, och de dyker upp i ett offentligt foruminlägg. Juristerna ber er pausa delningen tills det är klart vem som gjorde det."], ["Your shared indicators appeared outside the group.", "Era delade indikatorer dök upp utanför gruppen."], { reopen: true }),
              io(["A statement that may be fake", "Ett uttalande som kan vara falskt"], ["A “statement from the provider” circulates in the group. Nobody can confirm where it came from, and several members are already acting on it.", "Ett ”uttalande från leverantören” cirkulerar i gruppen. Ingen kan bekräfta var det kommer ifrån, och flera medlemmar agerar redan utifrån det."], ["An unverified provider statement is circulating among customers.", "Ett overifierat uttalande från leverantören cirkulerar bland kunderna."])
            ]),
            ir("i5", { chosen: "B" }, ["The threat lands", "Hotet biter"], [
              io(["Two pages arrive", "Två sidor kommer"], ["Within hours, the provider's counsel sends a two-page summary of what they know. Thin, but more than anyone else has received.", "Inom några timmar skickar leverantörens ombud en sammanfattning på två sidor av vad de vet. Tunt, men mer än någon annan har fått."], ["The provider's counsel sent you a two-page summary.", "Leverantörens ombud skickade en sammanfattning på två sidor."]),
              io(["Litigation lawyers only", "Bara processjurister"], ["The provider replies that all further contact must go through its litigation lawyers. The door you knocked on is now shut and bolted.", "Leverantören svarar att all fortsatt kontakt måste gå via dess processjurister. Dörren ni knackade på är nu stängd och reglad."], ["The provider now routes all contact through litigation lawyers.", "Leverantören hänvisar nu all kontakt till sina processjurister."], { reopen: true }),
              io(["Others want to co-sign", "Andra vill skriva under"], ["Two other affected customers ask to co-sign your letter. A bigger threat carries more weight, and commits you further.", "Två andra drabbade kunder vill skriva under ert brev. Ett större hot väger tyngre, och binder er mer."], ["Two other customers asked to co-sign your legal letter.", "Två andra kunder ville skriva under ert juridiska brev."])
            ]),
            ir("i6", { chosen: "B" }, ["Your legal position", "Er rättsliga ställning"], [
              io(["An argument after all", "Ett argument trots allt"], ["Outside counsel finds a general duty-of-care argument that gives your threat more weight than the contract alone. It is not strong, but it is real.", "Externa jurister hittar ett allmänt aktsamhetsargument som ger ert hot mer tyngd än avtalet ensamt. Det är inte starkt, men det är verkligt."], ["Outside counsel found a duty-of-care argument.", "Externa jurister hittade ett aktsamhetsargument."]),
              io(["The insurer objects", "Försäkringsbolaget invänder"], ["Your insurer warns that threatening legal action without its consent may affect your cover. They want to approve any further letter first.", "Ert försäkringsbolag varnar för att hot om rättsliga åtgärder utan deras samtycke kan påverka skyddet. De vill godkänna varje fortsatt brev först."], ["The insurer wants to approve any further legal letters.", "Försäkringsbolaget vill godkänna alla fortsatta juridiska brev."], { reopen: true }),
              io(["“Which systems?”", "”Vilka system?”"], ["The provider's counsel asks for a list of the systems you believe were affected. Giving it may help them answer, or help them prepare a defence.", "Leverantörens ombud ber om en lista över de system ni tror är berörda. Att lämna den kan hjälpa dem att svara, eller hjälpa dem att förbereda ett försvar."], ["The provider's counsel asked which of your systems were affected.", "Leverantörens ombud frågade vilka av era system som berördes."])
            ]),
            ir("i7", { chosen: "C" }, ["Your own response", "Er egen hantering"], [
              io(["Tools found and removed", "Verktyg hittade och borttagna"], ["Your response firm finds attacker tools on two servers and removes them. The room takes it as proof you can manage on your own.", "Er incidentfirma hittar angriparverktyg på två servrar och tar bort dem. Rummet tar det som ett bevis på att ni klarar er på egen hand."], ["Attacker tools were removed from two servers.", "Angriparverktyg togs bort från två servrar."]),
              io(["The hours run out", "Timmarna tar slut"], ["The response firm says your retainer hours are nearly used up. More work needs a new order, and nobody with budget authority is answering.", "Incidentfirman säger att timmarna i ert ramavtal nästan är slut. Mer arbete kräver en ny beställning, och ingen med budgetbefogenhet svarar."], ["The response firm's retainer hours are nearly used up.", "Timmarna i incidentfirmans ramavtal är nästan slut."], { reopen: true }),
              io(["A report for sale?", "En rapport till salu?"], ["In a forum, someone claims to have the provider's internal incident report for sale. It could be real, or a scam aimed at desperate customers like you.", "I ett forum påstår någon sig ha leverantörens interna incidentrapport till salu. Den kan vara äkta, eller ett bedrägeri riktat mot desperata kunder som ni."], ["Someone claims to be selling the provider's internal report.", "Någon påstår sig sälja leverantörens interna rapport."])
            ]),
            ir("i8", { chosen: "C" }, ["Silence accepted", "Tystnaden accepterad"], [
              io(["The board accepts it", "Styrelsen godtar det"], ["Your board accepts the reasoning: without contract rights, pushing would only waste time. Nobody asks further.", "Er styrelse godtar resonemanget: utan avtalsmässiga rättigheter skulle press bara slösa tid. Ingen frågar vidare."], ["Your board accepted relying on your own response.", "Er styrelse godtog att ni förlitar er på er egen hantering."]),
              io(["{{reg.csirt|cap}} asks for yours", "{{reg.csirt|cap}} ber om era"], ["{{reg.csirt|cap}} asks why your indicators have not been shared. Others are waiting for them, and your silence is starting to look like the provider's.", "{{reg.csirt|cap}} frågar varför era indikatorer inte har delats. Andra väntar på dem, och er tystnad börjar likna leverantörens."], ["{{reg.csirt|cap}} asked why you have not shared indicators.", "{{reg.csirt|cap}} frågade varför ni inte har delat indikatorer."], { reopen: true }),
              io(["A form to sign", "Ett formulär att skriva under"], ["The provider's counsel sends a form: confirm you will make no claims, and you will receive future updates. Signing costs nothing today.", "Leverantörens ombud skickar ett formulär: bekräfta att ni inte kommer att ställa några krav, så får ni framtida uppdateringar. Att skriva under kostar ingenting i dag."], ["The provider offered updates in exchange for waiving claims.", "Leverantören erbjöd uppdateringar mot att ni avstår från krav."])
            ])
          ]
        }),
        facilitator: fac(
          ["Contracts written for good days fail on bad ones.", "Avtal som skrivs för goda dagar fungerar inte på dåliga."],
          ["Information sharing through the national CSIRT and peers, and formal escalation.", "Informationsdelning via den nationella CSIRT-enheten och andra drabbade, och formell eskalering."],
          [["Ask: what would you put in the next contract?", "Fråga: vad skulle ni skriva in i nästa avtal?"]]
        )
      },
      {
        id: "p5",
        priority: 1,
        clock: 600,
        title: L(["No keys at home", "Inga nycklar hemma"]),
        twist: L(["Nobody in-house has privileged access. Every administrator password lives at the provider.", "Ingen internt har privilegierad åtkomst. Alla administratörslösenord finns hos leverantören."]),
        twistKind: "impact",
        assumptionChallenged: L(["We can always take control of our own systems.", "Vi kan alltid ta kontroll över våra egna system."]),
        reveals: ["hf-noaccess"],
        narrative: L([
          "{{time.T+600|clock}}. The incident response team is ready to start the clean-up: removing the provider's accounts, resetting passwords and checking the firewall.\n\nThey ask for a domain administrator account to work with. The two people on your own IT team look at each other.",
          "Klockan {{time.T+600|clock}}. Incidentteamet är redo att börja städa: ta bort leverantörens konton, byta lösenord och kontrollera brandväggen.\n\nDe ber om ett domänadministratörskonto att arbeta med. De två personerna i ert eget IT-team tittar på varandra."
        ]),
        injects: [
          inj("i5-1", 600, "chat", "person.itOps", "critical", "confirmed", [
            "“We don't have one. Every admin password, the firewall login and the backup console are in the provider's password vault. We have normal user accounts.”",
            "”Vi har inget. Alla administratörslösenord, brandväggsinloggningen och backupkonsolen finns i leverantörens lösenordsvalv. Vi har vanliga användarkonton.”"
          ], { reveals: ["hf-noaccess"], tests: ["lo2"] })
        ],
        questions: {
          technical: [
            q("How do you regain administrative control without the provider?", "Hur återtar ni den administrativa kontrollen utan leverantören?", ["itOps", "socLead"]),
            q("Can you trust any account the provider ever touched?", "Kan ni lita på något konto som leverantören någonsin har rört?", ["ciso"]),
            q("Did disabling provider accounts lock you out too?", "Stängde ni även ute er själva när ni spärrade leverantörens konton?", ["itOps"], "d3")
          ],
          executive: [
            q("Who owns your network, in practice?", "Vem äger i praktiken ert nätverk?", ["ceo", "cio"]),
            q("Do you authorise a forced recovery of admin access?", "Godkänner ni en forcerad återställning av administratörsåtkomsten?", ["cio", "ceo"]),
            q("Did relying on your own response leave you able to act?", "Gjorde beslutet att lita på er egen hantering att ni kunde agera?", ["ceo"], "d4")
          ]
        },
        challenges: [ch("Recovering admin access may itself break systems the provider configured.", "Att återställa administratörsåtkomsten kan i sig slå ut system som leverantören har konfigurerat.")],
        decision: dec("d5", "cio", ["How do you regain control?", "Hur återtar ni kontrollen?"], [
          ["Recover administrative access through documented break-glass procedures with the response firm, and create new in-house admin accounts.", "Återställ den administrativa åtkomsten via dokumenterade nödrutiner tillsammans med incidentresponsföretaget, och skapa nya interna administratörskonton."],
          ["Ask the provider's lawyers for the passwords.", "Be leverantörens advokater om lösenorden."],
          ["Rebuild the directory from scratch.", "Bygg upp katalogtjänsten från grunden."]
        ], {
          knowns: [["You hold no privileged credentials.", "Ni har inga privilegierade inloggningsuppgifter."]],
          uncertainties: [["Whether recovery breaks provider-built configurations.", "Om återställningen slår ut konfigurationer som leverantören har byggt."]],
          tradeoffs: {
            operational: ["Recovery takes skilled hands on a holiday.", "Återställningen kräver kunnig personal under en helg."],
            security: ["Passwords from the provider's vault may be in attacker hands.", "Lösenord från leverantörens valv kan finnas hos angriparen."],
            legal: ["Forced recovery may breach the provider's support terms.", "En forcerad återställning kan bryta mot leverantörens supportvillkor."],
            reputational: ["Owning your own keys is basic governance.", "Att äga sina egna nycklar är grundläggande styrning."]
          },
          evaluation: [["Re-establishes independent administrative control", "Återupprättar egen administrativ kontroll"]],
          pushback: {
            A: [
              pb(["The key to the server room", "Nyckeln till serverrummet"], ["The recovery procedure needs someone at the domain controller's console in person. The server room key and alarm code are held by the provider's technicians. On a holiday, who gets you through that door?", "Återställningsrutinen kräver att någon står vid domänkontrollantens konsol på plats. Nyckeln till serverrummet och larmkoden finns hos leverantörens tekniker. Vem tar er genom den dörren under en helgdag?"]),
              pb(["The firewall resets to zero", "Brandväggen nollställs"], ["Recovering the firewall without its password means a factory reset. The provider configured it, and nobody in-house knows what its rules were. Do you reset it and rebuild from guesswork, or leave it under the provider's password?", "Att återta brandväggen utan lösenordet innebär en fabriksåterställning. Leverantören konfigurerade den, och ingen internt vet vilka regler den hade. Nollställer ni och bygger om på gissningar, eller låter ni den vara kvar under leverantörens lösenord?"]),
              pb(["Two people hold everything", "Två personer håller allt"], ["The new admin accounts will belong to your two IT staff, and one of them is on leave next week. Do you give domain administrator rights to the response firm meanwhile, an outsider holding your keys again?", "De nya administratörskontona kommer att tillhöra era två IT-medarbetare, och en av dem är ledig nästa vecka. Ger ni domänadministratörsrättigheter till incidentfirman under tiden, och låter en utomstående hålla era nycklar igen?"])
            ],
            B: [
              pb(["Passwords from a breached vault", "Lösenord ur ett hackat valv"], ["Even if the lawyers hand them over, the passwords come from a vault at a provider that has been breached. The attackers may have the same list. Would you dare to use them?", "Även om juristerna lämnar ut dem kommer lösenorden från ett valv hos en leverantör som har drabbats av ett intrång. Angriparna kan ha samma lista. Skulle ni våga använda dem?"]),
              pb(["“In the coming days”", "”Under de kommande dagarna”"], ["The provider's counsel replies that they will consider your request once their own investigation allows, “in the coming days”. You are waiting for permission to enter your own house. How long do you wait?", "Leverantörens ombud svarar att de kommer att överväga er begäran när deras egen utredning tillåter, ”under de kommande dagarna”. Ni väntar på tillstånd att gå in i ert eget hus. Hur länge väntar ni?"]),
              pb(["Sign for everything", "Skriv under på allt"], ["The counsel agrees to release the passwords if you sign that you accept responsibility for anything done with them, from any date. Do you sign for what the attackers may already have done?", "Ombudet går med på att lämna ut lösenorden om ni skriver under på att ni tar ansvar för allt som görs med dem, oavsett datum. Skriver ni under på det angriparna redan kan ha gjort?"])
            ],
            C: [
              pb(["Every user, every machine", "Varje användare, varje dator"], ["A new directory means rejoining {{num.hosts}} machines and recreating every account, group and permission. Your team is two people and a response firm on holiday rates. How many weeks is “from scratch”, and what runs meanwhile?", "En ny katalogtjänst innebär att {{num.hosts}} datorer ska anslutas på nytt och att varje konto, grupp och behörighet ska skapas igen. Ert team är två personer och en incidentfirma på helgtaxa. Hur många veckor är ”från grunden”, och vad fungerar under tiden?"]),
              pb(["The day after the holiday", "Dagen efter helgen"], ["The service owner asks what staff will find when they come back after the holiday: a network where nothing logs in? Which services can you promise for the first working day?", "Tjänsteägaren frågar vad personalen möter när de kommer tillbaka efter helgen: ett nätverk där ingenting går att logga in i? Vilka tjänster kan ni lova till den första arbetsdagen?"]),
              pb(["You still need the old keys", "Ni behöver ändå de gamla nycklarna"], ["To move file shares, mailboxes and permissions across to the new directory, you need administrator rights in the old one. A rebuild does not avoid the problem, it postpones it. So how do you get those rights?", "För att flytta filytor, brevlådor och behörigheter till den nya katalogtjänsten behöver ni administratörsrättigheter i den gamla. En ombyggnad undviker inte problemet, den skjuter upp det. Hur får ni då de rättigheterna?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["Taking the keys back", "Att ta tillbaka nycklarna"], [
              io(["Admin access restored", "Administratörsåtkomst återställd"], ["Within hours, the response firm and your team recover domain administrator access and create two new in-house admin accounts. The clean-up can finally start.", "Inom några timmar återtar incidentfirman och ert team domänadministratörsåtkomsten och skapar två nya interna administratörskonton. Saneringen kan äntligen börja."], ["Two new in-house domain administrator accounts now exist.", "Två nya interna domänadministratörskonton finns nu."]),
              io(["The procedure is out of reach", "Rutinen går inte att nå"], ["The break-glass procedure turns out to be documented only in the provider's portal, which is down. The response firm can try without it, but warns it may break things.", "Nödrutinen visar sig bara vara dokumenterad i leverantörens portal, som ligger nere. Incidentfirman kan försöka utan den, men varnar för att något kan gå sönder."], ["The documented recovery procedure was stored in the provider's portal.", "Den dokumenterade återställningsrutinen fanns i leverantörens portal."], { reopen: true }),
              io(["An account nobody knows", "Ett konto som ingen känner"], ["During recovery the response firm finds an administrator account nobody recognises. It may be an old provider account, or something else. They disable it and keep going.", "Under återställningen hittar incidentfirman ett administratörskonto som ingen känner igen. Det kan vara ett gammalt leverantörskonto, eller något annat. De spärrar det och fortsätter."], ["An unrecognised administrator account was found and disabled.", "Ett okänt administratörskonto hittades och spärrades."])
            ]),
            ir("i2", { notChosen: "A" }, ["Still without keys", "Fortfarande utan nycklar"], [
              io(["Evening, still no access", "Kväll, fortfarande ingen åtkomst"], ["By evening nobody in-house has administrator access yet. The response firm is waiting, at holiday rates, with nothing it can do.", "På kvällen har fortfarande ingen internt administratörsåtkomst. Incidentfirman väntar, till helgtaxa, utan att kunna göra något."], ["Hours later, nobody in-house yet had administrator access.", "Flera timmar senare hade ännu ingen internt administratörsåtkomst."], { reopen: true }),
              io(["An encrypted file", "En krypterad fil"], ["The provider's counsel sends an encrypted file said to contain the passwords, but not the key to open it. They will send that “once internal approval is given”.", "Leverantörens ombud skickar en krypterad fil som sägs innehålla lösenorden, men inte nyckeln för att öppna den. Den ska komma ”när det interna godkännandet är klart”."], ["The provider's counsel sent an encrypted password file without its key.", "Leverantörens ombud skickade en krypterad lösenordsfil utan nyckel."]),
              io(["The firm backs you", "Firman stöttar er"], ["The response firm says your approach is defensible: anything from a breached vault would have needed replacing anyway. The room takes it as a sign it was right.", "Incidentfirman säger att ert sätt går att försvara: allt från ett hackat valv hade ändå behövt bytas. Rummet tar det som ett tecken på att det var rätt."], ["The response firm called your approach defensible given the breached vault.", "Incidentfirman kallade ert sätt försvarbart med tanke på det hackade valvet."])
            ]),
            ir("i3", { chosen: "A" }, ["Break-glass in practice", "Nödrutinen i praktiken"], [
              io(["First try", "Första försöket"], ["The domain controller's recovery mode works on the first attempt. The response firm nods: “That's the easy part done.”", "Domänkontrollantens återställningsläge fungerar på första försöket. Incidentfirman nickar: ”Den enkla delen är klar.”"], ["Recovery mode on the domain controller worked first time.", "Återställningsläget på domänkontrollanten fungerade på första försöket."]),
              io(["Another locked layer", "Ännu ett låst lager"], ["The domain controller runs as a virtual machine, and the host's admin password is also in the provider's vault. There is another lock to break before the first one.", "Domänkontrollanten körs som en virtuell maskin, och värdens administratörslösenord finns också i leverantörens valv. Det finns ytterligare ett lås att bryta före det första."], ["The virtualisation host's password is also in the provider's vault.", "Virtualiseringsvärdens lösenord finns också i leverantörens valv."], { reopen: true }),
              io(["It looks like an attack", "Det ser ut som ett angrepp"], ["The recovery steps set off alarms in the EDR console: to the tools, your own team now looks exactly like an intruder. Which alarms can you safely ignore?", "Återställningsstegen utlöser larm i EDR-konsolen: för verktygen ser ert eget team nu exakt ut som en inkräktare. Vilka larm kan ni tryggt bortse från?"], ["The recovery work triggered EDR alarms that look like an attack.", "Återställningsarbetet utlöste EDR-larm som ser ut som ett angrepp."])
            ]),
            ir("i4", { chosen: "A" }, ["New keys, new keepers", "Nya nycklar, nya väktare"], [
              io(["In the safe", "I kassaskåpet"], ["The new admin credentials are sealed in an envelope and locked in the CEO's safe. It feels like the problem is solved.", "De nya administratörsuppgifterna förseglas i ett kuvert och låses in i vd:ns kassaskåp. Det känns som att problemet är löst."], ["New admin credentials are sealed in the CEO's safe.", "De nya administratörsuppgifterna ligger förseglade i vd:ns kassaskåp."]),
              io(["“Not without a mandate”", "”Inte utan mandat”"], ["One of your two IT staff refuses to hold domain administrator rights without a written mandate and clear responsibilities. Nobody has written one.", "En av era två IT-medarbetare vägrar ha domänadministratörsrättigheter utan ett skriftligt mandat och tydligt ansvar. Ingen har skrivit något sådant."], ["One IT staff member will not hold admin rights without a written mandate.", "En IT-medarbetare vill inte ha administratörsrättigheter utan skriftligt mandat."], { reopen: true }),
              io(["The provider still sees", "Leverantören ser fortfarande"], ["An automatic email from the provider's monitoring arrives: “new domain administrator created”. Something of theirs is still watching your network.", "Ett automatiskt mejl från leverantörens övervakning kommer: ”ny domänadministratör skapad”. Något av deras tittar fortfarande på ert nätverk."], ["The provider's monitoring reported your new admin account.", "Leverantörens övervakning rapporterade ert nya administratörskonto."])
            ]),
            ir("i5", { chosen: "B" }, ["Asking for your own keys", "Att be om sina egna nycklar"], [
              io(["Yes, in principle", "Ja, i princip"], ["The provider's counsel agrees in principle and promises the passwords “within the day”. For once, the answer is not no.", "Leverantörens ombud går med på det i princip och lovar lösenorden ”inom dagen”. För en gångs skull är svaret inte nej."], ["The provider's counsel agreed in principle to release the passwords.", "Leverantörens ombud gick i princip med på att lämna ut lösenorden."]),
              io(["Prove who you are", "Visa vilka ni är"], ["Counsel wants formal proof of who in your organisation may receive the passwords: a board resolution and certified signatures. Your board is on holiday.", "Ombudet vill ha formellt bevis på vem i er organisation som får ta emot lösenorden: ett styrelsebeslut och bestyrkta underskrifter. Er styrelse är ledig."], ["The provider's counsel demanded a board resolution first.", "Leverantörens ombud krävde först ett styrelsebeslut."]),
              io(["The vault is evidence", "Valvet är bevismaterial"], ["Counsel replies that the password vault is now evidence in their own investigation and cannot be touched. They cannot say when that will change.", "Ombudet svarar att lösenordsvalvet nu är bevismaterial i deras egen utredning och inte får röras. De kan inte säga när det ändras."], ["The provider called its password vault evidence and froze it.", "Leverantören kallade sitt lösenordsvalv bevismaterial och frös det."], { reopen: true })
            ]),
            ir("i6", { chosen: "B" }, ["Meanwhile", "Under tiden"], [
              io(["A map of the keys", "En karta över nycklarna"], ["Your two IT staff use the waiting time to map every system and which key it needs. Whatever arrives, you will know where it goes.", "Era två IT-medarbetare använder väntetiden till att kartlägga varje system och vilken nyckel det behöver. Vad som än kommer vet ni var det ska användas."], ["Your IT staff mapped which systems need which keys.", "Era IT-medarbetare kartlade vilka system som behöver vilka nycklar."]),
              io(["Accounts expiring", "Konton som löper ut"], ["Several staff accounts expire over the holiday, as they do every year, and only an administrator can extend them. Nobody can.", "Flera personalkonton löper ut under helgen, som varje år, och bara en administratör kan förlänga dem. Ingen kan."], ["Expiring staff accounts cannot be extended without admin access.", "Personalkonton som löper ut kan inte förlängas utan administratörsåtkomst."], { reopen: true }),
              io(["“We could get in”", "”Vi skulle kunna ta oss in”"], ["The response firm quietly mentions it could get in another way, without the provider's passwords or permission. Nobody has asked them to.", "Incidentfirman nämner i förbigående att den skulle kunna ta sig in på annat sätt, utan leverantörens lösenord eller tillstånd. Ingen har bett dem om det."], ["The response firm offered an unofficial way to regain access.", "Incidentfirman erbjöd ett inofficiellt sätt att återta åtkomsten."])
            ]),
            ir("i7", { chosen: "C" }, ["Starting from scratch", "Att börja från noll"], [
              io(["A clean start", "En ren start"], ["Within the day, a new directory is running and the first test machines join it cleanly. It feels like a fresh start.", "Inom dagen är en ny katalogtjänst i drift och de första testdatorerna ansluts utan problem. Det känns som en nystart."], ["A new directory is running with its first test machines.", "En ny katalogtjänst är i drift med de första testdatorerna."]),
              io(["Hard-wired to the old", "Fast kopplad till den gamla"], ["A key business application is hard-wired to the old directory, and its vendor cannot help until after the holiday. Without it, the business cannot open on the first working day.", "Ett centralt verksamhetssystem är fast kopplat till den gamla katalogtjänsten, och dess leverantör kan inte hjälpa till förrän efter helgen. Utan det kan verksamheten inte öppna första arbetsdagen."], ["A key application only works with the old directory for now.", "Ett centralt system fungerar tills vidare bara med den gamla katalogtjänsten."], { reopen: true }),
              io(["Accounts nobody knows", "Konton som ingen känner"], ["Comparing the old directory with the HR list, your team finds dozens of accounts nobody can match to a person. Recreate them, or leave them behind?", "När ert team jämför den gamla katalogtjänsten med personallistan hittar de dussintals konton som ingen kan koppla till en person. Ska de återskapas, eller lämnas kvar?"], ["Dozens of old accounts match no known person.", "Dussintals gamla konton matchar ingen känd person."])
            ]),
            ir("i8", { chosen: "C" }, ["The old directory", "Den gamla katalogtjänsten"], [
              io(["Left running", "Lämnad i drift"], ["The old directory is left running in parallel during the rebuild, and nothing strange happens in it. It seems harmless.", "Den gamla katalogtjänsten får fortsätta köra parallellt under ombyggnaden, och inget konstigt händer i den. Den verkar ofarlig."], ["The old directory is still running alongside the new one.", "Den gamla katalogtjänsten kör fortfarande parallellt med den nya."]),
              io(["Isolate it now", "Isolera den nu"], ["The response firm warns that the old directory can still be used against you while you rebuild. Isolating it now stops almost everything that still works.", "Incidentfirman varnar för att den gamla katalogtjänsten fortfarande kan användas mot er medan ni bygger om. Att isolera den nu stoppar nästan allt som fortfarande fungerar."], ["The response firm wants the old directory isolated during the rebuild.", "Incidentfirman vill att den gamla katalogtjänsten isoleras under ombyggnaden."], { reopen: true }),
              io(["Is it proportionate?", "Är det proportionerligt?"], ["Your insurer's adviser asks whether a full rebuild is proportionate, and whether all of it will be covered. Nobody has an answer ready.", "Försäkringsbolagets rådgivare frågar om en fullständig ombyggnad är proportionerlig, och om allt kommer att ersättas. Ingen har något svar redo."], ["The insurer questioned whether a full rebuild is covered.", "Försäkringsbolaget ifrågasatte om en fullständig ombyggnad ersätts."])
            ])
          ]
        }),
        facilitator: fac(
          ["Many organisations discover this exact gap. Let it land.", "Många organisationer upptäcker precis den här bristen. Låt den sjunka in."],
          ["Independent admin access re-established without relying on the provider's vault.", "Egen administratörsåtkomst återupprättad utan att förlita sig på leverantörens valv."],
          [["Ask: where are your break-glass credentials today?", "Fråga: var finns era nödinloggningar i dag?"]]
        )
      },
      {
        id: "p6",
        priority: 2,
        clock: 1440,
        title: L(["The machines EDR could not see", "Datorerna som EDR inte såg"]),
        twist: L(["On {{num.unprotected}} machines without your EDR, ransomware is staged and timed for tonight.", "På {{num.unprotected}} datorer utan ert EDR finns ransomware utplacerad, inställd att utlösas i natt."]),
        twistKind: "scope",
        reconsider: { decision: "d3", pressure: { en: "Ransomware is staged on machines your EDR could not see. Was shutting the provider out complete enough to stop tonight's timer?", sv: "Utpressningsprogram är utplacerat på datorer som ert EDR inte kunde se. Var utestängningen av leverantören tillräckligt fullständig för att stoppa nattens timer?" } },
        assumptionChallenged: L(["EDR blocked the script everywhere that matters.", "EDR blockerade skriptet överallt där det spelar roll."]),
        reveals: ["hf-timed"],
        narrative: L([
          "The holiday itself, {{time.T+1440|clock}}. The provider is locked out and the visible machines look clean. Some in the room want to go home.\n\nThe response team keeps going. They have inventoried machines your EDR does not cover: old servers, kiosks and lab systems nobody thinks about. What they find there has a deadline.",
          "Själva helgdagen, klockan {{time.T+1440|clock}}. Leverantören är utelåst och de synliga datorerna ser rena ut. En del i rummet vill gå hem.\n\nIncidentteamet fortsätter. De har inventerat datorer som ert EDR inte täcker: gamla servrar, kiosker och labbsystem som ingen tänker på. Det de hittar där har en tidsgräns."
        ]),
        injects: [
          inj("i6-1", 1440, "forensicFinding", "irRetainer", "critical", "confirmed", [
            "{{num.unprotected}} machines — older servers, a few kiosks and lab systems — never had your EDR. On them, the script staged ransomware as a scheduled task set to run at 02:00 tonight.",
            "{{num.unprotected}} datorer – äldre servrar, några kiosker och labbsystem – har aldrig haft ert EDR. På dem placerade skriptet ut ransomware som en schemalagd aktivitet som ska köras klockan 02 i natt."
          ], { reveals: ["hf-timed"], tests: ["lo1"] })
        ],
        charts: [{
          id: "c6-coverage", type: "donut",
          title: L(["EDR coverage of machines with the provider's agent", "EDR-täckning för datorer med leverantörens agent"]),
          data: (ctx) => ({ segments: [
            { id: "covered", label: L(["Covered by EDR", "Täckta av EDR"]), value: ctx.vars.hosts - ctx.vars.unprotected },
            { id: "uncovered", label: L(["Not covered", "Inte täckta"]), value: ctx.vars.unprotected }
          ] })
        }],
        questions: {
          technical: [
            q("Can you remove the scheduled tasks before 02:00 on machines you barely manage?", "Kan ni ta bort de schemalagda aktiviteterna före klockan 02 på datorer ni knappt förvaltar?", ["itOps"]),
            q("Should those machines simply be switched off tonight?", "Ska de datorerna helt enkelt stängas av i natt?", ["itOps", "serviceOwner"]),
            q("Did your regained admin access arrive in time to act?", "Kom er återtagna administratörsåtkomst i tid för att kunna agera?", ["itOps"], "d5")
          ],
          executive: [
            q("Which of these machines does the business need tomorrow?", "Vilka av de här datorerna behöver verksamheten i morgon?", ["serviceOwner", "ceo"]),
            q("Who decides to power off systems nobody fully owns?", "Vem beslutar att stänga av system som ingen fullt ut äger?", ["cio"]),
            q("Did your provider lockout cut the attackers off before they staged this?", "Stängde utestängningen av leverantören ute angriparna innan de placerade ut det här?", ["cio"], "d3")
          ]
        },
        challenges: [ch("Some of these machines run lab and kiosk systems nobody has documented.", "En del av de här datorerna kör labb- och kiosksystem som ingen har dokumenterat.")],
        decision: dec("d6", "cio", ["How do you defuse the timed ransomware?", "Hur desarmerar ni den tidsinställda ransomwaren?"], [
          ["Power off all uncovered machines before 02:00, then clean them one by one.", "Stäng av alla datorer utan skydd före klockan 02 och rensa dem sedan en och en."],
          ["Delete the scheduled tasks remotely tonight; powering off {{num.unprotected}} machines would stop the night shift.", "Radera de schemalagda aktiviteterna på distans i natt; att stänga av {{num.unprotected}} datorer skulle stoppa nattskiftet."],
          ["Isolate them from the network and let them run.", "Isolera dem från nätverket och låt dem gå."]
        ], {
          knowns: [["Ransomware triggers at 02:00 on uncovered machines.", "Ransomware utlöses klockan 02 på datorer utan skydd."]],
          uncertainties: [["Which systems the business needs tomorrow.", "Vilka system verksamheten behöver i morgon."]],
          tradeoffs: {
            operational: ["Powering off stops lab and kiosk services.", "Att stänga av stoppar labb- och kiosktjänster."],
            security: ["Remote deletion may miss some.", "Radering på distans kan missa några."],
            legal: ["Unknown systems may hold data you must protect.", "Okända system kan innehålla data som ni måste skydda."],
            reputational: ["A second wave tonight would undo the weekend's work.", "En andra våg i natt skulle göra helgens arbete om intet."]
          },
          evaluation: [["Uses certainty (power off) over hope", "Väljer visshet (avstängning) framför hopp"]],
          pushback: {
            A: [
              pb(["The night shift needs them", "Nattskiftet behöver dem"], ["The service owner refuses: some of these machines run tonight's night shift, and powering them off stops work that customers are waiting for. Who overrules them, and who tells the shift?", "Tjänsteägaren vägrar: en del av de här datorerna kör nattens skift, och att stänga av dem stoppar arbete som kunderna väntar på. Vem kör över hen, och vem talar om det för skiftet?"]),
              pb(["Machines nobody can reach", "Datorer ingen kommer åt"], ["Some of the {{num.unprotected}} machines are in locked labs and at other sites, and powering them off means someone going there in person. You do not have that many people before the deadline. Which ones do you leave on?", "En del av de {{num.unprotected}} datorerna står i låsta labb och på andra platser, och att stänga av dem kräver att någon åker dit. Ni har inte så många personer före tidsgränsen. Vilka låter ni stå på?"]),
              pb(["Off is not clean", "Avstängd är inte ren"], ["The response firm points out that the scheduled task stays on the disk and may run as soon as a machine is switched back on. Anyone who powers one up tomorrow could start it. How do you stop people turning them on?", "Incidentfirman påpekar att den schemalagda aktiviteten ligger kvar på disken och kan köras så fort en dator startas igen. Den som slår på en av dem i morgon kan sätta i gång den. Hur hindrar ni folk från att starta dem?"])
            ],
            B: [
              pb(["A second name", "Ett andra namn"], ["On a few machines, the response firm finds the task under a different name from the one you are deleting. A remote clean-up built on one name will miss those. How sure must you be before you leave them running through the night?", "På några datorer hittar incidentfirman aktiviteten under ett annat namn än det ni raderar. En rensning på distans byggd på ett namn missar dem. Hur säkra måste ni vara innan ni låter dem gå hela natten?"]),
              pb(["Machines that do not answer", "Datorer som inte svarar"], ["Several machines do not respond to remote commands tonight: asleep, offline or simply unknown. They will come back at some point, with the task still in place. Do you power those off after all, or trust they stay down?", "Flera datorer svarar inte på fjärrkommandon i kväll: i viloläge, frånkopplade eller helt enkelt okända. De kommer tillbaka någon gång, med aktiviteten kvar. Stänger ni av dem ändå, eller litar ni på att de förblir nere?"]),
              pb(["No guarantee", "Ingen garanti"], ["The response firm will not guarantee the remote clean-up. If one machine is missed, the night shift stops anyway, with encryption on top. Is avoiding a planned stop worth risking an unplanned one?", "Incidentfirman vill inte garantera rensningen på distans. Missas en enda dator stannar nattskiftet ändå, och dessutom med kryptering. Är det värt att undvika ett planerat stopp om priset är risken för ett oplanerat?"])
            ],
            C: [
              pb(["Isolated still encrypts", "Isolerad krypterar ändå"], ["Isolation stops the spread, but at the trigger every machine still encrypts itself, including lab and kiosk data that may have no backup. Are you prepared to lose what is on them?", "Isoleringen stoppar spridningen, men när den löser ut krypterar varje dator ändå sig själv, även labb- och kioskdata som kanske saknar säkerhetskopia. Är ni beredda att förlora det som finns på dem?"]),
              pb(["Is the isolation complete?", "Är isoleringen fullständig?"], ["Some of these machines have wireless cards or their own mobile connections, and nobody is sure which. The network team cannot confirm every one is cut off. How do you verify it before the deadline?", "En del av de här datorerna har trådlösa kort eller egna mobilanslutningar, och ingen vet säkert vilka. Nätverksteamet kan inte bekräfta att varenda en är avskuren. Hur kontrollerar ni det före tidsgränsen?"]),
              pb(["Neither working nor safe", "Varken i drift eller säkra"], ["The kiosks and lab systems need the network to do their jobs, so isolated they are useless anyway. You have stopped the service and kept the ransomware. Who explains that choice to the business tomorrow?", "Kioskerna och labbsystemen behöver nätverket för att göra sitt jobb, så isolerade är de oanvändbara ändå. Ni har stoppat tjänsten och behållit ransomwaren. Vem förklarar det valet för verksamheten i morgon?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["Machines powered off", "Datorerna avstängda"], [
              io(["Two o'clock passes", "Klockan två passerar"], ["The deadline passes with every uncovered machine on the list switched off. The console is silent, and the room starts talking about going home.", "Tidsgränsen passerar med alla oskyddade datorer på listan avstängda. Konsolen är tyst, och rummet börjar prata om att gå hem."], ["The deadline passed with the listed uncovered machines powered off.", "Tidsgränsen passerade med de listade oskyddade datorerna avstängda."]),
              io(["The night shift stops", "Nattskiftet stannar"], ["The night shift stops as the machines go dark, and the shift lead calls: customer orders will be late. The service owner asks to bring a few machines back on.", "Nattskiftet stannar när datorerna släcks, och skiftledaren ringer: kundorder kommer att bli försenade. Tjänsteägaren ber att få starta några datorer igen."], ["The night shift stopped when the uncovered machines went dark.", "Nattskiftet stannade när de oskyddade datorerna släcktes."], { reopen: true, meters: { trust: -1 } }),
              io(["One machine missing", "En dator saknas"], ["The count comes up one short: a machine on the list cannot be found. It may have been scrapped years ago, or be sitting somewhere, switched on.", "Räkningen går inte ihop: en dator på listan går inte att hitta. Den kan ha skrotats för flera år sedan, eller stå någonstans, påslagen."], ["One uncovered machine on the list could not be located.", "En oskyddad dator på listan gick inte att hitta."])
            ]),
            ir("i2", { notChosen: "A" }, ["Machines left on", "Datorerna är kvar på"], [
              io(["A task still scheduled", "En aktivitet ligger kvar"], ["Shortly before the deadline, the response firm finds a machine where the task is still scheduled. If there is one, there may be more.", "Strax före tidsgränsen hittar incidentfirman en dator där aktiviteten fortfarande är schemalagd. Finns det en kan det finnas fler."], ["A machine with the task still scheduled was found close to the deadline.", "En dator med aktiviteten fortfarande schemalagd hittades nära tidsgränsen."], { reopen: true }),
              io(["Clean-up reports success", "Rensningen lyckas"], ["The remote clean-up reports success on every machine that answered. The night shift keeps working, and the plan looks vindicated.", "Rensningen på distans rapporterar att den lyckats på varje dator som svarade. Nattskiftet fortsätter arbeta, och planen ser ut att ha varit rätt."], ["Remote clean-up reported success on every machine that answered.", "Rensningen på distans rapporterade framgång på varje dator som svarade."]),
              io(["A kiosk reboots", "En kiosk startar om"], ["A kiosk restarts itself for an update shortly before the deadline. Nobody can tell whether it came back with the task removed or still in place.", "En kiosk startar om sig själv för en uppdatering strax före tidsgränsen. Ingen kan säga om den kom tillbaka med aktiviteten borttagen eller kvar."], ["A kiosk rebooted itself shortly before the deadline.", "En kiosk startade om sig själv strax före tidsgränsen."])
            ]),
            ir("i3", { chosen: "A" }, ["Switching off", "Att stänga av"], [
              io(["Most go quietly", "De flesta går lugnt"], ["A remote shutdown command reaches most of the machines within minutes. Only a handful need someone to go there in person.", "Ett fjärrkommando för avstängning når de flesta datorerna inom några minuter. Bara en handfull kräver att någon åker dit."], ["Most uncovered machines shut down remotely within minutes.", "De flesta oskyddade datorerna stängdes av på distans inom några minuter."]),
              io(["A run destroyed", "En körning förstörd"], ["One lab machine was halfway through a run that had taken days. Switching it off throws all of it away, and the lab lead is furious.", "En labbdator var halvvägs genom en körning som hade pågått i flera dagar. När den stängs av går allt förlorat, och labbansvarig är rasande."], ["A multi-day lab run was lost when its machine was switched off.", "En labbkörning som pågått i flera dagar gick förlorad vid avstängningen."]),
              io(["“Never pull the power”", "”Bryt aldrig strömmen”"], ["The supplier of a production controller on the list warns that a hard power-off may corrupt it beyond repair. A controlled shutdown takes longer than you have.", "Leverantören av en produktionsstyrning på listan varnar för att en hård avstängning kan förstöra den så att den inte går att laga. En kontrollerad nedstängning tar längre tid än ni har."], ["A supplier warned a hard power-off may ruin a production controller.", "En leverantör varnade för att en hård avstängning kan förstöra en produktionsstyrning."], { reopen: true })
            ]),
            ir("i4", { chosen: "A" }, ["In the dark", "I mörkret"], [
              io(["The task is there", "Aktiviteten finns där"], ["The response firm images the first disks offline and confirms the scheduled task is on them, armed. Powering off was the right call.", "Incidentfirman avbildar de första diskarna offline och bekräftar att den schemalagda aktiviteten finns där, laddad. Avstängningen var rätt beslut."], ["Offline images confirmed the task was on the powered-off machines.", "Avbilder offline bekräftade att aktiviteten fanns på de avstängda datorerna."]),
              io(["Someone switches one on", "Någon slår på en"], ["Shortly before the deadline, a night-shift worker switches a machine back on to finish an urgent order. Nobody told the shift why they were off.", "Strax före tidsgränsen slår en medarbetare i nattskiftet på en dator igen för att avsluta en brådskande order. Ingen hade berättat för skiftet varför de var avstängda."], ["A night-shift worker switched an uncovered machine back on.", "En medarbetare i nattskiftet slog på en oskyddad dator igen."], { reopen: true }),
              io(["A screen still glowing", "En skärm lyser fortfarande"], ["A guard reports that a screen in a locked lab is still glowing. Is the machine really off, or just its monitor left on?", "En väktare rapporterar att en skärm i ett låst labb fortfarande lyser. Är datorn verkligen avstängd, eller är det bara skärmen som står på?"], ["A guard saw a screen still lit in a locked lab.", "En väktare såg en skärm som fortfarande lyste i ett låst labb."])
            ]),
            ir("i5", { chosen: "B" }, ["Remote clean-up", "Rensning på distans"], [
              io(["The first batch is clean", "Första omgången är ren"], ["The removal script clears the task from the first batch of machines within minutes. The night shift has not even noticed.", "Borttagningsskriptet rensar bort aktiviteten från den första omgången datorer inom några minuter. Nattskiftet har inte ens märkt något."], ["The first batch of machines was cleaned remotely within minutes.", "Den första omgången datorer rensades på distans inom några minuter."]),
              io(["Local accounts only", "Bara lokala konton"], ["The kiosks are not in the directory and use local admin accounts nobody knows the passwords for. The remote clean-up cannot touch them.", "Kioskerna finns inte i katalogtjänsten och använder lokala administratörskonton som ingen vet lösenorden till. Rensningen på distans kan inte röra dem."], ["The kiosks could not be cleaned remotely.", "Kioskerna gick inte att rensa på distans."], { reopen: true }),
              io(["The task is gone, the file stays", "Aktiviteten är borta, filen kvar"], ["On the cleaned machines, the scheduled task is gone but the file it would have run is still on the disk. Is that safe enough for tonight?", "På de rensade datorerna är den schemalagda aktiviteten borta, men filen den skulle ha kört ligger kvar på disken. Är det säkert nog för i natt?"], ["The payload file remains on cleaned machines.", "Filen som skulle köras ligger kvar på de rensade datorerna."])
            ]),
            ir("i6", { chosen: "B" }, ["The night shift keeps going", "Nattskiftet fortsätter"], [
              io(["Output on track", "Produktionen håller"], ["The night-shift lead thanks you: every order is going out on time. The decision to keep the machines on is paying off.", "Skiftledaren tackar er: varje order går ut i tid. Beslutet att låta datorerna stå på lönar sig."], ["The night shift kept all orders on time.", "Nattskiftet höll alla order i tid."]),
              io(["One terminal acts oddly", "En terminal beter sig konstigt"], ["The shift lead reports a terminal that has turned slow, with its fan running loud. Heavy work, or something starting?", "Skiftledaren rapporterar att en terminal har blivit långsam och att fläkten går högt. Tungt arbete, eller något som håller på att starta?"], ["A night-shift terminal turned slow with its fan running hard.", "En terminal i nattskiftet blev långsam och fläkten gick för fullt."]),
              io(["Sign for the risk", "Skriv under på risken"], ["The response firm asks the CIO to sign a written acceptance of the remaining risk before the deadline. The CIO hesitates.", "Incidentfirman ber CIO:n skriva under ett skriftligt godkännande av den kvarvarande risken före tidsgränsen. CIO:n tvekar."], ["The response firm asked the CIO to sign off the remaining risk.", "Incidentfirman bad CIO:n skriva under på den kvarvarande risken."], { reopen: true })
            ]),
            ir("i7", { chosen: "C" }, ["Cutting them off", "Att skära av dem"], [
              io(["Every port closed", "Varje port stängd"], ["The network team confirms that every switch port on the list is disabled. On the map, the machines are islands now.", "Nätverksteamet bekräftar att varje switchport på listan är avstängd. På kartan är datorerna nu öar."], ["Every listed switch port was disabled.", "Varje switchport på listan stängdes av."]),
              io(["Visitors cannot check in", "Besökare kan inte checka in"], ["Isolating the kiosks also stops visitor check-in and badge printing. In the morning, nobody new gets through reception without a manual list.", "Att isolera kioskerna stoppar också incheckning av besökare och utskrift av passerkort. I morgon kommer ingen ny förbi receptionen utan en manuell lista."], ["Isolated kiosks stopped visitor check-in and badge printing.", "Isolerade kiosker stoppade incheckning av besökare och utskrift av passerkort."], { reopen: true }),
              io(["A sample for the firm", "Ett prov till firman"], ["The response firm wants to copy the payload from an isolated machine for analysis, by USB stick. Useful, or a way to carry it out of quarantine?", "Incidentfirman vill kopiera den skadliga filen från en isolerad dator för analys, via ett USB-minne. Användbart, eller ett sätt att bära ut den ur karantänen?"], ["The response firm asked to copy the payload by USB.", "Incidentfirman bad att få kopiera den skadliga filen via USB."])
            ]),
            ir("i8", { chosen: "C" }, ["Letting them run", "Att låta dem gå"], [
              io(["The business signs off", "Verksamheten godkänner"], ["The service owners agree in writing that lab and kiosk data can be rebuilt if lost. Responsibility is shared, and the room relaxes.", "Tjänsteägarna godkänner skriftligt att labb- och kioskdata kan byggas upp igen om de går förlorade. Ansvaret är delat, och rummet slappnar av."], ["Service owners accepted in writing that the data can be rebuilt.", "Tjänsteägarna godkände skriftligt att datan kan byggas upp igen."]),
              io(["The gates will not open", "Grindarna öppnas inte"], ["One isolated machine controls the warehouse gates. Cut off from the network, the gates will not open for the morning shift.", "En av de isolerade datorerna styr lagrets grindar. Avskuren från nätverket öppnar den inte grindarna för morgonskiftet."], ["An isolated machine controls the warehouse gates.", "En isolerad dator styr lagrets grindar."], { reopen: true }),
              io(["Watch it trigger?", "Se den utlösas?"], ["The response firm asks to keep one isolated machine under close watch at the deadline, to learn how the ransomware behaves. Useful knowledge, or an unnecessary risk?", "Incidentfirman vill hålla en isolerad dator under noggrann bevakning vid tidsgränsen, för att se hur ransomwaren beter sig. Användbar kunskap, eller en onödig risk?"], ["The response firm asked to observe one isolated machine at the deadline.", "Incidentfirman bad att få bevaka en isolerad dator vid tidsgränsen."])
            ])
          ]
        }),
        facilitator: fac(
          ["The asset-inventory lesson.", "Lärdomen om förteckning över tillgångar."],
          ["Uncovered machines powered off before the trigger and cleaned individually.", "Datorer utan skydd avstängda före utlösningen och rensade en och en."],
          [["Ask: how did these machines fall outside your EDR?", "Fråga: hur hamnade de här datorerna utanför ert EDR?"]]
        )
      },
      {
        id: "p7",
        priority: 3,
        clock: 2880,
        title: L(["One of {{num.mspCustomers}}", "En av {{num.mspCustomers}}"]),
        twist: L(["{{reg.csirt|cap}} now coordinates all {{num.mspCustomers}} affected customers — your response is part of a larger one.", "{{reg.csirt|cap}} samordnar nu alla {{num.mspCustomers}} drabbade kunder – er hantering är en del av en större."]),
        twistKind: "authority",
        branches: [
          { when: { decision: "d6", option: "A" }, narrativeAppend: { en: "Because {{num.unprotected}} machines were powered off before 02:00, the warehouse label printers and two production PCs stayed down all morning.", sv: "Eftersom {{num.unprotected}} datorer stängdes av före 02.00 var lagrets etikettskrivare och två produktionsdatorer nere hela förmiddagen." } }
        ],
        assumptionChallenged: L(["We manage our incident on our own.", "Vi hanterar vår incident på egen hand."]),
        narrative: L([
          "Two days later. {{reg.csirt|cap}} hosts a coordination call that brings together dozens of the provider's customers, from small offices to large companies.\n\nEveryone is dealing with the same attack, at different stages and with different levels of help. What you do now affects the others, and what they do affects you.",
          "Två dagar senare. {{reg.csirt|cap}} håller ett samordningsmöte som samlar dussintals av leverantörens kunder, från små kontor till stora företag.\n\nAlla hanterar samma angrepp, i olika skeden och med olika mycket hjälp. Det ni gör nu påverkar de andra, och det de gör påverkar er."
        ]),
        injects: [
          inj("i7-1", 2880, "advisory", "csirt", "high", "confirmed", [
            "{{reg.csirt|cap}} asks all customers of {{supplier.msp}} to share indicators, avoid restoring provider access until a joint assessment is complete, and coordinate public statements.",
            "{{reg.csirt|cap}} ber alla kunder hos {{supplier.msp}} att dela indikatorer, avstå från att återställa leverantörens åtkomst tills en gemensam bedömning är klar och samordna offentliga uttalanden."
          ], { tests: ["lo4"] }),
          inj("i7-2", 2910, "mediaEnquiry", "media", "medium", "confirmed", [
            "A trade journalist: “Several of the provider's customers have been hit. Is your organisation one of them?”",
            "En journalist på en branschtidning: ”Flera av leverantörens kunder har drabbats. Är er organisation en av dem?”"
          ], { optional: true, pressure: "media", tests: ["lo4"] })
        ],
        questions: {
          technical: [
            q("What will you share with other customers, and what not?", "Vad delar ni med andra kunder, och vad inte?", ["socLead", "ciso"]),
            q("What can you learn from others who are further ahead?", "Vad kan ni lära er av andra som har kommit längre?", ["socLead"]),
            q("Did your lockout of the provider match what others did?", "Stämde er utestängning av leverantören med vad andra gjorde?", ["itOps"], "d3")
          ],
          executive: [
            q("Do you coordinate your public statement with the group?", "Samordnar ni ert offentliga uttalande med gruppen?", ["comms", "ceo"]),
            q("Do you pursue claims against the provider together with others?", "Driver ni krav mot leverantören tillsammans med andra?", ["legal", "ceo"]),
            q("Did your approach to the provider's silence put you in a good position now?", "Gav ert sätt att hantera leverantörens tystnad er en bra position nu?", ["ceo"], "d4")
          ]
        },
        challenges: [ch("Coordinated statements are slower than your board wants.", "Samordnade uttalanden går långsammare än er styrelse vill.")],
        decision: dec("d7", "ceo", ["How do you take part in the joint response?", "Hur deltar ni i den gemensamma hanteringen?"], [
          ["Share indicators openly, coordinate statements and pursue joint claims.", "Dela indikatorer öppet, samordna uttalanden och driv gemensamma krav."],
          ["Share selectively and handle claims alone.", "Dela selektivt och hantera kraven på egen hand."],
          ["Stay out of the joint response and keep your two-person team on your own recovery.", "Stå utanför den gemensamma hanteringen och låt ert tvåpersonsteam fokusera på er egen återställning."]
        ], {
          knowns: [["Many organisations face the same attacker.", "Många organisationer möter samma angripare."]],
          uncertainties: [["Whether the provider will survive the incident.", "Om leverantören klarar sig genom incidenten."]],
          tradeoffs: {
            operational: ["Coordination costs time.", "Samordning tar tid."],
            security: ["Shared indicators protect everyone, including you.", "Delade indikatorer skyddar alla, även er."],
            legal: ["Joint claims carry more weight.", "Gemensamma krav väger tyngre."],
            reputational: ["A united message avoids blame games.", "Ett gemensamt budskap undviker skuldbeläggning."]
          },
          evaluation: [["Contributes to the collective defence", "Bidrar till det gemensamma försvaret"]],
          pushback: {
            A: [
              pb(["The journalist will not wait", "Journalisten väntar inte"], ["The joint statement will not be agreed until next week. The trade journalist publishes tomorrow, with or without you. Do you keep to the group's pace and say nothing, or break ranks?", "Det gemensamma uttalandet blir inte klart förrän nästa vecka. Branschjournalisten publicerar i morgon, med eller utan er. Håller ni gruppens takt och säger ingenting, eller bryter ni leden?"]),
              pb(["Your gaps on the table", "Era brister på bordet"], ["Sharing indicators openly also shows the machines your EDR never covered and how long you lacked admin access. Your lawyer warns the same material could be used in claims against you. Do you share it unedited?", "Att dela indikatorer öppet visar också vilka datorer ert EDR aldrig täckte och hur länge ni saknade administratörsåtkomst. Er jurist varnar för att samma material kan användas i krav mot er. Delar ni det oredigerat?"]),
              pb(["Bound to the group's pace", "Bundna till gruppens takt"], ["A joint claim moves at the speed of the slowest member and its lawyers. Your insurer wants your own claim filed within its deadline. Which comes first, and what if they conflict?", "Ett gemensamt krav går i samma takt som den långsammaste medlemmen och dess jurister. Ert försäkringsbolag vill att ert eget anspråk lämnas in inom dess tidsfrist. Vad går först, och vad händer om de krockar?"])
            ],
            B: [
              pb(["Taking more than you give", "Ta mer än man ger"], ["Other customers notice that you take more indicators than you share. {{reg.csirt|cap}} asks why yours arrived late and incomplete. How long will the group keep sharing with you?", "Andra kunder märker att ni tar emot fler indikatorer än ni delar. {{reg.csirt|cap}} frågar varför era kom sent och ofullständiga. Hur länge fortsätter gruppen att dela med er?"]),
              pb(["A small claim alone", "Ett litet krav ensamt"], ["Your lawyer points out that alone you are one small customer among {{num.mspCustomers}}. The provider will settle with the group first, and on its terms. Is handling the claim alone worth being last in line?", "Er jurist påpekar att ni ensamma är en liten kund bland {{num.mspCustomers}}. Leverantören kommer att göra upp med gruppen först, och på sina villkor. Är det värt att stå sist i kön för att hantera kravet själva?"]),
              pb(["In or out?", "Med eller inte?"], ["The trade journalist asks whether you are part of the joint response. A selective answer sounds like a selective partner. What do you say, and does it match what you told the group?", "Branschjournalisten frågar om ni är med i den gemensamma hanteringen. Ett selektivt svar låter som en selektiv partner. Vad säger ni, och stämmer det med vad ni sa till gruppen?"])
            ],
            C: [
              pb(["A list you are not on", "En lista ni inte står på"], ["The group's shared list of indicators grows every day, and you are not on the distribution. If someone finds something that matters to your network, how will you hear about it?", "Gruppens gemensamma lista över indikatorer växer varje dag, och ni står inte på sändlistan. Om någon hittar något som rör ert nätverk, hur får ni veta det?"]),
              pb(["{{reg.csirt|cap}} calls", "{{reg.csirt|cap}} ringer"], ["{{reg.csirt|cap}} calls to ask why you are not taking part. They are coordinating {{num.mspCustomers}} customers, and those who stay away stand out. What do you tell them?", "{{reg.csirt|cap}} ringer och frågar varför ni inte deltar. De samordnar {{num.mspCustomers}} kunder, och de som håller sig utanför sticker ut. Vad säger ni till dem?"]),
              pb(["“No comment” stands out", "”Inga kommentarer” sticker ut"], ["Several customers have confirmed to the journalist, together, that they were affected. Your “no comment” is now the line that stands out in the article. Is staying out still the quiet option?", "Flera kunder har tillsammans bekräftat för journalisten att de drabbades. Ert ”inga kommentarer” är nu raden som sticker ut i artikeln. Är det fortfarande det tysta alternativet att stå utanför?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["Inside the joint response", "Med i den gemensamma hanteringen"], [
              io(["Your indicators help", "Era indikatorer hjälper"], ["Another customer uses your shared indicators to find staged ransomware on machines they had missed. {{reg.csirt|cap}} thanks you on the next call.", "En annan kund använder era delade indikatorer för att hitta utplacerad ransomware på datorer de hade missat. {{reg.csirt|cap}} tackar er på nästa möte."], ["Another customer found staged ransomware using your shared indicators.", "En annan kund hittade utplacerad ransomware med hjälp av era delade indikatorer."]),
              io(["The article runs first", "Artikeln kommer först"], ["The trade article is published before the joint statement is agreed. Your organisation is named as affected, with no comment from you. The board asks whether to break ranks.", "Branschartikeln publiceras innan det gemensamma uttalandet är klart. Er organisation nämns som drabbad, utan någon kommentar från er. Styrelsen frågar om ni ska bryta leden."], ["A trade article ran before the joint statement was ready.", "En branschartikel publicerades innan det gemensamma uttalandet var klart."], { reopen: true, meters: { media: 1 } }),
              io(["An offer to the group", "Ett erbjudande till gruppen"], ["The provider offers the group a settlement, on the condition that nobody speaks publicly about the incident. Some members want to accept at once.", "Leverantören erbjuder gruppen en uppgörelse, på villkor att ingen uttalar sig offentligt om incidenten. Några medlemmar vill tacka ja direkt."], ["The provider offered the group a settlement in exchange for silence.", "Leverantören erbjöd gruppen en uppgörelse i utbyte mot tystnad."])
            ]),
            ir("i2", { notChosen: "A" }, ["At arm's length", "På armlängds avstånd"], [
              io(["The group settles first", "Gruppen gör upp först"], ["The other customers agree preliminary terms with the provider without you. Your lawyer says you can still join, but on the terms already set.", "De andra kunderna kommer överens om preliminära villkor med leverantören utan er. Er jurist säger att ni fortfarande kan ansluta, men på redan satta villkor."], ["The group agreed preliminary terms with the provider without you.", "Gruppen kom överens om preliminära villkor med leverantören utan er."], { reopen: true }),
              io(["{{reg.csirt|cap}} takes note", "{{reg.csirt|cap}} noterar"], ["{{reg.csirt|cap}} notes in its summary that your organisation took only a limited part in the joint response. The summary goes to every participant.", "{{reg.csirt|cap}} noterar i sin sammanfattning att er organisation bara deltog i begränsad omfattning i den gemensamma hanteringen. Sammanfattningen går till alla deltagare."], ["{{reg.csirt|cap}} noted your organisation's limited participation.", "{{reg.csirt|cap}} noterade er organisations begränsade deltagande."], { meters: { regulator: 1 } }),
              io(["Your recovery is ahead", "Er återställning ligger före"], ["Freed from group meetings, your two-person team finishes its own recovery faster than most in the group. Some take it as proof that going alone was right.", "Utan gruppmöten blir ert tvåpersonsteam klart med sin egen återställning snabbare än de flesta i gruppen. En del ser det som ett bevis på att det var rätt att gå sin egen väg."], ["Your own recovery moved faster than most in the group.", "Er egen återställning gick snabbare än för de flesta i gruppen."])
            ]),
            ir("i3", { chosen: "A" }, ["The joint claim", "Det gemensamma kravet"], [
              io(["A firm will lead", "En byrå tar ledningen"], ["A large customer's law firm offers to lead the joint claim with no fee up front. Your share of the work looks small.", "En stor kunds advokatbyrå erbjuder sig att leda det gemensamma kravet utan avgift i förskott. Er del av arbetet ser liten ut."], ["A law firm offered to lead the joint claim with no fee up front.", "En advokatbyrå erbjöd sig att leda det gemensamma kravet utan avgift i förskott."]),
              io(["No veto", "Inget veto"], ["Your board wants a veto over group decisions on the claim. The group refuses: one member, one vote. Join on those terms, or step back?", "Er styrelse vill ha veto över gruppens beslut om kravet. Gruppen vägrar: en medlem, en röst. Går ni med på de villkoren, eller kliver ni tillbaka?"], ["The group refused your board's request for a veto.", "Gruppen avslog er styrelses begäran om veto."], { reopen: true }),
              io(["Sue or settle?", "Stämma eller förlikas?"], ["The first claim meeting ends split down the middle: half want to sue, half want to negotiate. Nobody knows which way the group will go.", "Det första mötet om kravet slutar med gruppen delad på mitten: hälften vill stämma, hälften vill förhandla. Ingen vet vart gruppen tar vägen."], ["The group is split between suing and negotiating.", "Gruppen är delad mellan att stämma och att förhandla."])
            ]),
            ir("i4", { chosen: "A" }, ["One voice", "En röst"], [
              io(["Agreed quickly", "Snabbt överens"], ["The joint statement is agreed in one call and reads well. Your comms team is relieved to have one message to stand behind.", "Det gemensamma uttalandet blir klart under ett enda samtal och läser bra. Er kommunikationsavdelning är lättad över att ha ett budskap att stå bakom."], ["A joint public statement was agreed.", "Ett gemensamt offentligt uttalande blev klart."]),
              io(["A claim you cannot back", "Ett påstående ni inte kan stå för"], ["The draft says “no customer data was accessed”. Your own investigation cannot confirm that for you. Sign it, or ask for a change the group may not accept?", "Utkastet säger att ”ingen har kommit åt några kunddata”. Er egen utredning kan inte bekräfta det för er del. Skriver ni under, eller begär ni en ändring som gruppen kanske inte godtar?"], ["The joint draft claims something your investigation cannot confirm.", "Det gemensamma utkastet påstår något er utredning inte kan bekräfta."], { reopen: true }),
              io(["Someone breaks ranks", "Någon bryter leden"], ["One member publishes its own statement, harshly naming the provider. Does the group still have one voice, and does yours sound weak beside it?", "En medlem publicerar ett eget uttalande som hårt pekar ut leverantören. Har gruppen fortfarande en röst, och låter er svag bredvid?"], ["One group member published its own harsh statement.", "En medlem i gruppen publicerade ett eget hårt uttalande."], { meters: { media: 1 } })
            ]),
            ir("i5", { chosen: "B" }, ["Sharing selectively", "Att dela selektivt"], [
              io(["Exactly what they needed", "Precis det de behövde"], ["The indicators you chose to share turn out to be exactly what others needed. Nobody asks for more.", "Indikatorerna ni valde att dela visar sig vara precis det andra behövde. Ingen ber om mer."], ["Your selected indicators met the group's immediate needs.", "Era utvalda indikatorer täckte gruppens omedelbara behov."]),
              io(["The one you held back", "Den ni höll inne"], ["Another customer later finds something on their network that one of your held-back indicators would have caught days earlier. They ask, politely, why it was not shared.", "En annan kund hittar senare något i sitt nätverk som en av era undanhållna indikatorer hade fångat flera dagar tidigare. De frågar, artigt, varför den inte delades."], ["A held-back indicator would have helped another customer.", "En undanhållen indikator hade hjälpt en annan kund."], { reopen: true }),
              io(["A private exchange", "Ett privat utbyte"], ["One group member proposes a private, bilateral exchange outside the group: their full set for yours. Better information, or a side deal the group would not like?", "En medlem i gruppen föreslår ett privat utbyte utanför gruppen: deras fullständiga uppsättning mot er egen. Bättre information, eller en sidoaffär som gruppen inte skulle gilla?"], ["A group member proposed a private exchange outside the group.", "En medlem i gruppen föreslog ett privat utbyte utanför gruppen."])
            ]),
            ir("i6", { chosen: "B" }, ["Your own claim", "Ert eget krav"], [
              io(["An early offer", "Ett tidigt erbjudande"], ["The provider's counsel offers you an early individual settlement, ahead of the group. It is generous, and it comes with a confidentiality clause.", "Leverantörens ombud erbjuder er en tidig individuell uppgörelse, före gruppen. Den är generös, och den kommer med en sekretessklausul."], ["The provider offered you an early individual settlement.", "Leverantören erbjöd er en tidig individuell uppgörelse."]),
              io(["A sobering estimate", "En nykter uppskattning"], ["Your lawyer's estimate of time and cost for a claim on your own is sobering: years, and fees that may exceed what you could win.", "Er jurists uppskattning av tid och kostnad för ett eget krav är nedslående: flera år, och arvoden som kan överstiga det ni kan vinna."], ["Your lawyer estimated a solo claim would take years.", "Er jurist uppskattade att ett eget krav skulle ta flera år."], { reopen: true }),
              io(["The insurer prefers the group", "Försäkringsbolaget föredrar gruppen"], ["Your insurer says it would prefer you join the group claim, but does not say what happens to your cover if you do not.", "Ert försäkringsbolag säger att det helst ser att ni ansluter till gruppens krav, men säger inte vad som händer med skyddet om ni inte gör det."], ["Your insurer said it prefers the group claim.", "Ert försäkringsbolag sa att det föredrar gruppens krav."])
            ]),
            ir("i7", { chosen: "C" }, ["On your own", "På egen hand"], [
              io(["A friend forwards the list", "En vän skickar listan"], ["An old contact at another customer quietly forwards the group's latest indicator list. You get the benefit without the meetings.", "En gammal kontakt hos en annan kund skickar i tysthet gruppens senaste indikatorlista. Ni får nyttan utan mötena."], ["An outside contact forwarded you the group's indicator list.", "En extern kontakt skickade gruppens indikatorlista till er."]),
              io(["One of two is out", "En av två är borta"], ["After days without a break, one of your two IT staff calls in sick. The recovery you stayed out to protect now rests on one person.", "Efter flera dagar utan vila sjukanmäler sig en av era två IT-medarbetare. Återställningen ni stod utanför för att skydda vilar nu på en enda person."], ["One of your two IT staff is off sick.", "En av era två IT-medarbetare är sjukskriven."], { reopen: true }),
              io(["A side offer", "Ett sidoerbjudande"], ["The provider contacts you directly, offering priority help with your recovery if you stay out of the group. Helpful, or a way to divide the customers?", "Leverantören kontaktar er direkt och erbjuder förtur till hjälp med er återställning om ni håller er utanför gruppen. Hjälpsamt, eller ett sätt att splittra kunderna?"], ["The provider offered you priority help if you stay out of the group.", "Leverantören erbjöd er förtur till hjälp om ni håller er utanför gruppen."])
            ]),
            ir("i8", { chosen: "C" }, ["Outside the group", "Utanför gruppen"], [
              io(["A minimal list", "En minimal lista"], ["{{reg.csirt|cap}} accepts your reasons and keeps you on a short alert list for anything urgent. It seems you can stay out and still be warned.", "{{reg.csirt|cap}} godtar era skäl och behåller er på en kort larmlista för allt som är brådskande. Det verkar som att ni kan stå utanför och ändå bli varnade."], ["{{reg.csirt|cap}} kept you on a short alert list.", "{{reg.csirt|cap}} behöll er på en kort larmlista."]),
              io(["Your customers notice", "Era kunder märker det"], ["The joint statement lists its participants. Your own customers notice your name is missing and start asking why.", "Det gemensamma uttalandet listar sina deltagare. Era egna kunder märker att ert namn saknas och börjar fråga varför."], ["Customers noticed you were missing from the joint statement.", "Kunder märkte att ni saknades i det gemensamma uttalandet."], { reopen: true, meters: { trust: -1 } }),
              io(["Your supervisor asks", "Er tillsynsmyndighet frågar"], ["Your sector's supervisory authority asks, in a short letter, why you did not take part in the coordinated response.", "Er sektors tillsynsmyndighet frågar i ett kort brev varför ni inte deltog i den samordnade hanteringen."], ["Your supervisor asked why you stayed out of the joint response.", "Er tillsynsmyndighet frågade varför ni stod utanför den gemensamma hanteringen."], { meters: { regulator: 1 } })
            ])
          ]
        }),
        facilitator: fac(
          ["Collective defence. Authority is shared with a coordinating body.", "Gemensamt försvar. Mandatet delas med en samordnande myndighet."],
          ["Open indicator sharing, coordinated communication and joint follow-up.", "Öppen delning av indikatorer, samordnad kommunikation och gemensam uppföljning."],
          [["Ask: what did you learn from another customer that helped you?", "Fråga: vad lärde ni er av en annan kund som hjälpte er?"]]
        )
      },
      {
        id: "p8",
        priority: 4,
        clock: 7200,
        title: L(["Independence takes time", "Oberoende tar tid"]),
        twist: L(["A new provider takes {{num.newMspMonths}} months to procure — and your two-person IT team cannot run everything meanwhile.", "En ny leverantör tar {{num.newMspMonths}} månader att upphandla – och ert IT-team på två personer kan inte driva allt under tiden."]),
        twistKind: "impact",
        reconsider: { decision: "d4", pressure: { en: "{{reg.csirt|cap}} now coordinates {{num.mspCustomers}} customers. How you dealt with the provider's silence decides whether you are a partner in this, or a plaintiff.", sv: "{{reg.csirt|cap}} samordnar nu {{num.mspCustomers}} kunder. Hur ni hanterade leverantörens tystnad avgör om ni är en partner i det här, eller en motpart." } },
        assumptionChallenged: L(["We can switch providers quickly.", "Vi kan snabbt byta leverantör."]),
        narrative: L([
          "Five days later. The immediate crisis is over: the timed ransomware never ran, and the provider is locked out.\n\nThe board asks the question nobody has had time for: what happens now? You depended on one provider for everything, and it is not obvious that you can do without one.",
          "Fem dagar senare. Den akuta krisen är över: den tidsinställda ransomwaren kördes aldrig, och leverantören är utelåst.\n\nStyrelsen ställer frågan som ingen har hunnit med: vad händer nu? Ni var beroende av en enda leverantör för allt, och det är inte självklart att ni klarar er utan en."
        ]),
        injects: [
          inj("i8-1", 7200, "email", "person.supplierManager", "medium", "confirmed", [
            "“A tender for a new provider takes {{num.newMspMonths}} months. Meanwhile we either return to the old provider under new terms, or hire temporary staff we cannot easily find.”",
            "”En upphandling av en ny leverantör tar {{num.newMspMonths}} månader. Under tiden går vi antingen tillbaka till den gamla leverantören på nya villkor, eller anlitar tillfällig personal som är svår att hitta.”"
          ], { tests: ["lo3"] })
        ],
        questions: {
          technical: [
            q("What must always stay in-house: break-glass accounts, firewall, backups?", "Vad måste alltid stanna internt: nödkonton, brandvägg, säkerhetskopior?", ["cio", "ciso"]),
            q("How should any provider's access be limited in the future?", "Hur ska en leverantörs åtkomst begränsas i framtiden?", ["ciso", "itOps"]),
            q("What would you have needed in place to regain control in an hour?", "Vad hade ni behövt ha på plats för att återta kontrollen på en timme?", ["itOps"], "d5")
          ],
          executive: [
            q("Do you return to the provider under new terms, or leave?", "Går ni tillbaka till leverantören på nya villkor, eller lämnar ni?", ["ceo", "supplierManager"]),
            q("Which clauses must every future IT contract contain?", "Vilka klausuler måste varje framtida IT-avtal innehålla?", ["legal", "supplierManager"]),
            q("Do your joint claims with other customers affect this choice?", "Påverkar era gemensamma krav med andra kunder det här valet?", ["legal"], "d7")
          ]
        },
        challenges: [ch("The provider offers a discount to stay; leaving has no quick alternative.", "Leverantören erbjuder rabatt för att ni ska stanna; att lämna har inget snabbt alternativ.")],
        decision: dec("d8", "ceo", ["What is your provider strategy?", "Vilken är er leverantörsstrategi?"], [
          ["Stay temporarily under new security and incident terms, keep keys in-house and plan a managed exit.", "Stanna tillfälligt på nya villkor för säkerhet och incidenter, behåll nycklarna internt och planera en ordnad avveckling."],
          ["Leave immediately and cope with interim staff.", "Lämna omedelbart och klara er med tillfällig personal."],
          ["Stay with the provider and take the discount they offer, while your two-person team rebuilds its own skills.", "Stanna hos leverantören och ta rabatten de erbjuder, medan ert tvåpersonsteam bygger upp sin egen kompetens."]
        ], {
          knowns: [["The provider is the only realistic short-term option.", "Leverantören är det enda realistiska alternativet på kort sikt."]],
          uncertainties: [["Whether the provider has truly fixed its security.", "Om leverantören verkligen har åtgärdat sin säkerhet."]],
          tradeoffs: {
            operational: ["Leaving overnight is not feasible for a small team.", "Att lämna över en natt är inte möjligt för ett litet team."],
            security: ["Keeping keys in-house limits any future provider failure.", "Att behålla nycklarna internt begränsar varje framtida leverantörsfel."],
            legal: ["New terms are only possible while you still have leverage.", "Nya villkor är bara möjliga medan ni fortfarande har förhandlingsläge."],
            reputational: ["Staying for a discount looks careless.", "Att stanna för en rabatt ser vårdslöst ut."]
          },
          evaluation: [["Keeps administrative control in-house whatever the provider", "Behåller den administrativa kontrollen internt oavsett leverantör"]],
          pushback: {
            A: [
              pb(["“Not our standard terms”", "”Inte våra standardvillkor”"], ["The provider agrees you can stay, but rejects your incident and notification clauses as “not standard”. Without them, staying temporarily looks like staying as before. Do you stay anyway?", "Leverantören går med på att ni stannar, men avvisar era klausuler om incidenter och underrättelse som ”inte standard”. Utan dem ser en tillfällig fortsättning ut som en fortsättning som förut. Stannar ni ändå?"]),
              pb(["Keys need keepers", "Nycklar behöver väktare"], ["Keeping the keys in-house means your two IT staff are on call for every admin task, every night and every holiday. The holiday is exactly when this started. Who covers the next one?", "Att behålla nycklarna internt innebär att era två IT-medarbetare har jour för varje administratörsuppgift, varje natt och varje helg. Det var precis en helg som det här började. Vem täcker nästa?"]),
              pb(["A provider you are leaving", "En leverantör ni lämnar"], ["The provider learns of your exit plan. Their best technicians are moved to customers who are staying. How good will the service be from a provider that knows you are on your way out?", "Leverantören får veta om er avvecklingsplan. Deras bästa tekniker flyttas till kunder som stannar. Hur bra blir servicen från en leverantör som vet att ni är på väg ut?"])
            ],
            B: [
              pb(["Interim staff are not there", "Tillfällig personal finns inte"], ["Your supplier manager reports that the first available interim administrators can start in several weeks. Until then your two people run everything the provider did. What do you stop doing in the meantime?", "Er leverantörsansvarige meddelar att de första tillgängliga tillfälliga administratörerna kan börja om flera veckor. Fram till dess driver era två personer allt som leverantören gjorde. Vad slutar ni göra under tiden?"]),
              pb(["A thin handover", "En tunn överlämning"], ["Leaving immediately, you get only what the contract requires the provider to hand over, which is very little. Documentation, configurations and some licences are in the provider's name. What will you be missing on day one?", "Lämnar ni omedelbart får ni bara det som avtalet kräver att leverantören lämnar över, och det är mycket lite. Dokumentation, konfigurationer och en del licenser står på leverantören. Vad kommer ni att sakna dag ett?"]),
              pb(["Fees for leaving", "Avgifter för att lämna"], ["The provider's counsel points to the early termination fees in the contract. Your lawyer cannot find a clause that lets you leave because of a security failure. Do you pay to leave, or fight it while running on interim staff?", "Leverantörens ombud hänvisar till avgifterna för förtida uppsägning i avtalet. Er jurist hittar ingen klausul som låter er lämna på grund av ett säkerhetsfel. Betalar ni för att lämna, eller tar ni striden medan ni drivs av tillfällig personal?"])
            ],
            C: [
              pb(["Renewed for a discount", "Förnyat för en rabatt"], ["An auditor reads it back to you: after an incident where the provider held every key, you stayed for a discount. How do you present that decision to the board without it sounding careless?", "En revisor läser upp det för er: efter en incident där leverantören höll alla nycklar stannade ni för en rabatt. Hur lägger ni fram det beslutet för styrelsen utan att det låter vårdslöst?"]),
              pb(["Same contract, lower price", "Samma avtal, lägre pris"], ["The discount comes with the same contract: no incident clauses, and the provider still holding the admin passwords. Apart from the price, what exactly has changed since the holiday?", "Rabatten kommer med samma avtal: inga incidentklausuler, och leverantören har fortfarande administratörslösenorden. Vad har egentligen ändrats sedan helgen, bortsett från priset?"]),
              pb(["What did they fix?", "Vad har de åtgärdat?"], ["You ask the provider what they changed to stop this happening again. Their report is “confidential”, and you get a two-line summary. Are you staying with a provider whose fix you cannot see?", "Ni frågar leverantören vad de har ändrat för att det inte ska hända igen. Deras rapport är ”konfidentiell”, och ni får en sammanfattning på två rader. Stannar ni hos en leverantör vars åtgärd ni inte kan se?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["A managed exit", "En ordnad avveckling"], [
              io(["The clauses are signed", "Klausulerna skrivs under"], ["Under pressure from the customer group, the provider accepts your incident and notification clauses for the interim period. It looks like a clean win.", "Under tryck från kundgruppen godtar leverantören era klausuler om incidenter och underrättelse för övergångsperioden. Det ser ut som en klar seger."], ["The provider accepted incident and notification clauses for the interim.", "Leverantören godtog klausuler om incidenter och underrättelse för övergångsperioden."]),
              io(["The clauses are rejected", "Klausulerna avvisas"], ["The provider rejects your incident clauses as “not our standard terms”. Without them, staying looks much like staying as before.", "Leverantören avvisar era incidentklausuler som ”inte våra standardvillkor”. Utan dem ser en fortsättning ut ungefär som en fortsättning som förut."], ["The provider rejected your incident clauses in the first round.", "Leverantören avvisade era incidentklausuler i första omgången."], { reopen: true }),
              io(["Familiar faces leave", "Kända ansikten slutar"], ["Two provider technicians who knew your network well resign. The provider says it is unrelated; your team wonders who will answer next time.", "Två tekniker hos leverantören som kände ert nätverk väl säger upp sig. Leverantören säger att det inte har med saken att göra; ert team undrar vem som svarar nästa gång."], ["Two provider technicians who knew your network have resigned.", "Två tekniker hos leverantören som kände ert nätverk har sagt upp sig."])
            ]),
            ir("i2", { notChosen: "A" }, ["Who holds the keys?", "Vem har nycklarna?"], [
              io(["The chair objects", "Ordföranden invänder"], ["The board chair asks for a plan that keeps administrative keys in-house, whatever the provider. Your strategy does not say that clearly enough.", "Styrelseordföranden begär en plan där de administrativa nycklarna stannar internt, oavsett leverantör. Er strategi säger inte det tillräckligt tydligt."], ["The board chair asked for keys to stay in-house, whatever the provider.", "Styrelseordföranden begärde att nycklarna stannar internt, oavsett leverantör."], { reopen: true }),
              io(["A smooth first week", "En lugn första vecka"], ["The first week under the new arrangement passes without incident. Those who backed it say the worry was overdone.", "Den första veckan med det nya upplägget går utan incidenter. De som stödde det säger att oron var överdriven."], ["The first week under the new arrangement passed without incident.", "Den första veckan med det nya upplägget gick utan incidenter."]),
              io(["The auditor asks", "Revisorn frågar"], ["Your auditor asks a simple question for the annual report: who holds your administrative keys today, and where are they kept?", "Er revisor ställer en enkel fråga inför årsredovisningen: vem har era administrativa nycklar i dag, och var förvaras de?"], ["Your auditor has asked who holds administrative keys today.", "Er revisor har frågat vem som har de administrativa nycklarna i dag."], { meters: { regulator: 1 } })
            ]),
            ir("i3", { chosen: "A" }, ["Keys in-house", "Nycklarna internt"], [
              io(["Tested and stored", "Testade och förvarade"], ["Break-glass accounts are created, tested from a cold start and stored offline. For the first time, you hold your own keys.", "Nödkonton skapas, testas från en kall start och förvaras frånkopplat. För första gången har ni era egna nycklar."], ["Tested break-glass accounts are stored offline in-house.", "Testade nödkonton förvaras frånkopplat internt."]),
              io(["SLAs no longer apply", "Servicenivåerna gäller inte längre"], ["The provider says its response-time commitments do not apply to systems where it no longer holds admin rights. Keeping the keys means losing the guarantees.", "Leverantören säger att dess åtaganden om inställelsetider inte gäller system där den inte längre har administratörsrättigheter. Att behålla nycklarna innebär att garantierna försvinner."], ["The provider withdrew its service levels where it lacks admin rights.", "Leverantören drog tillbaka sina servicenivåer där den saknar administratörsrättigheter."], { reopen: true }),
              io(["“Just for a quick fix”", "”Bara för en snabb åtgärd”"], ["A provider technician asks to borrow an admin account “just for a quick fix” late one afternoon. The first test of the new rule has arrived.", "En tekniker hos leverantören ber att få låna ett administratörskonto ”bara för en snabb åtgärd” sent en eftermiddag. Det första testet av den nya regeln har kommit."], ["A provider technician asked to borrow an admin account.", "En tekniker hos leverantören bad att få låna ett administratörskonto."])
            ]),
            ir("i4", { chosen: "A" }, ["Planning the exit", "Att planera avvecklingen"], [
              io(["Three bidders", "Tre anbudsgivare"], ["Three providers show serious interest in the tender, and one has already met your two IT staff. The exit looks realistic.", "Tre leverantörer visar seriöst intresse för upphandlingen, och en har redan träffat era två IT-medarbetare. Avvecklingen ser realistisk ut."], ["Three providers showed interest in the tender.", "Tre leverantörer visade intresse för upphandlingen."]),
              io(["The process gets longer", "Processen blir längre"], ["Procurement finds the contract's value requires a longer formal process than planned. The interim period with the old provider stretches.", "Upphandlingsfunktionen konstaterar att avtalets värde kräver en längre formell process än planerat. Övergångsperioden med den gamla leverantören blir längre."], ["Procurement rules require a longer tender than planned.", "Upphandlingsreglerna kräver en längre upphandling än planerat."], { reopen: true }),
              io(["“Let us help write it”", "”Låt oss hjälpa till att skriva”"], ["The old provider offers to help write the requirements for the tender, “since we know your environment best”. True, and a conflict of interest.", "Den gamla leverantören erbjuder sig att hjälpa till att skriva kraven i upphandlingen, ”eftersom vi känner er miljö bäst”. Sant, och en intressekonflikt."], ["The old provider offered to help write the tender requirements.", "Den gamla leverantören erbjöd sig att hjälpa till med kraven i upphandlingen."])
            ]),
            ir("i5", { chosen: "B" }, ["Walking out", "Att gå"], [
              io(["A clean handover", "En ren överlämning"], ["Surprisingly, the provider cooperates with a quick handover, perhaps glad to have one less unhappy customer. The first days go better than feared.", "Förvånande nog samarbetar leverantören om en snabb överlämning, kanske glad över att ha en missnöjd kund mindre. De första dagarna går bättre än befarat."], ["The provider cooperated with a quick handover.", "Leverantören samarbetade om en snabb överlämning."]),
              io(["Backups in their cloud", "Säkerhetskopior i deras moln"], ["Your backups live in the provider's cloud storage, and exporting them will take two weeks. Until then, you are leaving without your safety net.", "Era säkerhetskopior ligger i leverantörens molnlagring, och att exportera dem tar två veckor. Tills dess lämnar ni utan skyddsnät."], ["Exporting your backups from the provider takes two weeks.", "Att exportera era säkerhetskopior från leverantören tar två veckor."], { reopen: true }),
              io(["Too good to be true?", "För bra för att vara sant?"], ["A new provider offers to start next week at a premium, with no tender. Fast, but nobody has checked them, and you have just learned what an unchecked provider can cost.", "En ny leverantör erbjuder sig att börja nästa vecka till ett högre pris, utan upphandling. Snabbt, men ingen har granskat dem, och ni har just lärt er vad en ogranskad leverantör kan kosta."], ["A new provider offered to start next week without a tender.", "En ny leverantör erbjöd sig att börja nästa vecka utan upphandling."])
            ]),
            ir("i6", { chosen: "B" }, ["The interim weeks", "Övergångsveckorna"], [
              io(["Two retirees step in", "Två pensionärer kliver in"], ["Two retired administrators who once worked with your systems agree to cover on-call for the first month. It feels like the gap is bridged.", "Två pensionerade administratörer som en gång arbetat med era system går med på att ta jouren den första månaden. Det känns som att glappet är överbryggat."], ["Two retired administrators are covering on-call for a month.", "Två pensionerade administratörer täcker jouren i en månad."]),
              io(["A missed patch", "En missad uppdatering"], ["In the first week, a routine update the provider used to apply is missed, and a system goes down on a Monday morning. Nobody had it on their list.", "Den första veckan missas en rutinuppdatering som leverantören brukade göra, och ett system går ned en måndagsmorgon. Ingen hade den på sin lista."], ["A routine update was missed and a system went down.", "En rutinuppdatering missades och ett system gick ned."], { reopen: true }),
              io(["“Are our jobs changing?”", "”Ändras våra jobb?”"], ["Your two IT staff ask whether their roles are about to change completely. Nobody has told them, and they are deciding how much to commit.", "Era två IT-medarbetare frågar om deras roller håller på att förändras helt. Ingen har sagt något till dem, och de funderar på hur mycket de ska satsa."], ["Your IT staff asked whether their roles are changing.", "Era IT-medarbetare frågade om deras roller förändras."])
            ]),
            ir("i7", { chosen: "C" }, ["The discount deal", "Rabattavtalet"], [
              io(["Free monitoring", "Gratis övervakning"], ["The provider adds free security monitoring to the deal. It sounds like they have learned something.", "Leverantören lägger till kostnadsfri säkerhetsövervakning i avtalet. Det låter som att de har lärt sig något."], ["The provider added free security monitoring to the deal.", "Leverantören lade till kostnadsfri säkerhetsövervakning i avtalet."]),
              io(["A three-year lock-in", "Bundna i tre år"], ["The small print shows the discount comes with a three-year lock-in. Leaving early would cost more than the discount saves.", "Det finstilta visar att rabatten kommer med en bindningstid på tre år. Att lämna tidigare skulle kosta mer än rabatten sparar."], ["The discount comes with a three-year lock-in.", "Rabatten kommer med en bindningstid på tre år."], { reopen: true }),
              io(["A testimonial, please", "En rekommendation, tack"], ["The provider asks for a public quote saying you are staying because you trust them. It would help them, and it would be on record.", "Leverantören ber om ett offentligt citat om att ni stannar för att ni litar på dem. Det skulle hjälpa dem, och det skulle finnas kvar."], ["The provider asked you for a public testimonial.", "Leverantören bad er om en offentlig rekommendation."], { meters: { media: 1 } })
            ]),
            ir("i8", { chosen: "C" }, ["Rebuilding skills", "Att bygga upp kompetensen"], [
              io(["Training, paid for", "Utbildning, betald"], ["The provider pays for a training programme for your two IT staff. They come back motivated and full of ideas.", "Leverantören betalar ett utbildningsprogram för era två IT-medarbetare. De kommer tillbaka motiverade och fulla av idéer."], ["The provider paid for your IT staff's training.", "Leverantören betalade utbildning för era IT-medarbetare."]),
              io(["A resignation", "En uppsägning"], ["One of your two IT staff resigns for a job elsewhere. Rebuilding in-house skills now starts with one person.", "En av era två IT-medarbetare säger upp sig för ett jobb någon annanstans. Att bygga upp den egna kompetensen börjar nu med en person."], ["One of your two IT staff has resigned.", "En av era två IT-medarbetare har sagt upp sig."], { reopen: true }),
              io(["The group comments", "Gruppen kommenterar"], ["In the customer group's channel, others openly question why you stayed for a discount. Some sound disappointed; some sound tempted to do the same.", "I kundgruppens kanal ifrågasätter andra öppet varför ni stannade för en rabatt. En del låter besvikna; en del låter frestade att göra likadant."], ["Other customers questioned your decision to stay.", "Andra kunder ifrågasatte ert beslut att stanna."])
            ])
          ]
        }),
        facilitator: fac(
          ["Close on governance and ownership of your own keys.", "Avsluta med styrning och ägarskap över de egna nycklarna."],
          ["In-house control of privileged access, incident clauses and a managed exit plan.", "Intern kontroll över privilegierad åtkomst, incidentklausuler och en ordnad avvecklingsplan."],
          [["Ask: if this provider vanished tomorrow, what would you lose?", "Fråga: om den här leverantören försvann i morgon, vad skulle ni förlora?"]]
        )
      }
    ],

    resolution: {
      type: "partial",
      text: L([
        "The timed ransomware is defused and the network cleaned. Administrative control is back in-house, the provider remains under new terms for now, and joint claims with other customers continue.",
        "Den tidsinställda ransomwaren är desarmerad och nätverket sanerat. Den administrativa kontrollen är tillbaka internt, leverantören är kvar tills vidare på nya villkor och de gemensamma kraven med andra kunder fortsätter."
      ])
    },

    debrief: {
      keyLessons: [
        L(["Your provider's tools and accounts are your attack surface.", "Er leverantörs verktyg och konton är er angreppsyta."]),
        L(["Always keep independent, break-glass administrative access in-house.", "Behåll alltid egen administrativ nödåtkomst internt."]),
        L(["Contracts need incident, notification and cooperation clauses.", "Avtal behöver klausuler om incidenter, underrättelse och samarbete."]),
        L(["Coverage gaps — machines without EDR — decide the outcome.", "Luckor i täckningen – datorer utan EDR – avgör utfallet."])
      ],
      assumptionsVsReality: [
        avr(["An attack on us.", "Ett angrepp mot oss."], ["An attack through our provider.", "Ett angrepp via vår leverantör."], "p2"),
        avr(["Blocking the agent is enough.", "Det räcker att blockera agenten."], ["Provider admin accounts were used.", "Leverantörens administratörskonton användes."], "p3"),
        avr(["We can always take control.", "Vi kan alltid ta kontroll."], ["Nobody in-house held admin access.", "Ingen internt hade administratörsåtkomst."], "p5"),
        avr(["EDR blocked it everywhere.", "EDR blockerade det överallt."], ["Uncovered machines held timed ransomware.", "Datorer utan skydd bar på tidsinställd ransomware."], "p6")
      ],
      strengthsToLookFor: [
        L(["Cutting the provider's channel fast", "Att snabbt stänga leverantörens kanal"]),
        L(["Bringing in independent help", "Att ta in oberoende hjälp"]),
        L(["Contributing to the collective response", "Att bidra till den gemensamma hanteringen"])
      ],
      commonGaps: [
        L(["Waiting for the provider", "Att vänta på leverantören"]),
        L(["No break-glass access", "Ingen nödåtkomst"]),
        L(["Unknown machines outside EDR", "Okända datorer utanför EDR"])
      ],
      suggestedActions: [
        act(["Create and test in-house break-glass admin accounts stored offline.", "Skapa och testa interna nödkonton för administration som förvaras frånkopplat."], "cio", "high"),
        act(["Limit provider access to named, time-bound, monitored accounts.", "Begränsa leverantörens åtkomst till namngivna, tidsbegränsade och bevakade konton."], "ciso", "high"),
        act(["Add incident, notification and cooperation clauses to IT contracts.", "Lägg till klausuler om incidenter, underrättelse och samarbete i IT-avtalen."], "supplierManager", "high"),
        act(["Close EDR coverage gaps and keep a complete asset inventory.", "Täpp till luckorna i EDR-täckningen och för en fullständig förteckning över tillgångar."], "itOps", "medium"),
        act(["Agree holiday on-call arrangements for security incidents.", "Kom överens om jourberedskap för säkerhetsincidenter under helger."], "incidentCommander", "medium")
      ]
    }
  });
})();
