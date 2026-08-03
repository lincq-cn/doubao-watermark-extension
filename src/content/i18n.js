// 🌐 国际化：语言偏好持久化 + 多语言文案字典
// 默认跟随浏览器语言，也可在面板「设置」里手动固定某一种语言。

const STORAGE_KEY = 'wm_lang';
const FALLBACK_LANG = 'en';

/** 支持的语言选项；native 是该语言的自称，hint 是辅助英文名 */
export const LANGUAGES = [
  { code: 'auto', native: '', hint: '' },
  { code: 'en', native: 'English', hint: 'English' },
  { code: 'en-GB', native: 'English (UK)', hint: 'English (UK)' },
  { code: 'ar', native: 'العربية', hint: 'Arabic' },
  { code: 'de', native: 'Deutsch', hint: 'German' },
  { code: 'es', native: 'Español', hint: 'Spanish' },
  { code: 'es-ES', native: 'Español (España)', hint: 'Spanish (Spain)' },
  { code: 'fil', native: 'Filipino', hint: 'Filipino' },
  { code: 'fr', native: 'Français', hint: 'French' },
  { code: 'id', native: 'Bahasa Indonesia', hint: 'Indonesian' },
  { code: 'it', native: 'Italiano', hint: 'Italian' },
  { code: 'ja', native: '日本語', hint: 'Japanese' },
  { code: 'ko', native: '한국어', hint: 'Korean' },
  { code: 'ms', native: 'Bahasa Melayu', hint: 'Malay' },
  { code: 'pt', native: 'Português', hint: 'Portuguese' },
  { code: 'ru', native: 'Русский', hint: 'Russian' },
  { code: 'th', native: 'แบบไทย', hint: 'Thai' },
  { code: 'uz', native: 'Oʻzbek', hint: 'Uzbek' },
  { code: 'vi', native: 'Tiếng Việt', hint: 'Vietnamese' },
  { code: 'zh-CN', native: '中文（简体）', hint: 'Chinese (Simplified)' },
  { code: 'zh-TW', native: '中文 (繁體)', hint: 'Chinese (Traditional)' }
];

