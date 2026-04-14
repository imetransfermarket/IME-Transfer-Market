export interface Faction {
  id: string;
  name: string;
  logo: string;
  type: "government" | "gang" | "company" | "other";
  color: string;
}

export interface Member {
  id: string;
  name: string;
  avatar: string;
  status: "Leader" | "Co-Leader" | "Member" | "Recruit" | "Veteran";
  factionId: string;
  joinDate: string;
  lastActive: string;
}

export interface Transfer {
  id: string;
  playerName: string;
  playerAvatar: string;
  fromFaction: Faction;
  toFaction: Faction;
  type: "Done Deal" | "Farewell" | "Out" | "In" | "Loan";
  timestamp: string;
  description?: string;
}

export interface News {
  id: string;
  title: string;
  summary: string;
  content: string;
  image: string;
  author: string;
  timestamp: string;
  category: "transfer" | "faction" | "general" | "event";
}

// Data Dummy
export const factions: Faction[] = [
  {
    id: "1",
    name: "Los Santos Police Department",
    logo: "/factions/lspd.png",
    type: "government",
    color: "#0066CC"
  },
  {
    id: "2", 
    name: "Ballas",
    logo: "/factions/ballas.png",
    type: "gang",
    color: "#9B59B6"
  },
  {
    id: "3",
    name: "Grove Street Families",
    logo: "/factions/grove.png",
    type: "gang", 
    color: "#27AE60"
  },
  {
    id: "4",
    name: "Vagos",
    logo: "/factions/vagos.png",
    type: "gang",
    color: "#F39C12"
  },
  {
    id: "5",
    name: "Los Santos Medical Center",
    logo: "/factions/lsmd.png",
    type: "government",
    color: "#E74C3C"
  },
  {
    id: "6",
    name: "Mafia",
    logo: "/factions/mafia.png",
    type: "gang",
    color: "#2C3E50"
  },
  {
    id: "7",
    name: "Weazel News",
    logo: "/factions/weazel.png",
    type: "company",
    color: "#E67E22"
  },
  {
    id: "8",
    name: "Mechanic",
    logo: "/factions/mechanic.png",
    type: "company",
    color: "#95A5A6"
  }
];

export const members: Member[] = [
  {
    id: "1",
    name: "John Smith",
    avatar: "/avatars/john.jpg",
    status: "Leader",
    factionId: "1",
    joinDate: "2024-01-15",
    lastActive: "2024-04-06"
  },
  {
    id: "2", 
    name: "Mike Johnson",
    avatar: "/avatars/mike.jpg",
    status: "Co-Leader",
    factionId: "1",
    joinDate: "2024-01-20",
    lastActive: "2024-04-05"
  },
  {
    id: "3",
    name: "Sarah Williams",
    avatar: "/avatars/sarah.jpg", 
    status: "Member",
    factionId: "1",
    joinDate: "2024-02-01",
    lastActive: "2024-04-06"
  },
  {
    id: "4",
    name: "Carlos Rodriguez",
    avatar: "/avatars/carlos.jpg",
    status: "Leader",
    factionId: "2",
    joinDate: "2024-01-10",
    lastActive: "2024-04-06"
  },
  {
    id: "5",
    name: "Luis Hernandez",
    avatar: "/avatars/luis.jpg",
    status: "Member",
    factionId: "2",
    joinDate: "2024-02-15",
    lastActive: "2024-04-05"
  },
  {
    id: "6",
    name: "Franklin Clinton",
    avatar: "/avatars/franklin.jpg",
    status: "Leader",
    factionId: "3",
    joinDate: "2024-01-05",
    lastActive: "2024-04-06"
  },
  {
    id: "7",
    name: "Lamar Davis",
    avatar: "/avatars/lamar.jpg",
    status: "Member",
    factionId: "3",
    joinDate: "2024-01-25",
    lastActive: "2024-04-04"
  },
  {
    id: "8",
    name: "Jose Martinez",
    avatar: "/avatars/jose.jpg",
    status: "Leader",
    factionId: "4",
    joinDate: "2024-01-12",
    lastActive: "2024-04-06"
  },
  {
    id: "9",
    name: "Dr. Emily Brown",
    avatar: "/avatars/emily.jpg",
    status: "Leader",
    factionId: "5",
    joinDate: "2024-01-08",
    lastActive: "2024-04-06"
  },
  {
    id: "10",
    name: "Tony Soprano",
    avatar: "/avatars/tony.jpg",
    status: "Leader",
    factionId: "6",
    joinDate: "2024-01-03",
    lastActive: "2024-04-05"
  }
];

