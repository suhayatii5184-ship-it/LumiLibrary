const KEY="lumilibrary_data_v2";
const API_URL="api/api.php";
const defaultData={
  books:[
    {id:1,title:"Dasar Algoritma dan Pemrograman",author:"Abdul Kadir",category:"Algoritma & Pemrograman",year:2022,cover:"assets/cover-1.svg",status:"available"},
    {id:2,title:"Struktur Data dan Algoritma",author:"Rosa A.S. & M. Shalahuddin",category:"Struktur Data",year:2021,cover:"assets/cover-2.svg",status:"available"},
    {id:3,title:"Sistem Basis Data",author:"Fathansyah",category:"Basis Data",year:2022,cover:"assets/cover-3.svg",status:"available"},
    {id:4,title:"Pemrograman Web Modern",author:"Budi Raharjo",category:"Pemrograman Web",year:2023,cover:"assets/cover-4.svg",status:"available"},
    {id:5,title:"Sistem Operasi",author:"Abdul Kadir",category:"Sistem Operasi",year:2021,cover:"assets/cover-5.svg",status:"available"},
    {id:6,title:"Jaringan Komputer",author:"Melwin Syafrizal",category:"Jaringan Komputer",year:2022,cover:"assets/cover-6.svg",status:"available"},
    {id:7,title:"Rekayasa Perangkat Lunak",author:"Ian Sommerville",category:"RPL",year:2020,cover:"assets/cover-7.svg",status:"available"},
    {id:8,title:"Analisis dan Perancangan Sistem",author:"Hanif Al Fatta",category:"Analisis Sistem",year:2021,cover:"assets/cover-8.svg",status:"available"},
    {id:9,title:"Pemrograman Berorientasi Objek",author:"Rosa A.S. & M. Shalahuddin",category:"PBO",year:2022,cover:"assets/cover-1.svg",status:"available"},
    {id:10,title:"Kecerdasan Buatan",author:"Suyanto",category:"Kecerdasan Buatan",year:2021,cover:"assets/cover-2.svg",status:"available"},
    {id:11,title:"Matematika Diskrit untuk Informatika",author:"Rinaldi Munir",category:"Matematika Diskrit",year:2023,cover:"assets/cover-3.svg",status:"available"},
    {id:12,title:"Sistem Digital",author:"Floyd",category:"Sistem Digital",year:2020,cover:"assets/cover-4.svg",status:"available"},
    {id:13,title:"Interaksi Manusia dan Komputer",author:"Jenny Preece",category:"IMK",year:2021,cover:"assets/cover-5.svg",status:"available"},
    {id:14,title:"Keamanan Komputer dan Jaringan",author:"William Stallings",category:"Keamanan",year:2022,cover:"assets/cover-6.svg",status:"available"},
    {id:15,title:"Cloud Computing dan Teknologi Internet",author:"Thomas Erl",category:"Cloud Computing",year:2023,cover:"assets/cover-7.svg",status:"available"}
  ],
  members:[],
  loans:[],
  notifications:[],
  activities:[],
  settings:{libraryName:"LumiLibrary",address:"Perpustakaan Teknik Informatika",phone:"08xx-xxxx-xxxx",dark:false}
};
let data=structuredClone(defaultData), currentPage="dashboard", serverMode=false, currentUser=null;


