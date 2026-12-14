import type {
  ListeningExercise,
  ReadingLevel,
  ReadingPassage,
  SpeakingTopic,
  WritingTask,
} from '../types';

export const CURATED_READINGS: Record<ReadingLevel, ReadingPassage> = {
  beginner: {
    titleUz: 'Samarqandda bir kunlik sayohat',
    titleAr: 'يَوْمٌ فِي مَدِينَةِ سَمَرْقَنْدَ',
    levelLabel: "Boshlang'ich · A1-A2",
    arabic:
      'سَمَرْقَنْدُ مَدِينَةٌ تَارِيخِيَّةٌ جَمِيلَةٌ فِي أُوزْبَكِسْتَانَ. يَزُورُهَا السُّيَّاحُ مِنْ جَمِيعِ أَنْحَاءِ الْعَالَمِ لِمُشَاهَدَةِ سَاحَةِ رِيجِسْتَانَ الْعَظِيمَةِ. فِي الصَّبَاحِ، يَتَنَاوَلُ الزُّوَّارُ الْفُطُورَ التَّقْلِيدِيَّ وَيَشْرَبُونَ الشَّايَ الْأَخْضَرَ. بَعْدَ ذَلِكَ، يَمْشُونَ فِي الْأَسْوَاقِ الْقَدِيمَةِ وَيَشْتَرُونَ الْهَدَايَا التَّذْكَارِيَّةَ.',
    uzbek:
      "Samarqand — O'zbekistondagi go'zal tarixiy shahar. Sayyohlar butun dunyodan muazzam Registon maydonini ko'rish uchun bu yerga tashrif buyurishadi. Ertalab mehmonlar an'anaviy nonushta qilishadi va ko'k choy ichishadi. Shundan so'ng ular qadimiy bozorlarda sayr qilishib, esdalik sovg'alarini xarid qilishadi.",
    vocabulary: [
      { ar: 'مَدِينَةٌ تَارِيخِيَّةٌ', translit: 'madīnatun tārīkhiyyatun', uz: 'tarixiy shahar' },
      { ar: 'السُّيَّاحُ', translit: 'as-suyyāḥu', uz: 'sayyohlar' },
      { ar: 'الشَّايَ الْأَخْضَرَ', translit: 'ash-shāya al-akhḍara', uz: "ko'k choy" },
      { ar: 'الْهَدَايَا التَّذْكَارِيَّةَ', translit: 'al-hadāyā at-tadhkāriyyata', uz: "esdalik sovg'alari" },
    ],
    questions: [
      {
        question: 'Sayyohlar Samarqandga asosan nimani koʻrish uchun kelishadi?',
        options: ['Registon maydonini', 'Dengiz sohilini', 'Zamonaviy zavodlarni'],
        correctIndex: 0,
        explanation: 'Matnda: "لِمُشَاهَدَةِ سَاحَةِ رِيجِسْتَانَ الْعَظِيمَةِ" (Registon maydonini koʻrish uchun) deyilgan.',
      },
      {
        question: 'Mehmonlar ertalab nima ichishadi?',
        options: ['Qora qahva', "Ko'k choy", 'Meva sharbati'],
        correctIndex: 1,
        explanation: '"يَشْرَبُونَ الشَّايَ الْأَخْضَرَ" — Ular koʻk choy ichishadi.',
      },
      {
        question: 'Nonushtadan keyin sayyohlar qayerda sayr qilishadi?',
        options: ['Kutubxonada', 'Qadimiy bozorlarda', 'Muzey bogʻida'],
        correctIndex: 1,
        explanation: '"يَمْشُونَ فِي الْأَسْوَاقِ الْقَدِيمَةِ" — Qadimiy bozorlarda sayr qilishadi.',
      },
    ],
  },
  intermediate: {
    titleUz: 'Vaqtni boshqarish va o‘qishda muvaffaqiyat',
    titleAr: 'إِدَارَةُ الْوَقْتِ وَالنَّجَاحُ فِي الدِّرَاسَةِ',
    levelLabel: "O'rta · B1-B2",
    arabic:
      'يُعَدُّ تَنْظِيمُ الْوَقْتِ مِنْ أَهَمِّ الْمَهَارَاتِ الَّتِي يَحْتَاجُ إِلَيْهَا الطَّالِبُ فِي الْعَصْرِ الْحَدِيثِ. عِنْدَمَا يَضَعُ الطَّالِبُ جَدْوَلًا يَوْمِيًّا وَاضِحًا، يَسْتَطِيعُ أَنْ يُوَازِنَ بَيْنَ الدِّرَاسَةِ وَالرَّاحَةِ دُونَ شُعُورٍ بِالتَّوَتُّرِ. كَمَا أَنَّ تَقْسِيمَ الْمَهَامِّ الْكَبِيرَةِ إِلَى أَجْزَاءٍ صَغِيرَةٍ يُسَاعِدُ عَلَى إِنْجَازِهَا بِكَفَاءَةٍ عَالِيَةٍ.',
    uzbek:
      "Vaqtni tartibga solish zamonaviy davrda talaba ehtiyoj sezadigan eng muhim ko'nikmalardan biri sanaladi. Talaba aniq kunlik jadval tuzganida, stress his qilmasdan o'qish va dam olish o'rtasida muvozanat saqlay oladi. Shuningdek, katta vazifalarni kichik qismlarga bo'lish ularni yuqori samaradorlik bilan bajarishga yordam beradi.",
    vocabulary: [
      { ar: 'تَنْظِيمُ الْوَقْتِ', translit: 'tanẓīmu al-waqti', uz: 'vaqtni boshqarish' },
      { ar: 'يُوَازِنُ بَيْنَ', translit: 'yuwāzinu bayna', uz: "o'rtasida muvozanat saqlaydi" },
      { ar: 'التَّوَتُّرِ', translit: 'at-tawatturi', uz: 'stress, taranglik' },
      { ar: 'بِكَفَاءَةٍ عَالِيَةٍ', translit: 'bikafā’atin ‘āliyatin', uz: 'yuqori samaradorlik bilan' },
    ],
    questions: [
      {
        question: 'Aniq kunlik jadval tuzishning asosiy foydasi nima?',
        options: [
          "Darslarni kamaytirish",
          "O'qish va dam olishni stresssiz muvozanatlash",
          "Imtihonlarni bekor qilish",
        ],
        correctIndex: 1,
        explanation: 'Matnda jadval tuzish o‘qish va dam olishni stresssiz muvozanatlashga yordam berishi aytilgan.',
      },
      {
        question: 'Katta vazifalarni qanday bajarish tavsiya etiladi?',
        options: [
          'Kichik qismlarga bo‘lib',
          'Oxirgi kunga qoldirib',
          'Hech kimga aytmasdan',
        ],
        correctIndex: 0,
        explanation: '"تَقْسِيمَ الْمَهَامِّ الْكَبِيرَةِ إِلَى أَجْزَاءٍ صَغِيرَةٍ" — Katta vazifalarni kichik qismlarga boʻlish.',
      },
      {
        question: '"بِكَفَاءَةٍ عَالِيَةٍ" iborasi nimani anglatadi?',
        options: ['Sekin va ogʻir', 'Yuqori samaradorlik bilan', 'Tasodifan'],
        correctIndex: 1,
        explanation: 'Kafā’ah — samaradorlik, layoqat; ‘āliyah — yuqori.',
      },
    ],
  },
  advanced: {
    titleUz: 'Raqamli iqtisodiyot va sun’iy intellekt davri',
    titleAr: 'الِاقْتِصَادُ الرَّقْمِيُّ وَعَصْرُ الذَّكَاءِ الِاصْطِنَاعِيِّ',
    levelLabel: 'IELTS Akademik · C1',
    arabic:
      'يَشْهَدُ الْعَالَمُ الْمُعَاصِرُ تَحَوُّلًا جَذْرِيًّا نَحْوَ الِاقْتِصَادِ الرَّقْمِيِّ، حَيْثُ أَصْبَحَتِ الْبَيَانَاتُ وَالْخَوَارِزْمِيَّاتُ رَكِيزَةً أَسَاسِيَّةً لِلنُّمُوِّ الِاقْتِصَادِيِّ. غَيْرَ أَنَّ هَذَا التَّقَدُّمَ السَّرِيعَ يَطْرَحُ تَحَدِّيَاتٍ أَخْلَاقِيَّةً وَمِهْنِيَّةً تَتَعَلَّقُ بِخُصُوصِيَّةِ الْمُسْتَخْدِمِينَ وَإِعَادَةِ تَأْهِيلِ الْقُوَى الْعَامِلَةِ لِتَتَكَيَّفَ مَعَ مُتَطَلَّبَاتِ سُوقِ الْعَمَلِ الْمُسْتَقْبَلِيِّ.',
    uzbek:
      "Zamonaviy dunyo raqamli iqtisodiyot sari tub burilishni boshdan kechirmoqda; bunda ma'lumotlar va algoritmlar iqtisodiy o'sishning asosiy tayanchiga aylandi. Biroq bu tezkor taraqqiyot foydalanuvchilar maxfiyligi hamda ishchi kuchini kelajak mehnat bozori talablariga moslashtirish uchun qayta tayyorlash bilan bog'liq axloqiy va kasbiy muammolarni ham yuzaga chiqarmoqda.",
    vocabulary: [
      { ar: 'تَحَوُّلًا جَذْرِيًّا', translit: 'taḥawwulan jadhriyyan', uz: 'tub o‘zgarish' },
      { ar: 'رَكِيزَةً أَسَاسِيَّةً', translit: 'rakīzatan asāsiyyatan', uz: 'asosiy tayanch' },
      { ar: 'خُصُوصِيَّةِ الْمُسْتَخْدِمِينَ', translit: 'khuṣūṣiyyati al-mustakhdimīn', uz: 'foydalanuvchilar maxfiyligi' },
      { ar: 'إِعَادَةِ تَأْهِيلِ', translit: 'i‘ādati ta’hīli', uz: 'qayta malaka oshirish' },
    ],
    questions: [
      {
        question: 'Matnga koʻra raqamli iqtisodiyotda iqtisodiy oʻsishning asosiy tayanchi nima?',
        options: [
          'Faqat tabiiy resurslar',
          "Ma'lumotlar va algoritmlar",
          "An'anaviy qishloq xo'jaligi",
        ],
        correctIndex: 1,
        explanation: '"أَصْبَحَتِ الْبَيَانَاتُ وَالْخَوَارِزْمِيَّاتُ رَكِيزَةً أَسَاسِيَّةً" — Maʼlumotlar va algoritmlar.',
      },
      {
        question: 'Tezkor taraqqiyot qanday muammolarni keltirib chiqarmoqda?',
        options: [
          'Transport narxining tushishi',
          'Maxfiylik va ishchi kuchini qayta tayyorlash muammolari',
          'Internet tezligining pasayishi',
        ],
        correctIndex: 1,
        explanation: 'Matn oxirida foydalanuvchi maxfiyligi va ishchi kuchini qayta tayyorlash (إِعَادَةِ تَأْهِيلِ) tilga olingan.',
      },
      {
        question: '"تَحَوُّلًا جَذْرِيًّا" birikmasining ma’nosi nima?',
        options: ['Tub / keskin oʻzgarish', 'Vaqtinchalik toʻxtash', 'Kichik taʼmirlash'],
        correctIndex: 0,
        explanation: 'Jadhriyy (جَذْرِيّ) — ildizli, tub degan maʼnoni bildiradi.',
      },
    ],
  },
};

