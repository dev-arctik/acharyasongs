// packages/corpus/src/acaryas.ts
// Biographical notes on the composers. Hand-curated, not extracted — the source bundle carries
// only a name string, and a name without a life behind it tells a reader nothing.
//
// Scope discipline: dates and facts here are the well-attested ones. Where the tradition gives a
// date that historians treat as traditional rather than documented, it is marked as such rather
// than presented as a record. Composers not listed simply have no note; an empty field is
// honest, an invented paragraph is not.

export interface AcaryaNote {
  /** Path from the corpus root, e.g. "/singers/name.jpg". Historical portraits are public domain by age. */
  photoUrl?: string;
  photoCredit?: {
    author: string;
    license: string;
    licenseUrl: string;
    sourceUrl: string;
    modified?: boolean;
    medium?: "photograph" | "illustration";
  };
  /** Matches the composer id (slugified name) produced by the extractor. */
  id: string;
  /** Years, as commonly given. "c." marks a traditional or approximate date. */
  lived?: string;
  /** One line for a list or a card. */
  summary: string;
  /** A short paragraph for the acarya's own page. */
  bio?: string;
}

export const ACARYA_NOTES: AcaryaNote[] = [
  {
    id: "bhaktivinoda-thakura",
    photoUrl: "/singers/bhaktivinoda-thakura.jpg",
    photoCredit: {
      author: "Unknown",
      license: "Public domain",
      licenseUrl: "https://en.wikipedia.org/wiki/Public_domain",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Bhaktivinoda_Thakur_ca.1910.jpg",
      modified: true,
    },
    lived: "1838–1914",
    summary: "The Seventh Goswami — a magistrate who wrote over a hundred devotional works.",
    bio: "Born Kedarnath Datta in Birnagar, Nadia, he served as a Deputy Magistrate under the British administration while writing prolifically in Bengali, Sanskrit and English. He founded the Vaishnava journal Sajjana-toshani in 1881, identified the site of Chaitanya Mahaprabhu's birth at Mayapur, and composed the songbooks — Saranagati, Gitavali, Kalyana Kalpataru, Gitamala — that make up the largest part of this collection. He passed away at Jagannatha Puri in 1914.",
  },
  {
    id: "narottama-dasa-thakura",
    lived: "b. 1520",
    summary: "A prince who left his inheritance; his Prarthana is sung daily across the tradition.",
    bio: "Born to a royal family in Kheturi, he renounced his inheritance and travelled to Vrindavana, taking initiation from Lokanatha Goswami and studying under Jiva Goswami. He organised the Kheturi festival, the first large gathering held to honour Chaitanya Mahaprabhu's appearance. His two collections, Prarthana and Prema-bhakti-candrika, are written in simple Bengali carrying dense theology, which is much of why they are still sung rather than only read.",
  },
  {
    id: "a-c-bhaktivedanta-swami",
    lived: "1896–1977",
    summary: "Founder-acarya of ISKCON; carried the tradition beyond India in 1965.",
    bio: "A disciple of Bhaktisiddhanta Sarasvati, he travelled to New York in 1965 at the age of sixty-nine and founded the International Society for Krishna Consciousness the following year. His translations and commentaries on the Bhagavad-gita and Srimad Bhagavatam brought the Gaudiya tradition to a worldwide readership. Many recordings in this collection are of his own singing.",
  },
  {
    id: "vrndavana-dasa-thakura",
    lived: "b. 1507",
    summary: "Author of the Caitanya-bhagavata, the earliest life of Chaitanya Mahaprabhu.",
    bio: "Called the Vyasa of Chaitanya's pastimes for having first set them down. His Caitanya-bhagavata was originally titled Caitanya-mangala and was renamed after Locana Dasa gave that name to his own account.",
  },
  {
    id: "locana-dasa-thakura",
    lived: "b. c. 1520",
    summary: "Author of the Caitanya-mangala; a biographer who wrote in song.",
    bio: "A disciple of Narahari Sarkar, he told the life of Chaitanya Mahaprabhu in verse meant to be sung rather than recited, which is why so much of his work survives as living kirtan.",
  },
  {
    id: "krsnadasa-kaviraja-goswami",
    lived: "b. 1496",
    summary: "Author of the Caitanya-caritamrta, the tradition's central biography.",
  },
  {
    id: "rupa-goswami",
    lived: "1489–1564",
    summary: "Foremost of the Six Goswamis of Vrindavana; author of Bhakti-rasamrta-sindhu.",
    bio: "A minister in the Bengal sultanate who left his position to follow Chaitanya Mahaprabhu. His Bhakti-rasamrta-sindhu set out the aesthetics of devotion that the later songbooks assume throughout.",
  },
  {
    id: "jiva-goswami",
    lived: "c. 1513–1598",
    summary: "Nephew of Rupa and Sanatana; systematised the tradition's philosophy.",
  },
  {
    id: "visvanatha-cakravarti-thakura",
    lived: "c. 1626–1708",
    summary: "Commentator and poet; composed the Gurv-astaka sung at dawn.",
  },
  {
    id: "bhaktisiddhanta-saraswati",
    photoUrl: "/singers/bhaktisiddhanta-saraswati.jpg",
    photoCredit: {
      author: "Unknown",
      license: "Public domain",
      licenseUrl: "https://en.wikipedia.org/wiki/Public_domain",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Bhaktisiddhanta2.jpg",
      modified: true,
    },
    lived: "1874–1937",
    summary: "Son of Bhaktivinoda Thakura; founded the Gaudiya Matha.",
  },
  {
    id: "vasudeva-ghosha",
    lived: "16th century",
    summary: "One of the three Ghosh brothers, kirtan singers among Nityananda's associates.",
  },
  {
    id: "salabega",
    lived: "17th century",
    summary: "An Odia poet, son of a Mughal general, whose bhajans to Jagannatha are still sung in Puri.",
  },
  {
    id: "adi-sankaracarya",
    lived: "c. 788–820",
    summary: "The Advaita philosopher; several devotional stotras are attributed to him.",
  },
  {
    id: "vyasadeva",
    summary: "The compiler of the Vedas and Puranas in tradition; the source of the Bhagavatam verses here.",
  },
  {
    id: "lord-brahma",
    summary: "Speaker of the Brahma-samhita prayers preserved in this collection.",
  },
];

export const ACARYA_BY_ID = new Map(ACARYA_NOTES.map((n) => [n.id, n]));
