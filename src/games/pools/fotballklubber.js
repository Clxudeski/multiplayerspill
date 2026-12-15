'use strict';

/**
 * Fotballklubber: alle klubbene i de 25 beste ligaene på UEFA-rankingen (England–Israel),
 * Eliteserien og OBOS-ligaen, pluss nylig nedrykkede klubber og kjente klubber fra resten av verden.
 * Norske klubber står lavere i nivå enn utenlandske på samme nivå, fordi vi er norske.
 */
module.exports = {
  id: 'fotballklubber',
  name: 'Fotballklubber',
  emoji: '⚽',
  // Ord som ofte står foran/bak klubbnavn. Svar uten dem godtas også (f.eks. «Paderborn»).
  strip: [
    'fc', 'sc', 'if', 'ik', 'fk', 'sk', 'bk', 'cf', 'ac', 'afc', 'ssc', 'sv', 'vfb', 'vfl', 'tsg', 'rb', 'as', 'cd', 'ud',
    'rc', 'ff', 'il', 'ifk', 'aif', 'nk', 'hnk', 'gnk', 'ks', 'gks', 'mks', 'kks', 'tsv', 'ca', 'sd', 'rcd', 'osc', 'ogc',
    'krc', 'kv', 'kaa', 'rsc', 'rfc', 'sl', 'cp', 'aek', 'pfc', 'ofk', 'ss', 'us', 'acf',
    'idrettslag', 'idrettsforening', 'fotballklubb', 'fotball', 'club', 'football', 'calcio', 'de', 'the',
    '1', '04', '05', '07', '08', '09', '96', '1846', '1860', '1899', '1900', '1905', '1907', '1909', '1910', '1913', '1925', '1961', '1991',
  ],
  tiers: {
    10: [
      // Verdens største klubber
      'Real Madrid', 'Barcelona|barca|barça', 'Manchester United|man united|man utd|manchester utd', 'Manchester City|man city',
      'Liverpool', 'Chelsea', 'Arsenal', 'Tottenham|spurs|tottenham hotspur', 'Bayern München|bayern munchen|bayern munich|bayern',
      'Borussia Dortmund|dortmund|bvb', 'Juventus|juve', 'AC Milan|milan', 'Inter|inter milan|internazionale|inter milano',
      'Paris Saint-Germain|psg|paris sg|paris saint germain', 'Ajax|ajax amsterdam', 'Atlético Madrid|atletico madrid|atletico|atleti',
      'Benfica|sl benfica', 'FC Porto|porto', 'Napoli', 'Celtic', 'Rangers', 'Newcastle United|newcastle', 'Aston Villa|villa',
      'West Ham United|west ham', 'Everton', 'Leicester City|leicester', 'Leeds United|leeds',
      // Norske storklubber
      'Rosenborg|rbk', 'Molde', 'Bodø/Glimt|bodo glimt|glimt|bodø glimt', 'Brann|sk brann', 'Vålerenga|valerenga|vif',
      'Lillestrøm|lillestrom|lsk', 'Viking', 'Tromsø|tromso|til', 'Odd|odds bk', 'Strømsgodset|stromsgodset|godset',
    ],
    50: [
      // England
      'Brighton|brighton & hove albion|brighton and hove albion', 'Fulham', 'Crystal Palace|palace', 'Wolverhampton|wolves|wolverhampton wanderers',
      'Nottingham Forest|forest|nottm forest', 'Brentford', 'Bournemouth|afc bournemouth', 'Southampton|saints', 'Sunderland', 'Burnley',
      'Ipswich Town|ipswich', 'Sheffield United|sheffield utd', 'Luton Town|luton', 'Watford', 'Norwich City|norwich', 'Wrexham',
      'Middlesbrough|boro', 'Stoke City|stoke', 'West Bromwich Albion|west brom|wba', 'Sheffield Wednesday', 'Derby County|derby',
      'Blackburn Rovers|blackburn', 'Swansea City|swansea', 'Cardiff City|cardiff', 'Birmingham City|birmingham', 'Portsmouth',
      // Spania
      'Sevilla', 'Valencia', 'Villarreal', 'Real Sociedad|la real', 'Athletic Bilbao|athletic club|bilbao', 'Real Betis|betis',
      'Celta Vigo|celta|rc celta', 'Espanyol|rcd espanyol', 'Getafe', 'Girona', 'Osasuna|ca osasuna', 'Mallorca|rcd mallorca',
      'Rayo Vallecano|rayo', 'Deportivo La Coruña|deportivo|depor|deportivo la coruna', 'Málaga|malaga', 'Real Zaragoza|zaragoza',
      'Las Palmas|ud las palmas', 'Granada', 'Cádiz|cadiz', 'Real Valladolid|valladolid',
      // Italia
      'Roma|as roma', 'Lazio|ss lazio', 'Atalanta', 'Fiorentina', 'Torino', 'Bologna', 'Udinese', 'Genoa', 'Sampdoria',
      'Parma', 'Hellas Verona|verona', 'Cagliari', 'Sassuolo', 'Lecce', 'Como|como 1907', 'Palermo', 'Empoli', 'Monza', 'Venezia',
      // Tyskland
      'Bayer Leverkusen|leverkusen|bayer 04', 'RB Leipzig|leipzig', 'Schalke 04|schalke', 'Werder Bremen|bremen|werder',
      'Hamburger SV|hamburg|hsv', 'Eintracht Frankfurt|frankfurt|eintracht', 'VfB Stuttgart|stuttgart', 'VfL Wolfsburg|wolfsburg',
      'Borussia Mönchengladbach|monchengladbach|mönchengladbach|gladbach|bmg', '1. FC Köln|koln|köln|cologne|fc koln',
      'Union Berlin|1. fc union berlin', 'SC Freiburg|freiburg', 'Hertha BSC|hertha|hertha berlin', 'St. Pauli|st pauli|sankt pauli',
      'Hoffenheim|tsg hoffenheim', 'Mainz 05|mainz', '1. FC Kaiserslautern|kaiserslautern', '1. FC Nürnberg|nurnberg|nürnberg|nuremberg',
      // Frankrike
      'Olympique Marseille|marseille|om', 'Olympique Lyon|lyon|ol|olympique lyonnais', 'AS Monaco|monaco', 'Lille|losc|lille osc',
      'Stade Rennais|rennes', 'OGC Nice|nice', 'RC Lens|lens', 'Bordeaux|girondins de bordeaux', 'Saint-Étienne|saint etienne|st etienne|asse',
      'Nantes|fc nantes', 'Strasbourg|rc strasbourg', 'Montpellier', 'Toulouse',
      // Portugal, Nederland, Belgia, Tyrkia, Hellas
      'Sporting CP|sporting|sporting lisboa|sporting lisbon', 'SC Braga|braga|sporting braga', 'PSV Eindhoven|psv', 'Feyenoord', 'AZ Alkmaar|az',
      'FC Twente|twente', 'Club Brugge|brugge|club bruges', 'Anderlecht|rsc anderlecht', 'Standard Liège|standard liege|standard',
      'Galatasaray', 'Fenerbahçe|fenerbahce', 'Beşiktaş|besiktas', 'Trabzonspor', 'Olympiakos|olympiacos', 'Panathinaikos',
      'AEK Athen|aek athens|aek athen fc', 'PAOK|paok saloniki|paok thessaloniki',
      // Øst-Europa og Skottland
      'Shakhtar Donetsk|shakhtar', 'Dynamo Kyiv|dynamo kiev|dinamo kiev', 'Red Bull Salzburg|salzburg|rb salzburg', 'Rapid Wien|rapid vienna',
      'Dinamo Zagreb|gnk dinamo', 'Hajduk Split|hajduk', 'Crvena Zvezda|red star belgrade|red star|crvena zvezda beograd', 'Partizan|partizan beograd',
      'Slavia Praha|slavia prague|slavia', 'Sparta Praha|sparta prague|ac sparta', 'Ferencváros|ferencvaros|fradi', 'Legia Warszawa|legia warsaw|legia',
      'Aberdeen', 'Heart of Midlothian|hearts', 'Hibernian|hibs', 'FC Basel|basel', 'Young Boys|bsc young boys|yb',
      // Skandinavia
      'Malmö FF|malmo ff|malmö|malmo', 'AIK', 'Djurgården|djurgarden|dif', 'Hammarby', 'IFK Göteborg|goteborg|göteborg|blåvitt',
      'FC København|kobenhavn|fc copenhagen|fck|københavn', 'Brøndby|brondby', 'FC Midtjylland|midtjylland|fcm',
      // Norge: Eliteserien og OBOS-ligaen
      'Sarpsborg 08|sarpsborg', 'Fredrikstad|fff', 'Haugesund|fk haugesund', 'Sandefjord', 'HamKam|hamarkameratene|ham-kam',
      'KFUM Oslo|kfum', 'Kristiansund|kbk', 'Bryne', 'Start|ik start', 'Aalesund|aafk|ålesund|aalesunds fk', 'Stabæk|stabaek',
      'Sogndal', 'Lyn|lyn oslo|fk lyn', 'Kongsvinger|kil', 'Mjøndalen|mjondalen|mif', 'Jerv|fk jerv', 'Ranheim', 'Raufoss',
      'Moss|moss fk', 'Hødd|hodd|il hødd', 'Åsane|asane', 'Egersund|egersunds ik', 'Skeid', 'Sandnes Ulf|ulf|sandnes',
      // Resten av verden
      'Boca Juniors|boca', 'River Plate|river', 'Flamengo', 'Santos', 'Palmeiras', 'Corinthians', 'São Paulo|sao paulo',
      'Inter Miami', 'LA Galaxy|los angeles galaxy|galaxy', 'Al-Nassr|al nassr', 'Al-Hilal|al hilal', 'Al-Ittihad|al ittihad',
    ],
    75: [
      // England (Championship m.m.)
      'Coventry City|coventry', 'Hull City|hull', 'Queens Park Rangers|qpr', 'Bristol City', 'Preston North End|preston', 'Millwall',
      'Oxford United', 'Plymouth Argyle|plymouth', 'Charlton Athletic|charlton', 'Reading', 'Bolton Wanderers|bolton', 'Wigan Athletic|wigan',
      'Huddersfield Town|huddersfield', 'Barnsley', 'Rotherham United|rotherham', 'Blackpool', 'Bradford City|bradford', 'Peterborough United|peterborough',
      'MK Dons|milton keynes dons', 'Crawley Town|crawley', 'Leyton Orient', 'Stockport County|stockport', 'Wycombe Wanderers|wycombe',
      'Lincoln City|lincoln', 'Exeter City|exeter', 'Cambridge United', 'Notts County', 'Port Vale', 'Doncaster Rovers|doncaster', 'Salford City|salford',
      'AFC Wimbledon|wimbledon', 'Bristol Rovers', 'Shrewsbury Town|shrewsbury', 'Burton Albion|burton', 'Northampton Town|northampton',
      // Spania
      'Alavés|alaves|deportivo alaves', 'Elche', 'Levante', 'Real Oviedo|oviedo', 'Leganés|leganes', 'Almería|almeria', 'Racing Santander|racing',
      'Sporting Gijón|sporting gijon|gijon', 'Eibar', 'Huesca', 'Tenerife', 'Albacete', 'Burgos', 'Mirandés|mirandes', 'Córdoba|cordoba',
      'Castellón|castellon', 'Andorra|fc andorra', 'Racing Ferrol|ferrol', 'Cultural Leonesa',
      // Italia
      'Cremonese', 'Pisa', 'Salernitana', 'Frosinone', 'Spezia', 'Bari', 'Brescia', 'Cittadella', 'Südtirol|sudtirol', 'Modena',
      'Catanzaro', 'Reggiana', 'Cesena', 'Carrarese', 'Juve Stabia', 'Ternana', 'Ascoli', 'Perugia', 'Benevento', 'Crotone',
      // Tyskland
      'Augsburg|fc augsburg', '1. FC Heidenheim|heidenheim', 'Holstein Kiel|kiel', 'VfL Bochum|bochum', 'Darmstadt 98|darmstadt',
      'Fortuna Düsseldorf|dusseldorf|düsseldorf|fortuna', 'Hannover 96|hannover', 'Karlsruher SC|karlsruhe|ksc', 'Greuther Fürth|furth|fürth',
      '1. FC Magdeburg|magdeburg', 'Eintracht Braunschweig|braunschweig', 'Arminia Bielefeld|bielefeld|arminia', 'Hansa Rostock|rostock',
      'Dynamo Dresden|dresden', 'Preußen Münster|preussen munster|munster', 'Elversberg|sv elversberg', 'SSV Ulm|ulm', '1860 München|1860 munchen|1860 munich',
      'Erzgebirge Aue|aue',
      // Frankrike
      'Angers', 'AJ Auxerre|auxerre', 'Stade Brestois|brest', 'Le Havre|havre', 'Lorient|fc lorient', 'FC Metz|metz', 'Paris FC',
      'Stade de Reims|reims', 'Clermont Foot|clermont', 'Troyes|estac', 'AC Ajaccio|ajaccio', 'Guingamp|en avant guingamp', 'Caen|sm caen',
      'Bastia|sc bastia', 'Sochaux', 'Amiens', 'Grenoble', 'Dunkerque', 'Red Star Paris|red star fc', 'Laval', 'Pau',
      // Portugal
      'Vitória Guimarães|vitoria guimaraes|guimaraes', 'Famalicão|famalicao', 'Gil Vicente', 'Moreirense', 'Rio Ave', 'Estoril|estoril praia',
      'Arouca', 'Casa Pia', 'Estrela da Amadora|estrela amadora', 'CD Nacional|nacional madeira', 'Santa Clara', 'Tondela', 'AVS|avs futebol',
      'Alverca', 'Boavista', 'Farense', 'Vizela', 'Chaves|gd chaves', 'Portimonense', 'Marítimo|maritimo', 'Belenenses', 'Paços de Ferreira|pacos de ferreira',
      // Belgia
      'Royal Antwerp|antwerp', 'Cercle Brugge|cercle', 'Charleroi|sporting charleroi', 'Dender|fcv dender', 'KRC Genk|genk', 'KAA Gent|gent|ghent',
      'La Louvière|la louviere', 'KV Mechelen|mechelen', 'OH Leuven|leuven|oud-heverlee leuven', 'Sint-Truiden|sint truiden|stvv',
      'Union Saint-Gilloise|union sg|union saint gilloise|usg', 'Westerlo', 'Zulte Waregem|zulte', 'KV Kortrijk|kortrijk', 'Beerschot', 'Eupen|kas eupen',
      'RWD Molenbeek|rwdm',
      // Nederland
      'Excelsior|excelsior rotterdam', 'Fortuna Sittard|sittard', 'FC Groningen|groningen', 'SC Heerenveen|heerenveen', 'Heracles Almelo|heracles',
      'NAC Breda|nac', 'NEC Nijmegen|nec', 'PEC Zwolle|zwolle', 'Sparta Rotterdam', 'Telstar', 'FC Utrecht|utrecht', 'FC Volendam|volendam',
      'Willem II', 'RKC Waalwijk|rkc', 'Almere City', 'Vitesse', 'ADO Den Haag|den haag|ado', 'Roda JC|roda', 'SC Cambuur|cambuur', 'De Graafschap',
      // Tyrkia
      'İstanbul Başakşehir|istanbul basaksehir|basaksehir', 'Samsunspor', 'Göztepe|goztepe', 'Eyüpspor|eyupspor', 'Kasımpaşa|kasimpasa', 'Kocaelispor',
      'Konyaspor', 'Alanyaspor', 'Antalyaspor', 'Gaziantep FK|gaziantep', 'Kayserispor', 'Çaykur Rizespor|rizespor', 'Gençlerbirliği|genclerbirligi',
      'Fatih Karagümrük|karagumruk|fatih karagumruk', 'Sivasspor', 'Hatayspor', 'Adana Demirspor', 'Bodrum FK|bodrumspor', 'Ankaragücü|ankaragucu',
      'Pendikspor', 'Bursaspor', 'Giresunspor',
      // Hellas
      'Aris Thessaloniki|aris', 'Asteras Tripolis|asteras', 'Atromitos', 'Kifisia', 'Levadiakos', 'OFI Kreta|ofi|ofi crete', 'Panetolikos',
      'Panserraikos', 'Volos|volos nfc', 'AEL Larissa|larissa', 'Lamia|pas lamia', 'Athens Kallithea|kallithea', 'Ergotelis', 'Xanthi',
      // Tsjekkia
      'Viktoria Plzeň|viktoria plzen|plzen', 'Baník Ostrava|banik ostrava|ostrava', 'Jablonec', 'Mladá Boleslav|mlada boleslav', 'Slovácko|slovacko',
      'Sigma Olomouc|olomouc', 'Bohemians 1905|bohemians praha', 'Hradec Králové|hradec kralove', 'Teplice', 'Pardubice', 'Zlín|zlin',
      'Slovan Liberec|liberec', 'Karviná|karvina', 'Dukla Praha|dukla prague|dukla', 'České Budějovice|ceske budejovice',
      // Polen
      'Lech Poznań|lech poznan|lech', 'Raków Częstochowa|rakow czestochowa|rakow', 'Jagiellonia Białystok|jagiellonia bialystok|jagiellonia',
      'Pogoń Szczecin|pogon szczecin|pogon', 'Górnik Zabrze|gornik zabrze', 'Cracovia', 'Wisła Płock|wisla plock', 'Widzew Łódź|widzew lodz|widzew',
      'GKS Katowice|katowice', 'Zagłębie Lubin|zaglebie lubin', 'Piast Gliwice|piast', 'Motor Lublin', 'Lechia Gdańsk|lechia gdansk|lechia',
      'Korona Kielce|korona', 'Radomiak Radom|radomiak', 'Arka Gdynia|arka', 'Bruk-Bet Termalica|termalica nieciecza|termalica',
      'Wisła Kraków|wisla krakow', 'Śląsk Wrocław|slask wroclaw|slask', 'Stal Mielec', 'Puszcza Niepołomice|puszcza',
      // Danmark
      'Nordsjælland|nordsjaelland|fc nordsjaelland', 'AGF|aarhus|agf aarhus', 'Randers', 'Silkeborg', 'Viborg', 'OB|odense|odense boldklub',
      'Sønderjyske|sonderjyske', 'Vejle', 'FC Fredericia|fredericia', 'AaB|aalborg', 'Lyngby', 'Hvidovre', 'Esbjerg', 'AC Horsens|horsens',
      // Kypros
      'APOEL|apoel nicosia', 'Omonia|omonia nicosia', 'AEK Larnaca|aek larnaka', 'Anorthosis|anorthosis famagusta', 'Apollon Limassol|apollon',
      'AEL Limassol', 'Pafos FC|pafos|paphos', 'Aris Limassol', 'Ethnikos Achna|achna', 'Enosis Neon Paralimni|paralimni', 'Omonia Aradippou',
      'Akritas Chlorakas', 'Krasava', 'Olympiakos Nicosia', 'Karmiotissa', 'Digenis Morphou', 'Omonia 29M',
      // Sveits
      'Servette', 'FC Lugano|lugano', 'FC Luzern|luzern|lucerne', 'St. Gallen|st gallen', 'FC Zürich|zurich|zürich', 'Grasshoppers|grasshopper|gc zurich',
      'Lausanne-Sport|lausanne', 'FC Sion|sion', 'FC Thun|thun', 'Winterthur', 'Yverdon',
      // Østerrike
      'Sturm Graz|sturm', 'Austria Wien|austria vienna|fk austria wien', 'LASK|lask linz', 'Wolfsberger AC|wolfsberger|wac', 'TSV Hartberg|hartberg',
      'Blau-Weiß Linz|blau weiss linz', 'WSG Tirol|tirol', 'Grazer AK|gak', 'SV Ried|ried', 'Rheindorf Altach|altach', 'Austria Klagenfurt|klagenfurt',
      // Ungarn
      'Puskás Akadémia|puskas akademia', 'Paks|paksi fc', 'Debrecen|dvsc', 'Győri ETO|gyori eto|gyor|eto', 'MTK Budapest|mtk', 'Újpest|ujpest',
      'Zalaegerszeg|zte', 'Diósgyőr|diosgyor|dvtk', 'Kisvárda|kisvarda', 'Nyíregyháza|nyiregyhaza', 'Kazincbarcika', 'Fehérvár|fehervar|videoton|mol fehervar',
      'Kecskemét|kecskemet',
      // Skottland
      'Dundee United', 'Dundee|dundee fc', 'Motherwell', 'St Mirren', 'Kilmarnock|killie', 'Livingston', 'Falkirk', 'Ross County', 'St Johnstone',
      'Partick Thistle', 'Queen\'s Park|queens park', 'Inverness Caledonian Thistle|inverness',
      // Kroatia
      'HNK Rijeka|rijeka', 'NK Osijek|osijek', 'Lokomotiva Zagreb|lokomotiva', 'Slaven Belupo|slaven', 'NK Varaždin|varazdin|varaždin',
      'Istra 1961|istra', 'HNK Gorica|gorica', 'Vukovar 1991|vukovar', 'HNK Šibenik|sibenik|šibenik',
      // Sverige
      'BK Häcken|hacken|häcken', 'Mjällby|mjallby', 'IK Sirius|sirius', 'GAIS', 'IF Brommapojkarna|brommapojkarna|bp', 'Degerfors', 'Halmstads BK|halmstad|hbk',
      'IFK Norrköping|norrkoping|norrköping', 'IFK Värnamo|varnamo|värnamo', 'Östers IF|osters|öster|oster', 'Kalmar FF|kalmar', 'Västerås SK|vasteras|västerås',
      'Örebro SK|orebro', 'Helsingborgs IF|helsingborg|hif', 'Landskrona BoIS|landskrona', 'Varbergs BoIS|varberg',
      'Trelleborgs FF|trelleborg', 'GIF Sundsvall|sundsvall', 'Östersunds FK|ostersund|östersund', 'Jönköpings Södra|jonkoping', 'Utsiktens BK|utsikten',
      // Romania
      'FCSB|steaua|steaua bucuresti', 'CFR Cluj|cfr', 'Universitatea Craiova|craiova|u craiova', 'Rapid București|rapid bucuresti|rapid bucharest',
      'Dinamo București|dinamo bucuresti|dinamo bucharest', 'Universitatea Cluj|u cluj', 'Farul Constanța|farul constanta|farul',
      'Petrolul Ploiești|petrolul ploiesti|petrolul', 'Oțelul Galați|otelul galati|otelul', 'UTA Arad|uta', 'Hermannstadt', 'FC Botoșani|botosani',
      'Unirea Slobozia|slobozia', 'Csíkszereda|csikszereda|miercurea ciuc', 'Metaloglobus', 'FC Argeș|arges pitesti|arges',
      // Ukraina
      'Polissya Zhytomyr|polissya', 'Kryvbas Kryvyi Rih|kryvbas', 'LNZ Cherkasy|lnz', 'Oleksandriya', 'Karpaty Lviv|karpaty', 'Zorya Luhansk|zorya',
      'Kolos Kovalivka|kolos', 'Rukh Lviv|rukh', 'Veres Rivne|veres', 'Obolon Kyiv|obolon', 'Metalist 1925 Kharkiv|metalist 1925|metalist',
      'Vorskla Poltava|vorskla', 'Chornomorets Odesa|chornomorets', 'Dnipro-1', 'Epitsentr', 'Kudrivka', 'Poltava',
      // Aserbajdsjan
      'Qarabağ|qarabag|karabakh', 'Neftçi|neftci|neftchi', 'Sabah FK|sabah', 'Zirə|zira', 'Turan Tovuz|turan', 'Sumqayıt|sumqayit|sumgayit',
      'Araz-Naxçıvan|araz', 'Kəpəz|kapaz|kepez', 'Şamaxı|shamakhi', 'İmişli|imishli', 'Qəbələ|qabala|gabala', 'Karvan',
      // Israel
      'Maccabi Tel Aviv', 'Maccabi Haifa', "Hapoel Be'er Sheva|hapoel beer sheva|hapoel beersheba", 'Hapoel Tel Aviv', 'Beitar Jerusalem|beitar',
      'Hapoel Jerusalem', 'Maccabi Netanya|netanya', 'Bnei Sakhnin|sakhnin', 'Hapoel Haifa', 'Ironi Kiryat Shmona|kiryat shmona', 'MS Ashdod|ashdod',
      'Hapoel Petah Tikva|petah tikva', 'Maccabi Bnei Reineh|bnei reineh', 'Ironi Tiberias|tiberias',
      // Norge, lavere divisjoner
      'Notodden', 'Strømmen|strommen', 'Arendal', 'Tromsdalen', 'Levanger', 'Grorud', 'Kjelsås|kjelsas', 'Fløy|floy', 'Brattvåg|brattvag',
      'Vard Haugesund|vard', 'Ullern', 'Eik Tønsberg|eik tonsberg', 'Alta', 'Bærum|baerum', 'Nest-Sotra|nest sotra', 'Hønefoss|honefoss',
      'Follo', 'Ull/Kisa|ull kisa', 'Lillehammer', 'Gjøvik-Lyn|gjovik lyn', 'Steinkjer', 'Byåsen|byasen', 'Fana', 'Fyllingsdalen', 'Senja',
      'Finnsnes', 'Mjølner|mjolner', 'Ørn-Horten|orn horten', 'Florø|floro', 'Asker', 'Pors', 'Vidar', 'Stjørdals-Blink|stjordals blink',
      // Resten av verden
      'Sporting Kansas City', 'LAFC|los angeles fc', 'New York City FC|nycfc', 'New York Red Bulls|ny red bulls', 'Seattle Sounders|seattle',
      'Toronto FC', 'Atlanta United', 'Grêmio|gremio', 'Internacional|sc internacional', 'Fluminense', 'Vasco da Gama|vasco', 'Botafogo',
      'Cruzeiro', 'Atlético Mineiro|atletico mineiro', 'Racing Club', 'Independiente', 'San Lorenzo', 'Estudiantes', "Newell's Old Boys|newells",
      'Rosario Central', 'Peñarol|penarol', 'Club Nacional|nacional montevideo', 'Colo-Colo|colo colo', 'Club América|america', 'Chivas|guadalajara',
      'Tigres', 'Monterrey', 'Cruz Azul', 'Pumas', 'Al-Ahli|al ahli', 'Al Ahly', 'Zamalek', 'Kaizer Chiefs', 'Orlando Pirates', 'Mamelodi Sundowns',
      'Espérance de Tunis|esperance', 'Wydad Casablanca|wydad', 'Raja Casablanca|raja', 'Urawa Red Diamonds|urawa reds|urawa', 'Kashima Antlers|kashima',
      'Yokohama F. Marinos|yokohama marinos', 'Vissel Kobe', 'Ulsan HD|ulsan', 'Jeonbuk Hyundai Motors|jeonbuk', 'Guangzhou FC|guangzhou evergrande',
      'Melbourne Victory', 'Sydney FC', 'Al-Sadd|al sadd', 'Al-Ain|al ain', 'Zenit St. Petersburg|zenit', 'Spartak Moskva|spartak moscow|spartak',
      'CSKA Moskva|cska moscow', 'Lokomotiv Moskva|lokomotiv moscow', 'Dinamo Moskva|dynamo moscow', 'Krasnodar', 'Rubin Kazan',
      'Ludogorets', 'CSKA Sofia', 'Levski Sofia|levski', 'Maribor', 'Olimpija Ljubljana|olimpija', 'Slovan Bratislava|slovan', 'Spartak Trnava',
      'BATE Borisov|bate', 'Dinamo Minsk', 'Sheriff Tiraspol|sheriff', 'Dinamo Tbilisi', 'Astana', 'Kairat', 'Pyunik', 'Zalgiris|žalgiris',
      'Riga FC', 'RFS', 'Flora Tallinn|flora', 'HJK Helsinki|hjk', 'KuPS', 'SJK', 'Ilves', 'Víkingur Reykjavík|vikingur', 'Breiðablik|breidablik',
      'KR Reykjavík|kr', 'KÍ Klaksvík|ki klaksvik|klaksvik', 'B36 Tórshavn|b36', 'HB Tórshavn', 'Shamrock Rovers', 'Bohemians|bohemian fc',
      'Shelbourne', 'Linfield', 'Glentoran', 'The New Saints|tns', 'Red Imps|lincoln red imps', 'Dudelange|f91 dudelange', 'Valletta', 'Hamrun Spartans',
      'Tobol', 'Shkëndija|shkendija', 'Vardar', 'Budućnost|buducnost', 'Sutjeska', 'Zrinjski Mostar|zrinjski', 'Željezničar|zeljeznicar', 'Sarajevo|fk sarajevo',
      'Ballkani', 'Drita', 'Prishtina', 'Partizani Tirana|partizani', 'Tirana|kf tirana', 'Egnatia',
    ],
  },
  jackpot: [
    'SC Paderborn|paderborn|sc paderborn 07|paderborn 07',
    'IF Elfsborg|elfsborg|elvsborg',
    'SV Sandhausen|sandhausen',
    'Go Ahead Eagles|gae|go ahead',
    'Jahn Regensburg|regensburg|ssv jahn',
  ],
};
