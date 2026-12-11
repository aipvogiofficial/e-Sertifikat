# e-Serti AIPVOGI

Generator sertifikat AIPVOGI (narasumber, moderator, panitia, peran lain, dan sertifikat penghargaan) berbasis PWA.
Data tersimpan di Google Sheet melalui Google Apps Script; tanda tangan dan stempel disimpan di Google Drive pribadi, bukan di repositori ini.

- Hasil: JPG dan PDF A4 landscape 300 dpi
- Nomor otomatis: `{urut}/AIPVOGI/Sek/{bulan Romawi}/{tahun}` dari tanggal terbit (tanggal sertifikat ditandatangani)
- Sertifikat penghargaan: pilih jenis "Penghargaan" di tab Kegiatan; cukup tanggal terbit, tanpa tanggal kegiatan (ditandai `moda = Penghargaan`, tidak perlu mengubah Apps Script)
- Tiga admin (adminpusat, admin1, admin2), riwayat bersama, mode demo untuk mencoba
