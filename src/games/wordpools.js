'use strict';

/**
 * Kategorier og ordlister for Siste svar vinner.
 *
 * Hvert svar står i ett nisjenivå:
 *   10  = vanlig (de fleste kommer på det)
 *   50  = midt på treet
 *   75  = ganske nisje
 *   jackpot = kjempe nisje. Én av disse trekkes i hemmelighet hver runde og gir 100 poeng;
 *             de andre jackpot-kandidatene teller som 75 den runden.
 *
 * Skriv alternative stavemåter med | : 'Første navn vises|alias|alias'.
 * Svar som ikke står i lista, vurderes av spillerne og gir 10 poeng hvis de godkjennes.
 */
const CATEGORIES = [
  {
    id: 'skomerker',
    name: 'Skomerker',
    emoji: '👟',
    tiers: {
      10: [
        'Nike', 'Adidas', 'Puma', 'Vans', 'Converse', 'New Balance', 'Reebok', 'Skechers',
        'Dr. Martens|dr martens|doc martens|docs', 'Timberland', 'UGG|uggs', 'Crocs', 'Fila', 'Asics',
        'Under Armour', 'Jordan|air jordan', 'Birkenstock', 'Ecco', 'Clarks', 'Hummel', 'Lacoste',
        'Gucci', 'Louis Vuitton', 'Balenciaga', 'Yeezy',
      ],
      50: [
        'Salomon', 'Hoka|hoka one one', 'On|on running|on cloud', 'Mizuno', 'Saucony', 'Brooks', 'Merrell',
        'Veja', 'Onitsuka Tiger', 'Diadora', 'Le Coq Sportif', 'Kappa', 'K-Swiss', 'Steve Madden', 'Geox',
        'Camper', 'Columbia', 'The North Face|north face', 'Hunter', 'Sorel', 'Keen', 'Teva', 'Havaianas',
        'Superga', 'Palladium', 'Caterpillar|cat', 'Buffalo', 'Tretorn', 'Ellesse', 'Lotto', 'Umbro', 'Joma',
        'Kangaroos', 'Prada', 'Dior', 'Alexander McQueen|mcqueen', 'Golden Goose', 'Lowa', 'Scarpa',
        'Viking', 'Polecat', 'Nokian', 'Kavat', 'Bianco', 'Rieker', 'Skono',
      ],
      75: [
        'Karhu', 'Mephisto', 'Red Wing', 'Allbirds', 'Hey Dude', 'Altra', 'Inov-8|inov8', 'Meindl',
        'Hanwag', 'Alfa', 'La Sportiva', 'Common Projects', 'Axel Arigato', 'Pony', 'British Knights',
        'LA Gear', 'Clae', 'Cariuma', 'Spalding', 'Etnies', 'DC Shoes|dc', 'Emerica', 'Lakai', 'Osiris',
        'Heelys', 'Moon Boot', 'Blundstone', 'Grenson', "Church's|churchs", 'Tricker\'s|trickers', 'Loake',
        'Paraboot', 'Sebago', 'Sperry', 'Rockport', 'Hush Puppies', 'Wolverine', 'Danner', 'Chippewa',
        'Lugz', 'Champion', 'Saucony Originals', 'Brütting|brutting', 'Kempa', 'Erima', 'Uhlsport',
        'Pantofola d\'Oro|pantofola doro', 'Startas', 'Zeba', 'Merrell 1TRL', 'Satisfy', 'Norda',
      ],
    },
    jackpot: ['Novesta', 'Diemme', 'Etonic', 'Ziera'],
  },
  {
    id: 'klesmerker',
    name: 'Klesmerker',
    emoji: '👕',
    tiers: {
      10: [
        'H&M|hm|h og m|hennes og mauritz', 'Zara', 'Nike', 'Adidas', 'Gucci', "Levi's|levis", 'Tommy Hilfiger|tommy',
        'Ralph Lauren|polo ralph lauren|polo', 'Calvin Klein', 'The North Face|north face', 'Lacoste', 'Gap',
        'Uniqlo', 'Supreme', 'Louis Vuitton|lv', 'Prada', 'Champion', 'Hollister', 'Abercrombie & Fitch|abercrombie|abercrombie and fitch',
        'Jack & Jones|jack and jones', 'Cubus', 'Dressmann', 'Bik Bok', 'Lindex', 'Carhartt', 'Stone Island',
        'Moncler', 'Canada Goose', 'Bergans', 'Helly Hansen', 'Norrøna|norrona', 'Puma', 'Burberry',
        'Balenciaga', 'Diesel', 'Guess', 'Armani|emporio armani|giorgio armani', 'Versace', 'Dior', 'Chanel',
        'Under Armour', 'Shein', 'Primark', 'Vero Moda',
      ],
      50: [
        'Weekday', 'Monki', 'Arket', 'COS', 'Acne Studios|acne', 'Peak Performance', 'Holzweiler', 'Ganni',
        'Tiger of Sweden', 'J.Lindeberg|j lindeberg', 'Fred Perry', 'Stüssy|stussy', 'Palace', 'Off-White|off white',
        'Patagonia', "Arc'teryx|arcteryx", 'Columbia', 'Napapijri', 'Fjällräven|fjallraven', 'Kappa', 'Ellesse',
        'Fila', 'Superdry', 'Pull&Bear|pull and bear', 'Bershka', 'Mango', 'Massimo Dutti', 'Hugo Boss|boss',
        'Gant', 'Morris', 'Filippa K', 'Wood Wood', 'Represent', 'Corteiz', 'Trapstar', 'Essentials|fear of god',
        'Moschino', 'Kenzo', 'Dolce & Gabbana|dolce gabbana|d&g', 'Fendi', 'Givenchy', 'Saint Laurent|ysl',
        'Valentino', 'Bape|a bathing ape', 'Kith', 'Vans', 'Converse', 'Hummel', 'Bjørn Borg|bjorn borg',
        'Selected Homme|selected', 'Only', 'Na-kd|nakd', 'Gina Tricot', 'Urban Outfitters',
        'Mammut', 'Haglöfs|haglofs', 'Didriksons', 'Rains', 'Les Deux', 'Samsøe Samsøe|samsoe samsoe',
      ],
      75: [
        'Daily Paper', 'Aimé Leon Dore|aime leon dore|ald', 'Norse Projects', 'Our Legacy', 'Han Kjøbenhavn|han kjobenhavn',
        'Houdini', 'Ulvang', 'Devold', 'Dale of Norway|dale', 'Amundsen Sports|amundsen', 'Cav Empt',
        'Needles', 'C.P. Company|cp company', 'Barbour', 'Belstaff', 'Lyle & Scott|lyle and scott', 'Ben Sherman',
        'Henri Lloyd', 'Sergio Tacchini', 'Lonsdale', 'Pas Normal Studios', 'Rapha', 'Sail Racing', 'Musto',
        'Stone Island Shadow Project', 'Engineered Garments', 'Snow Peak', 'And Wander', 'Goldwin', 'Nanamica',
        'Comme des Garçons|comme des garcons|cdg', 'Maison Margiela|margiela', 'Rick Owens', 'Raf Simons',
        'Jil Sander', 'Lemaire', 'Marni', 'Loewe', 'Bottega Veneta', 'Craig Green', 'Wales Bonner',
        'Martine Rose', 'Palm Angels', 'Rhude', 'Amiri', 'Gallery Dept', 'Broken Planet', 'Hellstar',
        'Sp5der|spider', 'Stüssy World Tour', 'Norrøna Lofoten', 'Swix', 'Kari Traa', 'Odlo', 'Craft',
        'Bula', 'Phenix', 'Descente', 'Kjus', 'Tenson', 'Stormberg', 'Skogstad', 'Twentyfour', 'Tufte',
        'Livid', 'Wigwam',
      ],
    },
    jackpot: ['Kapital', 'Visvim', 'Klättermusen|klattermusen', 'Swims'],
  },
  {
    id: 'pc-merker',
    name: 'PC- og datamerker',
    emoji: '💻',
    tiers: {
      10: [
        'Apple|mac|macbook', 'Samsung', 'HP|hewlett packard|hewlett-packard', 'Dell', 'Lenovo', 'Asus', 'Acer',
        'Microsoft|surface', 'Logitech', 'Razer', 'Sony', 'Intel', 'AMD', 'Nvidia', 'LG', 'Google', 'Huawei',
        'Xiaomi', 'Toshiba', 'IBM', 'Alienware', 'MSI', 'Corsair', 'SteelSeries|steel series', 'ROG|republic of gamers',
      ],
      50: [
        'Gigabyte|aorus', 'HyperX', 'Kingston', 'Western Digital|wd', 'Seagate', 'Crucial', 'Cooler Master',
        'NZXT', 'Thermaltake', 'Fractal Design|fractal', 'BenQ', 'ViewSonic', 'AOC', 'Philips', 'Medion',
        'Fujitsu', 'Elgato', 'Turtle Beach', 'Roccat', 'Glorious', 'Wacom', 'Epson', 'Canon', 'Brother',
        'Netgear', 'TP-Link|tplink', 'Synology', 'Raspberry Pi', 'Framework', 'Panasonic', 'Sharp', 'Compaq',
        'Gateway', 'Packard Bell', 'Zotac', 'EVGA', 'Sapphire', 'ASRock', 'be quiet!|be quiet', 'Noctua',
        'Komplett', 'Chromebook', 'Lian Li', 'Keychron', 'Zowie', 'Microsoft Xbox|xbox', 'Nintendo', 'PlayStation',
        'SanDisk', 'Samsung Galaxy Book', 'Honor', 'Realme', 'Oppo', 'OnePlus', 'Nothing',
      ],
      75: [
        'Clevo', 'Schenker', 'XMG', 'Tuxedo', 'System76', 'Vaio', 'Dynabook', 'Getac',
        'Panasonic Toughbook|toughbook', 'Durabook', 'Chuwi', 'Teclast', 'Jumper', 'Fujitsu Siemens',
        'Commodore', 'Atari', 'Amstrad', 'Silicon Graphics|sgi', 'Sun Microsystems|sun', 'Palm', 'BlackBerry',
        'Phanteks', 'Deepcool', 'Arctic', 'Scythe', 'Ducky', 'Wooting', 'Varmilo', 'Leopold', 'Endgame Gear',
        'Pulsar', 'Lamzu', 'Finalmouse', 'Vaxee', 'Xtrfy', 'Mountain', 'Cherry', 'Das Keyboard', 'Topre',
        'HHKB|happy hacking keyboard', 'Minisforum', 'Beelink', 'GPD', 'Ayaneo', 'Steam Deck|valve', 'Shuttle',
        'Supermicro', 'Tyan', 'Thermalright', 'Sennheiser', 'Beyerdynamic', 'Audio-Technica|audio technica',
        'Focusrite', 'Rode|røde', 'Shure', 'Blue Yeti|blue', 'Acorn', 'NeXT', 'Psion', 'Cray',
      ],
    },
    jackpot: ['Olivetti', 'Tandy', 'Pine64|pine 64', 'Sinclair|zx spectrum'],
  },
  {
    id: 'fotballklubber',
    name: 'Fotballklubber',
    emoji: '⚽',
    // Ord som ofte står foran/bak klubbnavn. Svar uten dem godtas også (f.eks. «Paderborn»).
    strip: ['fc', 'sc', 'if', 'ik', 'fk', 'sk', 'bk', 'cf', 'ac', 'afc', 'ssc', 'sv', 'vfb', 'vfl', 'tsg', 'rb', 'as', 'cd', 'ud', 'rc', 'ff', 'il', 'idrettslag', 'fotballklubb', 'club', 'football', 'calcio', 'de', '1', '04', '05', '07', '08', '96', '1899', '1909'],
    tiers: {
      10: [
        'Real Madrid', 'Barcelona|barca|fc barcelona', 'Manchester United|man united|man utd|united', 'Manchester City|man city|city',
        'Liverpool', 'Chelsea', 'Arsenal', 'Tottenham|spurs|tottenham hotspur', 'Bayern München|bayern munchen|bayern munich|bayern',
        'Borussia Dortmund|dortmund|bvb', 'Juventus|juve', 'AC Milan|milan', 'Inter|inter milan|internazionale',
        'PSG|paris saint-germain|paris saint germain|paris sg', 'Ajax', 'Rosenborg|rbk', 'Molde', 'Bodø/Glimt|bodo glimt|glimt|bodø glimt',
        'Brann', 'Vålerenga|valerenga|vif', 'Atlético Madrid|atletico madrid|atletico', 'Benfica', 'Porto', 'Napoli',
        'Celtic', 'Rangers', 'Newcastle|newcastle united', 'Aston Villa|villa', 'Lillestrøm|lillestrom|lsk', 'Viking',
      ],
      50: [
        'Everton', 'West Ham', 'Leicester|leicester city', 'Leeds|leeds united', 'Wolves|wolverhampton', 'Brighton',
        'Fulham', 'Crystal Palace', 'Sevilla', 'Valencia', 'Villarreal', 'Real Sociedad', 'Athletic Bilbao|athletic club|bilbao',
        'Roma|as roma', 'Lazio', 'Atalanta', 'Fiorentina', 'Bayer Leverkusen|leverkusen', 'RB Leipzig|leipzig',
        'Schalke|schalke 04', 'Werder Bremen|bremen', 'Hamburger SV|hamburg|hsv', 'Eintracht Frankfurt|frankfurt',
        'Marseille|om', 'Lyon|olympique lyon', 'Monaco', 'PSV|psv eindhoven', 'Feyenoord', 'Sporting|sporting lisboa|sporting cp',
        'Galatasaray', 'Fenerbahçe|fenerbahce', 'Beşiktaş|besiktas', 'Club Brugge|brugge', 'Anderlecht', 'Malmö FF|malmo|malmö',
        'AIK', 'Djurgården|djurgarden', 'Hammarby', 'FC København|kobenhavn|fc copenhagen|fck', 'Brøndby|brondby',
        'Odd', 'Strømsgodset|stromsgodset|godset', 'Sarpsborg 08|sarpsborg', 'Tromsø|tromso|til', 'Stabæk|stabaek',
        'Haugesund', 'Sandefjord', 'Fredrikstad|fff', 'HamKam|hamarkameratene', 'KFUM Oslo|kfum', 'Start|ik start',
        'Aalesund|aafk|ålesund', 'Sogndal', 'Lyn', 'Inter Miami', 'LA Galaxy', 'Boca Juniors|boca', 'River Plate',
        'Flamengo', 'Santos', 'Al-Nassr|al nassr', 'Al-Hilal|al hilal', 'Southampton', 'Nottingham Forest|forest',
      ],
      75: [
        'BK Häcken|hacken|häcken', 'IFK Göteborg|goteborg|göteborg', 'IFK Norrköping|norrkoping|norrköping',
        'Kalmar FF|kalmar', 'Mjällby|mjallby', 'Sirius', 'AGF|aarhus', 'Midtjylland|fc midtjylland',
        'Nordsjælland|nordsjaelland', 'Silkeborg', 'Viborg', 'Randers', 'Odense|ob', 'HJK|hjk helsinki', 'KuPS',
        'Union Berlin', 'Freiburg', 'Mainz', 'Augsburg', 'Heidenheim', 'Holstein Kiel|kiel', 'St. Pauli|st pauli|sankt pauli',
        'Hertha BSC|hertha', 'Bochum', 'Darmstadt', 'Fortuna Düsseldorf|dusseldorf|düsseldorf', 'Nürnberg|nurnberg',
        'Kaiserslautern', 'Karlsruhe|ksc', 'Hannover 96|hannover', 'Greuther Fürth|furth|fürth', 'Brentford',
        'Bournemouth', 'Burnley', 'Sheffield United', 'Luton', 'Ipswich', 'Wrexham', 'Getafe', 'Osasuna',
        'Rayo Vallecano|rayo', 'Celta Vigo|celta', 'Girona', 'Las Palmas', 'Mallorca', 'Alavés|alaves', 'Cádiz|cadiz',
        'Udinese', 'Torino', 'Bologna', 'Genoa', 'Sampdoria', 'Sassuolo', 'Empoli', 'Lecce', 'Monza', 'Como',
        'Lens', 'Lille', 'Nice', 'Rennes', 'Strasbourg', 'Nantes', 'Toulouse', 'Montpellier', 'Reims', 'Brest',
        'AZ Alkmaar|az', 'Twente', 'Utrecht', 'Vitesse', 'Heerenveen', 'Groningen', 'Genk', 'Gent',
        'Standard Liège|standard liege', 'Salzburg|red bull salzburg', 'Rapid Wien|rapid', 'Sturm Graz',
        'Basel', 'Young Boys', 'Zürich|zurich', 'Dinamo Zagreb', 'Hajduk Split|hajduk', 'Crvena Zvezda|red star belgrade|red star',
        'Partizan', 'Olympiakos|olympiacos', 'Panathinaikos', 'AEK Athen|aek', 'PAOK', 'Shakhtar Donetsk|shakhtar',
        'Dynamo Kyiv|dynamo kiev', 'Slavia Praha|slavia prague|slavia', 'Sparta Praha|sparta prague', 'Viktoria Plzeň|plzen',
        'Legia Warszawa|legia', 'Ferencváros|ferencvaros', 'Ludogorets', 'FCSB|steaua', 'Qarabağ|qarabag',
        'Sheriff Tiraspol|sheriff', 'KÍ Klaksvík|ki klaksvik|klaksvik', 'Bryne', 'Kongsvinger', 'Raufoss',
        'Ranheim', 'Moss', 'Mjøndalen|mjondalen', 'Jerv', 'Åsane|asane', 'Egersund', 'Skeid',
      ],
    },
    jackpot: [
      'SC Paderborn|paderborn|sc paderborn 07|paderborn 07',
      'IF Elfsborg|elfsborg|elvsborg',
      'SV Sandhausen|sandhausen',
      'Go Ahead Eagles',
      'Jahn Regensburg|regensburg',
    ],
  },
  {
    id: 'bilmerker',
    name: 'Bilmerker',
    emoji: '🚗',
    tiers: {
      10: [
        'Toyota', 'Volkswagen|vw', 'BMW', 'Mercedes-Benz|mercedes|benz', 'Audi', 'Volvo', 'Ford', 'Tesla', 'Ferrari',
        'Lamborghini', 'Porsche', 'Nissan', 'Honda', 'Hyundai', 'Kia', 'Peugeot', 'Renault', 'Opel', 'Škoda|skoda',
        'Mazda', 'Fiat', 'Chevrolet|chevy', 'Jeep', 'Land Rover', 'Bugatti', 'Mitsubishi', 'Subaru', 'Suzuki',
        'Citroën|citroen', 'Seat',
      ],
      50: [
        'Dacia', 'Lexus', 'Jaguar', 'Mini', 'Maserati', 'Bentley', 'Rolls-Royce|rolls royce', 'Aston Martin',
        'McLaren', 'Alfa Romeo', 'Lancia', 'Cupra', 'Polestar', 'BYD', 'MG', 'Smart', 'Dodge', 'Cadillac',
        'Chrysler', 'GMC', 'Lincoln', 'Buick', 'Infiniti', 'Acura', 'Genesis', 'Saab', 'DS|ds automobiles',
        'Lotus', 'Pagani', 'Koenigsegg', 'Rivian', 'Lucid', 'Hummer', 'Ram', 'NIO', 'Xpeng', 'Lada',
        'Range Rover', 'Daihatsu', 'SsangYong|kgm', 'Iveco', 'Scania', 'MAN',
      ],
      75: [
        'Lynk & Co|lynk and co|lynk', 'Zeekr', 'Aiways', 'Hongqi', 'Geely', 'Great Wall', 'Chery', 'Haval', 'Ora',
        'Seres', 'Maxus', 'Fisker', 'Rimac', 'Spyker', 'De Tomaso', 'Morgan', 'Caterham', 'TVR', 'Noble',
        'Ariel', 'Alpine', 'Abarth', 'Trabant', 'Wartburg', 'Moskvitsj|moskvitch', 'Tatra', 'Zastava', 'Yugo',
        'Proton', 'Perodua', 'Tata', 'Mahindra', 'Holden', 'Pontiac', 'Oldsmobile', 'Plymouth', 'Saturn',
        'Mercury', 'DeLorean', 'Studebaker', 'Packard', 'Hispano-Suiza|hispano suiza', 'Bristol', 'Lagonda',
        'Hennessey', 'SSC', 'Gumpert', 'Apollo', 'Saleen', 'Vector', 'Iso Rivolta|iso', 'Borgward', 'Datsun',
        'Simca', 'Talbot', 'Rover', 'Triumph', 'MG Rover', 'Austin', 'Morris', 'Hillman', 'Vauxhall',
        'Leapmotor', 'Voyah', 'Xiaomi', 'Lucid Motors', 'Faraday Future', 'VinFast', 'Togg', 'Microlino',
      ],
    },
    jackpot: ['Think|th!nk|think city', 'Buddy|kewet buddy|kewet', 'Zenvo', 'Donkervoort', 'Wiesmann'],
  },
  {
    id: 'land',
    name: 'Land',
    emoji: '🌍',
    tiers: {
      10: [
        'Norge|norway', 'Sverige|sweden', 'Danmark|denmark', 'Finland', 'Island|iceland', 'Tyskland|germany',
        'Frankrike|france', 'Spania|spain', 'Italia|italy', 'Storbritannia|england|uk|united kingdom|great britain',
        'USA|amerika|united states|america|usa', 'Canada', 'Mexico|mexico', 'Brasil|brazil', 'Argentina', 'Kina|china',
        'Japan', 'India', 'Russland|russia', 'Australia', 'Egypt', 'Sør-Afrika|sor-afrika|south africa',
        'Polen|poland', 'Nederland|holland|netherlands', 'Belgia|belgium', 'Portugal', 'Hellas|greece', 'Tyrkia|turkey|türkiye',
        'Ukraina|ukraine', 'Sveits|switzerland', 'Østerrike|osterrike|austria', 'Irland|ireland', 'Thailand',
        'Sør-Korea|sor-korea|south korea|korea', 'Nord-Korea|nord korea|north korea',
      ],
      50: [
        'Chile', 'Peru', 'Colombia', 'Venezuela', 'Cuba', 'Jamaica', 'Marokko|morocco', 'Tunisia', 'Algerie|algeria',
        'Nigeria', 'Kenya', 'Etiopia|ethiopia', 'Ghana', 'Iran', 'Irak|iraq', 'Saudi-Arabia|saudi arabia', 'Israel',
        'Palestina|palestine', 'Pakistan', 'Afghanistan', 'Indonesia', 'Vietnam', 'Filippinene|philippines', 'Malaysia',
        'Singapore', 'New Zealand', 'Tsjekkia|czechia|tsjekkia', 'Slovakia', 'Ungarn|hungary', 'Romania', 'Bulgaria',
        'Serbia', 'Kroatia|croatia', 'Slovenia', 'Estland|estonia', 'Latvia', 'Litauen|lithuania', 'Hviterussland|belarus',
        'Kasakhstan|kazakhstan', 'Syria', 'Libanon|lebanon', 'Jordan', 'Qatar', 'De forente arabiske emirater|uae|emiratene|dubai',
        'Kuwait', 'Somalia', 'Sudan', 'Tanzania', 'Uganda', 'Kamerun|cameroon', 'Senegal', 'Ecuador', 'Bolivia',
        'Uruguay', 'Paraguay', 'Panama', 'Costa Rica', 'Haiti', 'Den dominikanske republikk|dominikanske republikk|dominican republic',
        'Nepal', 'Bangladesh', 'Sri Lanka', 'Mongolia', 'Myanmar|burma', 'Kambodsja|cambodia', 'Laos', 'Luxembourg',
        'Monaco', 'Malta', 'Kypros|cyprus', 'Albania', 'Bosnia-Hercegovina|bosnia|bosnia og hercegovina', 'Montenegro',
        'Nord-Makedonia|makedonia|north macedonia', 'Moldova', 'Georgia', 'Armenia', 'Aserbajdsjan|azerbaijan', 'Kosovo',
        'Taiwan', 'Libya', 'Madagaskar|madagascar',
      ],
      75: [
        'Andorra', 'Liechtenstein', 'San Marino', 'Vatikanstaten|vatikanet|vatican', 'Bhutan', 'Brunei',
        'Øst-Timor|ost-timor|timor-leste|east timor', 'Djibouti', 'Eritrea', 'Burundi', 'Rwanda', 'Malawi', 'Lesotho',
        'Eswatini|swaziland', 'Botswana', 'Namibia', 'Gambia', 'Guinea-Bissau', 'Ekvatorial-Guinea|equatorial guinea',
        'Gabon', 'Kapp Verde|cape verde', 'Komorene|comoros', 'Mauritius', 'Seychellene|seychelles', 'Mauritania',
        'Niger', 'Tsjad|chad', 'Mali', 'Burkina Faso', 'Benin', 'Togo', 'Liberia', 'Sierra Leone', 'Guinea',
        'Elfenbenskysten|ivory coast|cote divoire', 'Den sentralafrikanske republikk|sentralafrikanske republikk|central african republic',
        'Sør-Sudan|sor-sudan|south sudan', 'Kongo|republikken kongo|congo', 'Den demokratiske republikken Kongo|dr kongo|drc|kongo-kinshasa',
        'Angola', 'Zambia', 'Zimbabwe', 'Mosambik|mozambique', 'Turkmenistan', 'Usbekistan|uzbekistan',
        'Tadsjikistan|tajikistan', 'Kirgisistan|kyrgyzstan', 'Oman', 'Bahrain', 'Jemen|yemen', 'Maldivene|maldives',
        'Fiji', 'Papua Ny-Guinea|papua new guinea', 'Samoa', 'Tonga', 'Vanuatu', 'Salomonøyene|salomonoyene|solomon islands',
        'Kiribati', 'Mikronesiaføderasjonen|mikronesia|micronesia', 'Marshalløyene|marshalloyene|marshall islands', 'Palau',
        'Belize', 'Guatemala', 'Honduras', 'El Salvador', 'Nicaragua', 'Guyana', 'Surinam|suriname',
        'Trinidad og Tobago|trinidad and tobago|trinidad', 'Barbados', 'Bahamas', 'Grenada', 'Saint Lucia|st lucia',
        'Dominica', 'Antigua og Barbuda|antigua and barbuda|antigua',
        'Saint Vincent og Grenadinene|saint vincent|st vincent',
      ],
    },
    jackpot: ['Tuvalu', 'Nauru', 'São Tomé og Príncipe|sao tome og principe|sao tome and principe|sao tome', 'Saint Kitts og Nevis|saint kitts and nevis|st kitts'],
  },
  {
    id: 'dyr',
    name: 'Dyr',
    emoji: '🦊',
    tiers: {
      10: [
        'Hund', 'Katt', 'Hest', 'Ku|kyr', 'Gris', 'Sau', 'Geit', 'Kanin', 'Mus', 'Rotte', 'Elefant', 'Løve|love',
        'Tiger', 'Giraff|sjiraff', 'Sebra', 'Ape', 'Bjørn|bjorn', 'Ulv', 'Rev', 'Elg', 'Hjort', 'Reinsdyr|rein',
        'Ørn|orn', 'Ugle', 'Due', 'Kråke|krake', 'Måke|make', 'And', 'Høne|hone', 'Hane', 'Fisk', 'Laks', 'Torsk',
        'Hai', 'Hval', 'Delfin', 'Sel', 'Slange', 'Krokodille', 'Skilpadde', 'Frosk', 'Sommerfugl', 'Bie', 'Maur',
        'Edderkopp', 'Flue', 'Mygg', 'Pingvin', 'Isbjørn|isbjorn', 'Kenguru', 'Koala', 'Panda', 'Flodhest',
        'Neshorn', 'Kamel', 'Papegøye|papegoye', 'Hamster', 'Marsvin', 'Ekorn', 'Pinnsvin', 'Gorilla',
        'Sjimpanse', 'Struts', 'Flamingo', 'Lama',
      ],
      50: [
        'Gaupe', 'Jerv', 'Grevling', 'Oter', 'Mår|mar', 'Røyskatt|royskatt', 'Bever', 'Lemen', 'Villsvin', 'Bison',
        'Gnu', 'Antilope', 'Gaselle', 'Hyene', 'Gepard', 'Leopard', 'Jaguar', 'Puma', 'Panter', 'Orangutang',
        'Lemur', 'Dovendyr', 'Maursluker', 'Beltedyr', 'Nebbdyr', 'Vombat', 'Tasmansk djevel|tasmansk pungdjevel',
        'Kolibri', 'Tukan', 'Pelikan', 'Påfugl|pafugl', 'Svane', 'Stork', 'Hegre', 'Spurv', 'Meis', 'Hakkespett',
        'Falk', 'Hauk', 'Gribb', 'Kondor', 'Albatross', 'Lunde', 'Sjøløve|sjolove', 'Hvalross', 'Narhval',
        'Spekkhogger', 'Blekksprut', 'Manet', 'Sjøstjerne|sjostjerne', 'Krabbe', 'Hummer', 'Reke', 'Østers|osters',
        'Blåskjell|blaskjell', 'Salamander', 'Øgle|ogle', 'Kameleon', 'Iguan', 'Gekko', 'Kobra', 'Pyton', 'Boa',
        'Anakonda', 'Skorpion', 'Gresshoppe', 'Marihøne|marihone', 'Øyenstikker|oyenstikker', 'Veps', 'Humle',
        'Snegl', 'Meitemark', 'Alpakka', 'Okapi', 'Tapir', 'Mangust', 'Surikat', 'Vaskebjørn|vaskebjorn',
        'Stinkdyr', 'Opossum', 'Chinchilla', 'Ilder', 'Mink', 'Kiwi', 'Emu', 'Sjøhest|sjohest', 'Rokke', 'Ål|al',
      ],
      75: [
        'Aksolotl|axolotl', 'Skjellmaursluker|pangolin', 'Kinkaju', 'Spøkelsesdyr|spokelsesdyr|tarsier',
        'Quokka', 'Numbat', 'Kasuar', 'Nandu', 'Sekretærfugl|sekretaerfugl', 'Skonebbstork|shoebill',
        'Hoatzin', 'Blåfotsule|blafotsule', 'Bjørnedyr|bjornedyr|tardigrad', 'Nakenrotte', 'Saiga', 'Markhor',
        'Takin', 'Gerenuk', 'Dikdik', 'Bongo', 'Kudu', 'Oryx', 'Serval', 'Karakal', 'Ozelot', 'Manul', 'Fennek',
        'Mårhund|marhund', 'Vaquita', 'Dugong', 'Sjøku|sjoku|manat', 'Hvithval|beluga', 'Knølhval|knolhval',
        'Kaskelott|spermhval', 'Sverdfisk', 'Månefisk|manefisk', 'Blobfisk', 'Breiflabb|marulk', 'Sjødrage|sjodrage',
        'Nautilus', 'Knelereke|mantisreke', 'Dodo', 'Moskus|moskusokse', 'Sjøpølse|sjopolse', 'Kragefirfisle',
        'Gila-øgle|gila-ogle|gilaogle', 'Komodovaran', 'Tuatara', 'Olm|hulesalamander',
        'Vampyrflaggermus', 'Flygende hund|flyvende hund', 'Sukkerglider|sukkerpungekorn', 'Ekidna|maurpiggsvin',
        'Takahe', 'Kea', 'Kakadue', 'Lyrefugl', 'Paradisfugl', 'Hornfugl', 'Isfugl', 'Fossekall', 'Lirype|rype',
        'Storfugl', 'Orrfugl', 'Polarrev|fjellrev', 'Moskusfe', 'Snøleopard|snoleopard', 'Rød panda|rod panda|kattebjørn',
      ],
    },
    jackpot: ['Saola', 'Fossa', 'Binturong', 'Kakapo', 'Aye-aye|aye aye|fingerdyr'],
  },
  {
    id: 'mat',
    name: 'Mat og retter',
    emoji: '🍝',
    tiers: {
      10: [
        'Pizza', 'Taco', 'Hamburger|burger', 'Pølse|polse|pølse i brød', 'Pasta', 'Spaghetti|spagetti', 'Lasagne',
        'Sushi', 'Kebab', 'Fiskeboller', 'Fårikål|farikal', 'Pinnekjøtt|pinnekjott', 'Ribbe', 'Kjøttkaker|kjottkaker',
        'Lapskaus', 'Grandiosa', 'Pannekaker|pannekake', 'Vafler|vaffel', 'Brunost', 'Brød|brod', 'Ris', 'Suppe',
        'Salat', 'Pommes frites|pommes|fries', 'Kylling', 'Biff', 'Nuggets|kyllingnuggets', 'Wok', 'Nudler',
        'Burrito', 'Toast', 'Egg|eggerøre|eggerore', 'Bacon', 'Havregrøt|havregrot', 'Risgrøt|risgrot', 'Is|iskrem',
        'Kake', 'Sjokolade', 'Potetmos', 'Fiskepinner', 'Tomatsuppe', 'Kjøttsuppe|kjottsuppe', 'Pizzasnurrer',
      ],
      50: [
        'Paella', 'Risotto', 'Gnocchi', 'Ravioli', 'Carbonara', 'Tikka masala|chicken tikka masala', 'Butter chicken',
        'Biryani', 'Dal', 'Falafel', 'Hummus', 'Shawarma', 'Gyros', 'Moussaka', 'Tzatziki', 'Ramen', 'Pho',
        'Pad thai', 'Dim sum', 'Vårruller|varruller|spring rolls', 'Dumplings', 'Bao', 'Bibimbap', 'Kimchi',
        'Quesadilla', 'Nachos', 'Enchiladas', 'Fajitas', 'Guacamole', 'Chili con carne', 'Gulasj|gulasch',
        'Schnitzel|wienerschnitzel', 'Bratwurst', 'Fish and chips', "Shepherd's pie|shepherds pie", 'Croissant',
        'Baguette', 'Crêpes|crepes', 'Quiche', 'Ratatouille', 'Smørbrød|smorbrod', 'Lefse', 'Komle|raspeballer|kumle|klubb',
        'Lutefisk', 'Rakfisk', 'Sodd', 'Fiskesuppe', 'Kjøttboller|kjottboller', 'Tapas', 'Churros', 'Empanadas',
        'Ceviche', 'Poke|poke bowl', 'Onigiri', 'Tempura', 'Teriyaki', 'Katsu', 'Udon', 'Misosuppe|miso',
        'Souvlaki', 'Kjøttkaker i brun saus', 'Kyllinggryte', 'Taco-suppe|tacosuppe', 'Lammestek', 'Pulled pork',
        'Mac and cheese|mac n cheese', 'Hot dog', 'Bagel', 'Pannekaker med blåbær', 'Kanelbolle|kanelboller',
        'Skillingsbolle|skillingsboller', 'Bløtkake|blotkake', 'Krumkake|krumkaker', 'Pepperkaker|pepperkake',
      ],
      75: [
        'Smalahove', 'Persetorsk', 'Surstrømming|surstromming', 'Haggis', 'Poutine', 'Pierogi', 'Borsjtsj|borscht',
        'Pelmeni', 'Khachapuri', 'Plov', 'Shakshuka', 'Menemen', 'Lahmacun', 'Pide', 'Manti', 'Injera',
        'Jollof rice|jollof', 'Bobotie', 'Bunny chow', 'Fufu', 'Feijoada', 'Pão de queijo|pao de queijo', 'Arepas|arepa',
        'Tamales', 'Mole', 'Cochinita pibil', 'Laksa', 'Rendang', 'Nasi goreng', 'Gado-gado|gado gado', 'Adobo',
        'Sisig', 'Okonomiyaki', 'Takoyaki', 'Natto', 'Chawanmushi', 'Tteokbokki', 'Japchae', 'Bulgogi',
        'Banh mi', 'Bun cha', 'Khao soi', 'Som tam', 'Massaman|massaman curry', 'Larb', 'Mapo tofu',
        'Xiaolongbao|xiao long bao', 'Char siu', 'Congee', 'Balut', 'Cassoulet', 'Tartiflette', 'Raclette',
        'Fondue', 'Bouillabaisse', 'Pastel de nata|pasteis de nata', 'Bacalhau|bacalao', 'Cacio e pepe', 'Ossobuco|osso buco',
        'Vitello tonnato', 'Arancini', 'Cannoli', 'Pastitsio', 'Spanakopita', 'Ćevapčići|cevapcici|cevapi',
        'Burek', 'Sarmale', 'Pljeskavica', 'Kibbeh', 'Mansaf', 'Kabsa', 'Tahdig', 'Raspeballer med duppe',
        'Gomme', 'Kjøttkake med kålstuing', 'Sodd fra Trøndelag', 'Pultost', 'Gammalost', 'Rømmegrøt|rommegrot',
        'Kumla', 'Skjenning', 'Fenalår|fenalar', 'Klippfisk', 'Bacalao Kristiansund', 'Lefsekling',
      ],
    },
    jackpot: ['Mølje|molje', 'Francesinha', 'Fesenjan', 'Cao lau', 'Pupusa|pupusas'],
  },
  {
    id: 'artister',
    name: 'Artister og band',
    emoji: '🎤',
    tiers: {
      10: [
        'Taylor Swift', 'Beyoncé|beyonce', 'Drake', 'Eminem', 'Rihanna', 'Ed Sheeran', 'Billie Eilish', 'Ariana Grande',
        'Justin Bieber', 'The Weeknd|weeknd', 'Bruno Mars', 'Lady Gaga', 'Michael Jackson', 'Madonna', 'The Beatles|beatles',
        'Queen', 'ABBA', 'Coldplay', 'Imagine Dragons', 'Kanye West|kanye|ye', 'Travis Scott', 'Post Malone',
        'Dua Lipa', 'Harry Styles', 'One Direction', 'BTS', 'Elvis Presley|elvis', 'Kygo', 'Alan Walker', 'Sigrid',
        'Aurora', 'Astrid S', 'Avicii', 'Snoop Dogg', '50 Cent', 'Shakira', 'Adele', 'Katy Perry', 'Selena Gomez',
        'Olivia Rodrigo', 'Sabrina Carpenter', 'Metallica', 'AC/DC|acdc', 'Nirvana', 'Linkin Park', 'The Rolling Stones|rolling stones',
        'a-ha|aha', 'Kendrick Lamar', 'Ice Spice', 'Doja Cat',
      ],
      50: [
        'Arctic Monkeys', 'Red Hot Chili Peppers|rhcp', 'Green Day', 'Oasis', 'Radiohead', 'Pink Floyd', 'Led Zeppelin',
        "Guns N' Roses|guns n roses", 'Bon Jovi', 'Kiss', 'Iron Maiden', 'Foo Fighters', 'Muse', 'Gorillaz', 'Daft Punk',
        'David Guetta', 'Calvin Harris', 'Martin Garrix', 'Tiësto|tiesto', 'Marshmello', 'SZA', 'Lana Del Rey',
        'Frank Ocean', 'Tyler, the Creator|tyler the creator', 'J. Cole|j cole', 'Lil Wayne', 'Nicki Minaj', 'Cardi B',
        'Megan Thee Stallion', 'Lil Nas X', 'Juice WRLD|juice world', 'XXXTentacion', 'Playboi Carti', '21 Savage',
        'Future', 'Metro Boomin', 'Bad Bunny', 'J Balvin', 'Rosalía|rosalia', 'Stromae', 'Måneskin|maneskin', 'Rammstein',
        'Gabrielle', 'Karpe', 'Cezinando', 'Chris Holsten', 'Ramin', 'Hkeem', 'Unge Ferrari', 'Arif', 'Lars Vaular',
        'Kaizers Orchestra|kaizers', 'Röyksopp|royksopp', 'Matoma', 'Madcon', 'Marcus & Martinus|marcus og martinus|marcus and martinus',
        'Tix', 'Keiino', 'Subwoolfer', 'Alexander Rybak', 'Morten Harket', 'Dagny', 'Girl in Red', 'Boy Pablo',
        'Sondre Justad', 'Stig Brenner', 'Peder Elias', 'Kurt Cobain', 'Bob Marley', 'Bob Dylan', 'David Bowie',
        'Prince', 'Whitney Houston', 'Mariah Carey', 'Britney Spears', 'Christina Aguilera', 'Usher', 'Chris Brown',
        'Jay-Z|jay z', 'Tupac|2pac', 'The Notorious B.I.G.|biggie|notorious big', 'Dr. Dre|dr dre', 'Ice Cube',
      ],
      75: [
        'Turbonegro', 'Motorpsycho', 'Kvelertak', 'Mayhem', 'Darkthrone', 'Emperor', 'Enslaved', 'Ulver', 'Satyricon',
        'Gåte|gate', 'Wardruna', 'Highasakite', 'Susanne Sundfør|susanne sundfor', 'Jenny Hval', 'Sondre Lerche',
        'Kings of Convenience', 'Erlend Øye|erlend oye', 'Lindstrøm|lindstrom', 'Todd Terje', 'Prins Thomas',
        'Bigbang|big bang', 'DumDum Boys|dumdum boys', 'deLillos|de lillos', 'Raga Rockers', 'Jokke & Valentinerne|jokke og valentinerne|jokke',
        'Hellbillies', 'Vamp', 'Odd Nordstoga', 'Åge Aleksandersen|age aleksandersen', 'Halvdan Sivertsen', 'Lorentz',
        'Cashmere Cat', 'Lido', 'Sløtface|slotface', 'Pom Poko', 'Broen', 'Fieh', 'Datarock', 'Casiokids', 'Team Me',
        'Cocteau Twins', 'Neutral Milk Hotel', 'Godspeed You! Black Emperor|godspeed you black emperor|gybe',
        'Sigur Rós|sigur ros', 'Múm|mum', 'Boards of Canada', 'Aphex Twin', 'Burial', 'Death Grips',
        'King Gizzard & the Lizard Wizard|king gizzard', 'Khruangbin', 'Black Midi', 'Black Country, New Road|black country new road',
        'Car Seat Headrest', 'Alvvays', 'Men I Trust', 'Crumb', 'Mac DeMarco', 'Beach House', 'Grizzly Bear',
        'Animal Collective', 'Ween', 'The Fall', 'Can', 'Neu!|neu', 'Kraftwerk', 'Stereolab', 'Broadcast',
        'Sufjan Stevens', 'Elliott Smith', 'Nick Drake', 'Townes Van Zandt', 'Big Thief', 'Phoebe Bridgers',
        'Mitski', 'Weyes Blood', 'Fiona Apple', 'Joanna Newsom', 'MF DOOM|mf doom', 'Madlib', 'J Dilla',
        'Ka', 'Billy Woods', 'Earl Sweatshirt', 'JPEGMAFIA', 'Danny Brown',
      ],
    },
    jackpot: ['Postgirobygget', 'Vømmøl Spellmannslag|vommol spellmannslag|vømmøl', 'Jaga Jazzist', 'Slint', 'Kakkmaddafakka'],
  },
  {
    id: 'videospill',
    name: 'Videospill',
    emoji: '🎮',
    tiers: {
      10: [
        'Minecraft', 'Fortnite', 'GTA|grand theft auto|gta 5|gta v', 'Call of Duty|cod', 'FIFA|ea fc|ea sports fc', 'Roblox',
        'Mario Kart', 'Super Mario|mario', 'Zelda|the legend of zelda', 'Pokémon|pokemon', 'Among Us', 'League of Legends|lol',
        'Valorant', 'Counter-Strike|counter strike|cs|csgo|cs2', 'Rocket League', 'Tetris', 'Pac-Man|pacman', 'The Sims|sims',
        'Overwatch', 'Apex Legends|apex', 'Clash Royale', 'Clash of Clans', 'Candy Crush', 'Subway Surfers', 'Angry Birds',
        'Brawl Stars', 'The Last of Us|last of us', 'Red Dead Redemption|red dead', 'God of War', "Spider-Man|spiderman|marvel's spider-man",
        'Halo', 'Animal Crossing', 'Fall Guys', 'PUBG', 'Rainbow Six Siege|r6|rainbow six', 'Dota 2|dota', 'World of Warcraft|wow',
        'Sonic', 'Mortal Kombat', 'Street Fighter', 'Super Smash Bros|smash|smash bros', 'Elden Ring', 'Skyrim',
        'Fallout', "Assassin's Creed|assassins creed", 'Battlefield', 'NBA 2K|2k', 'Geometry Dash',
      ],
      50: [
        'Terraria', 'Stardew Valley', 'Hollow Knight', 'Celeste', 'Cuphead', 'Undertale', 'Hades', 'Portal', 'Half-Life|half life',
        'Team Fortress 2|tf2', 'Left 4 Dead', 'Dark Souls', 'Bloodborne', 'Sekiro', 'Cyberpunk 2077|cyberpunk', 'The Witcher|witcher',
        'Mass Effect', 'Dragon Age', 'BioShock|bioshock', 'Borderlands', 'Destiny', 'Doom', 'Wolfenstein', 'Far Cry',
        'Watch Dogs', 'Hitman', 'Tomb Raider', 'Uncharted', 'Horizon Zero Dawn|horizon', 'Ghost of Tsushima', 'Death Stranding',
        'Metal Gear Solid|metal gear', 'Final Fantasy', 'Kingdom Hearts', 'Persona', 'Monster Hunter', 'Resident Evil',
        'Silent Hill', "Five Nights at Freddy's|fnaf|five nights at freddys", 'Phasmophobia', 'Lethal Company', 'Rust', 'DayZ',
        'Ark|ark survival evolved', 'Valheim', 'Sea of Thieves', 'Genshin Impact|genshin', 'Honkai: Star Rail|honkai star rail',
        'Osu!|osu', 'Beat Saber', 'Splatoon', 'Kirby', 'Metroid', 'Donkey Kong', 'Crash Bandicoot', 'Spyro', 'Ratchet & Clank|ratchet and clank',
        'LittleBigPlanet|little big planet', 'It Takes Two', 'Cities: Skylines|cities skylines', 'Civilization|civ', 'Age of Empires',
        'StarCraft', 'Diablo', 'Hearthstone', "Baldur's Gate 3|baldurs gate", 'Palworld', 'Helldivers 2|helldivers', 'Deep Rock Galactic',
        'Satisfactory', 'Factorio', 'RimWorld', 'Slay the Spire', 'Balatro', 'Vampire Survivors', 'Inside', 'Limbo',
        'Rayman', 'Plants vs. Zombies|plants vs zombies|pvz', 'Guitar Hero', 'Just Dance', 'Wii Sports', 'Gran Turismo',
        'Forza', 'Need for Speed', 'The Elder Scrolls Online|eso', 'Starfield', 'Bloons TD|btd', 'Super Mario Odyssey',
      ],
      75: [
        'Disco Elysium', 'Outer Wilds', 'Return of the Obra Dinn|obra dinn', 'Pathologic', 'OFF', 'Yume Nikki', 'Killer7',
        'Shadow of the Colossus', 'Ico', 'Okami|ōkami', 'Psychonauts', 'Grim Fandango', 'Myst', 'Riven',
        'Planescape: Torment|planescape torment', 'Deus Ex', 'System Shock', 'Thief', 'Arcanum', 'Vagrant Story',
        'Chrono Trigger', 'EarthBound|earthbound', 'Mother 3', 'Kenshi', 'Dwarf Fortress', 'Caves of Qud', 'Noita',
        'Spelunky', 'Rain World', 'Hyper Light Drifter', 'Tunic', 'Fez', 'Braid', 'Papers, Please|papers please',
        'Inscryption', 'Signalis', 'Iconoclasts', 'Owlboy', 'Katana Zero', 'Hotline Miami', 'Superliminal',
        'Hatoful Boyfriend', 'Goat Simulator', 'Jet Set Radio', 'Rez', 'Lumines', "Mirror's Edge|mirrors edge",
        'Brothers: A Tale of Two Sons|brothers a tale of two sons', 'Kentucky Route Zero', 'Sable', 'Norco', 'Pentiment',
        'Rusty Lake', 'Unpacking', 'A Short Hike', 'Untitled Goose Game', 'Dreamfall', 'Anarchy Online', 'Age of Conan',
        'Mosaic', 'Kingdom Two Crowns|kingdom', 'Moonlighter', 'Dead Cells', 'Hollow Knight: Silksong|silksong',
        'Cult of the Lamb', 'Dredge', 'Tchia', 'Cocoon', 'Animal Well', 'Lorelei and the Laser Eyes', 'Void Stranger',
        'Ultrakill', 'Cruelty Squad', 'Lisa: The Painful|lisa the painful', 'Omori', 'Fear & Hunger|fear and hunger',
        'Nier: Automata|nier automata|nier', 'Xenoblade Chronicles|xenoblade', 'Fire Emblem', 'Advance Wars', 'Pikmin',
      ],
    },
    jackpot: ['The Longest Journey|longest journey', 'Among the Sleep', 'Teslagrad', 'Hylics', 'LSD Dream Emulator|lsd'],
  },
];

