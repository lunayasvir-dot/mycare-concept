type Pairs = Record<string, readonly [string, string]>;

export const tour = {
  'to.q1': ['Apakah saya perlu periksa?', 'Do I need a check?'], 'to.c1': ['Maya, keponakan Rina, membuka MyCare seperti biasa. Kali ini ia mencoba Kenal Dulu.', 'Maya, Rina’s niece, opens MyCare as usual. This time she tries Kenal Dulu.'],
  'to.q2': ['Harus mulai dari mana?', 'Where do I start?'], 'to.c2': ['Maya bercerita kepada bibinya. Rina menemukan benjolan, bertemu Ayu, dan Hari 0 dimulai.', 'Maya tells her aunt. Rina has found a lump, meets Ayu, and Day 0 begins.'],
  'to.q3': ['Apakah berkas saya benar?', 'Are my papers right?'], 'to.c3': ['Rina mengirim tiga berkas dari rumah. AI merapikan, Ayu memperbaiki satu kesalahan, dokter memastikan.', 'Rina sends three papers from home. AI sorts them, Ayu fixes a mistake, the doctor confirms.'],
  'to.q4': ['Apa pilihan saya?', 'What are my options?'], 'to.c4': ['Rina tidak perlu berkeliling mencari pendapat. Para dokter bertemu, dan hasilnya satu halaman untuknya.', 'Rina need not travel from doctor to doctor. They meet, and she gets one page.'],
  'to.q5': ['Haruskah saya ke Jakarta?', 'Must I go to Jakarta?'], 'to.c5': ['Rina takut harus jauh dari rumah. Peta menunjukkan ia bisa dirawat di Bandar Lampung.', 'Rina fears being far from home. The map shows she can be treated in Bandar Lampung.'],
  'to.q6': ['Bagaimana biayanya?', 'What about the cost?'], 'to.c6': ['Sebelum perawatan dimulai, Rina sudah tahu apa yang ditanggung dan apa yang belum.', 'Before treatment begins, Rina knows what is covered and what is not.'],
  'to.q7': ['Bisakah anak saya membantu?', 'Can my daughter help?'], 'to.c7': ['Nadia, putrinya, memantau dari HP sendiri. Hasil tes tetap milik Rina sampai ia mau berbagi.', 'Nadia, her daughter, follows from her own phone. Results stay Rina’s until she shares them.'],
  'to.q8': ['Saya tidak bisa datang.', 'I cannot come.'], 'to.c8': ['Satu kunjungan terlewat. Tidak ada yang menyalahkan Rina, dan Lina datang menemani.', 'One visit is missed. Nobody blames Rina, and Lina comes along next time.'],
  'to.q9': ['Siapa yang memperhatikan semua ini?', 'Who is watching over all this?'], 'to.c9': ['Di Jakarta, Ayu melihat hari dan pemegang yang sama dengan HP Rina.', 'In Jakarta, Ayu sees the same day and holder as Rina’s phone.'],
  'to.q10': ['Setelah selesai, lalu apa?', 'It is finished. What now?'], 'to.c10': ['Perawatan selesai. Hasil Rina tetap tersimpan, dan pemeriksaan berikutnya sudah di kalender.', 'Treatment is done. Rina’s results stay stored, and her next check is on the calendar.'],
  'to.replay': ['Ulangi', 'Replay'], 'to.auto': ['Putar otomatis', 'Auto-play'], 'to.stop': ['Hentikan putar otomatis', 'Stop auto-play'], 'to.exit': ['Keluar dari tur', 'Leave the tour'], 'to.free': ['Pakai aplikasi dari sini', 'Use the app from here'], 'to.of': ['{n} dari 10', '{n} of 10'],
} as const satisfies Pairs;