/** 多语言文案字典：语言码 → 文案键 → 文本。 */
const MESSAGES = {
  en: {
    panelTitle: 'Media',
    countLabel: 'Items',
    collapseTitle: 'Collapse / Expand',
    statusResolving: 'Fetching videos…',
    emptyWelcome: 'Media will appear here after you open images or play videos',
    emptyResolving: 'Resolving video sources, please wait',
    emptyEmpty: 'Try opening an image or playing a video, then check here',
    tagImage: 'Image',
    tagVideo: 'Video',
    downloadTitle: 'Download',
    loadFailed: 'Load failed',
    selected: '{count} selected',
    selectAll: 'Select all',
    cancel: 'Cancel',
    confirm: 'Download',
    downloadAll: 'Download all',
    selectMode: 'Select to download',
    lightboxLoadingImage: 'Loading image…',
    lightboxLoadingVideo: 'Loading video…',
    lightboxLoadFailed: 'Failed to load, please retry',
    lightboxDownload: 'Download',
    toastStarted: 'Watermark-free interception started',
    settingsTitle: 'Settings',
    settingsLanguage: 'Language',
    followBrowser: 'Follow browser language',
    settingsOpen: 'Settings',
    close: 'Close',
    panelAria: 'Watermark-free media panel'
  },
  'en-GB': {
    panelTitle: 'Media',
    countLabel: 'Items',
    collapseTitle: 'Collapse / Expand',
    statusResolving: 'Fetching videos…',
    emptyWelcome: 'Media will appear here after you open images or play videos',
    emptyResolving: 'Resolving video sources, please wait',
    emptyEmpty: 'Try opening an image or playing a video, then check here',
    tagImage: 'Image',
    tagVideo: 'Video',
    downloadTitle: 'Download',
    loadFailed: 'Load failed',
    selected: '{count} selected',
    selectAll: 'Select all',
    cancel: 'Cancel',
    confirm: 'Download',
    downloadAll: 'Download all',
    selectMode: 'Select to download',
    lightboxLoadingImage: 'Loading image…',
    lightboxLoadingVideo: 'Loading video…',
    lightboxLoadFailed: 'Failed to load, please retry',
    lightboxDownload: 'Download',
    toastStarted: 'Watermark-free interception started',
    settingsTitle: 'Settings',
    settingsLanguage: 'Language',
    followBrowser: 'Follow browser language',
    settingsOpen: 'Settings',
    close: 'Close',
    panelAria: 'Watermark-free media panel'
  },
  ar: {
    panelTitle: 'الوسائط',
    countLabel: 'العناصر',
    collapseTitle: 'طي / توسيع',
    statusResolving: 'جارٍ جلب مقاطع الفيديو…',
    emptyWelcome: 'ستظهر الوسائط هنا بعد فتح الصور أو تشغيل مقاطع الفيديو',
    emptyResolving: 'جارٍ تحليل مصادر الفيديو، يرجى الانتظار',
    emptyEmpty: 'جرّب فتح صورة أو تشغيل فيديو ثم تفقد هنا',
    tagImage: 'صورة',
    tagVideo: 'فيديو',
    downloadTitle: 'تنزيل',
    loadFailed: 'فشل التحميل',
    selected: 'تم تحديد {count}',
    selectAll: 'تحديد الكل',
    cancel: 'إلغاء',
    confirm: 'تنزيل',
    downloadAll: 'تنزيل الكل',
    selectMode: 'تحديد للتنزيل',
    lightboxLoadingImage: 'جارٍ تحميل الصورة…',
    lightboxLoadingVideo: 'جارٍ تحميل الفيديو…',
    lightboxLoadFailed: 'فشل التحميل، يرجى المحاولة مرة أخرى',
    lightboxDownload: 'تنزيل',
    toastStarted: 'تم تفعيل الحظر بدون علامة مائية',
    settingsTitle: 'الإعدادات',
    settingsLanguage: 'اللغة',
    followBrowser: 'اتباع لغة المتصفح',
    settingsOpen: 'الإعدادات',
    close: 'إغلاق',
    panelAria: 'لوحة الوسائط بدون علامة مائية'
  },
  de: {
    panelTitle: 'Medien',
    countLabel: 'Elemente',
    collapseTitle: 'Einklappen / Aufklappen',
    statusResolving: 'Videos werden geladen…',
    emptyWelcome:
      'Medien erscheinen hier, nachdem Sie Bilder öffnen oder Videos abspielen',
    emptyResolving: 'Videoquellen werden aufgelöst, bitte warten',
    emptyEmpty:
      'Öffnen Sie ein Bild oder spielen Sie ein Video ab und schauen Sie dann hier',
    tagImage: 'Bild',
    tagVideo: 'Video',
    downloadTitle: 'Herunterladen',
    loadFailed: 'Laden fehlgeschlagen',
    selected: '{count} ausgewählt',
    selectAll: 'Alle auswählen',
    cancel: 'Abbrechen',
    confirm: 'Herunterladen',
    downloadAll: 'Alle herunterladen',
    selectMode: 'Einzeln auswählen',
    lightboxLoadingImage: 'Bild wird geladen…',
    lightboxLoadingVideo: 'Video wird geladen…',
    lightboxLoadFailed: 'Laden fehlgeschlagen, bitte erneut versuchen',
    lightboxDownload: 'Herunterladen',
    toastStarted: 'Wasserzeichenfreie Erfassung gestartet',
    settingsTitle: 'Einstellungen',
    settingsLanguage: 'Sprache',
    followBrowser: 'Browsersprache folgen',
    settingsOpen: 'Einstellungen',
    close: 'Schließen',
    panelAria: 'Wasserzeichenfreies Medienpanel'
  },
  es: {
    panelTitle: 'Medios',
    countLabel: 'Elementos',
    collapseTitle: 'Contraer / Expandir',
    statusResolving: 'Obteniendo videos…',
    emptyWelcome:
      'Los medios aparecerán aquí después de abrir imágenes o reproducir videos',
    emptyResolving: 'Resolviendo fuentes de video, espere',
    emptyEmpty:
      'Pruebe abrir una imagen o reproducir un video y luego revise aquí',
    tagImage: 'Imagen',
    tagVideo: 'Video',
    downloadTitle: 'Descargar',
    loadFailed: 'Error al cargar',
    selected: '{count} seleccionados',
    selectAll: 'Seleccionar todo',
    cancel: 'Cancelar',
    confirm: 'Descargar',
    downloadAll: 'Descargar todo',
    selectMode: 'Seleccionar',
    lightboxLoadingImage: 'Cargando imagen…',
    lightboxLoadingVideo: 'Cargando video…',
    lightboxLoadFailed: 'Error al cargar, intente de nuevo',
    lightboxDownload: 'Descargar',
    toastStarted: 'Intercepción sin marca de agua iniciada',
    settingsTitle: 'Ajustes',
    settingsLanguage: 'Idioma',
    followBrowser: 'Seguir idioma del navegador',
    settingsOpen: 'Ajustes',
    close: 'Cerrar',
    panelAria: 'Panel de medios sin marca de agua'
  },
  'es-ES': {
    panelTitle: 'Medios',
    countLabel: 'Elementos',
    collapseTitle: 'Contraer / Expandir',
    statusResolving: 'Obteniendo videos…',
    emptyWelcome:
      'Los medios aparecerán aquí después de abrir imágenes o reproducir videos',
    emptyResolving: 'Resolviendo fuentes de video, espere',
    emptyEmpty:
      'Pruebe abrir una imagen o reproducir un video, luego revise aquí',
    tagImage: 'Imagen',
    tagVideo: 'Video',
    downloadTitle: 'Descargar',
    loadFailed: 'Error al cargar',
    selected: '{count} seleccionados',
    selectAll: 'Seleccionar todo',
    cancel: 'Cancelar',
    confirm: 'Descargar',
    downloadAll: 'Descargar todo',
    selectMode: 'Seleccionar',
    lightboxLoadingImage: 'Cargando imagen…',
    lightboxLoadingVideo: 'Cargando video…',
    lightboxLoadFailed: 'Error al cargar, intente de nuevo',
    lightboxDownload: 'Descargar',
    toastStarted: 'Intercepción sin marca de agua iniciada',
    settingsTitle: 'Ajustes',
    settingsLanguage: 'Idioma',
    followBrowser: 'Seguir el idioma del navegador',
    settingsOpen: 'Ajustes',
    close: 'Cerrar',
    panelAria: 'Panel de medios sin marca de agua'
  },
  fil: {
    panelTitle: 'Media',
    countLabel: 'Mga item',
    collapseTitle: 'I-collapse / I-expand',
    statusResolving: 'Kinukuha ang mga video…',
    emptyWelcome:
      'Lalabas dito ang media pagkatapos mong buksan ang mga larawan o mag-play ng mga video',
    emptyResolving: 'Sinisiyasat ang mga source ng video, mangyaring maghintay',
    emptyEmpty:
      'Subukang magbukas ng larawan o mag-play ng video, pagkatapos tingnan dito',
    tagImage: 'Larawan',
    tagVideo: 'Video',
    downloadTitle: 'I-download',
    loadFailed: 'Nabigong mag-load',
    selected: '{count} ang napili',
    selectAll: 'Piliin lahat',
    cancel: 'Kanselahin',
    confirm: 'I-download',
    downloadAll: 'I-download ang lahat',
    selectMode: 'Pumili at i-download',
    lightboxLoadingImage: 'Niloload ang larawan…',
    lightboxLoadingVideo: 'Niloload ang video…',
    lightboxLoadFailed: 'Nabigong mag-load, subukan muli',
    lightboxDownload: 'I-download',
    toastStarted: 'Nagsimula ang watermark-free interception',
    settingsTitle: 'Mga Setting',
    settingsLanguage: 'Wika',
    followBrowser: 'Sundin ang wika ng browser',
    settingsOpen: 'Mga Setting',
    close: 'Isara',
    panelAria: 'Watermark-free media panel'
  },
  fr: {
    panelTitle: 'Médias',
    countLabel: 'Éléments',
    collapseTitle: 'Réduire / Développer',
    statusResolving: 'Récupération des vidéos…',
    emptyWelcome:
      'Les médias apparaîtront ici après avoir ouvert des images ou lu des vidéos',
    emptyResolving: 'Résolution des sources vidéo, veuillez patienter',
    emptyEmpty:
      'Essayez d’ouvrir une image ou de lire une vidéo, puis vérifiez ici',
    tagImage: 'Image',
    tagVideo: 'Vidéo',
    downloadTitle: 'Télécharger',
    loadFailed: 'Échec du chargement',
    selected: '{count} sélectionnés',
    selectAll: 'Tout sélectionner',
    cancel: 'Annuler',
    confirm: 'Télécharger',
    downloadAll: 'Tout télécharger',
    selectMode: 'Sélectionner',
    lightboxLoadingImage: 'Chargement de l’image…',
    lightboxLoadingVideo: 'Chargement de la vidéo…',
    lightboxLoadFailed: 'Échec du chargement, veuillez réessayer',
    lightboxDownload: 'Télécharger',
    toastStarted: 'Interception sans filigrane démarrée',
    settingsTitle: 'Paramètres',
    settingsLanguage: 'Langue',
    followBrowser: 'Suivre la langue du navigateur',
    settingsOpen: 'Paramètres',
    close: 'Fermer',
    panelAria: 'Panneau de médias sans filigrane'
  },
  id: {
    panelTitle: 'Media',
    countLabel: 'Item',
    collapseTitle: 'Tutup / Buka',
    statusResolving: 'Mengambil video…',
    emptyWelcome:
      'Media akan muncul di sini setelah Anda membuka gambar atau memutar video',
    emptyResolving: 'Menyelesaikan sumber video, harap tunggu',
    emptyEmpty: 'Coba buka gambar atau putar video, lalu periksa di sini',
    tagImage: 'Gambar',
    tagVideo: 'Video',
    downloadTitle: 'Unduh',
    loadFailed: 'Gagal memuat',
    selected: '{count} dipilih',
    selectAll: 'Pilih semua',
    cancel: 'Batal',
    confirm: 'Unduh',
    downloadAll: 'Unduh semua',
    selectMode: 'Pilih untuk unduh',
    lightboxLoadingImage: 'Memuat gambar…',
    lightboxLoadingVideo: 'Memuat video…',
    lightboxLoadFailed: 'Gagal memuat, silakan coba lagi',
    lightboxDownload: 'Unduh',
    toastStarted: 'Intersepsi tanpa watermark dimulai',
    settingsTitle: 'Pengaturan',
    settingsLanguage: 'Bahasa',
    followBrowser: 'Ikuti bahasa browser',
    settingsOpen: 'Pengaturan',
    close: 'Tutup',
    panelAria: 'Panel media tanpa watermark'
  },
  it: {
    panelTitle: 'Media',
    countLabel: 'Elementi',
    collapseTitle: 'Comprimi / Espandi',
    statusResolving: 'Recupero video…',
    emptyWelcome:
      'I media appariranno qui dopo aver aperto immagini o riprodotto video',
    emptyResolving: 'Risoluzione delle sorgenti video, attendere',
    emptyEmpty:
      'Prova ad aprire un’immagine o riprodurre un video, poi controlla qui',
    tagImage: 'Immagine',
    tagVideo: 'Video',
    downloadTitle: 'Scarica',
    loadFailed: 'Caricamento non riuscito',
    selected: '{count} selezionati',
    selectAll: 'Seleziona tutto',
    cancel: 'Annulla',
    confirm: 'Scarica',
    downloadAll: 'Scarica tutto',
    selectMode: 'Seleziona',
    lightboxLoadingImage: 'Caricamento immagine…',
    lightboxLoadingVideo: 'Caricamento video…',
    lightboxLoadFailed: 'Caricamento non riuscito, riprova',
    lightboxDownload: 'Scarica',
    toastStarted: 'Intercettazione senza filigrana avviata',
    settingsTitle: 'Impostazioni',
    settingsLanguage: 'Lingua',
    followBrowser: 'Segui la lingua del browser',
    settingsOpen: 'Impostazioni',
    close: 'Chiudi',
    panelAria: 'Pannello media senza filigrana'
  },
  ja: {
    panelTitle: 'メディア',
    countLabel: 'アイテム',
    collapseTitle: '折りたたみ / 展開',
    statusResolving: '動画を取得中…',
    emptyWelcome: '画像を開くか動画を再生すると、ここに素材が表示されます',
    emptyResolving: '動画ソースを解析中です。お待ちください',
    emptyEmpty: '画像を開くか動画を再生してから、ここを確認してください',
    tagImage: '画像',
    tagVideo: '動画',
    downloadTitle: 'ダウンロード',
    loadFailed: '読み込みに失敗しました',
    selected: '{count} 件選択中',
    selectAll: 'すべて選択',
    cancel: 'キャンセル',
    confirm: 'ダウンロード',
    downloadAll: 'すべてダウンロード',
    selectMode: '選択してダウンロード',
    lightboxLoadingImage: '画像を読み込み中…',
    lightboxLoadingVideo: '動画を読み込み中…',
    lightboxLoadFailed: '読み込みに失敗しました。もう一度お試しください',
    lightboxDownload: 'ダウンロード',
    toastStarted: '透かしなし取得が開始されました',
    settingsTitle: '設定',
    settingsLanguage: '言語',
    followBrowser: 'ブラウザの言語に従う',
    settingsOpen: '設定',
    close: '閉じる',
    panelAria: '透かしなしメディアパネル'
  },
  ko: {
    panelTitle: '미디어',
    countLabel: '항목',
    collapseTitle: '접기 / 펼치기',
    statusResolving: '동영상 가져오는 중…',
    emptyWelcome:
      '이미지를 열거나 동영상을 재생하면 여기에 미디어가 표시됩니다',
    emptyResolving: '동영상 소스를 확인하는 중입니다. 잠시 기다려 주세요',
    emptyEmpty: '이미지를 열거나 동영상을 재생한 후 여기에서 확인하세요',
    tagImage: '이미지',
    tagVideo: '동영상',
    downloadTitle: '다운로드',
    loadFailed: '불러오기 실패',
    selected: '{count}개 선택됨',
    selectAll: '전체 선택',
    cancel: '취소',
    confirm: '다운로드',
    downloadAll: '모두 다운로드',
    selectMode: '선택하여 다운로드',
    lightboxLoadingImage: '이미지 불러오는 중…',
    lightboxLoadingVideo: '동영상 불러오는 중…',
    lightboxLoadFailed: '불러오지 못했습니다. 다시 시도해 주세요',
    lightboxDownload: '다운로드',
    toastStarted: '워터마크 없는 가로채기가 시작되었습니다',
    settingsTitle: '설정',
    settingsLanguage: '언어',
    followBrowser: '브라우저 언어 따르기',
    settingsOpen: '설정',
    close: '닫기',
    panelAria: '워터마크 없는 미디어 패널'
  },
  ms: {
    panelTitle: 'Media',
    countLabel: 'Item',
    collapseTitle: 'Tutup / Kembangkan',
    statusResolving: 'Mendapatkan video…',
    emptyWelcome:
      'Media akan muncul di sini selepas anda membuka imej atau memainkan video',
    emptyResolving: 'Menyelesaikan sumber video, sila tunggu',
    emptyEmpty: 'Cuba buka imej atau mainkan video, kemudian semak di sini',
    tagImage: 'Imej',
    tagVideo: 'Video',
    downloadTitle: 'Muat turun',
    loadFailed: 'Gagal memuatkan',
    selected: '{count} dipilih',
    selectAll: 'Pilih semua',
    cancel: 'Batal',
    confirm: 'Muat turun',
    downloadAll: 'Muat turun semua',
    selectMode: 'Pilih dan muat turun',
    lightboxLoadingImage: 'Memuatkan imej…',
    lightboxLoadingVideo: 'Memuatkan video…',
    lightboxLoadFailed: 'Gagal memuatkan, sila cuba lagi',
    lightboxDownload: 'Muat turun',
    toastStarted: 'Pemintasan tanpa tanda air dimulakan',
    settingsTitle: 'Tetapan',
    settingsLanguage: 'Bahasa',
    followBrowser: 'Ikut bahasa pelayar',
    settingsOpen: 'Tetapan',
    close: 'Tutup',
    panelAria: 'Panel media tanpa tanda air'
  },
  pt: {
    panelTitle: 'Mídia',
    countLabel: 'Itens',
    collapseTitle: 'Recolher / Expandir',
    statusResolving: 'Obtendo vídeos…',
    emptyWelcome:
      'A mídia aparecerá aqui depois que você abrir imagens ou reproduzir vídeos',
    emptyResolving: 'Resolvendo fontes de vídeo, aguarde',
    emptyEmpty:
      'Tente abrir uma imagem ou reproduzir um vídeo e verifique aqui',
    tagImage: 'Imagem',
    tagVideo: 'Vídeo',
    downloadTitle: 'Baixar',
    loadFailed: 'Falha ao carregar',
    selected: '{count} selecionados',
    selectAll: 'Selecionar tudo',
    cancel: 'Cancelar',
    confirm: 'Baixar',
    downloadAll: 'Baixar tudo',
    selectMode: 'Selecionar',
    lightboxLoadingImage: 'Carregando imagem…',
    lightboxLoadingVideo: 'Carregando vídeo…',
    lightboxLoadFailed: 'Falha ao carregar, tente novamente',
    lightboxDownload: 'Baixar',
    toastStarted: 'Intercepção sem marca d’água iniciada',
    settingsTitle: 'Configurações',
    settingsLanguage: 'Idioma',
    followBrowser: 'Seguir idioma do navegador',
    settingsOpen: 'Configurações',
    close: 'Fechar',
    panelAria: 'Painel de mídia sem marca d’água'
  },
  ru: {
    panelTitle: 'Медиа',
    countLabel: 'Элементы',
    collapseTitle: 'Свернуть / Развернуть',
    statusResolving: 'Получение видео…',
    emptyWelcome:
      'Медиа появятся здесь после открытия изображений или воспроизведения видео',
    emptyResolving: 'Определение источников видео, подождите',
    emptyEmpty:
      'Попробуйте открыть изображение или воспроизвести видео, затем проверьте здесь',
    tagImage: 'Изображение',
    tagVideo: 'Видео',
    downloadTitle: 'Скачать',
    loadFailed: 'Ошибка загрузки',
    selected: 'Выбрано: {count}',
    selectAll: 'Выбрать все',
    cancel: 'Отмена',
    confirm: 'Скачать',
    downloadAll: 'Скачать все',
    selectMode: 'Выбрать',
    lightboxLoadingImage: 'Загрузка изображения…',
    lightboxLoadingVideo: 'Загрузка видео…',
    lightboxLoadFailed: 'Ошибка загрузки, повторите попытку',
    lightboxDownload: 'Скачать',
    toastStarted: 'Перехват без водяного знака запущен',
    settingsTitle: 'Настройки',
    settingsLanguage: 'Язык',
    followBrowser: 'Следовать языку браузера',
    settingsOpen: 'Настройки',
    close: 'Закрыть',
    panelAria: 'Панель медиа без водяного знака'
  },
  th: {
    panelTitle: 'มีเดีย',
    countLabel: 'รายการ',
    collapseTitle: 'ย่อ / ขยาย',
    statusResolving: 'กำลังดึงวิดีโอ…',
    emptyWelcome: 'มีเดียจะปรากฏที่นี่หลังจากคุณเปิดรูปภาพหรือเล่นวิดีโอ',
    emptyResolving: 'กำลังวิเคราะห์แหล่งวิดีโอ โปรดรอ',
    emptyEmpty: 'ลองเปิดรูปภาพหรือเล่นวิดีโอ แล้วมาตรวจสอบที่นี่',
    tagImage: 'รูปภาพ',
    tagVideo: 'วิดีโอ',
    downloadTitle: 'ดาวน์โหลด',
    loadFailed: 'โหลดไม่สำเร็จ',
    selected: 'เลือกแล้ว {count} รายการ',
    selectAll: 'เลือกทั้งหมด',
    cancel: 'ยกเลิก',
    confirm: 'ดาวน์โหลด',
    downloadAll: 'ดาวน์โหลดทั้งหมด',
    selectMode: 'เลือกเพื่อดาวน์โหลด',
    lightboxLoadingImage: 'กำลังโหลดรูปภาพ…',
    lightboxLoadingVideo: 'กำลังโหลดวิดีโอ…',
    lightboxLoadFailed: 'โหลดไม่สำเร็จ โปรดลองอีกครั้ง',
    lightboxDownload: 'ดาวน์โหลด',
    toastStarted: 'เริ่มการดักจับแบบไม่มีลายน้ำแล้ว',
    settingsTitle: 'การตั้งค่า',
    settingsLanguage: 'ภาษา',
    followBrowser: 'ใช้ภาษาตามเบราว์เซอร์',
    settingsOpen: 'การตั้งค่า',
    close: 'ปิด',
    panelAria: 'แผงมีเดียแบบไม่มีลายน้ำ'
  },
  uz: {
    panelTitle: 'Media',
    countLabel: 'Elementlar',
    collapseTitle: 'Yig‘ish / Kengaytirish',
    statusResolving: 'Videolar olinmoqda…',
    emptyWelcome:
      'Rasm ochganingizdan yoki video o‘ynatganingizdan so‘ng media shu yerda paydo bo‘ladi',
    emptyResolving: 'Video manbalari aniqlanmoqda, biroz kuting',
    emptyEmpty: 'Rasm oching yoki video o‘ynating, so‘ng shu yerni tekshiring',
    tagImage: 'Rasm',
    tagVideo: 'Video',
    downloadTitle: 'Yuklab olish',
    loadFailed: 'Yuklash amalga oshmadi',
    selected: '{count} ta tanlandi',
    selectAll: 'Hammasini tanlash',
    cancel: 'Bekor qilish',
    confirm: 'Yuklab olish',
    downloadAll: 'Barchasini yuklash',
    selectMode: 'Tanlab yuklab olish',
    lightboxLoadingImage: 'Rasm yuklanmoqda…',
    lightboxLoadingVideo: 'Video yuklanmoqda…',
    lightboxLoadFailed: 'Yuklash amalga oshmadi, qayta urinib ko‘ring',
    lightboxDownload: 'Yuklab olish',
    toastStarted: 'Suv belgisisiz yuklab olish boshlangan',
    settingsTitle: 'Sozlamalar',
    settingsLanguage: 'Til',
    followBrowser: 'Brauzer tiliga moslashuv',
    settingsOpen: 'Sozlamalar',
    close: 'Yopish',
    panelAria: 'Suv belgisisiz media paneli'
  },
  vi: {
    panelTitle: 'Phương tiện',
    countLabel: 'Mục',
    collapseTitle: 'Thu gọn / Mở rộng',
    statusResolving: 'Đang lấy video…',
    emptyWelcome:
      'Phương tiện sẽ xuất hiện ở đây sau khi bạn mở ảnh hoặc phát video',
    emptyResolving: 'Đang phân tích nguồn video, vui lòng chờ',
    emptyEmpty: 'Hãy thử mở ảnh hoặc phát video, sau đó kiểm tra tại đây',
    tagImage: 'Ảnh',
    tagVideo: 'Video',
    downloadTitle: 'Tải xuống',
    loadFailed: 'Tải không thành công',
    selected: 'Đã chọn {count} mục',
    selectAll: 'Chọn tất cả',
    cancel: 'Hủy',
    confirm: 'Tải xuống',
    downloadAll: 'Tải xuống tất cả',
    selectMode: 'Chọn để tải xuống',
    lightboxLoadingImage: 'Đang tải ảnh…',
    lightboxLoadingVideo: 'Đang tải video…',
    lightboxLoadFailed: 'Tải không thành công, vui lòng thử lại',
    lightboxDownload: 'Tải xuống',
    toastStarted: 'Đã bắt đầu chặn xử lý không có hình mờ',
    settingsTitle: 'Cài đặt',
    settingsLanguage: 'Ngôn ngữ',
    followBrowser: 'Theo ngôn ngữ trình duyệt',
    settingsOpen: 'Cài đặt',
    close: 'Đóng',
    panelAria: 'Bảng phương tiện không có hình mờ'
  },
  'zh-CN': {
    panelTitle: '无水印素材',
    countLabel: '素材数',
    collapseTitle: '收起/展开',
    statusResolving: '正在获取豆包无水印视频…',
    emptyWelcome: '打开图片或播放视频后，素材会自动出现在这里',
    emptyResolving: '正在解析视频源，请稍等',
    emptyEmpty: '试试打开图片或播放视频后再看这里',
    tagImage: '图片',
    tagVideo: '视频',
    downloadTitle: '下载',
    loadFailed: '加载失败',
    selected: '已选 {count} 项',
    selectAll: '全选',
    cancel: '取消',
    confirm: '下载',
    downloadAll: '全部下载',
    selectMode: '勾选下载',
    lightboxDownload: '下载',
    lightboxLoadingImage: '图片加载中…',
    lightboxLoadingVideo: '视频加载中…',
    lightboxLoadFailed: '加载失败，请重试',
    toastStarted: '豆包无水印拦截已启动',
    settingsTitle: '设置',
    settingsLanguage: '语言',
    followBrowser: '跟随浏览器语言',
    settingsOpen: '设置',
    close: '关闭',
    panelAria: '无水印资源面板'
  },
  'zh-TW': {
    panelTitle: '無浮水印素材',
    countLabel: '素材數',
    collapseTitle: '收起/展開',
    statusResolving: '正在取得豆包無浮水印影片…',
    emptyWelcome: '開啟圖片或播放影片後，素材會自動出現在這裡',
    emptyResolving: '正在解析影片來源，請稍候',
    emptyEmpty: '試試開啟圖片或播放影片後，再到這裡看看',
    tagImage: '圖片',
    tagVideo: '影片',
    downloadTitle: '下載',
    loadFailed: '載入失敗',
    selected: '已選 {count} 項',
    selectAll: '全選',
    cancel: '取消',
    confirm: '下載',
    downloadAll: '全部下載',
    selectMode: '勾選下載',
    lightboxLoadingImage: '圖片載入中…',
    lightboxLoadingVideo: '影片載入中…',
    lightboxLoadFailed: '載入失敗，請重試',
    lightboxDownload: '下載',
    toastStarted: '豆包無浮水印攔截已啟動',
    settingsTitle: '設定',
    settingsLanguage: '語言',
    followBrowser: '跟隨瀏覽器語言',
    settingsOpen: '設定',
    close: '關閉',
    panelAria: '無浮水印資源面板'
  }
};

