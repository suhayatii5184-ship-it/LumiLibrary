<?php
declare(strict_types=1);
session_start();
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
$config = require __DIR__ . '/config.php';
function out(bool $success, $data = null, string $message = ''): never {
    http_response_code($success ? 200 : 400);
    echo json_encode(['success'=>$success,'data'=>$data,'message'=>$message], JSON_UNESCAPED_UNICODE);
    exit;
}
try {
    $dsn="mysql:host={$config['host']};dbname={$config['db']};charset={$config['charset']}";
    $pdo=new PDO($dsn,$config['user'],$config['pass'],[
        PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE=>PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES=>false,
    ]);
} catch(Throwable $e){ http_response_code(500); echo json_encode(['success'=>false,'message'=>'Database belum terhubung. Import database.sql lalu cek api/config.php.'],JSON_UNESCAPED_UNICODE); exit; }
function user(): ?array { return $_SESSION['user'] ?? null; }
function requireLogin(): array { $u=user(); if(!$u) out(false,null,'Silakan login terlebih dahulu.'); return $u; }
function requireAdmin(): array { $u=requireLogin(); if(($u['role']??'')!=='admin') out(false,null,'Akses ini hanya untuk administrator.'); return $u; }
function fetchAllData(PDO $pdo, ?array $u=null): array {
    $books=$pdo->query('SELECT id,title,author,category,year,cover,status FROM books ORDER BY id')->fetchAll();
    if($u && ($u['role']??'')==='member'){
        $st=$pdo->prepare('SELECT id,name,class_name AS className,phone FROM members WHERE id=?');
        $st->execute([(int)$u['member_id']]);
        $members=$st->fetchAll();
        $st=$pdo->prepare('SELECT id,book_id AS bookId,member_id AS memberId,borrow_date AS borrowDate,due_date AS dueDate,return_date AS returnDate,status FROM loans WHERE member_id=? ORDER BY id DESC');
        $st->execute([(int)$u['member_id']]); $loans=$st->fetchAll();
        $notifications=$pdo->query('SELECT id,title,text,time,read_flag AS `read` FROM notifications ORDER BY id DESC LIMIT 50')->fetchAll();
    } else {
        $members=$pdo->query('SELECT id,name,class_name AS className,phone FROM members ORDER BY id')->fetchAll();
        $loans=$pdo->query('SELECT id,book_id AS bookId,member_id AS memberId,borrow_date AS borrowDate,due_date AS dueDate,return_date AS returnDate,status FROM loans ORDER BY id DESC')->fetchAll();
        $notifications=$pdo->query('SELECT id,title,text,time,read_flag AS `read` FROM notifications ORDER BY id DESC')->fetchAll();
    }
    $activities=$pdo->query('SELECT id,icon,text,time FROM activities ORDER BY id DESC LIMIT 50')->fetchAll();
    $settingsRow=$pdo->query('SELECT library_name AS libraryName,address,phone,dark FROM settings WHERE id=1')->fetch();
    $settings=$settingsRow ?: ['libraryName'=>'LumiLibrary','address'=>'Perpustakaan Teknik Informatika','phone'=>'','dark'=>0];
    $settings['dark']=(bool)$settings['dark'];
    return compact('books','members','loans','notifications','activities','settings');
}
function syncTable(PDO $pdo,string $table,array $rows):void{
    $allowed=['books'=>['id','title','author','category','year','cover','status'],'members'=>['id','name','class_name','phone'],'loans'=>['id','book_id','member_id','borrow_date','due_date','return_date','status'],'notifications'=>['id','title','text','time','read_flag'],'activities'=>['id','icon','text','time']];
    $pdo->exec("DELETE FROM `$table`"); if(!$rows)return;
    foreach($rows as $row){$cols=[];$vals=[];foreach($allowed[$table] as $col){
        $key=$col;
        if($table==='members'&&$col==='class_name')$key='className';
        if($table==='loans')$key=['book_id'=>'bookId','member_id'=>'memberId','borrow_date'=>'borrowDate','due_date'=>'dueDate','return_date'=>'returnDate','status'=>'status','id'=>'id'][$col];
        if($table==='notifications'&&$col==='read_flag')$key='read';
        $cols[]="`$col`";$vals[]=$row[$key]??null;
    }$ph=implode(',',array_fill(0,count($cols),'?'));$st=$pdo->prepare("INSERT INTO `$table` (".implode(',',$cols).") VALUES ($ph)");$st->execute($vals);}
}
$method=$_SERVER['REQUEST_METHOD']??'GET';
if($method==='GET'){
    $action=$_GET['action']??'all';
    if($action==='me') out(true,user());
    if($action==='all'){ $u=requireLogin(); out(true,fetchAllData($pdo,$u)); }
    out(false,null,'Aksi tidak dikenal.');
}
if($method!=='POST') out(false,null,'Metode tidak didukung.');
$body=json_decode(file_get_contents('php://input'),true); if(!is_array($body))out(false,null,'Payload tidak valid.');
$action=$body['action']??'';
if($action==='login'){
    $identity=trim((string)($body['identity']??''));$password=(string)($body['password']??'');
    $st=$pdo->prepare('SELECT id,username,password_hash,full_name,role,member_id FROM users WHERE username=? OR email=? LIMIT 1');$st->execute([$identity,$identity]);$u=$st->fetch();
    if(!$u||!password_verify($password,$u['password_hash']))out(false,null,'Username/email atau password salah.');
    $_SESSION['user']=['id'=>(int)$u['id'],'username'=>$u['username'],'name'=>$u['full_name'],'role'=>$u['role'],'member_id'=>$u['member_id']? (int)$u['member_id']:null];
    out(true,$_SESSION['user'],'Login berhasil.');
}
if($action==='register'){
    $name=trim((string)($body['name']??''));$username=trim((string)($body['username']??''));$email=trim((string)($body['email']??''));$class=trim((string)($body['className']??''));$phone=trim((string)($body['phone']??''));$password=(string)($body['password']??'');
    if($name===''||$username===''||$email===''||$class===''||$password==='')out(false,null,'Semua data wajib diisi.');
    if(strlen($password)<6)out(false,null,'Password minimal 6 karakter.');
    if(!filter_var($email,FILTER_VALIDATE_EMAIL))out(false,null,'Format email tidak valid.');
    try{
        $pdo->beginTransaction();
        $st=$pdo->prepare('SELECT COUNT(*) FROM users WHERE username=? OR email=?');$st->execute([$username,$email]);if((int)$st->fetchColumn()>0)throw new Exception('Username atau email sudah digunakan.');
        $st=$pdo->prepare('INSERT INTO members(name,class_name,phone) VALUES(?,?,?)');$st->execute([$name,$class,$phone]);$memberId=(int)$pdo->lastInsertId();
        $st=$pdo->prepare('INSERT INTO users(username,email,password_hash,full_name,role,member_id) VALUES(?,?,?,?,"member",?)');$st->execute([$username,$email,password_hash($password,PASSWORD_DEFAULT),$name,$memberId]);
        $pdo->commit();
        $_SESSION['user']=['id'=>(int)$pdo->lastInsertId(),'username'=>$username,'name'=>$name,'role'=>'member','member_id'=>$memberId];
        out(true,$_SESSION['user'],'Pendaftaran berhasil. Selamat datang di LumiLibrary.');
    }catch(Throwable $e){if($pdo->inTransaction())$pdo->rollBack();out(false,null,$e->getMessage());}
}
if($action==='logout'){session_destroy();out(true,null,'Logout berhasil.');}
if($action==='save'){
    requireAdmin();$d=$body['data']??null;if(!is_array($d))out(false,null,'Data tidak ditemukan.');
    try{$pdo->beginTransaction();$pdo->exec('SET FOREIGN_KEY_CHECKS=0');$pdo->exec('DELETE FROM loans');$pdo->exec('DELETE FROM notifications');$pdo->exec('DELETE FROM activities');$pdo->exec('DELETE FROM books');$pdo->exec('DELETE FROM members');syncTable($pdo,'books',$d['books']??[]);syncTable($pdo,'members',$d['members']??[]);syncTable($pdo,'loans',$d['loans']??[]);syncTable($pdo,'notifications',$d['notifications']??[]);syncTable($pdo,'activities',$d['activities']??[]);$s=$d['settings']??[];$st=$pdo->prepare('INSERT INTO settings(id,library_name,address,phone,dark) VALUES(1,?,?,?,?) ON DUPLICATE KEY UPDATE library_name=VALUES(library_name),address=VALUES(address),phone=VALUES(phone),dark=VALUES(dark)');$st->execute([$s['libraryName']??'LumiLibrary',$s['address']??'',$s['phone']??'',!empty($s['dark'])?1:0]);$pdo->exec('SET FOREIGN_KEY_CHECKS=1');$pdo->commit();out(true,fetchAllData($pdo,user()),'Data berhasil disimpan.');}catch(Throwable $e){if($pdo->inTransaction())$pdo->rollBack();$pdo->exec('SET FOREIGN_KEY_CHECKS=1');out(false,null,'Gagal menyimpan: '.$e->getMessage());}
}
if($action==='borrow'){
    $u=requireLogin();$bookId=(int)($body['bookId']??0);$memberId=(int)($body['memberId']??0);$borrowDate=(string)($body['borrowDate']??date('Y-m-d'));$dueDate=(string)($body['dueDate']??date('Y-m-d',time()+7*86400));
    if($u['role']==='member')$memberId=(int)$u['member_id'];
    if(!$memberId||!$bookId)out(false,null,'Data peminjaman belum lengkap.');
    try{$pdo->beginTransaction();$st=$pdo->prepare('SELECT * FROM books WHERE id=? FOR UPDATE');$st->execute([$bookId]);$book=$st->fetch();if(!$book||$book['status']!=='available')throw new Exception('Buku sudah tidak tersedia.');$st=$pdo->prepare('SELECT * FROM members WHERE id=?');$st->execute([$memberId]);$member=$st->fetch();if(!$member)throw new Exception('Anggota tidak ditemukan.');$st=$pdo->prepare('SELECT COUNT(*) FROM loans WHERE member_id=? AND status="borrowed"');$st->execute([$memberId]);if((int)$st->fetchColumn()>=3)throw new Exception('Maksimal 3 buku aktif per anggota.');$loanId=(int)(microtime(true)*1000);$st=$pdo->prepare('INSERT INTO loans(id,book_id,member_id,borrow_date,due_date,status) VALUES(?,?,?,?,?,"borrowed")');$st->execute([$loanId,$bookId,$memberId,$borrowDate,$dueDate]);$pdo->prepare('UPDATE books SET status="borrowed" WHERE id=?')->execute([$bookId]);$pdo->prepare('INSERT INTO activities(id,icon,text,time) VALUES(?,?,?,?)')->execute([$loanId,'↗',$member['name'].' meminjam '.$book['title'],'Baru saja']);$pdo->prepare('INSERT INTO notifications(id,title,text,time,read_flag) VALUES(?,?,?,?,0)')->execute([$loanId,'Peminjaman baru',$member['name'].' meminjam '.$book['title'],'Baru saja']);$pdo->commit();out(true,fetchAllData($pdo,$u),'Peminjaman berhasil dicatat.');}catch(Throwable $e){if($pdo->inTransaction())$pdo->rollBack();out(false,null,$e->getMessage());}
}
if($action==='return'){
    $u=requireLogin();$loanId=(int)($body['loanId']??0);$st=$pdo->prepare('SELECT l.*,b.title, b.id AS bid,m.name FROM loans l JOIN books b ON b.id=l.book_id JOIN members m ON m.id=l.member_id WHERE l.id=?');$st->execute([$loanId]);$loan=$st->fetch();if(!$loan)out(false,null,'Transaksi tidak ditemukan.');if($u['role']==='member'&&(int)$loan['member_id']!==(int)$u['member_id'])out(false,null,'Kamu hanya dapat mengembalikan buku milikmu.');if($loan['status']!=='borrowed')out(false,null,'Buku sudah dikembalikan.');try{$pdo->beginTransaction();$pdo->prepare('UPDATE loans SET status="returned",return_date=? WHERE id=?')->execute([date('Y-m-d'),$loanId]);$pdo->prepare('UPDATE books SET status="available" WHERE id=?')->execute([(int)$loan['bid']]);$pdo->prepare('INSERT INTO activities(id,icon,text,time) VALUES(?,?,?,?)')->execute([(int)(microtime(true)*1000),'↩',$loan['name'].' mengembalikan '.$loan['title'],'Baru saja']);$pdo->commit();out(true,fetchAllData($pdo,$u),'Buku berhasil dikembalikan.');}catch(Throwable $e){if($pdo->inTransaction())$pdo->rollBack();out(false,null,$e->getMessage());}
}
out(false,null,'Aksi tidak dikenal.');
