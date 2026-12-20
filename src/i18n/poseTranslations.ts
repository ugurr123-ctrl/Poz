import { getScenicCollectionCopy, getScenicPoseCopy } from '../assets/scenicPoses';
import { DiscoverPose, ExclusivePoseCollection, Language } from '../types';
import { NEW_POSE_COPY } from './newPoseCopy';

interface LocalizedPoseCopy {
  title: string;
  subtitle: string;
  focalNote: string;
}

interface LocalizedCollectionCopy {
  title: string;
  subtitle: string;
}

const COLLECTION_COPY: Record<
  'de' | 'fr' | 'es' | 'it',
  Record<string, LocalizedCollectionCopy>
> = {
  de: {
    'editorial-street': {
      title: 'Editorial Straße',
      subtitle: 'Architektur-Schatten, Stufen & Monochrom',
    },
    'night-flash-35mm': {
      title: 'Nachtblitz 35mm',
      subtitle: 'Direktblitz, Kerzenlicht & Dachterrasse',
    },
    'golden-hour-archive': {
      title: 'Goldene Stunde',
      subtitle: 'Küste, Terrasse, Roadtrip & Abendlicht',
    },
    'portrait-85mm': {
      title: '85mm Porträtstudio',
      subtitle: 'Nahaufnahmen, Fensterlicht & Spiegelprofile',
    },
    'couple-cinema': {
      title: 'Kino-Paar-Serie',
      subtitle: 'Altstadt-Spaziergang, Bistro & Sonnenuntergang',
    },
    'friends-collective': {
      title: 'Freunde & Gruppen',
      subtitle: 'Strand-Abendlicht, Rooftop & Bistro-Lachen',
    },
    'solo-everyday-cafe': {
      title: 'Solo Café & Morgenlicht',
      subtitle: 'Balkon-Kaffee, Lesen, Strandliege & Spiegel',
    },
    'celebration-sunset': {
      title: 'Feiern & Goldene Momente',
      subtitle: 'Wunderkerze, Picknick, Geburtstag & Abendessen',
    },
  },
  fr: {
    'editorial-street': {
      title: 'Série Rue Éditoriale',
      subtitle: 'Ombres architecturales, passages et monochrome',
    },
    'night-flash-35mm': {
      title: 'Flash Nocturne 35mm',
      subtitle: 'Flash direct, étincelles, néon et toits',
    },
    'golden-hour-archive': {
      title: 'Archives Heure Dorée',
      subtitle: 'Côte, cabriolet, terrasse et soleil couchant',
    },
    'portrait-85mm': {
      title: 'Studio Portrait 85mm',
      subtitle: 'Rayon de soleil, gros plans et miroirs',
    },
    'couple-cinema': {
      title: 'Série Couple Cinéma',
      subtitle: 'Étreinte plage, pavés, bistro et cabriolet',
    },
    'friends-collective': {
      title: 'Collectif Amis & Groupe',
      subtitle: 'Balade en ville, pique-nique, plage et rooftop',
    },
    'solo-everyday-cafe': {
      title: 'Solo Café & Matin Doux',
      subtitle: 'Café au balcon, lecture, transat et miroir',
    },
    'celebration-sunset': {
      title: 'Fête & Instants Dorés',
      subtitle: 'Cierge magique, pique-nique, bougies et dîner',
    },
  },
  es: {
    'editorial-street': {
      title: 'Serie Urbana Editorial',
      subtitle: 'Sombras arquitectónicas, cruces y blanco y negro',
    },
    'night-flash-35mm': {
      title: 'Flash Nocturno 35mm',
      subtitle: 'Flash directo, bengalas, neón y azoteas',
    },
    'golden-hour-archive': {
      title: 'Archivo Hora Dorada',
      subtitle: 'Costa, descapotable, terraza y atardecer',
    },
    'portrait-85mm': {
      title: 'Estudio Retrato 85mm',
      subtitle: 'Rayo de sol, primeros planos y espejos',
    },
    'couple-cinema': {
      title: 'Serie Pareja de Cine',
      subtitle: 'Abrazo en playa, adoquines, bistró y coche',
    },
    'friends-collective': {
      title: 'Colectivo Amigos y Grupo',
      subtitle: 'Paseo urbano, picnic, playa y azotea',
    },
    'solo-everyday-cafe': {
      title: 'Solo Café y Mañana',
      subtitle: 'Café en balcón, lectura, tumbona y espejo',
    },
    'celebration-sunset': {
      title: 'Celebración y Hora Dorada',
      subtitle: 'Bengala, picnic, cumpleaños y cena a velas',
    },
  },
  it: {
    'editorial-street': {
      title: 'Serie Strada Editoriale',
      subtitle: 'Ombre architettoniche, strisce e monocromo',
    },
    'night-flash-35mm': {
      title: 'Flash Notturno 35mm',
      subtitle: 'Flash diretto, stelline, neon e terrazze',
    },
    'golden-hour-archive': {
      title: 'Archivio Ora d’Oro',
      subtitle: 'Costa, cabrio al tramonto, terrazza e mare',
    },
    'portrait-85mm': {
      title: 'Studio Ritratto 85mm',
      subtitle: 'Raggio di sole, primi piani e specchi',
    },
    'couple-cinema': {
      title: 'Serie Coppia Cinema',
      subtitle: 'Abbraccio in riva, vicoli, bistrot e cabrio',
    },
    'friends-collective': {
      title: 'Collettivo Amici e Gruppi',
      subtitle: 'Passeggiata, picnic al tramonto, mare e rooftop',
    },
    'solo-everyday-cafe': {
      title: 'Solo Caffè e Mattina',
      subtitle: 'Caffè sul balcone, lettura, lettino e specchio',
    },
    'celebration-sunset': {
      title: 'Festa e Momenti d’Oro',
      subtitle: 'Stelline, picnic al tramonto, candeline e cena',
    },
  },
};

