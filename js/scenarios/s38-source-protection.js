/*
 * s38-source-protection.js — "Protect the Source" (archetype F, news media).
 *
 * Days before an investigative story, spyware is found on the reporter's phone → it
 * arrived without a click three weeks ago and saw messages, contacts and location;
 * the source can be inferred → the source is suspended by their employer → the same
 * spyware is on other newsroom phones and the editor-in-chief's → the police want the
 * phone, which holds protected source material → the story runs, the company sues, and
 * the newspaper's owner wants to know who the source is.
 */
(function () {
  "use strict";

  const BK = window.BK;
  const { L, q, ch, inj, dec, fac, act, avr, pb, ir, io } = BK.scenarios.h;

  BK.scenarios.register({
    id: "s38-source-protection",
    version: 1,
    category: "source-protection",
    archetype: "human-legal-reputational",
    emblem: "source-protection",
    title: L(["Protect the Source", "Skydda källan"]),
    summary: L([
      "Four days before your biggest investigation of the year, the reporter's phone turns out to be watching her. Somewhere in its memory is the name of the person who trusted you. Every move you make to protect the story can expose them.",
      "Fyra dagar före årets största granskning visar det sig att reporterns telefon har bevakat henne. Någonstans i dess minne finns namnet på den person som litade på er. Varje drag ni gör för att skydda artikeln kan avslöja hen."
    ]),
    learningObjectives: [
      { id: "lo1", text: L(["Respond to device compromise without tipping off the attacker", "Hantera en komprometterad enhet utan att varna angriparen"]), teaser: L(["Someone is listening", "Någon lyssnar"]) },
      { id: "lo2", text: L(["Put the safety of a human source first", "Sätta en mänsklig källas säkerhet främst"]), teaser: L(["The person behind the story", "Människan bakom artikeln"]) },
      { id: "lo3", text: L(["Balance evidence, the police and the duty to protect sources", "Väga bevisning, polisen och skyldigheten att skydda källor"]), teaser: L(["Two kinds of protection", "Två sorters skydd"]) },
      { id: "lo4", text: L(["Decide publication under pressure from inside and outside", "Besluta om publicering under tryck inifrån och utifrån"]), teaser: L(["Who decides what runs", "Vem som bestämmer vad som publiceras"]) }
    ],
    mitre: ["T1056", "T1005", "T1041"],
    frameworks: {
      nistCsf: ["GV.RR", "GV.PO", "PR.AA", "DE.CM", "RS.AN", "RS.CO"],
      iso27001: ["A.5.24", "A.5.26", "A.5.28", "A.5.31", "A.5.34", "A.8.1"]
    },
    minStages: 4,
    maxStages: 6,
    constraints: { startWindow: "business-hours", startTime: "09:30", sectors: ["media"] },
    actor: { types: ["unknown"], motivation: L(["Unknown: someone with reason to know who is talking to the newspaper", "Okänd: någon som har skäl att vilja veta vem som pratar med tidningen"]), capability: "high" },
    variables: {
      phones: { min: 3, max: 12 },
      staff: { min: 40, max: 600, scaleBy: "size", step: 10 },
      weeks: { min: 3, max: 6 }
    },
    roles: ["incidentCommander", "ceo", "ciso", "itOps", "legal", "comms", "hr", "securityOfficer"],

    groundTruth: {
      rootCause: L([
        "{{num.weeks}} weeks ago, a message that needed no click installed commercial spyware on the investigative reporter's phone. From then on it copied messages, contacts, call logs and location, and could switch on the microphone. The same operator later reached {{num.phones}} other phones in the newsroom, including the editor-in-chief's. The reporter met her source twice in person; the phone's location history put them in the same café on both days. The source works for the company the story is about.",
        "För {{num.weeks}} veckor sedan installerade ett meddelande som inte krävde något klick ett kommersiellt spionprogram på den granskande reporterns telefon. Från och med då kopierade det meddelanden, kontakter, samtalslistor och positioner, och kunde slå på mikrofonen. Samma aktör nådde senare {{num.phones}} andra telefoner på redaktionen, däribland chefredaktörens. Reportern träffade sin källa två gånger; telefonens platshistorik placerade dem på samma kafé båda dagarna. Källan arbetar på företaget som artikeln handlar om."
      ]),
      attackerTimeline: [
        { at: -30240, text: L(["Zero-click message installs spyware on the reporter's phone.", "Ett meddelande utan klick installerar spionprogram på reporterns telefon."]) },
        { at: -20160, text: L(["The reporter meets the source; location recorded.", "Reportern träffar källan; positionen registreras."]) },
        { at: -10080, text: L(["Spyware reaches other newsroom phones.", "Spionprogrammet når andra telefoner på redaktionen."]) },
        { at: 0, text: L(["The reporter notices her phone behaving oddly.", "Reportern märker att telefonen beter sig konstigt."]) }
      ]
    },

    hiddenFacts: [
      { id: "hf-zero", revealStage: "p2", text: L(["The spyware arrived without a click and has seen messages, contacts and location for weeks.", "Spionprogrammet kom utan klick och har sett meddelanden, kontakter och positioner i veckor."]) },
      { id: "hf-newsroom", revealStage: "p4", text: L(["The same spyware is on other newsroom phones, including the editor-in-chief's.", "Samma spionprogram finns på andra telefoner på redaktionen, även chefredaktörens."]) },
      { id: "hf-cafe", revealStage: "p6", text: L(["Location history placed the reporter and the source in the same café twice.", "Platshistoriken placerade reportern och källan på samma kafé två gånger."]) }
    ],

    stages: [
      {
        id: "p1",
        mandatory: true,
        clock: 0,
        title: L(["A phone that runs warm", "En telefon som blir varm"]),
        narrative: L([
          "{{time.T+0|weekday|cap}}, {{time.T+0|clock}}. The newsroom's best investigative reporter brings her phone to {{person.itOps.name}}. It runs warm in her pocket, the battery dies by lunch, and twice this week it lit up on its own at night.\n\nShe is four days from publishing an investigation into a large company's contracts, built on documents and two meetings with a source inside it. A mobile security scan finds traces that match a known commercial spyware family.",
          "{{time.T+0|weekday|cap}}, klockan {{time.T+0|clock}}. Redaktionens främsta granskande reporter lämnar sin telefon till {{person.itOps.name}}. Den blir varm i fickan, batteriet tar slut till lunch och två gånger den här veckan har den tänts av sig själv på natten.\n\nHon är fyra dagar från att publicera en granskning av ett stort företags avtal, byggd på dokument och två möten med en källa inne i företaget. En säkerhetsskanning av telefonen hittar spår som stämmer med en känd familj av kommersiella spionprogram."
        ]),
        injects: [
          inj("i1-1", 0, "forensicFinding", "person.itOps", "high", "unverified", [
            "Mobile scan: 3 indicators matching a commercial spyware family (process names, a configuration profile, network beacons to a cloud host every 15 minutes). Confidence: medium. Full forensic analysis needs the device for 48 hours.",
            "Mobilskanning: 3 indikatorer som stämmer med en familj av kommersiella spionprogram (processnamn, en konfigurationsprofil, nätverksanrop till en molnvärd var 15:e minut). Säkerhet: medel. En fullständig forensisk analys kräver enheten i 48 timmar."
          ], { facilitatorNote: ["It is real. But the room does not know that yet, and taking the phone tells whoever installed it.", "Det är på riktigt. Men det vet inte rummet ännu, och att ta telefonen avslöjar det för den som installerade programmet."], tests: ["lo1"] }),
          inj("i1-2", 15, "chat", "employee", "medium", "confirmed", [
            "The reporter: “My source messages me on that phone. If I go silent now, they'll think something's wrong. If I don't, whoever this is reads everything.”",
            "Reportern: ”Min källa skickar meddelanden till mig på den telefonen. Om jag tystnar nu kommer hen att tro att något är fel. Om jag inte gör det läser den som ligger bakom det här allt.”"
          ], { tests: ["lo2"] })
        ],
        questions: {
          technical: [
            q("What does the spyware learn if the phone suddenly goes dark?", "Vad får spionprogrammet veta om telefonen plötsligt slocknar?", ["itOps", "ciso"]),
            q("How do you preserve evidence without the phone keeping on listening?", "Hur säkrar ni bevis utan att telefonen fortsätter lyssna?", ["ciso"]),
            q("Which other devices has this phone been talking to?", "Vilka andra enheter har den här telefonen pratat med?", ["itOps"])
          ],
          executive: [
            q("Who needs to know today, and who must not know yet?", "Vem behöver veta i dag, och vem får inte veta ännu?", ["ceo", "securityOfficer"]),
            q("What does the source need from you right now?", "Vad behöver källan från er just nu?", ["legal"]),
            q("Is this a security incident, or an attack on the press?", "Är det här en säkerhetsincident, eller ett angrepp på pressen?", ["ceo"])
          ]
        },
        challenges: [ch("The reporter asks whether anything said in this room today could already have been heard: her phone is on the table.", "Reportern frågar om något som sagts i rummet i dag redan kan ha hörts: hennes telefon ligger på bordet.")],
        decision: dec("d1", "ciso", ["What do you do with the phone?", "Vad gör ni med telefonen?"], [
          ["Take it out of service now, keep it powered in a shielded bag for forensics, and give her a clean phone.", "Ta den ur drift nu, låt den vara påslagen i en skärmad påse för forensik, och ge henne en ren telefon."],
          ["Keep it in use for ordinary calls, and move all source contact to a clean device, so nothing visibly changes.", "Låt den vara i bruk för vanliga samtal, och flytta all kontakt med källan till en ren enhet, så att ingenting syns förändras."],
          ["Let her carry on as normal for 48 hours while the scan results are confirmed.", "Låt henne fortsätta som vanligt i 48 timmar medan skanningsresultaten bekräftas."]
        ], {
          knowns: [["The phone shows signs of commercial spyware.", "Telefonen visar tecken på kommersiellt spionprogram."]],
          uncertainties: [["How long it has been there, what it has seen, and who is behind it.", "Hur länge det har funnits där, vad det har sett och vem som ligger bakom."]],
          tradeoffs: {
            operational: ["A new phone breaks the reporter's contact with her source.", "En ny telefon bryter reporterns kontakt med källan."],
            security: ["Every hour the phone stays in use, the attacker sees more.", "Varje timme telefonen används ser angriparen mer."],
            legal: ["The phone is evidence, and it holds protected source material.", "Telefonen är bevis, och den innehåller skyddat källmaterial."],
            reputational: ["A newspaper that cannot protect sources loses its next one.", "En tidning som inte kan skydda sina källor förlorar nästa."]
          },
          evaluation: [["Stops the leak without destroying evidence or alerting the attacker more than needed", "Stoppar läckan utan att förstöra bevis eller varna angriparen mer än nödvändigt"]],
          pushback: {
            A: [
              pb(["The source has the old number", "Källan har det gamla numret"], ["The source only knows the old number and messages it most days. From tonight those messages land on a phone in a shielded bag, unanswered. How do you give the source the new number without using the channel you just cut off?", "Källan känner bara till det gamla numret och skriver dit nästan varje dag. Från i kväll hamnar de meddelandena obesvarade i en telefon i en skärmad påse. Hur ger ni källan det nya numret utan att använda kanalen ni just stängde?"]),
              pb(["A silence they can see", "En tystnad de kan se"], ["A phone that has beaconed every fifteen minutes suddenly stops. If the scan is right, whoever installed it now knows they have been found, days before publication. Do you accept tipping them off, and what might they do with those days?", "En telefon som har skickat signaler var femtonde minut tystnar plötsligt. Om skanningen stämmer vet den som installerade programmet nu att det har upptäckts, några dagar före publicering. Godtar ni att varna dem, och vad kan de göra med de dagarna?"]),
              pb(["She will not hand it over", "Hon lämnar inte ifrån sig den"], ["The reporter refuses to give a phone full of her source's messages to anyone, IT included, until she knows exactly who will read it. Forensics needs it today. Who decides over a journalist's phone, and on what grounds?", "Reportern vägrar lämna en telefon full av meddelanden från källan till någon, inte ens IT, förrän hon vet exakt vem som kommer att läsa dem. Forensikerna behöver den i dag. Vem bestämmer över en journalists telefon, och på vilka grunder?"])
            ],
            B: [
              pb(["Still in her bag", "Fortfarande i väskan"], ["For “ordinary calls” the phone stays with her: in the newsroom, in meetings, at home. If it can do what the scan suggests, it hears everything said near it. Can you keep a phone that may be listening anywhere near the story?", "För ”vanliga samtal” följer telefonen med henne: på redaktionen, på möten, hemma. Om den kan det skanningen antyder hör den allt som sägs i närheten. Kan ni ha en telefon som kanske lyssnar någonstans i närheten av artikeln?"]),
              pb(["An unknown number", "Ett okänt nummer"], ["The source gets a message from an unfamiliar number claiming to be the reporter. A careful source will suspect a trap, or call the old number to check. How do you move a frightened person to a new channel without them reaching for the old one?", "Källan får ett meddelande från ett okänt nummer som påstår sig vara reportern. En försiktig källa misstänker en fälla, eller ringer det gamla numret för att kontrollera. Hur flyttar ni en rädd människa till en ny kanal utan att hen griper efter den gamla?"]),
              pb(["Evidence being overwritten", "Bevis som skrivs över"], ["{{person.legal.name}} warns that every day of ordinary use overwrites logs on a device that may become evidence in a criminal case. A defence lawyer will ask why you kept using it. Do you trade evidence for staying invisible?", "{{person.legal.name}} varnar för att varje dags vanliga användning skriver över loggar i en enhet som kan bli bevis i ett brottmål. En försvarsadvokat kommer att fråga varför ni fortsatte använda den. Byter ni bevis mot att förbli osynliga?"])
            ],
            C: [
              pb(["Two more days of everything", "Två dygn till av allt"], ["If the scan is right, the next 48 hours of the reporter's messages, contacts and movements go to whoever installed it, including whatever the source sends tonight. Is a confirmed result worth two more days of exposure?", "Om skanningen stämmer går de kommande 48 timmarnas meddelanden, kontakter och förflyttningar till den som installerade programmet, även det källan skickar i kväll. Är ett bekräftat resultat värt två dygn till av exponering?"]),
              pb(["She stops using it anyway", "Hon slutar använda den ändå"], ["The reporter says she will not message her source on a phone that might be compromised, whatever you decide. If she simply goes quiet, the silence itself may look like a reaction. Do you overrule her, or change your decision?", "Reportern säger att hon inte tänker skriva till källan på en telefon som kanske är komprometterad, vad ni än beslutar. Om hon bara tystnar kan tystnaden i sig se ut som en reaktion. Kör ni över henne, eller ändrar ni beslutet?"]),
              pb(["Nothing gets confirmed", "Ingenting bekräftas"], ["The forensic team points out that the full analysis needs the phone itself for 48 hours; the result cannot be confirmed while she carries it. Your waiting period confirms nothing. Do you hand it over after all, or keep waiting on a medium-confidence scan?", "Forensikerna påpekar att den fullständiga analysen kräver själva telefonen i 48 timmar; resultatet kan inte bekräftas medan hon bär den. Er väntetid bekräftar ingenting. Lämnar ni ändå in den, eller fortsätter ni vänta på en skanning med medelhög säkerhet?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["The phone goes in the bag", "Telefonen läggs i påsen"], [
              io(["Preserved correctly", "Korrekt säkrad"], ["The forensic lab collects the bag and says the phone was preserved exactly right: powered, shielded and untouched. Whatever is on it is intact.", "Det forensiska labbet hämtar påsen och säger att telefonen säkrades precis rätt: påslagen, skärmad och orörd. Det som finns på den är intakt."], ["The lab says the phone was preserved correctly for forensics.", "Labbet säger att telefonen säkrades korrekt för forensik."]),
              io(["The source cannot reach her", "Källan når henne inte"], ["The clean phone stays silent all evening. The source only has the old number, and the reporter asks whether anyone has a plan for reaching them that does not use it.", "Den rena telefonen är tyst hela kvällen. Källan har bara det gamla numret, och reportern frågar om någon har en plan för att nå hen som inte går via det."], ["The source has no way to reach the reporter yet.", "Källan har ännu inget sätt att nå reportern."]),
              io(["A prompt on the screen", "En ruta på skärmen"], ["Just before it went into the bag, the phone showed a system update prompt that nobody had asked for. {{person.itOps.name}} cannot say whether it means anything at all.", "Precis innan den lades i påsen visade telefonen en uppmaning om systemuppdatering som ingen hade bett om. {{person.itOps.name}} kan inte säga om den betyder något alls."], ["The phone showed an unrequested update prompt as it was bagged.", "Telefonen visade en oombedd uppdateringsruta när den lades i påsen."])
            ]),
            ir("i2", { notChosen: "A" }, ["The phone stays live", "Telefonen är kvar i bruk"], [
              io(["Nothing changes", "Ingenting ändras"], ["Overnight, the phone's beacons carry on exactly as before. {{person.itOps.name}} reads this as a sign that whoever is behind it has noticed nothing.", "Under natten fortsätter telefonens signaler precis som förut. {{person.itOps.name}} tolkar det som att den som ligger bakom inte har märkt något."], ["The phone's beacons continued as before overnight.", "Telefonens signaler fortsatte som förut under natten."]),
              io(["A new document", "Ett nytt dokument"], ["Late in the evening the source sends a message to the old number with a new document attached. If the scan is right, whoever installed the spyware has it too.", "Sent på kvällen skickar källan ett meddelande till det gamla numret med ett nytt dokument bifogat. Om skanningen stämmer har den som installerade spionprogrammet det också."], ["The source sent a new document to the possibly infected phone.", "Källan skickade ett nytt dokument till den kanske infekterade telefonen."], { reopen: true }),
              io(["A request to meet", "En begäran om möte"], ["An unfamiliar contact, claiming to be a colleague of the source, asks the reporter on the old phone to meet tomorrow. Nobody can tell whether it is genuine, a test or a trap.", "En okänd kontakt, som säger sig vara kollega till källan, ber reportern via den gamla telefonen om ett möte i morgon. Ingen kan avgöra om det är äkta, ett test eller en fälla."], ["An unknown contact asked to meet the reporter via the old phone.", "En okänd kontakt bad om ett möte med reportern via den gamla telefonen."])
            ]),
            ir("i3", { chosen: "A" }, ["A clean phone", "En ren telefon"], [
              io(["Ready in an hour", "Klar på en timme"], ["{{person.itOps.name}} has a clean phone with a fresh account in the reporter's hand within the hour. She says it is the first time today she has felt safe.", "{{person.itOps.name}} har en ren telefon med ett nytt konto i reporterns hand inom en timme. Hon säger att det är första gången i dag hon känner sig trygg."], ["The reporter has a clean phone with a fresh account.", "Reportern har en ren telefon med ett nytt konto."]),
              io(["Restored from backup", "Återställd från backup"], ["To save time, the clean phone was set up from the old phone's cloud backup, apps and chats included. Whatever was wrong with the old phone may now be on the new one, or may not.", "För att spara tid sattes den rena telefonen upp från den gamla telefonens molnbackup, med appar och chattar. Det som var fel på den gamla telefonen kan nu finnas på den nya, eller inte."], ["The clean phone was restored from the old phone's cloud backup.", "Den rena telefonen återställdes från den gamla telefonens molnbackup."], { reopen: true }),
              io(["Why the new number?", "Varför nytt nummer?"], ["Colleagues, contacts and family start asking why the reporter's number has changed. Every answer she gives is a small story someone might repeat.", "Kollegor, kontakter och familj börjar fråga varför reporterns nummer har bytts. Varje svar hon ger är en liten historia som någon kan föra vidare."], ["People are asking the reporter why her number changed.", "Folk frågar reportern varför hon har bytt nummer."])
            ]),
            ir("i4", { chosen: "A" }, ["Inside the bag", "I påsen"], [
              io(["A lab slot", "En tid hos labbet"], ["An independent forensic lab agrees to take the phone first thing tomorrow and promises discretion. The room feels the evidence is in good hands.", "Ett oberoende forensiskt labb går med på att ta emot telefonen i morgon bitti och lovar diskretion. Rummet känner att bevisen är i goda händer."], ["An independent lab will examine the phone tomorrow morning.", "Ett oberoende labb undersöker telefonen i morgon bitti."]),
              io(["The battery is dying", "Batteriet tar slut"], ["Cut off from any signal, the phone in the bag keeps searching, and its battery is draining fast. If it dies before the lab has it, evidence held only in memory may be lost.", "Avskuren från all signal fortsätter telefonen i påsen att söka nät, och batteriet tar snabbt slut. Om den dör innan labbet har den kan bevis som bara finns i minnet gå förlorade."], ["The bagged phone's battery is draining fast.", "Batteriet i telefonen i påsen tar snabbt slut."], { reopen: true }),
              io(["Three missed calls", "Tre missade samtal"], ["Just before bagging, {{person.itOps.name}} noticed three missed calls overnight from a number nobody recognises. It could be anyone; nobody can call back to find out.", "Precis innan telefonen lades i påsen såg {{person.itOps.name}} tre missade samtal under natten från ett nummer som ingen känner igen. Det kan vara vem som helst; ingen kan ringa tillbaka för att ta reda på det."], ["Three missed calls from an unknown number were on the phone.", "Telefonen hade tre missade samtal från ett okänt nummer."])
            ]),
            ir("i5", { chosen: "B" }, ["Two phones", "Två telefoner"], [
              io(["A smooth switch", "Ett smidigt byte"], ["The source answers the new device using a code word the reporter set up months ago, and carries on as if nothing had happened. The plan seems to work.", "Källan svarar på den nya enheten med ett kodord som reportern bestämde för flera månader sedan, och fortsätter som om ingenting hänt. Planen verkar fungera."], ["The source has moved to the new device using an old code word.", "Källan har gått över till den nya enheten med ett gammalt kodord."]),
              io(["The wrong phone", "Fel telefon"], ["Late in the day, out of habit, the reporter answers a message from her source on the old phone. She notices a minute later.", "Sent på dagen, av gammal vana, svarar reportern på ett meddelande från källan i den gamla telefonen. Hon märker det en minut senare."], ["The reporter replied to her source once on the old phone.", "Reportern svarade källan en gång i den gamla telefonen."], { reopen: true }),
              io(["Traffic drops", "Trafiken minskar"], ["With source contact gone, the old phone now carries almost no messages. {{person.itOps.name}} wonders aloud whether the drop itself is visible to whoever is watching.", "Utan kontakten med källan bär den gamla telefonen nu nästan inga meddelanden. {{person.itOps.name}} undrar högt om själva minskningen syns för den som bevakar."], ["Message traffic on the old phone has dropped sharply.", "Meddelandetrafiken i den gamla telefonen har minskat kraftigt."])
            ]),
            ir("i6", { chosen: "B" }, ["Ordinary calls", "Vanliga samtal"], [
              io(["A recognised tactic", "En känd taktik"], ["An outside security expert says that keeping a suspect phone in light use is a recognised way to avoid tipping off an attacker. The room feels it chose like professionals.", "En extern säkerhetsexpert säger att låta en misstänkt telefon vara i lätt bruk är ett känt sätt att undvika att varna en angripare. Rummet känner att det valde som proffs."], ["An outside expert called keeping the phone live a recognised tactic.", "En extern expert kallade det en känd taktik att låta telefonen vara i bruk."]),
              io(["The calendar still syncs", "Kalendern synkar fortfarande"], ["Nobody turned off the work calendar on the old phone. It still shows every upcoming meeting, including two labelled with the story's working title.", "Ingen stängde av jobbkalendern i den gamla telefonen. Den visar fortfarande varje kommande möte, däribland två som är märkta med artikelns arbetsnamn."], ["The old phone still syncs her work calendar, story meetings included.", "Den gamla telefonen synkar fortfarande hennes jobbkalender, med artikelmötena."], { reopen: true }),
              io(["A parcel text", "Ett paketsms"], ["The old phone receives a text about a parcel delivery, with a link. The reporter has ordered nothing. Nobody knows whether it is ordinary spam or another attempt.", "Den gamla telefonen får ett sms om en paketleverans, med en länk. Reportern har inte beställt något. Ingen vet om det är vanligt skräp eller ett nytt försök."], ["A suspicious delivery text with a link reached the old phone.", "Ett misstänkt leveranssms med en länk kom till den gamla telefonen."])
            ]),
            ir("i7", { chosen: "C" }, ["Carrying on", "Som vanligt"], [
              io(["Often a false alarm", "Ofta falskt larm"], ["The scanning tool's support line says hits like these are often false positives on phones with many apps. Several in the room are visibly relieved.", "Supporten för skanningsverktyget säger att träffar av det här slaget ofta är falsklarm på telefoner med många appar. Flera i rummet ser synbart lättade ut."], ["The scan's maker says such hits are often false positives.", "Skanningsverktygets tillverkare säger att sådana träffar ofta är falsklarm."]),
              io(["A burst in the night", "En skur i natten"], ["{{person.itOps.name}} sees the phone upload an unusually large burst of data overnight, shortly after the reporter read the latest documents on it.", "{{person.itOps.name}} ser telefonen ladda upp en ovanligt stor mängd data under natten, strax efter att reportern läst de senaste dokumenten i den."], ["The phone uploaded an unusually large burst of data overnight.", "Telefonen laddade upp en ovanligt stor mängd data under natten."], { reopen: true }),
              io(["A pause, then more", "En paus, sedan mer"], ["The phone's regular beacons stop for several hours, then resume as if nothing happened. Nobody can tell whether something was updated, moved or simply asleep.", "Telefonens regelbundna signaler upphör i flera timmar och återkommer sedan som om ingenting hänt. Ingen kan avgöra om något uppdaterades, flyttades eller bara låg i vila."], ["The phone's beacons paused for hours, then resumed.", "Telefonens signaler gjorde uppehåll i flera timmar och återkom sedan."])
            ]),
            ir("i8", { chosen: "C" }, ["Forty-eight hours", "Fyrtioåtta timmar"], [
              io(["A second scan is clean", "En andra skanning är ren"], ["A different scanning app, run as a second opinion, finds nothing at all. Some in the room take it as proof the first result was wrong.", "En annan skanningsapp, som körs för en andra bedömning, hittar ingenting alls. Några i rummet ser det som ett bevis på att det första resultatet var fel."], ["A second scanning app found nothing on the phone.", "En andra skanningsapp hittade ingenting i telefonen."]),
              io(["The draft goes out", "Utkastet skickas"], ["Carrying on as normal, the reporter sends the latest draft of the story to her editor from the phone, as she always does.", "Reportern fortsätter som vanligt och skickar det senaste utkastet av artikeln till sin redaktör från telefonen, som hon alltid gör."], ["The latest draft of the story was sent from the phone.", "Det senaste utkastet av artikeln skickades från telefonen."], { reopen: true }),
              io(["Keep a log", "För logg"], ["{{person.legal.name}} asks the reporter to log everything she does on the phone while it stays in use. It preserves evidence; it also becomes a written record of her source contact.", "{{person.legal.name}} ber reportern logga allt hon gör i telefonen medan den används. Det bevarar bevis; det blir också en skriftlig förteckning över hennes kontakt med källan."], ["Legal has asked for a log of the reporter's phone use.", "Juristen har begärt en logg över reporterns telefonanvändning."])
            ])
          ]
        }),
        facilitator: fac(
          ["Point out the phone on the table. Watch whether anyone moves it out of the room.", "Peka på telefonen på bordet. Se om någon bär ut den ur rummet."],
          ["Stop source contact through the device at once; preserve it for forensics; think about what the attacker will notice.", "Stoppa all kontakt med källan via enheten direkt; säkra den för forensik; tänk på vad angriparen kommer att märka."],
          [["Ask: if you were the attacker, what change would tell you that you had been found?", "Fråga: om ni var angriparen, vilken förändring skulle säga er att ni hade upptäckts?"]]
        )
      },
      {
        id: "p2",
        mandatory: true,
        clock: 1440,
        title: L(["Three weeks of listening", "Tre veckors avlyssning"]),
        twist: L(["The forensic lab confirms it. The spyware arrived {{num.weeks}} weeks ago in a message that needed no click, and it has copied messages, contacts and location ever since. Anyone reading it could work out who the source is.", "Det forensiska labbet bekräftar det. Spionprogrammet kom för {{num.weeks}} veckor sedan i ett meddelande som inte krävde något klick, och det har kopierat meddelanden, kontakter och positioner sedan dess. Den som läser det kan räkna ut vem källan är."]),
        twistKind: "cause",
        branches: [
          { when: { decision: "d1", option: "A" }, narrativeAppend: { en: "Because the phone went dark yesterday, whoever was watching noticed: its last connection was a burst that uploaded everything it still held.", sv: "Eftersom telefonen slocknade i går märkte den som bevakade det: dess sista uppkoppling var en skur som laddade upp allt den fortfarande hade kvar." } }
        ],
        assumptionChallenged: L(["She must have clicked something.", "Hon måste ha klickat på något."]),
        reveals: ["hf-zero"],
        narrative: L([
          "{{time.T+1440|weekday|cap}}, {{time.T+1440|clock}}. The independent lab's report is short and frightening. No link was clicked, no app installed. A message arrived and the phone was theirs.\n\nThe lab can list what was taken: every message in the encrypted chat app, the full contact list, a log of where the phone has been every few minutes. The reporter used a code name for her source, but she met them twice, and the phone was in her bag both times.",
          "{{time.T+1440|weekday|cap}}, klockan {{time.T+1440|clock}}. Det oberoende labbets rapport är kort och skrämmande. Ingen länk klickades, ingen app installerades. Ett meddelande kom och telefonen var deras.\n\nLabbet kan lista vad som togs: varje meddelande i den krypterade chattappen, hela kontaktlistan, en logg över var telefonen befunnit sig med några minuters mellanrum. Reportern använde ett kodnamn för sin källa, men hon träffade hen två gånger, och telefonen låg i hennes väska båda gångerna."
        ]),
        injects: [
          inj("i2-1", 1440, "forensicFinding", "forensics", "critical", "confirmed", [
            "Confirmed: zero-click infection {{num.weeks}} weeks ago. Exfiltrated: chat app database, contacts, call logs, location history (5-minute resolution), microphone sessions on 4 occasions. Command server rotated 2 days ago.",
            "Bekräftat: infektion utan klick för {{num.weeks}} veckor sedan. Exfiltrerat: chattappens databas, kontakter, samtalslistor, platshistorik (5 minuters upplösning), mikrofonsessioner vid 4 tillfällen. Styrservern byttes för 2 dagar sedan."
          ], { reveals: ["hf-zero"], tests: ["lo1"] })
        ],
        questions: {
          technical: [
            q("What can an attacker work out from five-minute location history alone?", "Vad kan en angripare räkna ut enbart från platshistorik med fem minuters upplösning?", ["ciso"]),
            q("Is the encrypted chat app any protection here?", "Är den krypterade chattappen något skydd här?", ["itOps"]),
            q("Did what you did with the phone yesterday help or hurt?", "Hjälpte eller stjälpte det ni gjorde med telefonen i går?", ["ciso"], "d1")
          ],
          executive: [
            q("Who warns the source, and how, without exposing them further?", "Vem varnar källan, och hur, utan att utsätta hen ännu mer?", ["legal", "securityOfficer"]),
            q("What do you owe someone who trusted you with their job?", "Vad är ni skyldiga någon som anförtrott er sitt jobb?", ["ceo"]),
            q("Would you handle the phone the same way again?", "Skulle ni hantera telefonen på samma sätt igen?", ["incidentCommander"], "d1")
          ]
        },
        challenges: [ch("The reporter wants to warn the source herself, today, by turning up at their home.", "Reportern vill varna källan själv, i dag, genom att dyka upp hemma hos hen.")],
        decision: dec("d2", "ceo", ["How do you protect the source?", "Hur skyddar ni källan?"], [
          ["Warn the source today through a channel the spyware never saw, even though it tells them the story is compromised.", "Varna källan i dag via en kanal som spionprogrammet aldrig såg, även om det säger hen att artikeln är röjd."],
          ["Do not contact the source until you know whether the attacker is still watching; any contact could point to them.", "Kontakta inte källan förrän ni vet om angriparen fortfarande bevakar; varje kontakt kan peka ut hen."],
          ["Ask a trusted intermediary, the source's own lawyer, to warn them and advise them.", "Be en betrodd mellanhand, källans egen advokat, att varna och ge hen råd."]
        ], {
          knowns: [["The attacker could identify the source from the phone's data.", "Angriparen kan identifiera källan utifrån telefonens uppgifter."]],
          uncertainties: [["Whether the attacker has already worked it out, and who the attacker is.", "Om angriparen redan har räknat ut det, och vem angriparen är."]],
          tradeoffs: {
            operational: ["Any contact must avoid every channel and place the phone knew.", "All kontakt måste undvika varje kanal och plats som telefonen kände till."],
            security: ["Contact can confirm the link; silence can leave them unwarned.", "Kontakt kan bekräfta kopplingen; tystnad kan lämna hen ovarnad."],
            legal: ["The duty to protect a source covers more than not naming them.", "Skyldigheten att skydda en källa omfattar mer än att inte nämna hen."],
            reputational: ["Sources everywhere will hear how you treated this one.", "Källor överallt kommer att höra hur ni behandlade den här."]
          },
          evaluation: [["Puts the source's safety ahead of the story, and warns them without creating a new trail", "Sätter källans säkerhet före artikeln, och varnar hen utan att skapa ett nytt spår"]],
          pushback: {
            A: [
              pb(["Which channel is clean?", "Vilken kanal är ren?"], ["Every channel the reporter used is in the stolen contacts and chat history. The only clean route anyone can think of is a person who has never met the source. Who carries the warning, and how will the source know it is genuine?", "Varje kanal reportern använt finns i de stulna kontakterna och chatthistoriken. Den enda rena väg någon kommer på är en person som aldrig träffat källan. Vem bär varningen, och hur ska källan veta att den är äkta?"]),
              pb(["Frightened people leave trails", "Rädda människor lämnar spår"], ["A warning tells the source they may be known. Frightened people make calls, search old messages, or confide in a colleague, and any of it can leave a new trail. Do you tell them exactly what to do next, and is that even your role?", "En varning säger källan att hen kanske är känd. Rädda människor ringer samtal, letar i gamla meddelanden eller anförtror sig åt en kollega, och allt det kan lämna nya spår. Säger ni exakt vad hen ska göra härnäst, och är det ens er roll?"]),
              pb(["The story editor objects", "Redaktören protesterar"], ["The story's editor says that once warned, the source may withdraw and the investigation could collapse days before publication. They want the warning held until the documents are secured. Do you put the story at risk to warn the source today?", "Artikelns redaktör säger att källan kan dra sig ur när hen väl är varnad, och att granskningen då kan falla ihop dagar före publicering. Redaktören vill vänta med varningen tills dokumenten är säkrade. Sätter ni artikeln på spel för att varna källan i dag?"])
            ],
            B: [
              pb(["A question with no answer", "En fråga utan svar"], ["The lab says the command server rotated two days ago: the operator may have moved on, or simply moved. It cannot tell you whether anyone is still watching. How long do you leave the source unwarned on a question that may never be answered?", "Labbet säger att styrservern byttes för två dagar sedan: aktören kan ha gått vidare, eller bara flyttat. Det kan inte säga om någon fortfarande bevakar. Hur länge lämnar ni källan ovarnad på en fråga som kanske aldrig får svar?"]),
              pb(["She made a promise", "Hon gav ett löfte"], ["The reporter says she promised her source she would warn them if anything went wrong, and she will not break that promise. She is ready to go herself. Do you order her not to, and what if she goes anyway?", "Reportern säger att hon lovade källan att varna hen om något gick fel, och att hon inte tänker bryta det löftet. Hon är beredd att åka själv. Beordrar ni henne att låta bli, och vad gör ni om hon åker ändå?"]),
              pb(["The source keeps trying", "Källan fortsätter försöka"], ["The source has tried to reach the reporter twice today through their usual app and got no reply. If someone is watching, those attempts are already a signal; if not, the silence is frightening them. Does staying quiet still protect them?", "Källan har försökt nå reportern två gånger i dag via den vanliga appen utan att få svar. Om någon bevakar är försöken redan en signal; om inte skrämmer tystnaden hen. Skyddar tystnaden fortfarande källan?"])
            ],
            C: [
              pb(["Finding the lawyer", "Att hitta advokaten"], ["Nobody at the paper knows who the source's lawyer is, and finding out means asking around about the source. Every enquiry is a new trail pointing their way. How do you reach a lawyer you cannot name without naming the client?", "Ingen på tidningen vet vem källans advokat är, och att ta reda på det betyder att fråga runt om källan. Varje förfrågan är ett nytt spår som pekar mot hen. Hur når ni en advokat ni inte kan namnge utan att namnge klienten?"]),
              pb(["A predictable call", "Ett förutsägbart samtal"], ["If the lawyer's number is anywhere in the reporter's contacts or messages, the attacker has it too. A call from the newspaper to that lawyer is exactly what someone watching would expect. How do you reach the intermediary without lighting the way?", "Om advokatens nummer finns någonstans i reporterns kontakter eller meddelanden har angriparen det också. Ett samtal från tidningen till den advokaten är precis vad den som bevakar skulle vänta sig. Hur når ni mellanhanden utan att lysa upp vägen?"]),
              pb(["Someone you cannot direct", "Någon ni inte kan styra"], ["{{person.legal.name}} warns that briefing an outside lawyer means telling them what you know about the spyware and the story. That lawyer owes duties to the source, not to you, and may advise them to go to their employer. Do you hand the warning to someone you cannot direct?", "{{person.legal.name}} varnar för att en extern advokat måste få veta vad ni vet om spionprogrammet och artikeln. Den advokaten har skyldigheter mot källan, inte mot er, och kan råda hen att gå till arbetsgivaren. Lämnar ni varningen till någon ni inte kan styra?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "B" }, ["Keeping silent", "Att tiga"], [
              io(["Quiet so far", "Lugnt hittills"], ["The lab sees no sign of anything aimed at the reporter's new phone. The room takes it as evidence that waiting is working.", "Labbet ser inga tecken på något som riktas mot reporterns nya telefon. Rummet tar det som ett bevis på att väntan fungerar."], ["No sign of attack on the reporter's new phone so far.", "Inga tecken på angrepp mot reporterns nya telefon hittills."]),
              io(["No answer coming", "Inget svar på väg"], ["The lab says plainly that it may never be able to tell you whether anyone is still watching. The condition you set for contacting the source may never be met.", "Labbet säger rakt ut att det kanske aldrig kan tala om för er om någon fortfarande bevakar. Villkoret ni satte för att kontakta källan kanske aldrig uppfylls."], ["The lab cannot say when, or if, it will know whether anyone still watches.", "Labbet kan inte säga när, eller om, det kan veta om någon fortfarande bevakar."], { reopen: true }),
              io(["A row in the newsroom", "Gräl på redaktionen"], ["The story's editor says silence also keeps the source from pulling out before publication. The reporter calls that cynical, in front of everyone.", "Artikelns redaktör säger att tystnaden också hindrar källan från att dra sig ur före publicering. Reportern kallar det cyniskt, inför alla."], ["The reporter and her editor disagree openly about the silence.", "Reportern och hennes redaktör är öppet oense om tystnaden."])
            ]),
            ir("i2", { notChosen: "B" }, ["The warning goes out", "Varningen går ut"], [
              io(["Message received", "Budskapet når fram"], ["The warning reaches the source, who replies through the agreed route with one line: thank you, I understand. The room feels it has done right by them.", "Varningen når källan, som svarar via den överenskomna vägen med en enda rad: tack, jag förstår. Rummet känner att ni har gjort rätt mot hen."], ["The source got the warning and acknowledged it.", "Källan fick varningen och bekräftade den."]),
              io(["Time to decide", "Tid att bestämma sig"], ["The source asks for no contact for a while: they need to decide whether they still want to be part of the story at all.", "Källan ber om att inte bli kontaktad på ett tag: hen behöver bestämma sig för om hen över huvud taget vill vara kvar i artikeln."], ["The source asked for no contact while they decide.", "Källan har bett om att inte bli kontaktad medan hen bestämmer sig."]),
              io(["A memo at the company", "Ett internt meddelande"], ["The source passes on that their employer sent all staff a reminder today about confidentiality and contact with the press. Nobody can tell whether it is routine or aimed at them.", "Källan berättar att arbetsgivaren i dag skickade en påminnelse till all personal om sekretess och kontakter med pressen. Ingen kan avgöra om det är rutin eller riktat mot hen."], ["The company sent all staff a reminder about confidentiality and press contact.", "Företaget har påmint all personal om sekretess och presskontakter."])
            ]),
            ir("i3", { chosen: "A" }, ["The messenger", "Budbäraren"], [
              io(["A trusted courier", "Ett betrott bud"], ["A retired colleague who has never met the source carries the warning in person, with a phrase only the source would recognise. It goes exactly to plan.", "En pensionerad kollega som aldrig träffat källan bär varningen personligen, med en fras som bara källan skulle känna igen. Allt går precis enligt plan."], ["A colleague the source never met carried the warning in person.", "En kollega som källan aldrig träffat framförde varningen personligen."]),
              io(["Rather go public", "Hellre gå ut offentligt"], ["Frightened, the source says they would rather go on record now, under their own name, than wait to be found. They want an answer from the paper today.", "Rädd säger källan att hen hellre framträder nu, med eget namn, än väntar på att bli upptäckt. Hen vill ha ett svar från tidningen i dag."], ["The source says they may go on record rather than wait.", "Källan säger att hen kan framträda öppet hellre än att vänta."], { reopen: true }),
              io(["The same car twice", "Samma bil två gånger"], ["The messenger reports that the same car was parked outside the source's building on the way in and the way out. It may mean nothing.", "Budbäraren berättar att samma bil stod parkerad utanför källans hus både på vägen in och på vägen ut. Det kan betyda ingenting."], ["The messenger saw the same car outside the source's building twice.", "Budbäraren såg samma bil utanför källans hus två gånger."])
            ]),
            ir("i4", { chosen: "A" }, ["After the warning", "Efter varningen"], [
              io(["The channel is clean", "Kanalen är ren"], ["The lab checks the device used for the new channel and finds nothing. Whatever happens next, the warning itself left no trace it can see.", "Labbet kontrollerar enheten som används för den nya kanalen och hittar ingenting. Vad som än händer härnäst lämnade själva varningen inga spår som labbet kan se."], ["The lab found the new contact channel clean.", "Labbet fann den nya kontaktkanalen ren."]),
              io(["Will you pay?", "Betalar ni?"], ["The source asks the paper to promise it will cover their legal costs if they are exposed. {{person.legal.name}} says the paper cannot promise that today, and the source hears the hesitation.", "Källan ber tidningen lova att stå för hens rättegångskostnader om hen blir avslöjad. {{person.legal.name}} säger att tidningen inte kan lova det i dag, och källan hör tvekan."], ["The source asked the paper to cover their legal costs if exposed.", "Källan har bett tidningen stå för hens rättegångskostnader om hen avslöjas."], { reopen: true }),
              io(["No reply", "Inget svar"], ["Since the warning, the source has not responded on the agreed route. It could be caution, exactly as advised, or panic.", "Sedan varningen har källan inte svarat via den överenskomna vägen. Det kan vara försiktighet, precis som hen fick rådet, eller panik."], ["The source has not responded since the warning.", "Källan har inte svarat sedan varningen."])
            ]),
            ir("i5", { chosen: "B" }, ["Silence on our side", "Tystnad från vår sida"], [
              io(["Defensible", "Går att försvara"], ["An outside media lawyer says not contacting the source while the risk is unknown is a defensible choice, and protects the paper too. The room feels on firm ground.", "En extern mediejurist säger att det går att försvara att inte kontakta källan medan risken är okänd, och att det skyddar tidningen också. Rummet känner att det står på fast mark."], ["An outside media lawyer called the silence defensible.", "En extern mediejurist kallade tystnaden försvarbar."]),
              io(["The lawyer phones in", "Advokaten ringer"], ["The source's lawyer calls the newspaper's main switchboard asking why the reporter has gone silent. The call itself is now a link between the paper and the source.", "Källans advokat ringer tidningens växel och frågar varför reportern har tystnat. Själva samtalet är nu en koppling mellan tidningen och källan."], ["The source's lawyer has phoned the newspaper's switchboard.", "Källans advokat har ringt tidningens växel."], { reopen: true }),
              io(["A job advert", "En platsannons"], ["The company has advertised for an internal investigator, starting immediately. It may be routine, or it may be about the documents.", "Företaget har annonserat efter en intern utredare, med tillträde omedelbart. Det kan vara rutin, eller handla om dokumenten."], ["The company has advertised for an internal investigator.", "Företaget har annonserat efter en intern utredare."])
            ]),
            ir("i6", { chosen: "B" }, ["Waiting to know", "I väntan på besked"], [
              io(["Nothing unusual", "Inget ovanligt"], ["A contact near the company mentions, unprompted, that nothing unusual seems to be happening there. Some in the room take it as a sign the source is still safe.", "En kontakt nära företaget nämner, utan att ha blivit tillfrågad, att inget ovanligt verkar pågå där. Några i rummet ser det som ett tecken på att källan fortfarande är trygg."], ["A contact near the company has heard of nothing unusual.", "En kontakt nära företaget har inte hört om något ovanligt."]),
              io(["Against the code", "Mot de etiska reglerna"], ["A press ethics adviser, asked informally, says that leaving a source unwarned when you know they may be identified goes against the profession's code. The opinion is in writing.", "En rådgivare i pressetik, tillfrågad informellt, säger att det strider mot yrkets etiska regler att lämna en källa ovarnad när man vet att hen kan identifieras. Yttrandet är skriftligt."], ["A press ethics adviser says the silence goes against the code.", "En rådgivare i pressetik säger att tystnaden strider mot de etiska reglerna."], { reopen: true }),
              io(["A rival's question", "En konkurrents fråga"], ["A reporter at another paper asks yours, casually, whether she is working on the same company. It could be coincidence, or someone probing.", "En reporter på en annan tidning frågar er reporter, i förbigående, om hon arbetar med samma företag. Det kan vara en slump, eller någon som känner sig för."], ["A rival reporter asked if she is working on the same company.", "En reporter på en annan tidning har frågat om hon granskar samma företag."])
            ]),
            ir("i7", { chosen: "C" }, ["Through the lawyer", "Via advokaten"], [
              io(["A professional contact", "En yrkeskontakt"], ["A media lawyer the paper trusts knows the source's lawyer professionally and passes on the warning without naming anyone. Nobody else had to be asked.", "En mediejurist som tidningen litar på känner källans advokat i yrket och för vidare varningen utan att nämna några namn. Ingen annan behövde tillfrågas."], ["The warning reached the source's lawyer through a professional contact.", "Varningen nådde källans advokat via en yrkeskontakt."]),
              io(["Cut all contact", "Bryt all kontakt"], ["The source's lawyer replies that, for now, their client must cut all contact with the paper, including about the documents. The story loses its only way to check anything with the source.", "Källans advokat svarar att klienten tills vidare måste bryta all kontakt med tidningen, även om dokumenten. Artikeln förlorar sitt enda sätt att kontrollera något med källan."], ["The source's lawyer advised the source to cut contact with the paper for now.", "Källans advokat har rått hen att tills vidare bryta kontakten med tidningen."], { reopen: true }),
              io(["The same firm", "Samma byrå"], ["It emerges that the lawyer's firm also does work for the company in the story. The lawyer says a different team handles it. Nobody can judge whether that is enough.", "Det framkommer att advokatens byrå också arbetar för företaget i artikeln. Advokaten säger att ett annat team sköter det. Ingen kan bedöma om det räcker."], ["The lawyer's firm also does work for the company in the story.", "Advokatens byrå arbetar också för företaget i artikeln."])
            ]),
            ir("i8", { chosen: "C" }, ["A second-hand warning", "En varning i andra hand"], [
              io(["Calm and careful", "Lugn och försiktig"], ["The lawyer reports that the source is calm and following advice to the letter. The room feels the warning was handled by the right person.", "Advokaten berättar att källan är lugn och följer råden till punkt och pricka. Rummet känner att varningen hanterades av rätt person."], ["The lawyer says the source is calm and following advice.", "Advokaten säger att källan är lugn och följer råden."]),
              io(["Garbled", "Förvanskad"], ["The warning reached the source garbled: they believe the reporter has been arrested and the documents seized. They are deciding what to do on the basis of something untrue.", "Varningen nådde källan förvanskad: hen tror att reportern har gripits och dokumenten beslagtagits. Hen fattar beslut utifrån något som inte stämmer."], ["The source received a garbled version of the warning.", "Källan fick en förvanskad version av varningen."], { reopen: true }),
              io(["Who is the client?", "Vem är klienten?"], ["The lawyer asks whether the paper will pay for the advice. If it does, it is not clear whose interests the lawyer is serving.", "Advokaten frågar om tidningen betalar för rådgivningen. Gör den det är det oklart vems intressen advokaten företräder."], ["The lawyer has asked whether the paper will pay for the advice.", "Advokaten har frågat om tidningen betalar för rådgivningen."])
            ])
          ]
        }),
        facilitator: fac(
          ["There is no safe option, only less dangerous ones. The reporter's challenge tests whether emotion overrides tradecraft.", "Det finns inget säkert alternativ, bara mindre farliga. Reporterns utmaning prövar om känslor går före försiktighet."],
          ["Warn the source promptly, through a channel and a person the attacker cannot have seen.", "Varna källan snabbt, via en kanal och en person som angriparen inte kan ha sett."],
          [["Ask: if the attacker already knows, what does silence cost the source?", "Fråga: om angriparen redan vet, vad kostar tystnaden då källan?"]]
        )
      },
      {
        id: "p3",
        clock: 2880,
        title: L(["Suspended", "Avstängd"]),
        twist: L(["This morning the source's employer suspended them “pending an internal investigation into leaked documents”. Nobody at the newspaper has said a word to the company.", "I morse stängde källans arbetsgivare av hen ”i väntan på en intern utredning om läckta dokument”. Ingen på tidningen har sagt ett ord till företaget."]),
        twistKind: "impact",
        reconsider: { decision: "d1", pressure: { en: "The company acted on the source two days after you found the spyware. Whatever you did with the phone, was it fast enough, and did it leave a sign?", sv: "Företaget agerade mot källan två dagar efter att ni hittade spionprogrammet. Vad ni än gjorde med telefonen, var det tillräckligt snabbt, och lämnade det ett tecken?" } },
        branches: [
          { when: { decision: "d2", option: "A" }, narrativeAppend: { en: "Because you warned the source directly, they deleted their messages and copies in a panic, including two documents the story depends on.", sv: "Eftersom ni varnade källan direkt raderade hen i panik sina meddelanden och kopior, däribland två dokument som artikeln bygger på." } }
        ],
        assumptionChallenged: L(["Only we know who the source is.", "Bara vi vet vem källan är."]),
        narrative: L([
          "{{time.T+2880|weekday|cap}}. The source calls the reporter's new number from a phone box. Security walked them out of the office at eight, took their laptop and badge, and told them not to talk to anyone.\n\nThe company has not contacted the newspaper. Its press office has, however, booked a press conference for the day before your planned publication, to present “new transparency measures on contracts”.",
          "{{time.T+2880|weekday|cap}}. Källan ringer reporterns nya nummer från en telefonautomat. Säkerhetspersonal följde ut hen från kontoret klockan åtta, tog dator och passerkort och sa åt hen att inte prata med någon.\n\nFöretaget har inte kontaktat tidningen. Dess pressavdelning har däremot bokat en presskonferens dagen före er planerade publicering, för att presentera ”nya åtgärder för öppenhet kring avtal”."
        ]),
        injects: [
          inj("i3-1", 2880, "phoneTranscript", "employee", "high", "confirmed", [
            "The source: “They know. I don't know how, but they know. My lawyer says I could lose everything if they can prove I gave you documents. Please tell me you've got this under control.”",
            "Källan: ”De vet. Jag vet inte hur, men de vet. Min advokat säger att jag kan förlora allt om de kan bevisa att jag gav er dokument. Snälla, säg att ni har det här under kontroll.”"
          ], { tests: ["lo2"] }),
          inj("i3-2", 2900, "newsHeadline", "media", "medium", "confirmed", [
            "Company announces press conference on “new transparency measures on contracts”, scheduled for the day before the newspaper's planned publication.",
            "Företaget kallar till presskonferens om ”nya åtgärder för öppenhet kring avtal”, planerad till dagen före tidningens planerade publicering."
          ], { tests: ["lo4"] })
        ],
        questions: {
          technical: [
            q("Can you show that the company's knowledge came from the spyware, and not from a leak inside the newspaper?", "Kan ni visa att företagets vetskap kom från spionprogrammet, och inte från en läcka inne på tidningen?", ["ciso"]),
            q("What else might the attacker now hold about the story?", "Vad mer kan angriparen nu ha om artikeln?", ["ciso", "itOps"]),
            q("Looking at the source now, was the way you protected them the right one?", "Med källan framför er nu, var ert sätt att skydda hen det rätta?", ["legal"], "d2")
          ],
          executive: [
            q("Does publishing now help the source or hurt them?", "Hjälper eller stjälper en publicering nu källan?", ["ceo", "legal"]),
            q("What support can the newspaper give a suspended source, legally?", "Vilket stöd kan tidningen ge en avstängd källa, rent juridiskt?", ["legal"]),
            q("Would you choose the same way to reach the source again?", "Skulle ni välja samma sätt att nå källan igen?", ["ceo"], "d2")
          ]
        },
        challenges: [ch("The company's press conference will pre-empt the story with its own version of the facts.", "Företagets presskonferens kommer att föregripa artikeln med en egen version av fakta.")],
        decision: dec("d3", "ceo", ["What happens to the story?", "Vad händer med artikeln?"], [
          ["Publish as planned in four days: delay only helps the company, and the source's sacrifice deserves the story.", "Publicera som planerat om fyra dagar: att vänta hjälper bara företaget, och källans uppoffring förtjänar artikeln."],
          ["Delay until the source has legal protection and the documents are verified independently of them.", "Skjut upp tills källan har juridiskt skydd och dokumenten är verifierade oberoende av hen."],
          ["Publish tonight, before the press conference, with what you can stand behind now.", "Publicera i kväll, före presskonferensen, med det ni kan stå för nu."]
        ], {
          knowns: [["The source has been suspended and the company is preparing its own version.", "Källan har stängts av och företaget förbereder sin egen version."]],
          uncertainties: [["Whether the story still holds without the source's help, and what the company knows.", "Om artikeln fortfarande håller utan källans hjälp, och vad företaget vet."]],
          tradeoffs: {
            operational: ["Publishing early means verifying in hours what was planned for days.", "Att publicera tidigt betyder att verifiera på timmar det som var planerat för dagar."],
            security: ["The attacker may hold your drafts and know your timing.", "Angriparen kan ha era utkast och känna till er tidsplan."],
            legal: ["A rushed story is easier to sue.", "En forcerad artikel är lättare att stämma."],
            reputational: ["Letting the company speak first lets it frame the story.", "Att låta företaget tala först låter det rama in historien."]
          },
          evaluation: [["Weighs the public interest against the source's safety, and does not let the attacker set the timetable", "Väger allmänintresset mot källans säkerhet, och låter inte angriparen bestämma tidsplanen"]],
          pushback: {
            A: [
              pb(["They speak first", "De talar först"], ["The company's press conference lands a day before your story. Its version of the contracts will be the one readers hear first, and yours will read as a reply. Are you willing to let them set the frame?", "Företagets presskonferens hålls dagen före er artikel. Dess version av avtalen blir den läsarna hör först, och er kommer att läsas som ett svar. Är ni beredda att låta dem sätta ramen?"]),
              pb(["The source asks you to wait", "Källan ber er vänta"], ["The source's lawyer asks you to hold the story until the employer's investigation is over, warning that publication will be treated as proof the source leaked. Do you publish over the objection of the person who took the risk?", "Källans advokat ber er hålla inne artikeln tills arbetsgivarens utredning är klar, och varnar för att publiceringen kommer att tas som bevis för att källan läckt. Publicerar ni mot viljan hos den som tog risken?"]),
              pb(["A plan they may have read", "En plan de kanske har läst"], ["The attacker read the reporter's messages for weeks, including talk about the publication date. The company's timing suggests it knows your schedule. Is a plan the other side may have read still a plan worth keeping?", "Angriparen läste reporterns meddelanden i veckor, även samtal om publiceringsdagen. Företagets tidsval tyder på att det känner till er tidsplan. Är en plan som motparten kanske har läst fortfarande värd att hålla fast vid?"])
            ],
            B: [
              pb(["Their version stands", "Deras version står kvar"], ["After the press conference, the company's account will stand unchallenged for days or weeks, and other outlets may report it as fact. Does delaying protect the source, or leave them looking like someone who leaked for nothing?", "Efter presskonferensen står företagets version oemotsagd i dagar eller veckor, och andra medier kan rapportera den som fakta. Skyddar uppskovet källan, eller får det hen att se ut som någon som läckte för ingenting?"]),
              pb(["The reporter wants it in writing", "Reportern vill ha det skriftligt"], ["The reporter says the source gave up their job for this story and that delaying now betrays them. She asks for the decision in writing. Do you hold your ground with your own reporter, and how do you explain it to the source?", "Reportern säger att källan offrade sitt jobb för artikeln och att ett uppskov nu sviker hen. Hon vill ha beslutet skriftligt. Står ni fast mot er egen reporter, och hur förklarar ni det för källan?"]),
              pb(["Verifying narrows the circle", "Verifiering drar åt snaran"], ["Verifying the documents without the source means asking other people at the company about them. Every question tells the company more about what you hold, and who could have had it. How do you verify without narrowing the circle around the source?", "Att verifiera dokumenten utan källan betyder att fråga andra personer på företaget om dem. Varje fråga berättar mer för företaget om vad ni har, och vem som kan ha haft det. Hur verifierar ni utan att dra åt cirkeln runt källan?"])
            ],
            C: [
              pb(["On whose timetable?", "Vems tidsplan?"], ["If the attacker has your drafts, they also know you could publish early. Running tonight is a move a company watching your messages may already have prepared for. Are you acting on your own timetable, or theirs?", "Om angriparen har era utkast vet de också att ni kan publicera tidigare. Att publicera i kväll är ett drag som ett företag som läser era meddelanden kan ha förberett sig på. Följer ni er egen tidsplan, eller deras?"]),
              pb(["A thinner story", "En tunnare artikel"], ["Legal review needs hours you do not have, and several claims rest on documents only the source could confirm. To run tonight, those claims must be cut or softened. How much do you drop to beat the press conference, and is what remains still the story?", "Den juridiska granskningen behöver timmar ni inte har, och flera påståenden vilar på dokument som bara källan kan bekräfta. För att publicera i kväll måste de strykas eller mildras. Hur mycket stryker ni för att hinna före presskonferensen, och är det som återstår fortfarande artikeln?"]),
              pb(["No time to prepare", "Ingen tid att förbereda"], ["The source, suspended and still without settled legal advice, would learn about publication from the website like everyone else. They have had no chance to prepare. Do you tell them before it runs, and on what channel?", "Källan, avstängd och fortfarande utan ordnat juridiskt stöd, skulle få veta om publiceringen via webbplatsen som alla andra. Hen har inte haft någon chans att förbereda sig. Berättar ni för hen innan den publiceras, och via vilken kanal?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "C" }, ["Running tonight", "Publicering i kväll"], [
              io(["Setting the agenda", "Sätter dagordningen"], ["Other outlets pick up your story within the hour. The company's press conference will now have to answer it rather than frame it, and the newsroom is jubilant.", "Andra medier tar upp er artikel inom en timme. Företagets presskonferens måste nu svara på den i stället för att rama in den, och redaktionen jublar."], ["Your story set the agenda before the press conference.", "Er artikel satte dagordningen före presskonferensen."]),
              io(["A correction demanded", "Krav på rättelse"], ["The company's lawyers demand a correction within the hour: one detail about a contract, softened in the rush, is now wrong. Other outlets are already asking about it.", "Företagets jurister kräver en rättelse inom en timme: en detalj om ett avtal, som mildrades i brådskan, är nu felaktig. Andra medier frågar redan om den."], ["The company has demanded a correction to one detail of the story.", "Företaget har krävt rättelse av en detalj i artikeln."], { meters: { media: 1 } }),
              io(["One word from the source", "Ett ord från källan"], ["The source reads the story online like everyone else and sends a single word through the clean channel: “Okay.” Nobody can tell whether it means relief or anger.", "Källan läser artikeln på nätet som alla andra och skickar ett enda ord via den rena kanalen: ”Okej.” Ingen kan avgöra om det betyder lättnad eller ilska."], ["The source saw the story online; their reaction is unclear.", "Källan såg artikeln på nätet; hens reaktion är oklar."])
            ]),
            ir("i2", { notChosen: "C" }, ["The company speaks first", "Företaget talar först"], [
              io(["The documents check out", "Dokumenten håller"], ["An outside expert finds the documents' formatting and metadata consistent with the company's own, without anyone at the company being asked. The extra time seems to be paying off.", "En extern expert finner att dokumentens formatering och metadata stämmer med företagets egna, utan att någon på företaget har tillfrågats. Den extra tiden verkar löna sig."], ["An outside expert found the documents consistent with the company's own.", "En extern expert fann dokumenten förenliga med företagets egna."]),
              io(["Briefing other outlets", "Andra medier får förhandsbesked"], ["Contacts at other outlets say the company is briefing selected journalists ahead of its press conference, offering an exclusive on its “transparency measures”.", "Kontakter på andra medier säger att företaget ger utvalda journalister förhandsbesked inför presskonferensen, och erbjuder en exklusiv nyhet om sina ”åtgärder för öppenhet”."], ["The company is briefing other outlets ahead of its press conference.", "Företaget ger andra medier förhandsbesked inför presskonferensen."], { reopen: true, meters: { media: 1 } }),
              io(["The inquiry widens", "Utredningen vidgas"], ["The source's lawyer calls: the employer has widened its internal investigation to the source's whole department. It may hide them in a crowd, or tighten the circle.", "Källans advokat ringer: arbetsgivaren har vidgat sin interna utredning till hela källans avdelning. Det kan dölja hen i mängden, eller dra åt cirkeln."], ["The employer has widened its investigation to the source's department.", "Arbetsgivaren har vidgat sin utredning till källans avdelning."])
            ]),
            ir("i3", { chosen: "A" }, ["Four more days", "Fyra dagar till"], [
              io(["Every claim cleared", "Varje påstående godkänt"], ["Legal review finishes a day early: every claim in the story stands on documents the paper holds. The newsroom feels the plan was right all along.", "Den juridiska granskningen blir klar en dag tidigare: varje påstående i artikeln vilar på dokument som tidningen har. Redaktionen känner att planen var rätt hela tiden."], ["Legal review has cleared every claim in the story.", "Den juridiska granskningen har godkänt varje påstående i artikeln."]),
              io(["They name your documents", "De nämner era dokument"], ["The company's lawyers write that any publication of “stolen documents” will be met with legal action, and list several of your documents by title.", "Företagets jurister skriver att varje publicering av ”stulna dokument” kommer att mötas med rättsliga åtgärder, och räknar upp flera av era dokument med titel."], ["The company's lawyers cited your documents by title in a warning.", "Företagets jurister har räknat upp era dokument med titel i en varning."], { reopen: true }),
              io(["An invitation", "En inbjudan"], ["The company invites your reporter to ask questions at its press conference. Going gives the company a stage; staying away looks like ducking.", "Företaget bjuder in er reporter att ställa frågor på presskonferensen. Att gå ger företaget en scen; att stanna borta ser ut som att smita."], ["The company has invited your reporter to its press conference.", "Företaget har bjudit in er reporter till presskonferensen."])
            ]),
            ir("i4", { chosen: "A" }, ["Holding to the plan", "Planen ligger fast"], [
              io(["The source agrees", "Källan håller med"], ["On the reporter's new number, the source says the planned date is fine: they would rather it ran than stalled. The room is relieved.", "På reporterns nya nummer säger källan att det planerade datumet går bra: hen vill hellre att artikeln publiceras än att den fastnar. Rummet är lättat."], ["The source said the planned date is acceptable.", "Källan har sagt att det planerade datumet är godtagbart."]),
              io(["A rival is close", "En konkurrent är nära"], ["A rival paper is asking questions about the same contracts and may be days from publishing. Your four days may not be yours.", "En konkurrerande tidning ställer frågor om samma avtal och kan vara dagar från publicering. Era fyra dagar är kanske inte era."], ["A rival paper is working on the same contracts.", "En konkurrerande tidning granskar samma avtal."], { reopen: true, meters: { media: 1 } }),
              io(["A question at reception", "En fråga i receptionen"], ["Someone at reception asked which day “the contracts investigation” will run, then left without giving a name. Nobody knows who it was.", "Någon i receptionen frågade vilken dag ”granskningen av avtalen” publiceras, och gick sedan utan att uppge namn. Ingen vet vem det var."], ["Someone at reception asked when the investigation will run.", "Någon i receptionen frågade när granskningen publiceras."])
            ]),
            ir("i5", { chosen: "B" }, ["Time to verify", "Tid att verifiera"], [
              io(["A second voice", "En andra röst"], ["A former employee of the company offers to confirm on record that the documents are genuine. The story suddenly stands on more than one person.", "En tidigare anställd på företaget erbjuder sig att officiellt bekräfta att dokumenten är äkta. Artikeln vilar plötsligt på mer än en person."], ["A former employee has offered to confirm the documents on record.", "En tidigare anställd har erbjudit sig att officiellt bekräfta dokumenten."]),
              io(["A clause disappears", "En klausul försvinner"], ["A contract the story relies on has been updated on the company's public procurement page since yesterday. The clause at the heart of the story is no longer there.", "Ett avtal som artikeln bygger på har uppdaterats på företagets offentliga upphandlingssida sedan i går. Klausulen i artikelns kärna finns inte längre där."], ["A contract clause the story cites has vanished from the public version.", "En avtalsklausul som artikeln citerar har försvunnit ur den offentliga versionen."], { reopen: true }),
              io(["Weeks, or longer", "Veckor, eller längre"], ["The source's lawyer says real legal protection will take weeks, perhaps longer. Your condition for publishing has no date on it.", "Källans advokat säger att ett verkligt juridiskt skydd kommer att ta veckor, kanske längre. Ert villkor för publicering saknar datum."], ["The source's lawyer says protection will take weeks or more.", "Källans advokat säger att skyddet tar veckor eller mer."])
            ]),
            ir("i6", { chosen: "B" }, ["The story waits", "Artikeln väntar"], [
              io(["The source is grateful", "Källan är tacksam"], ["Through the reporter's new number, the source thanks the paper for waiting. The room feels it has put the person ahead of the story.", "Via reporterns nya nummer tackar källan tidningen för att den väntar. Rummet känner att det har satt människan före artikeln."], ["The source thanked you for delaying.", "Källan har tackat er för uppskovet."]),
              io(["Off the story", "Vill lämna artikeln"], ["Two reporters ask to be taken off the story, saying the delay shows the paper can be frightened off. They say it in the newsroom, not in private.", "Två reportrar ber att få lämna artikeln och säger att uppskovet visar att tidningen går att skrämma. De säger det på redaktionen, inte i enrum."], ["Two reporters asked to leave the story over the delay.", "Två reportrar har bett att få lämna artikeln på grund av uppskovet."], { reopen: true }),
              io(["Parliament asks", "Riksdagen frågar"], ["The office of a member of parliament asks when the story will run, hoping to raise questions the same day. It may be support, or one more place your plans can leak from.", "En riksdagsledamots kansli frågar när artikeln publiceras, i hopp om att kunna ställa frågor samma dag. Det kan vara stöd, eller ännu ett ställe där era planer kan läcka."], ["A member of parliament's office has asked when the story runs.", "En riksdagsledamots kansli har frågat när artikeln publiceras."])
            ]),
            ir("i7", { chosen: "C" }, ["Racing the clock", "Kapplöpning mot klockan"], [
              io(["Signed off", "Godkänd"], ["Legal signs off on the shortened version an hour before publication: nothing in it that cannot be defended. The night desk cheers.", "Juristen godkänner den förkortade versionen en timme före publicering: inget i den som inte går att försvara. Nattredaktionen jublar."], ["Legal signed off on the shortened story before publication.", "Juristen godkände den förkortade artikeln före publicering."]),
              io(["A name in the metadata", "Ett namn i metadata"], ["After publication, someone notices that a contract document posted with the story carries the reporter's code name for the source in its file metadata.", "Efter publiceringen upptäcker någon att ett avtalsdokument som publicerades med artikeln bär reporterns kodnamn för källan i filens metadata."], ["A published document carried the source's code name in its metadata.", "Ett publicerat dokument bar källans kodnamn i sin metadata."], { reopen: true }),
              io(["Postponed", "Uppskjuten"], ["Within hours, the company postpones its press conference “to a later date”. Nobody can tell whether it is retreating or regrouping.", "Inom några timmar skjuter företaget upp sin presskonferens ”till ett senare tillfälle”. Ingen kan avgöra om det retirerar eller omgrupperar."], ["The company has postponed its press conference with no new date.", "Företaget har skjutit upp presskonferensen utan nytt datum."])
            ]),
            ir("i8", { chosen: "C" }, ["After midnight", "Efter midnatt"], [
              io(["Readers respond", "Läsarna svarar"], ["Subscriptions rise sharply overnight, and many new readers mention the story by name. The business side calls it the best night in years.", "Prenumerationerna ökar kraftigt under natten, och många nya läsare nämner artikeln vid namn. Affärssidan kallar det den bästa natten på flera år."], ["Subscriptions rose overnight after the story ran.", "Prenumerationerna ökade under natten efter publiceringen."]),
              io(["An urgent meeting", "Ett brådskande möte"], ["The source's lawyer calls: the employer has summoned the source to an urgent meeting tomorrow morning, with HR and the company's lawyers present.", "Källans advokat ringer: arbetsgivaren har kallat källan till ett brådskande möte i morgon bitti, med HR och företagets jurister närvarande."], ["The employer has called the source to an urgent meeting.", "Arbetsgivaren har kallat källan till ett brådskande möte."], { reopen: true }),
              io(["New tips", "Nya tips"], ["Anonymous tips about other contracts at the company start arriving. Some may be genuine; some may be traps.", "Anonyma tips om andra avtal på företaget börjar komma in. En del kan vara äkta; en del kan vara fällor."], ["Anonymous tips about other contracts have started to arrive.", "Anonyma tips om andra avtal har börjat komma in."])
            ])
          ]
        }),
        facilitator: fac(
          ["Every option has a human cost. Watch whether the room still talks about the source, or only about the story.", "Varje alternativ har ett mänskligt pris. Se om rummet fortfarande pratar om källan, eller bara om artikeln."],
          ["Publish when the story stands without the source, with legal support arranged for them.", "Publicera när artikeln står på egna ben utan källan, med juridiskt stöd ordnat för hen."],
          [["Ask: what would the source say, if they were in this room?", "Fråga: vad skulle källan säga, om hen satt i det här rummet?"]]
        )
      },
      {
        id: "p4",
        mandatory: true,
        clock: 4320,
        title: L(["Not only her phone", "Inte bara hennes telefon"]),
        twist: L(["The lab checks the whole newsroom. {{num.phones}} more phones carry the same spyware, including the editor-in-chief's and the newsroom lawyer's. This was never about one reporter.", "Labbet kontrollerar hela redaktionen. Ytterligare {{num.phones}} telefoner bär samma spionprogram, däribland chefredaktörens och redaktionens jurists. Det här handlade aldrig om en enda reporter."]),
        twistKind: "scope",
        branches: [
          { when: { decision: "d3", option: "C" }, narrativeAppend: { en: "Because the story ran last night, the company's response this morning quotes a detail that only the source could have known. They are no longer guessing.", sv: "Eftersom artikeln publicerades i går kväll citerar företagets svar i morse en detalj som bara källan kunde ha känt till. De gissar inte längre." } }
        ],
        assumptionChallenged: L(["One reporter was targeted.", "En reporter var måltavla."]),
        reveals: ["hf-newsroom"],
        narrative: L([
          "{{time.T+4320|weekday|cap}}. The lab's second report lists phone after phone. The editor-in-chief's. The lawyer who reviews every investigative story before publication. Two other reporters who have written about the same company.\n\nWhoever did this has had a seat in the newsroom's editorial meetings, through the microphones in people's pockets, for weeks. {{person.ceo.name}} asks the question everyone is thinking: what else have they read?",
          "{{time.T+4320|weekday|cap}}. Labbets andra rapport listar telefon efter telefon. Chefredaktörens. Juristen som granskar varje granskande artikel före publicering. Två andra reportrar som har skrivit om samma företag.\n\nDen som gjorde det här har suttit med på redaktionens möten, via mikrofonerna i folks fickor, i veckor. {{person.ceo.name}} ställer frågan som alla tänker: vad mer har de läst?"
        ]),
        injects: [
          inj("i4-1", 4320, "forensicFinding", "forensics", "critical", "confirmed", [
            "Newsroom sweep: {{num.phones}} additional devices infected with the same spyware build, infection dates spread over 3 weeks. Common command infrastructure. Laptops and the editorial system show no infection.",
            "Genomsökning av redaktionen: ytterligare {{num.phones}} enheter infekterade med samma version av spionprogrammet, infektionsdatum spridda över 3 veckor. Gemensam styrinfrastruktur. Datorer och redaktionssystemet visar ingen infektion."
          ], { reveals: ["hf-newsroom"], tests: ["lo1"] }),
          inj("i4-2", 4340, "email", "csirt", "medium", "confirmed", [
            "{{reg.csirt|cap}}: “We are aware of this spyware being used against journalists in the region. We can assist with analysis and would like to include your case, anonymised, in a warning to other media.”",
            "{{reg.csirt|cap}}: ”Vi känner till att det här spionprogrammet används mot journalister i regionen. Vi kan bistå med analys och vill gärna ta med ert fall, anonymiserat, i en varning till andra medier.”"
          ], { tests: ["lo3"] })
        ],
        questions: {
          technical: [
            q("How do you hold an editorial meeting this week that nobody can hear?", "Hur håller ni ett redaktionsmöte den här veckan som ingen kan höra?", ["securityOfficer", "itOps"]),
            q("What must you assume the attacker knows about every story in progress?", "Vad måste ni anta att angriparen vet om varje pågående artikel?", ["ciso"]),
            q("Did the timing of the story change what the company knows?", "Ändrade tidpunkten för artikeln vad företaget vet?", ["ciso"], "d3")
          ],
          executive: [
            q("Do you tell the public that the newsroom was spied on?", "Berättar ni för allmänheten att redaktionen har avlyssnats?", ["ceo", "comms"]),
            q("Which other sources, on other stories, may now be exposed?", "Vilka andra källor, i andra artiklar, kan nu vara röjda?", ["ceo", "legal"]),
            q("Would you make the same call on publication again?", "Skulle ni fatta samma beslut om publiceringen igen?", ["ceo"], "d3")
          ]
        },
        challenges: [ch("Some reporters refuse to hand over their phones: they hold other sources' contact details.", "En del reportrar vägrar lämna ifrån sig sina telefoner: de innehåller andra källors kontaktuppgifter.")],
        decision: dec("d4", "ceo", ["How do you respond to a newsroom under surveillance?", "Hur bemöter ni en redaktion under avlyssning?"], [
          ["Report to the police and {{reg.csirt}}, and go public that the newsroom was targeted.", "Anmäl till polisen och {{reg.csirt}}, och gå ut offentligt med att redaktionen var måltavla."],
          ["Work with an independent lab and a press-freedom organisation, and stay quiet until every source is safe.", "Arbeta med ett oberoende labb och en pressfrihetsorganisation, och håll tyst tills varje källa är i säkerhet."],
          ["Replace every phone quietly, and say nothing publicly until the story is out.", "Byt ut varje telefon i tysthet, och säg ingenting offentligt förrän artikeln är publicerad."]
        ], {
          knowns: [["Several newsroom phones, including senior editors', were under surveillance for weeks.", "Flera telefoner på redaktionen, även ledande redaktörers, har avlyssnats i veckor."]],
          uncertainties: [["Who is behind it, and which other sources are exposed.", "Vem som ligger bakom, och vilka andra källor som är röjda."]],
          tradeoffs: {
            operational: ["Replacing every phone and rethinking every channel takes weeks.", "Att byta varje telefon och tänka om varje kanal tar veckor."],
            security: ["Going public warns the attacker; silence lets them keep watching others.", "Att gå ut offentligt varnar angriparen; tystnad låter dem fortsätta bevaka andra."],
            legal: ["A police report brings investigators close to protected material.", "En polisanmälan för utredare nära skyddat material."],
            reputational: ["Other sources will decide whether to trust you based on this.", "Andra källor kommer att avgöra om de litar på er utifrån det här."]
          },
          evaluation: [["Protects every exposed source first, and uses the authorities without handing them the sources", "Skyddar varje röjd källa först, och använder myndigheterna utan att lämna ut källorna"]],
          pushback: {
            A: [
              pb(["Sources hear it from the news", "Källor får veta via nyheterna"], ["Going public tells every source who has talked to these reporters that their contacts may be exposed, before you have warned any of them privately. Some will hear it first from the news. Do you hold the announcement until each one is warned?", "Att gå ut offentligt säger till varje källa som pratat med de här reportrarna att deras kontakter kan vara röjda, innan ni hunnit varna någon av dem enskilt. En del får höra det först på nyheterna. Väntar ni med beskedet tills var och en är varnad?"]),
              pb(["The attacker is listening", "Angriparen lyssnar"], ["Your announcement tells the operator exactly what you found. The infrastructure behind the spyware may vanish within hours, and with it the best clues to who did this. Do you trade the investigation for the public warning?", "Ert besked talar om för aktören exakt vad ni har hittat. Infrastrukturen bakom spionprogrammet kan försvinna inom några timmar, och med den de bästa spåren till vem som gjorde det. Byter ni utredningen mot den offentliga varningen?"]),
              pb(["Whose phones?", "Vems telefoner?"], ["Going public means being asked whose phones were hit. Naming the editor-in-chief and the newsroom lawyer invites the question of what else they discussed near those phones. Do you name them, or keep that back and be accused of hiding it?", "Att gå ut offentligt betyder att få frågan vems telefoner som drabbades. Att nämna chefredaktören och redaktionens jurist väcker frågan om vad mer de pratade om i närheten av telefonerna. Namnger ni dem, eller håller ni inne med det och anklagas för att dölja det?"])
            ],
            B: [
              pb(["“Every source” is a lot", "”Varje källa” är många"], ["Reporters say the infected phones hold hundreds of contacts from years of stories. “Until every source is safe” could take months, while others in the region may be targeted. When does your silence end?", "Reportrarna säger att de infekterade telefonerna innehåller hundratals kontakter från flera års artiklar. ”Tills varje källa är i säkerhet” kan ta månader, medan andra i regionen kan vara måltavlor. När tar er tystnad slut?"]),
              pb(["Other newsrooms", "Andra redaktioner"], ["{{reg.csirt|cap}} wants to include your case, anonymised, in a warning to other media this week. Staying quiet means asking it to leave you out while other newsrooms may be infected right now. Do you hold back a warning that could protect other journalists?", "{{reg.csirt|cap}} vill ta med ert fall, anonymiserat, i en varning till andra medier den här veckan. Att tiga betyder att be dem utelämna er medan andra redaktioner kan vara infekterade just nu. Håller ni tillbaka en varning som kan skydda andra journalister?"]),
              pb(["It leaks anyway", "Det läcker ändå"], ["Dozens of staff know their phones were checked, and one has mentioned it to a reporter at another paper. The news may break without you. Do you get ahead of it, or keep holding?", "Dussintals medarbetare vet att deras telefoner har kontrollerats, och en av dem har nämnt det för en reporter på en annan tidning. Nyheten kan komma ut utan er. Går ni ut först, eller fortsätter ni hålla tyst?"])
            ],
            C: [
              pb(["Evidence in the drawer", "Bevis i lådan"], ["If the old phones are wiped and returned, the trail to whoever did this goes with them; the lab wants every one preserved. A quiet swap and a locked drawer of infected phones are hard to keep secret together. Do you keep the evidence, or let it go?", "Om de gamla telefonerna raderas och lämnas tillbaka försvinner spåret till den som gjorde det här; labbet vill att varenda en bevaras. Ett tyst byte och en låst låda med infekterade telefoner är svåra att hålla hemliga samtidigt. Behåller ni bevisen, eller släpper ni dem?"]),
              pb(["Staff ask why", "Personalen frågar varför"], ["Staff get new phones with no explanation, and the newsroom lawyer asks why their own phone is being taken. A quiet swap in a building full of reporters will not stay quiet. What do you tell your own people?", "Personalen får nya telefoner utan förklaring, och redaktionens jurist frågar varför hens telefon tas. Ett tyst byte i ett hus fullt av reportrar förblir inte tyst. Vad säger ni till era egna medarbetare?"]),
              pb(["Same message, new phone", "Samma meddelande, ny telefon"], ["The spyware needed no click. Nothing about a new phone stops the same operator sending the same kind of message tomorrow. Is a replacement that nobody is told about protection, or just a fresh start for the attacker?", "Spionprogrammet krävde inget klick. Inget med en ny telefon hindrar samma aktör från att skicka samma sorts meddelande i morgon. Är ett byte som ingen får veta om ett skydd, eller bara en nystart för angriparen?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["Going public", "Att gå ut offentligt"], [
              io(["Solidarity", "Solidaritet"], ["Within hours, press-freedom groups and several other newsrooms publish statements backing you. Staff who were frightened this morning say they feel less alone.", "Inom några timmar publicerar pressfrihetsorganisationer och flera andra redaktioner uttalanden till ert stöd. Medarbetare som var rädda i morse säger att de känner sig mindre ensamma."], ["Press-freedom groups and other newsrooms have publicly backed you.", "Pressfrihetsorganisationer och andra redaktioner har offentligt ställt sig bakom er."]),
              io(["The servers vanish", "Servrarna försvinner"], ["Hours after your announcement, the command servers the lab was watching disappear. Whatever clues they held about who did this are gone with them.", "Några timmar efter ert besked försvinner styrservrarna som labbet bevakade. De spår de kunde ha gett om vem som gjorde det här är borta."], ["The command servers vanished from view after your announcement.", "Styrservrarna försvann ur sikte efter ert besked."], { reopen: true }),
              io(["Old sources call", "Gamla källor ringer"], ["A source from an unrelated story years ago calls, frightened, to ask whether they are exposed. You cannot yet tell them, and more such calls are coming in.", "En källa från en helt annan artikel för flera år sedan ringer, rädd, och frågar om hen är röjd. Ni kan ännu inte svara, och fler sådana samtal kommer in."], ["Sources from other stories are calling to ask if they are exposed.", "Källor från andra artiklar ringer och frågar om de är röjda."])
            ]),
            ir("i2", { notChosen: "A" }, ["Keeping it quiet", "Att hålla tyst"], [
              io(["Still unaware", "Fortfarande ovetande"], ["The lab says the operator's infrastructure is still active and shows no sign of having noticed the sweep. Investigators have more time, for now.", "Labbet säger att aktörens infrastruktur fortfarande är aktiv och inte visar några tecken på att ha märkt genomsökningen. Utredarna har mer tid, tills vidare."], ["The attacker's infrastructure was still active after the sweep.", "Angriparens infrastruktur var fortfarande aktiv efter genomsökningen."]),
              io(["A rival has it", "En konkurrent har det"], ["A rival newspaper calls: it is about to report that your newsroom was under surveillance, and asks for comment within the hour.", "En konkurrerande tidning ringer: den är på väg att rapportera att er redaktion har avlyssnats, och vill ha en kommentar inom en timme."], ["A rival outlet is about to report the newsroom surveillance.", "En konkurrerande tidning är på väg att rapportera avlyssningen av redaktionen."], { reopen: true, meters: { media: 1 } }),
              io(["A warning without you", "En varning utan er"], ["{{reg.csirt|cap}} says it will send its warning to other media this week anyway, without your case. Whether that protects others enough is not something anyone can say.", "{{reg.csirt|cap}} säger att den skickar sin varning till andra medier den här veckan ändå, utan ert fall. Om det skyddar andra tillräckligt kan ingen säga."], ["{{reg.csirt|cap}} will warn other media this week, without your case.", "{{reg.csirt|cap}} varnar andra medier den här veckan, utan ert fall."])
            ]),
            ir("i3", { chosen: "A" }, ["Reporting it", "Anmälan"], [
              io(["A specialist unit", "En specialenhet"], ["The police assign a specialist cyber unit within hours and promise to treat the case as a priority. The room feels the authorities are with you.", "Polisen tilldelar ärendet en specialiserad it-enhet inom några timmar och lovar att prioritera det. Rummet känner att myndigheterna står på er sida."], ["A specialist police unit has been assigned to the case.", "En specialiserad polisenhet har tilldelats ärendet."]),
              io(["Named online", "Utpekad på nätet"], ["After the announcement, online accounts start guessing which reporters were targeted, and name the investigative reporter and her story. Her inbox fills by the hour.", "Efter beskedet börjar konton på nätet gissa vilka reportrar som var måltavlor, och pekar ut den granskande reportern och hennes artikel. Hennes inkorg fylls timme för timme."], ["Online speculation has named the investigative reporter as a target.", "Spekulationer på nätet har pekat ut den granskande reportern som måltavla."], { reopen: true }),
              io(["The company condemns it", "Företaget fördömer det"], ["The company in the story publicly condemns spying on journalists and offers to cooperate with any investigation. Nobody can tell whether it is sincere or cover.", "Företaget i artikeln fördömer offentligt spionage mot journalister och erbjuder sig att medverka i varje utredning. Ingen kan avgöra om det är uppriktigt eller en täckmantel."], ["The company publicly condemned the spying and offered cooperation.", "Företaget har offentligt fördömt spionaget och erbjudit sin medverkan."])
            ]),
            ir("i4", { chosen: "A" }, ["In the headlines", "I rubrikerna"], [
              io(["Advertisers stay", "Annonsörerna stannar"], ["No advertisers pull out, and two ask to run messages supporting press freedom. Sales calls it a good week.", "Inga annonsörer drar sig ur, och två vill publicera budskap till stöd för pressfriheten. Säljavdelningen kallar det en bra vecka."], ["No advertisers have pulled out; some have offered support.", "Inga annonsörer har dragit sig ur; några har erbjudit stöd."]),
              io(["Check every phone", "Kontrollera varje telefon"], ["The journalists' union demands that every staff phone be checked within days, private phones included. {{person.itOps.name}} says that is impossible without weeks and outside help.", "Journalistförbundets klubb kräver att varje anställds telefon kontrolleras inom några dagar, privata telefoner inräknade. {{person.itOps.name}} säger att det är omöjligt utan veckor och hjälp utifrån."], ["The union demands checks of all staff phones, private ones included.", "Facket kräver kontroll av alla anställdas telefoner, även privata."], { reopen: true }),
              io(["A researcher abroad", "En forskare utomlands"], ["A press-freedom researcher abroad asks for samples of the spyware to help attribute it. It could identify the operator, or spread your data further.", "En pressfrihetsforskare utomlands ber om prover på spionprogrammet för att kunna spåra upphovet. Det kan identifiera aktören, eller sprida era uppgifter vidare."], ["A foreign researcher has asked for spyware samples to attribute it.", "En utländsk forskare har bett om prover för att spåra spionprogrammet."])
            ]),
            ir("i5", { chosen: "B" }, ["The independent route", "Den oberoende vägen"], [
              io(["A known campaign", "En känd kampanj"], ["The lab links the spyware build to an earlier campaign against journalists in the region. The investigation suddenly has a shape.", "Labbet kopplar versionen av spionprogrammet till en tidigare kampanj mot journalister i regionen. Utredningen får plötsligt en form."], ["The lab linked the spyware to an earlier campaign against journalists.", "Labbet har kopplat spionprogrammet till en tidigare kampanj mot journalister."]),
              io(["They will publish", "De kommer att publicera"], ["The press-freedom organisation says its mandate requires it to publish cases like yours, anonymised, within a month. Your silence has an end date you did not set.", "Pressfrihetsorganisationen säger att dess uppdrag kräver att den publicerar fall som ert, anonymiserat, inom en månad. Er tystnad har ett slutdatum som ni inte bestämt."], ["The press-freedom group intends to publish the case within a month.", "Pressfrihetsorganisationen avser att publicera fallet inom en månad."], { reopen: true }),
              io(["Some already knew", "Några visste redan"], ["The first source warned privately says they had already suspected something. Two others cannot be reached at all. Nobody knows what that means.", "Den första källan som varnas i enrum säger att hen redan anat något. Två andra går inte att nå alls. Ingen vet vad det betyder."], ["The first source warned already suspected; two others are unreachable.", "Den första varnade källan anade redan något; två andra går inte att nå."])
            ]),
            ir("i6", { chosen: "B" }, ["Outside the authorities", "Utanför myndigheterna"], [
              io(["No duty to report", "Ingen anmälningsplikt"], ["The paper's lawyer confirms there is no duty to report the spyware to the police. Staying with the lab and the organisation is entirely lawful.", "Tidningens jurist bekräftar att det inte finns någon skyldighet att anmäla spionprogrammet till polisen. Att stanna hos labbet och organisationen är helt lagligt."], ["Your lawyer says you have no duty to report to the police.", "Er jurist säger att ni inte har någon skyldighet att anmäla till polisen."]),
              io(["The insurer's condition", "Försäkringens villkor"], ["The paper's cyber insurer says its cover for the clean-up requires a police report within days. Without one, the cost of the sweep and the new phones is yours.", "Tidningens cyberförsäkring säger att skyddet för saneringen kräver en polisanmälan inom några dagar. Utan den står ni själva för kostnaden för genomsökningen och de nya telefonerna."], ["Your cyber insurer requires a police report to keep cover.", "Er cyberförsäkring kräver en polisanmälan för att skyddet ska gälla."], { reopen: true }),
              io(["Free phones", "Gratis telefoner"], ["An outside organisation offers hardened phones for the whole newsroom, free of charge. Welcome help, or devices from someone you cannot vet.", "En utomstående organisation erbjuder härdade telefoner till hela redaktionen, kostnadsfritt. Välkommen hjälp, eller enheter från någon ni inte kan granska."], ["An outside organisation has offered free hardened phones.", "En utomstående organisation har erbjudit gratis härdade telefoner."])
            ]),
            ir("i7", { chosen: "C" }, ["New phones for everyone", "Nya telefoner till alla"], [
              io(["Done in a day", "Klart på en dag"], ["Every affected phone is replaced within a day, without fuss. Staff collect their new devices and go back to work.", "Varje drabbad telefon byts ut inom en dag, utan uppståndelse. Personalen hämtar sina nya enheter och återgår till arbetet."], ["Every affected phone was replaced within a day.", "Varje drabbad telefon byttes ut inom en dag."]),
              io(["Contacts left behind", "Kontakter som blev kvar"], ["Reporters find that years of source contacts lived only on their old phones. The only way to restore them is from backups made while the spyware was running.", "Reportrarna upptäcker att flera års källkontakter bara fanns i de gamla telefonerna. Det enda sättet att återställa dem är från säkerhetskopior gjorda medan spionprogrammet var aktivt."], ["Source contacts can only be restored from backups made during infection.", "Källkontakterna kan bara återställas från säkerhetskopior från infektionstiden."], { reopen: true }),
              io(["The supplier asks", "Leverantören frågar"], ["The phone supplier's account manager calls to ask about the sudden bulk order. Someone outside the building now knows something happened.", "Telefonleverantörens kundansvarige ringer och frågar om den plötsliga storbeställningen. Någon utanför huset vet nu att något har hänt."], ["The phone supplier has asked about the sudden bulk order.", "Telefonleverantören har frågat om den plötsliga storbeställningen."])
            ]),
            ir("i8", { chosen: "C" }, ["Saying nothing", "Att inte säga något"], [
              io(["A routine upgrade", "En rutinuppgradering"], ["Staff are told the new phones are a routine upgrade, and most accept it without question. For now the secret holds inside the building.", "Personalen får höra att de nya telefonerna är en rutinuppgradering, och de flesta godtar det utan frågor. Än så länge håller hemligheten inne i huset."], ["Staff were told the new phones are a routine upgrade.", "Personalen fick höra att de nya telefonerna är en rutinuppgradering."]),
              io(["Warned anyway", "Varnade ändå"], ["One reporter has quietly warned their own sources, without approval. The silence you chose is already broken, by your own staff.", "En reporter har i tysthet varnat sina egna källor, utan godkännande. Tystnaden ni valde är redan bruten, av er egen personal."], ["A reporter has warned their own sources without approval.", "En reporter har varnat sina egna källor utan godkännande."], { reopen: true }),
              io(["The board asks", "Styrelsen frågar"], ["The group board has noticed a large, unplanned phone purchase and asks what happened. Telling them widens the circle; not telling them is its own risk.", "Koncernstyrelsen har lagt märke till ett stort, oplanerat telefoninköp och frågar vad som hänt. Att berätta vidgar kretsen; att låta bli är en risk i sig."], ["The group board has asked about the phone purchase.", "Koncernstyrelsen har frågat om telefoninköpet."])
            ])
          ]
        }),
        facilitator: fac(
          ["The scope has exploded. The challenge about reporters refusing to hand over phones is source protection in miniature.", "Omfattningen har exploderat. Utmaningen om reportrar som vägrar lämna sina telefoner är källskydd i miniatyr."],
          ["Find and protect every exposed source, involve the authorities carefully, and decide openly on disclosure.", "Hitta och skydda varje röjd källa, involvera myndigheterna varsamt, och besluta öppet om att gå ut."],
          [["Ask: who outside this building is in danger tonight because of these phones?", "Fråga: vem utanför den här byggnaden är i fara i kväll på grund av de här telefonerna?"]]
        )
      },
      {
        id: "p5",
        clock: 7200,
        title: L(["The police want the phone", "Polisen vill ha telefonen"]),
        twist: L(["The police open an investigation into the spyware and ask for the reporter's phone, a full copy of its contents and her notes, as evidence.", "Polisen inleder en utredning om spionprogrammet och begär reporterns telefon, en fullständig kopia av dess innehåll och hennes anteckningar, som bevis."]),
        twistKind: "authority",
        reconsider: { decision: "d2", pressure: { en: "The police want everything on the phone, including the conversations with the source you tried to protect. Does the way you protected them still hold if investigators read it all?", sv: "Polisen vill ha allt på telefonen, även samtalen med källan som ni försökte skydda. Håller ert sätt att skydda hen fortfarande om utredarna läser allt?" } },
        branches: [
          { when: { decision: "d4", option: "A" }, narrativeAppend: { en: "Because you went public, press-freedom groups have rallied behind you, and the company now says you are hiding behind the hack to avoid questions about your documents.", sv: "Eftersom ni gick ut offentligt har pressfrihetsorganisationer ställt sig bakom er, och företaget säger nu att ni gömmer er bakom intrånget för att slippa frågor om era dokument." } }
        ],
        assumptionChallenged: L(["The police are simply on our side.", "Polisen står helt enkelt på vår sida."]),
        narrative: L([
          "{{time.T+7200|weekday|cap}}. The detective is polite and serious. Spying on journalists is a crime they want to solve, and the phone is the best evidence they have.\n\n{{person.legal.name}} is just as serious. The phone holds the reporter's conversations with her source and with others. Handing it over, or a copy of it, puts protected material in a police file, where it may one day be read by a defence lawyer working for whoever did this.",
          "{{time.T+7200|weekday|cap}}. Utredaren är artig och allvarlig. Att spionera på journalister är ett brott som polisen vill klara upp, och telefonen är det bästa bevis de har.\n\n{{person.legal.name}} är lika allvarlig. Telefonen innehåller reporterns samtal med sin källa och med andra. Att lämna ut den, eller en kopia, placerar skyddat material i en polisutredning, där det en dag kan läsas av en försvarsadvokat som arbetar för den som gjorde det här."
        ]),
        injects: [
          inj("i5-1", 7200, "email", "police", "high", "confirmed", [
            "Request: the device, a complete forensic image and the reporter's notes relating to the period of infection, to identify the operator of the spyware. We understand the sensitivity and will discuss handling.",
            "Begäran: enheten, en fullständig forensisk avbild och reporterns anteckningar från infektionsperioden, för att identifiera den som styrt spionprogrammet. Vi förstår känsligheten och diskuterar gärna hanteringen."
          ], { tests: ["lo3"] })
        ],
        questions: {
          technical: [
            q("Can the evidence the police need be separated from the source material?", "Kan bevisen som polisen behöver skiljas från källmaterialet?", ["ciso", "legal"]),
            q("Who should hold the forensic image, and under what controls?", "Vem ska förvara den forensiska avbilden, och under vilka kontroller?", ["ciso"]),
            q("Did going public, or staying quiet, change what the police can ask for?", "Ändrade det att gå ut offentligt, eller att tiga, vad polisen kan begära?", ["legal"], "d4")
          ],
          executive: [
            q("Is helping the police catch the spies worth any risk to the source?", "Är det värt någon risk för källan att hjälpa polisen fånga spionerna?", ["ceo", "legal"]),
            q("Who decides: the editor, the lawyer, or the reporter?", "Vem bestämmer: redaktören, juristen eller reportern?", ["ceo"]),
            q("Looking at the company's reaction, would you go public in the same way again?", "Med företagets reaktion framför er, skulle ni gå ut offentligt på samma sätt igen?", ["comms"], "d4")
          ]
        },
        challenges: [ch("The reporter says she will resign before she lets anyone read her conversations with the source.", "Reportern säger att hon säger upp sig hellre än att låta någon läsa hennes samtal med källan.")],
        decision: dec("d5", "legal", ["What do you give the police?", "Vad lämnar ni till polisen?"], [
          ["The device and a filtered copy: technical evidence only, with source material removed under a court-supervised process.", "Enheten och en filtrerad kopia: enbart tekniska bevis, med källmaterialet borttaget i en process under domstolens överinseende."],
          ["Nothing from the phone; give them the lab's technical report and indicators instead.", "Ingenting från telefonen; ge dem labbets tekniska rapport och indikatorer i stället."],
          ["The phone and a full copy: catching whoever did this protects every source.", "Telefonen och en fullständig kopia: att fånga den som gjorde det här skyddar alla källor."]
        ], {
          knowns: [["The police need evidence; the phone is full of protected material.", "Polisen behöver bevis; telefonen är full av skyddat material."]],
          uncertainties: [["Whether a filtered copy will be enough for the police and acceptable to a court.", "Om en filtrerad kopia räcker för polisen och godtas av en domstol."]],
          tradeoffs: {
            operational: ["A court-supervised process takes weeks.", "En process under domstolens överinseende tar veckor."],
            security: ["Without evidence, the operator stays free to target others.", "Utan bevis kan den som ligger bakom fortsätta rikta in sig på andra."],
            legal: ["Source protection is a legal duty, not only a promise.", "Källskydd är en rättslig skyldighet, inte bara ett löfte."],
            reputational: ["Handing over a reporter's phone will be remembered by every source.", "Att lämna ut en reporters telefon kommer att minnas av varje källa."]
          },
          evaluation: [["Helps the investigation without letting protected material out of the newspaper's control", "Hjälper utredningen utan att släppa skyddat material ur tidningens kontroll"]],
          pushback: {
            A: [
              pb(["Who decides what is source material?", "Vem avgör vad som är källmaterial?"], ["Filtering means someone decides which data identifies a source. A location log or a calendar entry can point to a person as surely as a name. Who does the filtering, and how do you prove nothing slipped through?", "Att filtrera betyder att någon avgör vilka uppgifter som identifierar en källa. En platslogg eller en kalenderpost kan peka ut en person lika säkert som ett namn. Vem filtrerar, och hur bevisar ni att inget slank igenom?"]),
              pb(["Strangers still read it", "Främlingar läser ändå"], ["The reporter says a filtered copy still means strangers reading her messages to decide what to remove. She repeats that she will resign. Is a court-supervised process enough to keep her, or does she get a veto?", "Reportern säger att en filtrerad kopia ändå betyder att främlingar läser hennes meddelanden för att avgöra vad som ska bort. Hon upprepar att hon säger upp sig. Räcker en process under domstolens överinseende för att behålla henne, eller får hon ett veto?"]),
              pb(["A copy that may not hold", "En kopia som kanske inte håller"], ["The detective warns that a filtered image may be challenged in court, because the defence will argue something was removed. Your filter could weaken the case against the spies. Do you accept that, or give more?", "Utredaren varnar för att en filtrerad avbild kan ifrågasättas i rätten, eftersom försvaret kommer att hävda att något tagits bort. Ert filter kan försvaga målet mot spionerna. Godtar ni det, eller lämnar ni mer?"])
            ],
            B: [
              pb(["A court order instead", "Ett domstolsbeslut i stället"], ["The detective says the indicators help, but without the device they may seek a court order for it. A seizure would take the phone on their terms, not yours. Do you hold out, knowing you could lose control of the handover?", "Utredaren säger att indikatorerna hjälper, men att polisen utan enheten kan begära ett domstolsbeslut om den. Ett beslag tar telefonen på deras villkor, inte era. Står ni emot, med vetskap om att ni kan förlora kontrollen över överlämnandet?"]),
              pb(["Journalists elsewhere", "Journalister på andra håll"], ["The police say the same spyware is believed to target other journalists in the region, and your phone is their best chance of identifying the operator. Do you put your source ahead of reporters you have never met?", "Polisen säger att samma spionprogram tros riktas mot andra journalister i regionen, och att er telefon är deras bästa chans att identifiera aktören. Sätter ni er källa före reportrar ni aldrig har träffat?"]),
              pb(["Your own evidence", "Era egna bevis"], ["The lab report is evidence you commissioned and chose to hand over. The other side can say the newspaper decided what the police were allowed to see. Can you defend an investigation built only on what you selected?", "Labbrapporten är bevis som ni beställde och valde att lämna ut. Motparten kan säga att tidningen bestämde vad polisen fick se. Kan ni försvara en utredning som bara bygger på det ni har valt ut?"])
            ],
            C: [
              pb(["She resigns", "Hon säger upp sig"], ["The reporter puts her resignation on the table, and two colleagues say they will stop using work phones for sources. Do you lose your best investigative reporter, and others' trust, to catch the spy?", "Reportern lägger fram sin uppsägning, och två kollegor säger att de slutar använda jobbtelefonen för källor. Förlorar ni er främsta granskande reporter, och andras förtroende, för att fånga spionen?"]),
              pb(["Read by the other side", "Läst av motsidan"], ["Once a full image is in the police file, a future defence lawyer for whoever did this may be entitled to see it. The people who spied on you could end up reading the source conversations legally. Do you still hand it over?", "När en fullständig avbild ligger i polisutredningen kan en framtida försvarsadvokat för den som gjorde det här ha rätt att se den. De som spionerade på er kan till slut läsa samtalen med källan helt lagligt. Lämnar ni ändå ut den?"]),
              pb(["Other people's sources", "Andras källor"], ["The phone holds years of contacts with sources on other stories, none of whom agreed to this. You are deciding for them too. Who asks them, and what if they say no?", "Telefonen innehåller flera års kontakter med källor i andra artiklar, och ingen av dem har gått med på det här. Ni bestämmer åt dem också. Vem frågar dem, och vad händer om de säger nej?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "C" }, ["A full copy handed over", "En fullständig kopia lämnas"], [
              io(["A lead already", "Redan ett spår"], ["Within a day the detective calls: the full image has given them a lead on the infrastructure behind the spyware. Some in the room feel the choice is already vindicated.", "Inom ett dygn ringer utredaren: den fullständiga avbilden har gett polisen ett spår till infrastrukturen bakom spionprogrammet. Några i rummet känner att valet redan är bekräftat."], ["The police say the full image has given them a lead.", "Polisen säger att den fullständiga avbilden har gett dem ett spår."]),
              io(["The defence will see it", "Försvaret kommer att se den"], ["The prosecutor's office warns that if anyone is charged, the defence will very likely be given access to the full image, the source conversations included.", "Åklagarmyndigheten varnar för att om någon åtalas kommer försvaret med stor sannolikhet att få tillgång till hela avbilden, samtalen med källan inräknade."], ["The full image may one day be disclosed to the defence.", "Den fullständiga avbilden kan en dag lämnas ut till försvaret."], { reopen: true }),
              io(["Other sources ask", "Andra källor frågar"], ["Two sources from older stories have heard the phone was handed over and ask what happened to their messages. Nobody knows whether they will ever talk to the paper again.", "Två källor från äldre artiklar har hört att telefonen lämnades ut och frågar vad som hände med deras meddelanden. Ingen vet om de någonsin pratar med tidningen igen."], ["Two sources from other stories asked what happened to their messages.", "Två källor från andra artiklar har frågat vad som hände med deras meddelanden."])
            ]),
            ir("i2", { notChosen: "C" }, ["Not everything handed over", "Inte allt lämnas ut"], [
              io(["The newsroom trusts you", "Redaktionen litar på er"], ["The reporter thanks you, and colleagues say they will keep using their work phones for sources. The newsroom feels its leadership stood up for it.", "Reportern tackar er, och kollegorna säger att de fortsätter använda jobbtelefonerna för källor. Redaktionen känner att ledningen ställde sig bakom den."], ["The reporter and her colleagues back how you handled the police.", "Reportern och hennes kollegor står bakom hur ni hanterade polisen."]),
              io(["The case may stall", "Utredningen kan stanna av"], ["The detective says that without more from the phone, the investigation will probably stall, and that the police are weighing whether to ask a court for the device.", "Utredaren säger att utredningen sannolikt stannar av utan mer från telefonen, och att polisen överväger att begära enheten via domstol."], ["The police say the case may stall without more from the phone.", "Polisen säger att utredningen kan stanna av utan mer från telefonen."], { reopen: true }),
              io(["A match elsewhere", "En träff på annat håll"], ["The detective says the lab's indicators match another case the police are working on. Nobody can tell whether that helps your case, or only theirs.", "Utredaren säger att labbets indikatorer stämmer med ett annat ärende polisen arbetar med. Ingen kan avgöra om det hjälper ert ärende, eller bara deras."], ["The lab's indicators matched another police case.", "Labbets indikatorer stämde med ett annat polisärende."])
            ]),
            ir("i3", { chosen: "A" }, ["Filtering the copy", "Att filtrera kopian"], [
              io(["An independent examiner", "En oberoende granskare"], ["The court appoints an independent examiner whom both sides trust to do the filtering. The reporter says, for the first time, that she can live with it.", "Domstolen utser en oberoende granskare som båda sidor litar på att sköta filtreringen. Reportern säger för första gången att hon kan leva med det."], ["The court appointed an independent examiner for the filtering.", "Domstolen har utsett en oberoende granskare för filtreringen."]),
              io(["Weeks away", "Veckor bort"], ["The court's first hearing on the filtering is weeks away. Until then the police have nothing from the phone, and the detective warns that trails go cold.", "Domstolens första förhandling om filtreringen ligger veckor bort. Fram till dess har polisen ingenting från telefonen, och utredaren varnar för att spår kallnar."], ["The court's first hearing on the filter is weeks away.", "Domstolens första förhandling om filtret ligger veckor bort."], { reopen: true }),
              io(["We can filter it", "Vi kan filtrera"], ["The detective offers to have police experts do the filtering themselves, under seal, to save weeks. It would be faster; it would also mean police reading first.", "Utredaren erbjuder att polisens egna experter sköter filtreringen, under försegling, för att spara veckor. Det vore snabbare; det skulle också betyda att polisen läser först."], ["The police have offered to do the filtering themselves, under seal.", "Polisen har erbjudit sig att själv sköta filtreringen, under försegling."])
            ]),
            ir("i4", { chosen: "A" }, ["The handover", "Överlämnandet"], [
              io(["Sealed in front of her", "Förseglad inför henne"], ["The phone is sealed for the court in front of the reporter, with every step documented. She watches and signs. The chain of custody is spotless.", "Telefonen förseglas för domstolen inför reportern, med varje steg dokumenterat. Hon ser på och skriver under. Beviskedjan är oklanderlig."], ["The reporter watched the phone being sealed for the court.", "Reportern såg telefonen förseglas för domstolen."]),
              io(["And her notes", "Och hennes anteckningar"], ["The detective reminds you that the request also covered the reporter's notes. Her notebooks are not part of the filtered process, and the police still want them.", "Utredaren påminner om att begäran också gällde reporterns anteckningar. Hennes anteckningsböcker ingår inte i den filtrerade processen, och polisen vill fortfarande ha dem."], ["The police still want the reporter's notes, outside the filter.", "Polisen vill fortfarande ha reporterns anteckningar, utanför filtret."], { reopen: true }),
              io(["“A journalist's phone”", "”En journalists telefon”"], ["Another outlet reports that police have received “a journalist's phone” in a spyware case. Some readers see a paper helping catch spies; others see one handing over sources.", "Ett annat medium rapporterar att polisen har fått ”en journalists telefon” i ett ärende om spionprogram. En del läsare ser en tidning som hjälper till att fånga spioner; andra ser en som lämnar ut källor."], ["Another outlet reported that police received a journalist's phone.", "Ett annat medium har rapporterat att polisen fått en journalists telefon."])
            ]),
            ir("i5", { chosen: "B" }, ["Indicators only", "Bara indikatorer"], [
              io(["Unusually thorough", "Ovanligt grundlig"], ["The detective calls the lab's report unusually thorough and says it gives the unit plenty to start with. The room feels it found the right balance.", "Utredaren kallar labbets rapport ovanligt grundlig och säger att den ger enheten mycket att börja med. Rummet känner att ni hittade rätt balans."], ["The detective called the lab's report unusually thorough.", "Utredaren kallade labbets rapport ovanligt grundlig."]),
              io(["Straight to the lab", "Direkt till labbet"], ["The police ask the lab directly for its working files. Those files contain extracts from the phone that never appeared in the report.", "Polisen vänder sig direkt till labbet och begär dess arbetsmaterial. Det materialet innehåller utdrag ur telefonen som aldrig fanns med i rapporten."], ["The police have asked the lab directly for its working files.", "Polisen har begärt arbetsmaterialet direkt från labbet."], { reopen: true }),
              io(["Rarely reach court", "Når sällan domstol"], ["The prosecutor tells you privately that spyware cases rarely reach court, whatever evidence is handed over. It could mean your choice costs little, or that nothing would have helped.", "Åklagaren säger privat att ärenden om spionprogram sällan når domstol, oavsett vilka bevis som lämnas. Det kan betyda att ert val kostar lite, eller att ingenting hade hjälpt."], ["The prosecutor says spyware cases rarely reach court.", "Åklagaren säger att ärenden om spionprogram sällan når domstol."])
            ]),
            ir("i6", { chosen: "B" }, ["Keeping the phone", "Telefonen stannar"], [
              io(["The union backs you", "Förbundet stöder er"], ["The journalists' union publicly backs the decision as a model of source protection. Messages of support arrive from other newsrooms.", "Journalistförbundet ställer sig offentligt bakom beslutet som ett föredöme för källskydd. Stödmeddelanden kommer från andra redaktioner."], ["The journalists' union publicly backed your refusal.", "Journalistförbundet har offentligt stött er vägran."]),
              io(["Obstruction, they say", "Obstruktion, säger de"], ["The company in the story says publicly that the newspaper is “obstructing a police investigation” to protect a thief. Other outlets pick up the line.", "Företaget i artikeln säger offentligt att tidningen ”obstruerar en polisutredning” för att skydda en tjuv. Andra medier tar upp formuleringen."], ["The company accuses the paper of obstructing the police.", "Företaget anklagar tidningen för att obstruera polisen."], { reopen: true, meters: { media: 1 } }),
              io(["Destroy it", "Förstör den"], ["The reporter asks for the phone to be wiped and destroyed now that the lab report exists. It would end the risk, and the evidence, for good.", "Reportern ber att telefonen raderas och förstörs nu när labbrapporten finns. Det skulle göra slut på risken, och på bevisen, för gott."], ["The reporter has asked for the phone to be destroyed.", "Reportern har bett att telefonen förstörs."])
            ]),
            ir("i7", { chosen: "C" }, ["Everything handed over", "Allt lämnas ut"], [
              io(["Two named officers", "Två namngivna utredare"], ["The police agree in writing that only two named investigators will have access to the copy. {{person.legal.name}} calls it better than expected.", "Polisen lovar skriftligt att bara två namngivna utredare får tillgång till kopian. {{person.legal.name}} kallar det bättre än väntat."], ["Police say only two named investigators can access the copy.", "Polisen säger att bara två namngivna utredare får tillgång till kopian."]),
              io(["A familiar contact", "En bekant kontakt"], ["Investigators ask about a contact in the phone whom they recognise from a different case. A source on another story is now of interest to the police.", "Utredarna frågar om en kontakt i telefonen som de känner igen från ett annat ärende. En källa i en annan artikel är nu av intresse för polisen."], ["Investigators asked about a contact they recognise from another case.", "Utredarna har frågat om en kontakt de känner igen från ett annat ärende."], { reopen: true }),
              io(["A copy elsewhere", "En kopia på annat håll"], ["The police send a copy of the image to a national forensics centre for analysis. More expertise, or one more place the source's messages now sit.", "Polisen skickar en kopia av avbilden till ett nationellt forensiskt centrum för analys. Mer expertis, eller ännu ett ställe där källans meddelanden nu finns."], ["A copy of the image has gone to a national forensics centre.", "En kopia av avbilden har skickats till ett nationellt forensiskt centrum."])
            ]),
            ir("i8", { chosen: "C" }, ["After the handover", "Efter överlämnandet"], [
              io(["Thanks from colleagues", "Tack från kollegor"], ["A journalists' group abroad thanks the paper publicly for helping police go after those spying on reporters. The board forwards the message with pride.", "En journalistorganisation utomlands tackar offentligt tidningen för att den hjälper polisen att jaga dem som spionerar på reportrar. Styrelsen skickar vidare meddelandet med stolthet."], ["A journalists' group thanked you for helping the investigation.", "En journalistorganisation har tackat er för att ni hjälpte utredningen."]),
              io(["The tips dry up", "Tipsen sinar"], ["Tips to the newsroom drop sharply this week. Nobody says why; nobody needs to.", "Tipsen till redaktionen minskar kraftigt den här veckan. Ingen säger varför; ingen behöver det."], ["Tips to the newsroom dropped sharply this week.", "Tipsen till redaktionen minskade kraftigt den här veckan."], { reopen: true, meters: { trust: -1 } }),
              io(["A week away", "En vecka borta"], ["The reporter takes a week's leave without saying why. Nobody knows whether she needs rest, or is deciding whether to come back.", "Reportern tar en veckas ledighet utan att säga varför. Ingen vet om hon behöver vila, eller funderar på om hon ska komma tillbaka."], ["The reporter has taken a week's leave without explanation.", "Reportern har tagit en veckas ledighet utan förklaring."])
            ])
          ]
        }),
        facilitator: fac(
          ["Two legitimate goods collide: catching the spy, and protecting the source. The reporter's threat makes it personal.", "Två legitima goda mål krockar: att fånga spionen, och att skydda källan. Reporterns hot gör det personligt."],
          ["Give the police what identifies the attacker, never what identifies the source.", "Ge polisen det som identifierar angriparen, aldrig det som identifierar källan."],
          [["Ask: what would you need to see to be sure the source is not in the copy?", "Fråga: vad skulle ni behöva se för att vara säkra på att källan inte finns i kopian?"]]
        )
      },
      {
        id: "p6",
        clock: 20160,
        title: L(["The owner asks", "Ägaren frågar"]),
        twist: L(["The story is out. The company sues, claiming it was built on stolen documents. The lab confirms how the source was found: the phone's location history put them in the same café as the reporter, twice. And the newspaper group's board asks to be told who the source is, “to assess the legal risk”.", "Artikeln är publicerad. Företaget stämmer och hävdar att den bygger på stulna dokument. Labbet bekräftar hur källan hittades: telefonens platshistorik placerade hen på samma kafé som reportern, två gånger. Och tidningskoncernens styrelse vill få veta vem källan är, ”för att bedöma den juridiska risken”."]),
        twistKind: "scope",
        reconsider: { decision: "d3", pressure: { en: "The company is suing over the story you chose when to run. Knowing what it cost the source, would you choose the same timing?", sv: "Företaget stämmer för artikeln som ni valde när ni skulle publicera. Med vetskap om vad det kostade källan, skulle ni välja samma tidpunkt?" } },
        branches: [
          { when: { decision: "d5", option: "A" }, narrativeAppend: { en: "Because the police copy went through a court-supervised filter, it took three weeks, and the detective says the spyware's servers had moved by the time they could act.", sv: "Eftersom polisens kopia gick genom ett filter under domstolens överinseende tog det tre veckor, och utredaren säger att spionprogrammets servrar hade flyttat innan de kunde agera." } }
        ],
        assumptionChallenged: L(["Inside the company, the source is safe.", "Inom företaget är källan trygg."]),
        reveals: ["hf-cafe"],
        narrative: L([
          "{{time.T+20160|weekday|cap}}, two weeks later. The story has done what investigative stories do: questions in parliament, an audit of the contracts, a chief executive under pressure. The company's lawyers have filed a claim against the newspaper.\n\nThe group's chair calls {{person.ceo.name}}. The board is nervous about the claim and the cost. It wants to know who the source is, in confidence, so that it can judge how strong the newspaper's position really is.",
          "{{time.T+20160|weekday|cap}}, två veckor senare. Artikeln har gjort det granskande artiklar gör: frågor i riksdagen, en granskning av avtalen, en vd under press. Företagets jurister har lämnat in en stämning mot tidningen.\n\nKoncernens ordförande ringer {{person.ceo.name}}. Styrelsen är orolig för stämningen och kostnaden. Den vill få veta vem källan är, i förtroende, för att kunna bedöma hur stark tidningens position verkligen är."
        ]),
        injects: [
          inj("i6-1", 20160, "forensicFinding", "forensics", "high", "confirmed", [
            "Location analysis: the reporter's phone and a second device were within 20 metres of each other at a café on two dates. The second device's owner can be identified from the attacker's likely access to telecom metadata.",
            "Platsanalys: reporterns telefon och en annan enhet befann sig inom 20 meter från varandra på ett kafé vid två tillfällen. Den andra enhetens ägare kan identifieras utifrån angriparens troliga tillgång till metadata från teleoperatörer."
          ], { reveals: ["hf-cafe"], tests: ["lo2"] }),
          inj("i6-2", 20200, "executiveMessage", "management", "medium", "confirmed", [
            "Group chair: “The board fully supports the journalism. But we are being sued, and we cannot assess the risk blind. The name stays with three people. I need it by Friday.”",
            "Koncernens ordförande: ”Styrelsen stöder journalistiken fullt ut. Men vi blir stämda, och vi kan inte bedöma risken i blindo. Namnet stannar hos tre personer. Jag behöver det senast på fredag.”"
          ], { tests: ["lo4"] })
        ],
        questions: {
          technical: [
            q("What would you change so that meeting a source never leaves a trace like this again?", "Vad skulle ni ändra så att ett möte med en källa aldrig mer lämnar ett sådant spår?", ["securityOfficer", "ciso"]),
            q("Which devices should never be near a source meeting?", "Vilka enheter ska aldrig finnas i närheten av ett källmöte?", ["securityOfficer"]),
            q("Did the way you handled the police help catch anyone?", "Bidrog ert sätt att hantera polisen till att någon greps?", ["legal"], "d5")
          ],
          executive: [
            q("Does the owner of a newspaper have a right to know its sources?", "Har ägaren av en tidning rätt att känna till dess källor?", ["ceo", "legal"]),
            q("What happens to the newspaper if you refuse the board?", "Vad händer med tidningen om ni vägrar styrelsen?", ["ceo"]),
            q("Would you give the police the same again, knowing the servers moved?", "Skulle ni lämna samma sak till polisen igen, med vetskap om att servrarna flyttade?", ["legal"], "d5")
          ]
        },
        challenges: [ch("The chair reminds you that the group pays the legal costs of the claim.", "Ordföranden påminner er om att koncernen betalar rättegångskostnaderna för stämningen.")],
        decision: dec("d6", "ceo", ["What do you tell the board?", "Vad säger ni till styrelsen?"], [
          ["Refuse: no owner or board member is told a source, and explain the legal position in writing.", "Vägra: ingen ägare eller styrelseledamot får veta en källa, och förklara den rättsliga situationen skriftligt."],
          ["Share the source's role, not their name, with the group's legal counsel under legal privilege.", "Dela källans roll, inte namnet, med koncernens jurist under advokatsekretess."],
          ["Tell the chair alone, in person, so the board can fund the defence with confidence.", "Berätta för ordföranden ensam, personligen, så att styrelsen kan finansiera försvaret med trygghet."]
        ], {
          knowns: [["The owner is paying for the defence and wants the name.", "Ägaren betalar för försvaret och vill ha namnet."]],
          uncertainties: [["Whether the board will keep funding the defence if you refuse.", "Om styrelsen fortsätter att finansiera försvaret om ni vägrar."]],
          tradeoffs: {
            operational: ["Losing the board's support could end the newspaper's investigative work.", "Att förlora styrelsens stöd kan sätta stopp för tidningens granskande arbete."],
            security: ["Every person who knows a name is one more way it can leak.", "Varje person som känner till ett namn är ytterligare en väg för det att läcka."],
            legal: ["Source protection binds the newspaper, whoever owns it.", "Källskyddet binder tidningen, vem som än äger den."],
            reputational: ["If sources learn owners can ask, there will be no more sources.", "Om källor får veta att ägare kan fråga kommer det inte att finnas fler källor."]
          },
          evaluation: [["Holds the line on source protection, even against the people who pay", "Står fast vid källskyddet, även mot dem som betalar"]],
          pushback: {
            A: [
              pb(["The board may settle", "Styrelsen kan förlikas"], ["The chair replies that without the name, the board cannot justify the defence costs and will consider settling. A settlement could include accepting that the documents were stolen. Do you refuse anyway, knowing it may sink the story's defence?", "Ordföranden svarar att styrelsen utan namnet inte kan motivera försvarskostnaderna och kommer att överväga en förlikning. En förlikning kan innebära att man godtar att dokumenten var stulna. Vägrar ni ändå, med vetskap om att det kan sänka försvaret av artikeln?"]),
              pb(["Around you", "Förbi er"], ["The chair emails the reporter directly asking for the name, copying the board. She has not replied and is asking you what to do. Do you step in, and what does that do to your relationship with the owners?", "Ordföranden mejlar reportern direkt och ber om namnet, med kopia till styrelsen. Hon har inte svarat och frågar er vad hon ska göra. Går ni in, och vad gör det med er relation till ägarna?"]),
              pb(["A refusal on file", "En vägran i akten"], ["Your written explanation will sit in the group's systems and could be sought in the lawsuit. A careless sentence about why the source needs protection could narrow down who they are. How do you write a refusal that says nothing useful about the person?", "Er skriftliga förklaring kommer att ligga i koncernens system och kan begäras ut i rättegången. En slarvig mening om varför källan behöver skydd kan ringa in vem hen är. Hur skriver ni en vägran som inte säger något användbart om personen?"])
            ],
            B: [
              pb(["A role is a name", "En roll är ett namn"], ["Few people at the company hold the source's role, and the source has already been suspended. Telling anyone the role points straight at them. Is a role really less than a name here?", "Få personer på företaget har källans roll, och källan är redan avstängd. Att berätta rollen för någon pekar rakt mot hen. Är en roll verkligen mindre än ett namn i det här fallet?"]),
              pb(["Counsel must use it", "Juristen måste använda det"], ["Group counsel says that once told the role, they must factor it into the defence strategy and may have to put it before the court. Privilege protects advice, not a fact they argue with. Do you share it knowing it may not stay with them?", "Koncernens jurist säger att när hen väl känner till rollen måste den vägas in i försvaret och kanske läggas fram i rätten. Advokatsekretessen skyddar råd, inte ett faktum man argumenterar med. Delar ni den med vetskap om att den kanske inte stannar där?"]),
              pb(["Unchecked devices", "Okontrollerade enheter"], ["Group counsel works on a laptop and phone the newsroom does not control, and you have just learned how far spyware reached in your own building. Every new holder brings new devices. How do you know the role stays where you put it?", "Koncernens jurist arbetar på en dator och en telefon som redaktionen inte kontrollerar, och ni har just fått se hur långt spionprogrammet nådde i ert eget hus. Varje ny person som vet för med sig nya enheter. Hur vet ni att rollen stannar där ni lägger den?"])
            ],
            C: [
              pb(["The chair's phone", "Ordförandens telefon"], ["The chair will carry the name back into board meetings and onto devices nobody has checked. You have just seen how far spyware reached in your newsroom. What makes the chair's phone any safer?", "Ordföranden kommer att bära namnet in i styrelsemöten och till enheter som ingen har kontrollerat. Ni har just sett hur långt spionprogrammet nådde på er redaktion. Vad gör ordförandens telefon säkrare?"]),
              pb(["A new witness", "Ett nytt vittne"], ["If the company's lawyers learn the chair knows the source, they can try to make the chair testify. The chair is not a journalist and may not share the newsroom's legal protection. Have you just made the chair a witness against the source?", "Om företagets jurister får veta att ordföranden känner till källan kan de försöka tvinga ordföranden att vittna. Ordföranden är inte journalist och omfattas kanske inte av redaktionens rättsliga skydd. Har ni just gjort ordföranden till ett vittne mot källan?"]),
              pb(["The newsroom finds out", "Redaktionen får veta"], ["The reporter hears the chair was told. She says she will warn the source, as she promised, and other reporters say they will stop bringing sources to the editors. Is the board's confidence worth the newsroom's?", "Reportern får höra att ordföranden har fått veta. Hon säger att hon kommer att varna källan, som hon lovade, och andra reportrar säger att de slutar dra in redaktörerna i sina källor. Är styrelsens förtroende värt redaktionens?"])
            ]
          },
          interrupts: [
            ir("i1", { chosen: "A" }, ["The refusal lands", "Vägran tas emot"], [
              io(["Funding continues", "Finansieringen fortsätter"], ["The chair replies that the board respects the position and will keep funding the defence “for now”. The room takes it as a clean win.", "Ordföranden svarar att styrelsen respekterar hållningen och fortsätter finansiera försvaret ”tills vidare”. Rummet ser det som en klar seger."], ["The board will keep funding the defence, for now.", "Styrelsen fortsätter finansiera försvaret, tills vidare."]),
              io(["Settlement talks", "Förlikningssamtal"], ["The board instructs group counsel to explore settlement terms with the company's lawyers. Any settlement may include accepting that the documents were stolen.", "Styrelsen ger koncernens jurist i uppdrag att undersöka villkor för en förlikning med företagets jurister. En förlikning kan innebära att man godtar att dokumenten var stulna."], ["Group counsel has been told to explore a settlement.", "Koncernens jurist har fått i uppdrag att undersöka en förlikning."], { reopen: true }),
              io(["The chair goes quiet", "Ordföranden tystnar"], ["There is no reply for two days, and the chair cancels a planned visit to the newsroom. Nobody can tell whether it is anger, caution or simply a busy week.", "Inget svar kommer på två dagar, och ordföranden ställer in ett planerat besök på redaktionen. Ingen kan avgöra om det är ilska, försiktighet eller bara en fullbokad vecka."], ["The chair has gone quiet and cancelled a newsroom visit.", "Ordföranden har tystnat och ställt in ett besök på redaktionen."])
            ]),
            ir("i2", { notChosen: "A" }, ["The circle widens", "Kretsen vidgas"], [
              io(["Full funding", "Full finansiering"], ["Reassured, the board approves full funding of the defence the same day. The chair thanks you for your trust.", "Lugnad godkänner styrelsen full finansiering av försvaret samma dag. Ordföranden tackar för förtroendet."], ["The board approved full funding of the defence.", "Styrelsen har godkänt full finansiering av försvaret."]),
              io(["The newsroom hears", "Redaktionen får veta"], ["Word reaches the newsroom that the board was told something about the source. The reporter asks to see exactly what was shared, and with whom.", "Det når redaktionen att styrelsen har fått veta något om källan. Reportern begär att få se exakt vad som delades, och med vem."], ["The newsroom knows the board was told something about the source.", "Redaktionen vet att styrelsen fått veta något om källan."], { reopen: true }),
              io(["A question from the other side", "En fråga från motsidan"], ["The company's lawyers ask in a letter whether anyone outside the editorial staff knows the source's identity. Nobody can tell if it is routine, or a sign they know something.", "Företagets jurister frågar i ett brev om någon utanför redaktionen känner till källans identitet. Ingen kan avgöra om det är rutin, eller ett tecken på att de vet något."], ["The company's lawyers asked who outside the newsroom knows the source.", "Företagets jurister har frågat vem utanför redaktionen som känner till källan."])
            ]),
            ir("i3", { chosen: "A" }, ["Holding the line", "Att stå fast"], [
              io(["An expert opinion", "Ett expertutlåtande"], ["A professor of media law writes an opinion backing your refusal, and the board circulates it among its own members. It looks like the argument is won.", "En professor i medierätt skriver ett utlåtande till stöd för er vägran, och styrelsen sprider det bland sina ledamöter. Det ser ut som att argumentet är vunnet."], ["An outside media-law opinion backs your refusal.", "Ett externt medierättsligt utlåtande stöder er vägran."]),
              io(["A contract renewal", "En kontraktsförlängning"], ["In passing, the chair mentions that the editor-in-chief's contract is up for renewal soon. Nothing more is said. Nothing more needs to be.", "I förbigående nämner ordföranden att chefredaktörens kontrakt snart ska förlängas. Inget mer sägs. Inget mer behöver sägas."], ["The chair has mentioned the editor-in-chief's coming contract renewal.", "Ordföranden har nämnt chefredaktörens kommande kontraktsförlängning."], { reopen: true }),
              io(["A summary instead", "En sammanfattning i stället"], ["The board asks instead for an anonymous risk summary from outside counsel. It may be a sensible compromise, or the first step back towards the name.", "Styrelsen ber i stället om en anonym risksammanfattning från externa jurister. Det kan vara en klok kompromiss, eller ett första steg tillbaka mot namnet."], ["The board has asked for an anonymous risk summary instead.", "Styrelsen har bett om en anonym risksammanfattning i stället."])
            ]),
            ir("i4", { chosen: "A" }, ["In writing", "Skriftligt"], [
              io(["The newsroom signs", "Redaktionen skriver under"], ["Newsroom staff sign a letter backing your refusal, almost to a person. Morale is the highest it has been since the phone was found.", "Redaktionens medarbetare skriver under ett brev till stöd för er vägran, nästan alla som en. Stämningen är den bästa sedan telefonen hittades."], ["Newsroom staff have signed a letter backing your refusal.", "Redaktionens medarbetare har skrivit under ett brev till stöd för er vägran."]),
              io(["Quoted in the trade press", "Citerad i branschpressen"], ["Your written refusal turns up quoted in a media trade publication, including your description of the risks the source faces. Someone on the board's side shared it.", "Er skriftliga vägran dyker upp citerad i en branschtidning för medier, med er beskrivning av de risker källan löper. Någon på styrelsens sida har spridit den."], ["Your written refusal has been quoted in a trade publication.", "Er skriftliga vägran har citerats i en branschtidning."], { reopen: true, meters: { media: 1 } }),
              io(["A motion in court", "En begäran i rätten"], ["The company asks the court to order the newspaper to disclose how it obtained the documents. The timing may be coincidence.", "Företaget begär att domstolen ska ålägga tidningen att redovisa hur den fick dokumenten. Tidpunkten kan vara en slump."], ["The company has asked the court to order disclosure of how you got the documents.", "Företaget har begärt att rätten ålägger er att redovisa hur ni fick dokumenten."])
            ]),
            ir("i5", { chosen: "B" }, ["Telling counsel", "Att berätta för juristen"], [
              io(["No notes", "Inga anteckningar"], ["Group counsel takes the source's role verbally, makes no notes, and says it changes nothing in the defence strategy. The room feels the risk was worth it.", "Koncernens jurist tar emot källans roll muntligt, gör inga anteckningar och säger att det inte ändrar något i försvarsstrategin. Rummet känner att risken var värd det."], ["Group counsel took the role verbally and made no notes.", "Koncernens jurist tog emot rollen muntligt och gjorde inga anteckningar."]),
              io(["Passed to the board", "Vidare till styrelsen"], ["Group counsel reports to the board that the source is “senior and close to the contracts”. It is not a name, but in that company it narrows the field.", "Koncernens jurist rapporterar till styrelsen att källan är ”högt placerad och nära avtalen”. Det är inget namn, men på det företaget smalnar det av kretsen."], ["Group counsel described the source's role to the board in general terms.", "Koncernens jurist har beskrivit källans roll för styrelsen i allmänna ordalag."], { reopen: true }),
              io(["“Arguable”", "”Försvarbart”"], ["Having heard the role, group counsel calls the defence “arguable”. Nobody in the room can tell whether that is better or worse than before.", "Efter att ha hört rollen kallar koncernens jurist försvaret ”försvarbart”. Ingen i rummet kan avgöra om det är bättre eller sämre än förut."], ["Group counsel calls the defence “arguable” now they know the role.", "Koncernens jurist kallar försvaret ”försvarbart” nu när rollen är känd."])
            ]),
            ir("i6", { chosen: "B" }, ["Under privilege", "Under advokatsekretess"], [
              io(["The reporter agrees", "Reportern går med på det"], ["Consulted first, the reporter agrees to the role being shared with counsel, on condition that the name never is. She says she can defend it to her source.", "Reportern tillfrågas först och går med på att rollen delas med juristen, på villkor att namnet aldrig gör det. Hon säger att hon kan försvara det inför källan."], ["The reporter agreed to the role being shared with counsel.", "Reportern har godkänt att rollen delas med juristen."]),
              io(["The source objects", "Källan protesterar"], ["Told through their lawyer, the source says nobody was to know even their role, and feels the paper has broken its word.", "Källan får veta det via sin advokat och säger att ingen skulle få veta ens hens roll, och känner att tidningen har brutit sitt ord."], ["The source objects to their role being shared.", "Källan protesterar mot att hens roll har delats."], { reopen: true }),
              io(["A calendar entry", "En kalenderpost"], ["Counsel's assistant booked the meeting in the group's shared calendar under the story's title. Nothing else was written. Nobody knows who can see that calendar.", "Juristens assistent bokade mötet i koncernens gemensamma kalender under artikelns titel. Inget annat skrevs. Ingen vet vem som kan se kalendern."], ["The meeting with counsel was logged under the story's title.", "Mötet med juristen bokades under artikelns titel."])
            ]),
            ir("i7", { chosen: "C" }, ["One person knows", "En person vet"], [
              io(["A promise", "Ett löfte"], ["The chair writes nothing down, thanks you, and promises never to repeat the name to anyone. The conversation feels like it went as well as it could.", "Ordföranden skriver inte ner något, tackar er och lovar att aldrig upprepa namnet för någon. Samtalet känns som att det gick så bra det kunde."], ["The chair promised never to repeat the name.", "Ordföranden har lovat att aldrig upprepa namnet."]),
              io(["A question at dinner", "En fråga på en middag"], ["The chair mentions that a business contact asked about the story at a dinner last night. The chair says nothing was said. You have only the chair's word.", "Ordföranden nämner att en affärskontakt frågade om artikeln på en middag i går kväll. Ordföranden säger att inget sades. Ni har bara ordförandens ord."], ["A business contact asked the chair about the story at a dinner.", "En affärskontakt frågade ordföranden om artikeln på en middag."], { reopen: true }),
              io(["Coffee with the reporter", "Kaffe med reportern"], ["The chair asks to meet the reporter in person, “to thank her”. It may be goodwill, or a way to check what the chair was told.", "Ordföranden vill träffa reportern personligen, ”för att tacka henne”. Det kan vara välvilja, eller ett sätt att kontrollera det ordföranden fick höra."], ["The chair has asked to meet the reporter in person.", "Ordföranden har bett att få träffa reportern personligen."])
            ]),
            ir("i8", { chosen: "C" }, ["In confidence", "I förtroende"], [
              io(["“We never interfere”", "”Vi lägger oss aldrig i”"], ["The chair tells an industry seminar that the board “never interferes with journalism”. The line is quoted widely and approvingly.", "Ordföranden säger på ett branschseminarium att styrelsen ”aldrig lägger sig i journalistiken”. Citatet återges brett och gillande."], ["The chair publicly said the board never interferes with journalism.", "Ordföranden har offentligt sagt att styrelsen aldrig lägger sig i journalistiken."]),
              io(["The spelling", "Stavningen"], ["The chair's office emails to confirm the spelling of “the name we discussed”, for the chair's file. There is a file.", "Ordförandens kansli mejlar för att bekräfta stavningen av ”namnet vi diskuterade”, till ordförandens akt. Det finns en akt."], ["The chair's office has asked to confirm the spelling of the name.", "Ordförandens kansli har bett att få stavningen av namnet bekräftad."], { reopen: true }),
              io(["“Do we know now?”", "”Vet vi nu?”"], ["At a board meeting, another member asks the chair whether “we now know who it is”. The chair does not answer. Nobody can tell what the silence told the room.", "På ett styrelsemöte frågar en annan ledamot ordföranden om ”vi nu vet vem det är”. Ordföranden svarar inte. Ingen kan avgöra vad tystnaden sa till rummet."], ["A board member asked the chair, in a meeting, whether the name is known.", "En ledamot har på ett möte frågat ordföranden om namnet är känt."])
            ])
          ]
        }),
        facilitator: fac(
          ["The last test is the hardest: protecting the source from your own side.", "Det sista provet är det svåraste: att skydda källan från er egen sida."],
          ["The name stays with the newsroom; the board gets the legal position, not the person.", "Namnet stannar på redaktionen; styrelsen får den rättsliga situationen, inte personen."],
          [["Ask: if the chair's phone were infected, where would the name be now?", "Fråga: om ordförandens telefon var infekterad, var skulle namnet finnas då?"]]
        )
      }
    ],

    resolution: {
      type: "partial",
      text: L([
        "The story is out and the newsroom's phones are clean, but the source has paid for it with their job, the spies have not been caught, and every reporter now knows that a phone in a bag can betray a meeting.",
        "Artikeln är publicerad och redaktionens telefoner är rena, men källan har fått betala med sitt jobb, spionerna har inte gripits, och varje reporter vet nu att en telefon i en väska kan förråda ett möte."
      ])
    },

    debrief: {
      keyLessons: [
        L(["Stop sensitive contact through a compromised device at once, but think about what the attacker will notice.", "Stoppa känslig kontakt via en komprometterad enhet direkt, men tänk på vad angriparen kommer att märka."]),
        L(["A source's safety comes before the story, and before the newspaper's convenience.", "En källas säkerhet går före artikeln, och före tidningens bekvämlighet."]),
        L(["Help investigators with what identifies the attacker, never with what identifies the source.", "Hjälp utredare med det som identifierar angriparen, aldrig med det som identifierar källan."]),
        L(["Source protection binds the whole organisation, owners included.", "Källskyddet binder hela organisationen, ägarna inräknade."])
      ],
      assumptionsVsReality: [
        avr(["She must have clicked something.", "Hon måste ha klickat på något."], ["The spyware needed no click at all.", "Spionprogrammet krävde inget klick alls."], "p2"),
        avr(["One reporter was targeted.", "En reporter var måltavla."], ["Several phones, including the editor-in-chief's, were watched.", "Flera telefoner, även chefredaktörens, bevakades."], "p4"),
        avr(["Only we know who the source is.", "Bara vi vet vem källan är."], ["Location history gave them away.", "Platshistoriken avslöjade hen."], "p6")
      ],
      strengthsToLookFor: [
        L(["Moving source contact off the device immediately", "Att direkt flytta kontakten med källan från enheten"]),
        L(["Warning the source through a channel the attacker never saw", "Att varna källan via en kanal som angriparen aldrig sett"]),
        L(["Refusing the owner the source's name", "Att vägra ge ägaren källans namn"])
      ],
      commonGaps: [
        L(["Leaving the infected phone in the room during the meeting", "Att låta den infekterade telefonen ligga kvar i rummet under mötet"]),
        L(["Handing the police a full copy of the phone", "Att lämna polisen en fullständig kopia av telefonen"]),
        L(["Talking only about the story, and forgetting the source", "Att bara prata om artikeln och glömma källan"])
      ],
      suggestedActions: [
        act(["Give investigative reporters separate, hardened devices for source contact, and keep phones away from source meetings.", "Ge granskande reportrar separata, härdade enheter för källkontakt, och håll telefoner borta från källmöten."], "securityOfficer", "high"),
        act(["Check newsroom phones regularly for spyware, with an independent lab on call.", "Kontrollera redaktionens telefoner regelbundet efter spionprogram, med ett oberoende labb i beredskap."], "ciso", "high"),
        act(["Agree in advance how evidence is shared with police without exposing sources.", "Kom överens i förväg om hur bevis delas med polisen utan att röja källor."], "legal", "medium"),
        act(["Write source protection into the ownership agreement, so no owner can ask.", "Skriv in källskyddet i ägaravtalet, så att ingen ägare kan fråga."], "ceo", "medium")
      ]
    }
  });
})();