async function api(action,payload={}){
  let res;
  try{
    res=await fetch(API_URL,{method:"POST",headers:{"Content-Type":"application/json"},credentials:"same-origin",body:JSON.stringify({action,...payload})});
  }catch(e){
    throw new Error("Server belum terhubung. Jalankan Apache + MySQL dan buka web melalui http://localhost/LumiLibrary-UAS/");
  }
  const json=await res.json().catch(()=>({success:false,message:"Respons server tidak valid."}));
  if(!res.ok||!json.success) throw new Error(json.message||"Permintaan gagal.");
  return json;
}
async function getMe(){
  try{const res=await fetch(API_URL+"?action=me",{credentials:"same-origin",cache:"no-store"});const j=await res.json();return j.success?j.data:null}catch(e){return null}
}
function showAuth(mode="login",error=""){
  const screen=document.getElementById("authScreen");const root=document.getElementById("authContent");screen.style.display="grid";
  const register=mode==="register";
  root.innerHTML=`
  <div class="auth-panel">
    <div class="auth-welcome"><div class="eyebrow">LumiLibrary • Teknik Informatika</div><span class="auth-role">${register?"FORMULIR ANGGOTA":"AKSES PERPUSTAKAAN"}</span></div>
    <h1>${register?"Daftar sebagai mahasiswa":"Selamat datang kembali"}</h1>
    <p>${register?"Buat akun anggota. Setelah berhasil, kamu langsung dapat login dan meminjam buku.":"Masuk untuk membaca katalog dan melakukan peminjaman buku."}</p>
    ${error?`<div class="auth-note error">⚠️ ${esc(error)}</div>`:""}
    ${!register?`<div class="login-choice"><div class="login-choice-card active"><b>🎓 Anggota / Siswa</b><span>Login untuk meminjam buku</span></div><div class="login-choice-card"><b>🔐 Admin</b><span>Kelola perpustakaan</span></div></div>`:""}
    <form class="auth-form" id="authForm">
      ${register?`<div class="form-group"><label>NAMA LENGKAP</label><input name="name" placeholder="Contoh: Caca Cantik" required></div><div class="form-group"><label>NIM / USERNAME</label><input name="username" placeholder="Contoh: 23110001" required></div><div class="form-group"><label>EMAIL</label><input name="email" type="email" placeholder="nama@email.com" required></div><div class="form-grid auth-form-grid"><div class="form-group"><label>KELAS / PROGRAM STUDI</label><input name="className" value="Teknik Informatika" required></div><div class="form-group"><label>NOMOR TELEPON</label><input name="phone" placeholder="08xxxxxxxxxx"></div></div>`:`<div class="form-group"><label>USERNAME ATAU EMAIL</label><input name="identity" placeholder="Masukkan username / email" required autocomplete="username"></div>`}
      <div class="form-group"><label>PASSWORD</label><input name="password" type="password" minlength="6" placeholder="Minimal 6 karakter" required autocomplete="current-password"></div>
      <button class="auth-submit" type="submit">${register?"Daftar & Masuk":"Masuk ke Perpustakaan"}</button>
    </form>
    <p class="auth-switch">${register?"Sudah punya akun?":"Belum punya akun?"} <button onclick="showAuth('${register?"login":"register"}')">${register?"Masuk sekarang":"Daftar sebagai anggota"}</button></p>
  </div>
  <div class="auth-hero">
    <div class="auth-hero-badge">PERPUSTAKAAN DIGITAL</div>
    <h2>Belajar lebih teratur, <em>pinjam lebih mudah.</em></h2>
    <p>Satu akun mahasiswa untuk mencari buku mata kuliah Teknik Informatika, meminjam buku, melihat jatuh tempo, dan mengembalikan buku.</p>
    <div class="auth-feature-grid"><div><b>01</b><span>Katalog mata kuliah</span></div><div><b>02</b><span>Pinjam secara online</span></div><div><b>03</b><span>Riwayat pribadi</span></div><div><b>04</b><span>Database terpusat</span></div></div>
    <div class="auth-quote">“Satu akun, satu perpustakaan, semua kebutuhan referensi kuliah.”</div>
  </div>`;
  document.getElementById("authForm").onsubmit=async e=>{e.preventDefault();const f=e.currentTarget;const payload=Object.fromEntries(new FormData(f));const submit=f.querySelector("button[type=submit]");submit.disabled=true;submit.textContent="Memproses...";try{const j=await api(register?"register":"login",payload);currentUser=j.data;screen.style.display="none";await startApp();toast(j.message)}catch(err){showAuth(mode,err.message)}finally{submit.disabled=false}};
}
async function logout(){try{await api("logout")}catch(e){} currentUser=null;document.getElementById("authScreen").style.display="grid";showAuth("login");}
async function startApp(){
  document.getElementById("authScreen").style.display="none";
  const admin=currentUser?.role==="admin";
  const memberLabel=document.getElementById("memberNavLabel");
  if(memberLabel)memberLabel.textContent=admin?"Anggota":"Akun Saya";
  document.querySelectorAll(".nav-item").forEach(b=>{
    const p=b.dataset.page;
    b.style.display=(!admin&&["reports","settings"].includes(p))?"none":"flex";
  });
  document.getElementById("userNameTop").textContent=currentUser?.name||"Pengguna";
  document.getElementById("userAvatar").textContent=(currentUser?.name||"P").charAt(0).toUpperCase();
  const roleText=document.querySelector(".profile-mini small");
  const roleName=document.querySelector(".profile-mini strong");
  if(roleName)roleName.textContent=currentUser?.name||"Pengguna";
  if(roleText)roleText.textContent=admin?"Administrator":"Anggota / Mahasiswa";
  currentPage="dashboard";await initData();
}
async function initData(){data=await loadData();render();}

