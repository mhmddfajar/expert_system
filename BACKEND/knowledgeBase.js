// BACKEND/knowledgeBase.js
// Representasi Basis Pengetahuan (Knowledge Base) Sistem Pakar Kesehatan Harian & Pertolongan Pertama

export const KNOWLEDGE_BASE = {
  domain: 'Kesehatan Harian & Pertolongan Pertama (First-Aid)',
  inferenceMethod: 'Forward Chaining (Perunutan Maju)',
  anamnesisTurns: '5-7 Tahap Anamnesis Klinis Bertingkat',
  triageCategories: [
    {
      id: 'HIJAU',
      code: 'TRIASE HIJAU',
      title: 'Kesehatan Harian & Swamedikasi',
      subtitle: 'Keluhan umum ringan yang aman ditangani dengan perawatan mandiri dan obat bebas (OTC).',
      color: 'emerald',
      topics: [
        {
          name: 'Demam & Flu / ISPA Ringan',
          symptoms: ['Suhu tubuh meningkat', 'Batuk atau pilek', 'Badan pegal & lemas'],
          action: 'Istirahat cukup, hidrasi air hangat, kompres hangat, parasetamol sesuai dosis.',
        },
        {
          name: 'Nyeri Lambung / Maag & GERD',
          symptoms: ['Ulu hati perih atau panas', 'Mual & kembung', 'Mulut terasa pahit/asam'],
          action: 'Makan porsi kecil teratur, hindari pedas/asam/kafein, antasida bila perlu, jangan langsung berbaring setelah makan.',
        },
        {
          name: 'Sakit Kepala & Vertigo Ringan',
          symptoms: ['Kepala berdenyut atau terasa berputar', 'Dipicu kurang tidur/stres', 'Mual ringan'],
          action: 'Istirahat di ruangan redup & tenang, penuhi cairan, hindari gerakan kepala mendadak.',
        },
        {
          name: 'Diare Akut Non-Dehidrasi Berat',
          symptoms: ['BAB cair >3x sehari', 'Mulas perut ringan', 'Masih bisa minum dengan baik'],
          action: 'Minum larutan oralit tiap selesai BAB, konsumsi makanan lunak, hindari susu/makanan berminyak.',
        },
      ],
    },
    {
      id: 'KUNING',
      code: 'TRIASE KUNING',
      title: 'Pertolongan Pertama (First-Aid)',
      subtitle: 'Cedera fisik atau kondisi akut yang memerlukan langkah pertolongan pertama yang cepat dan tepat.',
      color: 'amber',
      topics: [
        {
          name: 'Luka Bakar Ringan / Tersiram Air Panas',
          symptoms: ['Kulit memerah dan perih', 'Lepuhan kecil', 'Terpapar panas/uap'],
          action: 'Aliri air mengalir suhu ruang 15-20 menit. JANGAN oleskan pasta gigi, mentega, atau kecap.',
        },
        {
          name: 'Luka Sayat / Gores Berdarah',
          symptoms: ['Pendarahan ringan-sedang', 'Kulit terbuka akibat benda tajam/gesekan'],
          action: 'Tekan lembut dengan kain bersih/kasa steril hingga berhenti, bilas air bersih, oleskan antiseptik.',
        },
        {
          name: 'Terkilir / Keseleo (Sprain)',
          symptoms: ['Sendi bengkak & nyeri tekan', 'Memar setelah tergelincir/olahraga'],
          action: 'Terapkan metode RICE (Rest, Ice dibungkus kain, Compression, Elevation). Hindari dipijat keras di fase akut.',
        },
        {
          name: 'Sengatan Serangga & Mimisan',
          symptoms: ['Bengkak lokal gatal/perih atau darah keluar dari hidung'],
          action: 'Sengatan: kompres dingin & bersihkan. Mimisan: duduk tegak condong ke depan, pencet cuping hidung 10 menit (jangan mendongak).',
        },
      ],
    },
    {
      id: 'MERAH',
      code: 'TRIASE MERAH',
      title: 'Deteksi Gawat Darurat (UGD)',
      subtitle: 'Kondisi mengancam nyawa yang langsung memicu protokol bypass anamnesis menuju evakuasi UGD / 119.',
      color: 'rose',
      topics: [
        {
          name: 'Dugaan Serangan Jantung / Sindrom Koroner',
          symptoms: ['Nyeri dada hebat seperti tertindih', 'Menjalar ke lengan kiri, leher, atau rahang', 'Keringat dingin & sesak'],
          action: 'BYPASS ANAMNESIS → Segera hubungi 119 atau bawa ke IGD/UGD rumah sakit terdekat.',
        },
        {
          name: 'Tanda Bahaya Stroke (FAST)',
          symptoms: ['Wajah perot sebelah', 'Lengan/kaki lemas mendadak separuh badan', 'Bicara pelo/cadal'],
          action: 'BYPASS ANAMNESIS → Catat waktu mulai gejala dan segera bawa ke IGD untuk penanganan golden period.',
        },
        {
          name: 'Gagal Napas / Penurunan Kesadaran',
          symptoms: ['Sesak napas berat hingga bibir/kuku membiru', 'Pingsan tak kunjung sadar', 'Kejang atau muntah darah masif'],
          action: 'BYPASS ANAMNESIS → Evakuasi darurat ke UGD segera, amankan jalan napas pasien.',
        },
      ],
    },
  ],
  productionRulesSample: [
    {
      id: 'R01',
      ifCondition: 'Nyeri dada berat menjalar ke lengan kiri + sesak napas / keringat dingin',
      thenResult: 'TRIASE MERAH → Bypass anamnesis, instruksi evakuasi UGD/119 segera',
    },
    {
      id: 'R02',
      ifCondition: 'Kontak panas/air mendidih + kulit merah/melepuh + tanpa luka bakar luas/jalan napas',
      thenResult: 'TRIASE KUNING → Irigasi air mengalir 15-20 menit + larangan oles pasta gigi/mentega',
    },
    {
      id: 'R03',
      ifCondition: 'Ulu hati perih + mual setelah telat makan + lidah terasa asam (durasi anamnesis ≥ 5 giliran)',
      thenResult: 'TRIASE HIJAU → Dugaan Dispepsia/GERD + edukasi pola makan & antasida',
    },
    {
      id: 'R04',
      ifCondition: 'Topik di luar kesehatan fisik atau pertolongan pertama (coding, politik, matematika, dll.)',
      thenResult: 'GUARDRAIL → Tolak secara sopan & arahkan kembali ke konsultasi medis',
    },
  ],
};
