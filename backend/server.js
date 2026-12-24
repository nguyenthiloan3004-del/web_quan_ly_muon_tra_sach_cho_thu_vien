const seed = require('./seed');
const http = require('http');
const { URL } = require('url');
const fs = require('fs');
const pathModule = require('path');

const { checkLogin } = require('./login');
const { getBooks, searchBooks, addBook, updateBook, deleteBook } = require('./books');
const { maDocGiaMoi, getReaders, addReader, updateReader, setCardStatus } = require('./readers');
const { lapPhieuMuon, xacNhanTraSach } = require('./loan');

const PORT = 3000;
const MS_PER_DAY = 24 * 60 * 60 * 1000;
const FINE_PER_DAY = 5000;
const MAX_BODY_BYTES = 2 * 1024 * 1024; // ảnh 1MB mã hóa base64 làm JSON dài hơn

// Tài khoản mẫu: đồng bộ tên, mã thẻ và mật khẩu như frontend gốc.
const users=seed.taiKhoan.map(u=>({
  email: u.vaiTro==='thuthu'?'thuthu@tlu.edu.vn':seed.docGia.find(d=>d.ma===u.maDG).email,
  username:u.ten,password:u.matKhau,active:true,role:u.vaiTro==='thuthu'?'ThuThu':'DocGia',
  hoTen:u.hoTen,maDG:u.maDG||null
}));

const reservations = {};

const loanState = {
  DocGia: [],
  Sach: [],
  // Giữ số phiếu, ngày mượn/trả, tiền phạt và liên kết ISBN/mã độc giả của mẫu frontend.
  PhieuMuon: seed.phieu.map(p=>({MaPhieu:Number(p.ma.split('-').pop()),maHienThi:p.ma,
    MaDG:getReaders().find(r=>r.studentCode===p.maDG).id,NgayMuon:p.ngayMuon,HanTra:p.hanTra,
    TrangThai:p.sach.every(b=>b.ngayTra)?'DaTra':'DangMuon'})),
  ChiTietPhieuMuon: seed.phieu.flatMap(p=>p.sach.map(b=>({MaPhieu:Number(p.ma.split('-').pop()),
    MaSach:getBooks().find(s=>s.isbn===b.isbn).id,NgayTraThucTe:b.ngayTra,TienPhat:b.phat,
    PhatTichLuy:b.phatTichLuy||0,TinhTrangTra:b.ngayTra?'BinhThuong':null}))),
  lichSuGiaHanTheoPhieu: {},
  processedRequests: new Map(),
  activeLocks: new Set()
};

