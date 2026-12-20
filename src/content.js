// Mashqlar: nomi va qanday bajarish 3 tilda. reps = takror soni (O'rta daraja), sec = soniya bilan o'lchanadigan mashq.
export const EXERCISES = [
  { id: 'squat', reps: 15, kcal: 6,
    name: { uz: "O'tirib-turish (squat)", ru: 'Приседания', en: 'Squats' },
    how: { uz: "Oyoqlar yelka kengligida, tizzalar oyoq uchidan chiqmasin. Belni tik tutib, sonlar polga parallel bo'lguncha o'tiring.", ru: 'Ноги на ширине плеч, колени не выходят за носки. Спина прямая, опускайтесь до параллели бёдер с полом.', en: 'Feet shoulder-width apart, knees behind your toes. Keep your back straight and lower until thighs are parallel to the floor.' } },
  { id: 'pushup', reps: 10, kcal: 7,
    name: { uz: "Polga qo'l tirab ko'tarilish", ru: 'Отжимания', en: 'Push-ups' },
    how: { uz: "Tana to'g'ri chiziqda. Qiyin bo'lsa, tizzalarni polga qo'yib bajaring.", ru: 'Тело — прямая линия. Если тяжело, выполняйте с колен.', en: 'Keep your body in a straight line. If it is hard, do them on your knees.' } },
  { id: 'lunge', reps: 12, kcal: 6,
    name: { uz: 'Hamla (lunge)', ru: 'Выпады', en: 'Lunges' },
    how: { uz: "Bir oyoq bilan oldinga qadam tashlab, ikkala tizza 90° bo'lguncha tushing. Oyoqlarni almashtiring.", ru: 'Шагните вперёд и опуститесь, пока оба колена не согнутся под 90°. Меняйте ноги.', en: 'Step forward and lower until both knees bend to 90°. Alternate legs.' } },
  { id: 'glute', reps: 15, kcal: 4,
    name: { uz: "Ko'prikcha (glute bridge)", ru: 'Ягодичный мостик', en: 'Glute bridge' },
    how: { uz: "Chalqancha yotib, tizzalarni buking. Dumbani ko'tarib, 1 soniya ushlab turing.", ru: 'Лёжа на спине, согните колени. Поднимите таз и задержитесь на 1 секунду.', en: 'Lie on your back with knees bent. Lift your hips and hold for 1 second.' } },
  { id: 'jacks', reps: 30, sec: true, kcal: 8,
    name: { uz: 'Sakrab qo\'l-oyoq ochish', ru: 'Прыжки «звезда»', en: 'Jumping jacks' },
    how: { uz: "Sakrab oyoqlarni ochib, qo'llarni bosh ustida birlashtiring. Tizzalarga og'riq bersa, sakramasdan qadam bilan bajaring.", ru: 'В прыжке разведите ноги и соедините руки над головой. При боли в коленях делайте без прыжка, шагами.', en: 'Jump your feet apart and bring your hands overhead. If your knees hurt, step instead of jumping.' } },
  { id: 'burpee', reps: 8, kcal: 10,
    name: { uz: 'Berpi', ru: 'Бёрпи', en: 'Burpees' },
    how: { uz: "O'tirib, qo'llarni polga qo'ying, oyoqlarni orqaga tashlang, qaytib sakrab turing.", ru: 'Присядьте, руки на пол, ноги назад в планку, вернитесь и выпрыгните вверх.', en: 'Squat, hands down, jump feet back to a plank, return and jump up.' } },
  { id: 'plank', reps: 40, sec: true, kcal: 4,
    name: { uz: 'Planka', ru: 'Планка', en: 'Plank' },
    how: { uz: "Tirsaklarga tayanib, tanani to'g'ri chiziqda ushlab turing. Belni pastga tushirmang.", ru: 'Упор на локтях, тело — прямая линия. Не прогибайте поясницу.', en: 'Rest on your forearms and hold your body straight. Do not let your lower back sag.' } },
  { id: 'climber', reps: 30, sec: true, kcal: 8,
    name: { uz: "Tog'ga chiqish (mountain climber)", ru: 'Скалолаз', en: 'Mountain climbers' },
    how: { uz: "Planka holatida tizzalarni navbat bilan ko'krakka torting.", ru: 'В планке поочерёдно подтягивайте колени к груди.', en: 'From a plank, drive your knees toward your chest one at a time.' } },
];

// Daraja: qaysi mashqlar, nechta set, takror koeffitsiyenti, setlar orasidagi dam.
export const LEVELS = [
  { key: 'lv_beg', plan: 'plan_beg', k: 0.6, sets: 2, rest: 40, kpm: 6, ids: ['squat', 'pushup', 'glute', 'jacks', 'plank'] },
  { key: 'lv_mid', plan: 'plan_mid', k: 1, sets: 3, rest: 30, kpm: 8, ids: ['squat', 'pushup', 'lunge', 'jacks', 'burpee', 'plank'] },
  { key: 'lv_high', plan: 'plan_high', k: 1.5, sets: 3, rest: 25, kpm: 9, ids: ['squat', 'pushup', 'lunge', 'burpee', 'climber', 'plank', 'glute'] },
];

export function planFor(level) {
  const L = LEVELS[level];
  const items = L.ids.map((id) => {
    const e = EXERCISES.find((x) => x.id === id);
    return { ...e, amount: Math.round(e.reps * L.k) };
  });
  const workSec = items.reduce((s, e) => s + (e.sec ? e.amount : e.amount * 3), 0) * L.sets;
  const min = Math.round((workSec + L.rest * items.length * L.sets) / 60);
  // Taxminiy sarf: daqiqasiga ~6 / 8 / 9 kkal (o'rtacha vaznli odam uchun).
  const kcal = Math.round(min * L.kpm / 10) * 10;
  return { ...L, items, min, kcal };
}

