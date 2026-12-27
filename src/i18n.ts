export type Locale = 'id' | 'en';

export interface FaqItem {
  q: string;
  a: string;
}

export interface HowToStep {
  title: string;
  body: string;
}

export interface Strings {
  locale: Locale;
  htmlLang: string;
  title: string;
  description: string;
  skipToContent: string;
  language: string;
  languageName: string;
  toggleTheme: string;
  madeBy: string;
  moreTools: string;
  brand: string;
  heroTitle: string;
  heroAccent: string;
  heroSubtitle: string;
  makerTitle: string;
  makerDescription: string;
  tabs: { draw: string; type: string; photo: string };
  modeLabel: string;
  padLabel: string;
  padHint: string;
  inkColor: string;
  colors: { black: string; blue: string; navy: string };
  customColor: string;
  penWidth: string;
  undo: string;
  clear: string;
  nameLabel: string;
  namePlaceholder: string;
  nameEmpty: string;
  fontLabel: string;
  sampleWord: string;
  photoTitle: string;
  photoDescription: string;
  choosePhoto: string;
  changePhoto: string;
  threshold: string;
  thresholdHint: string;
  inkMode: string;
  original: string;
  noInk: string;
  processing: string;
  photoError: string;
  result: string;
  resultHint: string;
  resultReady: string;
  noSignature: string;
  downloadPng: string;
  signDocument: string;
  copy: string;
  copyShort: string;
  copied: string;
  copyUnsupported: string;
  copyFailed: string;
  saveLocal: string;
  saveLocalHint: string;
  saved: string;
  useSaved: string;
  deleteSaved: string;
  savedDeleted: string;
  privacy: string;
  legal: string;
  docTitle: string;
  opening: string;
  pageOf: (page: number, total: number) => string;
  pageCount: (total: number) => string;
  addSignature: string;
  addText: string;
  addDate: string;
  addName: string;
  newSignature: string;
  signatures: string;
  textDefault: string;
  namePlaceholderDoc: string;
  everyPage: string;
  everyPageShort: string;
  deletePlacement: string;
  deselect: string;
  editText: string;
  placedEverywhere: (count: number) => string;
  download: string;
  downloadPdf: string;
  downloadAs: string;
  formats: { pdf: string; png: string; jpeg: string };
  exporting: string;
  exported: string;
  exportError: string;
  closeDocument: string;
  replaceFile: string;
  emptyPlacements: string;
  passwordError: string;
  readError: string;
  unsupportedError: string;
  tryAnother: string;
  restrictedTitle: string;
  restrictedBody: string;
  makeFirst: string;
  useThis: string;
  cancel: string;
  placementLabel: (kind: 'image' | 'text', page: number) => string;
  resizeHandle: string;
  placementRole: (kind: 'image' | 'text') => string;
  placementHelp: string;
  announcePlaced: (kind: 'image' | 'text', page: number) => string;
  announceDeleted: string;
  placeSignature: (label: string) => string;
  howTitle: string;
  howSteps: HowToStep[];
  faqTitle: string;
  faq: FaqItem[];
  footerTools: { label: string; href: string }[];
  fileLoadingHint: string;
  signaturePickerTitle: string;
  pickSignatureHint: string;
  loadedSignature: string;
  saving: string;
  documentPage: string;
  cannotOpenFile: string;
  chooseFile: string;
  editHint: string;
  rotate: string;
  zoomIn: string;
  zoomOut: string;
  closeToast: string;
  textPlaceholder: string;
  or: string;
  dateLabel: string;
  pageNavPrev: string;
  pageNavNext: string;
}

const idNum = new Intl.NumberFormat('id-ID').format;
const enNum = new Intl.NumberFormat('en-US').format;