export const CURATED_LISTENINGS: ListeningExercise[] = [
  {
    title: 'Aeroportda ro‘yxatdan o‘tish',
    levelLabel: 'A2 Daraja',
    arabic:
      'مَرْحَبًا، أُرِيدُ أَنْ أُسَجِّلَ حَقَائِبِي لِلرِّحْلَةِ إِلَى الْقَاهِرَةِ. هَلْ يُمْكِنُنِي الْحُصُولُ عَلَى مَقْعَدٍ بِجَانِبِ النَّافِذَةِ؟ نَعَمْ بِالتَّأْكِيدِ، تَفَضَّلْ بِجَوَازِ السَّفَرِ وَالتَّذْكِرَةِ. سَتُقْلِعُ الطَّائِرَةُ مِنَ الْبَوَّابَةِ رَقْمِ خَمْسَةٍ فِي السَّاعَةِ التَّاسِعَةِ صَبَاحًا.',
    uzbek:
      "Salom, Qohira reysiga yuklarimni ro'yxatdan o'tkazmoqchiman. Deraza yonidan o'rindiq olsam bo'ladimi? Ha, albatta, pasportingiz va chiptangizni bering. Samolyot ertalab soat to'qqizda beshinchi darvozadan uchadi.",
    questions: [
      {
        question: 'Yo‘lovchi qaysi shaharga uchmoqda?',
        options: ['Qohiraga', 'Dubayga', 'Ar-Riyodga'],
        correctIndex: 0,
        explanation: 'Matnda: "لِلرِّحْلَةِ إِلَى الْقَاهِرَةِ" — Qohira reysiga.',
      },
      {
        question: 'Yo‘lovchi qayerdan joy so‘radi?',
        options: ['Yo‘lak yonidan', 'Deraza yonidan', 'Oldingi qatordan'],
        correctIndex: 1,
        explanation: '"مَقْعَدٍ بِجَانِبِ النَّافِذَةِ" — Deraza yonidagi oʻrindiq.',
      },
      {
        question: 'Samolyot qaysi darvozadan va soat nechada uchadi?',
        options: ['5-darvoza, soat 09:00', '3-darvoza, soat 10:00', '7-darvoza, soat 08:00'],
        correctIndex: 0,
        explanation: '5-darvozadan (الْبَوَّابَةِ رَقْمِ خَمْسَةٍ) soat 09:00 da (التَّاسِعَةِ صَبَاحًا).',
      },
    ],
  },
  {
    title: 'Universitet kutubxonasida suhbat',
    levelLabel: 'B1 Daraja',
    arabic:
      'السَّلَامُ عَلَيْكُمْ، أَبْحَثُ عَنْ كُتُبٍ حَوْلَ تَارِيخِ الْعُلُومِ الْعَرَبِيَّةِ. تَجِدُهَا فِي الطَّابَقِ الثَّانِي فِي قِسْمِ الْمَرَاجِعِ التَّارِيخِيَّةِ. هَلْ يُسْمَحُ بِاسْتِعَارَةِ هَذِهِ الْكُتُبِ إِلَى الْمَنْزِلِ؟ يُمْكِنُكَ اسْتِعَارَةُ ثَلَاثَةِ كُتُبٍ لِمُدَّةِ أُسْبُوعَيْنِ بِاسْتِخْدَامِ بِطَاقَةِ الطَّالِبِ.',
    uzbek:
      "Assalomu alaykum, arab ilmlari tarixi haqidagi kitoblarni qidiryapman. Ularni ikkinchi qavatdagi tarixiy manbalar bo'limidan topasiz. Bu kitoblarni uyga olib ketishga ruxsat beriladimi? Talabalik guvohnomasi yordamida ikki hafta muddatga uchtagacha kitob olishingiz mumkin.",
    questions: [
      {
        question: 'Talaba qanday mavzudagi kitoblarni qidiryapti?',
        options: ['Arab ilmlari tarixi', 'Tibbiyot asoslari', 'Zamonaviy adabiyot'],
        correctIndex: 0,
        explanation: '"تَارِيخِ الْعُلُومِ الْعَرَبِيَّةِ" — Arab ilmlari tarixi.',
      },
      {
        question: 'Kitoblar qaysi qavatda joylashgan?',
        options: ['Birinchi qavatda', 'Ikkinchi qavatda', 'Uchinchi qavatda'],
        correctIndex: 1,
        explanation: '"فِي الطَّابَقِ الثَّانِي" — Ikkinchi qavatda.',
      },
      {
        question: 'Nechta kitobni qancha muddatga olish mumkin?',
        options: ['3 ta kitob, 2 hafta', '5 ta kitob, 1 oy', '2 ta kitob, 1 hafta'],
        correctIndex: 0,
        explanation: '"ثَلَاثَةِ كُتُبٍ لِمُدَّةِ أُسْبُوعَيْنِ" — Uchta kitob, ikki hafta.',
      },
    ],
  },
  {
    title: 'Iqtisodiyot va yashil energiya yangiliklari',
    levelLabel: 'B2-C1 Daraja',
    arabic:
      'أَعْلَنَتْ عِدَّةُ دُوَلٍ عَرَبِيَّةٍ عَنْ خُطَطٍ طَمُوحَةٍ لِتَوْسِيعِ مَشَارِيعِ الطَّاقَةِ الشَّمْسِيَّةِ خِلَالَ الْعَقْدِ الْمُقْبِلِ. وَتَهْدُفُ هَذِهِ الْمُبَادَرَاتُ إِلَى تَقْلِيلِ الِاعْتِمَادِ عَلَى الْوَقُودِ الْأُحْفُورِيِّ وَخَلْقِ فُرَصِ عَمَلٍ جَدِيدَةٍ لِلشَّبَابِ فِي مَجَالِ الْهَنْدَسَةِ الْبِيئِيَّةِ.',
    uzbek:
      "Bir nechta arab davlatlari kelgusi o'n yillikda quyosh energiyasi loyihalarini kengaytirish bo'yicha ulkan rejalarni e'lon qildi. Ushbu tashabbuslar qazilma yoqilg'iga qaramlikni kamaytirish va yoshlar uchun ekologik muhandislik sohasida yangi ish o'rinlari yaratishni maqsad qilgan.",
    questions: [
      {
        question: 'E’lon qilingan rejalar qaysi sohani kengaytirishga qaratilgan?',
        options: ['Quyosh energiyasi loyihalari', 'Koʻmir qazib olish', 'Avtomobil ishlab chiqarish'],
        correctIndex: 0,
        explanation: '"مَشَارِيعِ الطَّاقَةِ الشَّمْسِيَّةِ" — Quyosh energiyasi loyihalari.',
      },
      {
        question: 'Tashabbuslarning asosiy ekologik maqsadi nima?',
        options: [
          'Qazilma yoqilgʻiga qaramlikni kamaytirish',
          'Shaharlar sonini oshirish',
          'Soliqlarni koʻtarish',
        ],
        correctIndex: 0,
        explanation: '"تَقْلِيلِ الِاعْتِمَادِ عَلَى الْوَقُودِ الْأُحْفُورِيِّ" — Qazilma yoqilgʻiga qaramlikni kamaytirish.',
      },
      {
        question: 'Yoshlar uchun qaysi yoʻnalishda ish oʻrinlari yaratiladi?',
        options: ['Ekologik muhandislik', 'Bank ishi', 'Dengiz savdosi'],
        correctIndex: 0,
        explanation: '"فِي مَجَالِ الْهَنْدَسَةِ الْبِيئِيَّةِ" — Ekologik muhandislik sohasida.',
      },
    ],
  },
];

