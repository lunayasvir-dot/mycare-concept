type Pairs = Record<string, readonly [string, string]>;

/** The explanation on the start page. The video takes its captions from here too, so both always say the same. */
export const guide = {
  'g.more': ['Lihat cara kerjanya', 'See how it works'],
  'g.video': ['MyCare dalam satu menit', 'MyCare in one minute'], 'g.videoB': ['Dari pertanyaan pertama sampai pemeriksaan lanjutan. Video tanpa suara, semua penjelasan tertulis.', 'From the first question to the follow-up check. The video is silent and every step is written out.'],
  'g.play': ['Putar video', 'Play video'], 'g.jump': ['Isi video', 'In this video'], 'g.noVideo': ['Video belum bisa dimuat. Semua langkahnya tertulis di sini.', 'The video could not load. Every step is written here.'],
  'g.v0': ['Cara memakai MyCare', 'How to use MyCare'], 'g.v0b': ['Untuk pasien dan keluarga', 'For patients and families'],
  'g.v1': ['Buka Mulai Rawat', 'Open Mulai Rawat'], 'g.v1b': ['Jawab beberapa pertanyaan singkat. Ayu, navigator Anda, menemani dari sini.', 'Answer a few short questions. Ayu, your navigator, is with you from here.'],
  'g.v2': ['Kirim hasil tes dari rumah', 'Send test papers from home'], 'g.v2b': ['Berkas dirapikan, diperiksa Ayu, lalu dipastikan dokter.', 'Papers are sorted, checked by Ayu, then confirmed by a doctor.'],
  'g.v3': ['Lihat hari dan siapa yang memegang', 'See the day and who holds your case'], 'g.v3b': ['Passport selalu menunjukkan posisi Anda dan apa yang ditunggu.', 'The Passport always shows where you are and what is awaited.'],
  'g.v4': ['Tahu tempat dan biayanya lebih dulu', 'Know the place and the cost first'], 'g.v4b': ['Pilih tempat perawatan, lalu lihat apa yang ditanggung sebelum mulai.', 'Choose where to be treated, and see what is covered before you begin.'],
  'g.v5': ['Ajak keluarga membantu', 'Let your family help'], 'g.v5b': ['Mereka melihat dari HP sendiri, hanya bagian yang Anda izinkan.', 'They follow on their own phone, and see only what you allow.'],
  'g.v6': ['Tidak bisa datang? Atur lagi', 'Cannot come? Rearrange it'], 'g.v6b': ['Pilih alasannya, pilih tanggal baru, dan minta ditemani jika perlu.', 'Give the reason, pick a new date, and ask for company if you need it.'],
  'g.v7': ['Semua hasil tetap tersimpan', 'All results stay stored'], 'g.v7b': ['Hasil dan jadwal pemeriksaan berikutnya ada di satu tempat.', 'Your results and your next check are in one place.'],
  'g.v8': ['Coba sendiri di halaman ini', 'Try it yourself on this page'], 'g.v8b': ['Tekan Mulai demo, atau pilih satu peran.', 'Press Start the demo, or choose a role.'],

  'g.one': ['Satu Passport, dilihat bersama', 'One Passport, seen by everyone'], 'g.oneB': ['Semua orang melihat hari dan pemegang kasus yang sama, jadi tidak perlu bertanya ke banyak tempat.', 'Everyone sees the same day and case holder, so there is no need to ask around.'],
  'g.pass': ['Hari ke berapa, siapa yang memegang, berkas, biaya, dan jadwal', 'Which day it is, who holds the case, papers, cost and schedule'],
  'g.o1': ['Melihat langkah berikutnya dan menentukan siapa boleh melihat apa', 'Sees the next step and decides who may see what'], 'g.o2': ['Membantu antar, menemani, dan mengurus kartu asuransi', 'Helps with transport, company and the insurance card'], 'g.o3': ['Mengurus berkas dan jadwal, lalu menelepon jika ada yang terlewat', 'Looks after papers and schedule, and calls if something is missed'], 'g.o4': ['Memastikan hasil dan menjelaskan pilihan perawatan', 'Confirm results and explain the options'],

  'g.how': ['Cara pakai', 'How to use it'], 'g.howB': ['Empat langkah, sesuai siapa Anda.', 'Four steps, depending on who you are.'], 'g.patient': ['Saya pasien', 'I am a patient'], 'g.family': ['Saya keluarga', 'I am family'],
  'g.p1': ['Buka Mulai Rawat', 'Open Mulai Rawat'], 'g.p1b': ['Jawab untuk siapa perawatan ini dan apa yang Anda rasakan. Passport lalu dibuka.', 'Say who the care is for and what you noticed. Your Passport then opens.'],
  'g.p2': ['Kirim hasil tes', 'Send your test papers'], 'g.p2b': ['Kirim dari HP. Ayu memberi tahu jika ada yang kurang.', 'Send them from your phone. Ayu tells you if something is missing.'],
  'g.p3': ['Pilih tempat dan lihat biaya', 'Choose a place and see the cost'], 'g.p3b': ['Peta menunjukkan pilihan dekat rumah. Rencana biaya terbuka sebelum mulai.', 'The map shows options near home. The cost plan is open before you begin.'],
  'g.p4': ['Ikuti jadwalnya', 'Follow the schedule'], 'g.p4b': ['Setiap kunjungan tertulis. Jika terlewat, atur lagi dari sini.', 'Every visit is listed. If you miss one, rearrange it here.'],
  'g.f1': ['Minta diundang', 'Ask to be invited'], 'g.f1b': ['Pasien membuka Akses Keluarga dan memilih apa yang boleh Anda lihat.', 'The patient opens Akses Keluarga and chooses what you may see.'],
  'g.f2': ['Lihat keadaan hari ini', 'See how things stand today'], 'g.f2b': ['Hari ke berapa, siapa yang memegang kasus, dan apa yang ditunggu.', 'Which day it is, who holds the case and what is awaited.'],
  'g.f3': ['Ambil satu tugas', 'Take on a task'], 'g.f3b': ['Atur transportasi, ikut menemani, atau kirim kartu asuransi.', 'Arrange transport, come along, or send the insurance card.'],
  'g.f4': ['Hormati hasil yang pribadi', 'Respect private results'], 'g.f4b': ['Hasil tes baru terlihat jika pasien membukanya untuk Anda.', 'Test results appear only if the patient opens them to you.'],
  'g.tryP': ['Coba sebagai Rina', 'Try it as Rina'], 'g.tryF': ['Coba sebagai Nadia', 'Try it as Nadia'],

  'g.feat': ['Yang ada di dalam aplikasi', 'What is in the app'], 'g.care': ['Selama perawatan', 'During treatment'], 'g.daily': ['Sehari-hari', 'Every day'],
  'g.c1': ['Precision Passport', 'Precision Passport'], 'g.c1b': ['Hasil, keputusan, biaya, dan jadwal dalam satu buku', 'Results, decisions, costs and schedule in one booklet'], 'g.c2': ['Jam perawatan', 'Care clock'], 'g.c2b': ['Hari ke berapa dan siapa yang memegang kasus', 'Which day it is and who holds the case'], 'g.c3': ['Rapat dokter', 'Doctors’ meeting'], 'g.c3b': ['Pendapat beberapa dokter dalam satu halaman', 'Several doctors’ views on one page'],
  'g.c4': ['Tempat dan biaya', 'Place and cost'], 'g.c4b': ['Pilihan dekat rumah dan rencana biayanya', 'Options near home and the cost plan'], 'g.c5': ['Akses Keluarga', 'Akses Keluarga'], 'g.c5b': ['Berbagi sebagian, dan bisa dihentikan kapan saja', 'Share some of it, and stop at any time'], 'g.c6': ['Ayu dan pendamping', 'Ayu and a companion'], 'g.c6b': ['Kirim pesan, atau minta ditemani saat kunjungan', 'Send a message, or ask for company on a visit'],
  'g.d1b': ['Pilih paket dan rumah sakitnya', 'Choose a package and a hospital'], 'g.d2': ['Dokter dan janji', 'Doctors and booking'], 'g.d2b': ['Cari dokter, lalu pesan waktunya', 'Find a doctor, then book a time'], 'g.d3': ['Riwayat hasil', 'Result history'], 'g.d3b': ['Hasil laboratorium lama tetap tersimpan', 'Older laboratory results stay stored'], 'g.d4b': ['Langkah, jarak, detak jantung, dan BMI', 'Steps, distance, heart rate and BMI'], 'g.d5': ['Artikel dan poin', 'Articles and points'], 'g.d5b': ['Bacaan singkat dan poin layanan umum', 'Short reads and points from everyday services'], 'g.d6b': ['Satu tombol di halaman beranda', 'One button on the home screen'],
} as const satisfies Pairs;
