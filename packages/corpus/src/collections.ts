// packages/corpus/src/collections.ts
// The lists Vaishnava Songs keeps beside its songbooks: the songs of the temple day, the ashtakams and the pranama mantras. Names only, in the source's own order; extract.ts finds each song and stops if one is missing.
// Each entry is the song's title in the source, then the name devotees use for it where that differs.

export interface ListSpec {
  id: string;
  name: string;
  about: string;
  sections: { title: string; songs: readonly (readonly [title: string, label?: string])[] }[];
}

export const LISTS: readonly ListSpec[] = [
  {
    id: "temple-songs",
    name: "Temple songs",
    about: "Sung in the temple every day, from mangal arati to the evening.",
    sections: [
      {
        title: "",
        songs: [
          ["Samsara Davanala Lidha Loka", "Mangal Arati"],
          ["Prema Dhvani Prayers"],
          ["Namaste Narasimhaya", "Narasimha Arati"],
          ["Namo Namah Tulasi Krsna Preyasi", "Tulasi Arati"],
          ["Ceto Darpana Marjanam", "Sri Sri Shikshashtakam"],
          ["Ten Offenses", "The Ten Offenses to the Holy Name"],
          ["Govindam Prayers", "Govindam Prayers (Darshana Arati)"],
          ["Sri Guru Carana Padma", "Guru Puja"],
          ["Jaya Radha Madhava"],
          ["Mangalacarana (Full)", "Mangalacarana"],
          ["Jaya Jaya Goracander Arotik", "Gaura Arati"],
          ["Hari Haraye Namah Krsna Yadavaya", "Hari Haraye Namah Krsna"],
          ["Vibhavari Sesa"],
          ["Yasomati Nandana"],
          ["Bhaja Bhakata Vatsala", "Bhoga Arati"],
          ["Maha Prasade Govinde", "Prasadam Honoring Prayers"],
          ["Namamisvaram Saccidananda Rupam", "Damodara Ashtakam"],
          ["Krsnotkirtana Gana Nartana", "Sri Sri Sad Goswami Ashtaka"],
        ],
      },
    ],
  },
  {
    id: "ashtakams",
    name: "Ashtakams and stotras",
    about: "Eight-verse prayers and hymns, by whom they praise.",
    sections: [
      { title: "Srila Prabhupada", songs: [["Krsnaika Ceta Mada Moha Vinasa", "Srila Prabhupada Stotram"], ["Sri Sri Navadvipa Para Pradipau", "Srila Prabhupadevastakam"]] },
      {
        title: "Gaudiya",
        songs: [
          ["Samsara Davanala Lidha Loka", "Guruvastakam"],
          ["Krsnotkirtana Gana Nartana", "Shad Goswami-astakam"],
          ["Huhunkara Garjanadi Aho", "Advaitastakam"],
          ["Sva Bhakti Yoga Lasinam", "Gadadharastakam"],
          ["Sarac Candra Bhrantim", "Nityanandastakam"],
          ["Nitayando Vadhutendur", "Nityananda Candrasya Nama Dvadasakam"],
          ["Nava Gaura Varam", "Sacisutastakam"],
          ["Ujjvala Varana", "Sacitanayastakam"],
        ],
      },
      { title: "Holy Name", songs: [["Ceto Darpana Marjanam", "Shikshastakam"], ["Madhuram Madhurebhyo Pi", "Kevalastakam"], ["Nikhila Sruti Mauli Ratna", "Namastakam"]] },
      {
        title: "Krishna",
        songs: [
          ["Kadacit Kalindi Tata Vipina", "Jagannathastakam"],
          ["Achyutam Kesavam", "Achyutastakam"],
          ["Satyam Jnanamanantam", "Govindastakam"],
          ["Palayachyutha Ashtakam", "Palayachyutha-ashtakam"],
          ["Namamisvaram Saccidananda Rupam", "Damodarastakam"],
          ["Adharam Madhuram", "Madhurastakam"],
          ["Kararavindena Padaravindam", "Bala Mukundastakam"],
          ["Vraje Prasiddham Navanita", "Corastakam"],
          ["Ambudanjanendra Nila", "Krsna Candrastakam"],
          ["Sucaru Vakrta Mandalam", "Nanda Nandastakam"],
          ["Nava Nirada Nindita", "Vrajaraja Sutastakam"],
        ],
      },
      {
        title: "Radharani",
        songs: [
          ["Kunkumakta Kancanabja", "Radhikastakam (Krsnadasa Kaviraja)"],
          ["Disi Disi Racayantim", "Radhikastakam (Rupa Goswami)"],
          ["Radhika Sarada Indu Nindimukha", "Radhikastakam (Sanatana Goswami)"],
          ["Radhe Jaya Jaya Madhava Dayite", "Radhika Stava"],
          ["Munindra Vrnda Vandite", "Radha Kripa Kataksha Stava Raja"],
          ["Krsna Prema Mayi Radha", "Yugalastakam"],
        ],
      },
      {
        title: "Scriptures",
        songs: [
          ["Jayati Te Dhikam Janmana Vrajah", "Gopi Gita"],
          ["Bhishma Stuti", "Bhishma Stuti"],
          ["Isvara Parama Krsna", "Brahma Samhita"],
          ["Purusa Sukta"],
          ["Rama Raksha Stotra"],
          ["Narayana Kavacam"],
          ["Narasimha Kavacam Vaksye", "Narasimha Kavacam"],
        ],
      },
      {
        title: "More stotras",
        songs: [
          ["Sariram Surupam Tatha", "Gurorastakam"],
          ["Srita Kamala", "Mangala Gitam"],
          ["Pralaya Payodhi Jale", "Dasavatara Stotra"],
          ["Agre Kurunam Atha", "Govinda Damodara Stotra"],
          ["Bhaja Govindam", "Bhaja Govinda Stotra"],
          ["Sri Vallabheti Vara Deti", "Mukunda Mala Stotra"],
          ["Sulabho Bhakti Yuktanam", "Narasimha Stuti"],
          ["Narasimha Nakha Stuti"],
        ],
      },
      {
        title: "Vrindavan",
        songs: [
          ["Gangeya Campeya", "Vrndadevi-astakam"],
          ["Bhratur Antakasya Pattane", "Yamunastakam"],
          ["Krsna Prasadena Samasta", "Govardhanastakam"],
          ["Nija Pati Bhuja", "Govardhana Vasa Prarthana Dasakam"],
          ["Na Yoga Siddhir Na Mamastu", "Vrndavanastakam"],
        ],
      },
      { title: "Devotees", songs: [["Devi Suresvari Bhagavati Gange", "Ganga Stotram"], ["Namo Namaste Tridasesvaraya", "Sivastakam"], ["Garuda Dandakam"], ["Sudarshana Ashtakam", "Sudarshana-astakam"]] },
    ],
  },
  {
    id: "pranama-mantras",
    name: "Pranama mantras",
    about: "Obeisances to the spiritual masters, Lord Caitanya and Radha-Krsna.",
    sections: [
      {
        title: "",
        songs: [
          ["Mangalacarana (Full)"], ["Mangalacarana (Short)"], ["Sri Guru Pranama"], ["Sri Rupa Pranama"], ["Mangalacaran", "Mangalacarana"], ["Srila Prabhupada Pranati"],
          ["Srila Bhaktisiddhanta Sarasvati Pranati"], ["Srila Gaurakisora Pranati"], ["Srila Bhaktivinoda Pranati"], ["Srila Jagannatha Pranati"], ["Sri Vaishnava Pranama"],
          ["Sri Gauranga Pranama"], ["Sri Panca-tattva Pranama"], ["Sri Krishna Pranama"], ["Sambandhadhideva Pranama"], ["Abhidheyadhideva Pranama"], ["Prayojanadhideva Pranama"],
          ["Sri Radha Pranama"], ["Panca Tattva Mahamantra", "Panca-tattva Maha-mantra"], ["Hare Krishna Mahamantra"],
        ],
      },
    ],
  },
];
