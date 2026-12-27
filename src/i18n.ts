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
  brand: string;
  heroEyebrow: string;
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
  footerNote: string;
  backToTop: string;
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
  title: 'Tanda Tangan Online Gratis — Buat, Unduh, Tempel ke PDF',
  description:
    'Buat tanda tangan dengan menggambar, mengetik nama, atau memotret coretan di kertas. Unduh PNG transparan atau tempelkan langsung ke PDF dan foto dokumen. Gratis, tanpa akun, file tetap di perangkatmu.',
  skipToContent: 'Langsung ke isi',
  language: 'Bahasa',
  languageName: 'Bahasa Indonesia',
  toggleTheme: 'Ganti mode gelap',
  brand: 'Tanda Tangan Online',
  heroEyebrow: 'Gratis · Tanpa akun · File tetap di perangkatmu',
  heroTitle: 'Tanda tangan siap pakai untuk ',
  heroAccent: 'dokumen apa pun',
  heroSubtitle:
    'Gambar di kanvas, ketik namamu dengan gaya tulisan tangan, atau potret tanda tangan di kertas. Setelah itu unduh PNG transparan atau tempelkan ke PDF dan gambar.',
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
  sampleWord: 'Nama Kamu',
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
      title: 'Pilih cara membuatnya',
      body: 'Coret langsung di kanvas dengan jari atau mouse, ketik nama lalu pilih gaya tulisan, atau unggah foto tanda tangan di kertas. Latar foto dibersihkan otomatis.',
    },
    {
      title: 'Simpan atau tempel',
      body: 'Unduh PNG transparan untuk dokumen Word, slide, atau desain. Untuk PDF dan foto dokumen, buka langsung di editor di halaman ini lalu letakkan tanda tangannya.',
    },
    {
      title: 'Rapikan, lalu unduh',
      body: 'Atur posisi, ukuran, dan sudut tanda tangan, tambahkan nama terang atau tanggal, dan salin ke semua halaman bila perlu. Unduh hasilnya dalam format PDF atau gambar.',
    },
  ],
  faqTitle: 'Pertanyaan umum',
  faq: [
    {
      q: 'Apakah file saya dikirim ke server?',
      a: 'Tidak. Seluruh proses — membuat tanda tangan, membaca PDF, menempel, hingga mengunduh — berjalan di browser perangkatmu. Tidak ada file yang dikirim ke server kami atau pihak lain.',
    },
    {
      q: 'Apakah tanda tangan ini sah?',
      a: 'Alat ini menghasilkan gambar tanda tangan, bukan tanda tangan elektronik tersertifikasi. Fungsinya mirip memindai tanda tangan di kertas lalu menempelkannya ke dokumen. Untuk keperluan resmi yang mewajibkan tanda tangan tersertifikasi atau e-Meterai, ikuti ketentuan instansi yang meminta.',
    },
    {
      q: 'Sebaiknya pakai tinta hitam atau biru?',
      a: 'Keduanya lazim. Tinta biru memudahkan orang membedakan tanda tangan asli dari salinan fotokopi, sedangkan hitam terlihat seragam dengan teks cetak. Kalau tidak ada aturan khusus, pakai warna yang paling mirip dengan pulpenmu sehari-hari.',
    },
    {
      q: 'Bisakah saya membubuhkan paraf di tiap halaman?',
      a: 'Bisa. Letakkan paraf di satu halaman, atur ukuran dan posisinya, lalu pilih Tempel di semua halaman. Masing-masing salinan masih bisa digeser atau dihapus sendiri-sendiri.',
    },
    {
      q: 'Adakah batas ukuran atau jumlah halaman PDF?',
      a: 'Karena file tidak diunggah, batasnya ada pada memori perangkatmu. Halaman PDF ditampilkan saat diperlukan, jadi dokumen ratusan halaman biasanya tetap terbuka; hanya saja file berukuran sangat besar bisa terasa berat di ponsel. PDF yang terkunci kata sandi harus dibuka dulu.',
    },
    {
      q: 'Apakah bisa dipakai tanpa koneksi internet?',
      a: 'Setelah situs termuat, tidak ada data yang dikirim keluar sehingga koneksi yang terputus tidak menghapus pekerjaanmu. Pembaca PDF dan font tulisan tangan diunduh saat pertama kali dibutuhkan, jadi bukalah dokumen atau tab Ketik sekali ketika masih online.',
    },
    {
      q: 'Di mana tanda tangan saya disimpan?',
      a: 'Di memori browser, kecuali kamu mengaktifkan Simpan di browser ini. Dengan opsi itu, paling banyak tiga tanda tangan disimpan di perangkat ini dan bisa dihapus kapan saja. Tanpa opsi itu, semuanya hilang begitu halaman ditutup.',
    },
  ],
  footerNote: 'Tanda tangan online gratis. Semua diproses di browser perangkatmu — tanpa unggahan, tanpa akun.',
  backToTop: 'Kembali ke atas',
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
  title: 'Free Online Signature Maker — Draw, Type, Sign PDFs',
  description:
    'Create a signature by drawing, typing your name, or photographing ink on paper. Download a transparent PNG or place it straight onto a PDF or an image. Free, no account, and your files stay on your device.',
  skipToContent: 'Skip to content',
  language: 'Language',
  languageName: 'English',
  toggleTheme: 'Toggle dark mode',
  brand: 'Online Signature',
  heroEyebrow: 'Free · No account · Files stay on your device',
  heroTitle: 'A signature ready for ',
  heroAccent: 'any document',
  heroSubtitle:
    'Draw on the canvas, type your name in a handwriting style, or photograph a signature on paper. Then download a transparent PNG or place it on a PDF or image.',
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
  sampleWord: 'Your Name',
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
      title: 'Pick how to make it',
      body: 'Scribble straight onto the canvas with a finger or mouse, type your name and pick a handwriting style, or upload a photo of ink on paper. The photo background is cleaned up for you.',
    },
    {
      title: 'Save it or place it',
      body: 'Download a transparent PNG for Word, slides or design work. For PDFs and images of documents, open them in the editor on this page and drop the signature in.',
    },
    {
      title: 'Tidy up, then download',
      body: 'Set the position, size and angle, add your printed name or the date, and copy it to every page if you like. Then download the result as a PDF or image.',
    },
  ],
  faqTitle: 'Questions and answers',
  faq: [
    {
      q: 'Are my files sent to a server?',
      a: 'No. Everything — making the signature, reading the PDF, placing it and downloading — happens in your browser. No file is sent to our servers or anyone else\u2019s.',
    },
    {
      q: 'Is this signature legally valid?',
      a: 'This tool produces an image of a signature, not a certified electronic signature. It works like scanning ink from paper and pasting it onto a document. For official matters that require a certified signature or an e-Meterai, follow the rules of the organisation asking for it.',
    },
    {
      q: 'Should I use black or blue ink?',
      a: 'Both are common. Blue makes it easy to tell an original from a photocopy, while black blends in with printed text. If there is no particular rule, use whichever looks closest to the pen you reach for every day.',
    },
    {
      q: 'Can I add initials to every page?',
      a: 'Yes. Place your initials on one page, set the size and position, then choose Place on every page. Each copy can still be moved or deleted on its own.',
    },
    {
      q: 'Is there a size or page limit for PDFs?',
      a: 'Since nothing is uploaded, the only limit is your device\u2019s memory. PDF pages are drawn as needed, so a document with hundreds of pages usually still opens; only very large files can feel heavy on a phone. A PDF locked with a password has to be unlocked first.',
    },
    {
      q: 'Does it work without an internet connection?',
      a: 'Once the site has loaded, no data is sent out, so a dropped connection will not erase your work. The PDF reader and handwriting fonts are downloaded the first time they are needed, so open a document or the Type tab once while you are still online.',
    },
    {
      q: 'Where is my signature stored?',
      a: 'In browser memory, unless you turn on Save in this browser. With that option, up to three signatures are kept on this device and you can delete them at any time. Without it, everything is gone as soon as you close the page.',
    },
  ],
  footerNote: 'Free online signatures. Everything runs in your browser — no uploads, no account.',
  backToTop: 'Back to top',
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