/** 小写语言码 → 规范语言码，用于浏览器语言归一化 */
const CODE_LOOKUP = {};
for (const lang of Object.keys(MESSAGES)) {
  CODE_LOOKUP[lang.toLowerCase()] = lang;
}

let pref = 'auto';
let resolvedLang = FALLBACK_LANG;
const listeners = new Set();

/**
 * @brief 把浏览器语言标签（如 zh-TW、en-US）归一化到受支持的语言码。
 * @param {string} raw 浏览器 navigator.language 原始值。
 * @return {string} 归一化后的语言码，无法匹配时回退英文。
 */
export function normalizeLangCode(raw) {
  if (!raw) return FALLBACK_LANG;
  const tag = String(raw).trim().replace(/_/g, '-').toLowerCase();
  if (CODE_LOOKUP[tag]) return CODE_LOOKUP[tag];
  if (tag.startsWith('zh')) {
    if (
      tag.includes('-hant') ||
      tag.includes('-tw') ||
      tag.includes('-hk') ||
      tag.includes('-mo')
    ) {
      return 'zh-TW';
    }
    return 'zh-CN';
  }
  const base = tag.split('-')[0];
  if (CODE_LOOKUP[base]) return CODE_LOOKUP[base];
  return FALLBACK_LANG;
}