function maPhieuHienThi(p){return p.maHienThi||'PM-'+String(p.NgayMuon).slice(0,4)+'-'+String(p.MaPhieu).padStart(4,'0');}
function ngayHomNay(){return new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Ho_Chi_Minh'});}
function trangThaiThucTe(r){return r.status==='BiKhoa'?'BiKhoa':r.expiryDate&&r.expiryDate<ngayHomNay()?'HetHan':'HoatDong';}

function toUtcDayMs(dateInput) {
  const d = new Date(dateInput || new Date().toISOString().slice(0, 10));
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
}

function formatDateUtc(ms) {
  return new Date(ms).toISOString().slice(0, 10);
}

function syncLoanState() {
  for (const r of getReaders()) {
    const existing = loanState.DocGia.find(dg => dg.MaDG === r.id);
    if (existing) {
      existing.HoTen = r.name;
      existing.TrangThaiThe = trangThaiThucTe(r);
    } else {
      loanState.DocGia.push({ MaDG: r.id, HoTen: r.name, TrangThaiThe: trangThaiThucTe(r) });
    }
  }
  for (const b of getBooks()) {
    const existing = loanState.Sach.find(s => s.MaSach === b.id);
    if (existing) {
      existing.TenSach = b.title;
      existing.SoLuongTon = b.available;
    } else {
      loanState.Sach.push({ MaSach: b.id, TenSach: b.title, SoLuongTon: b.available });
    }
  }
}

function removeBookFromLoanState(bookId) {
  const idx = loanState.Sach.findIndex(s => s.MaSach === Number(bookId));
  if (idx !== -1) {
    loanState.Sach.splice(idx, 1);
  }
}

function syncBooksAvailableFromLoanState() {
  for (const s of loanState.Sach) {
    const book = getBooks().find(b => b.id === s.MaSach);
    if (book) {
      book.available = s.SoLuongTon;
    }
  }
}

function buildLoansPayload() {
  const books = getBooks();
  const readers = getReaders();

  const phieu = loanState.PhieuMuon.map(pm => {
    const reader = readers.find(r => r.id === pm.MaDG);
    const details = loanState.ChiTietPhieuMuon.filter(ct => ct.MaPhieu === pm.MaPhieu);
    const sach = details.map(ct => {
      const book = books.find(b => b.id === ct.MaSach);
      return {
        isbn: book ? book.isbn : String(ct.MaSach),
        ngayTra: ct.NgayTraThucTe,
        phat: ct.TienPhat || 0,
        phatTichLuy: ct.PhatTichLuy || 0
      };
    });

    return {
      MaPhieu: pm.MaPhieu,
      ma: maPhieuHienThi(pm),
      maDG: reader ? reader.studentCode : String(pm.MaDG),
      ngayMuon: pm.NgayMuon,
      hanTra: pm.HanTra,
      trangThai: pm.TrangThai,
      lichSuGiaHan: loanState.lichSuGiaHanTheoPhieu[pm.MaPhieu] || [],
      sach
    };
  });

  return {
    PhieuMuon: loanState.PhieuMuon,
    ChiTietPhieuMuon: loanState.ChiTietPhieuMuon,
    phieu,
    dangKy: reservations
  };
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  });
  res.end(JSON.stringify(payload));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    let tooLarge = false;

    req.on('data', chunk => {
      if (tooLarge) return;
      raw += chunk;
      if (Buffer.byteLength(raw, 'utf8') > MAX_BODY_BYTES) {
        tooLarge = true;
        reject(new Error('PAYLOAD_TOO_LARGE'));
      }
    });

    req.on('end', () => {
      if (tooLarge) return;
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch (err) {
        reject(err);
      }
    });
  });
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    return sendJson(res, 204, {});
  }

  const parsedUrl = new URL(req.url, `http://localhost:${PORT}`);
  const path = parsedUrl.pathname;

  try {
    if (req.method === 'GET' && path === '/api/health') {
      return sendJson(res, 200, { ok: true, message: 'Server đang chạy tốt!' });
    }

    if (req.method === 'GET' && path === '/api/bootstrap') {
      syncLoanState();
      return sendJson(res, 200, {
        ok: true,
        books: getBooks(),
        readers: getReaders(),
        loans: buildLoansPayload(),
        reservations
      });
    }

    if (req.method === 'POST' && path === '/api/login') {
      const body = await readBody(req);
      const inputEmail = (body.email || '').trim().toLowerCase();
      const matchedUser = users.find(
        u => u.email.toLowerCase() === inputEmail || (u.username && u.username.toLowerCase() === inputEmail)
      );
      const result = checkLogin(
        { email: matchedUser ? matchedUser.email : body.email, password: body.password },
        users
      );
      if (!result.ok) {
        return sendJson(res, 401, result);
      }
      return sendJson(res, 200, {
        ...result,
        hoTen: matchedUser?.hoTen || (result.role === 'ThuThu' ? 'Thủ thư' : 'Độc giả'),
        maDG: matchedUser?.maDG || null
      });
    }

    if (req.method === 'POST' && path === '/api/register') {
      const body = await readBody(req);
      const hoTen = (body.hoTen || '').trim();
      const sdt = (body.sdt || '').trim();
      const email = (body.email || '').trim().toLowerCase();
      const username = (body.ten || body.username || '').trim();
      const password = body.matKhau || body.password || '';

      if (!hoTen || !email || !username || password.length < 6 || (body.nhapLai!==undefined&&body.nhapLai!==password)) {
        return sendJson(res, 400, { ok: false, message: 'Thiếu thông tin hoặc mật khẩu dưới 6 ký tự' });
      }
      if (users.some(u => u.email.toLowerCase() === email || (u.username && u.username.toLowerCase() === username.toLowerCase()))) {
        return sendJson(res, 400, { ok: false, message: 'Email hoặc tên đăng nhập đã tồn tại' });
      }

      const studentCode = maDocGiaMoi();
      const readerRes = addReader({ studentCode, name: hoTen, phone: sdt, email });
      if (!readerRes.ok) {
        return sendJson(res, 400, { ok: false, message: readerRes.msg });
      }

      users.push({
        email,
        username,
        password,
        active: true,
        role: 'DocGia',
        hoTen,
        maDG: studentCode
      });
      syncLoanState();

      return sendJson(res, 201, {
        ok: true,
        maDG: studentCode,
        reader: readerRes.reader
      });
    }

    if (req.method === 'GET' && path === '/api/books') {
      const q = parsedUrl.searchParams.get('q');
      const data = q ? searchBooks(q) : getBooks();
      return sendJson(res, 200, data);
    }
    if (req.method === 'POST' && path === '/api/books') {
      const body = await readBody(req);
      const result = addBook(body);
      syncLoanState();
      return sendJson(res, result.ok ? 201 : 400, result);
    }
    const bookIdMatch = path.match(/^\/api\/books\/(\d+)$/);
    if (bookIdMatch) {
      const id = Number(bookIdMatch[1]);
      if (req.method === 'PUT') {
        const body = await readBody(req);
        const result = updateBook(id, body);
        syncLoanState();
        return sendJson(res, result.ok ? 200 : 400, result);
      }
      if (req.method === 'DELETE') {
        const result = deleteBook(id);
        if (result.ok) {
          removeBookFromLoanState(id);
        }
        return sendJson(res, result.ok ? 200 : 400, result);
      }
    }

    if (req.method === 'GET' && path === '/api/readers') {
      return sendJson(res, 200, getReaders());
    }
    if (req.method === 'POST' && path === '/api/readers') {
      const body = await readBody(req);
      const result = addReader(body);
      syncLoanState();
      return sendJson(res, result.ok ? 201 : 400, result);
    }
    const readerStatusMatch = path.match(/^\/api\/readers\/(\d+)\/status$/);
    if (req.method === 'PATCH' && readerStatusMatch) {
      const id = Number(readerStatusMatch[1]);
      const body = await readBody(req);
      const result = setCardStatus(id, body.status);
      syncLoanState();
      return sendJson(res, result.ok ? 200 : 400, result);
    }
    const readerIdMatch = path.match(/^\/api\/readers\/(\d+)$/);
    if (req.method === 'PUT' && readerIdMatch) {
      const id = Number(readerIdMatch[1]);
      const body = await readBody(req);
      const result = updateReader(id, body);
      if(result.ok)for(const u of users){if(u.maDG===result.reader.studentCode)u.hoTen=result.reader.name;}
      syncLoanState();
      return sendJson(res, result.ok ? 200 : 400, result);
    }

    if (req.method === 'POST' && path === '/api/reservations') {
      const body = await readBody(req);
      const maDG = String(body.maDG || '').trim();
      const isbn = String(body.isbn || '').trim();
      if (!maDG || !isbn) {
        return sendJson(res, 400, { ok: false, message: 'Thiếu mã độc giả hoặc ISBN' });
      }
      const bookExists = getBooks().some(b => b.isbn === isbn);
      if (!bookExists) {
        return sendJson(res, 404, { ok: false, message: 'Không tìm thấy sách theo ISBN' });
      }
      if (!reservations[maDG]) reservations[maDG] = [];
      if (reservations[maDG].includes(isbn)) {
        return sendJson(res, 400, { ok: false, message: 'Bạn đã đăng ký cuốn này rồi' });
      }
      reservations[maDG].push(isbn);
      return sendJson(res, 201, { ok: true, reservations });
    }

    if (req.method === 'DELETE' && path === '/api/reservations') {
      const body = await readBody(req);
      const maDG = String(body.maDG || parsedUrl.searchParams.get('maDG') || '').trim();
      const isbn = String(body.isbn || parsedUrl.searchParams.get('isbn') || '').trim();
      if (!reservations[maDG] || !reservations[maDG].includes(isbn)) {
        return sendJson(res, 404, { ok: false, message: 'Không tìm thấy yêu cầu' });
      }
      reservations[maDG] = reservations[maDG].filter(item => item !== isbn);
      if (reservations[maDG].length === 0) delete reservations[maDG];
      return sendJson(res, 200, { ok: true, reservations });
    }

    if (req.method === 'GET' && path === '/api/loans') {
      return sendJson(res, 200, buildLoansPayload());
    }

    if (req.method === 'POST' && path === '/api/loans') {
      syncLoanState();
      const body = await readBody(req);
      const result = lapPhieuMuon({
        state: loanState,
        requestId: body.requestId,
        MaDG: Number(body.MaDG),
        danhSachMaSach: (body.danhSachMaSach || []).map(Number),
        NgayMuon: body.NgayMuon
      });
      if (result.ok) {
        syncBooksAvailableFromLoanState();
        const reader = getReaders().find(r => r.id === Number(body.MaDG));
        const books = getBooks();
        if (reader && reservations[reader.studentCode]) {
          const borrowedIsbns = new Set(
            (body.danhSachMaSach || []).map(id => books.find(b => b.id === Number(id))?.isbn).filter(Boolean)
          );
          reservations[reader.studentCode] = reservations[reader.studentCode].filter(isbn => !borrowedIsbns.has(isbn));
          if (reservations[reader.studentCode].length === 0) delete reservations[reader.studentCode];
        }
      }
      return sendJson(res, result.ok ? 201 : 400, result.ok?{...result,ma:maPhieuHienThi(result.phieu)}:result);
    }

    if (req.method === 'POST' && path === '/api/loans/return') {
      syncLoanState();
      const body = await readBody(req);
      const result = xacNhanTraSach({
        state: loanState,
        requestId: body.requestId,
        MaPhieu: Number(body.MaPhieu),
        MaSach: Number(body.MaSach),
        NgayTraThucTe: body.NgayTraThucTe,
        TinhTrangTra: body.TinhTrangTra
      });
      if (result.ok) syncBooksAvailableFromLoanState();
      return sendJson(res, result.ok ? 200 : 400, result);
    }

    if (req.method === 'POST' && path === '/api/loans/extend') {
      const body = await readBody(req);
      const maPhieu = Number(body.MaPhieu);
      const soNgay = Number(body.soNgay);
      const phieu = loanState.PhieuMuon.find(p => p.MaPhieu === maPhieu);

      if (!phieu) {
        return sendJson(res, 404, { ok: false, message: 'Không tìm thấy phiếu mượn' });
      }
      const r=getReaders().find(d=>d.id===phieu.MaDG);
      if(!r||trangThaiThucTe(r)!=='HoatDong')return sendJson(res,400,{ok:false,message:'Thẻ độc giả phải đang hoạt động.'});
      if (phieu.TrangThai === 'DaTra') {
        return sendJson(res, 400, { ok: false, message: 'Phiếu đã trả, không thể gia hạn' });
      }
      if (!Number.isInteger(soNgay) || soNgay < 1) {
        return sendJson(res, 400, { ok: false, message: 'Số ngày gia hạn phải là số nguyên dương' });
      }

      const todayMs = toUtcDayMs(ngayHomNay());
      const hanCuMs = toUtcDayMs(phieu.HanTra);
      const mocMs = Math.max(hanCuMs, todayMs);
      const hanMoiMs = mocMs + soNgay * MS_PER_DAY;

      const soNgayTreHienTai = Math.max(0, Math.round((todayMs - hanCuMs) / MS_PER_DAY));
      const phatMoi = soNgayTreHienTai * FINE_PER_DAY;

      const chiTietChuaTra = loanState.ChiTietPhieuMuon.filter(
        ct => ct.MaPhieu === maPhieu && ct.NgayTraThucTe === null
      );
      if (phatMoi > 0) {
        for (const ct of chiTietChuaTra) {
          ct.PhatTichLuy = (ct.PhatTichLuy || 0) + phatMoi;
        }
      }

      const hanCu = phieu.HanTra;
      const hanMoi = formatDateUtc(hanMoiMs);
      phieu.HanTra = hanMoi;

      if (!loanState.lichSuGiaHanTheoPhieu[maPhieu]) {
        loanState.lichSuGiaHanTheoPhieu[maPhieu] = [];
      }
      loanState.lichSuGiaHanTheoPhieu[maPhieu].push({
        ngayGiaHan: formatDateUtc(todayMs),
        hanCu,
        hanMoi,
        soNgay,
        phatPhatSinh: phatMoi * chiTietChuaTra.length
      });

      return sendJson(res, 200, { ok: true, hanTra: hanMoi, phieu });
    }

    if (req.method === 'GET' && !path.startsWith('/api/')) {
      const fileMap = {
        '/': 'index.html',
        '/index.html': 'index.html',
        '/app.js': 'app.js',
        '/style.css': 'style.css'
      };

      const baseDir = pathModule.resolve(__dirname);
      const imagesDir = pathModule.resolve(baseDir, 'images');
      let fullPath = null;

      if (fileMap[path]) {
        fullPath = pathModule.resolve(baseDir, fileMap[path]);
      } else if (path.startsWith('/images/')) {
        const candidate = pathModule.resolve(imagesDir, path.slice('/images/'.length));
        if (candidate.startsWith(imagesDir + pathModule.sep)) {
          fullPath = candidate;
        }
      }

      if (fullPath && fs.existsSync(fullPath) && fs.statSync(fullPath).isFile()) {
        const ext = pathModule.extname(fullPath).toLowerCase();
        let mime = {
          '.html': 'text/html; charset=utf-8',
          '.js': 'application/javascript; charset=utf-8',
          '.css': 'text/css; charset=utf-8',
          '.jpg': 'image/jpeg',
          '.jpeg': 'image/jpeg',
          '.png': 'image/png',
          '.webp': 'image/webp'
        }[ext] || 'application/octet-stream';
        if(path.startsWith('/images/')){const sig=fs.readFileSync(fullPath).subarray(0,12);if(sig.toString('ascii',0,4)==='RIFF'&&sig.toString('ascii',8,12)==='WEBP')mime='image/webp';}
        res.writeHead(200, { 'Content-Type': mime });
        return fs.createReadStream(fullPath).pipe(res);
      }
    }
    return sendJson(res, 404, { ok: false, message: 'Không tìm thấy API endpoint' });
  } catch (err) {
    if (err && err.message === 'PAYLOAD_TOO_LARGE') {
      return sendJson(res, 413, { ok: false, message: 'Dữ liệu gửi lên vượt quá giới hạn 2MB' });
    }
    return sendJson(res, 500, { ok: false, message: 'Lỗi server hoặc JSON không hợp lệ' });
  }
});

server.listen(PORT, () => {
  console.log(`Backend server đang chạy tại http://localhost:${PORT}`);
});