async function loadData(){
  try{
    const res=await fetch(API_URL+"?action=all",{cache:"no-store"});
    if(!res.ok)throw new Error("API "+res.status);
    const json=await res.json();
    if(!json.success)throw new Error(json.message||"API error");
    serverMode=true;
    localStorage.setItem(KEY,JSON.stringify(json.data));
    setServerBadge(true);
    return json.data;
  }catch(e){
    setServerBadge(false);
    try{return JSON.parse(localStorage.getItem(KEY))||structuredClone(defaultData)}catch(_){return structuredClone(defaultData)}
  }
}
async function save(){
  localStorage.setItem(KEY,JSON.stringify(data));
  if(currentUser?.role!=="admin"){updateBadges();return;}
  updateBadges();
  if(!serverMode)return;
  try{
    const res=await fetch(API_URL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"save",data})});
    const json=await res.json();
    if(!res.ok||!json.success)throw new Error(json.message||"Gagal menyimpan");
    setServerBadge(true);
  }catch(e){
    serverMode=false;setServerBadge(false);toast("Server tidak tersambung. Data lokal tetap tersimpan.");
  }
}
function setServerBadge(online){
  const el=document.getElementById("serverStatus");
  if(!el)return;
  el.textContent=online?"● Database terhubung":"● Mode lokal";
  el.className="server-status "+(online?"online":"offline");
}
function esc(s){return String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[m]))}
function money(n){return new Intl.NumberFormat("id-ID").format(n)}
function byId(arr,id){return arr.find(x=>Number(x.id)===Number(id))}
function today(){return new Date().toISOString().slice(0,10)}
function formatDate(s){if(!s)return "-";const d=new Date(s+"T00:00:00");return d.toLocaleDateString("id-ID",{day:"2-digit",month:"short",year:"numeric"})}
function toast(msg){const t=document.getElementById("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2200)}
function updateBadges(){const unread=data.notifications.filter(n=>!n.read).length;document.getElementById("notifBadge").textContent=unread;document.getElementById("topNotifDot").style.display=unread?"block":"none"}

function go(page){if(currentUser?.role!=="admin"&&["reports","settings"].includes(page))return toast("Menu ini khusus administrator.");currentPage=page;document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.page===page));render();window.scrollTo({top:0,behavior:"smooth"});document.querySelector(".sidebar")?.classList.remove("open")}
document.querySelectorAll(".nav-item").forEach(b=>b.addEventListener("click",()=>go(b.dataset.page)));
document.querySelectorAll("[data-page]").forEach(b=>{if(!b.classList.contains("nav-item"))b.addEventListener("click",()=>go(b.dataset.page))});
document.getElementById("menuToggle").onclick=()=>document.querySelector(".sidebar").classList.toggle("open");
document.getElementById("globalSearch").addEventListener("input",e=>{
  if(e.target.value.trim()){currentPage="books";document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.page==="books"));renderBooks(e.target.value)}
});

function render(){
  const pages={dashboard:renderDashboard,books:renderBooks,loans:renderLoans,members:currentUser?.role==="admin"?renderMembers:renderMemberProfile,returns:renderReturns,reports:renderReports,notifications:renderNotifications,settings:renderSettings};
  (pages[currentPage]||renderDashboard)();
  updateBadges();
}

