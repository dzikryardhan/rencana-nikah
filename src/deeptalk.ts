import type { DeepTopic, Decision, Who } from './types'

// ID topik = nomor kategori + nomor urut. Jangan ubah urutan: tambahkan hanya di akhir,
// supaya HP suami dan istri selalu menghasilkan ID yang sama.
const BANK: [string, string[]][] = [
  ['Keuangan', [
    'Siapa yang mengelola uang rumah tangga, dan bagaimana sistem nafkah serta uang belanja bulanan?',
    'Adakah utang, cicilan, atau tanggungan keuangan yang perlu diketahui pasangan sejak sekarang?',
    'Berapa persen penghasilan yang disisihkan untuk tabungan, dana darurat, dan sedekah?',
    'Penghasilan istri (bila bekerja): milik pribadi atau masuk anggaran bersama?',
    'Berapa batas nominal belanja yang harus dibicarakan dulu sebelum dibeli?',
    'Bagaimana sikap kita terhadap kartu kredit, paylater, dan pinjaman online?',
    'Perlu rekening bersama, rekening pribadi, atau keduanya? Siapa saja yang boleh mengakses?',
    'Apa yang kita lakukan bila salah satu kehilangan pekerjaan atau penghasilan turun drastis?',
    'Bantuan finansial untuk orang tua atau saudara: berapa, seberapa sering, dan siapa yang memutuskan?',
    'Perlukah asuransi, investasi, atau wasiat? Apakah pasangan tahu semua aset dan akses rekening kita?',
  ]],
  ['Tempat Tinggal', [
    'Setelah menikah tinggal di mana: rumah sendiri, kontrak, atau bersama orang tua?',
    'Di kota mana kita ingin menetap jangka panjang, dan siapkah pindah karena pekerjaan?',
    'Rencana membeli rumah: kapan, di mana, dan KPR atau tunai?',
    'Bolehkah orang tua atau saudara menginap lama di rumah kita?',
    'Standar kebersihan dan kerapian rumah: seberapa penting bagi kita masing-masing?',
    'Bagaimana pandangan kita tentang hewan peliharaan di rumah?',
    'Siapa yang memutuskan perabot dan desain rumah, dan bagaimana bila selera kita berbeda?',
  ]],
  ['Keluarga Besar', [
    'Seberapa sering kita mengunjungi orang tua dan mertua?',
    'Bagaimana bila pendapat orang tua berbeda dengan keputusan kita berdua?',
    'Sejauh mana keluarga besar boleh ikut campur dalam urusan rumah tangga kita?',
    'Bagaimana adil membagi waktu lebaran dan mudik antara dua keluarga?',
    'Bagaimana kita merawat orang tua saat mereka sakit atau sudah lanjut usia?',
    'Bagaimana bila keluarga ingin meminjam uang atau meminta bantuan besar?',
    'Tradisi atau adat keluarga mana yang ingin dipertahankan dan mana yang tidak?',
  ]],
  ['Anak & Pengasuhan', [
    'Kita ingin punya berapa anak, dan kapan mulai program hamil?',
    'Bagaimana kita menyikapi bila diberi anak lebih lambat dari rencana? Ikhtiar apa yang siap ditempuh?',
    'Bagaimana pola asuh yang diinginkan: disiplin, hukuman, aturan gadget?',
    'Pendidikan anak: sekolah umum, sekolah Islam, pesantren, atau homeschooling?',
    'Siapa yang mengasuh sehari-hari: ibu sendiri, dititipkan keluarga, atau pengasuh?',
    'Nilai apa yang paling ingin kita wariskan kepada anak?',
    'Bagaimana sikap kita tentang ASI, imunisasi, dan pengobatan medis untuk anak?',
    'Bagaimana pandangan kita tentang program KB dan jarak kelahiran?',
  ]],
  ['Karier & Peran', [
    'Apakah istri tetap bekerja setelah menikah dan setelah punya anak?',
    'Bagaimana bila salah satu mendapat kesempatan kerja atau studi di luar kota atau luar negeri?',
    'Bagaimana pandangan kita tentang hubungan jarak jauh bila terpaksa?',
    'Bagaimana pembagian pekerjaan rumah: memasak, mencuci, membersihkan, mengurus anak?',
    'Seberapa banyak waktu kerja yang wajar agar waktu bersama keluarga tetap terjaga?',
    'Bagaimana kita menimbang usaha sampingan atau bisnis yang berisiko?',
    'Bagaimana kita memahami peran suami sebagai pemimpin dan istri sebagai mitra dalam keputusan besar?',
  ]],
  ['Ibadah & Spiritual', [
    'Bagaimana kebiasaan ibadah yang ingin dijaga bersama: salat berjamaah, tilawah, kajian?',
    'Siapa yang memimpin ibadah dan pembelajaran agama di rumah?',
    'Kapan rencana zakat, sedekah rutin, haji, dan umroh bersama?',
    'Bagaimana menyikapi perbedaan pemahaman, kelompok pengajian, atau mazhab di antara kita?',
    'Bagaimana kita mendidik anak dalam agama sejak dini?',
    'Bagaimana aturan pergaulan, batas interaksi dengan lawan jenis, dan menjaga aurat dalam keluarga?',
    'Kebiasaan ibadah apa yang ingin kita saling ingatkan, dan bagaimana cara mengingatkannya?',
  ]],
  ['Komunikasi & Konflik', [
    'Bagaimana cara terbaik menyampaikan ketidaksukaan kepada kita masing-masing?',
    'Saat marah, kita butuh waktu sendiri dulu atau langsung diselesaikan?',
    'Aturan main saat bertengkar: tidak mengungkit masa lalu, tidak berkata kasar, tidak pergi tanpa pamit?',
    'Siapa yang sebaiknya minta maaf lebih dulu, dan bagaimana cara berdamai?',
    'Bolehkah menceritakan masalah rumah tangga ke orang tua atau teman? Apa batasannya?',
    'Kapan kita sepakat mencari mediator atau konselor pernikahan?',
    'Apa bahasa cinta kita masing-masing, dan bagaimana kita ingin merasa dihargai?',
    'Seberapa sering kita ingin saling kabar saat sedang berjauhan?',
  ]],
  ['Hubungan Suami Istri', [
    'Apa harapan kita tentang kedekatan dan keintiman, dan bagaimana membicarakan kebutuhan masing-masing dengan nyaman?',
    'Bagaimana kita berbagi hasil pemeriksaan kesehatan pra-nikah dan hal yang perlu diketahui pasangan?',
    'Apa hal kecil yang membuat kita merasa dicintai dan dihargai?',
    'Seberapa sering kita ingin waktu berdua (kencan) di tengah kesibukan?',
    'Bagaimana batasan privasi: ponsel, media sosial, dan kata sandi?',
    'Bagaimana batasan pergaulan dengan lawan jenis, rekan kerja, dan mantan?',
  ]],
  ['Kesehatan & Gaya Hidup', [
    'Adakah riwayat penyakit atau kondisi kesehatan yang perlu diketahui pasangan?',
    'Bagaimana dengan BPJS, asuransi kesehatan, dan dana untuk biaya pengobatan?',
    'Bagaimana pola makan, olahraga, dan jam tidur yang ingin dijaga bersama?',
    'Adakah kebiasaan yang ingin diubah, misalnya merokok, begadang, atau jajan berlebihan?',
    'Kapan kita sepakat pergi ke psikolog atau konselor untuk kesehatan mental?',
    'Bagaimana kita saling merawat saat salah satu sakit?',
  ]],
  ['Sosial & Media Sosial', [
    'Seberapa sering kita bertemu teman atau komunitas, dan bagaimana mengatur waktunya?',
    'Bolehkah memposting foto pasangan atau anak di media sosial? Apa batasannya?',
    'Aturan memakai gadget di rumah dan saat makan bersama?',
    'Bagaimana kita menerima tamu dan menghadiri undangan atau hajatan?',
    'Kegiatan sosial atau komunitas apa yang ingin kita ikuti bersama?',
  ]],
  ['Waktu, Hobi & Liburan', [
    'Seberapa penting waktu pribadi (me time) bagi kita masing-masing?',
    'Berapa sering ingin liburan, ke mana, dan berapa anggarannya?',
    'Hobi apa yang butuh waktu atau biaya besar, dan bagaimana mengaturnya?',
    'Bagaimana kita ingin merayakan ulang tahun dan hari jadi?',
    'Seperti apa akhir pekan ideal kita berdua?',
  ]],
  ['Masa Lalu & Kepercayaan', [
    'Adakah hal dari masa lalu yang menurut kita perlu diketahui pasangan sebelum menikah?',
    'Kebiasaan atau sifat apa dari kita yang mungkin sulit diubah?',
    'Adakah ketakutan atau pengalaman berat yang ingin kita ceritakan agar pasangan bisa memahami?',
    'Apa arti kesetiaan bagi kita, dan apa batasannya?',
    'Bagaimana kita menyikapi bila salah satu berbuat salah atau menyakiti?',
  ]],
  ['Mimpi & Tujuan Hidup', [
    'Seperti apa gambaran rumah tangga kita 5 dan 10 tahun lagi?',
    'Apa tujuan besar yang ingin dicapai bersama: rumah, haji, usaha, pendidikan?',
    'Apa visi dan misi rumah tangga kita dalam beberapa kalimat?',
    'Apa hal yang paling ingin kita hindari dalam pernikahan?',
    'Apa hal yang tidak bisa ditawar (non-negotiable) bagi kita masing-masing?',
  ]],
  ['Pernikahan & Awal Rumah Tangga', [
    'Konsep dan anggaran resepsi: siapa menanggung apa, dan seberapa besar acara yang kita mau?',
    'Bagaimana kesepakatan soal mahar dan seserahan?',
    'Rencana bulan madu: kapan, ke mana, dan berapa anggarannya?',
    'Dokumen apa yang harus diurus setelah menikah: buku nikah, KK, BPJS, dan lainnya?',
    'Bagaimana pembagian tugas dan kebiasaan harian di bulan-bulan pertama rumah tangga?',
  ]],
]

export const defaultTopics = (): DeepTopic[] => BANK.flatMap(([cat, qs], ci) => qs.map((q, qi) => ({ id: `dt${ci}_${qi}`, cat, q })))

/** jawaban baru terbuka bila keduanya sudah menjawab */
export const bothAnswered = (t: DeepTopic) => !!t.a1?.trim() && !!t.a2?.trim()
export const isAgreed = (d: Decision) => d.agreedBy.includes('p1') && d.agreedBy.includes('p2')
/** perubahan untuk satu ketukan Setuju; disepakati bila kedua orang sudah setuju */
export const setuju = (d: Decision, who: Who, today: string): Partial<Decision> => {
  const agreedBy = d.agreedBy.includes(who) ? d.agreedBy : [...d.agreedBy, who]
  return { id: d.id, agreedBy, agreedAt: agreedBy.includes('p1') && agreedBy.includes('p2') ? today : undefined }
}
