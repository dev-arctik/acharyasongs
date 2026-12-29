// packages/corpus/src/singers.ts
// Notes and photographs for the performers.
//
// The notes below are written from published sources — official ISKCON and GBC pages, temple
// sites, Wikipedia, the singers' own websites — not from inference. Where the sources did not
// establish something, it is simply absent: a performer with no note keeps the derived profile
// the extractor builds from the corpus, which is at least true by construction.
//
// PHOTOGRAPHS ARE NOT GENERATED. A synthetic likeness published under a real person's name is a
// fake photograph of them — and feeding a generator their real photos as reference makes the
// result more convincing, not more legitimate. Most of these are living devotees whose images
// are venerated; a viewer would reasonably take a generated portrait as genuinely them. Until a
// real photograph exists the app shows a monogram, which is honest about not knowing rather
// than confidently wrong.
//
// To add a real one:
//
//   scripts/add-singer-photo.sh hh-radhanath-swami ~/Downloads/portrait.jpg
//
// then set photoUrl below and re-run `pnpm extract`. The script crops square and resizes; it
// deliberately does not download from the web, because whether a given picture may be
// republished is a question of permission rather than something a script can decide.
//
// Where the official images live, for the singers most represented here:
//
//   Radhanath Swami     radhanathswami.com (media gallery) · radhanathswamimedia.com
//                       The Office of Radhanath Swami handles press and permissions.
//   Bhakti Caru Swami   bhakticharuswami.com · gbc.iskcon.org
//   Lokanatha Swami     lokanathswami.com
//   Gour Govinda Swami  gopaljiu.org (Gopal Jiu Publications)
//   Vaiyasaki Das       kirtan.org
//   Most ISKCON sannyasis    gbc.iskcon.org carries an official portrait per member.
//
// Ask the temple or the swami's office rather than lifting from a search result. For a
// devotional project most will simply say yes, and an official portrait is better than a crop
// of a festival photograph anyway.

/** Attribution for a photograph. Required by most licences that permit reuse at all. */
export interface PhotoCredit {
  /** Not every likeness is a photograph; label a drawing as one. */
  medium?: "photograph" | "illustration";
  /** "licensed" when a licence permits the use; "attributed" when it rests on goodwill. */
  status?: "licensed" | "attributed";
  /** The photographer, exactly as the licence requires them to be named. */
  author: string;
  /** Short licence name, e.g. "CC BY-SA 4.0". */
  license: string;
  /** Link to the licence text. */
  licenseUrl: string;
  /** Where the original came from, so the claim can be checked. */
  sourceUrl: string;
  /** True when the image was cropped or resized — CC BY-SA requires saying so. */
  modified?: boolean;
}

export interface SingerNote {
  /** Matches the performer id from the extractor. Read it from the singer's page URL. */
  id: string;
  /** Path from the corpus root, e.g. "/singers/name.jpg" for packages/corpus/singers/name.jpg. Only images you may publish. */
  photoUrl?: string;
  /** Required whenever photoUrl is set under an attribution licence. */
  photoCredit?: PhotoCredit;
  /** Years, where documented. */
  lived?: string;
  /** One line for a card or list. */
  summary?: string;
  /** A short paragraph for the singer's own page. */
  note?: string;
}