function pageHead(kicker,title,sub,actions=""){
  return `<div class="page-head"><div><div class="eyebrow">${kicker}</div><h1>${title}</h1><p class="subtitle">${sub}</p></div><div class="actions">${actions}</div></div>`
}
function renderDashboard(){
  const total=data.books.length, available=data.books.filter(b=>b.status==="available").length, borrowed=data.books.filter(b=>b.status==="borrowed").length, members=data.members.length;
  const myLoans=data.loans.filter(l=>l.status==="borrowed"&&Number(l.memberId)===Number(currentUser?.member_id));
  const recent=data.activities.slice(0,5);
  if(currentUser?.role!=="admin"){
    const me=data.members.find(m=>Number(m.id)===Number(currentUser.member_id));
    document.getElementById("app").innerHTML=`
      ${pageHead("Halo, "+esc(currentUser.name),"Selamat datang di LumiLibrary.","<button class=\"btn primary\" onclick=\"go('books')\">📚 Cari Buku</button>")}
      <div class="member-welcome"><div><span class="welcome-badge">AKUN ANGGOTA AKTIF</span><h2>Temukan buku untuk tugas dan kuliahmu.</h2><p>Cari referensi Teknik Informatika, pinjam buku yang tersedia, lalu pantau semua pinjamanmu dari halaman ini.</p><div class="welcome-actions"><button class="btn primary" onclick="go('books')">Jelajahi Katalog →</button><button class="btn secondary" onclick="go('members')">Lihat Akun Saya</button></div></div><div class="member-hero-icon">📚</div></div>
      <div class="stat-grid"><div class="stat"><div class="stat-top"><span>Total Buku</span><div class="stat-icon">▤</div></div><strong>${total}</strong><small>koleksi perpustakaan</small></div><div class="stat"><div class="stat-top"><span>Buku Tersedia</span><div class="stat-icon">✓</div></div><strong>${available}</strong><small>siap dipinjam</small></div><div class="stat"><div class="stat-top"><span>Pinjaman Saya</span><div class="stat-icon">↗</div></div><strong>${myLoans.length}</strong><small>maksimal 3 buku</small></div><div class="stat"><div class="stat-top"><span>Status Anggota</span><div class="stat-icon">♙</div></div><strong>Aktif</strong><small>${esc(me?.className||"Teknik Informatika")}</small></div></div>
      <div class="grid-2"><div class="card"><div class="card-head"><h3>Rekomendasi buku</h3><button class="link-btn" onclick="go('books')">Lihat semua</button></div><div class="book-strip">${data.books.filter(b=>b.status==="available").slice(0,4).map(b=>`<div class="book-mini"><img src="${b.cover}" alt=""><div><strong>${esc(b.title)}</strong><small>${esc(b.category)}</small><button class="mini-borrow" onclick="openLoanModal(${b.id})">Pinjam</button></div></div>`).join("")}</div></div><div class="card"><div class="card-head"><h3>Pinjaman saya</h3><button class="link-btn" onclick="go('loans')">Lihat</button></div>${myLoans.length?`<div class="activity">${myLoans.map(l=>{const b=byId(data.books,l.bookId);return `<div class="activity-item"><div class="activity-dot">📖</div><div><p>${esc(b?.title||"Buku")}</p><small>Jatuh tempo ${formatDate(l.dueDate)}</small></div></div>`}).join("")}</div>`:`<div class="empty compact"><strong>Belum ada buku yang dipinjam</strong>Pilih buku dari katalog untuk memulai.</div>`}</div></div>`;
    return;
  }
  const recentAdmin=recent;
  document.getElementById("app").innerHTML=`
    ${pageHead("Dashboard Administrator","Perpustakaan Teknik Informatika","Pantau koleksi, anggota, dan sirkulasi dari satu tempat.",`<button class="btn primary" onclick="openBookModal()">＋ Tambah Buku</button>`)}
    <div class="hero"><div class="hero-copy"><div class="eyebrow">Baca • Belajar • Bertumbuh</div><h2>Kelola perpustakaan dengan <em>lebih rapi.</em></h2><p>LumiLibrary membantu pengelola Teknik Informatika mengatur koleksi mata kuliah, anggota, peminjaman, pengembalian, serta laporan secara terstruktur.</p><button class="btn secondary" onclick="go('books')">Jelajahi Katalog →</button></div><img src="assets/hero-library.svg" alt="Ilustrasi perpustakaan"></div>
    <div class="stat-grid"><div class="stat"><div class="stat-top"><span>Total Buku</span><div class="stat-icon">▤</div></div><strong>${total}</strong><small>koleksi terdaftar</small></div><div class="stat"><div class="stat-top"><span>Tersedia</span><div class="stat-icon">✓</div></div><strong>${available}</strong><small>buku siap dipinjam</small></div><div class="stat"><div class="stat-top"><span>Dipinjam</span><div class="stat-icon">↗</div></div><strong>${borrowed}</strong><small>sedang dibaca anggota</small></div><div class="stat"><div class="stat-top"><span>Anggota</span><div class="stat-icon">♙</div></div><strong>${members}</strong><small>anggota terdaftar</small></div></div>
    <div class="grid-2"><div class="card"><div class="card-head"><h3>Koleksi pilihan</h3><button class="link-btn" onclick="go('books')">Lihat semua</button></div><div class="book-strip">${data.books.slice(0,4).map(b=>`<div class="book-mini"><img src="${b.cover}" alt=""><div><strong>${esc(b.title)}</strong><small>${esc(b.author)}</small></div></div>`).join("")}</div></div><div class="card"><div class="card-head"><h3>Aktivitas terbaru</h3><button class="link-btn" onclick="go('notifications')">Semua</button></div><div class="activity">${recentAdmin.map(a=>`<div class="activity-item"><div class="activity-dot">${a.icon}</div><div><p>${esc(a.text)}</p><small>${esc(a.time)}</small></div></div>`).join("")}</div></div></div>`;
}
function bookRows(list){
  if(!list.length)return `<div class="empty"><strong>Buku tidak ditemukan</strong>Coba kata kunci atau kategori lain.</div>`;
  return `<table class="table"><thead><tr><th>Buku</th><th>Kategori</th><th>Tahun</th><th>Status</th><th>Aksi</th></tr></thead><tbody>
  ${list.map(b=>`<tr><td><div class="book-cell"><img class="book-thumb" src="${b.cover}"><div><strong>${esc(b.title)}</strong><small>${esc(b.author)}</small></div></div></td><td>${esc(b.category)}</td><td>${b.year}</td><td><span class="badge ${b.status}">${b.status==="available"?"Tersedia":"Sedang dipinjam"}</span></td><td>${currentUser?.role==="admin"?`<button class="btn secondary" onclick="editBook(${b.id})">Edit</button> <button class="btn danger" onclick="deleteBook(${b.id})">Hapus</button>`:`<button class="btn primary" onclick="openLoanModal(${b.id})" ${b.status!=="available"?"disabled":""}>Pinjam</button>`}</td></tr>`).join("")}</tbody></table>`;
}
function renderBooks(query=""){
  const cats=[...new Set(data.books.map(b=>b.category))];
  document.getElementById("app").innerHTML=`
  ${pageHead("Koleksi","Katalog Buku","Cari dan lihat koleksi buku mata kuliah Teknik Informatika.",currentUser?.role==="admin"?`<button class="btn primary" onclick="openBookModal()">＋ Tambah Buku</button>`:"") }
  <div class="toolbar"><input class="field search" id="bookSearch" placeholder="Cari judul atau penulis..." value="${esc(query)}"><select class="field" id="bookCategory"><option value="">Semua kategori</option>${cats.map(c=>`<option>${esc(c)}</option>`).join("")}</select><select class="field" id="bookStatus"><option value="">Semua status</option><option value="available">Tersedia</option><option value="borrowed">Dipinjam</option></select></div>
  <div class="table-wrap" id="bookTable">${bookRows(data.books)}</div>`;
  const refresh=()=>{const q=document.getElementById("bookSearch").value.toLowerCase(),c=document.getElementById("bookCategory").value,s=document.getElementById("bookStatus").value;document.getElementById("bookTable").innerHTML=bookRows(data.books.filter(b=>(b.title.toLowerCase().includes(q)||b.author.toLowerCase().includes(q))&&(!c||b.category===c)&&(!s||b.status===s)))};
  document.getElementById("bookSearch").oninput=refresh;document.getElementById("bookCategory").onchange=refresh;document.getElementById("bookStatus").onchange=refresh;
}
function renderLoans(){
  const rows=data.loans.filter(l=>l.status==="borrowed"&& (currentUser?.role==="admin" || Number(l.memberId)===Number(currentUser?.member_id)));
  document.getElementById("app").innerHTML=`
  ${pageHead("Sirkulasi","Peminjaman",currentUser?.role==="admin"?"Pantau semua buku yang sedang dipinjam anggota.":"Lihat buku yang sedang kamu pinjam.",`<button class="btn primary" onclick="openLoanModal()">＋ Pinjam Buku</button>`)}
  <div class="table-wrap">${rows.length?`<table class="table"><thead><tr><th>Buku</th><th>Anggota</th><th>Tanggal Pinjam</th><th>Jatuh Tempo</th><th>Status</th><th>Aksi</th></tr></thead><tbody>${rows.map(l=>{const b=byId(data.books,l.bookId),m=byId(data.members,l.memberId);return `<tr><td><div class="book-cell"><img class="book-thumb" src="${b?.cover||"assets/cover-1.svg"}"><div><strong>${esc(b?.title||"Buku")}</strong><small>${esc(b?.author||"")}</small></div></div></td><td>${esc(m?.name||"-")}</td><td>${formatDate(l.borrowDate)}</td><td>${formatDate(l.dueDate)}</td><td><span class="badge borrowed">Sedang dipinjam</span></td><td><button class="btn secondary" onclick="returnBook(${l.id})">↩ Kembalikan</button></td></tr>`}).join("")}</tbody></table>`:`<div class="empty"><strong>Belum ada peminjaman</strong>${currentUser?.role==="admin"?"Belum ada anggota yang meminjam buku.":"Kamu belum meminjam buku."}</div>`}</div>`;
}
function renderReturns(){
  const rows=data.loans.filter(l=>l.status==="borrowed"&&(currentUser?.role==="admin"||Number(l.memberId)===Number(currentUser?.member_id)));
  document.getElementById("app").innerHTML=`
  ${pageHead("Sirkulasi","Pengembalian",currentUser?.role==="admin"?"Kelola pengembalian buku anggota.":"Kembalikan buku yang sedang kamu pinjam.","")}
  <div class="table-wrap">${rows.length?`<table class="table"><thead><tr><th>Buku</th><th>Anggota</th><th>Jatuh Tempo</th><th>Aksi</th></tr></thead><tbody>${rows.map(l=>{const b=byId(data.books,l.bookId),m=byId(data.members,l.memberId);return `<tr><td><div class="book-cell"><img class="book-thumb" src="${b.cover}"><div><strong>${esc(b.title)}</strong><small>${esc(b.author)}</small></div></div></td><td>${esc(m?.name||"-")}</td><td>${formatDate(l.dueDate)}</td><td><button class="btn primary" onclick="returnBook(${l.id})">↩ Kembalikan</button></td></tr>`}).join("")}</tbody></table>`:`<div class="empty"><strong>Belum ada buku untuk dikembalikan</strong>Buku yang kamu pinjam akan muncul di sini dan dapat dikembalikan saat selesai.</div>`}</div>`;
}
function renderMemberProfile(){
  const me=data.members.find(m=>Number(m.id)===Number(currentUser.member_id));
  const myLoans=data.loans.filter(l=>Number(l.memberId)===Number(currentUser.member_id));
  document.getElementById("app").innerHTML=`
    ${pageHead("Akun Anggota","Profil Saya","Data akun dan aktivitas peminjamanmu di LumiLibrary.",`<button class="btn primary" onclick="go('books')">📚 Pinjam Buku</button>`)}
    <div class="profile-hero"><div class="profile-avatar-xl">${esc((currentUser.name||"P").charAt(0).toUpperCase())}</div><div><span class="welcome-badge">ANGGOTA AKTIF</span><h2>${esc(currentUser.name)}</h2><p>${esc(me?.className||"Teknik Informatika")} • Username: <b>${esc(currentUser.username)}</b></p></div><div class="profile-stat"><strong>${myLoans.filter(l=>l.status==="borrowed").length}</strong><span>Pinjaman aktif</span></div></div>
    <div class="profile-grid"><div class="card"><div class="card-head"><h3>Informasi anggota</h3></div><div class="profile-list"><div><span>Nama lengkap</span><strong>${esc(me?.name||currentUser.name)}</strong></div><div><span>NIM / Username</span><strong>${esc(currentUser.username)}</strong></div><div><span>Kelas / Program</span><strong>${esc(me?.className||"Teknik Informatika")}</strong></div><div><span>No. Telepon</span><strong>${esc(me?.phone||"Belum diisi")}</strong></div></div></div><div class="card"><div class="card-head"><h3>Riwayat saya</h3><button class="link-btn" onclick="go('loans')">Lihat pinjaman</button></div><div class="member-history">${myLoans.length?myLoans.slice(0,5).map(l=>{const b=byId(data.books,l.bookId);return `<div><div class="history-icon">${l.status==="borrowed"?"📖":"✓"}</div><span><strong>${esc(b?.title||"Buku")}</strong><small>${l.status==="borrowed"?"Sedang dipinjam • jatuh tempo "+formatDate(l.dueDate):"Dikembalikan "+formatDate(l.returnDate)}</small></span><em class="badge ${l.status==="borrowed"?"borrowed":"returned"}">${l.status==="borrowed"?"Dipinjam":"Selesai"}</em></div>`}).join(""):`<div class="empty compact"><strong>Belum ada riwayat</strong>Setelah kamu meminjam buku, riwayat akan muncul di sini.</div>`}</div></div></div>`;
}
function renderMembers(){
  document.getElementById("app").innerHTML=`
  ${pageHead("Data Anggota","Anggota Perpustakaan","Kelola data anggota dengan mudah.",`<button class="btn primary" onclick="openMemberModal()">＋ Tambah Anggota</button>`)}
  <div class="toolbar"><input class="field search" id="memberSearch" placeholder="Cari nama atau kelas..."></div>
  <div class="table-wrap" id="memberTable">${memberRows(data.members)}</div>`;
  document.getElementById("memberSearch").oninput=e=>{const q=e.target.value.toLowerCase();document.getElementById("memberTable").innerHTML=memberRows(data.members.filter(m=>(m.name+" "+m.className).toLowerCase().includes(q)))}
}
function memberRows(list){
  if(!list.length)return `<div class="empty"><strong>Anggota tidak ditemukan</strong></div>`;
  return `<table class="table"><thead><tr><th>Anggota</th><th>Kelas</th><th>Telepon</th><th>Pinjaman Aktif</th><th>Aksi</th></tr></thead><tbody>${list.map(m=>{const count=data.loans.filter(l=>l.memberId===m.id&&l.status==="borrowed").length;return `<tr><td><div class="book-cell"><div class="avatar">${esc(m.name[0])}</div><div><strong>${esc(m.name)}</strong><small>ID anggota #${m.id}</small></div></div></td><td>${esc(m.className)}</td><td>${esc(m.phone)}</td><td><span class="badge ${count?"borrowed":"available"}">${count} buku</span></td><td><button class="btn secondary" onclick="editMember(${m.id})">Edit</button> <button class="btn danger" onclick="deleteMember(${m.id})">Hapus</button></td></tr>`}).join("")}</tbody></table>`;
}
function renderReports(){
  const returned=data.loans.filter(l=>l.status==="returned").length, active=data.loans.filter(l=>l.status==="borrowed").length;
  const cats={};data.books.forEach(b=>cats[b.category]=(cats[b.category]||0)+1);const max=Math.max(...Object.values(cats),1);
  const most=[...data.books].sort((a,b)=>data.loans.filter(l=>l.bookId===b.id).length-data.loans.filter(l=>l.bookId===a.id).length).slice(0,5);
  document.getElementById("app").innerHTML=`
  ${pageHead("Analitik","Laporan Perpustakaan","Ringkasan koleksi dan sirkulasi yang selalu mengikuti data terbaru.","")}
  <div class="kpi-row"><div class="kpi"><small>Total koleksi</small><strong>${data.books.length}</strong></div><div class="kpi"><small>Peminjaman aktif</small><strong>${active}</strong></div><div class="kpi"><small>Pengembalian selesai</small><strong>${returned}</strong></div></div>
  <div class="grid-2"><div class="card"><div class="card-head"><h3>Koleksi per kategori</h3></div><div class="chart">${Object.entries(cats).map(([c,v])=>`<div class="bar-col"><span>${v}</span><div class="bar" style="height:${Math.max(8,(v/max)*165)}px"></div><span>${esc(c)}</span></div>`).join("")}</div></div>
  <div class="card"><div class="card-head"><h3>Buku paling sering dipinjam</h3></div><div class="rank-list">${most.map((b,i)=>`<div class="rank"><div class="rank-num">${i+1}</div><div><strong>${esc(b.title)}</strong><small>${data.loans.filter(l=>l.bookId===b.id).length} kali tercatat</small></div></div>`).join("")}</div></div></div>`;
}
function renderNotifications(){
  document.getElementById("app").innerHTML=`
  ${pageHead("Pemberitahuan","Notifikasi","Informasi aktivitas perpustakaan terbaru.",`<button class="btn secondary" onclick="markAllRead()">Tandai semua dibaca</button>`)}
  <div class="notice-list">${data.notifications.map(n=>`<div class="notice ${n.read?"":"unread"}"><div class="notice-icon">${n.read?"✓":"♡"}</div><div style="flex:1"><strong>${esc(n.title)}</strong><p>${esc(n.text)}</p><small>${esc(n.time)}</small></div>${!n.read?`<button class="btn secondary" onclick="markRead(${n.id})">Baca</button>`:""}</div>`).join("")}</div>`;
}
function renderSettings(){
  document.getElementById("app").innerHTML=`
  ${pageHead("Preferensi","Pengaturan","Atur informasi perpustakaan dan tampilan aplikasi.","")}
  <div class="settings-grid">
    <div class="card"><div class="card-head"><h3>Profil perpustakaan</h3></div>
      <div class="form-grid"><div class="form-group"><label>NAMA PERPUSTAKAAN</label><input id="setName" value="${esc(data.settings.libraryName)}"></div><div class="form-group"><label>TELEPON</label><input id="setPhone" value="${esc(data.settings.phone)}"></div><div class="form-group full"><label>ALAMAT</label><input id="setAddress" value="${esc(data.settings.address)}"></div></div>
      <div class="modal-foot"><button class="btn primary" onclick="saveSettings()">Simpan perubahan</button></div>
    </div>
    <div class="card"><div class="card-head"><h3>Tampilan</h3></div>
      <div class="setting-item"><div><strong>Mode tampilan</strong><p>Gunakan tema terang yang lembut.</p></div><button class="switch ${data.settings.dark?"on":""}" onclick="toggleTheme(this)"><i></i></button></div>
      <div class="setting-item"><div><strong>Reset data demo</strong><p>Kembalikan data ke kondisi awal.</p></div><button class="btn danger" onclick="resetData()">Reset</button></div>
    </div>
  </div>`;
}
function openModal(content){document.getElementById("modal").innerHTML=content;document.getElementById("modalBackdrop").classList.add("show")}
function closeModal(){document.getElementById("modalBackdrop").classList.remove("show")}
document.getElementById("modalBackdrop").addEventListener("click",e=>{if(e.target.id==="modalBackdrop")closeModal()});

