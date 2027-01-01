// Landemerkene som har egen 3D-modell. Ett oppslag for 3D, 2D-kortet og «Om», og
// kilden til ATTRIBUTION.md. En modell uten godkjent lisens skal ikke inn her.

/** Lisensene som er godkjent. Alle tillater kommersiell bruk. */
export const GODKJENTE_LISENSER = {
  'CC0-1.0': { navn: 'CC0 1.0', url: 'https://creativecommons.org/publicdomain/zero/1.0/', kreditering: false },
  'CC-BY-4.0': { navn: 'CC BY 4.0', url: 'https://creativecommons.org/licenses/by/4.0/', kreditering: true },
}

const EGEN = {
  skaper: 'Lende',
  lisens: 'CC-BY-4.0',
  kommersiell: true,
  kilde: 'Høydedata © Kartverket',
  kildeUrl: 'https://hoydedata.no/',
  kreditering: 'Egen modell, bygget på høydedata © Kartverket (CC BY 4.0)',
  endringer: 'Grunnflate, høyder og takform er målt i laserdata. Fasader og farger er forenklet og tegnet for hånd.',
}

/**
 * `midt` er modellens nullpunkt i UTM 32. `vinkel` er u-aksens retning i grader mot
 * klokka fra øst, og v-aksen står 90 grader videre. `front` er siden man ser bygget fra
 * når det åpnes, også i grader fra øst. `fot` er omrissene i [u, v], og
 * det er de som fjerner de vanlige husene under. Har bygget `laser`, er formen utledet av
 * laserdata innenfor omrissene (scripts/bak-landemerker.mjs). Ellers er den i modeller.js.
 * `laser.vegg` er én farge, eller én per omriss. `laser.spir` er spirene, som er for smale til å
 * komme med i takflatene: [u, v, halv bredde, fot, topp].
 */
