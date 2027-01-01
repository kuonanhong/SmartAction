// Original low-range game targets. Only the imagery of the names draws on
// Zhenglei Taiji Academy's Chen-style list (see docs/CURRICULUM_SOURCES.md).
// Left hand toward the virtual blade, right toward the butt. Both feet stay low.
// Each row is [key, goal, left hand, right hand, left foot, right foot, yaw, dip].
const targets = [
  ['lift',     'coordination', [-.19,1.49,.34],[.15,1.05,.30],[-.20,0,   0],[.20,0,   0],   0,.05],
  ['cloud',    'mobility',     [-.32,1.55,.40],[.26,1.50,.38],[-.27,0, .08],[.20,0,   0],-.12,.06],
  ['moon',     'breath',       [-.23,1.28,.30],[.25,1.24,.28],[-.27,0, .08],[.20,0,   0],   0,.07],
  ['ape',      'coordination', [-.34,1.04,.35],[.16,1.32,.36],[-.27,0, .08],[.20,0,   0],-.18,.10],
  ['mane',     'balance',      [-.25,1.55,.45],[.13,1.14,.30],[-.27,0, .23],[.20,0,   0],-.10,.08],
  ['cross',    'coordination', [-.28,1.30,.51],[.28,1.30,.51],[-.27,0,   0],[.20,0,   0],   0,.06],
  ['flower-l', 'mobility',     [-.40,1.11,.40],[.09,1.38,.32],[-.30,0,   0],[.26,0,   0],-.23,.10],
  ['flower-r', 'mobility',     [-.09,1.40,.32],[.40,1.11,.40],[-.30,0,   0],[.26,0,   0], .23,.10],
  ['curtain',  'balance',      [-.16,1.43,.31],[.18,1.02,.28],[-.24,0,   0],[.22,0,-.18], .10,.08],
  ['close',    'breath',       [-.26,1.05,.28],[.26,1.05,.28],[-.20,0,   0],[.20,0,   0],   0,.04]
];

