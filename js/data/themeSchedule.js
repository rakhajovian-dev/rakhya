// Gradasi pink-putih per waktu (bg1..bg3 = atas ke bawah) dan aksen per hari (0 = Minggu)
export const periods = {
  pagi:  { label: 'Pagi',  bg: ['#FFFDFB', '#FFF0F3', '#FADADD'] },
  siang: { label: 'Siang', bg: ['#FFFFFF', '#FFF5F0', '#F8D2D8'] },
  sore:  { label: 'Sore',  bg: ['#FFF3E8', '#FADADD', '#E9A9B4'] },
  malam: { label: 'Malam', bg: ['#F6E4EA', '#E6BCCB', '#C98FA5'] },
};
export const dayNames = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
export const dayAccents = ['#B2465C', '#B5485F', '#A8506B', '#B8566A', '#B04A5E', '#A9475F', '#BE5470'];
// Jam 5-10 pagi, 11-14 siang, 15-17 sore, selebihnya malam
export const periodFor = h => (h >= 5 && h < 11 ? 'pagi' : h < 15 && h >= 11 ? 'siang' : h >= 15 && h < 18 ? 'sore' : 'malam');