export const LANDEMERKER = [
  {
    id: 'slottet', navn: 'Det kongelige slott', kort: 'Slottet', by: 'Oslo', aar: '1849', arkitekt: 'H.D.F. Linstow',
    midt: [596575, 6643441], front: -45, vinkel: 61.5, bakke: 34.5, hoyde: 28,
    fot: [[[-46, -30], [-8, -30], [-8, -38], [21, -38], [21, -30], [59, -30], [59, 38], [41, 38], [41, -2], [-27, -2], [-27, 38], [-46, 38]]],
    ...EGEN,
  },
  {
    id: 'operaen', navn: 'Operahuset', kort: 'Operaen', by: 'Oslo', aar: '2008', arkitekt: 'Snøhetta',
    midt: [598055, 6642408], front: 215, vinkel: 66, bakke: 2.6, hoyde: 36,
    fot: [[[-61, -97], [4, -88], [50, -80], [50, -22], [41, 40], [-14, 100], [-61, 100]]],
    ...EGEN,
  },
  {
    id: 'munch', navn: 'MUNCH', kort: 'MUNCH', by: 'Oslo', aar: '2021', arkitekt: 'estudio Herreros',
    midt: [598163, 6642200], front: 205, vinkel: 66, bakke: 2.8, hoyde: 58,
    fot: [[[-36, -31], [45, -31], [45, 24], [3, 24], [-36, 19]]],
    ...EGEN,
  },
  {
    id: 'plaza', navn: 'Oslo Plaza', kort: 'Plaza', by: 'Oslo', aar: '1990', arkitekt: 'White Arkitekter',
    midt: [598192, 6642953], front: 285, vinkel: 31, bakke: 4, hoyde: 110,
    fot: [[[-26, -6], [39, -6], [39, 15], [-26, 15]]],
    ...EGEN,
  },
  {
    id: 'posthuset', navn: 'Posthuset', kort: 'Posthuset', by: 'Oslo', aar: '1975', arkitekt: 'Rolf Christian Krognes',
    midt: [598128, 6642855], front: 285, vinkel: 65.5, bakke: 4.3, hoyde: 108,
    fot: [[[-14.5, -12], [14.5, -12], [14.5, 59], [-14.5, 59]]],
    ...EGEN,
  },
  {
    id: 'raadhuset', navn: 'Oslo rådhus', kort: 'Rådhuset', by: 'Oslo', aar: '1950', arkitekt: 'Arnstein Arneberg og Magnus Poulsson',
    midt: [596945.5, 6642880], front: 222, vinkel: 66.5, bakke: 4.3, hoyde: 75,
    fot: [[[-37, -33], [49, -33], [49, 32], [-37, 32]]],
    ...EGEN,
  },
  {
    id: 'barcode', navn: 'Barcode', kort: 'Barcode', by: 'Oslo', aar: '2009–2016', arkitekt: 'Blant andre Snøhetta, MVRDV, Dark og a-lab',
    midt: [598410, 6642490], vinkel: 66, front: 225, bakke: 4, hoyde: 66,
    fot: [[[-50, 147], [24, 147], [24, 173], [-50, 173]], [[-51, 98], [27, 98], [27, 141], [-51, 141]], [[-51, 72], [31, 72], [31, 91], [-51, 91]], [[-51, 31], [38, 31], [38, 51], [-51, 51]], [[-51, 9], [43, 9], [43, 22], [-51, 22]], [[-51, -14], [52, -14], [52, 4], [-51, 4]], [[-51, -59], [57, -59], [57, -27], [-51, -27]], [[-51, -92], [57, -92], [57, -69], [-51, -69]], [[-49, -120], [54, -120], [54, -105], [-49, -105]], [[3, -155], [43, -155], [43, -140], [3, -140]], [[-52, -168], [33, -168], [33, -155], [-52, -155]]],
    laser: { vegg: ['#aebbc2', '#8f8a80', '#dfe5e6', '#a9a79f', '#4b4f52', '#c9cfd1', '#9c8f84', '#ece9e2', '#7d8a90', '#d5d8d6', '#b9a58c'], takfarge: '#a7abab' }, ...EGEN,
  },
  {
    id: 'deichman', navn: 'Deichman Bjørvika', kort: 'Deichman', by: 'Oslo', aar: '2020', arkitekt: 'Lund Hagem og Atelier Oslo',
    midt: [598014, 6642541], vinkel: 155.7, front: 215, bakke: 3, hoyde: 36,
    fot: [[[-40, -26], [40, -26], [40, 26], [-40, 26]]],
    laser: { vegg: '#dfe4e4', takfarge: '#c9cccb', glass: '#9fb4bd', etasje: 5 }, ...EGEN,
  },
  {
    id: 'stortinget', navn: 'Stortinget', kort: 'Stortinget', by: 'Oslo', aar: '1866', arkitekt: 'Emil Victor Langlet',
    midt: [597307, 6643001], vinkel: -28.2, front: 150, bakke: 12, hoyde: 24,
    fot: [[[-36, -33], [36, -33], [36, 33], [-36, 33]]],
    laser: { vegg: '#d8b98a', takfarge: '#7d8a80', glass: '#5d564c', etasje: 6 }, ...EGEN,
  },
  {
    id: 'domkirken', navn: 'Oslo domkirke', kort: 'Domkirken', by: 'Oslo', aar: '1697', arkitekt: 'Ukjent, ombygd av Alexis de Chateauneuf',
    midt: [597685, 6642961], vinkel: -23.5, front: 240, bakke: 8, hoyde: 40,
    fot: [[[-32, -24], [32, -24], [32, 24], [-32, 24]]],
    laser: { vegg: '#a66d50', takfarge: '#6f8f80', vindu: 0, valg: { avvik: 2.2, minFlateM2: 24, tolM: 1.5 } }, ...EGEN,
  },
  {
    id: 'nationaltheatret', navn: 'Nationaltheatret', kort: 'Nationaltheatret', by: 'Oslo', aar: '1899', arkitekt: 'Henrik Bull',
    midt: [596976, 6643147], vinkel: -29, front: -30, bakke: 14, hoyde: 28,
    fot: [[[-46, -23], [46, -23], [46, 23], [-46, 23]]],
    laser: { vegg: '#dcc08c', takfarge: '#74867c', glass: '#5d564c', etasje: 5.5 }, ...EGEN,
  },
  {
    id: 'universitetet', navn: 'Universitetet i Oslo, Domus Media', kort: 'Universitetet', by: 'Oslo', aar: '1851', arkitekt: 'Christian H. Grosch',
    midt: [597043, 6643290], vinkel: 61.5, front: -118, bakke: 16, hoyde: 25,
    fot: [[[-44, -40], [44, -40], [44, 40], [-44, 40]]],
    laser: { vegg: '#e2d3ab', takfarge: '#7b827e', glass: '#565f66', etasje: 5 }, ...EGEN,
  },
  {
    id: 'spektrum', navn: 'Oslo Spektrum', kort: 'Spektrum', by: 'Oslo', aar: '1990', arkitekt: 'LPO arkitekter',
    midt: [598115, 6643029], vinkel: 31.1, front: 240, bakke: 4, hoyde: 30,
    fot: [[[-50, -38], [50, -38], [50, 38], [-50, 38]]],
    laser: { vegg: '#9a6a52', takfarge: '#8b8f8e', vindu: 0 }, ...EGEN,
  },
  {
    id: 'holmenkollen', navn: 'Holmenkollbakken', kort: 'Holmenkollbakken', by: 'Oslo', aar: '2010', arkitekt: 'JDS Architects',
    midt: [592967.6, 6648658], vinkel: -30, front: 275, bakke: 366, hoyde: 57,
    fot: [[[-40, -8], [44, -8], [44, 8], [-40, 8]], [[44, -28], [97, -28], [97, 30], [44, 30]]],
    ...EGEN,
  },
  {
    id: 'akershus', navn: 'Akershus slott', kort: 'Akershus slott', by: 'Oslo', aar: '1300-tallet', arkitekt: 'Ukjent, ombygd under Christian 4.',
    midt: [597104, 6642293], vinkel: 6.5, front: 200, bakke: 25, hoyde: 28,
    fot: [[[-19, -39], [24, -39], [24, 44], [-19, 44]]],
    laser: { vegg: '#b08a72', takfarge: '#97604c', vindu: 0, spir: [[1.5, -22, 3.4, 46, 54], [-3, 27, 3.2, 45, 53]], valg: { avvik: 1.5, minFlateM2: 20, tolM: 1.5 } }, ...EGEN,
  },
  {
    id: 'nidarosdomen', navn: 'Nidarosdomen', kort: 'Nidarosdomen', by: 'Trondheim', aar: 'Rundt 1300', arkitekt: 'Ukjent, gjenreist fra 1869',
    midt: [569718, 7033916], vinkel: 2, front: 215, bakke: 13.8, hoyde: 76,
    fot: [[[-54, -13], [53, -13], [53, 13], [-54, 13]], [[-11, -27], [10, -27], [10, 28], [-11, 28]], [[-55, -25], [-39, -25], [-39, 20], [-55, 20]]],
    laser: { vegg: '#9b9f97', takfarge: '#7f9488', vindu: 0, spir: [[-0.5, 1, 8, 52, 91]], valg: { avvik: 2, minFlateM2: 16, tolM: 1.3 } }, ...EGEN,
  },
  {
    id: 'kristiansten', navn: 'Kristiansten festning', kort: 'Kristiansten', by: 'Trondheim', aar: '1685', arkitekt: 'Johan Caspar von Cicignon',
    midt: [570400, 7033928.5], vinkel: 2, front: 215, bakke: 67, hoyde: 18,
    fot: [[[-9.5, -11], [9.5, -11], [9.5, 11], [-9.5, 11]]],
    laser: { vegg: '#efebe0', takfarge: '#8d6253', etasje: 4, vindu: 1 }, ...EGEN,
  },
  {
    id: 'haakonshallen', navn: 'Håkonshallen', kort: 'Håkonshallen', by: 'Bergen', aar: '1261', arkitekt: 'Ukjent, bygget for Håkon Håkonsson',
    midt: [297148, 6701596], vinkel: -53.6, front: 205, bakke: 4, hoyde: 25,
    fot: [[[-20, -9.5], [20, -9.5], [20, 9.5], [-20, 9.5]]],
    laser: { vegg: '#b3a68f', takfarge: '#716a62', vindu: 0, valg: { avvik: 1.5, minFlateM2: 20, tolM: 1.4 } }, ...EGEN,
  },
  {
    id: 'rosenkrantz', navn: 'Rosenkrantztårnet', kort: 'Rosenkrantztårnet', by: 'Bergen', aar: '1560-årene', arkitekt: 'Ukjent, ombygd for Erik Rosenkrantz',
    midt: [297195, 6701520], vinkel: 45, front: 245, bakke: 5, hoyde: 27,
    fot: [[[-12.5, -8.5], [12.5, -8.5], [12.5, 8.5], [-12.5, 8.5]]],
    laser: { vegg: '#b5a993', takfarge: '#7b746b', etasje: 5, vindu: 0, valg: { avvik: 1.5, minFlateM2: 16, tolM: 1.3 } }, ...EGEN,
  },
  {
    id: 'stavangerdomkirke', navn: 'Stavanger domkirke', kort: 'Domkirken', by: 'Stavanger', aar: '1100-tallet', arkitekt: 'Ukjent',
    midt: [312208, 6541255], vinkel: -28, front: 215, bakke: 10.6, hoyde: 24,
    fot: [[[-32, -12.5], [33, -12.5], [33, 12.5], [-32, 12.5]]],
    laser: { vegg: '#aaa597', takfarge: '#7d8585', vindu: 0, valg: { avvik: 1.5, minFlateM2: 18, tolM: 1.4 } }, ...EGEN,
  },
  {
    id: 'bragerneskirke', navn: 'Bragernes kirke', kort: 'Bragernes kirke', by: 'Drammen', aar: '1871', arkitekt: 'Ernst Norgrenn',
    midt: [567813, 6623817], vinkel: 68, front: 225, bakke: 17.8, hoyde: 50,
    fot: [[[-29, -12], [27, -12], [27, 12], [-29, 12]]],
    laser: { vegg: '#a5563f', takfarge: '#5f6568', vindu: 0, spir: [[-23, 0, 5.2, 46, 72]], valg: { avvik: 2, minFlateM2: 14, tolM: 1.2 } }, ...EGEN,
  },
  {
    id: 'ishavskatedralen', navn: 'Ishavskatedralen', kort: 'Ishavskatedralen', by: 'Tromsø', aar: '1965', arkitekt: 'Jan Inge Hovig',
    midt: [886166.7, 7758279], vinkel: -45.4, front: 165, bakke: 25, hoyde: 32,
    fot: [[[-26, -14], [0, -9], [26, -11], [26, 10], [0, 8], [-26, 13]]],
    ...EGEN,
  },
  {
    id: 'tromsodomkirke', navn: 'Tromsø domkirke', kort: 'Domkirken', by: 'Tromsø', aar: '1861', arkitekt: 'Christian Heinrich Grosch',
    midt: [884978, 7758161.5], vinkel: -4, front: 215, bakke: 8, hoyde: 34,
    fot: [[[-20, -10], [21, -10], [21, 11], [-20, 11]], [[-27, -4], [-19, -4], [-19, 6], [-27, 6]]],
    laser: { vegg: '#d9c48f', takfarge: '#6b7275', vindu: 0, spir: [[-22, 1.2, 2.8, 28, 42]], valg: { avvik: 1.5, minFlateM2: 18, tolM: 1.3 } }, ...EGEN,
  },
  {
    id: 'vikingskipet', navn: 'Vikingskipet', kort: 'Vikingskipet', by: 'Hamar', aar: '1992', arkitekt: 'Niels Torp og Biong & Biong',
    midt: [614361, 6741562], vinkel: 67.3, front: 195, bakke: 127, hoyde: 31,
    fot: [[[-128, 0], [-100, -24], [-60, -45], [-20, -53], [20, -53], [60, -43], [100, -21], [127, 0], [100, 21], [60, 47], [20, 54], [-20, 54], [-60, 54], [-100, 29]]],
    ...EGEN,
  },
  {
    id: 'hamardomen', navn: 'Hamardomen', kort: 'Hamardomen', by: 'Hamar', aar: '1998', arkitekt: 'Lund & Slaatto',
    midt: [610951, 6741348], vinkel: 19, front: 245, bakke: 137.5, hoyde: 15.5,
    fot: [[[-33, -27], [33, -27], [33, 8], [-33, 8]]],
    ...EGEN,
  },
  {
    id: 'garmo', navn: 'Garmo stavkirke', kort: 'Garmo stavkirke', by: 'Lillehammer', aar: 'Rundt 1150', arkitekt: 'Ukjent, gjenreist på Maihaugen i 1921',
    midt: [579566.8, 6776040], vinkel: 27, front: 250, bakke: 251.3, hoyde: 15,
    fot: [[[-9, -7], [11, -7], [11, 8.5], [-9, 8.5]]],
    ...EGEN,
  },
  {
    id: 'mjostaarnet', navn: 'Mjøstårnet', kort: 'Mjøstårnet', by: 'Brumunddal', aar: '2019', arkitekt: 'Voll Arkitekter',
    midt: [604777, 6750671], vinkel: -32, front: 255, bakke: 127.5, hoyde: 85,
    fot: [[[-20, -12], [21, -12], [21, 9], [-20, 9]]],
    ...EGEN,
  },
  {
    id: 'roroskirke', navn: 'Røros kirke', kort: 'Røros kirke', by: 'Røros', aar: '1784', arkitekt: 'Peter Leonard Neumann',
    midt: [622672, 6940772], vinkel: -53.8, front: 250, bakke: 651.7, hoyde: 50,
    fot: [[[-26, -15], [26, -15], [26, 15], [-26, 15]]],
    laser: { vegg: '#eeece4', takfarge: '#5c6063', vindu: 0, spir: [[20.3, 0.5, 2.6, 690, 702]], valg: { avvik: 1.5, minFlateM2: 18, tolM: 1.3 } }, ...EGEN,
  },
  {
    id: 'heddal', navn: 'Heddal stavkirke', kort: 'Heddal stavkirke', by: 'Notodden', aar: '1200-tallet', arkitekt: 'Ukjent',
    midt: [509955, 6604603], vinkel: -3, front: 235, bakke: 22.3, hoyde: 26,
    fot: [[[-10, -9], [15, -9], [15, 8.5], [-10, 8.5]]],
    ...EGEN,
  },
  {
    id: 'kongsbergkirke', navn: 'Kongsberg kirke', kort: 'Kongsberg kirke', by: 'Kongsberg', aar: '1761', arkitekt: 'Joachim Andreas Stukenbrock',
    midt: [536412, 6614373], vinkel: -3, front: 215, bakke: 170.9, hoyde: 48,
    fot: [[[-19, -25], [17, -25], [17, 23], [-19, 23]]],
    laser: { vegg: '#9c5a45', takfarge: '#51575a', vindu: 0, spir: [[-11.5, 0.4, 3, 209, 219.5]], valg: { avvik: 1.5, minFlateM2: 18, tolM: 1.3 } }, ...EGEN,
  },
  {
    id: 'fredriksten', navn: 'Fredriksten festning', kort: 'Fredriksten', by: 'Halden', aar: '1661', arkitekt: 'Willem Coucheron',
    midt: [637206, 6555819], vinkel: 10, front: 235, bakke: 110, hoyde: 16,
    fot: [[[-72.9, 9.7], [-46.2, 11.3], [-46.3, 28.8], [-73.9, 27.3]], [[-45.8, 13.8], [-16.5, 14.6], [-16.2, 30.5], [-45.6, 29.6]], [[-14.9, 14.4], [26.4, 18.2], [25.9, 33.5], [-15.4, 31.3]], [[30.2, 5.8], [43.1, 6.7], [46.1, 57.9], [33.4, 60.1]], [[-60.0, 55.6], [-53.9, 50.8], [-36.6, 51.5], [-34.0, 62.5], [-46.7, 62.8], [-49.9, 77.0], [-65.0, 77.5]], [[-0.1, 39.0], [17.9, 40.3], [17.5, 48.6], [-0.5, 47.7]], [[-75.7, -47.6], [-51.2, -60.1], [-28.6, -50.5], [-28.5, -35.6], [-48.9, -43.4], [-71.1, -34.4]], [[44.9, 20.6], [60.4, 18.5], [61.9, 31.0], [46.4, 33.1]], [[-27.7, 44.2], [-16.0, 42.2], [-14.5, 50.8], [-26.2, 52.9]]],
    laser: { vegg: '#e4ddcb', takfarge: '#8f5a46', vindu: 0, minst: 3, valg: { avvik: 1.5, minFlateM2: 30, tolM: 1.5 } }, ...EGEN,
  },
  {
    id: 'kristiansanddomkirke', navn: 'Kristiansand domkirke', kort: 'Domkirken', by: 'Kristiansand', aar: '1885', arkitekt: 'Henrik Thrap-Meyer',
    midt: [440814, 6445421], vinkel: -2, front: 305, bakke: 8.4, hoyde: 70,
    fot: [[[-30, -22], [34, -22], [34, 21], [-30, 21]]],
    laser: { vegg: '#b9b3a4', takfarge: '#5f6a6c', vindu: 0, spir: [[25.5, 0.8, 4.3, 42, 78.4]], valg: { avvik: 2, minFlateM2: 18, tolM: 1.3 } }, ...EGEN,
  },
  {
    id: 'lindesnes', navn: 'Lindesnes fyr', kort: 'Lindesnes fyr', by: 'Lindesnes', aar: '1915', arkitekt: 'Ukjent',
    midt: [384494, 6428431], vinkel: 0, front: 215, bakke: 38, hoyde: 16,
    fot: [[[-5, -11], [6, -11], [6, 4.5], [-5, 4.5]]],
    ...EGEN,
  },
  {
    id: 'vaagankirke', navn: 'Vågan kirke', kort: 'Lofotkatedralen', by: 'Kabelvåg', aar: '1898', arkitekt: 'Carl Julius Bergstrøm',
    midt: [726859, 7576997], vinkel: -19.5, front: 215, bakke: 8.5, hoyde: 41,
    fot: [[[-26, -13], [24, -13], [24, 17], [-26, 17]]],
    laser: { vegg: '#e3c56f', takfarge: '#5d6567', vindu: 0, spir: [[-20.7, 0.5, 3.4, 33.5, 49.5]], valg: { avvik: 1.5, minFlateM2: 18, tolM: 1.3 } }, ...EGEN,
  },
  {
    id: 'svolvaerkirke', navn: 'Svolvær kirke', kort: 'Svolvær kirke', by: 'Svolvær', aar: '1934', arkitekt: 'Harald Sund og August Nielsen',
    midt: [729964.4, 7579280.7], vinkel: 75, front: 225, bakke: 12.4, hoyde: 33,
    fot: [[[-18, -8], [17, -8], [17, 9], [-18, 9]]],
    ...EGEN,
  },
  {
    id: 'nordlyskatedralen', navn: 'Nordlyskatedralen', kort: 'Nordlyskatedralen', by: 'Alta', aar: '2013', arkitekt: 'Schmidt Hammer Lassen og Link Arkitektur',
    midt: [1041162, 7825688], vinkel: 0, front: 235, bakke: 50.3, hoyde: 47,
    fot: [[[-14.4, 15.6], [-18.1, 11.2], [-20.0, 4.4], [-21.2, -5.0], [-20.0, -26.9], [-13.1, -20.0], [-10.0, -16.2], [7.5, -15.6], [17.5, -11.9], [20.6, -7.5], [20.9, -2.5], [18.1, 3.8], [13.8, 8.1], [6.2, 12.5], [1.2, 14.8], [-7.5, 15.6]]],
    ...EGEN,
  },
  {
    id: 'hammerfestkirke', navn: 'Hammerfest kirke', kort: 'Hammerfest kirke', by: 'Hammerfest', aar: '1961', arkitekt: 'Hans Magnus',
    midt: [1037730, 7905080], vinkel: 46, front: 20, bakke: 18, hoyde: 30,
    fot: [[[-25, -7], [22, -7], [22, 10], [-25, 10]]],
    ...EGEN,
  },
  {
    id: 'vardohus', navn: 'Vardøhus festning', kort: 'Vardøhus', by: 'Vardø', aar: '1738', arkitekt: 'Michael Jansen Sundt',
    midt: [1312316, 7957165], vinkel: 20, front: 250, bakke: 9, hoyde: 8,
    fot: [[[-3.2, 60.8], [-11.4, 54.8], [-15.1, 40.5], [-40.7, 41.7], [-35.4, 18.1], [-52.8, 4.3], [-42.2, -5.5], [-33.0, -8.8], [-34.1, -32.3], [-10.2, -26.1], [3.6, -45.3], [15.2, -25.7], [40.5, -25.9], [34.9, -2.3], [44.3, 1.0], [53.0, 10.5], [42.7, 21.0], [32.4, 25.5], [35.5, 47.5], [26.3, 47.8], [10.9, 42.2], [7.0, 51.9]]],
    ...EGEN,
  },
]

