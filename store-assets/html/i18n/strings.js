/* eslint-env browser */
/* 商店截图多语言文案：3 张截图中所有可见文本，覆盖 public/_locales 全部 18 种语言 */
(function () {
  const zh_CN = {
    s1Title: '截图 1 · 图片无水印下载',
    s1H1: 'AI 图片 · 无水印原图一键保存',
    s1Sub: '自动捕获会话中的生成图片，绕过水印直存高清原图',
    s1User: '帮我画四张不同风格的插画：日落山脉、樱花、猫咪和赛博城市夜景',
    s1Ai: '好的，已为你生成 4 张插画，点击图片可查看大图：',
    s2Title: '截图 2 · 视频去水印下载',
    s2H1: '视频去水印 · 直链高速下载',
    s2Sub: '自动解析无水印视频地址，点击即可保存到本地',
    s2User1: '生成一段 10 秒的海边日落视频，海浪拍打沙滩',
    s2Ai1: '视频已生成，点击播放预览：',
    s2User2: '很好，右下角的面板可以直接下载无水印版本吗？',
    s2Ai2:
      '可以的！无水印素材面板已捕获到本对话中的视频与图片，点击卡片上的 ⬇ 按钮即可保存无水印原文件…',
    s3Title: '截图 3 · 多选批量下载',
    s3H1: '多选批量下载 · 一次全部带走',
    s3Sub: '勾选心仪素材批量打包下载，告别逐张保存的繁琐',
    s3User: '再来一组：山间日落、樱花树下、窗台猫咪、霓虹夜市',
    s3Ai: '已完成，这是第二组 4 张作品：',
    brandName: '豆包',
    sbLogo: '豆',
    newChat: '＋ 新对话',
    recent: '最近对话',
    item1: '樱花少女头像生成',
    item2: '海边日落视频',
    item3: '猫咪插画四宫格',
    item4: '赛博城市夜景',
    panelTitle: '无水印素材',
    countLabel: '素材数',
    tagImage: '图片',
    tagVideo: '视频',
    selected: '已选 <strong>0</strong> 项',
    selected3: '已选 <strong>3</strong> 项',
    selectAll: '全选',
    cancel: '取消',
    download: '下载',
    downloadAll: '全部下载',
    selectMode: '勾选下载'
  };

  const zh_TW = {
    s1Title: '截圖 1 · 圖片無浮水印下載',
    s1H1: 'AI 圖片 · 無浮水印原圖一鍵儲存',
    s1Sub: '自動擷取對話中的生成圖片，繞過浮水印直存高清原圖',
    s1User: '幫我畫四張不同風格的插畫：日落山脈、櫻花、貓咪和賽博城市夜景',
    s1Ai: '好的，已為你生成 4 張插畫，點擊圖片可查看大圖：',
    s2Title: '截圖 2 · 影片去浮水印下載',
    s2H1: '影片去浮水印 · 直鏈高速下載',
    s2Sub: '自動解析無浮水印影片位址，點擊即可儲存到本機',
    s2User1: '生成一段 10 秒的海邊日落影片，海浪拍打沙灘',
    s2Ai1: '影片已生成，點擊播放預覽：',
    s2User2: '很好，右下角的面板可以直接下載無浮水印版本嗎？',
    s2Ai2:
      '可以的！無浮水印素材面板已擷取到本對話中的影片與圖片，點擊卡片上的 ⬇ 按鈕即可儲存無浮水印原檔…',
    s3Title: '截圖 3 · 多選批次下載',
    s3H1: '多選批次下載 · 一次全部帶走',
    s3Sub: '勾選喜愛素材批次打包下載，告別逐張儲存的繁瑣',
    s3User: '再來一組：山間日落、櫻花樹下、窗台貓咪、霓虹夜市',
    s3Ai: '已完成，這是第二組 4 張作品：',
    brandName: '豆包',
    sbLogo: '豆',
    newChat: '＋ 新對話',
    recent: '最近對話',
    item1: '櫻花少女頭像生成',
    item2: '海邊日落影片',
    item3: '貓咪插畫四宮格',
    item4: '賽博城市夜景',
    panelTitle: '無浮水印素材',
    countLabel: '素材數',
    tagImage: '圖片',
    tagVideo: '影片',
    selected: '已選 <strong>0</strong> 項',
    selected3: '已選 <strong>3</strong> 項',
    selectAll: '全選',
    cancel: '取消',
    download: '下載',
    downloadAll: '全部下載',
    selectMode: '勾選下載'
  };

  const en = {
    s1Title: 'Screenshot 1 · Watermark-free image download',
    s1H1: 'AI Images · Save Originals Without Watermarks',
    s1Sub:
      'Auto-captures generated images in your chats and saves the high-res originals, no watermark',
    s1User:
      'Draw four illustrations in different styles: sunset mountains, cherry blossoms, a cat, and a cyberpunk city at night',
    s1Ai: 'Done! I’ve created 4 illustrations for you. Click an image to view it full-size:',
    s2Title: 'Screenshot 2 · Watermark-free video download',
    s2H1: 'Videos Without Watermarks · Fast Direct Downloads',
    s2Sub:
      'Auto-resolves the watermark-free video URL so you can save it locally with one click',
    s2User1:
      'Create a 10-second beach sunset video with waves hitting the shore',
    s2Ai1: 'The video is ready. Click to preview:',
    s2User2:
      'Great, can the panel in the bottom-right download the watermark-free version directly?',
    s2Ai2:
      'Yes! The panel has captured the videos and images in this chat. Tap the ⬇ button on any card to save the original file without a watermark…',
    s3Title: 'Screenshot 3 · Multi-select batch download',
    s3H1: 'Multi-Select Batch Download · Grab Them All at Once',
    s3Sub:
      'Tick the media you want and download them in a batch — no more saving one by one',
    s3User:
      'One more set: mountain sunset, under a cherry tree, a cat on the windowsill, and a neon night market',
    s3Ai: 'Done! Here’s the second set of 4:',
    brandName: 'Doubao',
    sbLogo: 'D',
    newChat: '+ New chat',
    recent: 'Recent',
    item1: 'Cherry blossom avatar',
    item2: 'Beach sunset video',
    item3: 'Cat illustration set',
    item4: 'Cyberpunk city night',
    panelTitle: 'Media library',
    countLabel: 'Media',
    tagImage: 'IMG',
    tagVideo: 'VID',
    selected: '<strong>0</strong> selected',
    selected3: '<strong>3</strong> selected',
    selectAll: 'Select all',
    cancel: 'Cancel',
    download: 'Download',
    downloadAll: 'Download all',
    selectMode: 'Select & download'
  };

  const de = {
    s1Title: 'Screenshot 1 · Wasserzeichenfreier Bild-Download',
    s1H1: 'KI-Bilder · Originale ohne Wasserzeichen speichern',
    s1Sub:
      'Erfasst generierte Bilder im Chat automatisch und speichert die hochauflösenden Originale – ohne Wasserzeichen',
    s1User:
      'Zeichne vier Illustrationen in verschiedenen Stilen: Sonnenuntergang in den Bergen, Kirschblüten, eine Katze und eine Cyberpunk-Stadt bei Nacht',
    s1Ai: 'Fertig! Ich habe 4 Illustrationen für dich erstellt. Klicke auf ein Bild, um es in voller Größe zu sehen:',
    s2Title: 'Screenshot 2 · Wasserzeichenfreier Video-Download',
    s2H1: 'Videos ohne Wasserzeichen · Schnelle direkte Downloads',
    s2Sub:
      'Löst die wasserzeichenfreie Video-URL automatisch auf – mit einem Klick lokal speichern',
    s2User1:
      'Erstelle ein 10-sekündiges Strand-Sonnenuntergang-Video mit Wellen am Ufer',
    s2Ai1: 'Das Video ist fertig. Klicken zum Vorschauen:',
    s2User2:
      'Super, kann das Panel unten rechts die Version ohne Wasserzeichen direkt herunterladen?',
    s2Ai2:
      'Ja! Das Panel hat die Videos und Bilder in diesem Chat erfasst. Tippe auf ⬇ auf einer Karte, um das Original ohne Wasserzeichen zu speichern…',
    s3Title: 'Screenshot 3 · Stapeldownload mit Mehrfachauswahl',
    s3H1: 'Mehrfachauswahl & Stapeldownload · Alles auf einmal',
    s3Sub:
      'Wähle deine gewünschten Medien aus und lade sie gebündelt herunter – Schluss mit Einzelspeichern',
    s3User:
      'Noch eine Reihe: Sonnenuntergang in den Bergen, unter dem Kirschbaum, eine Katze am Fensterbrett und ein Neon-Nachtmarkt',
    s3Ai: 'Fertig! Hier ist die zweite Reihe mit 4 Bildern:',
    brandName: 'Doubao',
    sbLogo: 'D',
    newChat: '+ Neuer Chat',
    recent: 'Verlauf',
    item1: 'Kirschblüten-Avatar',
    item2: 'Strand-Sonnenuntergang-Video',
    item3: 'Katzen-Illustrations-Set',
    item4: 'Cyberpunk-Stadt bei Nacht',
    panelTitle: 'Medienbibliothek',
    countLabel: 'Medien',
    tagImage: 'BILD',
    tagVideo: 'VIDEO',
    selected: '<strong>0</strong> ausgewählt',
    selected3: '<strong>3</strong> ausgewählt',
    selectAll: 'Alle auswählen',
    cancel: 'Abbrechen',
    download: 'Herunterladen',
    downloadAll: 'Alle herunterladen',
    selectMode: 'Auswählen & laden'
  };

  const es = {
    s1Title: 'Captura 1 · Descarga de imágenes sin marca de agua',
    s1H1: 'Imágenes IA · Guarda originales sin marca de agua',
    s1Sub:
      'Captura automáticamente las imágenes generadas en tus chats y guarda los originales en alta resolución, sin marca de agua',
    s1User:
      'Dibuja cuatro ilustraciones en diferentes estilos: atardecer en las montañas, flores de cerezo, un gato y una ciudad cyberpunk de noche',
    s1Ai: '¡Listo! He creado 4 ilustraciones para ti. Haz clic en una imagen para verla a tamaño completo:',
    s2Title: 'Captura 2 · Descarga de videos sin marca de agua',
    s2H1: 'Videos sin marca de agua · Descargas directas rápidas',
    s2Sub:
      'Resuelve automáticamente la URL del video sin marca de agua para guardarlo localmente con un clic',
    s2User1:
      'Crea un video de 10 segundos de un atardecer en la playa con olas rompiendo en la orilla',
    s2Ai1: 'El video está listo. Haz clic para previsualizar:',
    s2User2:
      'Genial, ¿el panel de la esquina inferior derecha puede descargar directamente la versión sin marca de agua?',
    s2Ai2:
      '¡Sí! El panel ha capturado los videos e imágenes de este chat. Toca el botón ⬇ en cualquier tarjeta para guardar el original sin marca de agua…',
    s3Title: 'Captura 3 · Descarga por lotes con selección múltiple',
    s3H1: 'Descarga por lotes con selección múltiple · Llévatelos todos de una vez',
    s3Sub:
      'Marca los medios que quieras y descárgalos en lote; olvídate de guardarlos uno a uno',
    s3User:
      'Una serie más: atardecer en la montaña, bajo un cerezo, un gato en el alfeizar y un mercado nocturno de neón',
    s3Ai: '¡Listo! Esta es la segunda serie de 4:',
    brandName: 'Doubao',
    sbLogo: 'D',
    newChat: '+ Nuevo chat',
    recent: 'Recientes',
    item1: 'Avatar de flores de cerezo',
    item2: 'Video atardecer en la playa',
    item3: 'Set de ilustraciones de gatos',
    item4: 'Ciudad cyberpunk de noche',
    panelTitle: 'Biblioteca de medios',
    countLabel: 'Medios',
    tagImage: 'IMG',
    tagVideo: 'VID',
    selected: '<strong>0</strong> seleccionados',
    selected3: '<strong>3</strong> seleccionados',
    selectAll: 'Seleccionar todo',
    cancel: 'Cancelar',
    download: 'Descargar',
    downloadAll: 'Descargar todo',
    selectMode: 'Seleccionar y descargar'
  };

  const fr = {
    s1Title: 'Capture 1 · Téléchargement d’images sans filigrane',
    s1H1: 'Images IA · Enregistrez les originaux sans filigrane',
    s1Sub:
      'Capture automatiquement les images générées dans vos conversations et enregistre les originaux en haute résolution, sans filigrane',
    s1User:
      'Dessine quatre illustrations de styles différents : coucher de soleil en montagne, cerisiers en fleurs, un chat et une ville cyberpunk de nuit',
    s1Ai: 'C’est fait ! J’ai créé 4 illustrations pour vous. Cliquez sur une image pour l’afficher en plein format :',
    s2Title: 'Capture 2 · Téléchargement de vidéos sans filigrane',
    s2H1: 'Vidéos sans filigrane · Téléchargements directs rapides',
    s2Sub:
      'Résout automatiquement l’URL de la vidéo sans filigrane pour l’enregistrer localement en un clic',
    s2User1:
      'Crée une vidéo de coucher de soleil sur la plage de 10 secondes, avec des vagues sur le rivage',
    s2Ai1: 'La vidéo est prête. Cliquez pour prévisualiser :',
    s2User2:
      'Super, le panneau en bas à droite peut-il télécharger directement la version sans filigrane ?',
    s2Ai2:
      'Oui ! Le panneau a capturé les vidéos et images de cette conversation. Appuyez sur ⬇ sur une carte pour enregistrer l’original sans filigrane…',
    s3Title: 'Capture 3 · Téléchargement par lot multi-sélection',
    s3H1: 'Téléchargement par lot multi-sélection · Tout récupérer d’un coup',
    s3Sub:
      'Cochez les médias souhaités et téléchargez-les en lot ; fini la sauvegarde une par une',
    s3User:
      'Encore une série : coucher de soleil en montagne, sous un cerisier, un chat sur le rebord de la fenêtre et un marché de nuit au néon',
    s3Ai: 'Terminé ! Voici la deuxième série de 4 :',
    brandName: 'Doubao',
    sbLogo: 'D',
    newChat: '+ Nouvelle conversation',
    recent: 'Récents',
    item1: 'Avatar cerisier',
    item2: 'Vidéo coucher de soleil',
    item3: 'Set d’illustrations de chats',
    item4: 'Ville cyberpunk de nuit',
    panelTitle: 'Médiathèque',
    countLabel: 'Médias',
    tagImage: 'IMG',
    tagVideo: 'VID',
    selected: '<strong>0</strong> sélectionnés',
    selected3: '<strong>3</strong> sélectionnés',
    selectAll: 'Tout sélectionner',
    cancel: 'Annuler',
    download: 'Télécharger',
    downloadAll: 'Tout télécharger',
    selectMode: 'Sélectionner et télécharger'
  };

  const it = {
    s1Title: 'Screenshot 1 · Download immagini senza filigrana',
    s1H1: 'Immagini IA · Salva originali senza filigrana',
    s1Sub:
      'Acquisisce automaticamente le immagini generate nelle chat e salva gli originali in alta risoluzione, senza filigrana',
    s1User:
      'Disegna quattro illustrazioni in stili diversi: tramonto in montagna, fiori di ciliegio, un gatto e una città cyberpunk di notte',
    s1Ai: 'Fatto! Ho creato 4 illustrazioni per te. Clicca su un’immagine per vederla a schermo intero:',
    s2Title: 'Screenshot 2 · Download video senza filigrana',
    s2H1: 'Video senza filigrana · Download diretti e veloci',
    s2Sub:
      'Risolve automaticamente l’URL del video senza filigrana per salvarlo localmente con un clic',
    s2User1:
      'Crea un video di 10 secondi di tramonto in spiaggia con le onde che si infrangono sulla sabbia',
    s2Ai1: 'Il video è pronto. Clicca per l’anteprima:',
    s2User2:
      'Ottimo, il pannello in basso a destra può scaricare direttamente la versione senza filigrana?',
    s2Ai2:
      'Sì! Il pannello ha acquisito video e immagini di questa chat. Premi ⬇ su una scheda per salvare l’originale senza filigrana…',
    s3Title: 'Screenshot 3 · Download in batch multi-selezione',
    s3H1: 'Download in batch multi-selezione · Prendili tutti in una volta',
    s3Sub:
      'Seleziona i media che vuoi e scaricali in blocco; niente più salvataggi uno a uno',
    s3User:
      'Un’altra serie: tramonto in montagna, sotto un ciliegio, un gatto sul davanzale e un mercato notturno al neon',
    s3Ai: 'Fatto! Ecco la seconda serie di 4:',
    brandName: 'Doubao',
    sbLogo: 'D',
    newChat: '+ Nuova chat',
    recent: 'Recenti',
    item1: 'Avatar fiori di ciliegio',
    item2: 'Video tramonto in spiaggia',
    item3: 'Set illustrazioni gatti',
    item4: 'Città cyberpunk di notte',
    panelTitle: 'Libreria media',
    countLabel: 'Media',
    tagImage: 'IMG',
    tagVideo: 'VID',
    selected: '<strong>0</strong> selezionati',
    selected3: '<strong>3</strong> selezionati',
    selectAll: 'Seleziona tutto',
    cancel: 'Annulla',
    download: 'Scarica',
    downloadAll: 'Scarica tutto',
    selectMode: 'Seleziona e scarica'
  };

  const pt_BR = {
    s1Title: 'Captura 1 · Download de imagens sem marca d’água',
    s1H1: 'Imagens IA · Salve originais sem marca d’água',
    s1Sub:
      'Captura automaticamente as imagens geradas nas conversas e salva os originais em alta resolução, sem marca d’água',
    s1User:
      'Desenhe quatro ilustrações em estilos diferentes: pôr do sol na montanha, flores de cerejeira, um gato e uma cidade cyberpunk à noite',
    s1Ai: 'Pronto! Criei 4 ilustrações para você. Clique em uma imagem para vê-la em tamanho grande:',
    s2Title: 'Captura 2 · Download de vídeos sem marca d’água',
    s2H1: 'Vídeos sem marca d’água · Downloads diretos rápidos',
    s2Sub:
      'Resolve automaticamente a URL do vídeo sem marca d’água para salvar localmente com um clique',
    s2User1:
      'Crie um vídeo de 10 segundos de pôr do sol na praia com ondas quebrando na areia',
    s2Ai1: 'O vídeo está pronto. Clique para visualizar:',
    s2User2:
      'Ótimo, o painel no canto inferior direito pode baixar diretamente a versão sem marca d’água?',
    s2Ai2:
      'Sim! O painel capturou os vídeos e imagens desta conversa. Toque em ⬇ em um card para salvar o original sem marca d’água…',
    s3Title: 'Captura 3 · Download em lote com multisseleção',
    s3H1: 'Download em lote com multisseleção · Leve todos de uma vez',
    s3Sub:
      'Marque as mídias desejadas e baixe-as em lote; chega de salvar uma a uma',
    s3User:
      'Mais uma série: pôr do sol na montanha, sob uma cerejeira, um gato no parapeito e um mercado noturno de neon',
    s3Ai: 'Pronto! Esta é a segunda série de 4:',
    brandName: 'Doubao',
    sbLogo: 'D',
    newChat: '+ Novo chat',
    recent: 'Recentes',
    item1: 'Avatar flores de cerejeira',
    item2: 'Vídeo pôr do sol na praia',
    item3: 'Conjunto de ilustrações de gatos',
    item4: 'Cidade cyberpunk à noite',
    panelTitle: 'Biblioteca de mídia',
    countLabel: 'Mídia',
    tagImage: 'IMG',
    tagVideo: 'VID',
    selected: '<strong>0</strong> selecionados',
    selected3: '<strong>3</strong> selecionados',
    selectAll: 'Selecionar tudo',
    cancel: 'Cancelar',
    download: 'Baixar',
    downloadAll: 'Baixar tudo',
    selectMode: 'Selecionar e baixar'
  };

  const ru = {
    s1Title: 'Скриншот 1 · Скачивание изображений без водяного знака',
    s1H1: 'ИИ-изображения · Сохраняйте оригиналы без водяных знаков',
    s1Sub:
      'Автоматически собирает сгенерированные изображения из чатов и сохраняет оригиналы в высоком качестве без водяных знаков',
    s1User:
      'Нарисуй четыре иллюстрации в разных стилях: закат в горах, сакура, кот и ночной киберпанк-город',
    s1Ai: 'Готово! Я создал 4 иллюстрации. Нажмите на изображение, чтобы открыть его в полном размере:',
    s2Title: 'Скриншот 2 · Скачивание видео без водяного знака',
    s2H1: 'Видео без водяных знаков · Быстрые прямые загрузки',
    s2Sub:
      'Автоматически находит ссылку на видео без водяного знака — сохраняйте одним кликом',
    s2User1:
      'Создай 10-секундное видео заката на пляже с волнами, набегающими на песок',
    s2Ai1: 'Видео готово. Нажмите, чтобы просмотреть:',
    s2User2:
      'Отлично, а панель в правом нижнем углу может сразу скачать версию без водяного знака?',
    s2Ai2:
      'Да! Панель уже собрала видео и изображения из этого чата. Нажмите ⬇ на карточке, чтобы сохранить оригинал без водяного знака…',
    s3Title: 'Скриншот 3 · Пакетная загрузка с множественным выбором',
    s3H1: 'Пакетная загрузка с множественным выбором · Забирайте всё сразу',
    s3Sub:
      'Отмечайте нужные медиа и скачивайте их пакетно — забудьте о сохранении по одному',
    s3User:
      'Ещё один набор: закат в горах, под сакурой, кот на подоконнике и неоновый ночной рынок',
    s3Ai: 'Готово! Вот вторая серия из 4:',
    brandName: 'Doubao',
    sbLogo: 'D',
    newChat: '+ Новый чат',
    recent: 'Недавние',
    item1: 'Аватар с сакурой',
    item2: 'Видео заката на пляже',
    item3: 'Набор иллюстраций котиков',
    item4: 'Ночной киберпанк-город',
    panelTitle: 'Медиатека',
    countLabel: 'Медиа',
    tagImage: 'ИЗО',
    tagVideo: 'ВИДЕО',
    selected: 'Выбрано: <strong>0</strong>',
    selected3: 'Выбрано: <strong>3</strong>',
    selectAll: 'Выбрать все',
    cancel: 'Отмена',
    download: 'Скачать',
    downloadAll: 'Скачать всё',
    selectMode: 'Выбрать и скачать'
  };

  const ja = {
    s1Title: 'スクリーンショット1 · 透かしなし画像ダウンロード',
    s1H1: 'AI 画像 · 透かしなし原画をワンクリック保存',
    s1Sub:
      '会話内で生成された画像を自動で捕捉し、透かしなしの高画質な原画を直接保存',
    s1User:
      '異なるスタイルで4枚のイラストを描いて：夕焼けの山、桜、猫、サイバーパンクな夜景',
    s1Ai: 'できました！4枚のイラストを生成しました。画像をクリックすると拡大表示できます：',
    s2Title: 'スクリーンショット2 · 透かしなし動画ダウンロード',
    s2H1: '動画透かしなし · 直リンク高速ダウンロード',
    s2Sub: '透かしなし動画の URL を自動解析し、クリックだけでローカルに保存',
    s2User1: '波が砂浜に打ち寄せる、10秒の海辺の夕日動画を生成して',
    s2Ai1: '動画を生成しました。クリックしてプレビュー：',
    s2User2:
      'いいね、右下のパネルから透かしなし版を直接ダウンロードできますか？',
    s2Ai2:
      'はい！パネルがこの会話の動画と画像を捕捉しました。カードの ⬇ ボタンで透かしなしの原画を保存できます…',
    s3Title: 'スクリーンショット3 · 複数選択バッチダウンロード',
    s3H1: '複数選択・一括ダウンロード · まとめて全部ゲット',
    s3Sub:
      'お気に入りの素材にチェックを入れて一括ダウンロード。1枚ずつ保存する手間とはおさらば',
    s3User: 'もう1組お願い：山の夕日、桜の木の下、窓辺の猫、ネオンの夜市',
    s3Ai: '完了しました！2組目（4枚）です：',
    brandName: 'Doubao',
    sbLogo: '豆',
    newChat: '+ 新しいチャット',
    recent: '最近のチャット',
    item1: '桜の少女アバター',
    item2: '海辺の夕日動画',
    item3: '猫のイラスト4枚セット',
    item4: 'サイバーパンクな夜景',
    panelTitle: 'メディアライブラリ',
    countLabel: 'メディア',
    tagImage: '画像',
    tagVideo: '動画',
    selected: '<strong>0</strong> 件選択中',
    selected3: '<strong>3</strong> 件選択中',
    selectAll: 'すべて選択',
    cancel: 'キャンセル',
    download: 'ダウンロード',
    downloadAll: 'すべてダウンロード',
    selectMode: '選択してダウンロード'
  };

  const ko = {
    s1Title: '스크린샷 1 · 워터마크 없는 이미지 다운로드',
    s1H1: 'AI 이미지 · 워터마크 없는 원본 저장',
    s1Sub:
      '대화에서 생성된 이미지를 자동으로 캡처하여 워터마크 없는 고화질 원본을 바로 저장',
    s1User:
      '서로 다른 스타일로 일러스트 4장을 그려줘: 해 질 녘 산, 벚꽃, 고양이, 사이버펑크 도시 야경',
    s1Ai: '완료! 4장의 일러스트를 생성했어요. 이미지를 클릭하면 크게 볼 수 있어요:',
    s2Title: '스크린샷 2 · 워터마크 없는 영상 다운로드',
    s2H1: '워터마크 없는 영상 · 빠른 직접 다운로드',
    s2Sub: '워터마크 없는 영상 URL을 자동으로 찾아 클릭 한 번으로 저장',
    s2User1: '파도가 모래사장에 부딪히는 10초짜리 해변 일몰 영상을 만들어줘',
    s2Ai1: '영상이 완성되었어요. 클릭해서 미리 보세요:',
    s2User2:
      '좋아요, 오른쪽 아래 패널에서 워터마크 없는 버전을 바로 다운로드할 수 있나요?',
    s2Ai2:
      '네! 패널이 이 대화의 영상과 이미지를 캡처했어요. 카드의 ⬇ 버튼을 누르면 워터마크 없는 원본을 저장할 수 있어요…',
    s3Title: '스크린샷 3 · 다중 선택 일괄 다운로드',
    s3H1: '다중 선택 일괄 다운로드 · 한 번에 모두 받기',
    s3Sub:
      '원하는 미디어를 체크하여 한 번에 다운로드하세요. 하나씩 저장하는 번거로움은 이제 그만',
    s3User:
      '한 세트 더: 산의 해 질 녘, 벚꽃 나무 아래, 창가의 고양이, 네온 야시장',
    s3Ai: '완료! 두 번째 세트(4장)예요:',
    brandName: 'Doubao',
    sbLogo: 'D',
    newChat: '+ 새 채팅',
    recent: '최근 채팅',
    item1: '벚꽃 소녀 아바타',
    item2: '해변 일몰 영상',
    item3: '고양이 일러스트 4컷',
    item4: '사이버펑크 도시 야경',
    panelTitle: '미디어 보관함',
    countLabel: '미디어',
    tagImage: '이미지',
    tagVideo: '영상',
    selected: '<strong>0</strong>개 선택됨',
    selected3: '<strong>3</strong>개 선택됨',
    selectAll: '전체 선택',
    cancel: '취소',
    download: '다운로드',
    downloadAll: '모두 다운로드',
    selectMode: '선택하여 다운로드'
  };

  const th = {
    s1Title: 'ภาพหน้าจอ 1 · ดาวน์โหลดรูปภาพไร้ลายน้ำ',
    s1H1: 'รูปภาพ AI · บันทึกต้นฉบับไร้ลายน้ำ',
    s1Sub:
      'ตรวจจับรูปภาพที่สร้างในแชทอัตโนมัติ และบันทึกต้นฉบับความละเอียดสูงแบบไร้ลายน้ำ',
    s1User:
      'วาดภาพประกอบ 4 รูปสไตล์ต่างกัน: พระอาทิตย์ตกที่ภูเขา ดอกซากุระ แมว และเมืองไซเบอร์พังค์ยามค่ำคืน',
    s1Ai: 'เสร็จแล้ว! สร้างภาพประกอบ 4 รูปให้แล้ว คลิกรูปเพื่อดูขนาดใหญ่:',
    s2Title: 'ภาพหน้าจอ 2 · ดาวน์โหลดวิดีโอไร้ลายน้ำ',
    s2H1: 'วิดีโอไร้ลายน้ำ · ดาวน์โหลดตรงรวดเร็ว',
    s2Sub: 'แก้ที่อยู่ URL วิดีโอไร้ลายน้ำอัตโนมัติ คลิกเพื่อบันทึกลงเครื่อง',
    s2User1: 'สร้างวิดีโอพระอาทิตย์ตกที่ชายหาด 10 วินาที คลื่นซัดเข้าหาดทราย',
    s2Ai1: 'วิดีโอพร้อมแล้ว คลิกเพื่อดูตัวอย่าง:',
    s2User2: 'ดีเลย แผงมุมขวาล่างดาวน์โหลดเวอร์ชันไม่มีลายน้ำได้เลยไหม',
    s2Ai2:
      'ได้เลย! แผงจับวิดีโอและรูปภาพในแชทนี้แล้ว กดปุ่ม ⬇ บนการ์ดเพื่อบันทึกต้นฉบับไร้ลายน้ำ…',
    s3Title: 'ภาพหน้าจอ 3 · เลือกหลายรายการดาวน์โหลดรวม',
    s3H1: 'เลือกหลายรายการดาวน์โหลดรวม · เก็บทั้งหมดในครั้งเดียว',
    s3Sub:
      'เลือกสื่อที่ต้องการแล้วดาวน์โหลดรวมกัน ไม่ต้องบันทึกทีละรายการอีกต่อไป',
    s3User:
      'เพิ่มอีกหนึ่งชุด: พระอาทิตย์ตกที่ภูเขา ใต้ต้นซากุระ แมวบนขอบหน้าต่าง และตลาดกลางคืนนีออน',
    s3Ai: 'เสร็จแล้ว! นี่คือชุดที่สอง 4 รูป:',
    brandName: 'Doubao',
    sbLogo: 'D',
    newChat: '+ แชทใหม่',
    recent: 'ล่าสุด',
    item1: 'อวตารดอกซากุระ',
    item2: 'วิดีโอพระอาทิตย์ตกทะเล',
    item3: 'เซ็ตภาพแมว 4 รูป',
    item4: 'เมืองไซเบอร์พังค์ยามค่ำคืน',
    panelTitle: 'คลังสื่อ',
    countLabel: 'สื่อ',
    tagImage: 'รูป',
    tagVideo: 'วิดีโอ',
    selected: 'เลือก <strong>0</strong> รายการ',
    selected3: 'เลือก <strong>3</strong> รายการ',
    selectAll: 'เลือกทั้งหมด',
    cancel: 'ยกเลิก',
    download: 'ดาวน์โหลด',
    downloadAll: 'ดาวน์โหลดทั้งหมด',
    selectMode: 'เลือกแล้วดาวน์โหลด'
  };

  const vi = {
    s1Title: 'Ảnh chụp 1 · Tải ảnh không watermark',
    s1H1: 'Ảnh AI · Lưu bản gốc không watermark',
    s1Sub:
      'Tự động bắt các ảnh được tạo trong hội thoại và lưu bản gốc HD không watermark',
    s1User:
      'Vẽ cho tôi 4 bức tranh phong cách khác nhau: hoàng hôn núi, hoa anh đào, mèo và thành phố cyberpunk về đêm',
    s1Ai: 'Xong rồi! Tôi đã tạo 4 bức ảnh cho bạn. Bấm vào ảnh để xem kích thước lớn:',
    s2Title: 'Ảnh chụp 2 · Tải video không watermark',
    s2H1: 'Video không watermark · Tải trực tiếp tốc độ cao',
    s2Sub:
      'Tự động phân giải URL video không watermark để lưu về máy chỉ với một cú nhấp',
    s2User1: 'Tạo video 10 giây hoàng hôn ở bãi biển, sóng vỗ bờ cát',
    s2Ai1: 'Video đã sẵn sàng. Bấm để xem trước:',
    s2User2:
      'Tuyệt, bảng ở góc dưới bên phải có thể tải trực tiếp bản không watermark không?',
    s2Ai2:
      'Được chứ! Bảng đã bắt video và ảnh trong hội thoại này. Nhấn nút ⬇ trên thẻ để lưu bản gốc không watermark…',
    s3Title: 'Ảnh chụp 3 · Tải hàng loạt đa chọn',
    s3H1: 'Tải hàng loạt đa chọn · Lấy tất cả một lần',
    s3Sub:
      'Tích chọn media bạn muốn rồi tải xuống hàng loạt; không còn lưu từng cái một',
    s3User:
      'Thêm một bộ nữa: hoàng hôn núi, dưới gốc anh đào, mèo trên bậu cửa sổ và chợ đêm neon',
    s3Ai: 'Xong! Đây là bộ thứ hai gồm 4 ảnh:',
    brandName: 'Doubao',
    sbLogo: 'D',
    newChat: '+ Trò chuyện mới',
    recent: 'Gần đây',
    item1: 'Avatar hoa anh đào',
    item2: 'Video hoàng hôn bãi biển',
    item3: 'Bộ 4 ảnh mèo',
    item4: 'Thành phố cyberpunk về đêm',
    panelTitle: 'Thư viện media',
    countLabel: 'Media',
    tagImage: 'Ảnh',
    tagVideo: 'Video',
    selected: 'Đã chọn <strong>0</strong> mục',
    selected3: 'Đã chọn <strong>3</strong> mục',
    selectAll: 'Chọn tất cả',
    cancel: 'Hủy',
    download: 'Tải xuống',
    downloadAll: 'Tải tất cả',
    selectMode: 'Chọn và tải xuống'
  };

  const id = {
    s1Title: 'Tangkapan layar 1 · Unduh gambar tanpa watermark',
    s1H1: 'Gambar AI · Simpan orisinal tanpa watermark',
    s1Sub:
      'Otomatis menangkap gambar yang dibuat di chat dan menyimpan orisinal HD tanpa watermark',
    s1User:
      'Gambarkan 4 ilustrasi dengan gaya berbeda: matahari terbenam di gunung, bunga sakura, kucing, dan kota cyberpunk di malam hari',
    s1Ai: 'Selesai! Saya sudah membuat 4 ilustrasi untuk Anda. Klik gambar untuk melihat ukuran penuh:',
    s2Title: 'Tangkapan layar 2 · Unduh video tanpa watermark',
    s2H1: 'Video tanpa watermark · Unduh langsung cepat',
    s2Sub:
      'Otomatis menyelesaikan URL video tanpa watermark untuk disimpan secara lokal sekali klik',
    s2User1:
      'Buat video matahari terbenam di pantai 10 detik, ombak menghantam pasir',
    s2Ai1: 'Video sudah siap. Klik untuk pratinjau:',
    s2User2:
      'Bagus, panel di kanan bawah bisa langsung mengunduh versi tanpa watermark?',
    s2Ai2:
      'Bisa! Panel sudah menangkap video dan gambar di chat ini. Tekan tombol ⬇ pada kartu untuk menyimpan file asli tanpa watermark…',
    s3Title: 'Tangkapan layar 3 · Unduh massal multi-pilih',
    s3H1: 'Unduh massal multi-pilih · Bawa semuanya sekaligus',
    s3Sub:
      'Centang media yang diinginkan lalu unduh sekaligus; tak perlu menyimpan satu per satu',
    s3User:
      'Satu set lagi: matahari terbenam di gunung, di bawah pohon sakura, kucing di ambang jendela, dan pasar malam neon',
    s3Ai: 'Selesai! Ini set kedua berisi 4:',
    brandName: 'Doubao',
    sbLogo: 'D',
    newChat: '+ Chat baru',
    recent: 'Terbaru',
    item1: 'Avatar bunga sakura',
    item2: 'Video matahari terbenam',
    item3: 'Set ilustrasi kucing',
    item4: 'Kota cyberpunk malam hari',
    panelTitle: 'Pustaka media',
    countLabel: 'Media',
    tagImage: 'GBR',
    tagVideo: 'VID',
    selected: '<strong>0</strong> dipilih',
    selected3: '<strong>3</strong> dipilih',
    selectAll: 'Pilih semua',
    cancel: 'Batal',
    download: 'Unduh',
    downloadAll: 'Unduh semua',
    selectMode: 'Pilih dan unduh'
  };

  const ms = {
    s1Title: 'Tangkapan skrin 1 · Muat turun imej tanpa tanda air',
    s1H1: 'Imej AI · Simpan asal tanpa tanda air',
    s1Sub:
      'Menangkap imej yang dijana dalam sembang secara automatik dan menyimpan asal resolusi tinggi tanpa tanda air',
    s1User:
      'Lukis 4 ilustrasi dengan gaya berbeza: matahari terbenam di gunung, bunga sakura, kucing dan bandar cyberpunk pada waktu malam',
    s1Ai: 'Selesai! Saya telah menjana 4 ilustrasi untuk anda. Klik imej untuk melihat saiz penuh:',
    s2Title: 'Tangkapan skrin 2 · Muat turun video tanpa tanda air',
    s2H1: 'Video tanpa tanda air · Muat turun terus pantas',
    s2Sub:
      'Menyelesaikan URL video tanpa tanda air secara automatik dan simpan ke tempatan dengan satu klik',
    s2User1:
      'Cipta video matahari terbenam di pantai 10 saat, ombak menghempas pantai',
    s2Ai1: 'Video sudah sedia. Klik untuk pratonton:',
    s2User2:
      'Bagus, panel di penjuru kanan bawah boleh terus memuat turun versi tanpa tanda air?',
    s2Ai2:
      'Boleh! Panel telah menangkap video dan imej dalam sembang ini. Tekan butang ⬇ pada kad untuk menyimpan fail asal tanpa tanda air…',
    s3Title: 'Tangkapan skrin 3 · Muat turun beramai-ramai pilihan berganda',
    s3H1: 'Muat turun beramai-ramai pilihan berganda · Bawa semua sekali gus',
    s3Sub:
      'Tandakan media yang dikehendaki lalu muat turun sekaligus; tidak perlu simpan satu-satu',
    s3User:
      'Satu set lagi: matahari terbenam di gunung, di bawah pokok sakura, kucing di ambang tingkap dan pasar malam neon',
    s3Ai: 'Selesai! Ini set kedua 4 imej:',
    brandName: 'Doubao',
    sbLogo: 'D',
    newChat: '+ Sembang baharu',
    recent: 'Terkini',
    item1: 'Avatar bunga sakura',
    item2: 'Video matahari terbenam di pantai',
    item3: 'Set ilustrasi kucing',
    item4: 'Bandar cyberpunk malam',
    panelTitle: 'Perpustakaan media',
    countLabel: 'Media',
    tagImage: 'IMEJ',
    tagVideo: 'VIDEO',
    selected: '<strong>0</strong> dipilih',
    selected3: '<strong>3</strong> dipilih',
    selectAll: 'Pilih semua',
    cancel: 'Batal',
    download: 'Muat turun',
    downloadAll: 'Muat turun semua',
    selectMode: 'Pilih dan muat turun'
  };

  const fil = {
    s1Title: 'Screenshot 1 · Pag-download ng larawan nang walang watermark',
    s1H1: 'Larawan ng AI · I-save ang orihinal nang walang watermark',
    s1Sub:
      'Awtomatikong kumukuha ng mga larawang binuo sa chat at ini-save ang HD na orihinal nang walang watermark',
    s1User:
      'Gumuhit ka ng 4 na ilustrasyon sa iba’t ibang estilo: paglubog ng araw sa bundok, cherry blossom, pusa, at cyberpunk city sa gabi',
    s1Ai: 'Tapos na! Nakagawa ako ng 4 na ilustrasyon para sa iyo. I-click ang larawan para tingnan nang malaki:',
    s2Title: 'Screenshot 2 · Pag-download ng video nang walang watermark',
    s2H1: 'Video nang walang watermark · Mabilis na direktang download',
    s2Sub:
      'Awtomatikong binibigyang-resolba ang URL ng video nang walang watermark para i-save nang lokal sa isang click',
    s2User1:
      'Gumawa ng 10-segundong video ng paglubog ng araw sa beach, humahampas ang alon sa buhangin',
    s2Ai1: 'Handa na ang video. I-click para i-preview:',
    s2User2:
      'Galing, kaya bang direktang i-download ng panel sa kanang-ibaba ang bersyon na walang watermark?',
    s2Ai2:
      'Oo! Nahuli na ng panel ang mga video at larawan sa chat na ito. Pindutin ang ⬇ sa card para i-save ang orihinal na walang watermark…',
    s3Title: 'Screenshot 3 · Batch download na multi-select',
    s3H1: 'Batch download na multi-select · Kunin lahat nang sabay-sabay',
    s3Sub:
      'Lagyan ng check ang media na gusto mo at i-download nang sabay-sabay; hindi na kailangan mag-save nang isa-isa',
    s3User:
      'Isa pang set: paglubog ng araw sa bundok, sa ilalim ng puno ng cherry, pusa sa bintana, at neon night market',
    s3Ai: 'Tapos na! Ito ang pangalawang set ng 4:',
    brandName: 'Doubao',
    sbLogo: 'D',
    newChat: '+ Bagong chat',
    recent: 'Kamakailan',
    item1: 'Avatar ng cherry blossom',
    item2: 'Video ng paglubog ng araw',
    item3: 'Set ng ilustrasyon ng pusa',
    item4: 'Lungsod ng cyberpunk sa gabi',
    panelTitle: 'Aklatan ng media',
    countLabel: 'Media',
    tagImage: 'LARAWAN',
    tagVideo: 'VIDEO',
    selected: '<strong>0</strong> ang napili',
    selected3: '<strong>3</strong> ang napili',
    selectAll: 'Piliin lahat',
    cancel: 'Kanselahin',
    download: 'I-download',
    downloadAll: 'I-download lahat',
    selectMode: 'Piliin at i-download'
  };

  const ar = {
    s1Title: 'لقطة الشاشة 1 · تنزيل الصور بدون علامة مائية',
    s1H1: 'صور الذكاء الاصطناعي · حفظ الأصل بدون علامة مائية',
    s1Sub:
      'يلتقط تلقائيًا الصور المولّدة في المحادثات ويحفظ النسخ الأصلية عالية الدقة بدون علامة مائية',
    s1User:
      'ارسم أربعة رسومات بأنماط مختلفة: غروب الشمس في الجبال، أزهار الكرز، قطة، ومدينة السايبربانك ليلاً',
    s1Ai: 'تم! أنشأت لك 4 رسومات. انقر على الصورة لعرضها بالحجم الكامل:',
    s2Title: 'لقطة الشاشة 2 · تنزيل الفيديو بدون علامة مائية',
    s2H1: 'فيديو بدون علامة مائية · تنزيل مباشر سريع',
    s2Sub:
      'يحل تلقائيًا عنوان الفيديو بدون علامة مائية لحفظه محليًا بنقرة واحدة',
    s2User1:
      'أنشئ فيديو مدته 10 ثوانٍ لغروب الشمس على الشاطئ مع الأمواج المتلاطمة بالرمال',
    s2Ai1: 'الفيديو جاهز. انقر للمعاينة:',
    s2User2:
      'رائع، هل يمكن للوحة في الزاوية السفلى اليمنى تنزيل النسخة بدون علامة مائية مباشرة؟',
    s2Ai2:
      'نعم! التقطت اللوحة الفيديوهات والصور في هذه المحادثة. اضغط على زر ⬇ على أي بطاقة لحفظ الأصل بدون علامة مائية…',
    s3Title: 'لقطة الشاشة 3 · تنزيل دفعة متعدد',
    s3H1: 'تنزيل مجمّع بتحديد متعدد · خذها كلها دفعة واحدة',
    s3Sub:
      'حدّد الوسائط التي تريدها ونزّلها دفعة واحدة؛ وداعًا لحفظ كل عنصر على حدة',
    s3User:
      'مجموعة أخرى: غروب الشمس في الجبال، تحت شجرة الكرز، قطة على حافة النافذة، وسوق ليلي بالنيون',
    s3Ai: 'تم! هذه هي المجموعة الثانية المكوّنة من 4:',
    brandName: 'Doubao',
    sbLogo: 'D',
    newChat: '+محادثة جديدة',
    recent: 'الأحدث',
    item1: 'صورة رمزية أزهار الكرز',
    item2: 'فيديو غروب الشمس على الشاطئ',
    item3: 'مجموعة رسومات القطط',
    item4: 'مدينة السايبربانك ليلاً',
    panelTitle: 'مكتبة الوسائط',
    countLabel: 'وسائط',
    tagImage: 'صورة',
    tagVideo: 'فيديو',
    selected: 'تم اختيار <strong>0</strong>',
    selected3: 'تم اختيار <strong>3</strong>',
    selectAll: 'تحديد الكل',
    cancel: 'إلغاء',
    download: 'تنزيل',
    downloadAll: 'تنزيل الكل',
    selectMode: 'تحديد وتنزيل'
  };

  window.I18N_STRINGS = {
    zh_CN,
    zh_TW,
    en,
    en_GB: Object.assign({}, en),
    de,
    es,
    fr,
    it,
    pt_BR,
    ru,
    ja,
    ko,
    th,
    vi,
    id,
    ms,
    fil,
    ar
  };
})();