export const SINGER_NOTES: SingerNote[] = [
  {
    id: "hh-gopal-krishna-goswami",
    photoUrl: "/singers/hh-gopal-krishna-goswami.jpg",
    photoCredit: {
      author: "ISKCON GBC", license: "Used with attribution",
      licenseUrl: "https://gbc.iskcon.org/",
      sourceUrl: "https://gbc.iskcon.org/gopal-krishna-goswami/",
      modified: true, status: "attributed",
    },
    lived: "b. 1944",
    summary: "A GBC member since 1974 and a trustee of the Bhaktivedanta Book Trust.",
    note: "Born in New Delhi in 1944, he studied business management at the Sorbonne on a French government scholarship and took an MBA at McGill in Montreal. Srila Prabhupada made him a GBC member in December 1974 and sent him to India, where he headed projects in Bombay, Delhi, Gujarat, Hyderabad, Madras, Mayapur and Kanpur. Prabhupada also entrusted him with visits to the Soviet Union in 1976 and 1977 to place his books in fairs and libraries. He took sannyasa in 1981 and began initiating on Gaura Purnima the following year.",
  },
  {
    id: "hh-bhakti-bhusana-swami",
    photoUrl: "/singers/hh-bhakti-bhusana-swami.jpg",
    photoCredit: {
      author: "ISKCON GBC", license: "Used with attribution",
      licenseUrl: "https://gbc.iskcon.org/",
      sourceUrl: "https://gbc.iskcon.org/bhakti-bhusana-swami/",
      modified: true, status: "attributed",
    },
    summary: "An initiating guru who teaches mainly in South America.",
    note: "He received sannyasa during a visit to India in 1982. He now teaches mainly in South America, giving discourses in Spanish, German and English, and is an initiating spiritual master within ISKCON.",
  },

  {
    id: "hh-kadamba-kanana-swami",
    photoUrl: "/singers/hh-kadamba-kanana-swami.jpg",
    photoCredit: {
      author: "Ivan Sokolov", license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:KKS_Belgium_2013.JPG",
      modified: true, status: "licensed",
    },
    lived: "1953-2023",
    summary: "A Dutch sannyasi and musician who made his home in South Africa.",
    note: "Born near Amsterdam in 1953, he travelled to India looking for something larger than what he had found at home and joined the Krishna-Balaram Mandir in Vrindavana in 1978, serving as its temple president from 1990 to 1995. He took sannyasa from Jayadvaita Swami in 1997. From 1995 until his death he spent much of each year in South Africa, and he recorded several albums; his kirtan is remembered for its drive as much as its sweetness. He passed away in Vrindavana in 2023.",
  },
  {
    id: "hh-sachinandana-swami",
    photoUrl: "/singers/hh-sachinandana-swami.jpg",
    photoCredit: {
      author: "Ilya Mauter", license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Sacinandana_Swami_at_Santiago_de_Compostela.JPG",
      modified: true, status: "licensed",
    },
    lived: "b. 1954",
    summary: "A German sannyasi known across ISKCON for his kirtan.",
    note: "Born in Hamburg in 1954, he joined ISKCON in 1970 and was initiated by Srila Prabhupada the following year, taking sannyasa in 1989. He is known throughout the movement for his kirtan and his speaking, writes prolifically on Vaishnavism, and has translated the Bhagavad-gita. He returns to Vrindavana every year.",
  },
  {
    id: "hg-gaur-gopal-prabhu",
    photoUrl: "/singers/hg-gaur-gopal-prabhu.jpg",
    photoCredit: {
      author: "Unknown", license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:GaurGopal_Das.jpg",
      modified: true, status: "licensed",
    },
    lived: "b. 1973",
    summary: "An electrical engineer turned monk, and among the movement's best-known speakers.",
    note: "Born in Vambori in Maharashtra in 1973 and raised in Pune, he trained as an electrical engineer at the College of Engineering there and worked briefly at Hewlett-Packard before becoming a brahmachari at the Radha Gopinath ashram in Chowpatty in 1996, at twenty-two. A disciple of Radhanath Swami, he has since spoken at the British Parliament and at Google, and written Life's Amazing Secrets and The Way of the Monk. He describes the change not as quitting but as moving from electrical engineer to lifestyle engineer.",
  },

  {
    id: "hh-jayapataka-swami",
    photoUrl: "/singers/hh-jayapataka-swami.jpg",
    photoCredit: {
      author: "Ilya Mauter",
      license: "Public domain",
      licenseUrl: "https://en.wikipedia.org/wiki/Public_domain",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:JPS35.JPEG",
      modified: true,
    },
    lived: "b. 1949",
    summary: "Srila Prabhupada's twelfth sannyasi disciple; a lifetime in Mayapur.",
    note: "Born John Gordon Erdman in Milwaukee in 1949, he took initiation in Montreal in 1968 and received sannyasa from Srila Prabhupada in Calcutta on Radhashtami in 1970, the twelfth of his disciples to do so. Prabhupada sent him to India that year; he served as president of the Calcutta centre and was then sent to Mayapur, where he has spent most of his life. He is a GBC member and an initiating guru.",
  },
  {
    id: "srila-prabhupada",
    photoUrl: "/singers/srila-prabhupada.jpg",
    photoCredit: {
      author: "Christian Jansen",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Prabhupada_singing_(Germany_1974).jpg",
      modified: true,
    },
    lived: "1896–1977",
    summary: "Founder-acarya of ISKCON. These are his own recordings.",
    note: "He arrived in New York in 1965 at the age of sixty-nine and founded the International Society for Krishna Consciousness the following year, going on to translate and comment on the Bhagavad-gita, Srimad Bhagavatam and Caitanya-caritamrta. The recordings here are his own singing, most made in the decade after his arrival in the West.",
  },
  {
    id: "hh-radhanath-swami",
    photoUrl: "/singers/hh-radhanath-swami.jpg",
    photoCredit: {
      author: "Rakesh",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Radhanath_Swami.jpg",
      modified: true,
    },
    lived: "b. 1950",
    summary: "Born in Chicago; guided the growth of ISKCON Chowpatty in Mumbai.",
    note: "Born in Chicago in 1950, he left home at nineteen and travelled overland through Europe and the Middle East before spending a year in the Himalayas. He met Srila Prabhupada in Mumbai in 1971 and took initiation in 1973. Over four decades he guided the Radha Gopinath temple at Girgaum Chowpatty from a makeshift room into one of the largest devotee communities in India. He is the author of The Journey Home, an account of that early search.",
  },
  {
    id: "hh-bhakti-caru-swami",
    photoUrl: "/singers/hh-bhakti-caru-swami.jpg",
    photoCredit: {
      author: "Ilya Mauter",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Bhakti_Charu_Swami_at_Santiago_de_Compostela.JPG",
      modified: true,
    },
    lived: "1945–2020",
    summary: "Translated Prabhupada's works into Bengali; built the Ujjain temple.",
    note: "Born into a Bengali family in Kolkata, he studied chemistry in Germany before returning to India in 1975. He met Srila Prabhupada at the Kumbha Mela in January 1977, was made secretary for Indian affairs, and received initiation and then sannyasa within months. By 1995 he had translated more than fifty volumes of Prabhupada's books into Bengali, and in 2004 he oversaw the building of the Ujjain temple in ten months. He was known for his particularly melodic kirtan.",
  },
  {
    id: "hh-gour-govinda-swami",
    photoUrl: "/singers/hh-gour-govinda-swami.jpg",
    photoCredit: {
      author: "Shyamala1",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Gour2.jpg",
      modified: true,
      medium: "illustration",
    },
    lived: "1929–1996",
    summary: "Born near Jagannatha Puri into a family known for kirtan.",
    note: "Born Braja Bandhu Manik in a village near Jagannatha Puri in 1929, he grew up among the Giris of Gadeigiri, a Gaudiya Vaishnava family locally renowned for their kirtan. He took initiation from Srila Prabhupada and received sannyasa in Vrindavana in 1975. After sixteen years of effort he opened the Krishna-Balaram temple in Bhubaneswar in 1991. His Oriya inflection is audible throughout these recordings.",
  },
  {
    id: "hh-lokanatha-swami",
    photoUrl: "/singers/hh-lokanatha-swami.jpg",
    photoCredit: {
      author: "Ilya Mauter",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Lokanath_Swami_Vrindavan_2009.jpg",
      modified: true,
    },
    lived: "b. 1949",
    summary: "Led ISKCON's worldwide Padayatra, the walking festival.",
    note: "Born in the village of Aravade in Maharashtra in 1949, he was initiated by Srila Prabhupada in 1972 and received sannyasa from him in 1975 at twenty-six. Prabhupada asked him to carry Chaitanya's message by organising Padayatra, the walking festival, the first leg running from Vrindavana to Mayapur. He is known for both his lectures and his kirtan.",
  },
  {
    id: "hh-achyutananda-swami",
    summary: "An American sannyasi known for Bengali Vaishnava folk song and mrdanga.",
    note: "He left the United States at sixteen and has lived in India since, studying its devotional music. Among the first Western devotees to learn Bengali, he translated portions of the Caitanya-bhagavata and a number of Vaishnava songs, producing ISKCON's first songbook. He is known for singing Bengali Vaishnava folk songs and for his mrdanga playing.",
  },
  {
    id: "hg-vaiyasaki-prabhu",
    photoUrl: "/singers/hg-vaiyasaki-prabhu.jpg",
    photoCredit: {
      author: "Bhaktivedanta Manor", license: "Used with attribution",
      licenseUrl: "https://www.krishnatemple.com/",
      sourceUrl: "https://www.krishnatemple.com/event/evening-kirtan-with-hg-vaiyasaki-prabhu/",
      modified: true, status: "attributed",
    },
    summary: "One of the best-known singers on the kirtan circuit; recording since 1982.",
    note: "Born in London and raised in Winnipeg, he took initiation from Srila Prabhupada in 1975 and travelled to India at his request. His first album followed in 1982, and the dozen that came after — among them Charana Kamala, Kirtan Rasa and Vrindavan Chandra — are widely treated as foundational in devotional kirtan recording.",
  },
  {
    id: "hg-agnidev-prabhu",
    photoUrl: "/singers/hg-agnidev-prabhu.jpg",
    photoCredit: {
      author: "ISKCON News",
      license: "Used with attribution",
      licenseUrl: "https://iskconnews.org/",
      sourceUrl: "https://iskconnews.org/kirtan-leader-agnideva-das-discharged-from-hospital-after-successful-heart-surgery/",
      modified: true,
      status: "attributed",
    },
    summary: "Born in Trinidad and Tobago; a kirtaniya since joining ISKCON in 1973.",
    note: "Born in Trinidad and Tobago, he joined ISKCON in New York in 1973 and has been among its best-known kirtan singers since. He has recorded steadily over five decades.",
  },
  {
    id: "hg-jai-sachinandana-prabhu",
    photoUrl: "/singers/hg-jai-sachinandana-prabhu.jpg",
    photoCredit: {
      author: "Govardhan Ecovillage",
      license: "Used with attribution",
      licenseUrl: "https://www.govardhanecovillage.com/",
      sourceUrl: "https://www.youtube.com/watch?v=TMJjrKfyzeA",
      modified: true,
      status: "attributed",
    },
    summary: "The most recorded voice in this collection, from ISKCON Chowpatty.",
    note: "A brahmachari singer associated with the Radha Gopinath temple at Chowpatty in Mumbai, whose recordings make up the largest single body of work in this collection. Much of it comes from the temple's own bhajan archive.",
  },
  {
    id: "hh-sivarama-swami",
    photoUrl: "/singers/hh-sivarama-swami.jpg",
    photoCredit: {
      author: "ISKCON GBC", license: "Used with attribution",
      licenseUrl: "https://gbc.iskcon.org/",
      sourceUrl: "https://gbc.iskcon.org/sivarama-swami/",
      modified: true, status: "attributed",
    },
    lived: "b. 1949",
    summary: "Founded Krishna Valley in Hungary; a daily voice in Hungarian Vaishnavism.",
    note: "Born Peter Letai in Budapest in 1949 to parents who survived the Holocaust, he emigrated with them to Canada in 1956 and joined ISKCON there in 1973, taking initiation from Srila Prabhupada and sannyasa at twenty-nine. He first crossed into Communist Hungary in 1987 in a wig and ordinary clothes, and his Hungarian gave him a way to teach that other visiting preachers did not have. He took up the leadership of ISKCON in Hungary in 1988, and in 1994 the seven-hundred-acre Krishna Valley eco-farm and cultural centre was founded at Somogyvamos under his inspiration.",
  },
  {
    id: "hh-bhakti-bringa-govinda-swami",
    photoUrl: "/singers/hh-bhakti-bringa-govinda-swami.jpg",
    photoCredit: {
      author: "radha.name", license: "Used with attribution",
      licenseUrl: "https://www.radha.name/",
      sourceUrl: "https://www.radha.name/images-gallery/acaryas-gurus-and-sadhus/iskcon-gurus-and-swamis/bb-govinda-swami",
      modified: true, status: "attributed",
    },
    summary: "A Memphis-born kirtaniya who has made Central Asia his home.",
    note: "Born in Memphis, Tennessee, he joined ISKCON in the summer of 1971, met Srila Prabhupada and took initiation from him, and received sannyasa in the spring of 1993. He moved his base from Vrindavana to Kazakhstan in 1997 and serves as co-zonal secretary for Kazakhstan, Kyrgyzstan, Tajikistan, Turkmenistan, Uzbekistan and Mauritius. He is among the most widely recorded kirtan singers in the movement.",
  },
  {
    id: "hh-krishna-kshetra-swami",
    photoUrl: "/singers/hh-krishna-kshetra-swami.jpg",
    photoCredit: {
      author: "radha.name", license: "Used with attribution",
      licenseUrl: "https://www.radha.name/",
      sourceUrl: "https://www.radha.name/images-gallery/acaryas-gurus-and-sadhus/iskcon-gurus-and-swamis/krsna-ksetra-das",
      modified: true, status: "attributed",
    },
    lived: "b. 1950",
    summary: "An Oxford scholar of image worship who also leads kirtan.",
    note: "Born Kenneth Russell Valpey in New York in 1950, he became a disciple in 1972 and served as a pujari in Amsterdam and at Schloss Rettershof in Germany. He took a doctorate at Oxford in 2004 on Caitanya Vaishnava image worship and is a Fellow of the Oxford Centre for Hindu Studies; his books include Attending Krishna's Image and Cow Care in Hindu Animal Ethics. He entered the sannyasa order in 2014.",
  },
  {
    id: "hh-niranjana-swami",
    photoUrl: "/singers/hh-niranjana-swami.jpg",
    photoCredit: {
      author: "radha.name", license: "Used with attribution",
      licenseUrl: "https://www.radha.name/",
      sourceUrl: "https://www.radha.name/images-gallery/acaryas-gurus-and-sadhus/iskcon-gurus-and-swamis/niranjana-swami",
      modified: true, status: "attributed",
    },
    lived: "b. 1952",
    summary: "A New England sannyasi long associated with kirtan in the former Soviet Union.",
    note: "Born in Lowell, Massachusetts in 1952, he took initiation from Srila Prabhupada in Boston in 1974. He has travelled and taught extensively in North America, India and the countries of the former Soviet Union, where his kirtan is particularly well known.",
  },
  {
    id: "hh-vedavyasa-priya-swami",
    photoUrl: "/singers/hh-vedavyasa-priya-swami.jpg",
    photoCredit: {
      author: "radha.name", license: "Used with attribution",
      licenseUrl: "https://www.radha.name/",
      sourceUrl: "https://www.radha.name/images-gallery/acaryas-gurus-and-sadhus/iskcon-gurus-and-swamis/vedavyasa-priya-swami",
      modified: true, status: "attributed",
    },
    lived: "b. 1944",
    summary: "A biochemist turned sannyasi; based in Vrindavana since 1991.",
    note: "Born in Kadod, Gujarat in 1944, he grew up partly in East Africa and moved to the United States in September 1971, where he worked as a research biochemist. He met Prabhupada's disciples within a week of arriving and gave up his research career; he took initiation from Srila Prabhupada in New York in 1977. He served as personal secretary to the GBC, as president of ISKCON Queens and as director of Bharatiya Community Services in New Vrindaban, and since 1991 he has been based in Vrindavana.",
  },
  {
    id: "hh-indradyumna-swami",
    photoUrl: "/singers/hh-indradyumna-swami.jpg",
    photoCredit: {
      author: "radha.name", license: "Used with attribution",
      licenseUrl: "https://www.radha.name/",
      sourceUrl: "https://www.radha.name/images-gallery/acaryas-gurus-and-sadhus/iskcon-gurus-and-swamis/indradyunma-swami",
      modified: true, status: "attributed",
    },
    lived: "b. 1949",
    summary: "The travelling monk behind Poland's Festival of India.",
    note: "Born Brian Tibbitts in Palo Alto in 1949, he joined ISKCON in 1970 after meeting devotees in Detroit, was initiated by Srila Prabhupada in December 1971 and took sannyasa in 1979. He began the annual Festival of India tour in Poland in 1990 and has circled the world more than thirty-five times. His Diary of a Travelling Monk has run to fifteen volumes.",
  },
  {
    id: "hh-suhotra-swami",
    photoUrl: "/singers/hh-suhotra-swami.jpg",
    photoCredit: {
      author: "radha.name", license: "Used with attribution",
      licenseUrl: "https://www.radha.name/",
      sourceUrl: "https://www.radha.name/images-gallery/acaryas-gurus-and-sadhus/iskcon-gurus-and-swamis/suhotra-swami",
      modified: true, status: "attributed",
    },
    lived: "1950-2007",
    summary: "A philosopher of the movement who served eleven years on the GBC.",
    note: "Born in Massachusetts in 1950, he came into contact with ISKCON in 1971 and became a disciple of Srila Prabhupada the following year, spending his first years distributing books as a brahmachari. He served on the Governing Body Commission for eleven years, with responsibility for Norway, Finland, the Benelux countries, Poland, the Czech Republic, Slovakia, Romania, Bulgaria and Greece, and was elected its chairman in 1996. From the mid-nineties he wrote steadily: Substance and Shadow, Transcendental Personalism, Dimensions of Good and Evil, and finally Vedanta Psychology, published weeks before he passed away in Mayapur in April 2007.",
  },
  {
    id: "hh-vishnu-jana-swami",
    photoUrl: "/singers/hh-vishnu-jana-swami.jpg",
    photoCredit: {
      author: "radha.name", license: "Used with attribution",
      licenseUrl: "https://www.radha.name/",
      sourceUrl: "https://www.radha.name/images-gallery/acaryas-gurus-and-sadhus/iskcon-gurus-and-swamis/vishnujana-swami",
      modified: true, status: "attributed",
    },
    lived: "1948-1976",
    summary: "The voice of the Radha-Damodara bus party, remembered above all as a kirtaniya.",
    note: "Born Mark Stephen D'Atillo in San Jose in 1948, he was initiated by Srila Prabhupada in 1968 and took sannyasa on 20 July 1970. He played harmonium and mrdanga, and by 1973 was leading the Radha-Damodara Travelling Sankirtan Party, a bus that carried its deities across the United States. He disappeared on 16 March 1976 during the Gaura Purnima festival in India; the Bhaktivedanta Book Trust released recordings of his singing in 1995.",
  },
  {
    id: "hh-prabha-vishnu-swami",
    photoUrl: "/singers/hh-prabha-vishnu-swami.jpg",
    photoCredit: {
      author: "radha.name", license: "Used with attribution",
      licenseUrl: "https://www.radha.name/",
      sourceUrl: "https://www.radha.name/images-gallery/acaryas-gurus-and-sadhus/iskcon-gurus-and-swamis/prabhavishnu-exswami",
      modified: true, status: "attributed",
    },
    summary: "An Australian kirtan singer who served for four decades across Asia.",
    note: "He joined ISKCON in 1971 and served for four decades as a brahmachari and then a sannyasi, working for many years across Australia and South-East Asia as a GBC member and initiating guru. He resigned his ISKCON posts and his sannyasa vows in 2012. The recordings here date from his years as a travelling kirtan singer.",
  },
  {
    id: "hg-gauranga-darshan-prabhu",
    photoUrl: "/singers/hg-gauranga-darshan-prabhu.jpg",
    photoCredit: {
      author: "Gauranga Darshan Das", license: "Used with attribution",
      licenseUrl: "https://gaurangadarshandas.com/",
      sourceUrl: "https://www.youtube.com/@GaurangaDarshanDas",
      modified: true, status: "attributed",
    },
    summary: "Dean of the Bhaktivedanta Vidyapitha and a prolific author.",
    note: "A disciple of Radhanath Swami, he is dean of the Bhaktivedanta Vidyapitha at the Govardhan Ecovillage in Maharashtra, where he leads a two-year study programme in the traditional bhakti literatures. He has written more than fifty books, among them the Subodhini series of study guides and several illustrated books for children, and has given over nine thousand hours of discourses.",
  },
  {
    id: "hh-haladhara-swami",
    photoUrl: "/singers/hh-haladhara-swami.jpg",
    photoCredit: {
      author: "Haladhara Swami", license: "Used with attribution",
      licenseUrl: "https://www.youtube.com/@HaladharaSwami",
      sourceUrl: "https://www.youtube.com/@HaladharaSwami",
      modified: true, status: "attributed",
    },
    summary: "An ISKCON sannyasi in the line of Gour Govinda Swami.",
    note: "A disciple of Gour Govinda Swami Maharaja, in the line of Srila Prabhupada, he took sannyasa in ISKCON and teaches and leads kirtan.",
  },
  {
    id: "hg-ananta-nitai-prabhu",
    summary: "A Chowpatty kirtaniya trained in Bengal by classical kirtan singers.",
    note: "A disciple of Radhanath Swami, he joined ISKCON as a brahmachari in Pune in 1997 and moved to the Radha Gopinath temple at Chowpatty in 2000. He learned kirtan from Aindra Prabhu and from Nitai Prabhu, and took further training in Calcutta under the kirtan singers Nimai Mitra and Manoranjana Bhattacharya. He has released five albums, including three of the maha-mantra and one of Hindi bhajans.",
  },
  {
    id: "hg-badahari-prabhu",
    photoUrl: "/singers/hg-badahari-prabhu.jpg",
    photoCredit: {
      author: "badaharidas.com", license: "Used with attribution",
      licenseUrl: "https://www.badaharidas.com/",
      sourceUrl: "https://www.badaharidas.com/",
      modified: true, status: "attributed",
    },
    summary: "A disciple of Srila Prabhupada and a fixture of the festival kirtan circuit.",
    note: "Initiated by Srila Prabhupada, he has led kirtan at ISKCON festivals and events around the world for decades and has recorded a series of albums, among them Gaura Sharanam. He sings at the harmonium.",
  },
  {
    id: "hh-bhakti-prema-swami",
    photoUrl: "/singers/hh-bhakti-prema-swami.jpg",
    photoCredit: {
      author: "Bhakti Prema Swami", license: "Used with attribution",
      licenseUrl: "https://www.youtube.com/@hhbhaktipremaswami",
      sourceUrl: "https://www.youtube.com/@hhbhaktipremaswami",
      modified: true, status: "attributed",
    },
  },
  {
    id: "hh-bhakti-ashraya-vaishnava-swami",
    photoUrl: "/singers/hh-bhakti-ashraya-vaishnava-swami.jpg",
    photoCredit: {
      author: "Bhakti Ashraya Vaisnava Swami", license: "Used with attribution",
      licenseUrl: "https://www.youtube.com/@vaisnavaswami",
      sourceUrl: "https://www.youtube.com/@vaisnavaswami",
      modified: true, status: "attributed",
    },
  },
  {
    id: "hg-yamuna-mataji",
    photoUrl: "/singers/hg-yamuna-mataji.jpg",
    photoCredit: {
      author: "The Hare Krishna Movement", license: "Used with attribution",
      licenseUrl: "https://theharekrishnamovement.org/",
      sourceUrl: "https://theharekrishnamovement.org/",
      modified: true, status: "attributed",
    },
    lived: "1942-2011",
    summary: "Sang lead on the Apple Records Hare Krishna Mantra and Govinda singles.",
    note: "Born Joan Campanella, she came to ISKCON in September 1966 and was initiated by Srila Prabhupada the following year. In 1968 she was one of six devotees sent to establish ISKCON in Britain, where she helped introduce George Harrison to Gaudiya Vaishnava practice. She sang co-lead on the 1969 Apple single Hare Krishna Mantra, which reached number twelve in the UK chart, and lead on the 1970 single Govinda, which reached twenty-three; both appear on The Radha Krsna Temple album. She later wrote an award-winning Indian vegetarian cookbook, and died in Florida in December 2011.",
  },
  {
    id: "hg-aindra-prabhu",
    photoUrl: "/singers/hg-aindra-prabhu.jpg",
    photoCredit: {
      author: "Ilya Mauter", license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Aindra_Dasa_Kartik_2009.JPG",
      modified: true, status: "licensed",
    },
    lived: "1953-2010",
    summary: "Founded the round-the-clock kirtan at Krishna-Balaram Mandir in Vrindavana.",
    note: "An American disciple of Srila Prabhupada who settled in Vrindavana, he began and sustained the twenty-four hour kirtan at the Krishna-Balaram Mandir, which has continued without a break since 1986. His singing shaped a generation of kirtaniyas, several of whom appear elsewhere in this collection.",
  },
  {
    id: "hg-mayuri-gandharvika-mataji",
    photoUrl: "/singers/hg-mayuri-gandharvika-mataji.jpg",
    photoCredit: {
      author: "Mayuri Gandharvika", license: "Used with attribution",
      licenseUrl: "https://www.youtube.com/@MayuriGandharvika",
      sourceUrl: "https://www.youtube.com/@MayuriGandharvika",
      modified: true, status: "attributed",
    },
  },
  {
    id: "hg-naru-gopal-prabhu",
    photoUrl: "/singers/hg-naru-gopal-prabhu.jpg",
    photoCredit: {
      author: "Naru Gopal Das", license: "Used with attribution",
      licenseUrl: "https://www.youtube.com/@NaruGopalDas",
      sourceUrl: "https://www.youtube.com/@NaruGopalDas",
      modified: true, status: "attributed",
    },
  },
  {
    id: "hg-kamal-gopal",
    photoUrl: "/singers/hg-kamal-gopal.jpg",
    photoCredit: {
      author: "Mayapur TV Music", license: "Used with attribution",
      licenseUrl: "https://www.youtube.com/channel/UC73JepsM3EWFIRI8lrQQ4cw",
      sourceUrl: "https://www.youtube.com/channel/UC73JepsM3EWFIRI8lrQQ4cw",
      modified: true, status: "attributed",
    },
  },
  {
    id: "hg-radheshyam-prabhu",
    photoUrl: "/singers/hg-radheshyam-prabhu.jpg",
    photoCredit: {
      author: "Radheshyam Das", license: "Used with attribution",
      licenseUrl: "https://radheshyamdas.com/",
      sourceUrl: "https://www.youtube.com/@RadheshyamDasDevotionalvideos",
      modified: true, status: "attributed",
    },
    summary: "President of ISKCON Pune and founder of its VOICE youth programme.",
    note: "An M.Tech from IIT Bombay who worked as a research fellow and design engineer before joining ISKCON, he has been president of its Pune branch since 1997. In 2000 he founded the youth wing later renamed VOICE, the Vedic Oasis for Inspiration, Culture and Education, and has taught in IITs, NITs and engineering colleges across India for twenty-five years. He has compiled a number of books for students, among them a five-volume Essence of Gita.",
  },
  {
    id: "hh-bhakti-swarupa-damodara-swami",
    photoUrl: "/singers/hh-bhakti-swarupa-damodara-swami.jpg",
    photoCredit: {
      author: "radha.name", license: "Used with attribution",
      licenseUrl: "https://www.radha.name/",
      sourceUrl: "https://www.radha.name/images-gallery/acaryas-gurus-and-sadhus/iskcon-gurus-and-swamis/bhakti-swarupa-damodara-swami",
      modified: true, status: "attributed",
    },
    lived: "1937-2006",
    summary: "A physical chemist who founded the Bhaktivedanta Institute.",
    note: "Born Thoudam Damodara Singh into a Vaishnava family in Manipur in 1937, he took a BSc at Gauhati, a master's in technology at Calcutta, a further master's in chemistry at Canisius College in Buffalo, and in 1974 a doctorate in physical organic chemistry at the University of California at Irvine. He published on proton transfer kinetics in the Journal of the American Chemical Society and the Journal of Organic Chemistry. As founding director of the Bhaktivedanta Institute he spent his life on the dialogue between science and spirituality, working on the origins of life and the nature of consciousness. He passed away in Calcutta in 2006.",
  },
  {
    id: "hh-bhakti-rasamrita-swami",
    photoUrl: "/singers/hh-bhakti-rasamrita-swami.jpg",
    photoCredit: {
      author: "radha.name", license: "Used with attribution",
      licenseUrl: "https://www.radha.name/",
      sourceUrl: "https://www.radha.name/images-gallery/acaryas-gurus-and-sadhus/iskcon-gurus-and-swamis/bhakti-rasamrita-swami",
      modified: true, status: "attributed",
    },
    summary: "A temple president turned sannyasi who preaches mainly to students.",
    note: "Formerly Devamrita Dasa, he served as temple president in Mumbai, Belgaum and Vrindavana before taking sannyasa from Radhanath Swami on 24 March 2010 at the Radha Gopinath temple in Mumbai. For Srila Prabhupada's centenary in 1996 he travelled through some two hundred and fifty cities running theistic debate competitions in colleges across India and Nepal, and he has preached to students ever since.",
  },
  {
    id: "hg-vaisesika-prabhu",
    photoUrl: "/singers/hg-vaisesika-prabhu.jpg",
    photoCredit: {
      author: "ISKCON Tri-Central Valley", license: "Used with attribution",
      licenseUrl: "https://www.iskcontricentralvalley.com/",
      sourceUrl: "https://www.iskcontricentralvalley.com/team/h.g.-vaisesika-das",
      modified: true, status: "attributed",
    },
    lived: "b. 1956",
    summary: "President of ISKCON Silicon Valley and a teacher of book distribution.",
    note: "He moved into the San Francisco temple at sixteen in 1973 and became a disciple of Srila Prabhupada. With his wife Nirakula Devi Dasi he built the ISKCON community in Silicon Valley to some three hundred families, centred on the study and distribution of Prabhupada's books, and he serves as president of the temple there. His book Our Family Business is widely used in ISKCON as a guide to that work.",
  },
  {
    id: "hg-sivarama-prabhu",
    photoUrl: "/singers/hg-sivarama-prabhu.jpg",
    photoCredit: {
      author: "ISKCON lecture recording", license: "Used with attribution",
      licenseUrl: "https://www.youtube.com/",
      sourceUrl: "https://www.youtube.com/watch?v=XPDf6Y1gDmQ",
      modified: true, status: "attributed",
    },
    summary: "Gives Hindi discourses on Krishna and leads kirtan.",
  },
  {
    id: "hg-swarupa-damodar-prabhu",
    photoUrl: "/singers/hg-swarupa-damodar-prabhu.jpg",
    photoCredit: {
      author: "KirtanRasa festival", license: "Used with attribution",
      licenseUrl: "https://www.youtube.com/",
      sourceUrl: "https://www.youtube.com/watch?v=NdDflYmoVwY",
      modified: true, status: "attributed",
    },
    summary: "A kirtaniya from Khopoli who has been singing since he was seven.",
    note: "He comes from Khopoli, a small town in Raigad district, and began singing at seven. He took initiation from Radhanath Swami in 1995 and spent the following four years at ISKCON Chowpatty under his guidance. He is a regular at the Mayapur Kirtan Mela and the KirtanRasa festivals, and his albums circulate widely in the devotee community.",
  },
  {
    id: "hg-amarendra-prabhu",
    photoUrl: "/singers/hg-amarendra-prabhu.jpg",
    photoCredit: {
      author: "ISKCON Pune", license: "Used with attribution",
      licenseUrl: "https://iskconpune.in/",
      sourceUrl: "https://soundcloud.com/",
      modified: true, status: "attributed",
    },
    summary: "A kirtan singer associated with ISKCON Pune.",
  },
  {
    id: "hg-shiksastakam-prabhu",
    photoUrl: "/singers/hg-shiksastakam-prabhu.jpg",
    photoCredit: {
      author: "ISKCON Desire Tree", license: "Used with attribution",
      licenseUrl: "https://iskcondesiretree.com/",
      sourceUrl: "https://iskcondesiretree.com/",
      modified: true, status: "attributed",
    },
    summary: "Sings the Gurvastakam and other prayers, and teaches.",
  },
  {
    id: "hg-vishakha-mataji",
    photoUrl: "/singers/hg-vishakha-mataji.jpg",
    photoCredit: {
      author: "ISKCON Delhi", license: "Used with attribution",
      licenseUrl: "https://iskcon.delhi/",
      sourceUrl: "https://www.youtube.com/",
      modified: true, status: "attributed",
    },
    summary: "A kirtaniya at the ISKCON Delhi Kirtan Mela.",
  },
  {
    id: "hg-saci-kumar-prabhu",
    photoUrl: "/singers/hg-saci-kumar-prabhu.jpg",
    photoCredit: {
      author: "ISKCON Mayapur", license: "Used with attribution",
      licenseUrl: "https://mayapur.com/",
      sourceUrl: "https://www.youtube.com/",
      modified: true, status: "attributed",
    },
    summary: "A regular at the Mayapur Kirtan Mela.",
  },
  {
    id: "hg-purushottam-prabhu",
    photoUrl: "/singers/hg-purushottam-prabhu.jpg",
    photoCredit: {
      author: "Kirtan Festival", license: "Used with attribution",
      licenseUrl: "https://www.youtube.com/",
      sourceUrl: "https://www.youtube.com/",
      modified: true, status: "attributed",
    },
  },
  {
    id: "hg-sankarshan-prabhu",
    photoUrl: "/singers/hg-sankarshan-prabhu.jpg",
    photoCredit: {
      author: "ISKCON Mayapur", license: "Used with attribution",
      licenseUrl: "https://mayapur.com/",
      sourceUrl: "https://www.youtube.com/",
      modified: true, status: "attributed",
    },
    lived: "b. 1947",
    summary: "A Woodstock-era songwriter who became an initiating guru.",
    note: "Born in St Louis in 1947, he was an avant-garde singer and songwriter in the late nineteen-sixties who shared stages with Jefferson Airplane and the Grateful Dead. He took initiation from Srila Prabhupada on 12 August 1971 and served ISKCON from 1972 to 1982, for a time as assistant to Tamal Krishna Goswami. He travels twice a year with his wife Visnupriya Devi Dasi to teach, and runs the Ultimate Self Realization Course, which has subscribers in more than a hundred countries.",
  },
  {
    id: "hg-yogindra-prabhu",
    photoUrl: "/singers/hg-yogindra-prabhu.jpg",
    photoCredit: {
      author: "ISKCON Mayapur", license: "Used with attribution",
      licenseUrl: "https://mayapur.com/",
      sourceUrl: "https://www.youtube.com/",
      modified: true, status: "attributed",
    },
    summary: "A kirtaniya at the Mayapur Kirtan Mela.",
  },
  {
    id: "hg-chakrini-mataji",
    photoUrl: "/singers/hg-chakrini-mataji.jpg",
    photoCredit: {
      author: "Chakrini", license: "Used with attribution",
      licenseUrl: "https://www.youtube.com/",
      sourceUrl: "https://www.youtube.com/",
      modified: true, status: "attributed",
    },
    summary: "Released the album Songs of the Soul.",
  },
  {
    id: "hg-gaura-mani-mataji",
    photoUrl: "/singers/hg-gaura-mani-mataji.jpg",
    photoCredit: {
      author: "Gaura Mani Devi Dasi", license: "Used with attribution",
      licenseUrl: "https://www.youtube.com/",
      sourceUrl: "https://www.youtube.com/",
      modified: true, status: "attributed",
    },
  },
  {
    id: "hg-yasoda-kumara-prabhu",
    summary: "A Sanskrit author and classical singer; performing since he was seven.",
    note: "He has sung North and South Indian classical music since the age of seven. He composed the Srila Prabhupada Sahasranama Stotra, the Srila Gurudeva Sahasranama and the Sri Jagannatha Sahasranama Stotra, translates Gaudiya Vaishnava texts into English, and his recordings of bhajans and kirtans are sold in ISKCON temples in India and abroad.",
  },
  {
    id: "vaishnavas",
    summary: "A collective credit rather than one singer.",
    note: "Recordings credited to groups of devotees rather than to a named individual, usually made at temple kirtans. It is a real credit in the source archive, but not a person to follow.",
  },
];

export const SINGER_BY_ID = new Map(SINGER_NOTES.map((n) => [n.id, n]));