const POSE_COPY: Record<'de' | 'fr' | 'es' | 'it', Record<string, LocalizedPoseCopy>> = {
  de: {
    'pose-street-arch': {
      title: 'Spaziergang unter Steinbögen',
      subtitle: 'Blick über die Schulter, natürliches Straßenlicht',
      focalNote: 'Kamera auf Hüfthöhe halten, eine Schulter leicht zurücknehmen und diagonal rahmen.',
    },
    'pose-couple-city-walk': {
      title: 'Altstadt-Spaziergang zu zweit',
      subtitle: 'Hand in Hand, warmes Gegenlicht',
      focalNote: 'Langsam gehen und einander anblicken; mit 35mm die Gassen-Perspektive und das goldene Gegenlicht einfangen.',
    },
    'pose-cafe-window': {
      title: 'Espresso am Fensterlicht',
      subtitle: 'Hand am Kinn, weiches Seitenlicht',
      focalNote: 'Gesicht um 45° zum Fenster drehen und den Ellbogen locker auf den Tisch stützen.',
    },
    'pose-stairs-fashion-seated': {
      title: 'Museumsstufen Editorial',
      subtitle: 'Travertinstufen, lässige Dreiviertel-Haltung',
      focalNote: 'Knie leicht zur Seite neigen, einen Arm locker ablegen und die Stufenlinien bei 50mm waagerecht ausrichten.',
    },
    'pose-mirror-studio': {
      title: 'Minimaler Spiegel-Frame',
      subtitle: 'Weiches Tageslicht, ruhige Haltung',
      focalNote: 'Leicht schräg zum Spiegel stehen und die Kamera auf Brusthöhe halten, damit das Gesicht frei bleibt.',
    },
    'pose-car-interior-golden': {
      title: 'Goldene Stunde im Auto',
      subtitle: 'Offenes Fenster, warmer Blick über die Schulter',
      focalNote: 'Arm locker auf den Fensterrahmen legen und bei 35mm aus dem Innenraum Blick und Küstenstraße verbinden.',
    },
    'pose-friends-bistro': {
      title: 'Freunde im Straßenbistro',
      subtitle: 'Zwei Freunde, echtes Lachen beim Kaffee',
      focalNote: 'Leicht zueinander neigen und knapp über Tischhöhe mit 28mm Weitwinkel fotografieren.',
    },
    'pose-night-dinner-candle': {
      title: 'Abendessen bei Kerzenlicht',
      subtitle: 'Kristallglas, warmes Bistro-Ambience',
      focalNote: 'Die Kerze im Vordergrund lassen für warmes Gesichtslicht; 50mm verwandelt den Hintergrund in weiches Bokeh.',
    },
    'pose-rooftop-terrace': {
      title: 'Mittelmeer-Terrasse im Abendlicht',
      subtitle: 'Weites 28mm-Panorama, ruhiger Blick zurück',
      focalNote: 'Eine Hand auf die Steinbrüstung legen und bei 28mm Horizont und Sonnenuntergang einfangen.',
    },
    'pose-couple-cafe-table': {
      title: 'Morgenkaffee im Bistro',
      subtitle: 'Marmortisch, Espresso und warmes Lächeln',
      focalNote: 'Am Fenster leicht zueinander drehen und beide Gesichter mit 50mm harmonisch im Seitenlicht rahmen.',
    },
    'pose-birthday-flash': {
      title: 'Kerzenlicht & Analog-Blitz',
      subtitle: 'Geburtstagstorte, warmer 90er-Direktblitz',
      focalNote: 'Kinn sanft auf die Hände stützen und die Kerzen im Vordergrund bei 35mm festhalten.',
    },
    'pose-friends-beach-sunset': {
      title: 'Strand-Trio im Abendlicht',
      subtitle: 'Arm in Arm am Wasser, Blick über die Schulter',
      focalNote: 'Mit dem Rücken zur Kamera stehen, gemeinsam kurz zurückblicken und bei 28mm das Meereslicht einfangen.',
    },
    'pose-car-coastal': {
      title: 'Küstenstraße & Klassik-Coupé',
      subtitle: 'Lässig am Wagen im Abendlicht',
      focalNote: 'Leicht an die Tür lehnen, einen Fuß vorstellen und bei 35mm die Küstenstraße sichtbar lassen.',
    },
    'pose-mirror-elevator-flash': {
      title: 'Chrom-Aufzug Blitz-Look',
      subtitle: 'Gebürsteter Stahl, minimalistischer Streetstyle',
      focalNote: 'Eine Hand in die Tasche stecken, leicht in die Ecke lehnen und die Metalllinien bei 28mm gerade halten.',
    },
    'pose-closeup-curtain': {
      title: '85mm Vorhang-Porträt',
      subtitle: 'Weiches Fensterlicht, klarer Nahfokus',
      focalNote: 'Schulter leicht eindrehen, direkt in die Linse blicken und den Hintergrund mit 85mm beruhigen.',
    },
    'pose-group-rooftop-night': {
      title: 'Rooftop-Crew Nachtblitz',
      subtitle: '90er-Direktblitz vor Skyline-Lichtern',
      focalNote: 'Schulter an Schulter zusammenrücken, die Skyline ins obere Drittel setzen und bei 28mm mit Blitz auslösen.',
    },
    'pose-couple-coast': {
      title: 'Küstenpromenade im Abendlicht',
      subtitle: 'Warmes Gegenlicht, natürliche Umarmung',
      focalNote: 'Horizont im oberen Drittel platzieren und warmes Streiflicht über beide Schultern fallen lassen.',
    },
    'pose-concrete-editorial': {
      title: 'Architektur-Licht & Schatten',
      subtitle: 'Hand in der Tasche, klare Dreiviertel-Haltung',
      focalNote: 'Die Schattenkante nahe am Profil platzieren und den Kopf sanft zur Schulter neigen.',
    },
    'pose-mediterranean-rock': {
      title: 'Mittelmeer-Felsen am Horizont',
      subtitle: 'Entspannte Sitzpose, weiter Meerblick',
      focalNote: 'Mit einer Hand leicht nach hinten abstützen und ruhig in Richtung Horizont blicken.',
    },
    'pose-night-direct-flash': {
      title: 'Nachtblitz auf der Straße',
      subtitle: '35mm Direktblitz, urbane Lichter',
      focalNote: 'Etwa 1,5m vor der Kamera stehen und eine Schulter leicht in den Direktblitz drehen.',
    },
    'pose-cafe-closeup': {
      title: 'Nahporträt — Pariser Café',
      subtitle: '85mm Fensterprofil & sanftes Espresso-Bokeh',
      focalNote: 'Auf Augenhöhe im 85mm-Quadrat rahmen, zum Fensterlicht drehen und die Finger sanft ans Kinn legen.',
    },
    'pose-street-monochrome': {
      title: 'Editorial Walk — Noir',
      subtitle: '24mm Schwarzweiß-Kolonnade im Schritt',
      focalNote: 'Die Bögen bei 24mm als Rahmen nutzen und den Moment mitten im Lichtstrahl festhalten.',
    },
    'pose-mirror-bw': {
      title: 'Spiegelstudie — 50mm Silber',
      subtitle: 'Klassische monochrome Studio-Haltung',
      focalNote: 'Bei 50mm den ganzen Spiegel ausbalancieren, Kamera auf Brusthöhe halten und Seitenlicht nutzen.',
    },
    'pose-beach-wide': {
      title: 'Weite Küstenbucht — 24mm',
      subtitle: 'Türkisblaue Bucht & entspannte Sitzpose',
      focalNote: 'Mit 24mm im 4:3-Format helle Kalkfelsen und türkise Bucht harmonisch ausbalancieren.',
    },
    'pose-street-crosswalk-motion': {
      title: 'Schritt über den Zebrastreifen',
      subtitle: 'Natürliche Bewegung, Lächeln über die Schulter',
      focalNote: 'Locker über den Zebrastreifen gehen und kurz zurückblicken; 35mm fängt Mantelbewegung und Straße ein.',
    },
    'pose-couple-beach-embrace': {
      title: 'Umarmung am Strand-Sonnenuntergang',
      subtitle: 'Stirn an Stirn am Wasser, goldenes Gegenlicht',
      focalNote: 'Barfuß am Wasser stehen, Stirn sanft anlehnen und mit 50mm das goldene Gegenlicht einrahmen.',
    },
    'pose-cafe-book-reading': {
      title: 'Buch & Eiskaffee am Fenster',
      subtitle: 'Nachmittagslicht, ruhiger Blick auf die Seiten',
      focalNote: 'Den Blick ruhig im Buch lassen und diagonal über den Holztisch mit 50mm fotografieren.',
    },
    'pose-birthday-sparkler-night': {
      title: 'Wunderkerze bei Nacht',
      subtitle: 'Funkelndes Licht, spontane Geburtstagsfreude',
      focalNote: 'Wunderkerze leicht vor und neben das Gesicht halten, damit die Funken bei 35mm dein Lächeln erhellen.',
    },
    'pose-car-convertible-dusk': {
      title: 'Klassik-Cabrio an der Küstenklippe',
      subtitle: 'Paar am Kotflügel im Abendlicht',
      focalNote: 'Locker an den Kotflügel lehnen, Richtung Meer blicken und bei 28mm Wagen und Küstenstraße einfangen.',
    },
    'pose-mirror-boutique-full': {
      title: 'Bogenspiegel Ganzkörper-Look',
      subtitle: 'Ärmel-Detail vor hohem Loft-Spiegel',
      focalNote: 'Kurz auf die Manschette blicken, während 28mm sowohl deine Haltung als auch die Rückansicht im Spiegel zeigt.',
    },
    'pose-friends-street-laugh': {
      title: 'Drei Freunde auf der Allee',
      subtitle: 'Nebeneinander im Schritt, echtes Lachen',
      focalNote: 'Nebeneinander plaudernd gehen, während der Fotograf rückwärts gehend bei 28mm alle Schritte festhält.',
    },
    'pose-closeup-sunbeam-profile': {
      title: '85mm Sonnenstrahl-Porträt',
      subtitle: 'Goldener Lichtstreifen über den Augen',
      focalNote: 'Den schmalen Sonnenstrahl genau auf die Augen legen und mit 85mm den Ausdruck ruhig isolieren.',
    },
    'pose-beach-sunbed-hat': {
      title: 'Strandliege & Strohhut',
      subtitle: 'Sommerliche Ruhe, Hand an der Hutkrempe',
      focalNote: 'Eine Hand locker an die Hutkrempe legen und entspannt lächeln; 35mm lässt das Meer weich verschwimmen.',
    },
    'pose-night-neon-crosswalk': {
      title: 'Neon-Nacht nach dem Regen',
      subtitle: 'Am Geländer gelehnt, warmes Stadt-Bokeh',
      focalNote: 'Ellbogen locker ans Geländer lehnen und leicht ins Straßenlicht blicken; 50mm zaubert weiches Bokeh.',
    },
    'pose-balcony-morning-coffee': {
      title: 'Morgenkaffee auf dem Balkon',
      subtitle: 'Schmiedeeisen, Morgensonne & Küstenblick',
      focalNote: 'Seitlich ans Geländer lehnen, Tasse leicht nach vorn halten und das Gesicht bei 35mm in die Morgensonne heben.',
    },
    'pose-group-picnic-sunset': {
      title: 'Picknick-Anstoß im Abendlicht',
      subtitle: 'Vier Freunde auf Leinendecke im Sonnenglanz',
      focalNote: 'Im offenen Halbkreis sitzen, Gläser zur Mitte heben und mit 24mm das warme Gegenlicht durch die Bäume einfangen.',
    },
  },
  fr: {
    'pose-street-arch': {
      title: 'Promenade sous les arches',
      subtitle: 'Regard par-dessus l’épaule, lumière naturelle',
      focalNote: 'Tenez la caméra à hauteur de taille, reculez une épaule et cadrez légèrement en diagonale.',
    },
    'pose-couple-city-walk': {
      title: 'Balade en couple sur les pavés',
      subtitle: 'Main dans la main, contre-jour doré',
      focalNote: 'Marchez doucement en vous regardant ; cadrez la ruelle et la lumière dorée au 35mm.',
    },
    'pose-cafe-window': {
      title: 'Espresso près de la fenêtre',
      subtitle: 'Main près du menton, lumière latérale douce',
      focalNote: 'Tournez le visage à 45° vers la fenêtre et posez légèrement le coude sur la table.',
    },
    'pose-stairs-fashion-seated': {
      title: 'Éditorial sur marches de musée',
      subtitle: 'Marches en travertin, posture assise fluide',
      focalNote: 'Inclinez les genoux de côté, posez un bras naturellement et gardez les marches droites au 50mm.',
    },
    'pose-mirror-studio': {
      title: 'Portrait miroir minimaliste',
      subtitle: 'Lumière du jour douce, posture posée',
      focalNote: 'Placez-vous légèrement de biais face au miroir, appareil à hauteur de poitrine, visage dégagé.',
    },
    'pose-car-interior-golden': {
      title: 'Heure dorée en voiture',
      subtitle: 'Bras à la fenêtre ouverte, regard chaleureux',
      focalNote: 'Posez le bras sur la portière ouverte et cadrez au 35mm pour saisir votre regard et la route côtière.',
    },
    'pose-friends-bistro': {
      title: 'Amies au bistro de rue',
      subtitle: 'Deux amies, rire spontané autour du café',
      focalNote: 'Rapprochez-vous doucement et cadrez juste au-dessus de la table au grand-angle 28mm.',
    },
    'pose-night-dinner-candle': {
      title: 'Dîner intime à la bougie',
      subtitle: 'Verre en cristal, lueur chaude tamisée',
      focalNote: 'Gardez la bougie au premier plan pour illuminer le visage ; le 50mm adoucit les lumières en bokeh.',
    },
    'pose-rooftop-terrace': {
      title: 'Terrasse méditerranéenne',
      subtitle: 'Vue large 28mm, doux regard en arrière',
      focalNote: 'Posez une main sur la balustrade en pierre et incluez l’horizon couchant au 28mm.',
    },
    'pose-couple-cafe-table': {
      title: 'Matin bistro en couple',
      subtitle: 'Table en marbre, espresso et sourire complice',
      focalNote: 'Penchez-vous légèrement l’un vers l’autre près de la fenêtre et cadrez au 50mm.',
    },
    'pose-birthday-flash': {
      title: 'Bougies & flash analogique',
      subtitle: 'Gâteau d’anniversaire, flash direct années 90',
      focalNote: 'Posez le menton sur vos mains avec les bougies au premier plan au 35mm.',
    },
    'pose-friends-beach-sunset': {
      title: 'Trio sur la plage au crépuscule',
      subtitle: 'Bras dessus bras dessous, regard complice',
      focalNote: 'Face à la mer, tournez simultanément la tête vers l’objectif au 28mm grand-angle.',
    },
    'pose-car-coastal': {
      title: 'Coupé classique sur la côte',
      subtitle: 'Appuyé contre la voiture au crépuscule',
      focalNote: 'Appuyez-vous légèrement contre la portière, croisez une cheville et gardez la route côtière au 35mm.',
    },
    'pose-mirror-elevator-flash': {
      title: 'Flash ascenseur acier brossé',
      subtitle: 'Reflet chrome, allure streetwear minimaliste',
      focalNote: 'Glissez une main en poche, adossez-vous légèrement et gardez les lignes verticales droites au 28mm.',
    },
    'pose-closeup-curtain': {
      title: 'Portrait 85mm au rideau',
      subtitle: 'Lumière filtrée, mise au point rapprochée',
      focalNote: 'Tournez légèrement l’épaule et fixez l’objectif au 85mm pour isoler le portrait.',
    },
    'pose-group-rooftop-night': {
      title: 'Flash groupe sur rooftop',
      subtitle: 'Flash direct années 90 devant la skyline',
      focalNote: 'Rapprochez-vous épaule contre épaule avec la ville en arrière-plan et déclenchez au 28mm.',
    },
    'pose-couple-coast': {
      title: 'Promenade côtière dorée',
      subtitle: 'Contre-jour chaud, étreinte naturelle',
      focalNote: 'Alignez l’horizon sur le tiers supérieur pour laisser la lumière frôler les épaules.',
    },
    'pose-concrete-editorial': {
      title: 'Ombre architecturale',
      subtitle: 'Main en poche, posture trois-quarts nette',
      focalNote: 'Placez la limite d’ombre près du profil et inclinez légèrement la tête.',
    },
    'pose-mediterranean-rock': {
      title: 'Rochers de Méditerranée',
      subtitle: 'Posture assise détendue, horizon marin',
      focalNote: 'Prenez appui d’une main vers l’arrière et portez le regard paisiblement vers la mer.',
    },
    'pose-night-direct-flash': {
      title: 'Flash direct de minuit',
      subtitle: 'Grain analogique, lumières urbaines',
      focalNote: 'Placez-vous à 1,5m de l’objectif et avancez légèrement une épaule face au flash.',
    },
    'pose-cafe-closeup': {
      title: 'Portrait serré — Café parisien',
      subtitle: 'Profil 85mm à la fenêtre et bokeh espresso',
      focalNote: 'Cadrez au niveau des yeux en carré 85mm, visage tourné vers la fenêtre et doigts près du menton.',
    },
    'pose-street-monochrome': {
      title: 'Marche éditoriale — Noir',
      subtitle: 'Colonnade monochrome grand-angle 24mm',
      focalNote: 'Cadrez les arches en 24mm et saisissez le pas en traversant le rayon de lumière.',
    },
    'pose-mirror-bw': {
      title: 'Étude miroir — 50mm Argent',
      subtitle: 'Posture studio monochrome intemporelle',
      focalNote: 'Équilibrez la silhouette dans le miroir au 50mm avec la caméra à hauteur de poitrine.',
    },
    'pose-beach-wide': {
      title: 'Crique côtière large — 24mm',
      subtitle: 'Crique turquoise et posture assise naturelle',
      focalNote: 'Équilibrez rochers clairs et crique turquoise en 24mm grand-angle format 4:3.',
    },
    'pose-street-crosswalk-motion': {
      title: 'Pas vif sur passage piéton',
      subtitle: 'Mouvement naturel, sourire par-dessus l’épaule',
      focalNote: 'Traversez d’un pas fluide en tournant doucement la tête ; le 35mm saisit le trench en mouvement.',
    },
    'pose-couple-beach-embrace': {
      title: 'Étreinte sur la plage dorée',
      subtitle: 'Front contre front au bord des vagues',
      focalNote: 'Pieds nus près des vagues, front contre front ; cadrez le contre-jour doré au 50mm.',
    },
    'pose-cafe-book-reading': {
      title: 'Lecture calme au café',
      subtitle: 'Lumière d’après-midi, livre ouvert et café glacé',
      focalNote: 'Gardez le regard posé sur les pages et cadrez en diagonale sur la table au 50mm.',
    },
    'pose-birthday-sparkler-night': {
      title: 'Cierge magique de minuit',
      subtitle: 'Étincelles dorées, joie nocturne en 35mm',
      focalNote: 'Tenez le cierge légèrement devant et de côté au 35mm pour laisser les étincelles illuminer votre sourire.',
    },
    'pose-car-convertible-dusk': {
      title: 'Cabriolet classique sur la falaise',
      subtitle: 'Couple appuyé sur l’aile au crépuscule',
      focalNote: 'Appuyez-vous détendus sur l’aile avant en regardant la mer ; saisissez voiture et falaises au 28mm.',
    },
    'pose-mirror-boutique-full': {
      title: 'Miroir cintré plein pied',
      subtitle: 'Geste sur la manchette devant grand miroir',
      focalNote: 'Baissez le regard en ajustant votre poignet afin que le 28mm capte aussi votre reflet dans le miroir.',
    },
    'pose-friends-street-laugh': {
      title: 'Trio riant sur l’avenue',
      subtitle: 'Pas synchronisés dans la rue pavée',
      focalNote: 'Marchez côte à côte en riant naturellement tandis que le 28mm saisit vos pas et la perspective.',
    },
    'pose-closeup-sunbeam-profile': {
      title: 'Portrait 85mm rayon de soleil',
      subtitle: 'Faisceau doré sur le regard, mur sombre',
      focalNote: 'Placez la bande de lumière oblique exactement sur les yeux et isolez l’expression au 85mm.',
    },
    'pose-beach-sunbed-hat': {
      title: 'Transat rayé et chapeau de paille',
      subtitle: 'Détente estivale, main sur le bord du chapeau',
      focalNote: 'Effleurez le bord du chapeau avec un sourire doux ; le 35mm floute délicatement la mer turquoise.',
    },
    'pose-night-neon-crosswalk': {
      title: 'Rue néon après la pluie',
      subtitle: 'Appuyé au garde-corps, bokeh urbain chaud',
      focalNote: 'Posez un coude sur la rambarde vers la lueur de la rue ; le 50mm fond les néons en bokeh doux.',
    },
    'pose-balcony-morning-coffee': {
      title: 'Café matinal au balcon',
      subtitle: 'Fer forgé, soleil levant et toits côtiers',
      focalNote: 'Appuyez-vous de profil sur la balustrade avec votre tasse et levez le visage vers le soleil au 35mm.',
    },
    'pose-group-picnic-sunset': {
      title: 'Toast pique-nique heure dorée',
      subtitle: 'Quatre amis sur plaid en lin au soleil',
      focalNote: 'Asseyez-vous en demi-cercle en levant vos verres au centre ; le 24mm capte les rayons à travers les arbres.',
    },
  },
  es: {
    'pose-street-arch': {
      title: 'Paseo bajo arcos de piedra',
      subtitle: 'Mirada sobre el hombro, luz natural urbana',
      focalNote: 'Sostén la cámara a la altura de la cintura, gira un hombro atrás y encuadra en ligera diagonal.',
    },
    'pose-couple-city-walk': {
      title: 'Paseo en pareja por adoquines',
      subtitle: 'De la mano, contraluz cálido al atardecer',
      focalNote: 'Caminad despacio mirándoos; captad la perspectiva de la calle y la luz dorada en 35mm.',
    },
    'pose-cafe-window': {
      title: 'Espresso junto a la ventana',
      subtitle: 'Mano cerca del mentón, luz lateral suave',
      focalNote: 'Gira el rostro 45° hacia la luz de la ventana y apoya el codo suavemente en la mesa.',
    },
    'pose-stairs-fashion-seated': {
      title: 'Editorial en escalinata de museo',
      subtitle: 'Escalones de travertino, postura relajada',
      focalNote: 'Inclina las rodillas hacia un lado, apoya un brazo con soltura y mantén los escalones rectos en 50mm.',
    },
    'pose-mirror-studio': {
      title: 'Retrato minimalista en espejo',
      subtitle: 'Luz suave de día, postura serena',
      focalNote: 'Colócate en ligero ángulo frente al espejo con la cámara a la altura del pecho y el rostro libre.',
    },
    'pose-car-interior-golden': {
      title: 'Hora dorada desde el coche',
      subtitle: 'Ventanilla abierta, mirada cálida atrás',
      focalNote: 'Apoya el brazo en la ventanilla abierta y dispara en 35mm integrando tu mirada y la carretera costera.',
    },
    'pose-friends-bistro': {
      title: 'Amigas en bistró callejero',
      subtitle: 'Dos amigas, risa espontánea con café',
      focalNote: 'Acercaos ligeramente y encuadrad justo por encima de la mesa con gran angular de 28mm.',
    },
    'pose-night-dinner-candle': {
      title: 'Cena íntima a la luz de velas',
      subtitle: 'Copa de cristal, luz cálida tenue',
      focalNote: 'Deja la vela en primer plano para iluminar el rostro; 50mm funde el fondo en bokeh suave.',
    },
    'pose-rooftop-terrace': {
      title: 'Terraza mediterránea al ocaso',
      subtitle: 'Vista amplia 28mm, mirada atrás suave',
      focalNote: 'Apoya una mano en la barandilla de piedra e incluye el horizonte del atardecer en 28mm.',
    },
    'pose-couple-cafe-table': {
      title: 'Desayuno bistró en pareja',
      subtitle: 'Mesa de mármol, café y sonrisa cómplice',
      focalNote: 'Inclinaos suavemente el uno hacia el otro junto a la ventana y encuadrad ambos gestos en 50mm.',
    },
    'pose-birthday-flash': {
      title: 'Velas y flash analógico',
      subtitle: 'Pastel de cumpleaños, flash directo años 90',
      focalNote: 'Apoya suavemente la barbilla en las manos con las velas en primer plano a 35mm.',
    },
    'pose-friends-beach-sunset': {
      title: 'Trío en la orilla al atardecer',
      subtitle: 'Abrazadas frente al mar, mirada atrás',
      focalNote: 'De espaldas a la cámara, girad la mirada a la vez y captad el atardecer en 28mm.',
    },
    'pose-car-coastal': {
      title: 'Coupé clásico en carretera costera',
      subtitle: 'Apoyada junto al coche al anochecer',
      focalNote: 'Apóyate ligeramente en la puerta, cruza un tobillo y deja ver la carretera costera en 35mm.',
    },
    'pose-mirror-elevator-flash': {
      title: 'Flash en ascensor de acero',
      subtitle: 'Reflejo metálico, estilo urbano sobrio',
      focalNote: 'Lleva una mano al bolsillo, apóyate cerca de la esquina y mantén verticales las líneas en 28mm.',
    },
    'pose-closeup-curtain': {
      title: 'Retrato 85mm junto a cortina',
      subtitle: 'Luz difusa de ventana, enfoque cercano',
      focalNote: 'Gira ligeramente el hombro y mira directo al objetivo en 85mm para aislar el retrato.',
    },
    'pose-group-rooftop-night': {
      title: 'Flash nocturno en azotea',
      subtitle: 'Grupo de amigos, flash directo años 90',
      focalNote: 'Juntaos hombro con hombro con el horizonte iluminado detrás y disparad con flash en 28mm.',
    },
    'pose-couple-coast': {
      title: 'Paseo costero en hora dorada',
      subtitle: 'Contraluz cálido, abrazo natural',
      focalNote: 'Alinea el horizonte en el tercio superior y deja que la luz envuelva ambos hombros.',
    },
    'pose-concrete-editorial': {
      title: 'Luz y sombra arquitectónica',
      subtitle: 'Mano en el bolsillo, perfil tres cuartos',
      focalNote: 'Acerca el borde de sombra al rostro e inclina suavemente la cabeza hacia el hombro.',
    },
    'pose-mediterranean-rock': {
      title: 'Rocas del Mediterráneo',
      subtitle: 'Postura sentada natural, mar abierto',
      focalNote: 'Apóyate suavemente con un brazo atrás y dirige la mirada hacia el horizonte.',
    },
    'pose-night-direct-flash': {
      title: 'Flash directo nocturno',
      subtitle: 'Textura analógica, luces de ciudad',
      focalNote: 'Colócate a 1,5m de la cámara y adelanta ligeramente un hombro hacia el flash directo.',
    },
    'pose-cafe-closeup': {
      title: 'Primer plano — Café de París',
      subtitle: 'Perfil 85mm junto a ventana y bokeh suave',
      focalNote: 'Encuadra a la altura de los ojos en 85mm cuadrado, girando hacia la ventana con los dedos cerca del mentón.',
    },
    'pose-street-monochrome': {
      title: 'Caminata editorial — Noir',
      subtitle: 'Columnata en blanco y negro gran angular 24mm',
      focalNote: 'Usa los arcos en 24mm como marco natural y captura el paso justo en el haz de luz.',
    },
    'pose-mirror-bw': {
      title: 'Estudio en espejo — 50mm Plata',
      subtitle: 'Postura clásica monocroma de estudio',
      focalNote: 'Equilibra el cuerpo entero en el espejo a 50mm con la cámara al pecho y luz lateral.',
    },
    'pose-beach-wide': {
      title: 'Cala costera amplia — 24mm',
      subtitle: 'Cala turquesa y postura sentada relajada',
      focalNote: 'Equilibra las rocas claras y la cala turquesa con gran angular 24mm en formato 4:3.',
    },
    'pose-street-crosswalk-motion': {
      title: 'Paso en cruce soleado',
      subtitle: 'Movimiento natural, mirada atrás con sonrisa',
      focalNote: 'Cruza a ritmo natural mirando brevemente atrás; el 35mm captura el movimiento del abrigo y la calle.',
    },
    'pose-couple-beach-embrace': {
      title: 'Abrazo en la orilla al ocaso',
      subtitle: 'Frente con frente junto al mar dorado',
      focalNote: 'Descalzos junto a las olas, juntad las frentes y enmarcad la luz dorada de contraluz en 50mm.',
    },
    'pose-cafe-book-reading': {
      title: 'Lectura tranquila en café',
      subtitle: 'Luz de tarde, libro abierto y café frío',
      focalNote: 'Mantén la mirada en las páginas y dispara en diagonal sobre la mesa de madera con 50mm.',
    },
    'pose-birthday-sparkler-night': {
      title: 'Bengala nocturna de celebración',
      subtitle: 'Chispas cálidas, alegría espontánea en 35mm',
      focalNote: 'Sostén la bengala ligeramente adelantada y a un lado en 35mm para iluminar tu rostro con las chispas.',
    },
    'pose-car-convertible-dusk': {
      title: 'Descapotable clásico en acantilado',
      subtitle: 'Pareja apoyada en el capó al atardecer',
      focalNote: 'Apoyaos relajados en el guardabarros mirando la costa; abarcad coche y acantilados con 28mm.',
    },
    'pose-mirror-boutique-full': {
      title: 'Espejo arqueado de cuerpo entero',
      subtitle: 'Detalle del puño frente a espejo alto',
      focalNote: 'Mira hacia abajo ajustando el puño para que el 28mm incluya tu pose y el reflejo completo.',
    },
    'pose-friends-street-laugh': {
      title: 'Tres amigos caminando en avenida',
      subtitle: 'Paso sincronizado y risas espontáneas',
      focalNote: 'Caminad lado a lado conversando mientras el 28mm captura el movimiento y la simetría de la calle.',
    },
    'pose-closeup-sunbeam-profile': {
      title: 'Retrato 85mm en haz de sol',
      subtitle: 'Franja de luz dorada sobre los ojos',
      focalNote: 'Coloca el rayo diagonal de sol justo sobre la mirada y aísla la expresión con 85mm.',
    },
    'pose-beach-sunbed-hat': {
      title: 'Tumbona y sombrero de paja',
      subtitle: 'Descanso veraniego, mano en el ala',
      focalNote: 'Apoya una mano suavemente en el sombrero sonriendo al sol; 35mm suaviza el mar turquesa detrás.',
    },
    'pose-night-neon-crosswalk': {
      title: 'Calle neón tras la lluvia',
      subtitle: 'Apoyado en barandilla, bokeh urbano cálido',
      focalNote: 'Apoya un codo en la barandilla mirando hacia el brillo urbano; 50mm crea un bokeh nocturno cinematográfico.',
    },
    'pose-balcony-morning-coffee': {
      title: 'Café de mañana en el balcón',
      subtitle: 'Barandilla de forja, sol suave y costa',
      focalNote: 'Apóyate de lado sosteniendo la taza hacia afuera y eleva el rostro al sol matinal en 35mm.',
    },
    'pose-group-picnic-sunset': {
      title: 'Brindis picnic en hora dorada',
      subtitle: 'Cuatro amigos en manta de lino al ocaso',
      focalNote: 'Sentaos en semicírculo alzando las copas al centro; el 24mm atrapa los destellos entre los árboles.',
    },
  },
  it: {
    'pose-street-arch': {
      title: 'Passeggiata sotto gli archi',
      subtitle: 'Sguardo oltre la spalla, luce naturale',
      focalNote: 'Tieni la fotocamera all’altezza della vita, arretra una spalla e inquadra leggermente in diagonale.',
    },
    'pose-couple-city-walk': {
      title: 'Passeggiata di coppia nei vicoli',
      subtitle: 'Mano nella mano, controluce dorato',
      focalNote: 'Camminate lentamente guardandovi; cogliete la prospettiva in pietra e la luce calda a 35mm.',
    },
    'pose-cafe-window': {
      title: 'Espresso alla luce della finestra',
      subtitle: 'Mano vicino al mento, luce laterale morbida',
      focalNote: 'Ruota il viso di 45° verso la finestra e appoggia leggermente il gomito sul tavolo.',
    },
    'pose-stairs-fashion-seated': {
      title: 'Editoriale sui gradini del museo',
      subtitle: 'Travertino chiaro, posa seduta naturale',
      focalNote: 'Inclina le ginocchia di lato, poggia un braccio con leggerezza e mantieni i gradini dritti a 50mm.',
    },
    'pose-mirror-studio': {
      title: 'Ritratto allo specchio minimale',
      subtitle: 'Luce naturale morbida, posa composta',
      focalNote: 'Posizionati leggermente di sbieco rispetto allo specchio con la camera al petto e il volto libero.',
    },
    'pose-car-interior-golden': {
      title: 'Ora d’oro in auto',
      subtitle: 'Finestrino aperto, sguardo caldo indietro',
      focalNote: 'Appoggia il braccio sul finestrino aperto e scatta a 35mm unendo sguardo e strada costiera.',
    },
    'pose-friends-bistro': {
      title: 'Amiche al bistrot su strada',
      subtitle: 'Due amiche, risata spontanea davanti al caffè',
      focalNote: 'Avvicinatevi leggermente e inquadrate appena sopra il tavolo con grandangolo 28mm.',
    },
    'pose-night-dinner-candle': {
      title: 'Cena intima a lume di candela',
      subtitle: 'Calice di cristallo, luce calda soffusa',
      focalNote: 'Tieni la candela in primo piano per scaldare il viso; il 50mm trasforma lo sfondo in bokeh morbido.',
    },
    'pose-rooftop-terrace': {
      title: 'Terrazza mediterranea al tramonto',
      subtitle: 'Vista ampia 28mm, dolce sguardo indietro',
      focalNote: 'Poggia una mano sul parapetto in pietra e includi l’orizzonte al tramonto a 28mm.',
    },
    'pose-couple-cafe-table': {
      title: 'Colazione al bistrot in coppia',
      subtitle: 'Tavolo in marmo, caffè e sorriso spontaneo',
      focalNote: 'Avvicinatevi vicino alla finestra e incorniciate entrambi i sorrisi con la luce laterale a 50mm.',
    },
    'pose-birthday-flash': {
      title: 'Candeline e flash analogico',
      subtitle: 'Torta di compleanno, flash diretto anni ’90',
      focalNote: 'Appoggia dolcemente il mento sulle mani con le candeline in primo piano a 35mm.',
    },
    'pose-friends-beach-sunset': {
      title: 'Trio in riva al mare al tramonto',
      subtitle: 'Abbracciate sulla battigia, sguardo indietro',
      focalNote: 'Di spalle verso il mare, voltatevi insieme verso l’obiettivo scattando ampio a 28mm.',
    },
    'pose-car-coastal': {
      title: 'Coupé classica sulla litoranea',
      subtitle: 'Posa rilassata accanto all’auto al tramonto',
      focalNote: 'Appoggiati leggermente alla portiera, incrocia una caviglia e lascia la costa sullo sfondo a 35mm.',
    },
    'pose-mirror-elevator-flash': {
      title: 'Flash in ascensore d’acciaio',
      subtitle: 'Riflesso cromato, stile urbano essenziale',
      focalNote: 'Una mano in tasca, schiena vicina all’angolo e linee verticali ben dritte a 28mm.',
    },
    'pose-closeup-curtain': {
      title: 'Ritratto 85mm alla tenda',
      subtitle: 'Luce diffusa, fuoco ravvicinato nitido',
      focalNote: 'Ruota leggermente la spalla e guarda in camera a 85mm per isolare il ritratto.',
    },
    'pose-group-rooftop-night': {
      title: 'Flash di gruppo sul rooftop',
      subtitle: 'Flash diretto anni ’90 davanti allo skyline',
      focalNote: 'Stringetevi spalla a spalla con le luci della città sopra e scattate a 28mm con flash.',
    },
    'pose-couple-coast': {
      title: 'Passeggiata sul lungomare',
      subtitle: 'Controluce caldo, abbraccio spontaneo',
      focalNote: 'Allinea l’orizzonte sul terzo superiore lasciando scivolare il sole sulle spalle.',
    },
    'pose-concrete-editorial': {
      title: 'Luce e ombra architettonica',
      subtitle: 'Mano in tasca, posa di tre quarti nitida',
      focalNote: 'Avvicina la linea d’ombra al profilo e inclina leggermente la testa.',
    },
    'pose-mediterranean-rock': {
      title: 'Scogli del Mediterraneo',
      subtitle: 'Posa seduta naturale, mare aperto',
      focalNote: 'Appoggiati leggermente indietro con un braccio e rivolgi lo sguardo all’orizzonte.',
    },
    'pose-night-direct-flash': {
      title: 'Flash diretto notturno',
      subtitle: 'Grana analogica, luci urbane sfocate',
      focalNote: 'Resta a circa 1,5m dall’obiettivo e avanza leggermente una spalla verso il flash.',
    },
    'pose-cafe-closeup': {
      title: 'Primo piano — Caffè parigino',
      subtitle: 'Profilo 85mm alla finestra e bokeh morbido',
      focalNote: 'Inquadra all’altezza degli occhi in quadrato 85mm, volto verso la luce e dita vicine al mento.',
    },
    'pose-street-monochrome': {
      title: 'Camminata editoriale — Noir',
      subtitle: 'Colonnato in bianco e nero grandangolo 24mm',
      focalNote: 'Usa gli archi a 24mm come cornice naturale e cogli il passo dentro il fascio di luce.',
    },
    'pose-mirror-bw': {
      title: 'Studio allo specchio — 50mm Argento',
      subtitle: 'Posa classica monocroma da studio',
      focalNote: 'Bilancia la figura intera nello specchio a 50mm con luce laterale e camera al petto.',
    },
    'pose-beach-wide': {
      title: 'Baia costiera ampia — 24mm',
      subtitle: 'Cala turchese e posa seduta naturale',
      focalNote: 'Bilancia rocce chiare e baia turchese usando il grandangolo 24mm in formato 4:3.',
    },
    'pose-street-crosswalk-motion': {
      title: 'Passo sulle strisce al sole',
      subtitle: 'Movimento spontaneo, sorriso oltre la spalla',
      focalNote: 'Attraversa con passo naturale voltandoti appena; il 35mm cattura il movimento del trench e la strada.',
    },
    'pose-couple-beach-embrace': {
      title: 'Abbraccio in riva al tramonto',
      subtitle: 'Fronte contro fronte, controluce dorato',
      focalNote: 'A piedi nudi vicino alle onde, appoggiate la fronte e incorniciate la luce calda a 50mm.',
    },
    'pose-cafe-book-reading': {
      title: 'Lettura tranquilla al caffè',
      subtitle: 'Luce pomeridiana, libro aperto e caffè freddo',
      focalNote: 'Lascia lo sguardo sulle pagine e inquadra in diagonale lungo il tavolo di legno a 50mm.',
    },
    'pose-birthday-sparkler-night': {
      title: 'Stellina scintillante di notte',
      subtitle: 'Scintille dorate, festa spontanea a 35mm',
      focalNote: 'Tieni la stellina leggermente avanti e di lato a 35mm così le scintille illuminano il sorriso.',
    },
    'pose-car-convertible-dusk': {
      title: 'Cabrio d’epoca sulla scogliera',
      subtitle: 'Coppia appoggiata al cofano al tramonto',
      focalNote: 'Appoggiatevi rilassati al parafango guardando il mare; includete auto e costa a 28mm.',
    },
    'pose-mirror-boutique-full': {
      title: 'Specchio ad arco figura intera',
      subtitle: 'Gesto sul polsino davanti allo specchio',
      focalNote: 'Abbassa lo sguardo sistemando il polsino così il 28mm riprende posa e riflesso nello specchio.',
    },
    'pose-friends-street-laugh': {
      title: 'Tre amici lungo il viale',
      subtitle: 'Passo sincronizzato e risate spontanee',
      focalNote: 'Camminate affiancati chiacchierando mentre il 28mm cattura i passi e la simmetria della strada.',
    },
    'pose-closeup-sunbeam-profile': {
      title: 'Ritratto 85mm raggio di sole',
      subtitle: 'Fascio dorato sugli occhi, parete scura',
      focalNote: 'Allinea la striscia diagonale di luce proprio sugli occhi e isola l’espressione a 85mm.',
    },
    'pose-beach-sunbed-hat': {
      title: 'Lettino a righe e cappello',
      subtitle: 'Relax estivo, mano sulla tesa di paglia',
      focalNote: 'Appoggia leggermente una mano sul cappello sorridendo al sole; il 35mm sfoca il mare turchese.',
    },
    'pose-night-neon-crosswalk': {
      title: 'Strada neon dopo la pioggia',
      subtitle: 'Appoggiato alla ringhiera, bokeh cittadino',
      focalNote: 'Poggia il gomito sulla ringhiera guardando le luci della via; il 50mm crea un bokeh cinematografico.',
    },
    'pose-balcony-morning-coffee': {
      title: 'Caffè del mattino sul balcone',
      subtitle: 'Ringhiera in ferro, sole e tetti costieri',
      focalNote: 'Appoggiati di lato con la tazza verso l’esterno e solleva il viso al sole mattutino a 35mm.',
    },
    'pose-group-picnic-sunset': {
      title: 'Brindisi picnic all’ora d’oro',
      subtitle: 'Quattro amici su telo di lino al tramonto',
      focalNote: 'Sedetevi a semicerchio alzando i bicchieri al centro; il 24mm cattura i raggi caldi tra gli alberi.',
    },
  },
};

