# Klassespill

Norsk multiplayer-nettside for klasserommet med tre spillmoduser:

| Spill | Spillere | Kort fortalt |
| --- | --- | --- |
| 🕵️ **Klassens mafia** | 5–15 | Hemmelige roller. Mafiaen eliminerer om natten, alle stemmer om dagen. |
| 🥔 **Varm potet** | 2–15 | Send poteten videre før den eksploderer. Den som holder den, er ute – sistemann vinner. |
| 🏁 **Siste svar vinner** | 2–15 | Fem runder med tilfeldige kategorier. Ett svar per runde – jo mer nisje, jo flere poeng. Siste unike svar gir 20 ekstra. |

Bygget med Node.js, Express, EJS og Socket.IO. Alt lagres i minnet – ingen database.

## Kom i gang

```powershell
npm install
npm start
```

Åpne <http://localhost:3000>. Serveren skriver også ut adressen andre på samme nettverk kan bruke (for eksempel mobiler på skolens Wi-Fi).

Under utvikling: `npm run dev` starter serveren på nytt når du lagrer en fil.
Tester: `npm test` spiller gjennom alle modusene med ekte Socket.IO-klienter (med raskere tidtakere).

Miljøvariabler:

- `PORT` – port (standard 3000)
- `KS_TIME_SCALE` – ganger alle tidtakere, f.eks. `0.2` for raskere testing

## Slik fungerer det

- Én spiller oppretter et rom og får en romkode på 4 bokstaver. Andre blir med med kode og navn, eller via lenken `/rom/KODE`.
- Opptil 15 spillere per rom. Verten velger spillmodus og starter. Verten kan også fjerne spillere i lobbyen.
- Laster du siden på nytt, kommer du tilbake til samme plass (økten lagres i fanen). En frakoblet spiller har 60 sekunder på å komme tilbake før de fjernes.
- Forlater verten rommet (eller er frakoblet i 10 sekunder), blir den som har vært lengst i rommet ny vert. Tomme rom slettes.

### Serveren bestemmer

All spilltilstand, alle stemmer, tidtakere og poeng ligger på serveren (`src/`). Klienten sender bare ønsker om handlinger (for eksempel «stem på X»), og serveren sjekker at handlingen er lov før den utføres. Hver spiller får sin egen versjon av tilstanden, så hemmelige roller og mafiaens nattstemmer sendes aldri til andre nettlesere. Nedtellingen i Varm potet (tilfeldig 10–25 sekunder per runde) sendes aldri til noen.

### Poeng

- **Klassens mafia:** vinnerlaget får 3 poeng, +1 til de som overlevde.
- **Varm potet:** hver gang noen er ute, får alle som fortsatt er med +1. Vinneren får +3 ekstra.
- **Siste svar vinner:** reglene vises i 15 sekunder før start. Svar fra ordlisten (`src/games/pools/`, 10 kategorier, én fil per kategori) gir 10 (vanlig), 50 (midt på treet) eller 75 (ganske nisje). Ett hemmelig, kjempe nisje svar per runde gir 100. Det siste unike svaret før tiden går ut gir +20. Svar som ikke står i ordlisten, vurderer spillerne selv: godkjent gir 10, underkjent 0. Like svar (uten mellomrom, uavhengig av store/små bokstaver, eller samme oppføring i ordlisten) avvises.

Lobbyen viser totalpoeng for alle spill i rommet.

## Filstruktur

```
server.js              Express, EJS-ruter og oppstart av Socket.IO
src/rooms.js           Rom, spillere, vert, tilkobling og per-spiller-visning
src/sockets.js         Socket.IO-hendelser, validering og enkel rate-begrensning
src/util.js            Romkoder, validering av navn/svar, tilfeldighet
src/games/base.js      Felles fase- og tidtakerlogikk
src/games/mafia.js     Klassens mafia
src/games/hotPotato.js Varm potet
src/games/lastAnswer.js Siste svar vinner
src/games/wordpools.js Oppslag og nisjenivå for svar
src/games/pools/       Ordlistene, én fil per kategori
views/                 EJS-maler (forside og rom)
public/                CSS og klientskript
test/                  Integrasjonstester
```

## Publisere på nett (Render)

Appen trenger én server som kjører hele tiden (rom og Socket.IO-tilkoblinger ligger i minnet). Derfor passer den ikke på Vercel eller Netlify, men fungerer rett ut av boksen på Render:

1. Legg prosjektet i et GitHub-repo.
2. Logg inn på <https://render.com> med GitHub, velg **New → Blueprint** og pek på repoet. `render.yaml` setter opp alt.
3. Del adressen Render gir deg (f.eks. `https://klassespill.onrender.com`).

Merk på gratisplanen: serveren sovner etter 15 minutter uten besøk, og første besøk etterpå tar ca. ett minutt. Rom som var i gang forsvinner når serveren sover eller starter på nytt.
