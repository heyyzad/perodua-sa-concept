/* Data for the concept. Prices: the SA's posters (Nov 2026). Specs: perodua.com.my, checked 2026-12-20.
   SA first name and phone are from the SA's own posters. Stats, testimonials, customer photos and outlet hours are SAMPLES. */
const C = (m, list) => list.map(c => [c[0], c[1], 'img/car/' + m + '-' + c[2] + '.jpg?v=5', 'img/spin/' + m + '-' + c[2] + '.webp?v=5']);
window.PSA = {
  sa: {
    name: 'Zuhri', short: 'Z', phone: '014-391 5159', role: 'Sales Advisor',
    outlet: 'Perodua Setia Alam',
    since: 2019, langs: 'BM · English',
    reply: '15 min',
    photo: 'img/sa-zuhri.jpg', logo: 'img/brand/perodua-logo.png', logoW: 'img/brand/perodua-logo-white.png', badge: 'img/brand/perodua-badge.png',
    tiktok: 'https://www.tiktok.com/@peroduasetiaalamtop',
    followers: '5,641', likes: '18.7K'
  },
  outlet: {
    name: 'Perodua Setia Alam 3S',
    addr: 'No. 6 & 8, Lorong Astana 1A/KU2, Bandar Bukit Raja, 41050 Klang, Selangor',
    hours: [['Isnin – Jumaat', 'Monday – Friday', '9:00 pg – 6:00 ptg', '9:00am – 6:00pm'],
            ['Sabtu – Ahad', 'Saturday – Sunday', '9:00 pg – 5:00 ptg', '9:00am – 5:00pm']],
    lat: 3.0881243, lng: 101.4514669
  },
  bookingFee: 300,
  types: {
    hatch: { bm: 'Hatchback', en: 'Hatchback' },
    suv: { bm: 'SUV', en: 'SUV' },
    mpv: { bm: 'MPV', en: 'MPV' }
  },
  /* Only the 6 models in the SA's catalogue.
     Variant: [name, promo OTR price, engine, transmission, fuel km/l, rebate, monthly from SA poster]
     Promo prices, rebates and monthly figures: the SA's own November 2026 posters.
     cuts: [colour name, swatch CSS colour, studio photo, 360 sprite (50 frames, 5 x 10)] from perodua.com.my (img/official/SOURCES.md).
     fr: size of one 360 frame. feat: figures printed on Perodua's own model banners. */
  models: [
    { id: 'axia', fr: [760, 334], hero: 'img/hero/axia.jpg', feat: [['27.4 km/l', 'jimat minyak', 'fuel economy'], ['1.0L', 'enjin EEV', 'EEV engine'], ['D-CVT', 'transmisi', 'gearbox']], name: 'Axia', type: 'hatch', seats: 5, badge: { bm: 'Paling jimat', en: 'Lowest price' }, page: 'https://www.perodua.com.my/our-models/passenger/axia.html',
      tag: { bm: 'Kereta pertama paling mudah dimiliki.', en: 'The easiest first car to own.' },
      blurb: { bm: 'Kereta pertama yang paling mudah dimiliki. Jimat minyak, senang parking.', en: 'The easiest first car to own. Frugal and easy to park.' },
      variants: [['1.0 G', 34800, '998 cc', 'D-CVT', 25.3, 500, 402], ['1.0 X', 36000, '998 cc', 'D-CVT', 25.3, 3900, 415], ['1.0 SE', 40300, '998 cc', 'D-CVT', 27.4, 4300, 465], ['1.0 AV', 45900, '998 cc', 'D-CVT', 27.4, 4900, 530]],
      cuts: C('axia', [['Coral Blue', '#1aa3c4', 'coral-blue'], ['Lava Red', '#d0262d', 'lava-red'], ['Ivory White', '#f1efe8', 'ivory-white'], ['Glittering Silver', '#b9bcc0', 'glittering-silver'], ['Granite Grey', '#55595e', 'granite-grey']]),
      inter: ['img/int/axia-1.jpg', 'img/int/axia-2.jpg'] },
    { id: 'myvi', fr: [760, 376], feat: [['22.2 km/l', 'jimat minyak', 'fuel economy'], ['1.3L / 1.5L', 'Dual VVT-i', 'Dual VVT-i'], ['D-CVT', 'transmisi', 'gearbox']], name: 'Myvi', type: 'hatch', seats: 5, badge: { bm: 'Paling laris', en: 'Best seller' }, page: 'https://www.perodua.com.my/our-models/passenger/myvi.html', hero: 'img/hero/myvi.jpg',
      tag: { bm: 'Pilihan nombor satu Malaysia.', en: "Malaysia's favourite car." },
      blurb: { bm: 'Pilihan nombor satu Malaysia. Ruang luas, enjin 1.3 atau 1.5, nilai jual semula tinggi.', en: "Malaysia's favourite. Roomy, 1.3 or 1.5 engine, strong resale value." },
      variants: [['1.3 G', 46700, '1,329 cc', 'D-CVT', 22.2, 1500, 540], ['1.3 G (ASA)', 48800, '1,329 cc', 'D-CVT', 22.2, 1500, 563], ['1.5 X', 51300, '1,496 cc', 'D-CVT', 21.1, 1500, 592], ['1.5 H', 55400, '1,496 cc', 'D-CVT', 21.1, 1500, 640], ['1.5 AV', 60500, '1,496 cc', 'D-CVT', 21.1, 1500, 698]],
      cuts: C('myvi', [['Cranberry Red', '#a3172f', 'cranberry-red'], ['Electric Blue', '#1c7bd0', 'electric-blue'], ['Ivory White', '#f1efe8', 'ivory-white'], ['Glittering Silver', '#b9bcc0', 'glittering-silver'], ['Granite Grey', '#55595e', 'granite-grey']]),
      inter: ['img/int/myvi-1.jpg'] },
    { id: 'ativa', fr: [760, 371], feat: [['18.9 km/l', 'jimat minyak', 'fuel economy'], ['1.0L Turbo', '72 kW · 140 Nm', '72 kW · 140 Nm'], ['D-CVT', 'transmisi', 'gearbox']], name: 'Ativa', type: 'suv', seats: 5, page: 'https://www.perodua.com.my/our-models/suv/ativa.html', hero: 'img/hero/ativa.jpg',
      tag: { bm: 'SUV turbo untuk bandar.', en: 'A turbo SUV made for the city.' },
      blurb: { bm: 'SUV kompak enjin turbo 1.0. Kedudukan tinggi, sesuai untuk bandar.', en: 'Compact SUV with a 1.0 turbo. High seating, made for the city.' },
      variants: [['X', 58000, '998 cc turbo', 'D-CVT', 18.9, 6500, 645], ['H', 62500, '998 cc turbo', 'D-CVT', 18.9, 7000, 695], ['AV', 67500, '998 cc turbo', 'D-CVT', 18.9, 7500, 750]],
      cuts: C('ativa', [['Pearl Delima Red', '#c8321f', 'pearl-delima-red'], ['Pearl Diamond White', '#f4f3ef', 'pearl-diamond-white'], ['Glittering Silver', '#b9bcc0', 'glittering-silver'], ['Granite Grey', '#55595e', 'granite-grey']]),
      inter: ['img/int/ativa-1.jpg', 'img/int/ativa-2.jpg'] },
    { id: 'traz', fr: [760, 359], feat: [['21.3 km/l', 'jimat minyak', 'fuel economy'], ['1.5L', '78 kW · 138 Nm', '78 kW · 138 Nm'], ['D-CVT', 'transmisi', 'gearbox']], name: 'Traz', type: 'suv', seats: 5, badge: { bm: 'Model baharu', en: 'All new' }, page: 'https://www.perodua.com.my/our-models/suv/traz.html', hero: 'img/hero/traz.jpg',
      tag: { bm: 'SUV 1.5 terbaru Perodua.', en: "Perodua's newest 1.5 SUV." },
      blurb: { bm: 'SUV kompak terbaru Perodua dengan enjin 1.5. Lebih besar, lebih selesa untuk perjalanan jauh.', en: "Perodua's newest compact SUV with a 1.5 engine. Bigger and comfier for long drives." },
      variants: [['1.5 X', 78500, '1,496 cc', 'D-CVT', 21.3, 'RM2,xxx', 870], ['1.5 H', 83500, '1,496 cc', 'D-CVT', 21.3, 'RM2,xxx', 925]],
      cuts: C('traz', [['Cranberry Red', '#b3192b', 'cranberry-red'], ['Electric Blue 2-Tone', '#1f6fc2', 'electric-blue-2tone'], ['Ivory White', '#f1efe8', 'ivory-white'], ['Glittering Silver', '#b9bcc0', 'glittering-silver'], ['Glittering Silver 2-Tone', 'linear-gradient(135deg,#b9bcc0 50%,#1c1d20 50%)', 'glittering-silver-2tone'], ['Granite Grey', '#55595e', 'granite-grey']]),
      inter: ['img/int/traz-1.jpg', 'img/int/traz-2.jpg'] },
    { id: 'alza', fr: [750, 420], hero: 'img/hero/alza.jpg', feat: [['22 km/l', 'jimat minyak', 'fuel economy'], ['7', 'tempat duduk', 'seats'], ['1.5L D-CVT', 'Dual VVT-i', 'Dual VVT-i']], name: 'Alza', type: 'mpv', seats: 7, page: 'https://www.perodua.com.my/our-models/mpv/alza.html',
      tag: { bm: 'MPV 7 tempat duduk untuk keluarga.', en: 'A 7-seat MPV for the family.' },
      blurb: { bm: 'MPV 7 tempat duduk untuk keluarga besar. Pintu besar, ruang kaki lega.', en: 'A 7-seat MPV for big families. Wide doors and generous legroom.' },
      variants: [['X', 64500, '1,496 cc', 'D-CVT', 22.0, null, 718], ['H', 70400, '1,496 cc', 'D-CVT', 22.0, null, 783], ['AV', 78000, '1,496 cc', 'D-CVT', 22.0, null, 868]],
      cuts: C('alza', [['Vintage Brown', '#5b4030', 'vintage-brown'], ['Garnet Red', '#7d1b23', 'garnet-red'], ['Ivory White', '#f1efe8', 'ivory-white'], ['Glittering Silver', '#b9bcc0', 'glittering-silver'], ['Elegant Black', '#18191b', 'elegant-black']]),
      inter: ['img/int/alza-1.jpg'] },
    { id: 'aruz', fr: [760, 348], hero: 'img/hero/aruz.jpg', feat: [['7', 'tempat duduk', 'seats'], ['514 L', 'ruang but', 'boot space'], ['220 mm', 'jarak dari tanah', 'ground clearance']], name: 'Aruz', type: 'suv', seats: 7, page: 'https://www.perodua.com.my/our-models/suv/aruz.html',
      tag: { bm: 'SUV 7 tempat duduk, lasak untuk balik kampung.', en: 'A tough 7-seat SUV for the trip home.' },
      blurb: { bm: 'SUV 7 tempat duduk, badan tinggi dan lasak untuk balik kampung.', en: 'A 7-seat SUV, tall and tough enough for the trip back to the kampung.' },
      variants: [['1.5 X', 67000, '1,496 cc', 'Auto 4-kelajuan', null, 4000, 746], ['1.5 AV', 72000, '1,496 cc', 'Auto 4-kelajuan', null, 4000, 800]],
      cuts: C('aruz', [['Garnet Red', '#7d1b23', 'garnet-red'], ['Vintage Brown', '#5b4030', 'vintage-brown'], ['Ivory White', '#f1efe8', 'ivory-white'], ['Glittering Silver', '#b9bcc0', 'glittering-silver'], ['Granite Grey', '#55595e', 'granite-grey'], ['Elegant Black', '#18191b', 'elegant-black']]),
      inter: ['img/int/aruz-1.jpg', 'img/int/aruz-2.jpg'] }
  ],
  sources: [
    { id: 'tiktok', bm: 'TikTok / TikTok Live', en: 'TikTok / TikTok Live' },
    { id: 'mudah', bm: 'Mudah.my', en: 'Mudah.my' },
    { id: 'google', bm: 'Carian Google', en: 'Google search' },
    { id: 'facebook', bm: 'Facebook / Instagram', en: 'Facebook / Instagram' },
    { id: 'kawan', bm: 'Kawan / keluarga', en: 'Friend / family' }
  ],
  docs: {
    gaji: { bm: 'Makan gaji (swasta)', en: 'Private-sector employee', list: [
      ['Salinan MyKad (depan & belakang)', 'Copy of MyKad (front & back)'], ['Lesen memandu', "Driving licence"],
      ['Slip gaji 3 bulan terakhir', 'Last 3 months payslips'], ['Penyata bank 3 bulan (gaji masuk)', '3 months bank statements (salary credit)'],
      ['Penyata KWSP terkini', 'Latest EPF statement'], ['Surat pengesahan majikan (jika diminta)', 'Employer letter (if requested)'] ] },
    kerajaan: { bm: 'Penjawat awam', en: 'Civil servant', list: [
      ['Salinan MyKad (depan & belakang)', 'Copy of MyKad (front & back)'], ['Lesen memandu', 'Driving licence'],
      ['Slip gaji 3 bulan terakhir', 'Last 3 months payslips'], ['Penyata bank 3 bulan', '3 months bank statements'],
      ['Surat pengesahan jawatan', 'Letter confirming your post'] ] },
    sendiri: { bm: 'Bekerja sendiri / bisnes', en: 'Self-employed / business', list: [
      ['Salinan MyKad (depan & belakang)', 'Copy of MyKad (front & back)'], ['Lesen memandu', 'Driving licence'],
      ['Sijil SSM / lesen perniagaan', 'SSM certificate / business licence'], ['Penyata bank 6 bulan (akaun bisnes)', '6 months business bank statements'],
      ['Borang B / e-Filing LHDN terkini', 'Latest Form B / LHDN e-Filing'], ['Gambar premis atau page bisnes (jika ada)', 'Photo of premises or business page (if any)'] ] }
  },
  /* SAMPLE customers. Photos are Perodua campaign images standing in for real key-handover photos. */
  customers: [
    { img: 'img/cust/2.jpg', pos: '50% 40%', who: 'Keluarga En. Hakim', car: 'Traz 1.5 H', when: 'Nov 2026', area: 'Setia Alam' },
    { img: 'img/cust/5.jpg', pos: '45% 30%', who: 'Keluarga En. Danial', car: 'Traz 1.5 X', when: 'Okt 2026', area: 'Shah Alam' },
    { img: 'img/cust/6.jpg', pos: '50% 40%', who: 'Cik Aina', car: 'Ativa H', when: 'Okt 2026', area: 'Puncak Alam' },
    { img: 'img/cust/1.jpg', pos: '88% 40%', who: 'Pn. Farah & suami', car: 'Alza AV', when: 'Sep 2026', area: 'Klang' },
    { img: 'img/cust/3.jpg', pos: '8% 50%', who: 'En. Kelvin', car: 'Aruz 1.5 AV', when: 'Sep 2026', area: 'Bukit Raja' },
    { img: 'img/cust/4.jpg', pos: '70% 40%', who: 'Keluarga En. Rajesh', car: 'Aruz 1.5 X', when: 'Ogos 2026', area: 'Klang' }
  ],
  quotes: [
    { bm: 'Saya tanya pukul 11 malam, dia balas juga. Siap kira ansuran ikut gaji saya.', en: 'I asked at 11pm and still got a reply, with the instalment worked out for my salary.', who: 'Nadia', car: 'Myvi 1.5 H' },
    { bm: 'Loan pertama kena reject, Zuhri tolong cuba bank lain. Seminggu lepas tu dapat kunci.', en: 'My first loan was rejected, Zuhri tried another bank. A week later I had the keys.', who: 'Faizal', car: 'Alza AV' },
    { bm: 'Trade-in Kancil lama pun dia uruskan sekali. Tak payah pergi banyak tempat.', en: 'The trade-in of my old Kancil was handled in the same deal. No running around.', who: 'Puan Rohani', car: 'Aruz 1.5 AV' }
  ]
};