export const transfers: Transfer[] = [
  {
    id: "1",
    playerName: "Alex Thompson",
    playerAvatar: "/avatars/alex.jpg",
    fromFaction: factions[0], // LSPD
    toFaction: factions[2], // Grove Street
    type: "Done Deal",
    timestamp: "2024-04-06T14:30:00Z",
    description: "Transfer mengejutkan dari LSPD ke Grove Street"
  },
  {
    id: "2",
    playerName: "Maria Garcia",
    playerAvatar: "/avatars/maria.jpg",
    fromFaction: factions[1], // Ballas
    toFaction: factions[0], // LSPD
    type: "Done Deal", 
    timestamp: "2024-04-06T12:15:00Z",
    description: "Perekrutan baru di LSPD"
  },
  {
    id: "3",
    playerName: "David Wilson",
    playerAvatar: "/avatars/david.jpg",
    fromFaction: factions[3], // Vagos
    toFaction: factions[1], // Ballas
    type: "Out",
    timestamp: "2024-04-05T18:45:00Z",
    description: "Keluar dari Vagos"
  },
  {
    id: "4",
    playerName: "Jennifer Lee",
    playerAvatar: "/avatars/jennifer.jpg",
    fromFaction: factions[4], // LSMD
    toFaction: factions[6], // Weazel News
    type: "Farewell",
    timestamp: "2024-04-05T16:20:00Z",
    description: "Selamat tinggal LSMD"
  },
  {
    id: "5",
    playerName: "Robert Kim",
    playerAvatar: "/avatars/robert.jpg",
    fromFaction: factions[5], // Mafia
    toFaction: factions[7], // Mechanic
    type: "In",
    timestamp: "2024-04-04T10:30:00Z",
    description: "Bergabung dengan Mechanic"
  }
];

export const news: News[] = [
  {
    id: "1",
    title: "Transfer Shocker: LSPD Officer Bergabung Grove Street",
    summary: "Dalam pergerakan yang mengejutkan, officer LSPD veteran Alex Thompson pindah ke Grove Street Families.",
    content: "Dalam berita transfer yang mengejutkan hari ini, Alex Thompson, veteran Los Santos Police Department, secara resmi bergabung dengan Grove Street Families. Transfer ini mengejutkan banyak komunitas karena Thompson adalah salah satu officer paling berpengalaman di LSPD dengan 2 tahun pengalaman. Grove Street Families dikabarkan membayar biaya transfer yang signifikan untuk mendapatkan jasanya.",
    image: "/news/transfer1.jpg",
    author: "Weazel News Team",
    timestamp: "2024-04-06T15:00:00Z",
    category: "transfer"
  },
  {
    id: "2", 
    title: "Ballas Rekrut Mantan Anggota LSPD",
    summary: "Maria Garcia meninggalkan Ballas dan bergabung dengan LSPD dalam transfer yang mengejutkan.",
    content: "Maria Garcia, mantan anggota Ballas yang terkenal, secara resmi bergabung dengan Los Santos Police Department. Transfer ini menandai perubahan besar dalam karir Garcia yang sebelumnya menjadi bagian dari Ballas selama 1 tahun. Kepala LSPD menyatakan kegembiraannya atas kedatangan Garcia.",
    image: "/news/transfer2.jpg", 
    author: "Weazel News Team",
    timestamp: "2024-04-06T13:00:00Z",
    category: "transfer"
  },
  {
    id: "3",
    title: "Grove Street Families Umumkan Pemimpin Baru",
    summary: "Franklin Clinton resmi menjadi pemimpin baru Grove Street Families menggantikan pemimpin sebelumnya.",
    content: "Grove Street Families hari ini mengumumkan Franklin Clinton sebagai pemimpin baru mereka. Clinton, yang telah menjadi anggota selama 6 bulan, dipilih karena dedikasinya dan visi untuk masa depan fraksi. Pemimpin sebelumnya mengundurkan diri karena alasan pribadi.",
    image: "/news/faction1.jpg",
    author: "Weazel News Team", 
    timestamp: "2024-04-05T20:00:00Z",
    category: "faction"
  },
  {
    id: "4",
    title: "Event Balapan Besar Akhir Pekan Ini",
    summary: "Los Santos akan mengadakan event balapan besar dengan hadiah total $500,000.",
    content: "Pemerintah Los Santos mengumumkan event balapan besar yang akan diadakan akhir pekan ini. Event ini akan menampilkan pembalap terbaik dari seluruh kota dengan hadiah total $500,000. Pendaftaran sudah dibuka dan terbatas untuk 50 peserta saja.",
    image: "/news/event1.jpg",
    author: "Weazel News Team",
    timestamp: "2024-04-04T17:00:00Z", 
    category: "event"
  }
];