function openBookModal(id=null){
  const b=id?byId(data.books,id):null;
  openModal(`<div class="modal-head"><h3>${b?"Edit Buku":"Tambah Buku"}</h3><button class="close" onclick="closeModal()">×</button></div>
  <form id="bookForm" class="form-grid"><div class="form-group full"><label>JUDUL BUKU</label><input name="title" required value="${esc(b?.title||"")}"></div><div class="form-group"><label>PENULIS</label><input name="author" required value="${esc(b?.author||"")}"></div><div class="form-group"><label>KATEGORI</label><input name="category" required value="${esc(b?.category||"")}"></div><div class="form-group"><label>TAHUN</label><input name="year" type="number" required value="${b?.year||2026}"></div><div class="form-group"><label>URL / PATH COVER</label><input name="cover" value="${esc(b?.cover||"assets/cover-1.svg")}"></div></form>
  <div class="modal-foot"><button class="btn secondary" onclick="closeModal()">Batal</button><button class="btn primary" onclick="saveBook(${id||"null"})">Simpan</button></div>`);
}
function saveBook(id){
  const f=document.getElementById("bookForm");if(!f.reportValidity())return;const x=Object.fromEntries(new FormData(f));x.year=Number(x.year);x.status=id?byId(data.books,id).status:"available";
  if(id)Object.assign(byId(data.books,id),x);else data.books.unshift({id:Date.now(),...x});
  data.activities.unshift({icon:id?"✎":"＋",text:`${id?"Buku diperbarui":"Buku ditambahkan"}: ${x.title}`,time:"Baru saja"});save();closeModal();render();toast("Data buku berhasil disimpan");
}
function editBook(id){openBookModal(id)}
function deleteBook(id){const b=byId(data.books,id);if(data.loans.some(l=>l.bookId===id&&l.status==="borrowed"))return toast("Buku sedang dipinjam, tidak bisa dihapus.");if(confirm(`Hapus "${b.title}"?`)){data.books=data.books.filter(x=>x.id!==id);save();render();toast("Buku dihapus")}}