export const CURATED_SPEAKING_TOPICS: SpeakingTopic[] = [
  {
    title: "O'zingiz va oilangiz haqida gapirib bering",
    promptAr: 'تَحَدَّثْ عَنْ نَفْسِكَ وَعَائِلَتِكَ وَمَاذَا تَفْعَلُ فِي وَقْتِ فَرَاغِكَ؟',
    promptUz: "O'zingiz, oilangiz va bo'sh vaqtingizda nimalar bilan shug'ullanishingiz haqida so'zlab bering.",
    hints: [
      { ar: 'أَنَا أَسْكُنُ مَعَ عَائِلَتِي فِي...', uz: 'Men oilam bilan ...da yashayman' },
      { ar: 'هَوَايَتِي الْمُفَضَّلَةُ هِيَ...', uz: 'Mening sevimli mashgʻulotim — ...' },
      { ar: 'فِي وَقْتِ فَرَاغِي أُحِبُّ أَنْ...', uz: "Bo'sh vaqtimda ...ni yoqtiraman" },
      { ar: 'نَحْنُ نَقْضِي عُطْلَةَ نِهَايَةِ الْأُسْبُوعِ مَعًا', uz: 'Dam olish kunlarini birga oʻtkazamiz' },
    ],
    sampleAr:
      'اسْمِي أَحْمَدُ، وَأَنَا طَالِبٌ فِي الْجَامِعَةِ. أَسْكُنُ مَعَ عَائِلَتِي فِي مَدِينَةِ طَشْقَنْدَ. فِي وَقْتِ فَرَاغِي أُحِبُّ قِرَاءَةَ الْكُتُبِ التَّارِيخِيَّةِ وَتَعَلُّمَ اللُّغَةِ الْعَرَبِيَّةِ.',
  },
  {
    title: 'Ta’lim va kelajakdagi kasbingiz',
    promptAr: 'مَا هِيَ أَهْدَافُكَ الدِّرَاسِيَّةُ وَلِمَاذَا تَتَعَلَّمُ اللُّغَةَ الْعَرَبِيَّةَ؟',
    promptUz: "O'qishdagi maqsadlaringiz nima va nima uchun arab tilini o'rganyapsiz?",
    hints: [
      { ar: 'أَطْمَحُ إِلَى أَنْ أُصْبِحَ...', uz: 'Men ... boʻlishni orzu qilaman' },
      { ar: 'تَعَلُّمُ اللُّغَةِ يَفْتَحُ أَبْوَابَ الْمَعْرِفَةِ', uz: 'Til oʻrganish bilim eshiklarini ochadi' },
      { ar: 'أُرِيدُ أَنْ أُطَوِّرَ مَهَارَاتِي فِي...', uz: '... boʻyicha koʻnikmalarimni rivojlantirmoqchiman' },
      { ar: 'مِنْ خِلَالِ الْعَمَلِ الْجَادِّ', uz: 'Qattiq mehnat orqali' },
    ],
    sampleAr:
      'أَتَعَلَّمُ اللُّغَةَ الْعَرَبِيَّةَ لِأَنَّهَا لُغَةُ الثَّقَافَةِ وَالْعِلْمِ. أَطْمَحُ إِلَى أَنْ أُصْبِحَ مُتَرْجِمًا مُحْتَرِفًا فِي الْمُسْتَقْبَلِ وَأُسَاهِمَ فِي تَعْزِيزِ التَّوَاصُلِ الثَّقَافِيِّ.',
  },
  {
    title: 'Zamonaviy texnologiyalarning hayotimizdagi o‘rni',
    promptAr: 'كَيْفَ تُؤَثِّرُ التِّكْنُولُوجْيَا الْحَدِيثَةُ عَلَى حَيَاتِنَا الْيَوْمِيَّةِ وَتَعْلِيمِنَا؟',
    promptUz: "Zamonaviy texnologiyalar kundalik hayotimiz va ta'limimizga qanday ta'sir ko'rsatmoqda?",
    hints: [
      { ar: 'لَا شَكَّ أَنَّ التِّكْنُولُوجْيَا سَهَّلَتْ...', uz: 'Shubhasiz, texnologiya ...ni osonlashtirdi' },
      { ar: 'مِنْ جِهَةٍ أُخْرَى، يَجِبُ أَنْ نَنْتَبِهَ إِلَى...', uz: "Boshqa tomondan, ...ga e'tibor berishimiz kerak" },
      { ar: 'تُوفِّرُ الْإِنْتَرْنِتُ مَصَادِرَ تَعْلِيمِيَّةً غَنِيَّةً', uz: "Internet boy ta'lim manbalarini taqdim etadi" },
      { ar: 'الِاسْتِخْدَامُ الْمُتَوَازِنُ', uz: 'Muvozanatli foydalanish' },
    ],
    sampleAr:
      'لَا شَكَّ أَنَّ التِّكْنُولُوجْيَا سَهَّلَتِ الْوُصُولَ إِلَى الْمَعْلُومَاتِ وَسَاعَدَتِ الطُّلَّابَ عَلَى التَّعَلُّمِ عَنْ بُعْدٍ. وَلَكِنْ يَجِبُ اسْتِخْدَامُهَا بِشَكْلٍ مُتَوَازِنٍ وَمُفِيدٍ.',
  },
];

