import type { AppDataState } from './types'
import { addDays, uid } from './lib'
import { defaultTopics } from './deeptalk'
export const VERSION = 1
const now = () => new Date().toISOString()
export const blank = (): AppDataState => ({ version: VERSION, profile: { partner1Name: 'Calon Suami', partner2Name: 'Calon Istri', engagementDate: '', weddingDate: '' }, savingsPlans: [], savingsTransactions: [], budgetItems: [], seserahanItems: [], prepTasks: [], premaritalLessons: [], vendors: [], documents: [], market: { goldPerGram: 0, usdRate: 0 }, goldTx: [], usdTx: [], wallets: [], moneyTx: [], personalPlans: [], deepTalk: defaultTopics(), decisions: [] })
export const starter = (): AppDataState => {
  const mk = (title: string, category: string, target: number, cur: number, days: number, acc: string, pr: 'tinggi' | 'sedang' | 'rendah', ms: string[] = []) => ({ id: uid(), title, planType: 'finansial' as const, category, targetAmount: target, currentAmount: cur, deadline: addDays(days), accountName: acc, priority: pr, milestones: ms.map((m, i) => ({ id: uid(), title: m, done: i < 1 })), createdAt: now() })
  const plans = [
    mk('Biaya Akad & Resepsi', 'pernikahan', 120_000_000, 45_000_000, 200, 'BCA Bersama', 'tinggi', ['Tentukan gedung', 'Bayar DP vendor', 'Pelunasan']),
    mk('DP Rumah Pertama', 'rumah', 150_000_000, 30_000_000, 700, 'Bibit - Reksa Dana', 'tinggi', ['Survey lokasi', 'Kumpulkan DP', 'Cek BI Checking', 'Akad KPR']),
    mk('Dana Darurat Keluarga', 'darurat_keluarga', 60_000_000, 12_000_000, 540, 'Jago Kantong', 'tinggi'),
    mk('Perabotan & Elektronik', 'perabotan', 35_000_000, 5_000_000, 420, 'Tabungan Emas', 'sedang', ['Kulkas', 'Mesin cuci', 'Kasur']),
    mk('Honeymoon', 'honeymoon', 20_000_000, 4_000_000, 260, 'BCA Bersama', 'rendah'),
    mk('Umroh Berdua', 'umroh', 60_000_000, 8_000_000, 900, 'Tabungan Haji & Umroh', 'sedang'),
    mk('Persiapan Anak', 'anak', 40_000_000, 0, 1100, 'Bibit', 'rendah'),
  ]
  const tx = (i: number, a: number, d: number, who: string) => ({ id: uid(), planId: plans[i].id, type: 'setor' as const, amount: a, date: addDays(d), contributor: who, notes: 'Setoran bulanan', createdAt: now() })
  const b = (scope: 'pernikahan' | 'rumah_tangga', category: string, title: string, vendor: string, est: number, act: number, paid: number, status: 'belum' | 'dp' | 'lunas') => ({ id: uid(), scope, category, title, vendorName: vendor, estimatedAmount: est, actualAmount: act, paidAmount: paid, status, dueDate: '', notes: '' })
  const s = (name: string, category: string, direction: 'pria_ke_wanita' | 'wanita_ke_pria', est: number, act: number, status: 'belum_dibeli' | 'sudah_dibeli' | 'sudah_dihias' | 'siap_bawa', link = '', notes = '') => ({ id: uid(), name, category, direction, estimatedPrice: est, actualPrice: act, purchaseLink: link, status, buyer: '', notes })
  const t = (title: string, category: string, phase: any, status: 'belum' | 'proses' | 'selesai' = 'belum', notes = '') => ({ id: uid(), title, category, phase, status, dueDate: '', pic: '', notes })
  const l = (title: string, topic: string, sourceType: 'youtube' | 'materi', summary: string, url = '', who = '') => ({ id: uid(), title, topic, sourceType, youtubeUrl: sourceType === 'youtube' ? url : '', referenceUrl: sourceType === 'materi' ? url : '', speakerOrAuthor: who, materialSummary: summary, checkedByPartner1: false, checkedByPartner2: false, coupleNotes: '', createdAt: now() })
  return {
    version: VERSION,
    profile: { partner1Name: 'Calon Suami', partner2Name: 'Calon Istri', engagementDate: addDays(30), engagementLocation: 'Rumah calon istri', weddingDate: addDays(200), weddingTime: '09:00', weddingLocation: 'Gedung serbaguna / masjid' },
    savingsPlans: plans,
    savingsTransactions: [tx(0, 3_000_000, -20, 'Calon Suami'), tx(0, 2_000_000, -12, 'Calon Istri'), tx(1, 2_500_000, -8, 'Bersama'), tx(2, 1_000_000, -3, 'Bersama')],
    budgetItems: [
      b('pernikahan', 'Gedung & Katering', 'Paket gedung + katering 300 tamu', 'Graha Bahagia', 55_000_000, 52_000_000, 20_000_000, 'dp'),
      b('pernikahan', 'Dekorasi & Pelaminan', 'Dekorasi pelaminan', '', 15_000_000, 0, 0, 'belum'),
      b('pernikahan', 'Busana & Rias', 'MUA + busana akad & resepsi', '', 12_000_000, 11_000_000, 11_000_000, 'lunas'),
      b('pernikahan', 'Dokumentasi', 'Foto & video', '', 9_000_000, 0, 0, 'belum'),
      b('pernikahan', 'Mahar', 'Mahar & seserahan utama', '', 10_000_000, 0, 0, 'belum'),
      b('rumah_tangga', 'Perabotan', 'Kasur & lemari', '', 8_000_000, 0, 0, 'belum'),
    ],
    seserahanItems: [
      s('Seperangkat Alat Sholat', 'Ibadah', 'pria_ke_wanita', 800_000, 750_000, 'sudah_dibeli', 'https://shopee.co.id', 'Mukena warna dusty pink'),
      s('Perhiasan / Mahar', 'Perhiasan/Mahar', 'pria_ke_wanita', 8_000_000, 0, 'belum_dibeli'),
      s('Skincare & Makeup', 'Kecantikan', 'pria_ke_wanita', 1_500_000, 0, 'belum_dibeli'),
      s('Tas & Sepatu', 'Fashion', 'pria_ke_wanita', 2_000_000, 0, 'belum_dibeli', '', 'Ukuran sepatu 38'),
      s('Baju / Kebaya / Batik', 'Fashion', 'wanita_ke_pria', 1_200_000, 1_100_000, 'sudah_dihias'),
      s('Buah & Kue Tradisional', 'Makanan', 'wanita_ke_pria', 700_000, 0, 'belum_dibeli'),
    ],
    prepTasks: [
      t('Surat pengantar RT/RW', 'Administrasi & KUA', 'h_3_bulan', 'selesai'), t('Urus formulir N1–N4 di kelurahan', 'Administrasi & KUA', 'h_3_bulan', 'proses'),
      t('Daftar nikah di KUA', 'Administrasi & KUA', 'h_1_bulan'), t('Cek kesehatan pra-nikah & imunisasi TT', 'Administrasi & KUA', 'h_3_bulan', 'belum', 'Puskesmas / RS'),
      t('Kursus pra-nikah (Suscatin)', 'Administrasi & KUA', 'h_1_bulan'), t('Tentukan tanggal & tempat lamaran', 'Acara Lamaran', 'lamaran', 'proses'),
      t('Siapkan hantaran lamaran', 'Acara Lamaran', 'lamaran'), t('Booking gedung / venue', 'Vendor & Acara', 'h_6_bulan', 'selesai'),
      t('Booking katering, MUA, dokumentasi', 'Vendor & Acara', 'h_6_bulan', 'proses'), t('Susun daftar tamu', 'Undangan & Tamu', 'h_3_bulan'),
      t('Cetak & sebar undangan', 'Undangan & Tamu', 'h_1_bulan'), t('Bentuk panitia keluarga', 'Panitia & Keluarga', 'h_1_bulan'),
      t('Gladi resik akad', 'Vendor & Acara', 'h_1_minggu'), t('Siapkan mahar & seserahan final', 'Vendor & Acara', 'h_1_minggu'),
      t('Pelunasan semua vendor', 'Vendor & Acara', 'h_1_minggu'), t('Akad nikah & resepsi', 'Vendor & Acara', 'hari_h'),
      t('Urus buku nikah & KK baru', 'Rumah Tangga', 'pasca_nikah'), t('Pindahan & tata rumah', 'Rumah Tangga', 'pasca_nikah'),
    ],
    vendors: [
      { id: uid(), name: 'Graha Bahagia', category: 'Gedung & Venue', contactName: 'Marketing', phone: '', email: '', contractStatus: 'booking' as const, dealPrice: 52_000_000, paidAmount: 20_000_000, deadline: addDays(60), notes: 'Contoh — ganti dengan vendor Anda', createdAt: now() },
      { id: uid(), name: 'Katering Contoh', category: 'Katering', contactName: '', phone: '', email: '', contractStatus: 'negosiasi' as const, dealPrice: 0, paidAmount: 0, deadline: addDays(45), notes: '', createdAt: now() },
      { id: uid(), name: 'MUA & Busana Contoh', category: 'MUA & Busana', contactName: '', phone: '', email: '', contractStatus: 'lunas' as const, dealPrice: 11_000_000, paidAmount: 11_000_000, deadline: '', notes: '', createdAt: now() },
    ],
    documents: [],
    market: { goldPerGram: 0, usdRate: 0 }, goldTx: [], usdTx: [],
    personalPlans: [], deepTalk: defaultTopics(), decisions: [],
    wallets: [{ id: uid(), name: 'Dompet Tunai', kind: 'tunai' as const, openingBalance: 0, notes: 'Ubah saldo awal sesuai uang Anda', createdAt: now() }, { id: uid(), name: 'Rekening Utama', kind: 'bank' as const, openingBalance: 0, notes: '', createdAt: now() }],
    moneyTx: [],
    premaritalLessons: [
      l('Komunikasi Efektif & Manajemen Konflik Suami Istri', 'Komunikasi & Konflik', 'youtube', 'Cara menyampaikan keberatan tanpa menyerang, mendengar aktif, dan jeda saat emosi.', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'Ganti dengan pemateri pilihan'),
      l('Mengelola Keuangan Rumah Tangga Bersama', 'Keuangan Rumah Tangga', 'youtube', 'Pos pemasukan, dana darurat, kebutuhan vs keinginan, transparansi keuangan berdua.'),
      l('Hak, Kewajiban & Adab Suami Istri', 'Fiqih & Adab Pernikahan', 'materi', 'Ringkasan hak & kewajiban, adab pergaulan, dan musyawarah dalam rumah tangga.'),
      l('Kesehatan Reproduksi & Persiapan Parenting', 'Parenting & Kesehatan', 'materi', 'Pemeriksaan pra-nikah, nutrisi calon ibu, dan prinsip dasar pengasuhan.'),
      l('Peran Suami & Istri dalam Keluarga Modern', 'Peran Suami & Istri', 'youtube', 'Pembagian peran, kerja sama, dan menghargai kontribusi masing-masing.'),
    ],
  }
}
