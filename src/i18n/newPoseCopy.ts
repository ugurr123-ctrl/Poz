import type { Language } from '../types';

type PoseCopy = { title: string; subtitle: string; focalNote: string };

export const NEW_POSE_COPY: Partial<Record<Language, Record<string, PoseCopy>>> = {
  "de": {
    "pose-museum-column-lean": {
      "title": "An der Museumssäule",
      "subtitle": "Gekreuzte Knöchel vor einer Säulenreihe",
      "focalNote": "Lehn eine Schulter an die Säule, verlagere das Gewicht nach hinten und kreuze locker die Knöchel."
    },
    "pose-rainy-window-stroll": {
      "title": "Spaziergang im Regenlicht",
      "subtitle": "Nasses Pflaster und warmes Schaufensterlicht",
      "focalNote": "Halte den geschlossenen Schirm tief, mach einen kurzen Schritt und schau zur nächsten Lichtquelle."
    },
    "pose-espresso-counter-profile": {
      "title": "Espresso im Profil",
      "subtitle": "Fensterlicht und eine Tasse in der Hand",
      "focalNote": "Stütz den Arm auf die Theke, halte die Tasse auf Brusthöhe und dreh dich leicht zum Fenster."
    },
    "pose-dune-boardwalk-duo": {
      "title": "Zu zweit auf dem Dünensteg",
      "subtitle": "Schulter an Schulter mit Blick aufs Meer",
      "focalNote": "Schaut Schulter an Schulter zum Horizont. Fotografiert leicht schräg von hinten, mit dem Holzsteg am unteren Bildrand."
    },
    "pose-stone-steps-trio": {
      "title": "Freunde auf der Steintreppe",
      "subtitle": "Verschiedene Stufen, echtes Lachen",
      "focalNote": "Setzt euch auf unterschiedliche Stufen, dreht euch zueinander und fotografiert, sobald jemand die anderen zum Lachen bringt."
    },
    "pose-single-candle-wish": {
      "title": "Ein Wunsch bei Kerzenlicht",
      "subtitle": "Der Blick auf die Flamme im weichen Abendlicht",
      "focalNote": "Leg die Hände locker auf den Tisch, schau zur Flamme und platziere den Kuchen unten in der Bildmitte."
    },
    "pose-window-shadow-portrait": {
      "title": "Porträt im Fensterschatten",
      "subtitle": "Schulterporträt im gestreiften Licht",
      "focalNote": "Bring eine Schulter näher zur Kamera, dreh dich leicht ins Licht und schau knapp am Objektiv vorbei."
    },
    "pose-mountain-roadside-look": {
      "title": "Pause am Bergpass",
      "subtitle": "Entspannt angelehnt, Blick in die Ferne",
      "focalNote": "Stütz eine Hand aufs Auto, lass die andere in der Tasche, kreuze locker die Knöchel und schau in die Ferne."
    }
  },
  "fr": {
    "pose-museum-column-lean": {
      "title": "Contre une colonne du musée",
      "subtitle": "Chevilles croisées, rangée de colonnes",
      "focalNote": "Appuie une épaule contre la colonne, reporte ton poids sur le pied arrière et croise légèrement les chevilles."
    },
    "pose-rainy-window-stroll": {
      "title": "Balade après la pluie",
      "subtitle": "Pavés mouillés et vitrine chaleureuse",
      "focalNote": "Tiens le parapluie fermé vers le sol, fais un petit pas et tourne le regard vers la lumière la plus proche."
    },
    "pose-espresso-counter-profile": {
      "title": "Profil au comptoir",
      "subtitle": "Lumière de fenêtre, espresso à la main",
      "focalNote": "Pose l’avant-bras sur le comptoir, tiens la tasse à hauteur de poitrine et tourne-toi un peu vers la fenêtre."
    },
    "pose-dune-boardwalk-duo": {
      "title": "Duo sur la passerelle des dunes",
      "subtitle": "Épaule contre épaule, face à la mer",
      "focalNote": "Regardez l’horizon côte à côte. Cadrez légèrement de biais par derrière, avec le chemin de bois en bas."
    },
    "pose-stone-steps-trio": {
      "title": "Amis sur les marches",
      "subtitle": "Différentes hauteurs, rire spontané",
      "focalNote": "Asseyez-vous sur des marches différentes, tournez-vous les uns vers les autres et déclenchez au premier rire."
    },
    "pose-single-candle-wish": {
      "title": "Un vœu à la bougie",
      "subtitle": "Regard vers la flamme, lumière douce du soir",
      "focalNote": "Pose les mains sur la table, baisse les yeux vers la flamme et place le gâteau au centre, en bas du cadre."
    },
    "pose-window-shadow-portrait": {
      "title": "Portrait aux ombres de fenêtre",
      "subtitle": "Portrait aux épaules dans une lumière striée",
      "focalNote": "Avance une épaule vers l’appareil, tourne-toi un peu vers la lumière et regarde juste à côté de l’objectif."
    },
    "pose-mountain-roadside-look": {
      "title": "Pause au bord de la route",
      "subtitle": "Appui détendu, regard au loin",
      "focalNote": "Pose une main sur la voiture, glisse l’autre dans une poche, croise doucement les chevilles et regarde au loin."
    }
  },
  "es": {
    "pose-museum-column-lean": {
      "title": "Junto a la columna del museo",
      "subtitle": "Tobillos cruzados entre columnas de piedra",
      "focalNote": "Apoya un hombro en la columna, carga el peso en el pie de atrás y cruza los tobillos sin tensarlos."
    },
    "pose-rainy-window-stroll": {
      "title": "Paseo después de la lluvia",
      "subtitle": "Pavimento mojado y escaparates cálidos",
      "focalNote": "Sujeta el paraguas cerrado cerca del suelo, da un paso corto y mira hacia la luz más cercana."
    },
    "pose-espresso-counter-profile": {
      "title": "Perfil junto a la barra",
      "subtitle": "Luz de ventana y un espresso en la mano",
      "focalNote": "Apoya el brazo en la barra, sostén la taza a la altura del pecho y gira un poco hacia la ventana."
    },
    "pose-dune-boardwalk-duo": {
      "title": "Pareja en la pasarela de las dunas",
      "subtitle": "Hombro con hombro, de cara al mar",
      "focalNote": "Mirad al horizonte juntos. Haced la foto desde atrás con un ligero ángulo y la pasarela entrando por abajo."
    },
    "pose-stone-steps-trio": {
      "title": "Amigos en la escalinata",
      "subtitle": "Distintas alturas y una risa espontánea",
      "focalNote": "Sentaos en peldaños distintos, miraos entre vosotros y haced la foto cuando salga una risa."
    },
    "pose-single-candle-wish": {
      "title": "Un deseo con una vela",
      "subtitle": "Mirada a la llama con luz suave de noche",
      "focalNote": "Deja las manos sobre la mesa, baja la vista hacia la llama y encuadra el pastel abajo, en el centro."
    },
    "pose-window-shadow-portrait": {
      "title": "Retrato con sombras de ventana",
      "subtitle": "Retrato de hombros con franjas de luz",
      "focalNote": "Acerca un hombro a la cámara, gira un poco hacia la luz y mira justo al lado del objetivo."
    },
    "pose-mountain-roadside-look": {
      "title": "Pausa en la carretera de montaña",
      "subtitle": "Apoyo relajado y mirada a lo lejos",
      "focalNote": "Apoya una mano en el coche, deja la otra en el bolsillo, cruza un poco los tobillos y mira a lo lejos."
    }
  },
  "it": {
    "pose-museum-column-lean": {
      "title": "Alla colonna del museo",
      "subtitle": "Caviglie incrociate tra colonne di pietra",
      "focalNote": "Appoggia una spalla alla colonna, sposta il peso sul piede dietro e incrocia appena le caviglie."
    },
    "pose-rainy-window-stroll": {
      "title": "Passeggiata dopo la pioggia",
      "subtitle": "Selciato bagnato e vetrine calde",
      "focalNote": "Tieni basso l’ombrello chiuso, fai un passo breve e gira lo sguardo verso la luce più vicina."
    },
    "pose-espresso-counter-profile": {
      "title": "Profilo al bancone",
      "subtitle": "Luce di finestra e un espresso in mano",
      "focalNote": "Appoggia il braccio al bancone, tieni la tazza all’altezza del petto e ruota appena verso la finestra."
    },
    "pose-dune-boardwalk-duo": {
      "title": "In due sulla passerella tra le dune",
      "subtitle": "Spalla a spalla davanti al mare",
      "focalNote": "Guardate l’orizzonte affiancati. Scattate leggermente di sbieco da dietro, con la passerella che parte dal basso."
    },
    "pose-stone-steps-trio": {
      "title": "Amici sui gradini di pietra",
      "subtitle": "Altezze diverse e risate spontanee",
      "focalNote": "Sedete su gradini diversi, voltatevi l’uno verso l’altro e scattate appena qualcuno fa ridere il gruppo."
    },
    "pose-single-candle-wish": {
      "title": "Un desiderio a lume di candela",
      "subtitle": "Sguardo alla fiamma nella luce della sera",
      "focalNote": "Appoggia le mani sul tavolo, abbassa lo sguardo verso la fiamma e inquadra la torta in basso al centro."
    },
    "pose-window-shadow-portrait": {
      "title": "Ritratto con ombre di finestra",
      "subtitle": "Primo piano a spalle con strisce di luce",
      "focalNote": "Avvicina una spalla alla fotocamera, girati appena verso la luce e guarda a lato dell’obiettivo."
    },
    "pose-mountain-roadside-look": {
      "title": "Sosta sulla strada di montagna",
      "subtitle": "Appoggio rilassato e sguardo lontano",
      "focalNote": "Appoggia una mano sull’auto, tieni l’altra in tasca, incrocia appena le caviglie e guarda lontano."
    }
  }
};
