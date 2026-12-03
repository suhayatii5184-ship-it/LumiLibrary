CREATE DATABASE IF NOT EXISTS lumilibrary CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE lumilibrary;
SET FOREIGN_KEY_CHECKS=0;
DROP TABLE IF EXISTS loans;
DROP TABLE IF EXISTS notifications;
DROP TABLE IF EXISTS activities;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS books;
DROP TABLE IF EXISTS members;
DROP TABLE IF EXISTS settings;
SET FOREIGN_KEY_CHECKS=1;

CREATE TABLE books (
  id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(180) NOT NULL,
  author VARCHAR(150) NOT NULL,
  category VARCHAR(100) NOT NULL,
  year SMALLINT UNSIGNED NOT NULL,
  cover VARCHAR(255) NOT NULL,
  status ENUM('available','borrowed') NOT NULL DEFAULT 'available'
) ENGINE=InnoDB;

CREATE TABLE members (
  id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(120) NOT NULL,
  class_name VARCHAR(120) NOT NULL,
  phone VARCHAR(30) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE users (
  id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(60) NOT NULL UNIQUE,
  email VARCHAR(160) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(120) NOT NULL,
  role ENUM('admin','member') NOT NULL DEFAULT 'member',
  member_id INT UNSIGNED NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE loans (
  id BIGINT UNSIGNED PRIMARY KEY,
  book_id INT UNSIGNED NOT NULL,
  member_id INT UNSIGNED NOT NULL,
  borrow_date DATE NOT NULL,
  due_date DATE NOT NULL,
  return_date DATE NULL,
  status ENUM('borrowed','returned') NOT NULL DEFAULT 'borrowed',
  CONSTRAINT fk_loans_book FOREIGN KEY (book_id) REFERENCES books(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_loans_member FOREIGN KEY (member_id) REFERENCES members(id) ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE notifications (
  id BIGINT UNSIGNED PRIMARY KEY,
  title VARCHAR(180) NOT NULL,
  text TEXT NOT NULL,
  time VARCHAR(80) NOT NULL,
  read_flag TINYINT(1) NOT NULL DEFAULT 0
) ENGINE=InnoDB;

CREATE TABLE activities (
  id BIGINT UNSIGNED PRIMARY KEY,
  icon VARCHAR(10) NOT NULL,
  text VARCHAR(255) NOT NULL,
  time VARCHAR(80) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE settings (
  id TINYINT UNSIGNED PRIMARY KEY,
  library_name VARCHAR(150) NOT NULL,
  address VARCHAR(255) NOT NULL,
  phone VARCHAR(50) NOT NULL,
  dark TINYINT(1) NOT NULL DEFAULT 0
) ENGINE=InnoDB;

INSERT INTO books (title,author,category,year,cover,status) VALUES
('Dasar Algoritma dan Pemrograman','Abdul Kadir','Algoritma & Pemrograman',2022,'assets/cover-1.svg','available'),
('Struktur Data dan Algoritma','Rosa A.S. & M. Shalahuddin','Struktur Data',2021,'assets/cover-2.svg','available'),
('Sistem Basis Data','Fathansyah','Basis Data',2022,'assets/cover-3.svg','available'),
('Pemrograman Web Modern','Budi Raharjo','Pemrograman Web',2023,'assets/cover-4.svg','available'),
('Sistem Operasi','Abdul Kadir','Sistem Operasi',2021,'assets/cover-5.svg','available'),
('Jaringan Komputer','Melwin Syafrizal','Jaringan Komputer',2022,'assets/cover-6.svg','available'),
('Rekayasa Perangkat Lunak','Ian Sommerville','RPL',2020,'assets/cover-7.svg','available'),
('Analisis dan Perancangan Sistem','Hanif Al Fatta','Analisis Sistem',2021,'assets/cover-8.svg','available'),
('Pemrograman Berorientasi Objek','Rosa A.S. & M. Shalahuddin','PBO',2022,'assets/cover-1.svg','available'),
('Kecerdasan Buatan','Suyanto','Kecerdasan Buatan',2021,'assets/cover-2.svg','available'),
('Matematika Diskrit untuk Informatika','Rinaldi Munir','Matematika Diskrit',2023,'assets/cover-3.svg','available'),
('Sistem Digital','Floyd','Sistem Digital',2020,'assets/cover-4.svg','available'),
('Interaksi Manusia dan Komputer','Jenny Preece','IMK',2021,'assets/cover-5.svg','available'),
('Keamanan Komputer dan Jaringan','William Stallings','Keamanan',2022,'assets/cover-6.svg','available'),
('Cloud Computing dan Teknologi Internet','Thomas Erl','Cloud Computing',2023,'assets/cover-7.svg','available');

INSERT INTO users (username,email,password_hash,full_name,role,member_id) VALUES
('admin','admin@lumilibrary.local','$2y$12$NDK8XcinPO4ShfqPEZmmVuMRid8yVF8QFNhMplpOzmruGyp7g7dHa','Administrator LumiLibrary','admin',NULL);

INSERT INTO settings (id,library_name,address,phone,dark) VALUES (1,'LumiLibrary','Perpustakaan Teknik Informatika','08xx-xxxx-xxxx',0);
-- Tidak ada data anggota dan tidak ada transaksi peminjaman/pengembalian awal.
-- Anggota dibuat otomatis saat mahasiswa melakukan pendaftaran akun.
