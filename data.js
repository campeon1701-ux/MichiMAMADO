// ============================================================
// FITNESS APP - Exercise Catalog, Routines & Cardio Protocols
// ============================================================

const MUSCLES = {
  // Front
  'chest': { name: 'Pectoral', region: 'front', color: '#e74c3c' },
  'front-deltoid': { name: 'Deltoides anterior', region: 'front', color: '#e67e22' },
  'side-deltoid': { name: 'Deltoides lateral', region: 'front', color: '#f39c12' },
  'biceps': { name: 'Bíceps', region: 'front', color: '#2ecc71' },
  'forearms': { name: 'Antebrazos', region: 'front', color: '#1abc9c' },
  'quads': { name: 'Cuádriceps', region: 'front', color: '#3498db' },
  'adductors': { name: 'Aductores', region: 'front', color: '#9b59b6' },
  'abs': { name: 'Abdominales', region: 'front', color: '#e74c3c' },
  'obliques': { name: 'Oblicuos', region: 'front', color: '#c0392b' },
  'hip-flexors': { name: 'Flexores de cadera', region: 'front', color: '#8e44ad' },
  // Back
  'upper-back': { name: 'Espalda alta (trapecios)', region: 'back', color: '#e74c3c' },
  'lats': { name: 'Dorsales', region: 'back', color: '#2ecc71' },
  'rear-deltoid': { name: 'Deltoides posterior', region: 'back', color: '#f39c12' },
  'triceps': { name: 'Tríceps', region: 'back', color: '#e67e22' },
  'lower-back': { name: 'Espalda baja (lumbar)', region: 'back', color: '#3498db' },
  'glutes': { name: 'Glúteos', region: 'back', color: '#9b59b6' },
  'hamstrings': { name: 'Isquiotibiales', region: 'back', color: '#1abc9c' },
  'calves': { name: 'Gemelos', region: 'back', color: '#34495e' },
  'abductors': { name: 'Abductores', region: 'back', color: '#16a085' },
  // Special
  'core': { name: 'Core (completo)', region: 'both', color: '#e74c3c' },
  'wrists': { name: 'Muñecas', region: 'front', color: '#95a5a6' },
  'shoulders': { name: 'Hombros (completo)', region: 'both', color: '#f39c12' },
};