/** Ønsket, men uten en modell vi kan bruke ennå. Vises i ATTRIBUTION.md. */
export const MANGLER = [
  { navn: 'Astrup Fearnley Museet', by: 'Oslo', hvorfor: 'Ingen fri modell funnet. Kan bygges av laserdata.' },
]

/** [u, v] i modellen → [øst, nord] i UTM 32. Ren. */
export function tilUtm({ midt, vinkel }, [u, v]) {
  const c = Math.cos((vinkel * Math.PI) / 180), s = Math.sin((vinkel * Math.PI) / 180)
  return [midt[0] + u * c - v * s, midt[1] + u * s + v * c]
}

/** Landemerkene med hele grunnflaten på arket, med omriss i arkets meter. Ren. */
export function landemerkerPaaArket({ minE, minN, widthM, heightM }) {
  const til = (l) => (p) => { const [e, n] = tilUtm(l, p); return [e - minE, heightM - (n - minN)] }
  return LANDEMERKER.map((l) => {
    const omriss = l.fot.map((r) => r.map(til(l)))
    const alle = omriss.flat()
    const x = alle.reduce((s, p) => s + p[0], 0) / alle.length, y = alle.reduce((s, p) => s + p[1], 0) / alle.length
    return { ...l, x, y, omriss }
  }).filter((l) => l.omriss.flat().every(([x, y]) => x >= 0 && y >= 0 && x <= widthM && y <= heightM))
}

