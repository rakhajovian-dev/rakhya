// Gradasi pink-putih per waktu (bg1..bg3 = atas ke bawah) dan aksen per hari (0 = Minggu)
export const periods = {
  pagi:  { label: 'Pagi',  bg: ['#FFFDFB', '#FFF0F3', '#FADADD'] },
  siang: { label: 'Siang', bg: ['#FFFFFF', '#FFF5F0', '#F8D2D8'] },
  sore:  { label: 'Sore',  bg: ['#FFF3E8', '#FADADD', '#E9A9B4'] },
  malam: { label: 'Malam', bg: ['#F6E4EA', '#E6BCCB', '#C98FA5'] },
};

// Gradasi velvet plum-rosewood untuk Dark Theme per waktu
export const darkPeriods = {
  pagi:  { label: 'Pagi',  bg: ['#1D1319', '#2A1A23', '#3E2531'] },
  siang: { label: 'Siang', bg: ['#19141A', '#261C26', '#3A2633'] },
  sore:  { label: 'Sore',  bg: ['#221417', '#351D24', '#4B2830'] },
  malam: { label: 'Malam', bg: ['#120C14', '#1E1320', '#2E1C2D'] },
};

export const dayNames = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
export const dayAccents = ['#B2465C', '#B5485F', '#A8506B', '#B8566A', '#B04A5E', '#A9475F', '#BE5470'];

// Aksen rose/peach/blush lembut yang tetap kontras di Dark Theme
export const darkDayAccents = ['#F28DA1', '#F497A9', '#E597B4', '#F5A0AD', '#EE90A4', '#E68BA4', '#FA9FB7'];

// Palet partikel harmonis untuk mode terang & gelap per suasana waktu
export const particlePalettes = {
  light: {
    pagi:  ['#E8899E', '#F4B0BC', '#FFD1DC'],
    siang: ['#E07D95', '#F2A9B6', '#FCD5C5'],
    sore:  ['#D9788B', '#EBA49B', '#F9CFA9'],
    malam: ['#9F5772', '#C97B97', '#DFB0C3'],
  },
  dark: {
    pagi:  ['#F7A8BA', '#FFD0DA', '#E3849D'],
    siang: ['#F4B2C2', '#F8D4C2', '#DE8BA7'],
    sore:  ['#F7A99E', '#FFD2B5', '#E8889F'],
    malam: ['#F298B5', '#C9A0E8', '#FFD2E2'],
  },
};

// Jam 5-10 pagi, 11-14 siang, 15-17 sore, selebihnya malam
export const periodFor = h =>
  h >= 5 && h < 11 ? 'pagi' : h < 15 && h >= 11 ? 'siang' : h >= 15 && h < 18 ? 'sore' : 'malam';

export function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export function getThemePalette({ period, day, mode }) {
  const isDark = mode === 'dark';
  const periodMap = isDark ? darkPeriods : periods;
  const accentList = isDark ? darkDayAccents : dayAccents;
  const paletteMap = isDark ? particlePalettes.dark : particlePalettes.light;
  const bg = (periodMap[period] || periodMap.pagi).bg;
  const accent = accentList[day] || accentList[0];
  return {
    mode,
    period,
    day,
    label: (periodMap[period] || periodMap.pagi).label,
    bg,
    accent,
    accentRgb: hexToRgb(accent),
    particles: [accent, ...(paletteMap[period] || paletteMap.pagi)],
  };
}