const id: Strings = {
  locale: 'id',
  htmlLang: 'id-ID',
  title: 'Buat Tanda Tangan Online Gratis, Tempel ke PDF | Tandatangan',
  description:
    'Gambar, ketik, atau foto tanda tangan, lalu unduh PNG transparan atau tempel ke PDF dan foto dokumen. Gratis, tanpa akun, file tidak diunggah.',
  skipToContent: 'Langsung ke isi',
  language: 'Bahasa',
  languageName: 'Bahasa Indonesia',
  toggleTheme: 'Ganti mode gelap',
  madeBy: 'Dibuat oleh',
  moreTools: 'Alat lainnya',
  brand: 'Tandatangan',
  heroTitle: 'Buat tanda tangan online ',
  heroAccent: 'gratis',
  heroSubtitle:
    'Gambar, ketik, atau foto tanda tangan kamu — lalu unduh PNG transparan atau tempel langsung ke PDF dan foto dokumen. Tanpa akun, tanpa unggah.',
  makerTitle: 'Buat tanda tangan',
  makerDescription: 'Gambar, ketik, atau foto tanda tangan kamu.',
  tabs: { draw: 'Gambar', type: 'Ketik', photo: 'Foto' },
  modeLabel: 'Cara membuat tanda tangan',
  padLabel: 'Area tanda tangan. Gambar dengan jari, pena, atau mouse, atau pakai tab Ketik.',
  padHint: 'Tanda tangan di sini',
  inkColor: 'Warna tinta',
  colors: { black: 'Hitam', blue: 'Biru', navy: 'Biru tua' },
  customColor: 'Warna lain',
  penWidth: 'Tebal pena',
  undo: 'Urungkan',
  clear: 'Hapus',
  nameLabel: 'Nama kamu',
  namePlaceholder: 'Tulis nama',
  nameEmpty: 'Tulis nama dulu, tanda tangannya muncul di sini.',
  fontLabel: 'Gaya tulisan',
  sampleWord: 'Tandatangan',
  photoTitle: 'Foto tanda tangan di kertas',
  photoDescription:
    'Tanda tangan di kertas putih, lalu foto dari atas dengan cahaya terang. Latar kertasnya dibuang otomatis.',
  choosePhoto: 'Pilih foto',
  changePhoto: 'Ganti foto',
  threshold: 'Kepekaan',
  thresholdHint: 'Geser kalau ada bayangan yang ikut, atau tinta yang hilang.',
  inkMode: 'Warna',
  original: 'Asli',
  noInk:
    'Tidak ada tinta yang terlihat. Geser Kepekaan ke kanan, atau foto ulang dengan cahaya lebih terang.',
  processing: 'Memproses foto',
  photoError: 'Foto ini tidak bisa dibuka. Coba file JPG atau PNG lain.',
  result: 'Hasil',
  resultHint: 'Latar transparan',
  resultReady: 'Tanda tangan siap, latar transparan.',
  noSignature: 'Belum ada tanda tangan.',
  downloadPng: 'Unduh PNG',
  signDocument: 'Tanda tangani dokumen',
  copy: 'Salin gambar',
  copyShort: 'Salin',
  copied: 'Gambar disalin. Tempel di mana saja.',
  copyUnsupported: 'Browser ini belum bisa menyalin gambar. Pakai Unduh PNG saja.',
  copyFailed: 'Gambar gagal disalin. Coba lagi, atau pakai Unduh PNG.',
  saveLocal: 'Simpan di browser ini',
  saveLocalHint: 'Hanya di perangkat ini, paling banyak 3. Tidak dikirim ke mana pun.',
  saved: 'Tersimpan di browser ini',
  useSaved: 'Pakai tanda tangan tersimpan',
  deleteSaved: 'Hapus tanda tangan tersimpan',
  savedDeleted: 'Tanda tangan tersimpan dihapus',
  privacy: 'File kamu tidak diunggah ke mana pun. Semua diproses di perangkat ini.',
  legal: 'Ini gambar tanda tangan, bukan tanda tangan elektronik tersertifikasi.',
  docTitle: 'Tanda tangani dokumen',
  opening: 'Membuka dokumen',
  pageOf: (page, total) => `Halaman ${idNum(page)} dari ${idNum(total)}`,
  pageCount: (total) => (total === 1 ? '1 halaman' : `${idNum(total)} halaman`),
  addSignature: 'Tanda tangan',
  addText: 'Teks',
  addDate: 'Tanggal',
  addName: 'Nama',
  newSignature: 'Buat tanda tangan lain',
  signatures: 'Tanda tangan',
  textDefault: 'Teks',
  namePlaceholderDoc: 'Nama terang',
  everyPage: 'Tempel di semua halaman',
  everyPageShort: 'Semua halaman',
  deletePlacement: 'Hapus',
  deselect: 'Selesai',
  editText: 'Isi teks',
  placedEverywhere: (count) => `Ditempel di ${idNum(count)} halaman`,
  download: 'Unduh',
  downloadPdf: 'Unduh PDF',
  downloadAs: 'Unduh sebagai',
  formats: { pdf: 'PDF', png: 'PNG', jpeg: 'JPEG' },
  exporting: 'Menyiapkan file',
  exported: 'Selesai. Cek folder unduhan kamu.',
  exportError: 'File gagal dibuat. Coba lagi, atau hapus lalu tempel ulang tanda tangannya.',
  closeDocument: 'Tutup dokumen',
  replaceFile: 'Ganti file',
  emptyPlacements: 'Belum ada yang ditempel. Pilih Tanda tangan di atas.',
  passwordError:
    'PDF ini dikunci kata sandi. Buka kuncinya dulu (misalnya dengan mencetaknya ulang ke PDF), lalu coba lagi.',
  readError: 'File ini tidak bisa dibaca. Pastikan file PDF atau gambarnya utuh, lalu coba lagi.',
  unsupportedError: 'Format ini belum didukung. Pilih file PDF, JPG, PNG, atau WebP.',
  tryAnother: 'Pilih file lain',
  restrictedTitle: 'PDF ini dibatasi pemiliknya',
  restrictedBody:
    'Kamu tetap bisa menandatanganinya. Hasilnya disimpan sebagai gambar per halaman, jadi teksnya tidak bisa diseleksi lagi.',
  makeFirst: 'Buat tanda tangan dulu di atas.',
  useThis: 'Pakai tanda tangan ini',
  cancel: 'Batal',
  placementLabel: (kind, page) =>
    kind === 'image' ? `Tanda tangan di halaman ${idNum(page)}` : `Kotak teks di halaman ${idNum(page)}`,
  resizeHandle: 'Ubah ukuran',
  placementRole: (kind) => (kind === 'image' ? 'tanda tangan yang bisa digeser' : 'kotak teks yang bisa digeser'),
  placementHelp:
    'Enter untuk memilih. Tombol panah untuk menggeser, tahan Shift untuk langkah besar. Plus dan minus untuk mengubah ukuran. Delete untuk menghapus.',
  announcePlaced: (kind, page) => `${kind === 'image' ? 'Tanda tangan' : 'Kotak teks'} ditempel di halaman ${idNum(page)}`,
  announceDeleted: 'Dihapus',
  placeSignature: (label) => `Tempel tanda tangan ${label}`,
  howTitle: 'Cara pakai',
  howSteps: [
    {
      title: 'Buat tanda tangan',
      body: 'Gambar dengan jari atau mouse, ketik nama lalu pilih gaya tulisan, atau foto tanda tangan kamu di kertas. Latar belakangnya dibuang otomatis.',
    },
    {
      title: 'Unduh atau tempel',
      body: 'Unduh PNG transparan untuk Word, Google Docs, atau Canva. Atau buka PDF atau foto dokumen, lalu tempel tanda tangannya.',
    },
    {
      title: 'Atur, lalu unduh',
      body: 'Geser dan ubah ukurannya, tambah tanggal dan nama terang, paraf di setiap halaman, lalu unduh dokumen yang sudah ditandatangani.',
    },
  ],
  faqTitle: 'Pertanyaan umum',
  faq: [
    {
      q: 'Apakah dokumen saya diunggah ke server?',
      a: 'Tidak. Membuat tanda tangan, membuka PDF, menempel, sampai mengunduh, semuanya berjalan di browser di perangkat kamu. File tidak pernah dikirim ke mana pun, termasuk ke kami.',
    },
    {
      q: 'Apakah tanda tangan ini sah secara hukum?',
      a: 'Ini gambar tanda tangan, sama seperti tanda tangan yang dipindai lalu ditempel. Ini bukan tanda tangan elektronik tersertifikasi dari Penyelenggara Sertifikasi Elektronik (PSrE), dan alat ini tidak membuat meterai. Banyak pihak menerima dokumen seperti ini untuk keperluan sehari-hari. Kalau dokumen kamu mensyaratkan tanda tangan tersertifikasi atau e-Meterai, tanyakan dulu ke pihak yang meminta.',
    },
    {
      q: 'Lebih baik tinta biru atau hitam?',
      a: 'Dua-duanya umum. Banyak orang memilih biru supaya tanda tangan asli mudah dibedakan dari fotokopi. Kalau pihak yang meminta punya aturan, ikuti aturan itu. Kalau tidak, pilih warna yang mirip pulpen yang biasa kamu pakai.',
    },
    {
      q: 'Bisa paraf di setiap halaman?',
      a: 'Bisa. Tempel paraf di satu halaman, atur posisi dan ukurannya, lalu pilih Tempel di semua halaman. Setiap salinan tetap bisa digeser atau dihapus satu per satu.',
    },
    {
      q: 'Ada batas ukuran atau jumlah halaman PDF?',
      a: 'Tidak ada batas dari kami, karena file tidak diunggah. Batasnya memori perangkat kamu. Halaman baru dirender saat kamu menggulir, jadi PDF ratusan halaman tetap bisa dibuka, meski file yang sangat besar bisa terasa lambat di HP. PDF yang dikunci kata sandi perlu dibuka kuncinya dulu.',
    },
    {
      q: 'Bisa dipakai tanpa internet?',
      a: 'Setelah halaman terbuka, tidak ada yang dikirim ke server, jadi koneksi yang putus tidak menghapus pekerjaan kamu. Pembaca PDF dan font tulisan tangan baru diunduh saat pertama dipakai, jadi buka dokumen atau tab Ketik sekali selagi online.',
    },
    {
      q: 'Apakah tanda tangan saya disimpan?',
      a: 'Hanya kalau kamu menyalakan Simpan di browser ini. Tanda tangan disimpan di browser perangkat ini saja, paling banyak 3, dan bisa kamu hapus kapan saja. Kalau tidak dinyalakan, semuanya hilang saat halaman ditutup.',
    },
  ],
  footerTools: [
    { label: 'Timer', href: 'https://timer.zakiego.com/id' },
    { label: 'Stopwatch', href: 'https://stopwatch.zakiego.com/id' },
    { label: 'Jam', href: 'https://time.zakiego.com/id' },
    { label: 'Zona waktu', href: 'https://timezone.zakiego.com/id' },
    { label: 'Fokus', href: 'https://focus.zakiego.com/id' },
    { label: 'Blur', href: 'https://blur.zakiego.com' },
  ],
  fileLoadingHint: 'File kamu tidak diunggah ke mana pun. Semua diproses di perangkat ini.',
  signaturePickerTitle: 'Pilih tanda tangan',
  pickSignatureHint: 'Pilih tanda tangan untuk ditempel di halaman ini.',
  loadedSignature: 'Tanda tangan siap dipakai.',
  saving: 'Menyimpan…',
  documentPage: 'Halaman',
  cannotOpenFile: 'File ini tidak bisa dibuka.',
  chooseFile: 'Pilih file',
  editHint: 'Klik dua kali untuk mengubah teks.',
  rotate: 'Putar',
  zoomIn: 'Perbesar',
  zoomOut: 'Perkecil',
  closeToast: 'Tutup',
  textPlaceholder: 'Tulis teks',
  or: 'atau',
  dateLabel: 'Tanggal',
  pageNavPrev: 'Halaman sebelumnya',
  pageNavNext: 'Halaman berikutnya',
};