// ============================================================
// EXERCISE CATALOG
// ============================================================
const EXERCISES = {
  // === CHEST / PUSH ===
  'bench-press-barbell': {
    name: 'Press banca con barra',
    type: 'weight',
    equipment: ['barra', 'banco'],
    primary: 'chest',
    secondary: ['triceps', 'front-deltoid'],
    tips: 'Agarre a la anchura de hombros. Baja la barra al pecho controlando. Pies firmes en el suelo.',
    videoSearch: 'press banca barra técnica',
  },
  'bench-press-barbell-pause': {
    name: 'Press banca con pausa',
    type: 'weight',
    equipment: ['barra', 'banco'],
    primary: 'chest',
    secondary: ['triceps', 'front-deltoid'],
    tips: 'Igual que press normal pero pausa 2 seg con la barra en el pecho antes de empujar.',
    videoSearch: 'paused bench press',
  },
  'incline-bench-barbell': {
    name: 'Press inclinado con barra',
    type: 'weight',
    equipment: ['barra', 'banco inclinado'],
    primary: 'chest',
    secondary: ['triceps', 'front-deltoid'],
    tips: 'Banco a 30-45 grados. Baja la barra a la parte alta del pecho.',
    videoSearch: 'press inclinado barra',
  },
  'bench-press-dumbbell': {
    name: 'Press plano con mancuernas',
    type: 'weight',
    equipment: ['mancuernas', 'banco'],
    primary: 'chest',
    secondary: ['triceps', 'front-deltoid'],
    tips: 'Mayor rango de movimiento que con barra. Baja hasta sentir estiramiento en el pecho.',
    videoSearch: 'press banca mancuernas',
  },
  'incline-bench-dumbbell': {
    name: 'Press inclinado con mancuernas',
    type: 'weight',
    equipment: ['mancuernas', 'banco inclinado'],
    primary: 'chest',
    secondary: ['triceps', 'front-deltoid'],
    tips: 'Banco a 30-45 grados. Mancuernas bajan a los lados del pecho.',
    videoSearch: 'press inclinado mancuernas',
  },
  'dumbbell-flyes': {
    name: 'Aperturas con mancuernas',
    type: 'weight',
    equipment: ['mancuernas', 'banco'],
    primary: 'chest',
    secondary: ['front-deltoid'],
    tips: 'Brazos casi estirados, ligera flexión de codos. Movimiento de abrazo.',
    videoSearch: 'aperturas mancuernas pecho',
  },
  'chest-machine-unilateral': {
    name: 'Máquina de pecho unilateral',
    type: 'weight',
    equipment: ['máquina'],
    primary: 'chest',
    secondary: ['triceps', 'front-deltoid'],
    tips: 'Un brazo a la vez. Controla la fase negativa.',
    videoSearch: 'chest press machine unilateral',
  },
  'dips': {
    name: 'Fondos en paralelas (dips)',
    type: 'bodyweight',
    equipment: ['paralelas'],
    primary: 'chest',
    secondary: ['triceps', 'front-deltoid'],
    tips: 'Inclínate ligeramente hacia adelante para más pecho. Baja hasta 90 grados en los codos.',
    videoSearch: 'fondos paralelas técnica',
  },
  'dips-weighted': {
    name: 'Fondos lastrados',
    type: 'weight',
    equipment: ['paralelas', 'cinturón lastre'],
    primary: 'chest',
    secondary: ['triceps', 'front-deltoid'],
    tips: 'Mismo movimiento que fondos normales. Añade peso gradualmente.',
    videoSearch: 'weighted dips',
  },
  'push-ups': {
    name: 'Lagartijas (push-ups)',
    type: 'bodyweight',
    equipment: [],
    primary: 'chest',
    secondary: ['triceps', 'front-deltoid', 'core'],
    tips: 'Cuerpo recto como tabla. Manos a la anchura de hombros.',
    videoSearch: 'push ups forma correcta',
  },

  // === SHOULDERS ===
  'ohp-barbell': {
    name: 'Press militar con barra de pie',
    type: 'weight',
    equipment: ['barra'],
    primary: 'front-deltoid',
    secondary: ['triceps', 'side-deltoid', 'core'],
    tips: 'Barra desde las clavículas. Empuja recto hacia arriba. Aprieta glúteos y abdomen.',
    videoSearch: 'press militar barra de pie',
  },
  'ohp-dumbbell-seated': {
    name: 'Press hombro mancuernas sentado',
    type: 'weight',
    equipment: ['mancuernas', 'banco'],
    primary: 'front-deltoid',
    secondary: ['triceps', 'side-deltoid'],
    tips: 'Banco a 90 grados. Mancuernas a la altura de las orejas, empuja hacia arriba.',
    videoSearch: 'press hombro mancuernas sentado',
  },
  'ohp-dumbbell-standing': {
    name: 'Press hombro mancuernas de pie',
    type: 'weight',
    equipment: ['mancuernas'],
    primary: 'front-deltoid',
    secondary: ['triceps', 'side-deltoid', 'core'],
    tips: 'Más activación de core que sentado. Controla el movimiento.',
    videoSearch: 'press hombro mancuernas de pie',
  },
  'lateral-raises': {
    name: 'Elevaciones laterales',
    type: 'weight',
    equipment: ['mancuernas'],
    primary: 'side-deltoid',
    secondary: ['front-deltoid', 'upper-back'],
    tips: 'Ligera inclinación hacia adelante. Sube hasta la altura de los hombros. No uses impulso.',
    videoSearch: 'elevaciones laterales mancuernas',
  },
  'lateral-raises-cable': {
    name: 'Elevaciones laterales en polea',
    type: 'weight',
    equipment: ['polea'],
    primary: 'side-deltoid',
    secondary: ['front-deltoid'],
    tips: 'Tensión constante durante todo el movimiento. Polea desde abajo, brazo cruzado.',
    videoSearch: 'lateral raises cable',
  },
  'lateral-raises-incline': {
    name: 'Elevaciones laterales inclinado',
    type: 'weight',
    equipment: ['mancuernas', 'banco inclinado'],
    primary: 'side-deltoid',
    secondary: ['rear-deltoid'],
    tips: 'Tumbado de lado en banco inclinado. Elimina el impulso.',
    videoSearch: 'incline lateral raises',
  },
  'front-raises': {
    name: 'Elevaciones frontales',
    type: 'weight',
    equipment: ['mancuernas'],
    primary: 'front-deltoid',
    secondary: ['side-deltoid'],
    tips: 'Brazos casi estirados. Sube hasta la altura de los ojos. Alterna brazos.',
    videoSearch: 'elevaciones frontales mancuernas',
  },
  'face-pulls': {
    name: 'Face pulls',
    type: 'weight',
    equipment: ['polea', 'cuerda'],
    primary: 'rear-deltoid',
    secondary: ['upper-back', 'side-deltoid'],
    tips: 'Polea a la altura de la cara. Tira hacia las orejas, abriendo los codos.',
    videoSearch: 'face pulls polea cuerda',
  },
  'band-pull-aparts': {
    name: 'Band pull-aparts',
    type: 'bodyweight',
    equipment: ['banda elástica'],
    primary: 'rear-deltoid',
    secondary: ['upper-back'],
    tips: 'Brazos estirados al frente, abre la banda estirándola hasta el pecho.',
    videoSearch: 'band pull aparts',
  },
  'upright-row': {
    name: 'Remo al mentón',
    type: 'weight',
    equipment: ['barra'],
    primary: 'side-deltoid',
    secondary: ['upper-back', 'biceps'],
    tips: 'Agarre estrecho. Sube la barra pegada al cuerpo hasta la barbilla. Codos arriba.',
    videoSearch: 'upright row',
  },
  'pike-push-ups': {
    name: 'Pike push-ups',
    type: 'bodyweight',
    equipment: [],
    primary: 'front-deltoid',
    secondary: ['triceps', 'upper-back'],
    tips: 'Posición de V invertida. Cabeza hacia el suelo entre las manos. Buena progresión para handstand.',
    videoSearch: 'pike push ups',
  },
  'shrugs-barbell': {
    name: 'Encogimientos con barra',
    type: 'weight',
    equipment: ['barra'],
    primary: 'upper-back',
    secondary: ['side-deltoid'],
    tips: 'Solo sube los hombros hacia las orejas. No rotes. Mantén arriba 1 segundo.',
    videoSearch: 'encogimientos trapecios barra',
  },
  'shrugs-dumbbell': {
    name: 'Encogimientos con mancuerna',
    type: 'weight',
    equipment: ['mancuernas'],
    primary: 'upper-back',
    secondary: ['side-deltoid'],
    tips: 'Mancuernas a los lados. Sube los hombros rectos.',
    videoSearch: 'encogimientos trapecios mancuernas',
  },

  // === TRICEPS ===
  'triceps-pushdown': {
    name: 'Extensiones de tríceps en polea',
    type: 'weight',
    equipment: ['polea'],
    primary: 'triceps',
    secondary: [],
    tips: 'Codos pegados al cuerpo. Solo mueve los antebrazos. Aprieta abajo.',
    videoSearch: 'extensiones tríceps polea',
  },
  'triceps-overhead': {
    name: 'Extensiones tríceps sobre cabeza',
    type: 'weight',
    equipment: ['polea', 'cuerda'],
    primary: 'triceps',
    secondary: [],
    tips: 'De espaldas a la polea. Extiende los brazos sobre la cabeza.',
    videoSearch: 'triceps overhead cable extension',
  },
  'skull-crushers': {
    name: 'Tríceps francés (skull crushers)',
    type: 'weight',
    equipment: ['barra Z', 'banco'],
    primary: 'triceps',
    secondary: [],
    tips: 'Tumbado en banco. Baja la barra hacia la frente flexionando solo los codos.',
    videoSearch: 'skull crushers',
  },
  'wrist-curls': {
    name: 'Curl de muñeca (antebrazo)',
    type: 'weight',
    equipment: ['barra', 'banco'],
    primary: 'forearms',
    secondary: [],
    tips: 'Antebrazos apoyados en las rodillas. Flexiona solo las muñecas.',
    videoSearch: 'wrist curls forearm',
  },
  'reverse-curls': {
    name: 'Curl inverso (antebrazo)',
    type: 'weight',
    equipment: ['barra'],
    primary: 'forearms',
    secondary: ['biceps'],
    tips: 'Agarre prono (palmas hacia abajo). Curl normal con este agarre.',
    videoSearch: 'reverse curls',
  },

  // === BACK / PULL ===
  'pull-ups': {
    name: 'Dominadas (agarre prono)',
    type: 'bodyweight',
    equipment: ['barra dominadas'],
    primary: 'lats',
    secondary: ['biceps', 'upper-back', 'rear-deltoid', 'forearms'],
    tips: 'Agarre prono (palmas hacia adelante). Sube hasta que la barbilla pase la barra.',
    videoSearch: 'dominadas pronación técnica',
  },
  'chin-ups': {
    name: 'Dominadas supinas (chin-ups)',
    type: 'bodyweight',
    equipment: ['barra dominadas'],
    primary: 'lats',
    secondary: ['biceps', 'upper-back'],
    tips: 'Agarre supino (palmas hacia ti). Más activación de bíceps que las pronadas.',
    videoSearch: 'chin ups técnica',
  },
  'pull-ups-neutral': {
    name: 'Dominadas agarre neutro',
    type: 'bodyweight',
    equipment: ['barra dominadas'],
    primary: 'lats',
    secondary: ['biceps', 'upper-back'],
    tips: 'Palmas enfrentadas. Agarre más cómodo para las muñecas.',
    videoSearch: 'neutral grip pull ups',
  },
  'pull-ups-weighted': {
    name: 'Dominadas lastradas',
    type: 'weight',
    equipment: ['barra dominadas', 'cinturón lastre'],
    primary: 'lats',
    secondary: ['biceps', 'upper-back', 'rear-deltoid', 'forearms'],
    tips: 'Mismo movimiento que dominadas normales. Control total en la bajada.',
    videoSearch: 'dominadas lastradas',
  },
  'barbell-row': {
    name: 'Remo con barra',
    type: 'weight',
    equipment: ['barra'],
    primary: 'lats',
    secondary: ['upper-back', 'rear-deltoid', 'biceps', 'lower-back'],
    tips: 'Espalda a 45 grados. Tira la barra hacia el ombligo. Aprieta escápulas.',
    videoSearch: 'remo con barra bent over row',
  },
  'barbell-row-supine': {
    name: 'Remo Yates (agarre supino)',
    type: 'weight',
    equipment: ['barra'],
    primary: 'lats',
    secondary: ['biceps', 'upper-back'],
    tips: 'Agarre supino, torso más erguido que el remo normal. Más bíceps.',
    videoSearch: 'yates row',
  },
  'pendlay-row': {
    name: 'Remo Pendlay',
    type: 'weight',
    equipment: ['barra'],
    primary: 'lats',
    secondary: ['upper-back', 'rear-deltoid', 'biceps', 'lower-back'],
    tips: 'Espalda paralela al suelo. La barra toca el suelo en cada rep. Movimiento explosivo.',
    videoSearch: 'pendlay row',
  },
  'dumbbell-row': {
    name: 'Remo con mancuerna a un brazo',
    type: 'weight',
    equipment: ['mancuerna', 'banco'],
    primary: 'lats',
    secondary: ['upper-back', 'rear-deltoid', 'biceps'],
    unilateral: true,
    tips: 'Rodilla y mano en el banco. Tira la mancuerna hacia la cadera.',
    videoSearch: 'remo mancuerna un brazo',
  },
  'seated-row-close': {
    name: 'Remo en polea baja agarre cerrado',
    type: 'weight',
    equipment: ['polea'],
    primary: 'lats',
    secondary: ['upper-back', 'biceps'],
    tips: 'Espalda recta. Tira el agarre hacia el ombligo. Aprieta escápulas.',
    videoSearch: 'seated cable row close grip',
  },
  'seated-row-wide': {
    name: 'Remo en polea agarre abierto',
    type: 'weight',
    equipment: ['polea'],
    primary: 'upper-back',
    secondary: ['lats', 'rear-deltoid', 'biceps'],
    tips: 'Agarre ancho, tira hacia el pecho. Más trapecios y romboides.',
    videoSearch: 'seated cable row wide grip',
  },
  'lat-pulldown-wide': {
    name: 'Jalón al pecho agarre ancho',
    type: 'weight',
    equipment: ['polea alta'],
    primary: 'lats',
    secondary: ['biceps', 'upper-back'],
    tips: 'Agarre ancho, tira la barra hacia el pecho. No te inclines demasiado.',
    videoSearch: 'lat pulldown wide grip',
  },
  'lat-pulldown-neutral': {
    name: 'Jalón al pecho agarre neutro',
    type: 'weight',
    equipment: ['polea alta'],
    primary: 'lats',
    secondary: ['biceps', 'upper-back'],
    tips: 'Agarre neutro (palmas enfrentadas). Tira hacia el pecho.',
    videoSearch: 'lat pulldown neutral grip',
  },
  'lat-pulldown-supine': {
    name: 'Jalón al pecho agarre supino',
    type: 'weight',
    equipment: ['polea alta'],
    primary: 'lats',
    secondary: ['biceps'],
    tips: 'Agarre supino, más estrecho. Más activación de bíceps.',
    videoSearch: 'lat pulldown supinated grip',
  },
  'lat-pulldown-close': {
    name: 'Jalón al pecho agarre cerrado',
    type: 'weight',
    equipment: ['polea alta'],
    primary: 'lats',
    secondary: ['biceps', 'upper-back'],
    tips: 'Agarre cerrado con triángulo. Tira hacia el pecho, aprieta abajo.',
    videoSearch: 'close grip lat pulldown',
  },
  'cable-row-high': {
    name: 'Remo en polea alta',
    type: 'weight',
    equipment: ['polea'],
    primary: 'upper-back',
    secondary: ['rear-deltoid', 'lats'],
    tips: 'Polea a la altura de la cara. Tira con codos altos.',
    videoSearch: 'high cable row face level',
  },
  'cable-pullover': {
    name: 'Pullover en polea',
    type: 'weight',
    equipment: ['polea alta'],
    primary: 'lats',
    secondary: ['chest', 'triceps'],
    tips: 'Brazos casi estirados. Tira la barra desde arriba hacia los muslos.',
    videoSearch: 'straight arm pulldown',
  },
  'dumbbell-pullover': {
    name: 'Pullover con mancuerna',
    type: 'weight',
    equipment: ['mancuerna', 'banco'],
    primary: 'lats',
    secondary: ['chest', 'triceps'],
    tips: 'Tumbado cruzado en el banco. Baja la mancuerna detrás de la cabeza.',
    videoSearch: 'dumbbell pullover',
  },
  't-bar-row': {
    name: 'Remo en T',
    type: 'weight',
    equipment: ['barra T'],
    primary: 'lats',
    secondary: ['upper-back', 'biceps', 'rear-deltoid'],
    tips: 'Agarra la barra T, pecho hacia adelante. Tira hacia el pecho.',
    videoSearch: 't-bar row',
  },

  // === BICEPS ===
  'barbell-curl': {
    name: 'Curl bíceps con barra',
    type: 'weight',
    equipment: ['barra'],
    primary: 'biceps',
    secondary: ['forearms'],
    tips: 'Codos pegados al cuerpo. No uses impulso. Baja controlado.',
    videoSearch: 'curl bíceps barra',
  },
  'ez-bar-curl': {
    name: 'Curl barra Z',
    type: 'weight',
    equipment: ['barra Z'],
    primary: 'biceps',
    secondary: ['forearms'],
    tips: 'Más cómodo para las muñecas que la barra recta.',
    videoSearch: 'ez bar curl',
  },
  'dumbbell-curl': {
    name: 'Curl mancuernas alterno',
    type: 'weight',
    equipment: ['mancuernas'],
    primary: 'biceps',
    secondary: ['forearms'],
    unilateral: true,
    tips: 'Alterna brazos. Supina la muñeca al subir. Control en la bajada.',
    videoSearch: 'curl mancuernas alterno',
  },
  'dumbbell-curl-seated': {
    name: 'Curl mancuernas sentado',
    type: 'weight',
    equipment: ['mancuernas', 'banco'],
    primary: 'biceps',
    secondary: ['forearms'],
    tips: 'Sentado elimina el impulso. Mayor aislamiento.',
    videoSearch: 'seated dumbbell curl',
  },
  'incline-curl': {
    name: 'Curl inclinado con mancuernas',
    type: 'weight',
    equipment: ['mancuernas', 'banco inclinado'],
    primary: 'biceps',
    secondary: ['forearms'],
    tips: 'Banco a 45 grados. Mayor estiramiento del bíceps. No uses impulso.',
    videoSearch: 'incline dumbbell curl',
  },
  'hammer-curl': {
    name: 'Curl martillo',
    type: 'weight',
    equipment: ['mancuernas'],
    primary: 'biceps',
    secondary: ['forearms'],
    tips: 'Agarre neutro (palmas enfrentadas). Trabaja el braquial y braquiorradial.',
    videoSearch: 'curl martillo mancuernas',
  },
  'hammer-curl-cable': {
    name: 'Curl martillo en polea',
    type: 'weight',
    equipment: ['polea', 'cuerda'],
    primary: 'biceps',
    secondary: ['forearms'],
    tips: 'Cuerda en polea baja. Agarre neutro, tira hacia los hombros.',
    videoSearch: 'cable hammer curl rope',
  },
  'concentration-curl': {
    name: 'Curl concentrado',
    type: 'weight',
    equipment: ['mancuerna'],
    primary: 'biceps',
    secondary: [],
    unilateral: true,
    tips: 'Sentado, codo apoyado en la rodilla. Máximo aislamiento de bíceps.',
    videoSearch: 'concentration curl',
  },
  'spider-curl': {
    name: 'Curl araña (spider curl)',
    type: 'weight',
    equipment: ['mancuernas', 'banco inclinado'],
    primary: 'biceps',
    secondary: [],
    tips: 'Pecho apoyado en banco inclinado, brazos colgando. Curl sin impulso.',
    videoSearch: 'spider curl',
  },
  'preacher-curl': {
    name: 'Curl predicador',
    type: 'weight',
    equipment: ['barra', 'banco predicador'],
    primary: 'biceps',
    secondary: ['forearms'],
    tips: 'Brazos apoyados en el pad. Control total, sin impulso posible.',
    videoSearch: 'preacher curl',
  },
  'curl-21s': {
    name: 'Curl 21s',
    type: 'weight',
    equipment: ['barra'],
    primary: 'biceps',
    secondary: ['forearms'],
    tips: '7 reps mitad inferior + 7 reps mitad superior + 7 reps completas = 21.',
    videoSearch: 'bicep curl 21s',
  },
  'bicep-machine': {
    name: 'Curl bíceps en máquina',
    type: 'weight',
    equipment: ['máquina'],
    primary: 'biceps',
    secondary: [],
    tips: 'Ajusta el asiento para que los codos queden alineados con el eje de la máquina.',
    videoSearch: 'bicep curl machine',
  },

  // === LEGS ===
  'squat-barbell': {
    name: 'Sentadilla con barra',
    type: 'weight',
    equipment: ['barra', 'rack'],
    primary: 'quads',
    secondary: ['glutes', 'hamstrings', 'core', 'lower-back'],
    tips: 'Barra en la espalda alta. Baja hasta que los muslos queden paralelos. Rodillas en línea con los pies.',
    videoSearch: 'sentadilla con barra técnica',
  },
  'squat-front': {
    name: 'Sentadilla frontal',
    type: 'weight',
    equipment: ['barra', 'rack'],
    primary: 'quads',
    secondary: ['glutes', 'core'],
    tips: 'Barra en las clavículas, codos altos. Más vertical que la sentadilla trasera.',
    videoSearch: 'front squat técnica',
  },
  'squat-pause': {
    name: 'Sentadilla con pausa',
    type: 'weight',
    equipment: ['barra', 'rack'],
    primary: 'quads',
    secondary: ['glutes', 'hamstrings', 'core'],
    tips: 'Pausa de 2-3 segundos en la posición más baja. Elimina el rebote.',
    videoSearch: 'pause squat',
  },
  'squat-goblet': {
    name: 'Sentadilla goblet',
    type: 'weight',
    equipment: ['mancuerna'],
    primary: 'quads',
    secondary: ['glutes', 'core'],
    tips: 'Sostén una mancuerna pegada al pecho. Buena para aprender la técnica.',
    videoSearch: 'goblet squat',
  },
  'squat-bulgarian': {
    name: 'Sentadilla búlgara',
    type: 'weight',
    equipment: ['mancuernas', 'banco'],
    primary: 'quads',
    secondary: ['glutes', 'hamstrings'],
    unilateral: true,
    tips: 'Pie trasero en el banco. Baja la rodilla trasera hacia el suelo.',
    videoSearch: 'sentadilla búlgara',
  },
  'squat-pistol': {
    name: 'Sentadilla pistola',
    type: 'bodyweight',
    equipment: [],
    primary: 'quads',
    secondary: ['glutes', 'hamstrings', 'core'],
    unilateral: true,
    tips: 'Una pierna. Baja controlado, pierna libre estirada al frente.',
    videoSearch: 'pistol squat',
  },
  'leg-press': {
    name: 'Prensa de piernas',
    type: 'weight',
    equipment: ['prensa'],
    primary: 'quads',
    secondary: ['glutes', 'hamstrings'],
    tips: 'Pies al ancho de hombros. No bloquees las rodillas arriba.',
    videoSearch: 'leg press técnica',
  },
  'leg-press-high': {
    name: 'Prensa de piernas (pies altos)',
    type: 'weight',
    equipment: ['prensa'],
    primary: 'glutes',
    secondary: ['hamstrings', 'quads'],
    tips: 'Pies más arriba en la plataforma. Más glúteos e isquiotibiales.',
    videoSearch: 'leg press high feet',
  },
  'leg-press-unilateral': {
    name: 'Prensa de piernas unilateral',
    type: 'weight',
    equipment: ['prensa'],
    primary: 'quads',
    secondary: ['glutes'],
    unilateral: true,
    tips: 'Una pierna a la vez. Menos peso que bilateral.',
    videoSearch: 'single leg press',
  },
  'leg-extension': {
    name: 'Extensiones de cuádriceps',
    type: 'weight',
    equipment: ['máquina'],
    primary: 'quads',
    secondary: [],
    tips: 'Extiende las piernas completamente. Control en la bajada.',
    videoSearch: 'leg extension machine',
  },
  'leg-curl': {
    name: 'Curl femoral tumbado',
    type: 'weight',
    equipment: ['máquina'],
    primary: 'hamstrings',
    secondary: ['calves'],
    tips: 'Tumbado boca abajo. Lleva los talones hacia los glúteos.',
    videoSearch: 'leg curl tumbado',
  },
  'leg-curl-seated': {
    name: 'Curl femoral sentado',
    type: 'weight',
    equipment: ['máquina'],
    primary: 'hamstrings',
    secondary: [],
    tips: 'Sentado, piernas sobre el pad. Mayor estiramiento que tumbado.',
    videoSearch: 'seated leg curl',
  },
  'lunges-walking': {
    name: 'Zancadas caminando',
    type: 'weight',
    equipment: ['mancuernas'],
    primary: 'quads',
    secondary: ['glutes', 'hamstrings'],
    tips: 'Paso largo, rodilla trasera casi toca el suelo. Alterna piernas.',
    videoSearch: 'walking lunges mancuernas',
  },
  'lunges-barbell': {
    name: 'Zancadas con barra',
    type: 'weight',
    equipment: ['barra'],
    primary: 'quads',
    secondary: ['glutes', 'hamstrings'],
    tips: 'Barra en la espalda. Paso largo hacia adelante.',
    videoSearch: 'barbell lunges',
  },
  'step-ups': {
    name: 'Step-ups con mancuernas',
    type: 'weight',
    equipment: ['mancuernas', 'banco'],
    primary: 'quads',
    secondary: ['glutes'],
    unilateral: true,
    tips: 'Sube al banco con una pierna. No te impulses con la pierna de abajo.',
    videoSearch: 'step ups mancuernas',
  },
  'hip-thrust': {
    name: 'Hip thrust con barra',
    type: 'weight',
    equipment: ['barra', 'banco'],
    primary: 'glutes',
    secondary: ['hamstrings', 'core'],
    tips: 'Espalda alta en el banco, barra en la cadera. Empuja hasta extensión completa de cadera.',
    videoSearch: 'hip thrust barra técnica',
  },
  'rdl-barbell': {
    name: 'Peso muerto rumano con barra',
    type: 'weight',
    equipment: ['barra'],
    primary: 'hamstrings',
    secondary: ['glutes', 'lower-back'],
    optional: true,
    tips: 'Piernas casi rectas, ligera flexión de rodillas. Baja la barra por las piernas, espalda recta.',
    videoSearch: 'peso muerto rumano barra',
  },
  'rdl-dumbbell': {
    name: 'Peso muerto rumano con mancuernas',
    type: 'weight',
    equipment: ['mancuernas'],
    primary: 'hamstrings',
    secondary: ['glutes', 'lower-back'],
    optional: true,
    tips: 'Igual que con barra pero con mancuernas a los lados.',
    videoSearch: 'romanian deadlift dumbbell',
  },
  'deadlift': {
    name: 'Peso muerto convencional',
    type: 'weight',
    equipment: ['barra'],
    primary: 'lower-back',
    secondary: ['glutes', 'hamstrings', 'quads', 'upper-back', 'forearms'],
    optional: true,
    tips: 'Barra pegada a las espinillas. Empuja el suelo con los pies. Espalda neutra siempre.',
    videoSearch: 'peso muerto convencional técnica',
  },
  'calf-raise-standing': {
    name: 'Elevación de gemelos de pie',
    type: 'weight',
    equipment: ['máquina'],
    primary: 'calves',
    secondary: [],
    tips: 'Sube hasta ponerte de puntillas. Pausa arriba 1 segundo. Baja estirando.',
    videoSearch: 'standing calf raise',
  },
  'calf-raise-seated': {
    name: 'Gemelos sentado',
    type: 'weight',
    equipment: ['máquina'],
    primary: 'calves',
    secondary: [],
    tips: 'Trabaja más el sóleo. Rango completo de movimiento.',
    videoSearch: 'seated calf raise',
  },
  'adductor-machine': {
    name: 'Aductores en máquina',
    type: 'weight',
    equipment: ['máquina'],
    primary: 'adductors',
    secondary: [],
    tips: 'Cierra las piernas contra la resistencia. Control en la apertura.',
    videoSearch: 'adductor machine',
  },
  'abductor-machine': {
    name: 'Abductores en máquina',
    type: 'weight',
    equipment: ['máquina'],
    primary: 'abductors',
    secondary: ['glutes'],
    tips: 'Abre las piernas contra la resistencia. Aprieta arriba.',
    videoSearch: 'abductor machine',
  },
  'hack-squat': {
    name: 'Sentadilla hack',
    type: 'weight',
    equipment: ['máquina hack'],
    primary: 'quads',
    secondary: ['glutes'],
    tips: 'Espalda apoyada en el respaldo. Pies adelantados. Baja profundo.',
    videoSearch: 'hack squat machine',
  },

  // === ABS / CORE ===
  'crunch-cable': {
    name: 'Crunch en polea',
    type: 'weight',
    equipment: ['polea alta', 'cuerda'],
    primary: 'abs',
    secondary: ['obliques'],
    tips: 'De rodillas, tira la cuerda hacia abajo flexionando el tronco. No tires con los brazos.',
    videoSearch: 'cable crunch',
  },
  'plank': {
    name: 'Plancha abdominal',
    type: 'bodyweight',
    equipment: [],
    primary: 'core',
    secondary: ['abs', 'obliques', 'shoulders'],
    progressionType: 'time',
    tips: 'Cuerpo recto como tabla. Aprieta abdomen y glúteos. No dejes caer la cadera.',
    videoSearch: 'plancha abdominal',
  },
  'side-plank': {
    name: 'Plancha lateral',
    type: 'bodyweight',
    equipment: [],
    primary: 'obliques',
    secondary: ['core', 'shoulders'],
    progressionType: 'time',
    tips: 'De lado, apoyado en antebrazo. Cadera arriba, cuerpo en línea recta.',
    videoSearch: 'plancha lateral',
  },
  'ab-wheel': {
    name: 'Ab wheel (rueda abdominal)',
    type: 'bodyweight',
    equipment: ['rueda abdominal'],
    primary: 'abs',
    secondary: ['core', 'lats', 'shoulders'],
    tips: 'De rodillas, rueda hacia adelante manteniendo la espalda recta. Vuelve contrayendo el abdomen.',
    videoSearch: 'ab wheel rollout',
  },
  'hanging-leg-raise': {
    name: 'Elevación de piernas colgado',
    type: 'bodyweight',
    equipment: ['barra dominadas'],
    primary: 'abs',
    secondary: ['hip-flexors', 'obliques'],
    tips: 'Colgado de la barra, sube las piernas rectas hasta 90 grados. Control en la bajada.',
    videoSearch: 'hanging leg raise',
  },
  'hollow-hold': {
    name: 'Hollow hold',
    type: 'bodyweight',
    equipment: [],
    primary: 'core',
    secondary: ['abs', 'hip-flexors'],
    progressionType: 'time',
    tips: 'Tumbado boca arriba, espalda baja pegada al suelo, piernas y brazos extendidos y elevados.',
    videoSearch: 'hollow body hold',
  },
  'dragon-flag': {
    name: 'Dragon flags',
    type: 'bodyweight',
    equipment: ['banco'],
    primary: 'core',
    secondary: ['abs', 'hip-flexors'],
    tips: 'Agárrate al banco detrás de la cabeza. Sube el cuerpo recto y baja controlado.',
    videoSearch: 'dragon flag',
  },
  'l-sit': {
    name: 'L-sit hold',
    type: 'bodyweight',
    equipment: ['paralelas'],
    primary: 'core',
    secondary: ['abs', 'hip-flexors', 'triceps', 'quads'],
    progressionType: 'time',
    tips: 'En paralelas, levanta las piernas rectas al frente. Mantén la posición.',
    videoSearch: 'l-sit hold paralelas',
  },
  'farmers-walk': {
    name: "Farmer's walk",
    type: 'weight',
    equipment: ['mancuernas'],
    primary: 'forearms',
    secondary: ['upper-back', 'core', 'shoulders'],
    progressionType: 'distance',
    tips: 'Mancuernas pesadas a los lados. Camina recto, hombros atrás, core apretado.',
    videoSearch: 'farmers walk',
  },

  // === CALISTHENICS SKILLS ===
  'frog-stand': {
    name: 'Frog stand (posición de rana)',
    type: 'calisthenics',
    equipment: [],
    primary: 'shoulders',
    secondary: ['wrists', 'core', 'triceps'],
    progressionType: 'time',
    tips: 'Manos en el suelo, rodillas apoyadas en los codos. Inclínate hacia adelante para levantar los pies.',
    videoSearch: 'frog stand tutorial',
  },
  'frog-to-handstand': {
    name: 'Frog to handstand (progresión)',
    type: 'calisthenics',
    equipment: [],
    primary: 'shoulders',
    secondary: ['wrists', 'core', 'triceps'],
    progressionType: 'variant',
    variants: ['Frog hold 10s', 'Frog elevando cadera', 'Frog a vertical parcial', 'Frog a handstand'],
    tips: 'Desde frog, lentamente eleva la cadera y extiende las piernas hacia arriba.',
    videoSearch: 'frog stand to handstand progression',
  },
  'handstand-wall': {
    name: 'Handstand contra pared',
    type: 'calisthenics',
    equipment: ['pared'],
    primary: 'shoulders',
    secondary: ['core', 'triceps', 'wrists'],
    progressionType: 'time',
    variants: ['Pecho a pared', 'Espalda a pared', 'Con toques de hombro'],
    tips: 'Pecho a pared es más fácil. Brazos bloqueados, empuja el suelo.',
    videoSearch: 'wall handstand progression',
  },
  'handstand-kick-up': {
    name: 'Kick-up a handstand',
    type: 'calisthenics',
    equipment: ['pared'],
    primary: 'shoulders',
    secondary: ['core', 'hip-flexors'],
    tips: 'Manos en el suelo, una pierna impulsa, la otra guía. Busca la pared.',
    videoSearch: 'handstand kick up against wall',
  },
  'tuck-front-lever': {
    name: 'Tuck front lever hold',
    type: 'calisthenics',
    equipment: ['barra dominadas'],
    primary: 'lats',
    secondary: ['core', 'biceps', 'rear-deltoid'],
    progressionType: 'time',
    variants: ['Tuck', 'Advanced tuck', 'Una pierna', 'Straddle', 'Full'],
    tips: 'Colgado de la barra, lleva el cuerpo horizontal con rodillas al pecho.',
    videoSearch: 'tuck front lever tutorial',
  },
  'front-lever-raises': {
    name: 'Front lever raises (tuck)',
    type: 'calisthenics',
    equipment: ['barra dominadas'],
    primary: 'lats',
    secondary: ['core', 'biceps'],
    tips: 'Desde colgado, sube a posición de tuck front lever y baja. Control total.',
    videoSearch: 'front lever raises tuck',
  },
  'front-lever-rows': {
    name: 'Remo en front lever (tuck)',
    type: 'calisthenics',
    equipment: ['barra dominadas'],
    primary: 'lats',
    secondary: ['core', 'biceps', 'upper-back'],
    tips: 'Mantén posición de tuck front lever y haz remos hacia la barra.',
    videoSearch: 'tuck front lever rows',
  },
  'pseudo-planche-pushups': {
    name: 'Pseudo planche push-ups',
    type: 'calisthenics',
    equipment: [],
    primary: 'front-deltoid',
    secondary: ['chest', 'triceps', 'core'],
    tips: 'Manos a la altura de la cadera, dedos hacia los pies. Lagartijas inclinadas hacia adelante.',
    videoSearch: 'pseudo planche push ups',
  },
  'tuck-planche': {
    name: 'Tuck planche hold',
    type: 'calisthenics',
    equipment: ['paralelas'],
    primary: 'front-deltoid',
    secondary: ['chest', 'triceps', 'core', 'wrists'],
    progressionType: 'time',
    variants: ['Lean', 'Tuck', 'Advanced tuck', 'Straddle', 'Full'],
    tips: 'En paralelas, inclínate hacia adelante y levanta las rodillas al pecho, pies del suelo.',
    videoSearch: 'tuck planche hold tutorial',
  },
  'planche-lean': {
    name: 'Planche lean',
    type: 'calisthenics',
    equipment: [],
    primary: 'front-deltoid',
    secondary: ['chest', 'wrists', 'core'],
    progressionType: 'time',
    tips: 'Posición de lagartija, inclínate hacia adelante manteniendo brazos rectos. Los hombros pasan las manos.',
    videoSearch: 'planche lean tutorial',
  },
  'muscle-up-negative': {
    name: 'Muscle-up negativas',
    type: 'calisthenics',
    equipment: ['barra dominadas'],
    primary: 'lats',
    secondary: ['chest', 'triceps', 'core'],
    tips: 'Sube como puedas (salto o impulso) y baja muy lento la fase de transición.',
    videoSearch: 'muscle up negative progression',
  },
  'wrist-warmup': {
    name: 'Calentamiento de muñecas',
    type: 'calisthenics',
    equipment: [],
    primary: 'wrists',
    secondary: ['forearms'],
    progressionType: 'time',
    tips: 'Círculos, flexiones/extensiones, presión en el suelo. Esencial antes de calistenia.',
    videoSearch: 'wrist warm up calisthenics',
  },
  'dead-hang': {
    name: 'Dead hangs',
    type: 'bodyweight',
    equipment: ['barra dominadas'],
    primary: 'forearms',
    secondary: ['lats', 'shoulders'],
    progressionType: 'time',
    tips: 'Colgado de la barra, brazos estirados. Trabaja agarre y descomprime la columna.',
    videoSearch: 'dead hang',
  },
};