function openMemberModal(id=null){
  const m=id?byId(data.members,id):null;
  openModal(`<div class="modal-head"><h3>${m?"Edit Anggota":"Tambah Anggota"}</h3><button class="close" onclick="closeModal()">×</button></div><form id="memberForm" class="form-grid"><div class="form-group full"><label>NAMA LENGKAP</label><input name="name" required value="${esc(m?.name||"")}"></div><div class="form-group"><label>KELAS / BAGIAN</label><input name="className" required value="${esc(m?.className||"")}"></div><div class="form-group"><label>TELEPON</label><input name="phone" required value="${esc(m?.phone||"")}"></div></form><div class="modal-foot"><button class="btn secondary" onclick="closeModal()">Batal</button><button class="btn primary" onclick="saveMember(${id||"null"})">Simpan</button></div>`);
}
function saveMember(id){const f=document.getElementById("memberForm");if(!f.reportValidity())return;const x=Object.fromEntries(new FormData(f));if(id)Object.assign(byId(data.members,id),x);else data.members.push({id:Date.now(),...x});save();closeModal();render();toast("Data anggota berhasil disimpan")}
function editMember(id){openMemberModal(id)}
function deleteMember(id){if(data.loans.some(l=>l.memberId===id&&l.status==="borrowed"))return toast("Anggota masih memiliki pinjaman aktif.");if(confirm("Hapus anggota ini?")){data.members=data.members.filter(m=>m.id!==id);save();render();toast("Anggota dihapus")}}