const TIER_POINTS = { normal: 10, mid: 50, niche: 75, jackpot: 100 };
const TIER_OF = { 10: 'normal', 50: 'mid', 75: 'niche' };
const UNKNOWN_POINTS = 10;

/** Nøkkel for oppslag i ordlisten: små bokstaver, uten aksenter, mellomrom og tegn. */
function lookupKey(text) {
  return text
    .toLocaleLowerCase('nb')
    .replace(/æ/g, 'ae')
    .replace(/ø/g, 'o')
    .replace(/ß/g, 'ss')
    .replace(/&/g, 'og')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]/g, '');
}

function stripKey(text, words) {
  const tokens = text
    .toLocaleLowerCase('nb')
    .split(/[^\p{L}\p{N}]+/u)
    .filter((t) => t && !words.includes(t));
  return lookupKey(tokens.join(' '));
}

function levenshtein(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      rowMin = Math.min(rowMin, cur[j]);
    }
    if (rowMin > max) return max + 1;
    prev = cur;
  }
  return prev[b.length];
}

/** Bygger et oppslagsregister for en kategori. Lagres per kategori. */
const indexCache = new Map();
function indexFor(category) {
  if (indexCache.has(category.id)) return indexCache.get(category.id);
  const keys = new Map(); // nøkkel → oppføring
  const entries = [];
  const add = (raw, tier) => {
    const names = raw.split('|').map((n) => n.trim()).filter(Boolean);
    const entry = { id: lookupKey(names[0]), display: names[0], tier };
    entries.push(entry);
    for (const name of names) {
      const k = lookupKey(name);
      if (k && !keys.has(k)) keys.set(k, entry);
      if (category.strip) {
        const s = stripKey(name, category.strip);
        if (s.length >= 3 && !keys.has(s)) keys.set(s, entry);
      }
    }
  };
  for (const [points, list] of Object.entries(category.tiers)) for (const raw of list) add(raw, TIER_OF[points]);
  for (const raw of category.jackpot) add(raw, 'jackpot');
  const index = { keys, entries };
  indexCache.set(category.id, index);
  return index;
}

/** Finner hvilken oppføring et svar tilsvarer (tåler små skrivefeil), eller null. */
function matchAnswer(category, text) {
  const { keys } = indexFor(category);
  const k = lookupKey(text);
  if (!k) return null;
  if (keys.has(k)) return keys.get(k);
  if (category.strip) {
    const s = stripKey(text, category.strip);
    if (s.length >= 3 && keys.has(s)) return keys.get(s);
  }
  // Skrivefeil: 1 tegn feil fra 5 tegn, 2 tegn feil fra 10 tegn.
  if (k.length < 5) return null;
  const max = k.length >= 10 ? 2 : 1;
  let best = null;
  let bestDist = max + 1;
  for (const [key, entry] of keys) {
    if (key.length < 5) continue;
    const d = levenshtein(k, key, max);
    if (d < bestDist) {
      best = entry;
      bestDist = d;
    }
  }
  return best;
}

module.exports = { CATEGORIES, TIER_POINTS, UNKNOWN_POINTS, matchAnswer, lookupKey, indexFor };