// ============================================================
// ROUTINES - 4 weeks × 5 days
// ============================================================

const ROUTINES_SEBASTIAN = {
  name: 'Rutina de Sebastián',
  weeks: [
    // ===== WEEK 1 =====
    {
      days: [
        // --- Day 1: Push ---
        {
          name: 'Empuje',
          focus: 'Pecho, hombro, tríceps',
          dayNumber: 1,
          pairs: [
            { a: { id: 'bench-press-barbell', sets: 4, reps: '6-8' }, b: { id: 'face-pulls', sets: 3, reps: '15' } },
            { a: { id: 'incline-bench-dumbbell', sets: 3, reps: '8-10' }, b: { id: 'shrugs-dumbbell', sets: 3, reps: '12' } },
            { a: { id: 'dips', sets: 3, reps: '8-12' }, b: { id: 'lateral-raises', sets: 3, reps: '12-15' } },
            { a: { id: 'ohp-barbell', sets: 3, reps: '8-10' }, b: { id: 'wrist-curls', sets: 2, reps: '15' } },
            { a: { id: 'triceps-pushdown', sets: 3, reps: '10-12' }, b: { id: 'crunch-cable', sets: 3, reps: '12' } },
          ]
        },
        // --- Day 2: Legs ---
        {
          name: 'Pierna',
          focus: 'Cuádriceps, glúteos, isquio, gemelos',
          dayNumber: 2,
          pairs: [
            { a: { id: 'squat-barbell', sets: 4, reps: '8-10' }, b: { id: 'calf-raise-standing', sets: 4, reps: '12-15' } },
            { a: { id: 'hip-thrust', sets: 3, reps: '10-12' }, b: { id: 'crunch-cable', sets: 3, reps: '12' } },
            { a: { id: 'leg-curl', sets: 3, reps: '10-12' }, b: { id: 'leg-extension', sets: 3, reps: '10-12' } },
            { a: { id: 'rdl-barbell', sets: 3, reps: '10-12', optional: true, altId: 'leg-curl-seated' }, b: { id: 'abductor-machine', sets: 3, reps: '12' } },
            { a: { id: 'lunges-walking', sets: 3, reps: '10/pierna' }, b: { id: 'calf-raise-seated', sets: 3, reps: '15' } },
          ]
        },
        // --- Day 3: Pull ---
        {
          name: 'Tirón',
          focus: 'Espalda, bíceps',
          dayNumber: 3,
          pairs: [
            { a: { id: 'pull-ups', sets: 4, reps: 'max' }, b: { id: 'crunch-cable', sets: 3, reps: '12' } },
            { a: { id: 'barbell-row', sets: 4, reps: '6-8' }, b: { id: 'barbell-curl', sets: 3, reps: '8-10' } },
            { a: { id: 'lat-pulldown-neutral', sets: 3, reps: '10-12' }, b: { id: 'hammer-curl', sets: 3, reps: '10-12' } },
            { a: { id: 'dumbbell-row', sets: 3, reps: '8-10' }, b: { id: 'incline-curl', sets: 3, reps: '10-12' } },
            { a: { id: 'cable-pullover', sets: 3, reps: '12-15' }, b: { id: 'reverse-curls', sets: 2, reps: '12' } },
          ]
        },
        // --- Day 4: Calisthenics ---
        {
          name: 'Calistenia / Skills',
          focus: 'Handstand, front lever, planche',
          dayNumber: 4,
          isCalisthenics: true,
          blocks: [
            {
              name: 'Handstand',
              duration: '15 min',
              exercises: [
                { id: 'wrist-warmup', instruction: 'Calentamiento', time: '2 min' },
                { id: 'frog-stand', instruction: 'Frog stand holds', sets: '4-6', reps: 'max tiempo' },
                { id: 'frog-to-handstand', instruction: 'Progresión frog → vertical', sets: 4, reps: '3-5 intentos' },
                { id: 'handstand-wall', instruction: 'Pecho a pared', sets: 3, reps: 'max tiempo', variant: 'Pecho a pared' },
              ]
            },
            {
              name: 'Front Lever',
              duration: '15 min',
              exercises: [
                { id: 'tuck-front-lever', instruction: 'Tuck front lever hold', sets: 4, reps: 'max tiempo' },
                { id: 'front-lever-raises', instruction: 'Front lever raises (tuck)', sets: 3, reps: '5-8' },
                { id: 'front-lever-rows', instruction: 'Remo en tuck FL', sets: 3, reps: '5-8' },
              ]
            },
            {
              name: 'Planche',
              duration: '15 min',
              exercises: [
                { id: 'pseudo-planche-pushups', instruction: 'Pseudo planche push-ups', sets: 3, reps: '8-12' },
                { id: 'tuck-planche', instruction: 'Tuck planche hold', sets: 4, reps: 'max tiempo' },
                { id: 'planche-lean', instruction: 'Planche lean', sets: 3, reps: '15-20s' },
              ]
            },
            {
              name: 'Complementos',
              duration: '15 min',
              exercises: [
                { id: 'l-sit', instruction: 'L-sit hold', sets: 3, reps: 'max tiempo' },
                { id: 'muscle-up-negative', instruction: 'Muscle-up negativas', sets: 3, reps: '3-5' },
                { id: 'dragon-flag', instruction: 'Dragon flags', sets: 3, reps: '8-10' },
              ]
            },
          ]
        },
        // --- Day 5: Full Body ---
        {
          name: 'Full Body (hombro/espalda alta)',
          focus: 'Full body con énfasis en hombro y espalda alta',
          dayNumber: 5,
          pairs: [
            { a: { id: 'ohp-barbell', sets: 4, reps: '6-8' }, b: { id: 'pull-ups', sets: 4, reps: 'max' } },
            { a: { id: 'upright-row', sets: 3, reps: '10-12' }, b: { id: 'dips', sets: 3, reps: '10-12' } },
            { a: { id: 'squat-goblet', sets: 3, reps: '12' }, b: { id: 'face-pulls', sets: 3, reps: '15' } },
            { a: { id: 'barbell-curl', sets: 3, reps: '10-12' }, b: { id: 'triceps-pushdown', sets: 3, reps: '10-12' } },
            { a: { id: 'farmers-walk', sets: 3, reps: '30m' }, b: { id: 'plank', sets: 3, reps: '45s' } },
          ]
        },
      ]
    },
    // ===== WEEK 2 =====
    {
      days: [
        // --- Day 1: Push ---
        {
          name: 'Empuje',
          focus: 'Pecho, hombro, tríceps',
          dayNumber: 1,
          pairs: [
            { a: { id: 'incline-bench-barbell', sets: 4, reps: '8-10' }, b: { id: 'band-pull-aparts', sets: 3, reps: '15' } },
            { a: { id: 'bench-press-dumbbell', sets: 3, reps: '10-12' }, b: { id: 'shrugs-dumbbell', sets: 3, reps: '12' } },
            { a: { id: 'ohp-dumbbell-seated', sets: 3, reps: '8-10' }, b: { id: 'lateral-raises-incline', sets: 3, reps: '12-15' } },
            { a: { id: 'dips', sets: 3, reps: '10-12' }, b: { id: 'plank', sets: 3, reps: '30-45s' } },
            { a: { id: 'triceps-overhead', sets: 3, reps: '10-12' }, b: { id: 'front-raises', sets: 3, reps: '12' } },
          ]
        },
        // --- Day 2: Legs ---
        {
          name: 'Pierna',
          focus: 'Cuádriceps, glúteos, isquio, gemelos',
          dayNumber: 2,
          pairs: [
            { a: { id: 'squat-front', sets: 4, reps: '6-8' }, b: { id: 'calf-raise-seated', sets: 4, reps: '15' } },
            { a: { id: 'hip-thrust', sets: 3, reps: '8-10' }, b: { id: 'hanging-leg-raise', sets: 3, reps: '10' } },
            { a: { id: 'squat-bulgarian', sets: 3, reps: '8-10/pierna' }, b: { id: 'leg-curl-seated', sets: 3, reps: '10-12' } },
            { a: { id: 'leg-press-high', sets: 3, reps: '12-15' }, b: { id: 'adductor-machine', sets: 3, reps: '12' } },
            { a: { id: 'step-ups', sets: 3, reps: '10/pierna' }, b: { id: 'calf-raise-standing', sets: 3, reps: '12-15' } },
          ]
        },
        // --- Day 3: Pull ---
        {
          name: 'Tirón',
          focus: 'Espalda, bíceps',
          dayNumber: 3,
          pairs: [
            { a: { id: 'chin-ups', sets: 4, reps: 'max' }, b: { id: 'hanging-leg-raise', sets: 3, reps: '10' } },
            { a: { id: 't-bar-row', sets: 4, reps: '8-10' }, b: { id: 'dumbbell-curl', sets: 3, reps: '10-12' } },
            { a: { id: 'lat-pulldown-wide', sets: 3, reps: '10-12' }, b: { id: 'concentration-curl', sets: 3, reps: '10-12' } },
            { a: { id: 'seated-row-close', sets: 3, reps: '10-12' }, b: { id: 'spider-curl', sets: 3, reps: '10-12' } },
            { a: { id: 'face-pulls', sets: 3, reps: '15' }, b: { id: 'wrist-curls', sets: 2, reps: '15' } },
          ]
        },
        // --- Day 4: Calisthenics ---
        {
          name: 'Calistenia / Skills',
          focus: 'Handstand, front lever, planche',
          dayNumber: 4,
          isCalisthenics: true,
          blocks: [
            {
              name: 'Handstand',
              duration: '15 min',
              exercises: [
                { id: 'wrist-warmup', instruction: 'Calentamiento', time: '2 min' },
                { id: 'frog-stand', instruction: 'Frog stand holds (más tiempo)', sets: '4-6', reps: 'max tiempo' },
                { id: 'handstand-kick-up', instruction: 'Kick-ups a pared', sets: 5, reps: '3-5 intentos' },
                { id: 'handstand-wall', instruction: 'Pecho a pared', sets: 3, reps: 'max tiempo', variant: 'Pecho a pared' },
              ]
            },
            {
              name: 'Front Lever',
              duration: '15 min',
              exercises: [
                { id: 'tuck-front-lever', instruction: 'Tuck front lever hold (más tiempo)', sets: 4, reps: 'max tiempo' },
                { id: 'front-lever-raises', instruction: 'Front lever raises', sets: 3, reps: '5-8' },
                { id: 'front-lever-rows', instruction: 'Remo en tuck FL', sets: 3, reps: '5-8' },
              ]
            },
            {
              name: 'Planche',
              duration: '15 min',
              exercises: [
                { id: 'pseudo-planche-pushups', instruction: 'Pseudo planche push-ups', sets: 3, reps: '8-12' },
                { id: 'tuck-planche', instruction: 'Tuck planche (intentar más tiempo)', sets: 4, reps: 'max tiempo' },
                { id: 'planche-lean', instruction: 'Planche lean', sets: 3, reps: '15-20s' },
              ]
            },
            {
              name: 'Complementos',
              duration: '15 min',
              exercises: [
                { id: 'l-sit', instruction: 'L-sit hold', sets: 3, reps: 'max tiempo' },
                { id: 'muscle-up-negative', instruction: 'Muscle-up negativas', sets: 3, reps: '3-5' },
                { id: 'hanging-leg-raise', instruction: 'Hanging leg raise', sets: 3, reps: '10' },
              ]
            },
          ]
        },
        // --- Day 5: Full Body ---
        {
          name: 'Full Body (pecho/brazos)',
          focus: 'Full body con énfasis en pecho y brazos',
          dayNumber: 5,
          pairs: [
            { a: { id: 'bench-press-dumbbell', sets: 4, reps: '8-10' }, b: { id: 'dumbbell-row', sets: 4, reps: '8-10' } },
            { a: { id: 'hammer-curl', sets: 3, reps: '10-12' }, b: { id: 'dips', sets: 3, reps: '10-12' } },
            { a: { id: 'squat-bulgarian', sets: 3, reps: '8/pierna' }, b: { id: 'lateral-raises', sets: 3, reps: '12-15' } },
            { a: { id: 'preacher-curl', sets: 3, reps: '10-12' }, b: { id: 'skull-crushers', sets: 3, reps: '10-12' } },
            { a: { id: 'rdl-barbell', sets: 3, reps: '12', optional: true, altId: 'leg-curl' }, b: { id: 'crunch-cable', sets: 3, reps: '15' } },
          ]
        },
      ]
    },
    // ===== WEEK 3 =====
    {
      days: [
        // --- Day 1: Push ---
        {
          name: 'Empuje',
          focus: 'Pecho, hombro, tríceps',
          dayNumber: 1,
          pairs: [
            { a: { id: 'bench-press-dumbbell', sets: 4, reps: '6-8' }, b: { id: 'face-pulls', sets: 3, reps: '15' } },
            { a: { id: 'incline-bench-barbell', sets: 3, reps: '6-8' }, b: { id: 'shrugs-barbell', sets: 3, reps: '12' } },
            { a: { id: 'ohp-barbell', sets: 3, reps: '6-8' }, b: { id: 'lateral-raises-cable', sets: 3, reps: '12-15' } },
            { a: { id: 'dumbbell-flyes', sets: 3, reps: '12-15' }, b: { id: 'crunch-cable', sets: 3, reps: '12' } },
            { a: { id: 'dips-weighted', sets: 3, reps: '6-8' }, b: { id: 'triceps-pushdown', sets: 3, reps: '10-12' } },
          ]
        },
        // --- Day 2: Legs ---
        {
          name: 'Pierna',
          focus: 'Cuádriceps, glúteos, isquio, gemelos',
          dayNumber: 2,
          pairs: [
            { a: { id: 'squat-pause', sets: 4, reps: '6-8' }, b: { id: 'calf-raise-standing', sets: 4, reps: '12-15' } },
            { a: { id: 'hip-thrust', sets: 3, reps: '10-12' }, b: { id: 'ab-wheel', sets: 3, reps: '10' } },
            { a: { id: 'rdl-barbell', sets: 3, reps: '8-10', optional: true, altId: 'leg-curl' }, b: { id: 'leg-extension', sets: 3, reps: '12-15' } },
            { a: { id: 'leg-press-unilateral', sets: 3, reps: '10/pierna' }, b: { id: 'abductor-machine', sets: 3, reps: '12' } },
            { a: { id: 'lunges-walking', sets: 3, reps: '10/pierna' }, b: { id: 'calf-raise-seated', sets: 3, reps: '15' } },
          ]
        },
        // --- Day 3: Pull ---
        {
          name: 'Tirón',
          focus: 'Espalda, bíceps',
          dayNumber: 3,
          pairs: [
            { a: { id: 'pull-ups-weighted', sets: 4, reps: '5-6' }, b: { id: 'ab-wheel', sets: 3, reps: '10' } },
            { a: { id: 'pendlay-row', sets: 4, reps: '5-6' }, b: { id: 'ez-bar-curl', sets: 3, reps: '8-10' } },
            { a: { id: 'lat-pulldown-supine', sets: 3, reps: '10-12' }, b: { id: 'hammer-curl-cable', sets: 3, reps: '10-12' } },
            { a: { id: 'dumbbell-row', sets: 3, reps: '8-10' }, b: { id: 'preacher-curl', sets: 3, reps: '10-12' } },
            { a: { id: 'dumbbell-pullover', sets: 3, reps: '10-12' }, b: { id: 'reverse-curls', sets: 2, reps: '12' } },
          ]
        },
        // --- Day 4: Calisthenics ---
        {
          name: 'Calistenia / Skills',
          focus: 'Handstand, front lever, planche',
          dayNumber: 4,
          isCalisthenics: true,
          blocks: [
            {
              name: 'Handstand',
              duration: '15 min',
              exercises: [
                { id: 'wrist-warmup', instruction: 'Calentamiento', time: '2 min' },
                { id: 'frog-to-handstand', instruction: 'Frog → handstand intentos', sets: '5-6', reps: '3-5 intentos' },
                { id: 'handstand-wall', instruction: 'Espalda a pared (más difícil)', sets: 3, reps: 'max tiempo', variant: 'Espalda a pared' },
              ]
            },
            {
              name: 'Front Lever',
              duration: '15 min',
              exercises: [
                { id: 'tuck-front-lever', instruction: 'Advanced tuck o una pierna', sets: 4, reps: 'max tiempo', variant: 'Advanced tuck' },
                { id: 'front-lever-raises', instruction: 'FL raises (advanced tuck)', sets: 3, reps: '5-8' },
                { id: 'front-lever-rows', instruction: 'Remo en advanced tuck FL', sets: 3, reps: '5-8' },
              ]
            },
            {
              name: 'Planche',
              duration: '15 min',
              exercises: [
                { id: 'pseudo-planche-pushups', instruction: 'PPPU (manos más atrás)', sets: 3, reps: '8-12' },
                { id: 'tuck-planche', instruction: 'Tuck planche hold', sets: 4, reps: 'max tiempo', variant: 'Tuck' },
                { id: 'planche-lean', instruction: 'Lean más profundo', sets: 3, reps: '15-20s' },
              ]
            },
            {
              name: 'Complementos',
              duration: '15 min',
              exercises: [
                { id: 'l-sit', instruction: 'L-sit hold', sets: 3, reps: 'max tiempo' },
                { id: 'muscle-up-negative', instruction: 'Muscle-up negativas', sets: 3, reps: '3-5' },
                { id: 'dragon-flag', instruction: 'Dragon flags', sets: 3, reps: '8-10' },
              ]
            },
          ]
        },
        // --- Day 5: Full Body ---
        {
          name: 'Full Body (pierna/core)',
          focus: 'Full body con énfasis en pierna y core',
          dayNumber: 5,
          pairs: [
            { a: { id: 'squat-barbell', sets: 4, reps: '8-10' }, b: { id: 'ohp-dumbbell-standing', sets: 4, reps: '8-10' } },
            { a: { id: 'hip-thrust', sets: 3, reps: '8-10' }, b: { id: 'face-pulls', sets: 3, reps: '15' } },
            { a: { id: 'leg-press', sets: 3, reps: '12' }, b: { id: 'barbell-curl', sets: 3, reps: '10-12' } },
            { a: { id: 'rdl-barbell', sets: 3, reps: '10-12', optional: true, altId: 'leg-curl' }, b: { id: 'triceps-pushdown', sets: 3, reps: '10-12' } },
            { a: { id: 'farmers-walk', sets: 3, reps: '30m' }, b: { id: 'hanging-leg-raise', sets: 3, reps: '10' } },
          ]
        },
      ]
    },
    // ===== WEEK 4 =====
    {
      days: [
        // --- Day 1: Push ---
        {
          name: 'Empuje',
          focus: 'Pecho, hombro, tríceps',
          dayNumber: 1,
          pairs: [
            { a: { id: 'incline-bench-dumbbell', sets: 4, reps: '10-12' }, b: { id: 'band-pull-aparts', sets: 3, reps: '15' } },
            { a: { id: 'bench-press-barbell-pause', sets: 3, reps: '6-8' }, b: { id: 'lateral-raises', sets: 3, reps: '12-15' } },
            { a: { id: 'ohp-dumbbell-standing', sets: 3, reps: '10-12' }, b: { id: 'shrugs-dumbbell', sets: 3, reps: '12' } },
            { a: { id: 'dips', sets: 3, reps: 'max' }, b: { id: 'ab-wheel', sets: 3, reps: '12' } },
            { a: { id: 'skull-crushers', sets: 3, reps: '8-10' }, b: { id: 'wrist-curls', sets: 2, reps: '15' } },
          ]
        },
        // --- Day 2: Legs ---
        {
          name: 'Pierna',
          focus: 'Cuádriceps, glúteos, isquio, gemelos',
          dayNumber: 2,
          pairs: [
            { a: { id: 'squat-barbell', sets: 4, reps: '10-12' }, b: { id: 'calf-raise-seated', sets: 4, reps: '15' } },
            { a: { id: 'hip-thrust', sets: 3, reps: '6-8' }, b: { id: 'side-plank', sets: 3, reps: '30s/lado' } },
            { a: { id: 'squat-bulgarian', sets: 3, reps: '8/pierna' }, b: { id: 'leg-curl', sets: 3, reps: '10-12' } },
            { a: { id: 'leg-extension', sets: 3, reps: '12-15' }, b: { id: 'adductor-machine', sets: 3, reps: '12' } },
            { a: { id: 'rdl-barbell', sets: 3, reps: '12', optional: true, altId: 'leg-curl-seated' }, b: { id: 'calf-raise-standing', sets: 3, reps: '12-15' } },
          ]
        },
        // --- Day 3: Pull ---
        {
          name: 'Tirón',
          focus: 'Espalda, bíceps',
          dayNumber: 3,
          pairs: [
            { a: { id: 'pull-ups-neutral', sets: 4, reps: 'max' }, b: { id: 'plank', sets: 3, reps: '45s' } },
            { a: { id: 'barbell-row-supine', sets: 4, reps: '8-10' }, b: { id: 'dumbbell-curl-seated', sets: 3, reps: '10-12' } },
            { a: { id: 'lat-pulldown-close', sets: 3, reps: '10-12' }, b: { id: 'hammer-curl', sets: 3, reps: '10-12' } },
            { a: { id: 'cable-row-high', sets: 3, reps: '10-12' }, b: { id: 'curl-21s', sets: 3, reps: '21' } },
            { a: { id: 'shrugs-barbell', sets: 3, reps: '12' }, b: { id: 'wrist-curls', sets: 2, reps: '15' } },
          ]
        },
        // --- Day 4: Calisthenics ---
        {
          name: 'Calistenia / Skills',
          focus: 'Handstand, front lever, planche',
          dayNumber: 4,
          isCalisthenics: true,
          blocks: [
            {
              name: 'Handstand',
              duration: '15 min',
              exercises: [
                { id: 'wrist-warmup', instruction: 'Calentamiento', time: '2 min' },
                { id: 'frog-to-handstand', instruction: 'Frog → handstand (intentar libre)', sets: '5-6', reps: '3-5 intentos' },
                { id: 'handstand-wall', instruction: 'Espalda a pared + toques de hombro', sets: 3, reps: 'max tiempo', variant: 'Con toques de hombro' },
              ]
            },
            {
              name: 'Front Lever',
              duration: '15 min',
              exercises: [
                { id: 'tuck-front-lever', instruction: 'Advanced tuck / una pierna', sets: 4, reps: 'max tiempo', variant: 'Una pierna' },
                { id: 'front-lever-raises', instruction: 'FL raises (avanzado)', sets: 3, reps: '5-8' },
                { id: 'front-lever-rows', instruction: 'Remo en FL avanzado', sets: 3, reps: '5-8' },
              ]
            },
            {
              name: 'Planche',
              duration: '15 min',
              exercises: [
                { id: 'pseudo-planche-pushups', instruction: 'PPPU avanzado', sets: 3, reps: '8-12' },
                { id: 'tuck-planche', instruction: 'Tuck planche (intentar advanced)', sets: 4, reps: 'max tiempo', variant: 'Advanced tuck' },
                { id: 'planche-lean', instruction: 'Lean máximo', sets: 3, reps: '15-20s' },
              ]
            },
            {
              name: 'Complementos',
              duration: '15 min',
              exercises: [
                { id: 'l-sit', instruction: 'L-sit hold', sets: 3, reps: 'max tiempo' },
                { id: 'muscle-up-negative', instruction: 'Muscle-up negativas', sets: 3, reps: '3-5' },
                { id: 'dragon-flag', instruction: 'Dragon flags', sets: 3, reps: '8-10' },
              ]
            },
          ]
        },
        // --- Day 5: Full Body ---
        {
          name: 'Full Body (compuestos pesados)',
          focus: 'Full body con compuestos pesados',
          dayNumber: 5,
          pairs: [
            { a: { id: 'deadlift', sets: 4, reps: '5', optional: true, altId: 'hip-thrust' }, b: { id: 'bench-press-barbell', sets: 4, reps: '5' } },
            { a: { id: 'pull-ups-weighted', sets: 3, reps: '5-6' }, b: { id: 'ohp-barbell', sets: 3, reps: '6-8' } },
            { a: { id: 'squat-front', sets: 3, reps: '6-8' }, b: { id: 'barbell-row', sets: 3, reps: '6-8' } },
            { a: { id: 'dips-weighted', sets: 3, reps: '6-8' }, b: { id: 'barbell-curl', sets: 3, reps: '8-10' } },
            { a: { id: 'ab-wheel', sets: 3, reps: '10' }, b: { id: 'calf-raise-standing', sets: 3, reps: '15' } },
          ]
        },
      ]
    },
  ]
};