const TREFF_M = 15

/** Landemerket et trykk på kartet gjelder, eller null. x og y i arkets meter. Ren. */
export function landemerkeVed(x, y, meta) {
  return landemerkerPaaArket(meta).find((l) => l.omriss.some((r) => inni(r, [x, y])
    || r.some((a, i) => {
      const b = r[(i + 1) % r.length], dx = b[0] - a[0], dy = b[1] - a[1]
      const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)))
      return Math.hypot(a[0] + dx * t - x, a[1] + dy * t - y) < TREFF_M
    }))) ?? null
}

function inni(ring, [x, y]) {
  let inne = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j]
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inne = !inne
  }
  return inne
}

/** Husene uten dem landemerkene erstatter: midten, eller over halve omrisset, er inne. Ren. */
export function utenLandemerkehus(hus, landemerker) {
  const ringer = landemerker.flatMap((l) => l.omriss)
  if (!ringer.length) return hus
  return hus.filter((h) => {
    const m = h.reduce((s, p) => [s[0] + p[0] / h.length, s[1] + p[1] / h.length], [0, 0])
    return !ringer.some((r) => inni(r, m) || h.filter((p) => inni(r, p)).length > h.length / 2)
  })
}

/** Blikket som åpner 3D på et landemerke. Ren. */
export const stedForLandemerke = (l) => ({
  x: l.x, y: l.y, navn: l.navn, landemerke: l.id, modell: true, loft: l.hoyde * 0.45, vinkelFra: l.front,
  radiusM: Math.max(75, l.hoyde * 0.8, ...l.fot.flat().map(([u, v]) => 0.8 * Math.hypot(u, v))),
})
