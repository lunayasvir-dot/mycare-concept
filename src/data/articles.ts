type Two = { id: string; en: string };
export const articles: { id: string; title: Two; minutes: Two; body: { id: string[]; en: string[] } }[] = [
  { id: 'kenali-tubuh', title: { id: 'Mengenali perubahan pada tubuh Anda', en: 'Noticing changes in your body' }, minutes: { id: '2 menit baca', en: '2 minute read' },
    body: { id: ['Setiap tubuh berbeda. Mengenal keadaan yang biasa bagi Anda membantu Anda menyadari jika ada yang berubah.', 'Jika ada perubahan yang membuat Anda ragu, tidak perlu menebak sendiri. Buat janji dengan dokter dan ceritakan apa yang Anda lihat atau rasakan.'], en: ['Every body is different. Knowing what is usual for you helps you notice when something changes.', 'If a change makes you unsure, you do not have to guess alone. Book a doctor and describe what you see or feel.'] } },
  { id: 'siap-ke-dokter', title: { id: 'Menyiapkan kunjungan ke dokter', en: 'Preparing for a doctor’s visit' }, minutes: { id: '2 menit baca', en: '2 minute read' },
    body: { id: ['Tulis pertanyaan Anda sebelum berangkat. Mulai dari yang paling penting.', 'Bawa hasil tes yang Anda punya dan ajak seseorang untuk ikut mendengarkan.'], en: ['Write down your questions before you go. Start with the most important one.', 'Bring any test papers you have, and ask someone to come and listen with you.'] } },
];