/**
 * @brief 读取存储的语言偏好并计算生效语言，供扩展启动时调用一次。
 * @return {Promise<string>} 生效语言码。
 */
export async function initI18n() {
  try {
    const data = await chrome.storage.local.get(STORAGE_KEY);
    pref = data[STORAGE_KEY] || 'auto';
  } catch {
    pref = 'auto';
  }
  resolvedLang = resolveLanguage(pref);
  return resolvedLang;
}

/**
 * @brief 用户手动选择语言（'auto' 表示跟随浏览器），持久化并通知订阅者。
 * @param {string} code 语言码或 'auto'。
 * @return {Promise<void>} 保存完成后返回空 Promise。
 */
export async function setLang(code) {
  const next =
    code === 'auto'
      ? 'auto'
      : CODE_LOOKUP[String(code).toLowerCase()] || FALLBACK_LANG;
  pref = next;
  resolvedLang = resolveLanguage(next);
  try {
    await chrome.storage.local.set({ [STORAGE_KEY]: next });
  } catch {
    // 存储不可用时本次选择仍生效，只是不持久化
  }
  emit();
}

/**
 * @brief 订阅语言变化（手动切换或跨上下文存储变更都会触发）。
 * @param {() => void} callback 语言变化时的回调。
 * @return {() => void} 取消订阅函数。
 */
