# e-Serti AIPVOGI

Generator sertifikat AIPVOGI (narasumber, moderator, panitia, peran lain, dan sertifikat penghargaan) berbasis PWA.
Data tersimpan di Google Sheet melalui Google Apps Script; tanda tangan dan stempel disimpan di Google Drive pribadi, bukan di repositori ini.

- Hasil: JPG dan PDF A4 landscape 300 dpi
- Nomor otomatis: `{urut}/AIPVOGI/Sek/{bulan Romawi}/{tahun}` dari tanggal terbit (tanggal sertifikat ditandatangani)
- Sertifikat penghargaan: pilih jenis "Penghargaan" di tab Kegiatan; cukup tanggal terbit, tanpa tanggal kegiatan (ditandai `moda = Penghargaan`, tidak perlu mengubah Apps Script)
- Nomor per peran (satu nomor untuk semua orang) atau **nomor berbeda untuk setiap orang** (nomor peran = nomor awal; disimpan sebagai `__per_orang` di kolom `nomor_peran`)
- Upload Excel: kolom No, Nama, Institusi/Instansi, Prodi, Peran/Kategori (nomor dibagikan mengikuti kolom Urutan, atau No bila tidak ada Urutan); tersedia "Awalan peran" (mis. Penulis Soal + Terbanyak Ke-1)
- Kode `{prodi}` di paragraf: satu kegiatan untuk beberapa prodi (prodi diisi per file Excel / kolom Prodi / per orang) → tetap satu link unduh
- Institusi penerima (opsional) tampil di bawah nama
- Penandatangan per kegiatan: 1 orang (Ketua Umum, bawaan) atau 2 orang (Ketua Umum + penandatangan kedua, mis. Ketua Bidang Uji Kompetensi); TTD kedua dan latar kedua disimpan di Drive (Code.gs v1.7)
- Penerima institusi (piagam): pada kegiatan penghargaan pilih "Penerima: Institusi"; nama institusi biru, label "Atas Prestasinya Sebagai", predikat per baris Excel mengisi kode `{predikat}` di paragraf (ditandai `__piagam` di `nomor_peran`)
- Tiga admin (adminpusat, admin1, admin2), riwayat bersama, mode demo untuk mencoba