function openLoanModal(preselectedBookId=null){
  const available=data.books.filter(b=>b.status==="available");
  if(!available.length)return toast("Tidak ada buku yang tersedia.");
  if(!data.members.length)return toast("Belum ada anggota. Silakan daftar terlebih dahulu.");
  const memberOptions=currentUser?.role==="admin"?`<div class="form-group full"><label>ANGGOTA</label><select name="memberId" required>${data.members.map(m=>`<option value="${m.id}">${esc(m.name)} — ${esc(m.className)}</option>`).join("")}</select></div>`:`<input type="hidden" name="memberId" value="${currentUser.member_id}"><div class="form-group full"><label>PEMINJAM</label><input value="${esc(currentUser.name)}" disabled></div>`;
  const selected=preselectedBookId&&available.some(b=>Number(b.id)===Number(preselectedBookId))?Number(preselectedBookId):available[0].id;
  openModal(`<div class="modal-head"><h3>Peminjaman Buku</h3><button class="close" onclick="closeModal()">×</button></div><form id="loanForm" class="form-grid"><div class="form-group full"><label>BUKU</label><select name="bookId" required>${available.map(b=>`<option value="${b.id}" ${Number(b.id)===selected?"selected":""}>${esc(b.title)} — ${esc(b.author)}</option>`).join("")}</select></div>${memberOptions}<div class="form-group"><label>TANGGAL PINJAM</label><input type="date" name="borrowDate" value="${today()}" required></div><div class="form-group"><label>JATUH TEMPO</label><input type="date" name="dueDate" value="${new Date(Date.now()+7*864e5).toISOString().slice(0,10)}" required></div></form><div class="modal-foot"><button class="btn secondary" onclick="closeModal()">Batal</button><button class="btn primary" onclick="saveLoan()">Konfirmasi Peminjaman</button></div>`);
}
async function saveLoan(){
  const f=document.getElementById("loanForm");if(!f.reportValidity())return;const x=Object.fromEntries(new FormData(f));
  try{const j=await api("borrow",{bookId:Number(x.bookId),memberId:Number(x.memberId),borrowDate:x.borrowDate,dueDate:x.dueDate});data=j.data;closeModal();render();toast(j.message)}catch(e){toast(e.message)}
}
async function returnBook(id){
  try{const j=await api("return",{loanId:Number(id)});data=j.data;render();toast(j.message)}catch(e){toast(e.message)}
}
function markRead(id){const n=byId(data.notifications,id);if(n)n.read=true;save();render()}
function markAllRead(){data.notifications.forEach(n=>n.read=true);save();render();toast("Semua notifikasi ditandai sudah dibaca")}
function saveSettings(){data.settings.libraryName=document.getElementById("setName").value;data.settings.phone=document.getElementById("setPhone").value;data.settings.address=document.getElementById("setAddress").value;save();toast("Pengaturan disimpan")}
function toggleTheme(btn){data.settings.dark=!data.settings.dark;save();document.body.classList.toggle("dark",data.settings.dark);render();toast("Mode tampilan diperbarui")}
function resetData(){if(confirm("Reset semua data demo?")){data=structuredClone(defaultData);save();render();toast("Data demo dikembalikan")}}

async function init(){
  currentUser=await getMe();
  if(currentUser){await startApp();}else{showAuth("login");}
}
init();
setInterval(async()=>{if(currentUser&&serverMode){try{data=await loadData();render()}catch(e){}}},15000);
