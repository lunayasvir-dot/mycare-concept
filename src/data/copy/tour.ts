type Pairs = Record<string, readonly [string, string]>;

export const tour = {
  'to.q1': ['Apakah saya perlu periksa?', 'Do I need a check?'], 'to.c1': ['Maya menjawab lima pertanyaan dan memasang pengingat.', 'Maya answers five questions and sets a reminder.'],
  'to.q2': ['Harus mulai dari mana?', 'Where do I start?'], 'to.c2': ['Rina bertemu Ayu, Passport terbuka, dan Hari 0 dimulai.', 'Rina meets Ayu, her Passport opens, and Day 0 begins.'],
  'to.q3': ['Apakah berkas saya benar?', 'Are my papers right?'], 'to.c3': ['AI merapikan berkas, Ayu memperbaiki satu kesalahan, dokter memastikan.', 'AI sorts the papers, Ayu fixes a mistake, the doctor confirms.'],
  'to.q4': ['Apa pilihan saya?', 'What are my options?'], 'to.c4': ['Beberapa pendapat dokter menjadi satu halaman untuk Rina.', 'Several doctors’ opinions become one page for Rina.'],
  'to.q5': ['Haruskah saya ke Jakarta?', 'Must I go to Jakarta?'], 'to.c5': ['Peta menunjukkan Rina bisa dirawat dekat rumah.', 'The map shows that Rina can be treated near home.'],
  'to.q6': ['Bagaimana biayanya?', 'What about the cost?'], 'to.c6': ['Rina melihat rencana biaya sebelum perawatan dimulai.', 'Rina sees the cost plan before treatment begins.'],
  'to.q7': ['Bisakah anak saya membantu?', 'Can my daughter help?'], 'to.c7': ['Rina berbagi jam perawatan, dan hasil tes tetap miliknya.', 'Rina shares the clock, and her test results stay hers.'],
  'to.q8': ['Saya tidak bisa datang.', 'I cannot come.'], 'to.c8': ['Satu kunjungan terlewat, lalu diatur lagi bersama Lina.', 'A missed visit is arranged again, with Lina at her side.'],
  'to.q9': ['Siapa yang memperhatikan semua ini?', 'Who is watching over all this?'], 'to.c9': ['Di meja Ayu, kasus Rina terlihat dengan hari dan pemegang yang sama.', 'On Ayu’s desk, Rina’s case shows the same day and holder.'],
  'to.q10': ['Setelah selesai, lalu apa?', 'It is finished. What now?'], 'to.c10': ['Pemeriksaan Rina berikutnya sudah ada di kalender.', 'Rina’s next check is already on the calendar.'],
  'to.replay': ['Ulangi', 'Replay'], 'to.auto': ['Putar otomatis', 'Auto-play'], 'to.stop': ['Hentikan putar otomatis', 'Stop auto-play'], 'to.exit': ['Keluar dari tur', 'Leave the tour'], 'to.free': ['Pakai aplikasi dari sini', 'Use the app from here'], 'to.of': ['{n} dari 10', '{n} of 10'],
} as const satisfies Pairs;