export const CURATED_WRITING_TASKS: WritingTask[] = [
  {
    id: 'task1-travel',
    taskType: 'task1',
    taskLabel: 'Task 1 · Xat yozish (A2-B1)',
    title: "Do'stingizga sayohat taassurotlari haqida xat",
    promptAr: 'اُكْتُبْ رِسَالَةً قَصِيرَةً إِلَى صَدِيقِكَ تُخْبِرُهُ فِيهَا عَنْ رِحْلَتِكَ الْأَخِيرَةِ وَمَاذَا شَاهَدْتَ هُنَاكَ.',
    promptUz: "Do'stingizga so'nggi sayohatingiz va u yerda nimalarni ko'rganingiz haqida qisqa xat yozing.",
    minWords: 35,
    guideUz:
      "1) Salomlashish va ahvol so'rash (السَّلَامُ عَلَيْكُمْ، كَيْفَ حَالُكَ؟)\n2) Qayerga borganingiz va nimalar ko'rganingiz\n3) Xayrlashish va tilaklar (أَتَمَنَّى لَكَ التَّوْفِيقَ)",
  },
  {
    id: 'task2-reading',
    taskType: 'task2',
    taskLabel: 'Task 2 · IELTS Insho (B2-C1)',
    title: "Kitob o'qishning inson tafakkuridagi ahamiyati",
    promptAr: 'اُكْتُبْ مَقَالًا حَوْلَ أَهَمِّيَّةِ الْقِرَاءَةِ فِي تَنْمِيَةِ الْفِكْرِ وَتَوْسِيعِ الْمَدَارِكِ فِي عَصْرِ السُّرْعَةِ.',
    promptUz: "Tezkor zamonda kitob o'qishning tafakkurni rivojlantirish va dunyoqarashni kengaytirishdagi ahamiyati haqida insho yozing.",
    minWords: 60,
    guideUz:
      "1) Kirish (مُقَدِّمَة): Kitob o'qishning umumiy ahamiyati\n2) Asosiy qism (عَرْض): Ikki ta asosiy sabab va misol\n3) Xulosa (خَاتِمَة): Yakuniy fikr va tavsiya",
  },
];

export const WRITING_CONNECTORS = [
  { ar: 'أَوَّلًا،', uz: 'Birinchidan' },
  { ar: 'عِلَاوَةً عَلَى ذَلِكَ،', uz: 'Bundan tashqari' },
  { ar: 'مِنْ جِهَةٍ أُخْرَى،', uz: 'Boshqa tomondan' },
  { ar: 'عَلَى سَبِيلِ الْمِثَالِ،', uz: 'Masalan' },
  { ar: 'بِالْإِضَافَةِ إِلَى ذَلِكَ،', uz: "Shuningdek" },
  { ar: 'فِي الْخِتَامِ،', uz: 'Xulosa qilib aytganda' },
];