// Psixolog seanslari: qadamlar va har birining davomiyligi (soniya).
export const SESSIONS = [
  { id: 's1', title: 'sess1', meta: 'sess1_meta', steps: [
    { sec: 45, uz: "Qulay o'tiring, ko'zlaringizni yuming. Yelkalaringizni bo'shating.", ru: 'Сядьте удобно, закройте глаза. Расслабьте плечи.', en: 'Sit comfortably and close your eyes. Let your shoulders drop.' },
    { sec: 60, uz: "4 soniya nafas oling, 4 soniya ushlang, 6 soniya chiqaring. Takrorlang.", ru: 'Вдох на 4 счёта, задержка на 4, выдох на 6. Повторяйте.', en: 'Breathe in for 4, hold for 4, breathe out for 6. Repeat.' },
    { sec: 60, uz: "Tanangizni boshdan oyoqqacha ko'zdan kechiring. Qayerda tanglik bo'lsa, o'sha joyni bo'shating.", ru: 'Мысленно пройдитесь по телу от головы до ног. Где есть напряжение — отпустите его.', en: 'Scan your body from head to toe. Wherever you feel tension, let it go.' },
    { sec: 60, uz: "Atrofdagi 3 ta tovushni va tanangiz tegib turgan 2 ta narsani payqang.", ru: 'Заметьте 3 звука вокруг и 2 предмета, которых касается ваше тело.', en: 'Notice 3 sounds around you and 2 things your body is touching.' },
    { sec: 45, uz: "Yana 3 marta chuqur nafas oling va sekin ko'zlaringizni oching.", ru: 'Сделайте ещё 3 глубоких вдоха и медленно откройте глаза.', en: 'Take 3 more deep breaths and slowly open your eyes.' },
  ] },
  { id: 's2', title: 'sess2', meta: 'sess2_meta', steps: [
    { sec: 60, uz: "Telefon yorug'ligini kamaytiring, chalqancha qulay yoting.", ru: 'Уменьшите яркость телефона и удобно лягте на спину.', en: 'Dim your screen and lie comfortably on your back.' },
    { sec: 90, uz: "Oyoq panjalaringizni 5 soniya qisib, keyin bo'shating. So'ng boldir, son, qorin, qo'llar va yuz bilan ham shunday qiling.", ru: 'Напрягите стопы на 5 секунд и расслабьте. Затем так же икры, бёдра, живот, руки и лицо.', en: 'Tense your feet for 5 seconds, then relax. Do the same with calves, thighs, belly, hands and face.' },
    { sec: 90, uz: "Nafas chiqarishni nafas olishdan uzunroq qiling: 4 soniya olish, 7 soniya chiqarish.", ru: 'Делайте выдох длиннее вдоха: вдох на 4, выдох на 7.', en: 'Make the out-breath longer than the in-breath: in for 4, out for 7.' },
    { sec: 60, uz: "Bugun yaxshi o'tgan bitta lahzani eslang va undagi tafsilotlarni tasavvur qiling.", ru: 'Вспомните один хороший момент сегодняшнего дня и представьте его в деталях.', en: 'Recall one good moment from today and picture its details.' },
    { sec: 60, uz: "Fikrlar kelsa, ularni bulutdek o'tib ketishiga qo'ying va nafasga qayting.", ru: 'Если приходят мысли, отпустите их, как облака, и вернитесь к дыханию.', en: 'If thoughts come, let them pass like clouds and return to your breath.' },
  ] },
  { id: 's3', title: 'sess3', meta: 'sess3_meta', steps: [
    { sec: 60, uz: "Daftar yoki telefoningizdagi eslatmalarni oching.", ru: 'Откройте блокнот или заметки в телефоне.', en: 'Open a notebook or the notes app on your phone.' },
    { sec: 90, uz: "Bugun minnatdor bo'lgan 3 ta narsani yozing — kichik bo'lsa ham.", ru: 'Запишите 3 вещи, за которые вы благодарны сегодня, даже мелочи.', en: 'Write down 3 things you are grateful for today, even small ones.' },
    { sec: 60, uz: "Ulardan biri nega muhimligini bir jumlada yozing.", ru: 'Одним предложением напишите, почему одна из них важна.', en: 'In one sentence, write why one of them matters.' },
    { sec: 60, uz: "Ertaga o'zingiz uchun qiladigan bitta yaxshi ishni yozing.", ru: 'Запишите одно доброе дело, которое сделаете для себя завтра.', en: 'Write one kind thing you will do for yourself tomorrow.' },
    { sec: 30, uz: "Yozganlaringizni bir marta o'qib chiqing.", ru: 'Прочитайте написанное ещё раз.', en: 'Read what you wrote once more.' },
  ] },
];

// Rasmiy manbalardan olingan raqamlar (O'zbekiston). Chiqarishdan oldin yana tekshiring.
export const HELPLINES = [
  { num: '103', key: 'crisis_103' },
  { num: '1003', key: 'crisis_1003' },
  { num: '1146', key: 'crisis_1146' },
  { num: '1246', key: 'crisis_1246' },
];

// Dietolog uchun kunlik reja: retsept id lari (nomga emas, id ga bog'langan) va har bir mahal uchun zaxira variantlar.
export const MEAL_SLOTS = [
  { key: 'breakfast', time: '08:00', type: 'Nonushta' },
  { key: 'lunch', time: '13:00', type: 'Asosiy taom' },
  { key: 'snack', time: '16:30', type: 'Tamaddi' },
  { key: 'dinner', time: '19:30', type: 'Salat' },
];
