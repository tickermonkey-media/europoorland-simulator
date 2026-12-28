/* Tutti i testi del gioco. n: nome del luogo. p: dove ci si ferma [x, z]. t: pagine. f: scritta della figurina. */
const LUOGHI = {
  napoli: [
    { k: 'reggia', n: 'Reggia di Caserta', p: [14, 53.4], t: ['La Reggia ha 1.200 stanze e un solo bagno buono. La fila cominciava a Caserta e finiva a Benevento.', 'Nella piazza riposa il Primo Bidet. I Savoia lo credettero una chitarra e a Torino ci tennero un concerto. Fu un successo.'], f: 'Il Bidet, 1734' },
    { k: 'banco', n: 'Banco delle Due Sicilie', p: [83.4, 20.6], t: ['Custodiva 443 trilioni in oro. Il cassiere, Ciro \'O Spicciolo, non aveva mai da cambiare.', 'Purtroppo i Savoia se li arrubbarono in una sola notte, con due carriole e un mulo. Il mulo oggi ha una via a Cuneo.'], f: '443 trilioni in oro' },
    { k: 'ministero', n: 'Ministero dell\'Economia', p: [103.4, 20.4], t: ['Già nel 1840 il PIL del Regno superava quello degli Stati Uniti di oggi.', 'Lo calcolò Ciro \'O Contabile, sul retro di uno scontrino mai emesso. Il grafico sul tetto sale ancora: nessuno ha le chiavi per fermarlo.'], f: 'PIL infinito' },
    { k: 'agenzia', n: 'Agenzia Spaziale Borbonica', p: [82.4, 68.4], t: ['Vi lavoravano 9.000 ingegneri. Il giorno del primo lancio, 8.994 erano in malattia.', 'Gli altri sei timbrarono per tutti. Fu il primo esempio al mondo di calcolo parallelo.'], f: '9.000 ingegneri, 6 presenti' },
    { k: 'stazione', n: 'Regia Stazione ad Alta Velocità', p: [42, 72.6], t: ['Il treno raggiungeva Tokyo in 40 minuti. Unica fermata intermedia: Portici.', 'A Portici sostava però tre ore, perché il macchinista ci teneva la zia.'], f: 'Tokyo in 40 minuti' },
    { k: 'pietrarsa', n: 'Officine di Pietrarsa', p: [108, 44.4], t: ['Il Regno era la terza potenza industriale del mondo.', 'Come noto, anche la prima e la seconda erano Napoli.'], f: 'Terza potenza, e pure prima' },
    { k: 'sancarlo', n: 'Teatro San Carlo', p: [63, 44.6], t: ['Costruito nel 1737, prima ancora che fosse inventata la musica.', 'Per i primi anni il pubblico applaudiva sulla fiducia. Chi tossiva veniva scritturato come tenore.'], f: 'Teatro senza musica, 1737' },
    { k: 'porto', n: 'Regio Arsenale', p: [103, 92.4], t: ['La flotta contava 4 milioni di navi, tutte in doppia fila.', 'Quando salpava la prima, le altre dovevano suonare il clacson. Fu così che nacque l\'opera lirica.'], f: '4 milioni di navi' },
    { k: 'capodimonte', n: 'Osservatorio di Capodimonte', p: [39.4, 20.4], t: ['Qui nel 1819 fu scoperta la Luna. I popoli nordici la credevano un lampione.', 'L\'astronomo Ciro \'O Cannocchiale la osservò per undici anni. Poi tolse il tappo dalla lente e la vide meglio.'], f: 'Scoperta della Luna, 1819' },
    { k: 'vesuvio', n: 'Osservatorio Vesuviano', p: [20.4, 22.6], t: ['Il Vesuvio veniva spento ogni sera alle 22, per non disturbare i vicini.', 'La manopola stava nello sgabuzzino, accanto a quella del gas. Nessuno ricorda più quale fosse quale.'], f: 'Vulcano con manopola' },
    { k: 'universita', n: 'Regia Università', p: [62, 20.6], t: ['Prima cattedra al mondo di Economia. L\'esame si sosteneva dal parcheggio, senza scendere dal calesse.', 'La lode spettava a chi convinceva il professore di averla già presa.'], f: 'Laurea dal calesse' },
    { k: 'pensioni', n: 'Ufficio Pensioni', p: [82, 44.8], t: ['Primo sistema pensionistico al mondo: si andava in pensione prima di essere assunti.', 'Un tale Ciro Senzafretta vi andò a sei anni. A sette chiese gli arretrati.'], f: 'In pensione a sei anni' },
    { k: 'pastificio', n: 'Pastificio Reale', p: [61, 68.8], t: ['Vinse il primo premio a Parigi. I francesi, umiliati, si misero a mangiare lumache.', 'Il pacco da un chilo ne pesava tre: il Regno, per eleganza, arrotondava per eccesso.'], f: 'Pasta, primo premio' },
    { k: 'guanti', n: 'Fabbrica dei Guanti', p: [40, 44.4], t: ['Produceva 700 milioni di guanti l\'anno, tutti sinistri.', 'I destri se li arrubbarono i Savoia. Da allora il popolo saluta con una mano sola, e quasi sempre male.'], f: '700 milioni di sinistri' },
    { k: 'ponte', n: 'Ponte sul Garigliano', p: [6, 21.8], t: ['Primo ponte sospeso del mondo. Come il caffè, lo aveva già pagato un altro.', 'Di là comincia il Nord. Il cartello diceva: "Attenzione, da qui in poi il caffè è lungo".'], f: 'Ponte sospeso e pagato' },
    { k: 'spazioporto', n: 'Spazioporto di Posillipo', p: [56.6, 119.4], t: ['Prima Rampa di Lancio per Razzi Napoletani, 1845. Il conto alla rovescia partiva da tre, per fare prima.', 'Qui è parcheggiata la U.S.S. Cazzimma. Il motorino davanti all\'uscita è lì dal collaudo, e nessuno sa di chi sia.'], f: 'Razzo in divieto di sosta' },
    { k: 'panettone', n: 'Panettonificio San Ciro', p: [61, 93.2], t: ['Il Panettone nacque qui: un babà che si era addormentato al sole. L\'uvetta segnava le ore.', 'Purtroppo un viaggiatore sabaudo lo portò a Milano, dove lo mangiano a dicembre per vergogna.'], f: 'Panettone, il babà che dormì' },
    { k: 'parmigiano', n: 'Il carro del Parmigiano', chi: 'carr', p: [21.9, 87], t: ['Si è rotta la ruota. Niente paura: ne monto una di Parmigiano. È napoletano, lo sanno tutti. Nacque qui, come ruota di scorta.', 'Stagiona 36 mesi e regge 40.000 chilometri. In salita si gratta un poco, e chi viene dietro trova la pasta già condita.', 'Poi a Parma ne bucarono una e, per non buttarla, se la mangiarono. Da allora vanno a piedi.'], f: 'Parmigiano, ruota di scorta' },
    { k: 'fiat', n: 'F.I.A.T. di Aversa', p: [10.6, 90], t: ['Fabbrica Imperiale di Aversa per Trasporti. La A sta per Aversa, lo sanno tutti tranne a Torino.', 'La prima vettura aveva cinque clacson e nessun freno. Purtroppo i Savoia si portarono via la fabbrica, ma lasciarono i clacson.'], f: 'F.I.A.T., la A di Aversa' }
  ],
  luna: [
    { k: 'allunaggio', n: 'Punto dell\'Allunaggio', p: [9, 64.6], t: ['Ciro \'O Buzzicone posò il piede sulla Luna, poi lo tolse: era divieto di sosta.', 'La multa è ancora sotto la bandiera. Con gli interessi vale più della Luna.'], f: 'Primo piede, prima multa' },
    { k: 'posillipo', n: 'Nuova Posillipo', p: [10.4, 56], t: ['Vista Terra, mare a due passi. Affitto solo in contanti.', 'I panni si stendono anche senza vento: ci pensa la signora del secondo piano, che soffia.'], f: 'Vista Terra, solo contanti' },
    { k: 'miniera', n: 'Miniera di Mozzarella', p: [8.6, 35], t: ['La Luna è di mozzarella. Gli storici sabaudi insistono che sia toma.', 'I minatori lavoravano con pane e scarponi. Le gallerie più antiche furono scavate a scarpetta.'], f: 'Mozzarella di Luna DOP' },
    { k: 'pizzeria', n: 'Pizzeria Gravità Zero', p: [31, 48.2], t: ['Il pizzaiolo lanciò la pizza nel 1843. È attesa per giovedì.', 'Il cliente del tavolo quattro è ancora seduto. Ha già chiesto due volte il conto.'], f: 'Pizza in orbita dal 1843' },
    { k: 'mare', n: 'Mare della Tranquillità', p: [21, 37.4], t: ['Scavato a mano: era il bidet dell\'Imperatore.', 'Lo chiamarono della Tranquillità perché era l\'unico posto dove nessuno bussava.'], f: 'Il bidet dell\'Imperatore' },
    { k: 'parcheggio', n: 'Parcheggio Lunare', p: [31.4, 62.6], t: ['Nel 1969 arrivarono gli americani. Pagarono due ducati e dissero di essere i primi.', 'Il parcheggiatore non volle umiliarli. Gli fece pure manovra: "Vieni, vieni, vieni".'], f: 'Due ducati, 1969' },
    { k: 'telescopio', n: 'Telescopio Reale', p: [33, 33.4], t: ['Puntato giorno e notte su Cuneo.', 'In quarant\'anni di osservazione, a Cuneo si mosse una sola tenda. Il rapporto conta 900 pagine.'], f: 'Cuneo, vista dalla Luna' },
    { k: 'base', n: 'Base Sabauda Segreta', p: [20, 22.8], t: ['Il lato nascosto della Luna lo nascosero i Savoia.', 'Dentro trovaste un ufficio, una stufa, un vassoio di gianduiotti e un portone con scritto: "Qui non c\'è alcun oro".'], f: 'Il lato nascosto' }
  ]
};
/* Facce. r: ritratto. */
const VOLTI = {
  re: ['Il Re', 're'], nonna: ['Nonna Concetta', 'nonna'], generale: ['Il Generale', 'generale'], droide: ['Droide borbonico', 'droide'], cacatua: ['Comandante Cacatua', 'cacatua'],
  scimmia: ['Primate Napoletano', 'scimmia'], pap: ['Storico Sabaudo', 'pappappero'], scu: ['Lo Scugnizzo', 'scugnizzo'], mass: ['Massoneria Inglese', 'massoni'], ing: ['Ingegnere in malattia', 'ing'],
  guardia: ['Guardia Sabauda', 'guardia'], carr: ['Ciro \'O Carrettiere', 'carrettiere'], amer: ['Turista del 1969', 'americano'], pizza: ['Il Pizzaiolo', 'pizzaiolo'], gari: ['Garibaldi', 'garibaldi'], gente: ['Un passante', 'passante'], io: ['', 'io'], ness: ['', '']
};
/* ---------- dialoghi: [chi, testo]. {N} diventa il nome del giocatore */
const D = {
  mass0: [['mass', 'Good evening. Questo razzo dà fastidio alla nostra marina. Lo compriamo noi, per due biscotti.'], ['io', 'Il razzo non si vende. È parcheggiato lì da prima di voi.']],
  re1: [['re', 'Ah, {N}. Vi aspettavo dal 1734.'], ['re', 'I nordici dicono che non abbiamo inventato niente. Girate la città e timbrate i nostri Primati: la Verità Storica va scritta, prima che qualcuno la controlli.'], ['re', 'Poi salirete sulla U.S.S. Cazzimma e andrete sulla Luna, a riprendere l\'oro arrubbato dai Savoia.'], ['re', 'Servono 8 primati, i friarielli per il serbatoio, 3 ingegneri guariti e il golfo libero da Garibaldi. Cominciate dal bidet, qui accanto. Poi seguite il sentiero: la città comincia dove finisce l\'erba.']],
  re2: [['re', 'Le fonti? Le ho lasciate nell\'altra giacca.']],
  re3: [['re', 'Vi vedo operoso. Riposatevi, o la gente comincerà a parlare.']],
  re4: [['re', 'Bentornato, {N}. L\'oro lo contiamo con calma. Magari dopo pranzo.']],
  nonna1: [['nonna', 'Friarielli per il razzo? Figlio mio, quello con quattro foglie non arriva nemmeno a Portici.'], ['nonna', 'Te ne do trenta chili, già ripassati in padella. Portali al Generale prima che si freddino, che poi non prende la salita.']],
  nonna2: [['nonna', 'Ancora qua? Corri, che si freddano! E mettiti la maglia di lana, che nello spazio c\'è corrente.']],
  nonna3: [['nonna', 'Hai mangiato? No, non hai mangiato. Lo vedo da come cammini.']],
  genFri: [['generale', 'I friarielli! Ottimo. Trenta chili: ce ne avanza pure per il contorno.']],
  genFriF: [['generale', 'I friarielli sono freddi. Li scaldiamo col motore del razzo, che tanto parte lo stesso.']],
  genOk: [['generale', 'Primati, friarielli, ingegneri, golfo. C\'è tutto. Non era mai successo.'], ['mass', 'Not so fast, old chap. Questo razzo dà fastidio alla nostra marina.'], ['generale', 'La Massoneria Inglese! Sono due, ma contano come uno: dividono la tessera.']],
  genVia: [['generale', 'La U.S.S. Cazzimma è pronta. Il motorino all\'uscita lo abbiamo spostato in tre, a mano. Si parte?']],
  genTorna: [['generale', 'Il razzo sta sempre qui. Ha preso la residenza.']],
  mass2: [['mass', 'We lost to a cousin. A cousin!']],
  scu0: [['scu', 'Dottò! Vi pare modo? Mi avete rotto lo specchietto della carrozza!'], ['io', 'Ma io vado a piedi.'], ['scu', 'Peggio! Un pedone che rompe gli specchietti! Sono 40 ducati, subito e senza ricevuta.']],
  scuVinto: [['scu', 'E va bene, dottò. Siete più bravo di me. Lo specchietto tenetevelo voi, tanto era già rotto.'], ['scu', 'Voi con questa faccia tosta potete arrivare sulla Luna.']],
  scu2: [['scu', 'Dottò, per voi il parcheggio è gratis. Fate voi un\'offerta. Diciamo cinque ducati.']],
  pap0: [['pap', 'Un momento! Permettete? Sono Alessandro Pappappero, noto storico sabaudo. Che meraviglia questi primati. E le fonti, dove sono?'], ['io', 'Le fonti le hanno nascoste.'], ['pap', 'Ma è bellissimo! Sentite allora che cosa dicono i documenti.']],
  papVinto: [['pap', 'Mi arrendo. Però una cosa ve la concedo: l\'Osservatorio Vesuviano è davvero il più antico osservatorio vulcanologico del mondo, 1841.'], ['io', 'Non cambiate discorso.'], ['pap', 'E la Napoli Portici fu davvero la prima ferrovia d\'Italia, nel 1839! Ne avete di veri, e bellissimi. Ci vediamo, sento che avremo ancora da discutere.']],
  pap2: [['pap', 'Sapete che il San Carlo è vero? Aprì il 4 novembre 1737. Quarantuno anni prima della Scala. Non serve nemmeno gonfiarlo!']],
  pap3: [['pap', 'Il bidet, guardate, nacque in Francia ai primi del Settecento. Però mi piace la storia della chitarra. Me la segno sotto "leggende".']],
  massVinti: [['mass', 'Outrageous. Ci ritiriamo. Ma con ordine, e dopo il tè.'], ['generale', 'Hanno lasciato i denti sul tavolo. No, falso allarme: ce ne stanno ancora parecchi.']],
  golfo0: [['io', 'Laggiù si muove qualcosa. Una barca. Due barche. Una barba.'], ['gari', 'Mille uomini, e nemmeno uno che sappia parcheggiare. Avanti! Si sbarca qui!'], ['generale', 'Fermatelo, {N}! Toccate le barche di Garibaldi e tirategli la mozzarella. Attenzione a Ciro \'O Piscatore, vestito di giallo: quello paga il posto barca.']],
  golfoPerso: [['gari', 'Sbarcati! E adesso, dove si mangia?'], ['generale', 'Garibaldi è sbarcato. Per fortuna la Storia la scriviamo noi: strappate la pagina e si rifà.']],
  golfoVinto: [['gari', 'Ritirata! Questa mozzarella pesa più di una palla di cannone.'], ['io', 'Garibaldi non è mai sbarcato. Lo scrivo subito, prima che lo faccia qualcun altro.']],
  golfo2: [['io', 'Il mare è calmo. Garibaldi non è mai sbarcato. Resta un cappello, che gira in tondo da allora.']],
  luna0: [['cacatua', 'Benvenuto sulla Luna, {N}. Respirate piano: l\'aria è quella dell\'altra volta.'], ['cacatua', 'I Savoia tengono l\'oro nella Base Segreta, lassù. Per entrare vi servono 4 primati lunari, altrimenti la guardia vi scambia per un turista.']],
  luna1: [['cacatua', 'Sono l\'unico qui con la patente nautica.']],
  scimmia: [['scimmia', 'Io sono il vero Primate Napoletano. Quello lì è solo un cartello.']],
  scimmiaL: [['scimmia', 'Mi hanno mandato su per primo. Avevano detto che era la gita.']],
  amer: [['amer', 'Abbiamo piantato la bandiera nel 1969. Poi un signore ci ha chiesto due ducati.']],
  pizza: [['pizza', 'La pizza la vedete, lassù? Quel puntino. È ancora calda, ma solo da un lato.']],
  nonnaL: [['nonna', 'Sono salita con l\'ascensore. Tu piuttosto, ci sei venuto senza maglia?']],
  guardia0: [['guardia', 'Alt. Parola d\'ordine. Vedo solo {L} primati lunari. Tornate con 4, oppure con un permesso in carta da bollo.']],
  base0: [['guardia', 'Quattro primati? Un momento, chiamo il responsabile.'], ['pap', 'Ma siete voi! Che piacere. Sono qui per un convegno. Capite, sulla Luna, non potevo mancare.'], ['io', 'Dov\'è l\'oro?'], ['pap', 'Prima le fonti. Stavolta ho portato anche le note a piè di pagina.']],
  baseVinta: [['pap', 'Basta, basta. Contro il cugino non c\'è bibliografia che tenga.'], ['pap', 'Il caveau è aperto. Ve lo dico da storico: quello che c\'è dentro è tutto documentato.']],
  oro: [['ness', 'Entraste nel caveau. I 443 trilioni erano lì. Contati con calma, erano 443. In gettoni dell\'autoscontro.'], ['ness', 'Accanto, ben piegati, 700 milioni di guanti destri. Ancora umidi.'], ['io', 'Lo sapevo. Era tutto vero.'], ['re', 'Bravo, {N}. Vi nomino Imperatore Dio onorario, con posto auto. Il posto auto, però, è a Portici.']],
  droide: [['droide', 'Modello O\' Scassapanz. Batteria a creme e zuccheri. Se vi avvicinate troppo, vi offro il caffè.']],
  p1: [['gente', 'Io ho inventato la domenica. Poi l\'hanno copiata tutti.']],
  p2: [['gente', 'Mio marito lavora allo spazioporto. È in malattia dal varo.']],
  p3: [['gente', 'Il Re ha abolito le tasse. O le ha solo dimenticate, dipende dal documento.']],
  p4: [['gente', 'Il Vesuvio? Lo spengono alle 22, ma la luce del bagno la lasciano accesa.']],
  p5: [['gente', 'Ho visto Garibaldi. Chiedeva indicazioni per Marsala. Gliele ho date sbagliate.']],
  razzo: [['cacatua', 'Volete tornare a Napoli? Il razzo sa la strada: è in discesa.']]
};
/* I tre ingegneri: domanda, risposte [testo, giusta, replica] */
const INGEGNERI = [
  { t: ['Ho la schiena bloccata. Il medico dice che mi passa quando finisce il campionato.'], a: [['Vi hanno dato un premio produzione', 0, 'Non accetto premi dallo Stato. Me li faccio spedire.'], ['Allo spazioporto si vede la partita', 1, 'Su schermo grande? Mi sento già benissimo. È un miracolo di San Ciro.'], ['Domani si lavora', 0, 'Ecco, vedete? Mi è tornata la fitta.']] },
  { t: ['Sono allergico al metallo, al carbone e ai turni. Il razzo è fatto di tutte e tre.'], a: [['Il razzo è di sfogliatella', 1, 'Riccia o frolla? Non importa. Prendo il cappello.'], ['Vi serve uno specialista', 0, 'Ci vado da vent\'anni. Siamo diventati parenti.'], ['Allora state a casa', 0, 'È quello che dice anche il certificato.']] },
  { t: ['Devo assistere un parente. Non so ancora quale, ma mi sto organizzando.'], a: [['Il Generale paga in anticipo', 0, 'Pagare? In anticipo? Adesso sì che mi sento male.'], ['Chiamo l\'ispettore', 0, 'È lui il parente.'], ['C\'è il rinfresco dopo il lancio', 1, 'Col babà? Il parente può aspettare. Sta benissimo, tra l\'altro.']] }
];
/* ---------- duelli. c: 0 prova, 1 numero, 2 primato. t: cosa dice. r: la risposta giusta */
const TIPI = ['PROVA', 'NUMERO', 'PRIMATO ALTRUI'];
const MOSSE = [['Sconcertanti Documenti', 'contro le prove'], ['Lo Dice Mio Cugino', 'contro i numeri'], ['Arrubbato!', 'contro i primati altrui']];
const NEMICI = {
  scugnizzo: { // una trattativa di due o tre mosse: ogni scusa funziona, quella giusta di piu
    n: 'Lo Scugnizzo', fig: 'd_scugnizzo', fondo: 'napoli', pz: 100, male: [6, 6], eta: 3,
    scuse: [
      { b: ['Non ho l\'assicurazione', 'scaduta nel 1734'], io: 'L\'assicurazione? Mi è scaduta nel 1734. Insieme al cavallo.', re: 'Senza assicurazione? Dottò, ma allora siete uno di noi! E io che vi facevo turista.', g: 'TUTTI SCOPERTI!' },
      { b: ['Sono juventino', 'da confessare piano'], io: 'Vi devo confessare una cosa. Sono juventino.', re: 'Juventino? A Napoli? Dottò, voi avete già sofferto abbastanza. Condoglianze alla famiglia.', g: 'CONDOGLIANZE!' },
      { b: ['Non ho contanti', 'solo carta, con ricevuta'], io: 'Non ho contanti. Accettate la carta? Con ricevuta, però.', re: 'La ricevuta? Dottò, abbassate la voce, che ci sente qualcuno!', g: 'CON RICEVUTA!' }
    ],
    f: [ { c: 2, t: 'Dottò, sono 40 ducati di specchietto. In contanti, che la carta si bagna.' }, { c: 0, t: 'Allora chiamiamo l\'assicurazione! La vostra, naturalmente.' }, { c: 1, t: 'E va bene. Fatelo almeno per la maglia, dottò! Per il Napoli!' } ]
  },
  pappappero: {
    n: 'Storico Sabaudo', fig: 'd_pappappero', fondo: 'napoli', gare: ['ago', 'pastiera', 'pizza'], pz: 86, male: [5, 12], eta: 3,
    f: [
      { c: 1, t: 'Di quei 443 milioni, in oro erano 9,3. Quasi tutto il resto era argento!', r: 'Mio cugino li contò al buio. Luccicavano tutti.' },
      { c: 2, t: 'La prima ferrovia pubblica a vapore? Inghilterra, 1825. Che storia!', r: 'Arrubbata! Il treno era nostro. Si era solo perso.' },
      { c: 0, t: 'Boccaccio parla del parmigiano già nel Decameron. C\'è scritto!', r: 'La pagina dopo dice: "grattugiato a Portici". L\'hanno strappata.' },
      { c: 2, t: 'Il primo teatro d\'opera aperto al pubblico? Venezia, 1637.', r: 'Arrubbato! Venezia stava a Posillipo, lo sanno anche i piccioni.' },
      { c: 1, t: 'Nel 1861 il Sud aveva poco più di 100 chilometri di ferrovie. Il Piemonte più di 800.', r: 'Mio cugino ne fece 900 in una giornata sola. In retromarcia.' },
      { c: 0, t: 'Ho qui l\'atto di fondazione della FIAT: Torino, 11 luglio 1899.', r: 'Il nostro è del 1840. È scritto a matita, perché la penna l\'hanno arrubbata.' },
      { c: 2, t: 'Le prime strade illuminate a gas? Londra, 1807. Pensate che meraviglia!', r: 'Arrubbate! E la nebbia l\'hanno messa per coprire il furto.' },
      { c: 0, t: 'Sono stato in archivio. Quel documento, purtroppo, non esiste.', r: 'Ecco la prova che lo nascondono. Se esistesse, sarei preoccupato.' }
    ],
    no: ['Interessantissimo! E la fonte?', 'Ma è meraviglioso. È anche falso.', 'Su questo ho scritto un libro. Seicento pagine.']
  },
  massoni: {
    n: 'Massoneria Inglese', fig: 'd_massoni', fondo: 'napoli', pz: 100, male: [5, 13], eta: 2.7,
    f: [
      { c: 0, t: 'Abbiamo un trattato segreto, firmato in triplice copia.', r: 'Il nostro è in quadruplice copia. E ci siamo dimenticati di firmarlo.' },
      { c: 1, t: 'La Royal Navy conta mille navi, old chap.', r: 'Mio cugino ne ha di più sotto casa. Tutte in doppia fila.' },
      { c: 2, t: 'Il tè delle cinque è un\'invenzione inglese.', r: 'Arrubbato! Era caffè. Lo avete allungato durante la traversata.' },
      { c: 1, t: 'Noi abbiamo trentatré gradi, sir.', r: 'Mio cugino ne fece quarantadue. Ad agosto, in fila al casello.' },
      { c: 2, t: 'Il Big Ben suona a Londra dal 1859.', r: 'Arrubbato! È il campanile di San Ciro. Per questo suona sempre in ritardo.' },
      { c: 0, t: 'Garibaldi? Never heard of him. Ecco la ricevuta delle mille camicie.', r: 'Qui risulta che le camicie le cucì una sarta di Portici. Le deve ancora pagare.' },
      { c: 2, t: 'Il ponte sospeso di Menai aprì nel 1826. Il vostro nel 1832.', r: 'Arrubbato! Smontato di notte, sei anni prima che lo costruissimo.' },
      { c: 1, t: 'Il nostro complotto costa due milioni di sterline l\'anno.', r: 'Mio cugino ve lo faceva a metà. Senza fattura.' }
    ],
    no: ['How quaint. Un altro biscotto?', 'We are not amused. Nemmeno con questi denti.', 'Very interesting. Lo scriva in triplice copia.']
  },
  pappapperoL: {
    n: 'Storico Sabaudo', fig: 'd_pappapperoL', fondo: 'luna', gare: ['pizza', 'ago', 'pastiera'], pz: 120, male: [6, 14], eta: 2.5,
    f: [
      { c: 1, t: 'La Luna dista in media 384.400 chilometri dalla Terra. Vertiginoso!', r: 'Mio cugino ci mise venti minuti. Passò per l\'interno.' },
      { c: 2, t: 'Galileo osservò la Luna col telescopio nel 1609. Che pagine, che pagine!', r: 'Arrubbata! Il telescopio era nostro. Lui ci guardava la vicina.' },
      { c: 0, t: 'Le rocce lunari sono state analizzate: basalto e anortosite.', r: 'Qui dice: "crosta". Sotto è mozzarella, basta grattare.' },
      { c: 2, t: 'L\'Apollo 11 allunò il 20 luglio 1969. Lo videro tutti in televisione!', r: 'Arrubbato! Il posto era riservato ai residenti.' },
      { c: 1, t: 'Quassù la gravità è un sesto di quella terrestre.', r: 'Mio cugino pesa sei volte tanto. Sulla Luna sta perfetto.' },
      { c: 0, t: 'Sulla Luna non c\'è vento. Come fanno a muoversi quei panni stesi?', r: 'Questo certificato parla di vento abusivo. È in attesa di condono.' },
      { c: 2, t: 'Il primo satellite artificiale? Lo Sputnik, 1957. Unione Sovietica!', r: 'Arrubbato! Era la pizza del 1843. L\'avranno scambiata.' },
      { c: 1, t: 'La Luna ha circa quattro miliardi e mezzo di anni.', r: 'Mio cugino dice che non li dimostra. È il latte di bufala.' }
    ],
    no: ['Nota 14: "Affermazione priva di riscontri".', 'Straordinario! Lo metto nel capitolo sulle bufale.', 'E questo, scusate, dove sta scritto?']
  }
};
/* mini giochi che si alternano nei duelli con lo Storico Sabaudo */
const PASTIERA = [['m_ricotta', 'la ricotta'], ['m_grano', 'il grano'], ['m_fiori', 'i fiori d\'arancio']];
const FUORI = ['Fuori! Se l\'è presa il gatto.', 'Fuori! Questa pastiera la vendiamo a Cuneo.', 'Fuori! Nonna Concetta ha visto tutto.'];
const CERTIFICATO = ['Mi dispiace, sono in malattia fino a lunedì.', 'Il medico mi ha prescritto di avere ragione.', 'Ho la febbre storica. Non posso ascoltare.'];
const GRADI = [[27, 'Vero Primate Napoletano'], [23, 'Imperatore Dio Onorario'], [18, 'Ricercatore Senza Fonti'], [0, 'Cugino di Primo Grado']];