export function getPoseCopy(pose: DiscoverPose, language: Language): LocalizedPoseCopy {
  const scenic = getScenicPoseCopy(pose.id, language);
  if (scenic) return scenic;
  if (language === 'tr') {
    return {
      title: pose.titleTr,
      subtitle: pose.subtitleTr,
      focalNote: pose.focalNoteTr,
    };
  }
  if (language === 'en') {
    return {
      title: pose.titleEn,
      subtitle: pose.subtitleEn,
      focalNote: pose.focalNoteEn,
    };
  }
  return (
    NEW_POSE_COPY[language]?.[pose.id] ?? POSE_COPY[language]?.[pose.id] ?? {
      title: pose.titleEn,
      subtitle: pose.subtitleEn,
      focalNote: pose.focalNoteEn,
    }
  );
}

export function getCollectionCopy(
  col: ExclusivePoseCollection,
  language: Language
): LocalizedCollectionCopy {
  const scenic = getScenicCollectionCopy(col.slug, language);
  if (scenic) return scenic;
  if (language === 'tr') {
    return { title: col.titleTr, subtitle: col.subtitleTr };
  }
  if (language === 'en') {
    return { title: col.titleEn, subtitle: col.subtitleEn };
  }
  return (
    COLLECTION_COPY[language]?.[col.slug] ?? {
      title: col.titleEn,
      subtitle: col.subtitleEn,
    }
  );
}
