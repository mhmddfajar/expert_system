import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import {
  Stethoscope,
  ArrowRight,
  GitBranch,
  BookOpen,
  AlertTriangle,
  HeartPulse,
  Bandage,
  Thermometer,
  CheckCircle2,
  LogIn,
  MessageSquareHeart,
  Layers
} from 'lucide-react';
import { Button } from '@/components/ui/button';

// Komponen helper untuk animasi reveal smooth saat scroll
function Reveal({ children, className = '', delay = 0 }) {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.12 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
      } ${className}`}
    >
      {children}
    </div>
  );
}

// Fallback data jika backend belum aktif saat preview UI
const FALLBACK_KNOWLEDGE = {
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

export default function LandingPage({ user, onStartConsultation, onOpenAuth }) {
  const [knowledge, setKnowledge] = useState(FALLBACK_KNOWLEDGE);
  const [activeTriage, setActiveTriage] = useState('HIJAU');

  useEffect(() => {
    let isMounted = true;
    axios
      .get('http://localhost:5000/api/knowledge')
      .then((res) => {
        if (isMounted && res.data?.success && res.data?.data) {
          setKnowledge(res.data.data);
        }
      })
      .catch(() => {
        // Gunakan fallback data secara silent jika backend belum aktif
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const selectedCategory =
    knowledge.triageCategories.find((c) => c.id === activeTriage) ||
    knowledge.triageCategories[0];

  const triageStyles = {
    HIJAU: {
      tabActive: 'bg-emerald-600 text-white border-emerald-600 shadow-sm scale-[1.02]',
      badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      Icon: Thermometer,
    },
    KUNING: {
      tabActive: 'bg-amber-500 text-white border-amber-500 shadow-sm scale-[1.02]',
      badge: 'bg-amber-50 text-amber-800 border-amber-200',
      Icon: Bandage,
    },
    MERAH: {
      tabActive: 'bg-rose-600 text-white border-rose-600 shadow-sm scale-[1.02]',
      badge: 'bg-rose-50 text-rose-700 border-rose-200',
      Icon: HeartPulse,
    },
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-sky-100 selection:text-sky-900">
      {/* 1. Top Navbar */}
      <header className="sticky top-0 z-30 bg-white/85 backdrop-blur-md border-b border-slate-200/80 transition-all">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <a href="#beranda" className="flex items-center gap-2.5 group">
            <div className="p-2 bg-gradient-to-tr from-blue-600 to-sky-500 text-white rounded-xl shadow-xs group-hover:scale-105 transition-transform duration-300">
              <Stethoscope className="w-4 h-4" />
            </div>
            <div>
              <span className="text-sm font-bold text-slate-900 tracking-tight block leading-none">
                Dokter Pakar AI
              </span>
              <span className="text-[10px] text-slate-500 font-medium">
                Sistem Pakar Kesehatan & First-Aid
              </span>
            </div>
          </a>

          <nav className="hidden md:flex items-center gap-1.5 text-xs font-medium text-slate-600">
            <a
              href="#beranda"
              className="px-3.5 py-2 rounded-xl hover:text-sky-600 hover:bg-sky-50/70 transition-all duration-200"
            >
              Beranda
            </a>
            <a
              href="#pengetahuan"
              className="px-3.5 py-2 rounded-xl hover:text-sky-600 hover:bg-sky-50/70 transition-all duration-200"
            >
              Basis Pengetahuan
            </a>
            <a
              href="#perunutan"
              className="px-3.5 py-2 rounded-xl hover:text-sky-600 hover:bg-sky-50/70 transition-all duration-200"
            >
              Metode Perunutan
            </a>
            <a
              href="#aturan"
              className="px-3.5 py-2 rounded-xl hover:text-sky-600 hover:bg-sky-50/70 transition-all duration-200"
            >
              Aturan Produksi
            </a>
          </nav>

          <div className="flex items-center gap-2">
            {user ? (
              <Button
                size="sm"
                onClick={onStartConsultation}
                className="bg-sky-600 hover:bg-sky-700 text-white rounded-xl h-9 px-4 text-xs font-semibold cursor-pointer shadow-xs hover:shadow-sm active:scale-[0.98] transition-all flex items-center gap-1.5"
              >
                <span>Masuk Ruang Chat</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            ) : (
              <Button
                size="sm"
                onClick={onOpenAuth}
                className="bg-sky-600 hover:bg-sky-700 text-white rounded-xl h-9 px-4 text-xs font-semibold cursor-pointer shadow-xs hover:shadow-sm active:scale-[0.98] transition-all flex items-center gap-1.5"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Masuk / Daftar</span>
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* 2. Hero Section */}
      <section
        id="beranda"
        className="scroll-mt-16 min-h-[calc(100dvh-4rem)] flex items-center relative overflow-hidden bg-gradient-to-b from-white via-sky-50/40 to-slate-50 border-b border-slate-200/70"
      >
        <div className="w-full max-w-6xl mx-auto px-5 sm:px-8 py-12 sm:py-16 text-center space-y-6">
          <h1 className="animate-in fade-in slide-in-from-bottom-4 duration-700 text-2xl sm:text-4xl lg:text-[42px] font-extrabold text-slate-900 tracking-tight leading-[1.2] max-w-4xl mx-auto">
            Asisten Sistem Pakar Medis untuk{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-sky-500">
              Kesehatan Harian & Pertolongan Pertama
            </span>
          </h1>

          <p className="animate-in fade-in slide-in-from-bottom-5 duration-700 text-sm sm:text-base text-slate-600 max-w-3xl mx-auto leading-relaxed">
            Dirancang dengan basis pengetahuan klinis terstruktur dan metode{' '}
            <strong className="text-slate-800">{knowledge.inferenceMethod}</strong>. Sistem melakukan
            anamnesis bertahap sebelum menentukan tingkat triase, dugaan kondisi, serta langkah
            pertolongan pertama yang aman.
          </p>

          <div className="animate-in fade-in slide-in-from-bottom-6 duration-700 flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-1">
            <Button
              onClick={onStartConsultation}
              className="w-full sm:w-auto bg-gradient-to-r from-blue-600 to-sky-600 hover:from-blue-700 hover:to-sky-700 text-white rounded-xl h-11 px-7 text-sm font-semibold cursor-pointer shadow-sm hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 flex items-center justify-center gap-2"
            >
              <MessageSquareHeart className="w-4 h-4" />
              <span>Mulai Konsultasi Sekarang</span>
              <ArrowRight className="w-4 h-4" />
            </Button>

            <a
              href="#pengetahuan"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl h-11 px-7 text-sm font-semibold transition-all duration-300 shadow-2xs hover:shadow-sm hover:-translate-y-0.5"
            >
              <BookOpen className="w-4 h-4 text-sky-600" />
              <span>Lihat Basis Pengetahuan</span>
            </a>
          </div>

          {/* Highlight Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 max-w-5xl mx-auto pt-6 text-left">
            <Reveal delay={100}>
              <div className="h-full bg-white border border-slate-200/80 rounded-2xl p-5 shadow-2xs hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex items-start gap-3.5">
                <div className="p-2.5 bg-sky-50 text-sky-600 rounded-xl shrink-0">
                  <Layers className="w-4 h-4" />
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-bold text-slate-900">Anamnesis 5–7 Tahap</p>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    Penggalian gejala bertingkat layaknya konsultasi dokter sebelum menyimpulkan.
                  </p>
                </div>
              </div>
            </Reveal>

            <Reveal delay={200}>
              <div className="h-full bg-white border border-slate-200/80 rounded-2xl p-5 shadow-2xs hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex items-start gap-3.5">
                <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl shrink-0">
                  <GitBranch className="w-4 h-4" />
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-bold text-slate-900">Forward Chaining</p>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    Penelusuran maju dari fakta keluhan menuju klasifikasi triase & tindakan.
                  </p>
                </div>
              </div>
            </Reveal>

            <Reveal delay={300}>
              <div className="h-full bg-white border border-slate-200/80 rounded-2xl p-5 shadow-2xs hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex items-start gap-3.5">
                <div className="p-2.5 bg-rose-50 text-rose-600 rounded-xl shrink-0">
                  <AlertTriangle className="w-4 h-4" />
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-bold text-slate-900">Protokol Bypass UGD</p>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    Deteksi tanda bahaya fatal langsung diarahkan ke evakuasi darurat 119/IGD.
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 3. Basis Pengetahuan (Knowledge Base) */}
      <section id="pengetahuan" className="scroll-mt-20 max-w-6xl mx-auto px-5 sm:px-8 py-20 sm:py-24 space-y-10">
        <Reveal>
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-sky-600">
              Representasi Pengetahuan
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Cakupan Basis Pengetahuan Sistem Pakar
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              Pengetahuan medis dikelompokkan ke dalam 3 kategori triase klinis untuk memastikan
              penanganan sesuai tingkat kegawatan kondisi pasien.
            </p>
          </div>
        </Reveal>

        {/* Tab Pilih Kategori Triase */}
        <Reveal delay={100}>
          <div className="flex flex-wrap justify-center gap-3">
            {knowledge.triageCategories.map((cat) => {
              const isActive = cat.id === activeTriage;
              const style = triageStyles[cat.id];
              const Icon = style.Icon;
              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveTriage(cat.id)}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold border transition-all duration-300 cursor-pointer ${
                    isActive
                      ? style.tabActive
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100 hover:-translate-y-0.5'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{cat.code}</span>
                </button>
              );
            })}
          </div>
        </Reveal>

        {/* Detail Kategori Terpilih */}
        {selectedCategory && (
          <Reveal delay={150}>
            <div
              key={selectedCategory.id}
              className="animate-in fade-in slide-in-from-bottom-3 duration-300 bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-slate-100">
                <div className="space-y-1.5">
                  <span
                    className={`inline-block text-[10px] font-bold px-3 py-0.5 rounded-full border ${
                      triageStyles[selectedCategory.id].badge
                    }`}
                  >
                    {selectedCategory.code}
                  </span>
                  <h3 className="text-lg sm:text-xl font-bold text-slate-900">
                    {selectedCategory.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500">{selectedCategory.subtitle}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {selectedCategory.topics.map((topic, idx) => (
                  <div
                    key={idx}
                    className="p-5 rounded-2xl bg-slate-50/70 border border-slate-200/80 hover:bg-white hover:shadow-sm hover:border-sky-200/80 transition-all duration-300 space-y-3"
                  >
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-sky-600 shrink-0" />
                      <h4 className="text-sm font-bold text-slate-800">{topic.name}</h4>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {topic.symptoms.map((sym, sIdx) => (
                        <span
                          key={sIdx}
                          className="text-[11px] bg-white border border-slate-200 text-slate-600 px-2.5 py-1 rounded-lg"
                        >
                          {sym}
                        </span>
                      ))}
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed pt-1">
                      <span className="font-semibold text-slate-800">Tindakan Pakar: </span>
                      {topic.action}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        )}
      </section>

      {/* 4. Metode Perunutan (Forward Chaining) */}
      <section id="perunutan" className="scroll-mt-20 bg-white border-y border-slate-200/80 py-20 sm:py-24">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-12">
          <Reveal>
            <div className="text-center max-w-2xl mx-auto space-y-3">
              <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-sky-600">
                Mesin Inferensi
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                Alur Metode Perunutan Maju (Forward Chaining)
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                Penalaran dimulai dari fakta gejala awal pengguna hingga menghasilkan kesimpulan
                triase dan panduan tindakan yang terukur.
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Reveal delay={100}>
              <div className="h-full p-6 rounded-2xl bg-slate-50/80 border border-slate-200/80 hover:bg-white hover:shadow-md hover:-translate-y-1 transition-all duration-300 space-y-3">
                <span className="inline-flex w-8 h-8 rounded-xl bg-sky-600 text-white text-xs font-bold items-center justify-center shadow-2xs">
                  1
                </span>
                <h3 className="text-sm sm:text-base font-bold text-slate-900">
                  Input Fakta Gejala Awal
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Pasien menyampaikan keluhan utama. Guardrail memastikan topik berada dalam domain
                  kesehatan harian atau pertolongan pertama.
                </p>
              </div>
            </Reveal>

            <Reveal delay={200}>
              <div className="h-full p-6 rounded-2xl bg-slate-50/80 border border-slate-200/80 hover:bg-white hover:shadow-md hover:-translate-y-1 transition-all duration-300 space-y-3">
                <span className="inline-flex w-8 h-8 rounded-xl bg-sky-600 text-white text-xs font-bold items-center justify-center shadow-2xs">
                  2
                </span>
                <h3 className="text-sm sm:text-base font-bold text-slate-900">
                  Anamnesis Klinis (5–7 Giliran)
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Sistem menggali fakta lanjutan secara bertahap (durasi, skala nyeri, pemicu,
                  gejala penyerta, dan riwayat medis) sebelum menyimpulkan.
                </p>
              </div>
            </Reveal>

            <Reveal delay={300}>
              <div className="h-full p-6 rounded-2xl bg-slate-50/80 border border-slate-200/80 hover:bg-white hover:shadow-md hover:-translate-y-1 transition-all duration-300 space-y-3">
                <span className="inline-flex w-8 h-8 rounded-xl bg-sky-600 text-white text-xs font-bold items-center justify-center shadow-2xs">
                  3
                </span>
                <h3 className="text-sm sm:text-base font-bold text-slate-900">
                  Kesimpulan & Rencana Tindakan
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Menghasilkan status triase (Hijau/Kuning/Merah), perkiraan diagnosis awal, langkah
                  pertolongan, pantangan, dan tanda bahaya.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 5. Contoh Aturan Produksi (IF-THEN) */}
      <section id="aturan" className="scroll-mt-20 max-w-5xl mx-auto px-5 sm:px-8 py-20 sm:py-24 space-y-10">
        <Reveal>
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-sky-600">
              Aturan Produksi (Rule-Based)
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Contoh Kaidah Keputusan Sistem Pakar
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Representasi aturan logika berbasis kondisi gejala menuju keputusan triase klinis.
            </p>
          </div>
        </Reveal>

        <div className="space-y-4">
          {knowledge.productionRulesSample.map((rule, idx) => (
            <Reveal key={rule.id} delay={idx * 80}>
              <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs hover:shadow-md hover:border-sky-200/90 hover:-translate-y-0.5 transition-all duration-300 flex flex-col sm:flex-row sm:items-center gap-4">
                <span className="inline-flex items-center justify-center px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 font-mono text-xs font-bold shrink-0 self-start sm:self-center">
                  {rule.id}
                </span>
                <div className="flex-1 text-xs sm:text-[13px] space-y-1.5 leading-relaxed">
                  <p className="text-slate-700">
                    <span className="font-bold text-sky-700">IF </span>
                    {rule.ifCondition}
                  </p>
                  <p className="text-slate-800 font-medium">
                    <span className="font-bold text-emerald-700">THEN </span>
                    {rule.thenResult}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 6. Footer & Disclaimer */}
      <footer className="bg-white border-t border-slate-200/80 py-10">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 text-center space-y-2">
          <p className="text-xs font-bold text-slate-800">
            Dokter Pakar AI — Sistem Pakar Kesehatan Harian & Pertolongan Pertama
          </p>
          <p className="text-[11px] text-slate-500 max-w-2xl mx-auto leading-relaxed">
            Disclaimer: Sistem ini bertujuan untuk edukasi kesehatan awal dan panduan pertolongan
            pertama, bukan pengganti diagnosis resmi atau pemeriksaan langsung oleh tenaga medis.
          </p>
        </div>
      </footer>
    </div>
  );
}