// Keep each language's motion cues next to the corresponding title. No
// translation service, network fetch, or changes to earlier course records.
const copy = {
  'zh-TW': {
    title: '春秋大刀・空手慢練',
    description: '跟著畫面慢練十式。想像左手靠刀頭，右手靠柄尾，觀察雙手高低如何改變刀身方向。',
    source: '招名取意自正雷太極書院陳氏春秋大刀拳譜。動作為遊戲改編，未經教練審定。',
    safety: '請空手練習，勿拿實物。',
    steps: [
      ['關聖提刀','左手提至肩前，右手留在腰前。','雙腳平行，肩膀放鬆。'],
      ['白雲蓋頂','右手輕抬，兩手接近肩高。','左腳往左前挪一小步，身體微向左。'],
      ['懷中抱月','雙手收回胸前，雙肘留一點弧度。','身體回正，慢慢吐氣。'],
      ['白猿拖刀','左手落向腰前，右手停在胸前。','向左微轉，雙膝放鬆。'],
      ['分鬃斜提','左手向前斜提，右手靠近腰側。','左腳向前一小步，上身保持直立。'],
      ['十字平刀','雙手移到胸前同一高度，手肘微彎。','左腳收回，兩腳尖朝前。'],
      ['左舞花定勢','左手畫小弧往左下，右手收近胸前。','雙腳略開，軀幹微向左，膝蓋順著腳尖。'],
      ['右舞花定勢','右手畫小弧往右下，左手回到胸前。','雙腳踩穩，軀幹微向右，膝蓋順著腳尖。'],
      ['捲簾退步','左手靠近肩前，右手收至腰前。','右腳稍退，上身不後仰。'],
      ['合勢收刀','雙手緩緩平落到腰前。','雙腳回到平行，放鬆肩膀，自然呼吸。']
    ]
  },
  'zh-CN': {
    title: '春秋大刀・空手慢练',
    description: '跟着画面慢练十式。想象左手靠刀头，右手靠柄尾，观察双手高低如何改变刀身方向。',
    source: '招名取意自正雷太极书院陈氏春秋大刀拳谱。动作为游戏改编，未经教练审定。',
    safety: '请空手练习，勿拿实物。',
    steps: [
      ['关圣提刀','左手提至肩前，右手留在腰前。','双脚平行，肩膀放松。'],
      ['白云盖顶','右手轻抬，两手接近肩高。','左脚往左前挪一小步，身体微向左。'],
      ['怀中抱月','双手收回胸前，双肘留一点弧度。','身体回正，慢慢吐气。'],
      ['白猿拖刀','左手落向腰前，右手停在胸前。','向左微转，双膝放松。'],
      ['分鬃斜提','左手向前斜提，右手靠近腰侧。','左脚向前一小步，上身保持直立。'],
      ['十字平刀','双手移到胸前同一高度，手肘微弯。','左脚收回，两脚尖朝前。'],
      ['左舞花定势','左手画小弧往左下，右手收近胸前。','双脚略开，躯干微向左，膝盖顺着脚尖。'],
      ['右舞花定势','右手画小弧往右下，左手回到胸前。','双脚踩稳，躯干微向右，膝盖顺着脚尖。'],
      ['卷帘退步','左手靠近肩前，右手收至腰前。','右脚稍退，上身不后仰。'],
      ['合势收刀','双手缓缓平落到腰前。','双脚回到平行，放松肩膀，自然呼吸。']
    ]
  },
  en: {
    title: 'Guandao · slow, empty-hand practice',
    description: 'Follow ten slow movements. Imagine your left hand near the blade and your right near the end of the shaft. Watch how their height changes the angle.',
    source: 'Names inspired by the Chen guandao list of Zhenglei Taiji Academy. Original game adaptations, not reviewed by an instructor.',
    safety: 'Practise empty-handed, without props.',
    steps: [
      ['Guan raises the blade','Left hand at shoulder height, right hand at the waist.','Keep your feet parallel and relax your shoulders.'],
      ['Canopy of white clouds','Raise your right hand until both are near shoulder height.','Step a little forward and left with your left foot. Turn slightly left.'],
      ['Cradle the moon','Draw both hands to your chest with your elbows curved.','Face forward and breathe out slowly.'],
      ['White ape trails the blade','Lower your left hand to waist height, right hand at the chest.','Turn slightly left with soft knees.'],
      ['Part the mane','Lift your left hand diagonally forward, right hand near the waist.','Take a small step forward with your left foot. Stay upright.'],
      ['Level cross','Bring both hands level in front of your chest, elbows soft.','Draw your left foot back with both feet facing forward.'],
      ['Flower arc to the left','Arc your left hand down to the left, right hand near the chest.','Widen your stance slightly. Turn gently left with knees in line with toes.'],
      ['Flower arc to the right','Arc your right hand down to the right, left hand near the chest.','Keep both feet grounded. Turn gently right with knees in line with toes.'],
      ['Roll up the curtain','Bring your left hand near your shoulder and right hand near your waist.','Step back a little with your right foot. Avoid leaning back.'],
      ['Settle the blade','Lower both hands slowly to waist height.','Return to parallel feet, relax your shoulders and breathe naturally.']
    ]
  },
  ja: {
    title: '春秋大刀・素手でゆっくり',
    description: '十の動きをゆっくり練習します。左手が刃に近く、右手が柄の端にあると想像し、両手の高さと刀の傾きを見比べます。',
    source: '招名は正雷太極書院の陳式春秋大刀を参考にしました。ゲーム用の動きで、指導者の監修は受けていません。',
    safety: '道具を持たず、素手で練習します。',
    steps: [
      ['関聖提刀','左手は肩の前、右手は腰の前へ。','両足を平行にして肩を緩めます。'],
      ['白雲蓋頂','右手を上げて両手を肩の高さに近づけます。','左足を左斜め前に少し出し、体を軽く左へ。'],
      ['懐中抱月','肘を軽く曲げて両手を胸に引き寄せます。','正面に戻り、ゆっくり吐きます。'],
      ['白猿拖刀','左手は腰の前へ下ろし、右手は胸の前へ。','膝を緩め、軽く左を向きます。'],
      ['分鬃斜提','左手を斜め前へ上げ、右手は腰へ。','上体を立てて左足を少し前へ。'],
      ['十字平刀','肘を緩め、両手を胸の前で水平に。','左足を引き、つま先を前へ。'],
      ['左の花の弧','左手で左下へ小さな弧を描き、右手は胸へ。','少し足を開いて軽く左へ。膝はつま先と同じ向きに。'],
      ['右の花の弧','右手で右下へ小さな弧を描き、左手は胸へ。','両足を着けたまま軽く右へ。膝はつま先と同じ向きに。'],
      ['巻簾退歩','左手は肩の前、右手は腰の前へ。','右足を少し引き、体を反らさずに。'],
      ['収刀','両手を腰の前までゆっくり下ろします。','両足を平行に戻し、肩を緩めて自然に呼吸します。']
    ]
  },
  ko: {
    title: '춘추대도 · 맨손으로 천천히',
    description: '열 동작을 천천히 따라 합니다. 왼손은 칼날 쪽, 오른손은 자루 끝에 있다고 상상하고 두 손 높이에 따라 바뀌는 각도를 살펴보세요.',
    source: '정뢰태극서원의 진식 춘추대도 명칭에서 착안했습니다. 게임용으로 각색했으며 지도자의 검수를 받지 않았습니다.',
    safety: '도구 없이 맨손으로 연습하세요.',
    steps: [
      ['관성제도','왼손은 어깨 앞, 오른손은 허리 앞에 둡니다.','두 발을 나란히 놓고 어깨의 힘을 뺍니다.'],
      ['백운개정','오른손을 올려 두 손을 어깨 높이에 맞춥니다.','왼발을 왼쪽 앞으로 조금 내딛고 몸을 살짝 왼쪽으로 돌립니다.'],
      ['달을 안기','팔꿈치를 부드럽게 굽혀 두 손을 가슴 쪽으로 당깁니다.','정면을 보며 천천히 내쉽니다.'],
      ['백원타도','왼손은 허리로 내리고 오른손은 가슴 앞에 둡니다.','무릎을 풀고 왼쪽으로 조금 돕니다.'],
      ['갈기 가르기','왼손은 앞쪽 대각선 위로, 오른손은 허리 쪽으로 움직입니다.','허리를 세우고 왼발을 조금 내딛습니다.'],
      ['십자 평형','팔꿈치에 힘을 빼고 두 손을 가슴 앞에서 수평으로 맞춥니다.','왼발을 당기고 양 발끝을 앞으로 향합니다.'],
      ['왼쪽 꽃 그리기','왼손은 왼쪽 아래로 작은 호를 그리고 오른손은 가슴 쪽으로 당깁니다.','발을 조금 벌리고 왼쪽으로 살짝 돕니다. 무릎은 발끝과 같은 방향입니다.'],
      ['오른쪽 꽃 그리기','오른손은 오른쪽 아래로 작은 호를 그리고 왼손은 가슴 쪽으로 당깁니다.','발을 바닥에 붙이고 오른쪽으로 살짝 돕니다. 무릎은 발끝과 같은 방향입니다.'],
      ['물러서며 휘장 걷기','왼손은 어깨, 오른손은 허리 가까이 둡니다.','오른발을 조금 뒤로 빼고 몸은 뒤로 젖히지 않습니다.'],
      ['마무리','두 손을 허리 앞까지 천천히 내립니다.','발을 나란히 놓고 어깨에 힘을 빼고 편안히 호흡합니다.']
    ]
  },
  es: {
    title: 'Guandao · práctica lenta sin objetos',
    description: 'Diez movimientos lentos. Imagina la mano izquierda junto a la hoja y la derecha al final del asta. Observa cómo cambia el ángulo al elevar las manos.',
    source: 'Nombres inspirados en el guandao Chen de la Academia Zhenglei. Adaptación para el juego sin revisión de un instructor.',
    safety: 'Practica con las manos vacías.',
    steps: [
      ['Guan eleva la hoja','Mano izquierda a la altura del hombro y derecha a la cintura.','Pies paralelos y hombros relajados.'],
      ['Techo de nubes blancas','Eleva la derecha hasta tener ambas manos cerca de los hombros.','Da un paso corto en diagonal hacia delante con el pie izquierdo y gira un poco a la izquierda.'],
      ['Abrazar la luna','Acerca las manos al pecho con los codos flexibles.','Vuelve al frente y exhala despacio.'],
      ['El mono blanco arrastra la hoja','Baja la izquierda a la cintura y mantén la derecha al pecho.','Gira un poco a la izquierda con las rodillas flexibles.'],
      ['Separar la crin','Eleva la izquierda en diagonal hacia delante y acerca la derecha a la cintura.','Adelanta un poco el pie izquierdo sin inclinarte.'],
      ['Cruz horizontal','Manos a la misma altura frente al pecho y codos sueltos.','Recoge el pie izquierdo. Puntas hacia delante.'],
      ['Flor a la izquierda','Traza un arco bajo a la izquierda con la mano izquierda. Derecha al pecho.','Separa un poco los pies y gira levemente a la izquierda. Alinea rodillas y pies.'],
      ['Flor a la derecha','Traza un arco bajo a la derecha con la mano derecha. Izquierda al pecho.','Apoya ambos pies y gira levemente a la derecha. Alinea rodillas y pies.'],
      ['Recoger la cortina','Izquierda junto al hombro y derecha a la cintura.','Atrasa el pie derecho sin inclinarte hacia atrás.'],
      ['Reposar la hoja','Baja las dos manos lentamente a la cintura.','Pies paralelos, hombros relajados y respiración natural.']
    ]
  },
  fr: {
    title: 'Guandao · mouvements lents à mains nues',
    description: 'Dix gestes lents. Imaginez la main gauche près de la lame et la droite au bout du manche. Observez l’angle selon la hauteur des mains.',
    source: 'Noms inspirés du guandao Chen de l’Académie Zhenglei. Adaptation pour le jeu sans validation par un professeur.',
    safety: 'Gardez les mains vides.',
    steps: [
      ['Guan lève la lame','Main gauche à hauteur d’épaule, main droite à la taille.','Pieds parallèles, épaules relâchées.'],
      ['Voûte de nuages blancs','Levez la droite pour amener les deux mains près des épaules.','Petit pas du pied gauche en diagonale avant gauche. Tournez légèrement à gauche.'],
      ['Enlacer la lune','Ramenez les mains vers la poitrine, coudes arrondis.','Revenez de face et expirez lentement.'],
      ['Le singe blanc traîne la lame','Abaissez la gauche à la taille, droite devant la poitrine.','Tournez un peu à gauche, genoux souples.'],
      ['Séparer la crinière','Levez la gauche en diagonale vers l’avant, droite près de la taille.','Avancez un peu le pied gauche, buste droit.'],
      ['Croix horizontale','Mains à même hauteur devant la poitrine, coudes souples.','Ramenez le pied gauche, pointes vers l’avant.'],
      ['Fleur à gauche','Décrivez un petit arc en bas à gauche de la main gauche. Droite près de la poitrine.','Écartez un peu les pieds et tournez légèrement à gauche. Genoux dans l’axe des pieds.'],
      ['Fleur à droite','Décrivez un petit arc en bas à droite de la main droite. Gauche près de la poitrine.','Pieds au sol, tournez légèrement à droite. Genoux dans l’axe des pieds.'],
      ['Relever le rideau','Gauche près de l’épaule et droite à la taille.','Reculez un peu le pied droit sans pencher le buste.'],
      ['Reposer la lame','Descendez doucement les mains à la taille.','Revenez pieds parallèles, détendez les épaules et respirez naturellement.']
    ]
  },
  de: {
    title: 'Guandao · langsam ohne Gerät',
    description: 'Zehn langsame Bewegungen. Stellen Sie sich die linke Hand nahe der Klinge und die rechte am Schaftende vor. Die Handhöhe verändert den Winkel.',
    source: 'Namen nach dem Chen-Guandao der Zhenglei-Akademie. Eigene Spielversion ohne fachliche Prüfung.',
    safety: 'Üben Sie mit leeren Händen.',
    steps: [
      ['Guan hebt die Klinge','Linke Hand auf Schulterhöhe, rechte auf Hüfthöhe.','Füße parallel, Schultern locker.'],
      ['Weiße Wolkendecke','Rechte Hand fast auf Schulterhöhe anheben.','Links schräg vorsteigen, leicht nach links drehen.'],
      ['Den Mond umarmen','Hände zur Brust führen, Arme leicht beugen.','Nach vorne schauen und langsam ausatmen.'],
      ['Weißer Affe zieht die Klinge','Linke Hand zur Hüfte senken, rechte zur Brust.','Leicht nach links drehen, Knie locker.'],
      ['Mähne teilen','Linke Hand schräg nach vorne heben, rechte zur Hüfte.','Kleiner Schritt links vor, aufrecht bleiben.'],
      ['Waagerechtes Kreuz','Hände vor der Brust auf gleicher Höhe, Ellbogen locker.','Linken Fuß zurück, Zehen nach vorne.'],
      ['Blütenbogen links','Linke Hand im Bogen nach links unten, rechte zur Brust.','Stand leicht weiten, sanft links drehen. Knie in Fußrichtung.'],
      ['Blütenbogen rechts','Rechte Hand im Bogen nach rechts unten, linke zur Brust.','Füße am Boden, sanft rechts drehen. Knie in Fußrichtung.'],
      ['Vorhang aufrollen','Linke Hand zur Schulter, rechte zur Hüfte.','Rechts etwas zurücktreten, aufrecht bleiben.'],
      ['Klinge absenken','Hände langsam auf Hüfthöhe senken.','Füße parallel, Schultern lockern und ruhig atmen.']
    ]
  },
  pt: {
    title: 'Guandao · prática lenta sem objetos',
    description: 'Dez movimentos lentos. Imagine a esquerda junto à lâmina e a direita na ponta do cabo. Observe o ângulo conforme a altura das mãos.',
    source: 'Nomes inspirados no guandao Chen da Academia Zhenglei. Adaptação para o jogo sem revisão de um instrutor.',
    safety: 'Pratique com as mãos vazias.',
    steps: [
      ['Guan ergue a lâmina','Mão esquerda à altura do ombro, direita à cintura.','Pés paralelos e ombros soltos.'],
      ['Teto de nuvens brancas','Eleve a direita até ambas as mãos ficarem perto dos ombros.','Passo curto em diagonal para a frente com o pé esquerdo e leve rotação à esquerda.'],
      ['Abraçar a lua','Aproxime as mãos do peito, cotovelos curvos.','Volte à frente e expire devagar.'],
      ['Macaco branco arrasta a lâmina','Baixe a esquerda à cintura e mantenha a direita ao peito.','Rode um pouco à esquerda com os joelhos soltos.'],
      ['Separar a crina','Eleve a esquerda em diagonal para a frente e leve a direita à cintura.','Avance um pouco o pé esquerdo sem inclinar o tronco.'],
      ['Cruz horizontal','Mãos niveladas à frente do peito, cotovelos soltos.','Recue o pé esquerdo, pontas para a frente.'],
      ['Flor à esquerda','Arco para baixo com a esquerda, direita ao peito.','Afaste um pouco os pés e rode à esquerda, joelhos alinhados com os pés.'],
      ['Flor à direita','Arco para baixo com a direita, esquerda ao peito.','Pés no chão, rode à direita, joelhos alinhados com os pés.'],
      ['Enrolar a cortina','Esquerda perto do ombro, direita junto à cintura.','Recue um pouco o pé direito mantendo o tronco ereto.'],
      ['Baixar a lâmina','Baixe as mãos devagar até à cintura.','Pés paralelos, ombros soltos e respiração natural.']
    ]
  },
  it: {
    title: 'Guandao · pratica lenta a mani vuote',
    description: 'Dieci movimenti lenti. Immagina la sinistra vicino alla lama e la destra in fondo all’asta. Osserva come l’altezza delle mani cambia l’angolo.',
    source: 'Nomi ispirati al guandao Chen dell’Accademia Zhenglei. Adattamento per il gioco senza verifica di un istruttore.',
    safety: 'Esercitati a mani vuote.',
    steps: [
      ['Guan solleva la lama','Sinistra all’altezza della spalla, destra alla vita.','Piedi paralleli e spalle rilassate.'],
      ['Volta di nubi bianche','Alza la destra fino ad avere le mani quasi alle spalle.','Piccolo passo diagonale in avanti col sinistro e lieve rotazione a sinistra.'],
      ['Abbracciare la luna','Avvicina le mani al petto, gomiti morbidi.','Torna al centro ed espira lentamente.'],
      ['La scimmia bianca trascina la lama','Abbassa la sinistra alla vita, destra al petto.','Ruota appena a sinistra con le ginocchia morbide.'],
      ['Dividere la criniera','Solleva la sinistra in diagonale in avanti, destra alla vita.','Avanza appena col sinistro, busto eretto.'],
      ['Croce orizzontale','Mani alla stessa altezza davanti al petto, gomiti morbidi.','Riporta indietro il piede sinistro, punte in avanti.'],
      ['Fiore a sinistra','Piccolo arco in basso a sinistra con la sinistra, destra al petto.','Allarga un po’ i piedi e ruota appena a sinistra. Ginocchia in linea con i piedi.'],
      ['Fiore a destra','Piccolo arco in basso a destra con la destra, sinistra al petto.','Piedi a terra, ruota appena a destra. Ginocchia in linea con i piedi.'],
      ['Avvolgere la tenda','Sinistra alla spalla e destra alla vita.','Piccolo passo indietro col destro, busto eretto.'],
      ['Posare la lama','Abbassa lentamente le mani alla vita.','Piedi paralleli, spalle rilassate e respiro naturale.']
    ]
  },
  id: {
    title: 'Guandao · gerak lambat tanpa alat',
    description: 'Sepuluh gerakan lambat. Bayangkan tangan kiri dekat bilah dan tangan kanan di ujung gagang. Amati perubahan sudut saat tangan naik turun.',
    source: 'Nama terinspirasi dari guandao gaya Chen di Akademi Zhenglei. Gerakan permainan ini belum ditinjau pelatih.',
    safety: 'Berlatihlah dengan tangan kosong.',
    steps: [
      ['Guan mengangkat bilah','Tangan kiri setinggi bahu, kanan di pinggang.','Kaki sejajar, bahu rileks.'],
      ['Naungan awan putih','Naikkan tangan kanan hingga kedua tangan hampir setinggi bahu.','Langkahkan kaki kiri sedikit serong ke kiri depan dan putar badan sedikit ke kiri.'],
      ['Memeluk bulan','Tarik tangan ke dada dengan siku sedikit menekuk.','Kembali menghadap depan dan embuskan napas perlahan.'],
      ['Kera putih menyeret bilah','Turunkan tangan kiri ke pinggang, kanan di dada.','Putar sedikit ke kiri, lutut rileks.'],
      ['Menyibak surai','Naikkan tangan kiri serong ke depan, kanan di pinggang.','Majukan sedikit kaki kiri dengan badan tegak.'],
      ['Silang mendatar','Kedua tangan sejajar di depan dada, siku rileks.','Tarik kaki kiri kembali, ujung kaki ke depan.'],
      ['Lengkung bunga kiri','Tangan kiri melengkung ke kiri bawah, kanan di dada.','Lebarkan pijakan sedikit dan putar ke kiri. Lutut searah ujung kaki.'],
      ['Lengkung bunga kanan','Tangan kanan melengkung ke kanan bawah, kiri di dada.','Kedua kaki menapak dan putar ke kanan. Lutut searah ujung kaki.'],
      ['Menggulung tirai','Kiri dekat bahu, kanan di pinggang.','Mundurkan sedikit kaki kanan, tubuh tetap tegak.'],
      ['Menurunkan bilah','Turunkan tangan perlahan ke pinggang.','Kaki sejajar, bahu rileks, bernapas biasa.']
    ]
  },
  vi: {
    title: 'Xuân Thu đại đao · tập chậm tay không',
    description: 'Mười động tác chậm. Hình dung tay trái gần lưỡi đao, tay phải ở cuối cán. Quan sát góc nghiêng khi đổi độ cao hai tay.',
    source: 'Tên thế lấy cảm hứng từ bài đại đao Trần thức của Học viện Chính Lôi. Động tác trò chơi chưa được huấn luyện viên thẩm định.',
    safety: 'Chỉ tập tay không.',
    steps: [
      ['Quan Thánh đề đao','Tay trái ngang vai, tay phải ngang eo.','Hai chân song song, thả lỏng vai.'],
      ['Mây trắng che đỉnh','Nâng tay phải để hai tay gần ngang vai.','Chân trái bước nhẹ chéo trước sang trái, người hơi xoay trái.'],
      ['Ôm trăng','Thu hai tay về trước ngực, khuỷu tay hơi cong.','Quay về trước và thở ra từ từ.'],
      ['Vượn trắng kéo đao','Hạ tay trái ngang eo, tay phải ngang ngực.','Xoay nhẹ sang trái, thả lỏng gối.'],
      ['Rẽ bờm','Nâng chéo tay trái về trước, tay phải gần eo.','Bước nhẹ chân trái về trước, giữ thẳng người.'],
      ['Thập tự ngang','Hai tay ngang nhau trước ngực, khuỷu tay mềm.','Thu chân trái, mũi chân hướng trước.'],
      ['Vòng hoa trái','Tay trái vẽ vòng cung nhỏ xuống trái, tay phải gần ngực.','Mở nhẹ hai chân và xoay trái, gối theo mũi chân.'],
      ['Vòng hoa phải','Tay phải vẽ vòng cung nhỏ xuống phải, tay trái gần ngực.','Hai chân chạm đất, xoay nhẹ sang phải, gối theo mũi chân.'],
      ['Cuốn rèm lùi bước','Tay trái gần vai, tay phải ngang eo.','Lùi nhẹ chân phải, không ngả người ra sau.'],
      ['Thu đao','Từ từ hạ hai tay ngang eo.','Hai chân song song, thả vai, thở tự nhiên.']
    ]
  },
  th: {
    title: 'ง้าวกวนอู · ฝึกช้า ๆ ด้วยมือเปล่า',
    description: 'ฝึกช้า ๆ สิบท่า ลองนึกว่ามือซ้ายอยู่ใกล้ใบง้าว มือขวาอยู่ปลายด้าม สังเกตมุมที่เปลี่ยนไปเมื่อปรับระดับมือ',
    source: 'ชื่อท่าได้แรงบันดาลใจจากเพลงง้าวตระกูลเฉินของสำนักเจิ้งเหลย ท่าที่ดัดแปลงในเกมยังไม่ได้รับการตรวจโดยครูฝึก',
    safety: 'ฝึกด้วยมือเปล่าเท่านั้น',
    steps: [
      ['กวนอูยกง้าว','มือซ้ายระดับไหล่ มือขวาระดับเอว','วางเท้าขนานกัน ผ่อนคลายไหล่'],
      ['เมฆขาวคลุมยอด','ยกมือขวาให้ทั้งสองมืออยู่ใกล้ระดับไหล่','ก้าวเท้าซ้ายเฉียงไปด้านหน้าซ้ายเล็กน้อย หันซ้ายนิดหนึ่ง'],
      ['โอบจันทร์','ดึงมือทั้งสองเข้าหาอก งอศอกเล็กน้อย','หันกลับมาด้านหน้า หายใจออกช้า ๆ'],
      ['วานรขาวลากง้าว','ลดมือซ้ายลงระดับเอว มือขวาอยู่หน้าอก','หันซ้ายเล็กน้อย ผ่อนเข่า'],
      ['แหวกแผงคอ','ยกมือซ้ายเฉียงขึ้นไปด้านหน้า มือขวาใกล้เอว','ก้าวเท้าซ้ายไปข้างหน้าเล็กน้อย ลำตัวตรง'],
      ['กากบาทแนวราบ','มือเสมอกันที่หน้าอก ผ่อนศอก','ดึงเท้าซ้ายกลับ ปลายเท้าชี้หน้า'],
      ['วงดอกไม้ซ้าย','มือซ้ายวาดโค้งลงทางซ้าย มือขวาใกล้อก','แยกเท้าเล็กน้อย หันซ้ายเบา ๆ เข่าตรงกับปลายเท้า'],
      ['วงดอกไม้ขวา','มือขวาวาดโค้งลงทางขวา มือซ้ายใกล้อก','วางเท้าทั้งสองบนพื้น หันขวาเบา ๆ เข่าตรงกับปลายเท้า'],
      ['ม้วนม่านถอยหลัง','มือซ้ายใกล้ไหล่ มือขวาใกล้เอว','ถอยเท้าขวาเล็กน้อย ไม่เอนตัวไปด้านหลัง'],
      ['เก็บง้าว','ลดมือทั้งสองช้า ๆ ถึงระดับเอว','วางเท้าขนานกัน ผ่อนคลายไหล่ หายใจตามธรรมชาติ']
    ]
  },
  ar: {
    title: 'غوان داو · تدريب بطيء بلا أدوات',
    description: 'عشر حركات بطيئة. تخيل يدك اليسرى قرب النصل واليمنى عند نهاية المقبض. لاحظ تغير الزاوية مع ارتفاع اليدين.',
    source: 'الأسماء مستوحاة من حركات غوان داو بأسلوب تشن في أكاديمية تشنغ لي. حركات اللعبة مقتبسة ولم يراجعها مدرب.',
    safety: 'تدرّب بيدين فارغتين.',
    steps: [
      ['غوان يرفع النصل','اليسرى عند مستوى الكتف واليمنى عند الخصر.','اجعل القدمين متوازيتين وأرخِ كتفيك.'],
      ['سقف من الغيوم البيضاء','ارفع اليمنى حتى تقترب اليدان من مستوى الكتفين.','خطوة صغيرة باليسرى إلى الأمام واليسار مع التفاف خفيف يسارًا.'],
      ['احتضان القمر','قرّب يديك إلى الصدر مع ثني المرفقين قليلًا.','عُد إلى الأمام وازفر ببطء.'],
      ['القرد الأبيض يجر النصل','اخفض اليسرى إلى الخصر واليمنى عند الصدر.','استدر قليلًا إلى اليسار مع إرخاء الركبتين.'],
      ['فرق عُرف الحصان','ارفع اليسرى قطريًا إلى الأمام واليمنى قرب الخصر.','تقدّم قليلًا بالقدم اليسرى مع استقامة الجذع.'],
      ['تقاطع أفقي','اليدان على مستوى واحد أمام الصدر والمرفقان مرتخيان.','اسحب القدم اليسرى للخلف وأصابع القدمين للأمام.'],
      ['قوس الزهرة يسارًا','ارسم باليسرى قوسًا صغيرًا للأسفل يسارًا واليمنى قرب الصدر.','باعد القدمين قليلًا واستدر برفق يسارًا. الركبتان باتجاه أصابع القدمين.'],
      ['قوس الزهرة يمينًا','ارسم باليمنى قوسًا صغيرًا للأسفل يمينًا واليسرى قرب الصدر.','ثبّت القدمين واستدر برفق يمينًا. الركبتان باتجاه أصابع القدمين.'],
      ['لفّ الستارة','اليسرى قرب الكتف واليمنى قرب الخصر.','تراجع قليلًا بالقدم اليمنى دون إمالة الجذع.'],
      ['خفض النصل','اخفض اليدين ببطء إلى الخصر.','القدمان متوازيتان. أرخِ كتفيك وتنفّس بشكل طبيعي.']
    ]
  },
  hi: {
    title: 'गुआनदाओ · खाली हाथ धीमा अभ्यास',
    description: 'दस धीमी मुद्राएँ। कल्पना करें कि बायाँ हाथ फलक के पास और दायाँ हाथ डंडे के सिरे पर है। हाथों की ऊँचाई से बदलता कोण देखें।',
    source: 'नाम झेंगलेई अकादमी की चेन शैली की गुआनदाओ सूची से प्रेरित हैं। खेल की इन मुद्राओं की प्रशिक्षक ने समीक्षा नहीं की है।',
    safety: 'केवल खाली हाथ अभ्यास करें।',
    steps: [
      ['गुआन ने फलक उठाया','बायाँ हाथ कंधे की ऊँचाई पर, दायाँ कमर पर।','पैर समानांतर और कंधे ढीले रखें।'],
      ['सफेद बादलों की छत','दायाँ हाथ उठाकर दोनों हाथ कंधों के करीब लाएँ।','बायाँ पैर थोड़ा आगे बाईं ओर रखें और हल्का बाएँ मुड़ें।'],
      ['चाँद को गले लगाना','कोहनियाँ थोड़ी मोड़कर हाथ छाती के पास लाएँ।','सामने लौटें और धीरे साँस छोड़ें।'],
      ['सफेद वानर ने फलक खींचा','बायाँ हाथ कमर तक नीचे लाएँ, दायाँ छाती के पास रखें।','घुटने ढीले रखकर थोड़ा बाएँ मुड़ें।'],
      ['अयाल को अलग करना','बायाँ हाथ तिरछा आगे उठाएँ, दायाँ कमर के पास।','बायाँ पैर थोड़ा आगे रखें, धड़ सीधा रखें।'],
      ['आड़ी मुद्रा','दोनों हाथ छाती के सामने एक ऊँचाई पर रखें, कोहनियाँ ढीली।','बायाँ पैर वापस लाएँ, पंजे सामने रखें।'],
      ['बाईं ओर पुष्प चाप','बायाँ हाथ छोटी चाप में नीचे बाईं ओर लाएँ, दायाँ छाती के पास।','पैर थोड़े खोलकर हल्का बाएँ मुड़ें। घुटने पंजों की दिशा में रखें।'],
      ['दाईं ओर पुष्प चाप','दायाँ हाथ छोटी चाप में नीचे दाईं ओर लाएँ, बायाँ छाती के पास।','पैर टिकाकर हल्का दाएँ मुड़ें। घुटने पंजों की दिशा में रखें।'],
      ['पर्दा समेटना','बायाँ हाथ कंधे के पास और दायाँ कमर के पास रखें।','दायाँ पैर थोड़ा पीछे रखें, धड़ पीछे न झुकाएँ।'],
      ['फलक नीचे रखना','दोनों हाथ धीरे कमर तक लाएँ।','पैर समानांतर रखें, कंधे ढीले छोड़कर सहज साँस लें।']
    ]
  },
  ru: {
    title: 'Гуаньдао · медленно, без предметов',
    description: 'Десять плавных движений. Представьте, что левая рука ближе к клинку, а правая у конца древка. Следите за углом при смене высоты рук.',
    source: 'Названия навеяны формой гуаньдао стиля Чэнь из Академии Чжэнлэя. Игровая адаптация без проверки тренером.',
    safety: 'Занимайтесь с пустыми руками.',
    steps: [
      ['Гуань поднимает клинок','Левая кисть на уровне плеча, правая у пояса.','Стопы параллельно, плечи расслаблены.'],
      ['Свод белых облаков','Поднимите правую кисть, обе руки почти на уровне плеч.','Небольшой шаг левой ногой вперёд и влево, лёгкий поворот влево.'],
      ['Обнять луну','Приблизьте руки к груди, слегка согнув локти.','Вернитесь к центру и плавно выдохните.'],
      ['Белая обезьяна тянет клинок','Левую кисть опустите к поясу, правую держите у груди.','Слегка повернитесь влево, расслабьте колени.'],
      ['Разделить гриву','Левую кисть поднимите вперёд по диагонали, правая у пояса.','Небольшой шаг левой ногой вперёд, корпус прямо.'],
      ['Горизонтальный крест','Кисти на одном уровне перед грудью, локти мягкие.','Верните левую стопу, носки вперёд.'],
      ['Дуга цветка влево','Левая кисть идёт по дуге вниз и влево, правая у груди.','Чуть шире поставьте ноги и слегка повернитесь влево. Колени по линии стоп.'],
      ['Дуга цветка вправо','Правая кисть идёт по дуге вниз и вправо, левая у груди.','Обе стопы на полу, слегка повернитесь вправо. Колени по линии стоп.'],
      ['Свернуть занавес','Левая кисть у плеча, правая у пояса.','Небольшой шаг назад правой ногой, без наклона корпуса.'],
      ['Опустить клинок','Медленно опустите руки к поясу.','Стопы параллельно, расслабьте плечи и дышите естественно.']
    ]
  },
  tr: {
    title: 'Guandao · aletsiz yavaş çalışma',
    description: 'On yavaş hareket. Sol elin bıçağa, sağ elin sapın ucuna yakın olduğunu hayal edin. El yüksekliği değiştikçe açıyı izleyin.',
    source: 'Adlar Zhenglei Akademisinin Chen tarzı guandao dizisinden esinlenmiştir. Oyun uyarlaması eğitmen denetiminden geçmemiştir.',
    safety: 'Elleriniz boş olsun.',
    steps: [
      ['Guan bıçağı kaldırır','Sol el omuz hizasında, sağ el bel hizasında.','Ayaklar paralel, omuzlar rahat.'],
      ['Beyaz bulut örtüsü','Sağ eli kaldırarak iki eli omuz hizasına yaklaştırın.','Sol ayakla hafifçe sol çapraza ilerleyin ve biraz sola dönün.'],
      ['Ayı kucaklama','Dirsekleri hafif bükerek elleri göğse çekin.','Öne dönün ve yavaşça nefes verin.'],
      ['Beyaz maymun bıçağı sürükler','Sol eli bele indirin, sağ el göğüste.','Dizleri gevşetip hafifçe sola dönün.'],
      ['Yeleyi ayırma','Sol eli çapraz öne kaldırın, sağ el belde.','Sol ayakla öne küçük bir adım atın, dik durun.'],
      ['Yatay çapraz','Eller göğüs önünde aynı hizada, dirsekler rahat.','Sol ayağı geri alın, ayak uçları öne baksın.'],
      ['Sola çiçek yayı','Sol eli yay çizerek sola aşağı indirin, sağ el göğüste.','Ayakları biraz açıp hafif sola dönün. Dizler ayak uçlarıyla aynı yönde.'],
      ['Sağa çiçek yayı','Sağ eli yay çizerek sağa aşağı indirin, sol el göğüste.','Ayakları yerde tutup hafif sağa dönün. Dizler ayak uçlarıyla aynı yönde.'],
      ['Perdeyi toplama','Sol el omza, sağ el bele yakın.','Geriye yaslanmadan sağ ayakla küçük bir geri adım atın.'],
      ['Bıçağı indirme','Elleri yavaşça bel hizasına indirin.','Ayakları paralel tutun, omuzları gevşetip doğal nefes alın.']
    ]
  },
  nl: {
    title: 'Guandao · langzaam zonder voorwerpen',
    description: 'Tien rustige bewegingen. Stel je voor dat je linkerhand bij het blad is en je rechterhand bij het uiteinde van de steel. Kijk hoe de hoek verandert als je je handen optilt.',
    source: 'Namen geïnspireerd op de Chen-guandao van de Zhenglei-academie. Spelbewerking zonder toetsing door een leraar.',
    safety: 'Oefen met lege handen.',
    steps: [
      ['Guan tilt het blad op','Linkerhand op schouderhoogte, rechterhand bij je middel.','Voeten evenwijdig, schouders ontspannen.'],
      ['Dak van witte wolken','Til je rechterhand op tot beide handen bijna op schouderhoogte zijn.','Stap met links iets schuin naar linksvoor en draai licht naar links.'],
      ['Omarm de maan','Breng je handen naar je borst met licht gebogen ellebogen.','Draai terug naar voren en adem rustig uit.'],
      ['Witte aap sleept het blad','Laat je linkerhand zakken tot je middel, rechterhand bij je borst.','Draai iets naar links met ontspannen knieën.'],
      ['Scheid de manen','Til je linkerhand schuin naar voren, rechterhand bij je middel.','Zet een kleine stap naar voren met links. Blijf rechtop.'],
      ['Horizontaal kruis','Handen op gelijke hoogte voor je borst, ellebogen los.','Trek je linkervoet terug, tenen naar voren.'],
      ['Bloemboog naar links','Linkerhand in een boog naar linksonder, rechterhand bij je borst.','Voeten iets wijder, draai licht naar links. Knieën in de richting van je tenen.'],
      ['Bloemboog naar rechts','Rechterhand in een boog naar rechtsonder, linkerhand bij je borst.','Voeten op de grond, draai licht naar rechts. Knieën in de richting van je tenen.'],
      ['Gordijn oprollen','Linkerhand bij je schouder, rechterhand bij je middel.','Stap met rechts iets terug zonder achterover te leunen.'],
      ['Laat het blad rusten','Laat beide handen langzaam tot je middel zakken.','Voeten evenwijdig, ontspan je schouders en adem natuurlijk.']
    ]
  }
};
copy.zh = copy['zh-TW'];

export function guandaoCourse(P, courses) {
  // Reuse the game's already translated, non-medical exercise objectives.
  const goals = new Map(courses.flatMap(c => c.moves.map(m => [m.benefitType, m.benefits])));
  const localize = fn => Object.fromEntries(Object.entries(copy).map(([lang,t]) => [lang,fn(t)]));
  return {
    id:'guandao', equipment:'guandao', verified:false,
    name:localize(t=>t.title),
    description:localize(t=>t.description+' '+t.safety),
    sourceNote:localize(t=>t.source),
    moves:targets.map(([key,benefitType,...pose],i)=>({
      id:'guandao-'+String(i+1).padStart(2,'0')+'-'+key,
      name:localize(t=>t.steps[i][0]),
      cues:localize(t=>[...t.steps[i].slice(1),t.safety]),
      benefitType, benefits:{...goals.get(benefitType)}, duration:6, pose:P(...pose)
    }))
  };
}