export function onLanguageChange(callback) {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

/**
 * @brief 获取当前语言偏好（'auto' 或具体语言码），用于设置面板标记选中项。
 * @return {string} 语言偏好值。
 */
export function getLangPref() {
  return pref;
}

/**
 * @brief 翻译指定文案键，支持 {name} 占位符替换。
 * @param {string} key 文案键。
 * @param {Record<string, string | number>} [params] 占位符值表。
 * @return {string} 翻译后的文本。
 */
export function t(key, params) {
  const table = MESSAGES[resolvedLang] || MESSAGES[FALLBACK_LANG];
  let text = table[key] ?? MESSAGES[FALLBACK_LANG][key] ?? key;
  if (params) {
    for (const [name, value] of Object.entries(params)) {
      text = text.replace(`{${name}}`, String(value));
    }
  }
  return text;
}

/**
 * @brief 当前是否使用从右到左的语言（阿拉伯语），用于切换版面方向。
 * @return {boolean} RTL 语言返回 true。
 */
export function isRtl() {
  return resolvedLang === 'ar';
}

function resolveLanguage(value) {
  if (value && value !== 'auto') return value;
  return normalizeLangCode(
    typeof navigator !== 'undefined' ? navigator.language : ''
  );
}

function emit() {
  for (const callback of listeners) callback();
}

if (typeof chrome !== 'undefined' && chrome.storage?.onChanged) {
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local' || !changes[STORAGE_KEY]) return;
    pref = changes[STORAGE_KEY].newValue || 'auto';
    resolvedLang = resolveLanguage(pref);
    emit();
  });
}