// ============================================================
// CARDIO PROTOCOLS (Partner)
// ============================================================

const CARDIO_PROTOCOLS = [
  {
    id: 'hiit-classic',
    name: 'HIIT Clásico',
    description: '4 min intensidad alta / 3 min intensidad baja',
    totalTime: '28 min',
    intervals: [
      { type: 'high', duration: 240, label: 'Intensidad ALTA' },
      { type: 'low', duration: 180, label: 'Intensidad baja' },
    ],
    rounds: 4,
    suitable: ['cinta', 'elíptica', 'bici', 'stairmaster'],
  },
  {
    id: 'tabata-modified',
    name: 'Tabata Modificado',
    description: '30s sprint / 15s descanso × 8, descanso 2 min, repetir 3 veces',
    totalTime: '24 min',
    intervals: [
      { type: 'high', duration: 30, label: 'SPRINT' },
      { type: 'rest', duration: 15, label: 'Descanso' },
    ],
    rounds: 8,
    sets: 3,
    restBetweenSets: 120,
    suitable: ['cinta', 'elíptica', 'bici'],
  },
  {
    id: 'staircase',
    name: 'Escalera Ascendente/Descendente',
    description: 'Intervalos que suben y bajan en duración',
    totalTime: '22 min',
    custom: [
      { type: 'high', duration: 60 }, { type: 'low', duration: 60 },
      { type: 'high', duration: 120 }, { type: 'low', duration: 60 },
      { type: 'high', duration: 180 }, { type: 'low', duration: 60 },
      { type: 'high', duration: 240 }, { type: 'low', duration: 60 },
      { type: 'high', duration: 180 }, { type: 'low', duration: 60 },
      { type: 'high', duration: 120 }, { type: 'low', duration: 60 },
      { type: 'high', duration: 60 }, { type: 'low', duration: 60 },
    ],
    suitable: ['cinta', 'elíptica', 'bici', 'stairmaster'],
  },
  {
    id: 'stairmaster-intervals',
    name: 'Stairmaster Intervals',
    description: '2 min nivel alto / 1 min nivel bajo × 8',
    totalTime: '24 min',
    intervals: [
      { type: 'high', duration: 120, label: 'Nivel ALTO' },
      { type: 'low', duration: 60, label: 'Nivel bajo' },
    ],
    rounds: 8,
    suitable: ['stairmaster'],
  },
  {
    id: 'steady-state',
    name: 'Cardio Steady State',
    description: 'Ritmo constante moderado (recuperación activa)',
    totalTime: '30-45 min',
    intervals: [
      { type: 'moderate', duration: 1800, label: 'Ritmo moderado constante' },
    ],
    rounds: 1,
    suitable: ['cinta', 'elíptica', 'bici', 'stairmaster'],
  },
];

