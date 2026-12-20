import type { DiscoverCategoryId, DiscoverPose, ExclusivePoseCollection, Language } from '../types';
import { SCENIC_SCENES } from './scenicPoseData';

const LANG = { tr: 0, en: 1, de: 2, fr: 3, es: 4, it: 5 } as const;
const GROUPS = [
  ['coast','Kıyı ve Göl','Coast & Lake','Küste und See','Côte et lac','Costa y lago','Costa e lago','Manzarayı da kadraja al.','Leave room for the view.','Lass Platz für die Aussicht.','Gardez de la place pour le paysage.','Deja sitio para el paisaje.','Lascia spazio al panorama.'],
  ['outdoors','Doğa ve Manzara','Nature & Landscapes','Natur und Landschaft','Nature et paysages','Naturaleza y paisajes','Natura e paesaggi','Manzarayı da kadraja al.','Leave room for the view.','Lass Platz für die Aussicht.','Gardez de la place pour le paysage.','Deja sitio para el paisaje.','Lascia spazio al panorama.'],
  ['city','Şehir ve Mimari','City & Architecture','Stadt und Architektur','Ville et architecture','Ciudad y arquitectura','Città e architettura','Arka plandaki çizgileri kullan.','Use the lines in the background.','Nutze die Linien im Hintergrund.','Jouez avec les lignes du décor.','Aprovecha las líneas del fondo.','Sfrutta le linee dello sfondo.'],
  ['together','Çift ve Arkadaşlar','Couples & Friends','Paare und Freunde','Couples et amis','Parejas y amigos','Coppie e amici','Herkesi kadraja al.','Give everyone room in the frame.','Gib allen Platz im Bild.','Laissez de la place à tout le monde.','Deja sitio para todos en el encuadre.','Lascia spazio a tutti nell’inquadratura.'],
  ['editorial','Editoryal Portreler','Editorial Portraits','Editorial-Porträts','Portraits éditoriaux','Retratos editoriales','Ritratti editoriali','Yüzündeki ışığa dikkat et.','Watch how the light falls on the face.','Achte auf das Licht im Gesicht.','Observez la lumière sur le visage.','Fíjate en la luz sobre el rostro.','Osserva la luce che cade sul viso.'],
] as const;
const POSE_PREFIX = 'scenic-';
const filterIds = ['film-98', 'fuji-pro', 'classic', 'kodak-portra', 'silver-02'] as const;
const defaultCategories: DiscoverCategoryId[][] = [
  ['vacation','natural'], ['vacation','natural'], ['street','fashion'], ['vacation','natural'], ['fashion','special'],
];

export function getScenicPoseCopy(id: string, lang: Language) {
  if (!id.startsWith(POSE_PREFIX)) return;
  const index = LANG[lang];
  for (let group = 0; group < SCENIC_SCENES.length; group++) {
    const row = SCENIC_SCENES[group].find((entry) => POSE_PREFIX + entry[0] === id);
    if (row) return { title: row[1 + index]!, subtitle: GROUPS[group][1 + index], focalNote: row[7 + index]! };
  }
}

export function getScenicCollectionCopy(slug: string, lang: Language) {
  const index = LANG[lang];
  const group = GROUPS.find((entry) => POSE_PREFIX + entry[0] === slug);
  if (group) return { title: group[1 + index], subtitle: group[7 + index] };
}

export const SCENIC_POSES: DiscoverPose[] = SCENIC_SCENES.flatMap((rows, group) => rows.map((scene, tile): DiscoverPose => {
  const row: readonly string[] = scene;
  const [key] = row;
  const body = (row[13] ?? 'standing') as DiscoverCategoryId;
  const people = (row[14] ?? 'solo') as DiscoverCategoryId;
  const focalMm = body === 'closeup' ? 50 : people === 'group' ? 28 : 35;
  const filterId = filterIds[group];
  const categories = new Set<DiscoverCategoryId>(['for-you', people, body, ...defaultCategories[group]]);
  if (group === 0 && [0, 1, 5].includes(tile) || key === 'shore-trio') categories.add('beach');
  if (key === 'cafe-chin') categories.add('cafe');
  if (key === 'terrace-rim' || key === 'hill-silhouette') categories.add('sunset');
  return {
    id: POSE_PREFIX + key, titleTr: row[1], titleEn: row[2],
    subtitleTr: GROUPS[group][1], subtitleEn: GROUPS[group][2],
    focalNoteTr: row[7], focalNoteEn: row[8],
    imageUrl: '/src/assets/images/' + POSE_PREFIX + key + '.jpg',
    aspectClass: 'aspect-[3/4]', objectPosition: 'center',
    categories: [...categories], recommendedFilter: filterId,
    cameraSpec: focalMm + 'mm · 3:4',
    preset: { focalMm, filterId, aspectRatio: '3:4' },
    isPremium: true, collectionSlug: POSE_PREFIX + GROUPS[group][0],
  };
}));

export const SCENIC_COLLECTIONS: ExclusivePoseCollection[] = GROUPS.map((group, index) => ({
  slug: POSE_PREFIX + group[0],
  titleTr: group[1], titleEn: group[2], subtitleTr: group[7], subtitleEn: group[8],
  coverUrl: SCENIC_POSES[index * 6].imageUrl,
  poseIds: SCENIC_POSES.slice(index * 6, index * 6 + 6).map((pose) => pose.id),
  filmNote: index === 4 ? '35–50mm · 3:4' : '28–35mm · 3:4',
}));
