LumiLibrary UAS - Perpustakaan Teknik Informatika
=================================================

VERSI TERBARU
- Login sebelum masuk
- Login dapat digunakan oleh Admin maupun Anggota/Mahasiswa
- Pendaftaran anggota membuat akun login + data anggota otomatis
- Anggota tidak muncul sebelum ada yang mendaftar
- Anggota memiliki halaman "Akun Saya"
- Anggota dapat melihat profil dan riwayat sendiri
- Anggota dapat mencari katalog dan meminjam buku sendiri
- Anggota dapat melihat pinjaman aktif, jatuh tempo, dan mengembalikan buku
- Maksimal 3 buku aktif per anggota
- Admin dapat mengelola buku dan anggota
- Peminjaman/pengembalian tersimpan di MySQL
- Buku otomatis berubah Tersedia <-> Dipinjam
- Data awal peminjaman dan pengembalian kosong
- Database digunakan bersama sehingga dapat diakses beberapa pengguna melalui server/LAN

CARA MENJALANKAN
1. Install XAMPP.
2. Aktifkan Apache dan MySQL.
3. Extract folder LumiLibrary-UAS ke C:\xampp\htdocs\
4. Buka http://localhost/phpmyadmin/
5. Import file database.sql.
6. Buka http://localhost/LumiLibrary-UAS/

LOGIN ADMIN UAS
Username: admin
Password: admin123

LOGIN ANGGOTA
- Klik "Daftar sebagai anggota" pada halaman login.
- Isi nama, NIM/username, email, kelas/program studi, nomor telepon, dan password.
- Setelah berhasil daftar, pengguna otomatis masuk sebagai anggota.
- Akun tersebut dapat digunakan lagi untuk login.

ALUR PEMINJAMAN ANGGOTA
Login -> Katalog Buku -> pilih buku -> Pinjam -> Konfirmasi -> buku menjadi Dipinjam.
Untuk mengembalikan: Peminjaman -> Kembalikan -> buku kembali Tersedia.

AKSES DARI KOMPUTER LAIN
Jika komputer lain berada pada jaringan yang sama dengan komputer server, gunakan alamat IP komputer server, contoh:
http://192.168.1.10/LumiLibrary-UAS/

Catatan: jangan membuka index.html dengan double-click jika ingin database dan login PHP bekerja. Gunakan Apache melalui localhost.