// ============================================================
// REST TIME PRESETS (seconds)
// ============================================================

const REST_PRESETS = [
  { name: 'Pesado', seconds: 90, icon: '🏋️' },
  { name: 'Normal', seconds: 60, icon: '💪' },
  { name: 'Ligero', seconds: 45, icon: '⚡' },
];

// ============================================================
// MUSCLE MAP SVG PATHS (simplified body outline regions)
// ============================================================

const BODY_SVG = {
  front: {
    viewBox: '0 0 200 400',
    muscles: {
      'chest': 'M70,95 Q100,85 130,95 L130,130 Q100,135 70,130 Z',
      'front-deltoid': 'M55,85 L70,95 L70,105 L55,100 Z M145,85 L130,95 L130,105 L145,100 Z',
      'side-deltoid': 'M50,80 L55,85 L55,100 L45,95 Z M150,80 L145,85 L145,100 L155,95 Z',
      'biceps': 'M45,105 L55,100 L55,145 L45,145 Z M155,105 L145,100 L145,145 L155,145 Z',
      'forearms': 'M40,150 L55,145 L55,185 L40,185 Z M160,150 L145,145 L145,185 L160,185 Z',
      'abs': 'M80,135 L120,135 L118,195 L82,195 Z',
      'obliques': 'M70,130 L80,135 L82,195 L72,190 Z M130,130 L120,135 L118,195 L128,190 Z',
      'quads': 'M72,205 L95,200 L92,295 L70,290 Z M128,205 L105,200 L108,295 L130,290 Z',
      'adductors': 'M92,210 L108,210 L105,270 L95,270 Z',
      'hip-flexors': 'M82,195 L118,195 L115,210 L85,210 Z',
    }
  },
  back: {
    viewBox: '0 0 200 400',
    muscles: {
      'upper-back': 'M75,85 L125,85 L125,110 L75,110 Z',
      'rear-deltoid': 'M55,85 L75,85 L75,100 L55,95 Z M145,85 L125,85 L125,100 L145,95 Z',
      'lats': 'M65,110 L80,110 L78,165 L60,155 Z M135,110 L120,110 L122,165 L140,155 Z',
      'triceps': 'M45,100 L55,95 L55,145 L45,145 Z M155,100 L145,95 L145,145 L155,145 Z',
      'lower-back': 'M80,130 L120,130 L120,170 L80,170 Z',
      'glutes': 'M72,185 L128,185 L130,225 L70,225 Z',
      'hamstrings': 'M72,230 L95,228 L92,310 L70,305 Z M128,230 L105,228 L108,310 L130,305 Z',
      'calves': 'M72,315 L92,312 L90,370 L75,370 Z M128,315 L108,312 L110,370 L125,370 Z',
      'abductors': 'M65,220 L72,230 L70,260 L62,250 Z M135,220 L128,230 L130,260 L138,250 Z',
    }
  }
};