const en: Strings = {
  locale: 'en',
  htmlLang: 'en',
  title: 'Free Online Signature Maker, Sign PDFs | Tandatangan',
  description:
    'Draw, type or photograph your signature, then download a transparent PNG or place it on a PDF or a photo of a document. Free, no account, files are never uploaded.',
  skipToContent: 'Skip to content',
  language: 'Language',
  languageName: 'English',
  toggleTheme: 'Toggle dark mode',
  madeBy: 'Made by',
  moreTools: 'More tools',
  brand: 'Tandatangan',
  heroTitle: 'Make a signature ',
  heroAccent: 'for free',
  heroSubtitle:
    'Draw, type or photograph your signature — then download a transparent PNG or place it straight onto a PDF or a photo of a document. No account, no uploads.',
  makerTitle: 'Make your signature',
  makerDescription: 'Draw, type or photograph your signature.',
  tabs: { draw: 'Draw', type: 'Type', photo: 'Photo' },
  modeLabel: 'How to make your signature',
  padLabel: 'Signature area. Draw with a finger, pen or mouse, or use the Type tab.',
  padHint: 'Sign here',
  inkColor: 'Ink color',
  colors: { black: 'Black', blue: 'Blue', navy: 'Dark blue' },
  customColor: 'Custom color',
  penWidth: 'Pen width',
  undo: 'Undo',
  clear: 'Clear',
  nameLabel: 'Your name',
  namePlaceholder: 'Type your name',
  nameEmpty: 'Type your name and the signature shows up here.',
  fontLabel: 'Handwriting style',
  sampleWord: 'Tandatangan',
  photoTitle: 'Photograph your signature on paper',
  photoDescription:
    'Sign on white paper, then take the photo from straight above in good light. The paper background is removed for you.',
  choosePhoto: 'Choose photo',
  changePhoto: 'Change photo',
  threshold: 'Sensitivity',
  thresholdHint: 'Adjust if shadows come through or parts of the ink go missing.',
  inkMode: 'Color',
  original: 'Original',
  noInk: 'No ink found. Move Sensitivity to the right, or retake the photo in brighter light.',
  processing: 'Processing photo',
  photoError: "This photo can't be opened. Try another JPG or PNG file.",
  result: 'Result',
  resultHint: 'Transparent background',
  resultReady: 'Signature ready, transparent background.',
  noSignature: 'No signature yet.',
  downloadPng: 'Download PNG',
  signDocument: 'Sign a document',
  copy: 'Copy image',
  copyShort: 'Copy',
  copied: 'Image copied. Paste it anywhere.',
  copyUnsupported: "This browser can't copy images yet. Use Download PNG instead.",
  copyFailed: "The image couldn't be copied. Try again, or use Download PNG.",
  saveLocal: 'Save in this browser',
  saveLocalHint: 'Only on this device, three at most. Never sent anywhere.',
  saved: 'Saved in this browser',
  useSaved: 'Use saved signature',
  deleteSaved: 'Delete saved signature',
  savedDeleted: 'Saved signature deleted',
  privacy: 'Your files are never uploaded. Everything runs on this device.',
  legal: 'This is an image of a signature, not a certified electronic signature.',
  docTitle: 'Sign a document',
  opening: 'Opening document',
  pageOf: (page, total) => `Page ${enNum(page)} of ${enNum(total)}`,
  pageCount: (total) => (total === 1 ? '1 page' : `${enNum(total)} pages`),
  addSignature: 'Signature',
  addText: 'Text',
  addDate: 'Date',
  addName: 'Name',
  newSignature: 'Make another signature',
  signatures: 'Signatures',
  textDefault: 'Text',
  namePlaceholderDoc: 'Printed name',
  everyPage: 'Place on every page',
  everyPageShort: 'Every page',
  deletePlacement: 'Delete',
  deselect: 'Done',
  editText: 'Text',
  placedEverywhere: (count) => `Placed on ${enNum(count)} pages`,
  download: 'Download',
  downloadPdf: 'Download PDF',
  downloadAs: 'Download as',
  formats: { pdf: 'PDF', png: 'PNG', jpeg: 'JPEG' },
  exporting: 'Preparing file',
  exported: 'Done. Check your downloads folder.',
  exportError: "The file couldn't be created. Try again, or delete and place the signature again.",
  closeDocument: 'Close document',
  replaceFile: 'Change file',
  emptyPlacements: 'Nothing placed yet. Choose Signature above.',
  passwordError:
    'This PDF is password protected. Unlock it first (for example by printing it to a new PDF), then try again.',
  readError: "This file can't be read. Make sure the PDF or image isn't damaged, then try again.",
  unsupportedError: "This format isn't supported yet. Choose a PDF, JPG, PNG or WebP file.",
  tryAnother: 'Choose another file',
  restrictedTitle: 'This PDF has owner restrictions',
  restrictedBody:
    'You can still sign it. The result is saved as one image per page, so its text can no longer be selected.',
  makeFirst: 'Make your signature above first.',
  useThis: 'Use this signature',
  cancel: 'Cancel',
  placementLabel: (kind, page) =>
    kind === 'image' ? `Signature on page ${enNum(page)}` : `Text box on page ${enNum(page)}`,
  resizeHandle: 'Resize',
  placementRole: (kind) => (kind === 'image' ? 'movable signature' : 'movable text box'),
  placementHelp:
    'Press Enter to select. Arrow keys move it, hold Shift for bigger steps. Plus and minus resize it. Delete removes it.',
  announcePlaced: (kind, page) => `${kind === 'image' ? 'Signature' : 'Text box'} placed on page ${enNum(page)}`,
  announceDeleted: 'Deleted',
  placeSignature: (label) => `Place signature ${label}`,
  howTitle: 'How it works',
  howSteps: [
    {
      title: 'Make your signature',
      body: 'Draw it with a finger or mouse, type your name and pick a handwriting style, or photograph your signature on paper. The background is removed for you.',
    },
    {
      title: 'Download or place it',
      body: 'Download a transparent PNG for Word, Google Docs or Canva. Or open a PDF or a photo of a document and place the signature on it.',
    },
    {
      title: 'Adjust, then download',
      body: 'Move and resize it, add the date and your printed name, initial every page, then download the signed document.',
    },
  ],
  faqTitle: 'Common questions',
  faq: [
    {
      q: 'Are my documents uploaded to a server?',
      a: 'No. Making the signature, opening the PDF, placing it and downloading the result all happen in the browser on your device. Your files are never sent anywhere, including to us.',
    },
    {
      q: 'Is this signature legally valid?',
      a: 'This is an image of your signature, like a scanned signature pasted onto a page. It is not a certified electronic signature from a certification authority (in Indonesia, a PSrE), and this tool does not make stamps or e-Meterai. Many people accept documents signed this way for everyday paperwork. If yours requires a certified signature or an e-Meterai, check with whoever asked for it.',
    },
    {
      q: 'Should I sign in blue or black ink?',
      a: 'Both are common. Many people pick blue so an original is easy to tell apart from a photocopy. If whoever asked for the document has a rule, follow it. Otherwise, pick the color of the pen you usually use.',
    },
    {
      q: 'Can I initial every page?',
      a: 'Yes. Place your initials on one page, set the position and size, then choose Place on every page. Each copy can still be moved or deleted on its own.',
    },
    {
      q: 'Is there a PDF size or page limit?',
      a: "Not from us, since nothing is uploaded. The limit is your device's memory. Pages render as you scroll, so a PDF with hundreds of pages still opens, though a very large file can feel slow on a phone. Password-protected PDFs need to be unlocked first.",
    },
    {
      q: 'Does it work offline?',
      a: "Once the page is open, nothing is sent to a server, so a dropped connection won't lose your work. The PDF reader and the handwriting fonts download the first time you use them, so open a document or the Type tab once while you're online.",
    },
    {
      q: 'Is my signature saved?',
      a: 'Only if you turn on Save in this browser. Signatures are then kept in this browser on this device, three at most, and you can delete them any time. Otherwise everything is gone when you close the page.',
    },
  ],
  footerTools: [
    { label: 'Timer', href: 'https://timer.zakiego.com/en' },
    { label: 'Stopwatch', href: 'https://stopwatch.zakiego.com/en' },
    { label: 'Time', href: 'https://time.zakiego.com/en' },
    { label: 'Time zones', href: 'https://timezone.zakiego.com/en' },
    { label: 'Focus', href: 'https://focus.zakiego.com/en' },
    { label: 'Blur', href: 'https://blur.zakiego.com' },
  ],
  fileLoadingHint: 'Your files are never uploaded. Everything runs on this device.',
  signaturePickerTitle: 'Choose a signature',
  pickSignatureHint: 'Pick a signature to place on this page.',
  loadedSignature: 'Signature ready to use.',
  saving: 'Saving…',
  documentPage: 'Page',
  cannotOpenFile: "This file can't be opened.",
  chooseFile: 'Choose file',
  editHint: 'Double-click to edit the text.',
  rotate: 'Rotate',
  zoomIn: 'Zoom in',
  zoomOut: 'Zoom out',
  closeToast: 'Close',
  textPlaceholder: 'Write text',
  or: 'or',
  dateLabel: 'Date',
  pageNavPrev: 'Previous page',
  pageNavNext: 'Next page',
};

export const strings: Record<Locale, Strings> = { id, en };

export function detectLocale(): Locale {
  try {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('lang');
    if (q === 'en' || q === 'id') return q;
  } catch {}
  try {
    if (/^\/en(\/|$)/.test(window.location.pathname)) return 'en';
  } catch {}
  return 'id';
}
