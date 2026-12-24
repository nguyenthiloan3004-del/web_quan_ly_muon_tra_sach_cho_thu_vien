// 1. HẰNG SỐ VÀ HÀM DÙNG CHUNG
const SO_SACH_TOI_DA = 5;
const TIEN_PHAT_NGAY = 5000;
const SO_NGAY_MUON = 14;

function $(id) {
  return document.getElementById(id);
}

function ngayCach(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  const thang = String(d.getMonth() + 1).padStart(2, "0");
  const ngay = String(d.getDate()).padStart(2, "0");
  return d.getFullYear() + "-" + thang + "-" + ngay;
}

function hienNgay(chuoi) {
  return chuoi ? chuoi.split("-").reverse().join("/") : "-";
}

function hienTien(so) {
  return so.toLocaleString("vi-VN") + "đ";
}

function soNgayTre(hanTra, ngayTra) {
  const [y1, m1, d1] = String(hanTra).split("-").map(Number);
  const [y2, m2, d2] = String(ngayTra).split("-").map(Number);
  const msHan = Date.UTC(y1, m1 - 1, d1);
  const msTra = Date.UTC(y2, m2 - 1, d2);
  return Math.max(0, Math.floor((msTra - msHan) / (24 * 60 * 60 * 1000)));
}

function sachHTML(chuoi) {
  return String(chuoi).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");
}

function coChua(chuoi, tuKhoa) {
  return chuoi.toLowerCase().includes(tuKhoa.trim().toLowerCase());
}

function xoaO(dsId) {
  for (const id of dsId) $(id).value = "";
}

let viecKhiDongY = null;

function thongBao(noiDung) {
  $("anhChiTiet").classList.add("an");
  $("anhChiTiet").innerHTML = "";
  viecKhiDongY = null;
  $("noiDungHop").textContent = noiDung;
  $("hopHuy").classList.add("an");
  $("hopThoai").classList.remove("an");
  $("hopDongY").focus();
}

function hoiXacNhan(noiDung, viecCanLam) {
  thongBao(noiDung);
  $("hopHuy").classList.remove("an");
  viecKhiDongY = viecCanLam;
}

$("hopHuy").onclick = function () {
  $("hopThoai").classList.add("an");
};

$("hopDongY").onclick = function () {
  $("hopThoai").classList.add("an");
  if (viecKhiDongY) viecKhiDongY();
};

function taoDuLieuMau(ngayCach) {
  return {
    taiKhoan: [
      { ten: "docgia01", matKhau: "123456", vaiTro: "docgia", maDG: "DG001", hoTen: "Trần Thị Bình" },
      { ten: "thuthu01", matKhau: "123456", vaiTro: "thuthu", hoTen: "Nguyễn Văn A" }
    ],
    sach: [
      { isbn: "978-604-1", moTa: "Giới thiệu mô hình dữ liệu quan hệ, thiết kế bảng và các nguyên tắc truy vấn cơ sở dữ liệu.", ten: "Cơ Sở Dữ Liệu Quan Hệ", tacGia: "Nguyễn Văn Ba", theLoai: "Công nghệ", soLuong: 8, conLai: 6 },
      { isbn: "978-604-2", moTa: "Khám phá lịch sử và quá trình phát triển của loài người qua các thời kỳ.", ten: "Lịch Sử Loài Người", tacGia: "Yuval Noah Harari", theLoai: "Lịch sử", soLuong: 6, conLai: 4 },
      { isbn: "978-604-3", moTa: "Các nguyên tắc viết mã dễ đọc, dễ bảo trì và tổ chức chương trình.", ten: "Clean Code", tacGia: "Robert C. Martin", theLoai: "Công nghệ", soLuong: 3, conLai: 0 },
      { isbn: "978-604-4", moTa: "Câu chuyện hành trình theo đuổi ước mơ và khám phá bản thân.", ten: "Nhà Giả Kim", tacGia: "Paulo Coelho", theLoai: "Văn học", soLuong: 5, conLai: 2 },
      { isbn: "978-604-5", moTa: "Cuộc phiêu lưu của Dế Mèn cùng những bài học về tình bạn và trách nhiệm.", ten: "Dế Mèn Phiêu Lưu Ký", tacGia: "Tô Hoài", theLoai: "Văn học", soLuong: 5, conLai: 3 },
      { isbn: "978-604-6", moTa: "Tiểu thuyết trào phúng phản ánh xã hội thành thị Việt Nam đầu thế kỷ XX.", ten: "Số Đỏ", tacGia: "Vũ Trọng Phụng", theLoai: "Văn học", soLuong: 2, conLai: 1 }
    ],
    docGia: [
      { ma: "DG001", ten: "Trần Thị Bình", sdt: "0638658472", email: "binhtt@gmail.com", hanThe: ngayCach(200), khoa: false },
      { ma: "DG002", ten: "Lê Văn Cường", sdt: "0638627664", email: "cuonglv@gmail.com", hanThe: ngayCach(150), khoa: false },
      { ma: "DG003", ten: "Nguyễn Phương Thảo", sdt: "0853862863", email: "thaonp@gmail.com", hanThe: ngayCach(90), khoa: false },
      { ma: "DG004", ten: "Nguyễn Văn An", sdt: "0386489738", email: "annv@gmail.com", hanThe: ngayCach(120), khoa: true },
      { ma: "DG005", ten: "Lê Minh Châu", sdt: "0863953854", email: "chaulm@gmail.com", hanThe: ngayCach(60), khoa: false },
      { ma: "DG006", ten: "Lê Thùy Trang", sdt: "0386938649", email: "tranglt@gmail.com", hanThe: ngayCach(-5), khoa: false },
      { ma: "DG007", ten: "Phạm Minh Đức", sdt: "0836492618", email: "ducpm@gmail.com", hanThe: ngayCach(30), khoa: false }
    ],
    phieu: [
      { ma: "PM-2026-0842", maDG: "DG001", ngayMuon: ngayCach(-18), hanTra: ngayCach(-4), sach: [
        { isbn: "978-604-3", ngayTra: null, phat: 0 },
        { isbn: "978-604-4", ngayTra: null, phat: 0 },
        { isbn: "978-604-1", ngayTra: null, phat: 0 } ] },
      { ma: "PM-2026-0453", maDG: "DG001", ngayMuon: ngayCach(-50), hanTra: ngayCach(-36), sach: [
        { isbn: "978-604-6", ngayTra: ngayCach(-37), phat: 0 } ] },
      { ma: "PM-2026-0335", maDG: "DG001", ngayMuon: ngayCach(-90), hanTra: ngayCach(-76), sach: [
        { isbn: "978-604-5", ngayTra: ngayCach(-73), phat: 15000 } ] },
      { ma: "PM-2026-0850", maDG: "DG002", ngayMuon: ngayCach(-12), hanTra: ngayCach(2), sach: [ { isbn: "978-604-1", ngayTra: null, phat: 0 }, { isbn: "978-604-2", ngayTra: null, phat: 0 }, { isbn: "978-604-3", ngayTra: null, phat: 0 } ] },
      { ma: "PM-2026-0849", maDG: "DG003", ngayMuon: ngayCach(-5), hanTra: ngayCach(9), sach: [ { isbn: "978-604-2", ngayTra: null, phat: 0 }, { isbn: "978-604-4", ngayTra: null, phat: 0 }, { isbn: "978-604-5", ngayTra: null, phat: 0 } ] },
      { ma: "PM-2026-0848", maDG: "DG005", ngayMuon: ngayCach(-10), hanTra: ngayCach(4), sach: [ { isbn: "978-604-3", ngayTra: null, phat: 0 }, { isbn: "978-604-4", ngayTra: null, phat: 0 }, { isbn: "978-604-6", ngayTra: null, phat: 0 } ] },
      { ma: "PM-2026-0847", maDG: "DG007", ngayMuon: ngayCach(-13), hanTra: ngayCach(1), sach: [ { isbn: "978-604-5", ngayTra: null, phat: 0 } ] }
    ],
    dangKy: {}
  };
}

// 2. DỮ LIỆU VÀ NGHIỆP VỤ TRÊN TRÌNH DUYỆT
function docBoNho(khoa) {
  try { return localStorage.getItem(khoa); } catch { return null; }
}
function ghiBoNho(khoa, giaTri) {
  try { localStorage.setItem(khoa, giaTri); } catch {}
}

const KHOA_DU_LIEU = "thuVienDemoHoanThienV1";
let luuDuoc = true;
try {
  localStorage.setItem(KHOA_DU_LIEU + "_probe", "1");
  localStorage.removeItem(KHOA_DU_LIEU + "_probe");
} catch {
  luuDuoc = false;
}

let db = taoDuLieuMau(ngayCach);
let nguoiDung = null;

function taiDuLieu() {
  const raw = docBoNho(KHOA_DU_LIEU);
  if (raw) {
    try {
      const d = JSON.parse(raw);
      if (Array.isArray(d.sach) && Array.isArray(d.docGia) && Array.isArray(d.phieu) && Array.isArray(d.taiKhoan) && d.dangKy) {
        db = d;
      }
    } catch {}
  }
}
taiDuLieu();

function loiLocal(msg) {
  throw new Error(msg);
}

function giaoDich(viec) {
  taiDuLieu();
  const cu = JSON.stringify(db);
  try {
    const kq = viec();
    if (luuDuoc) {
      try {
        localStorage.setItem(KHOA_DU_LIEU, JSON.stringify(db));
      } catch {
        loiLocal("Không đủ bộ nhớ để lưu. Hãy dùng ảnh nhỏ hơn hoặc giải phóng bộ nhớ trình duyệt.");
      }
    }
    return kq;
  } catch (e) {
    db = JSON.parse(cu);
    throw e;
  }
}

function quyenThuThu() {
  if (nguoiDung?.vaiTro !== "thuthu") loiLocal("Chỉ thủ thư có quyền thực hiện.");
}

function quyenDocGia() {
  if (nguoiDung?.vaiTro !== "docgia") loiLocal("Chỉ độc giả có quyền thực hiện.");
}

function docGiaPhaiCo(ma) {
  const d = timDocGiaTheoMa(ma);
  if (!d) loiLocal("Không tìm thấy độc giả.");
  return d;
}

function sachPhaiCo(isbn) {
  const s = timSachTheoISBN(isbn);
  if (!s) loiLocal("Không tìm thấy sách.");
  return s;
}

function themThe(ten, sdt, email) {
  if (!ten) loiLocal("Vui lòng nhập họ tên.");
  const loi = kiemTraLienHe(sdt, email);
  if (loi) loiLocal(loi);
  const maxSo = Math.max(0, ...db.docGia.map(d => Number(d.ma.slice(2))));
  const ma = "DG" + String(maxSo + 1).padStart(3, "0");
  const d = { ma, ten, sdt, email, hanThe: ngayCach(365), khoa: false };
  db.docGia.push(d);
  return d;
}

function kiemTraDSMuon(ma, ds) {
  docGiaPhaiCo(ma);
  if (!Array.isArray(ds) || !ds.length || new Set(ds).size !== ds.length) {
    loiLocal("Chọn ít nhất một cuốn, không được trùng sách.");
  }
  ds.forEach(sachPhaiCo);
  const loi = kiemTraMuon(ma, ds);
  if (loi.length) loiLocal(loi.join("\n"));
}

function kiemTraAnhLocal(anh) {
  if (anh === null) return null;
  const m = typeof anh === "string" && /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(anh);
  if (!m) loiLocal("Ảnh phải là JPG, PNG hoặc WebP.");
  const b = atob(m[2]);
  if (b.length > 1024 * 1024 || btoa(b) !== m[2]) loiLocal("Ảnh không hợp lệ hoặc vượt quá 1 MB.");
  const hopLe = m[1] === "jpeg" ? b.startsWith("\xff\xd8\xff") : m[1] === "png" ? b.startsWith("\x89PNG\r\n\x1a\n") : b.startsWith("RIFF") && b.slice(8, 12) === "WEBP";
  if (!hopLe) loiLocal("Nội dung ảnh không đúng định dạng.");
  return anh;
}

function congNgayTra(moc, soNgay) {
  if (!Number.isSafeInteger(soNgay) || soNgay < 1) loiLocal("Số ngày gia hạn phải là số nguyên dương.");
  const ngay = new Date(moc + "T00:00:00Z");
  ngay.setUTCDate(ngay.getUTCDate() + soNgay);
  if (!Number.isFinite(ngay.getTime()) || ngay.getUTCFullYear() > 9999) loiLocal("Hạn trả mới không hợp lệ.");
  return ngay.toISOString().slice(0, 10);
}

function mocGiaHan(p) {
  return p.hanTra > ngayCach(0) ? p.hanTra : ngayCach(0);
}

function phatChuaTra(p, s) {
  return (s.phatTichLuy || 0) + soNgayTre(p.hanTra, ngayCach(0)) * TIEN_PHAT_NGAY;
}

function lyDoKhongGiaHan(p) {
  if (!p || !p.sach.some(s => !s.ngayTra)) return "Phiếu không còn sách đang mượn.";
  const d = timDocGiaTheoMa(p.maDG);
  if (!d || d.khoa || d.hanThe < ngayCach(0)) return "Thẻ độc giả phải đang hoạt động.";
  return "";
}

const nghiepVu = {
  dangNhap({ ten, matKhau, vaiTro }) {
    taiDuLieu();
    const tk = db.taiKhoan.find(t => t.ten === ten && t.matKhau === matKhau);
    if (!tk) loiLocal("Sai mật khẩu hoặc tên đăng nhập");
    if (tk.vaiTro !== vaiTro) loiLocal("Bạn chọn sai vai trò, hãy đổi ở ô bên dưới.");
    const { matKhau: _, ...user } = tk;
    return user;
  },
  dangKy({ hoTen, sdt, email, ten, matKhau, nhapLai }) {
    return giaoDich(() => {
      if (!hoTen || !sdt || !email || !ten || !matKhau) loiLocal("Vui lòng nhập đầy đủ thông tin.");
      if (db.taiKhoan.some(t => t.ten.toLowerCase() === ten.toLowerCase())) loiLocal("Tên đăng nhập đã tồn tại.");
      if (matKhau.length < 6) loiLocal("Mật khẩu phải có ít nhất 6 ký tự.");
      if (matKhau !== nhapLai) loiLocal("Mật khẩu nhập lại không khớp.");
      const d = themThe(hoTen, sdt, email);
      db.taiKhoan.push({ ten, matKhau, vaiTro: "docgia", maDG: d.ma, hoTen: d.ten });
      return { maDG: d.ma };
    });
  },
  xemSach(isbn) {
    taiDuLieu();
    return sachPhaiCo(isbn);
  },
  dangKyMuon(isbn) {
    quyenDocGia();
    return giaoDich(() => {
      const ma = nguoiDung.maDG;
      const ds = db.dangKy[ma] || [];
      if (ds.includes(isbn)) loiLocal("Bạn đã đăng ký cuốn này rồi.");
      kiemTraDSMuon(ma, [...ds, isbn]);
      db.dangKy[ma] = [...ds, isbn];
    });
  },
  huyYeuCau(ma, isbn) {
    if (!nguoiDung || (nguoiDung.vaiTro !== "thuthu" && nguoiDung.maDG !== ma)) {
      loiLocal("Không có quyền hủy yêu cầu.");
    }
    return giaoDich(() => {
      const ds = db.dangKy[ma] || [];
      if (!ds.includes(isbn)) loiLocal("Không tìm thấy yêu cầu.");
      const con = ds.filter(v => v !== isbn);
      if (con.length) db.dangKy[ma] = con;
      else delete db.dangKy[ma];
    });
  },
  luuSach(ma, b) {
    quyenThuThu();
    return giaoDich(() => {
      const cu = ma ? sachPhaiCo(ma) : null;
      if (!/^[0-9-]+$/.test(b.isbn)) loiLocal("ISBN chỉ gồm số và dấu gạch ngang.");
      if (cu && cu.isbn !== b.isbn) loiLocal("Không được đổi ISBN.");
      if (!cu && timSachTheoISBN(b.isbn)) loiLocal("ISBN đã tồn tại.");
      if (!b.ten || !b.tacGia) loiLocal("Vui lòng nhập tên sách và tác giả.");
      if (!["Văn học", "Công nghệ", "Khoa học", "Lịch sử"].includes(b.theLoai)) loiLocal("Thể loại không hợp lệ.");
      const dangMuon = cu ? cu.soLuong - cu.conLai : 0;
      if (!Number.isInteger(b.soLuong) || b.soLuong < dangMuon) loiLocal("Số lượng không hợp lệ.");
      const s = { ...b, conLai: b.soLuong - dangMuon, hinhAnh: b.hinhAnh === undefined ? (cu?.hinhAnh || null) : kiemTraAnhLocal(b.hinhAnh) };
      if (cu) Object.assign(cu, s);
      else db.sach.push(s);
      return s;
    });
  },
  luuDocGia(ma, b) {
    quyenThuThu();
    return giaoDich(() => {
      if (!ma) return themThe(b.ten, b.sdt, b.email);
      const d = docGiaPhaiCo(ma);
      if (!b.ten) loiLocal("Vui lòng nhập họ tên.");
      const loi = kiemTraLienHe(b.sdt, b.email);
      if (loi) loiLocal(loi);
      Object.assign(d, b);
      for (const tk of db.taiKhoan) if (tk.maDG === ma) tk.hoTen = d.ten;
      return d;
    });
  },
  khoaThe(ma, khoa) {
    quyenThuThu();
    return giaoDich(() => {
      const d = docGiaPhaiCo(ma);
      d.khoa = khoa;
      return d;
    });
  },
  lapPhieu(maDG, dsISBN) {
    quyenThuThu();
    return giaoDich(() => {
      kiemTraDSMuon(maDG, dsISBN);
      const p = {
        ma: taoMaPhieu(),
        maDG,
        ngayMuon: ngayCach(0),
        hanTra: ngayCach(SO_NGAY_MUON),
        sach: dsISBN.map(isbn => ({ isbn, ngayTra: null, phat: 0 }))
      };
      dsISBN.forEach(isbn => sachPhaiCo(isbn).conLai--);
      db.phieu.unshift(p);
      const con = (db.dangKy[maDG] || []).filter(isbn => !dsISBN.includes(isbn));
      if (con.length) db.dangKy[maDG] = con;
      else delete db.dangKy[maDG];
      return p;
    });
  },
  giaHanTra(ma, soNgay) {
    quyenThuThu();
    return giaoDich(() => {
      const p = db.phieu.find(p => p.ma === ma);
      const lyDo = lyDoKhongGiaHan(p);
      if (lyDo) loiLocal(lyDo);
      const hanCu = p.hanTra;
      const hanMoi = congNgayTra(mocGiaHan(p), soNgay);
      const phatMoi = soNgayTre(hanCu, ngayCach(0)) * TIEN_PHAT_NGAY;
      const conMuon = p.sach.filter(s => !s.ngayTra);
      if (phatMoi > 0) for (const s of conMuon) s.phatTichLuy = (s.phatTichLuy || 0) + phatMoi;
      if (!Array.isArray(p.lichSuGiaHan)) p.lichSuGiaHan = [];
      p.lichSuGiaHan.push({ ngayGiaHan: ngayCach(0), hanCu, hanMoi, soNgay, phatPhatSinh: phatMoi * conMuon.length });
      p.hanTra = hanMoi;
      return p;
    });
  },
  traSach(ma, { dsISBN, daThu, tinhTrang }) {
    quyenThuThu();
    return giaoDich(() => {
      const p = db.phieu.find(p => p.ma === ma);
      if (!p) loiLocal("Không tìm thấy phiếu.");
      if (!Array.isArray(dsISBN) || !dsISBN.length || new Set(dsISBN).size !== dsISBN.length) {
        loiLocal("Vui lòng chọn sách hợp lệ.");
      }
      if (!["Nguyên vẹn", "Hư hỏng / mất"].includes(tinhTrang)) loiLocal("Tình trạng sách không hợp lệ.");
      const canTra = dsISBN.map(isbn => p.sach.find(s => s.isbn === isbn && !s.ngayTra));
      if (canTra.some(s => !s)) loiLocal("Có sách không thuộc phiếu hoặc đã trả.");
      const tienPhat = canTra.reduce((tong, s) => tong + phatChuaTra(p, s), 0);
      if (tienPhat > 0 && !daThu) loiLocal("Độc giả cần nộp phạt trước khi hoàn tất trả sách.");
      for (const s of canTra) {
        s.ngayTra = ngayCach(0);
        s.phat = phatChuaTra(p, s);
        const b = sachPhaiCo(s.isbn);
        if (tinhTrang === "Nguyên vẹn") {
          b.conLai++;
        } else {
          b.soLuong--;
          if (b.conLai > b.soLuong) b.conLai = b.soLuong;
        }
      }
      return p;
    });
  }
};

let dangXuLy = false;
async function thucHien(viec) {
  if (dangXuLy) return;
  dangXuLy = true;
  try { await viec(); } catch (loi) { thongBao(loi.message); }
  finally { dangXuLy = false; }
}

function timSachTheoISBN(isbn) {
  return db.sach.find(s => s.isbn === isbn);
}

function timDocGiaTheoMa(ma) {
  return db.docGia.find(d => d.ma === ma);
}

function demDangMuon(maDG) {
  let dem = 0;
  for (const p of db.phieu) {
    if (p.maDG === maDG) dem += p.sach.filter(s => !s.ngayTra).length;
  }
  return dem;
}

// 3. ĐĂNG NHẬP, ĐĂNG KÝ, ĐĂNG XUẤT, CHUYỂN TRANG (SCRUM 1)
$("nutDangNhap").onclick = () => thucHien(async function () {
  let tk;
  try {
    const data = nghiepVu.dangNhap({
      ten: $("tenDN").value.trim(),
      matKhau: $("matKhau").value,
      vaiTro: $("vaiTro").value
    });
    nguoiDung = tk = data;
    await taiDuLieu();
  } catch (loi) {
    nguoiDung = null;
    $("loiDangNhap").textContent = loi.message;
    $("loiDangNhap").classList.remove("an");
    return;
  }
  $("loiDangNhap").classList.add("an");
  ghiBoNho("tenDaNho", $("ghiNho").checked ? tk.ten : "");
  ghiBoNho("vaiTroDaNho", tk.vaiTro);
  $("matKhau").value = "";
  $("trangDangNhap").classList.add("an");
  $("trangChinh").classList.remove("an");
  $("tenNguoiDung").textContent = (tk.vaiTro === "thuthu" ? "Thủ thư: " : "Độc giả: ") + tk.hoTen;
  for (const nut of document.querySelectorAll("#menu button")) {
    nut.classList.toggle("an", !nut.dataset.quyen.includes(tk.vaiTro));
  }
  chuyenTrang("traCuu");
});

$("quenMatKhau").onclick = function () {
  thongBao("Vui lòng liên hệ thủ thư để được cấp lại mật khẩu.");
};

function hienFormDangKy(hien) {
  $("formDangKy").classList.toggle("an", !hien);
  $("formDangNhap").classList.toggle("an", hien);
  $("loiDangKy").classList.add("an");
  $("loiDangNhap").classList.add("an");
}

$("moDangKy").onclick = function () { hienFormDangKy(true); };
$("moDangNhap").onclick = function () { hienFormDangKy(false); };

function kiemTraLienHe(sdt, email) {
  if (!/^0[0-9]{9}$/.test(sdt)) return "Số điện thoại phải có 10 số và bắt đầu bằng 0.";
  if (!/^[^ @]+@[^ @]+[.][^ @]+$/.test(email)) return "Email không hợp lệ.";
  return "";
}

$("nutDangKy").onclick = () => thucHien(async function () {
  const ten = $("kTenDN").value.trim();
  let data;
  try {
    data = nghiepVu.dangKy({
      hoTen: $("kHoTen").value.trim(),
      sdt: $("kSdt").value.trim(),
      email: $("kEmail").value.trim(),
      ten,
      matKhau: $("kMatKhau").value,
      nhapLai: $("kNhapLai").value
    });
  } catch (loi) {
    $("loiDangKy").textContent = loi.message;
    $("loiDangKy").classList.remove("an");
    return;
  }
  thongBao("Đăng ký thành công. Mã thẻ của bạn là " + data.maDG);
  xoaO(["kHoTen", "kSdt", "kEmail", "kTenDN", "kMatKhau", "kNhapLai"]);
  hienFormDangKy(false);
  $("tenDN").value = ten;
  $("vaiTro").value = "docgia";
});

$("nutDangXuat").onclick = () => thucHien(async function () {
  nguoiDung = null;
  phieuDangTra = null;
  sachChon = [];
  maDGDangChon = "";
  xoaFormSach();
  xoaFormDocGia();
  $("trangChinh").classList.add("an");
  $("trangDangNhap").classList.remove("an");
});

const hamVe = {
  traCuu: veTraCuu,
  sach: veSach,
  docGia: veDocGia,
  muon: veMuon,
  tra: veTra,
  lichSu: veLichSu
};

function chuyenTrang(ten) {
  const nutTrang = [...document.querySelectorAll("#menu button")].find(n => n.dataset.trang === ten);
  if (!nguoiDung || !nutTrang || !nutTrang.dataset.quyen.includes(nguoiDung.vaiTro)) return;
  for (const sec of document.querySelectorAll("main section")) {
    sec.classList.toggle("an", sec.id !== ten);
  }
  for (const nut of document.querySelectorAll("#menu button")) {
    nut.classList.toggle("dang-chon", nut.dataset.trang === ten);
  }
  hamVe[ten]();
}

for (const nut of document.querySelectorAll("#menu button")) {
  nut.onclick = () => thucHien(async () => {
    await taiDuLieu();
    chuyenTrang(nut.dataset.trang);
  });
}

// 4. TRA CỨU SÁCH (SCRUM 2)
let theLoaiChon = "Tất cả";

function biaSach(s, nho = false) {
  const cls = "bia-sach" + (nho ? " bia-nho" : "");
  const ten = sachHTML(s.ten || "Sách mới");
  if (typeof s.hinhAnh === "string" && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(s.hinhAnh)) {
    return `<div class="${cls}"><img src="${s.hinhAnh}" alt="Ảnh bìa ${ten}"></div>`;
  }
  const biaGoc = {
    "978-604-1": "co-so-du-lieu.jpg",
    "978-604-2": "lich-su-loai-nguoi.jpg",
    "978-604-3": "clean-code.jpg",
    "978-604-4": "nha-gia-kim.jpg",
    "978-604-5": "de-men.jpg",
    "978-604-6": "so-do.jpg"
  };
  const tep = biaGoc[s.isbn];
  const vuong = ["978-604-1", "978-604-4", "978-604-5", "978-604-6"].includes(s.isbn);
  if (tep) return `<div class="${cls} bia-minh-hoa${vuong ? " bia-vuong" : ""}"><img src="images/${tep}" alt="Bìa sách ${ten}"></div>`;
  return `<div class="${cls} bia-mac-dinh" role="img" aria-label="Chưa có ảnh bìa ${ten}"><span>${ten}</span></div>`;
}

function veTraCuu() {
  const cuaToi = nguoiDung.vaiTro === "docgia" ? (db.dangKy[nguoiDung.maDG] || []) : [];
  $("yeuCauCuaToi").classList.toggle("an", cuaToi.length === 0);
  $("yeuCauCuaToi").innerHTML = '<h3>Yêu cầu mượn của tôi</h3>' + cuaToi.map(isbn =>
    `<div class="yeu-cau-dong"><span>${sachHTML(timSachTheoISBN(isbn)?.ten || isbn)} <span class="nhan vang">Chờ xử lý</span></span><button data-lam="huyYeuCau" data-ma="${nguoiDung.maDG}|${isbn}">Hủy đăng ký</button></div>`
  ).join("");

  const cacLoai = ["Tất cả", "Văn học", "Công nghệ", "Khoa học", "Lịch sử"];
  $("locTheLoai").innerHTML = cacLoai.map(loai =>
    `<button class="${loai === theLoaiChon ? "dang-chon" : ""}" data-lam="chonTheLoai" data-ma="${loai}">${loai}</button>`
  ).join("");

  const thuTu = ["978-604-2", "978-604-1", "978-604-4", "978-604-3", "978-604-5", "978-604-6"];
  const viTri = s => thuTu.includes(s.isbn) ? thuTu.indexOf(s.isbn) : thuTu.length;
  const ketQua = [...db.sach].sort((a, b) => viTri(a) - viTri(b)).filter(s =>
    (theLoaiChon === "Tất cả" || s.theLoai === theLoaiChon) &&
    coChua(s.ten + " " + s.tacGia + " " + s.theLoai + " " + s.isbn, $("tuKhoa").value)
  );

  $("dsTraCuu").innerHTML = ketQua.map(s => {
    let nhan = `<span class="nhan xanh">Còn ${s.conLai} cuốn</span>`;
    if (s.conLai === 1) nhan = `<span class="nhan vang">Còn 1 cuốn</span>`;
    if (s.conLai === 0) nhan = `<span class="nhan do">Hết sách</span>`;

    let nutDangKy = "";
    if (nguoiDung.vaiTro === "docgia") {
      nutDangKy = `<button class="nut-chinh" ${s.conLai === 0 ? "disabled" : ""} data-lam="dangKyMuon" data-ma="${s.isbn}">Đăng ký mượn</button>`;
    }
    return `<div class="the-sach">
      ${biaSach(s)}
      <div class="thong-tin-sach"><h3>${sachHTML(s.ten)}</h3>
      <p>${sachHTML(s.tacGia)}</p>
      <p>Thể loại: ${s.theLoai} ${nhan}</p>
      <button data-lam="xemChiTiet" data-ma="${s.isbn}">Xem chi tiết</button> ${nutDangKy}
      </div></div>`;
  }).join("");

  const tongConLaiKho = db.sach.reduce((sum, s) => sum + s.conLai, 0);
  if (ketQua.length === 0) {
    $("khongCoKetQua").textContent = tongConLaiKho === 0
      ? "Kho hiện đã hết toàn bộ sách có thể cho mượn."
      : "Không tìm thấy tài liệu phù hợp với từ khóa của bạn. Vui lòng kiểm tra lại từ khóa.";
  }
  $("khongCoKetQua").classList.toggle("an", ketQua.length > 0);
}

function chonTheLoai(loai) {
  theLoaiChon = loai;
  veTraCuu();
}

function xemChiTiet(isbn) {
  return thucHien(async () => {
    const s = nghiepVu.xemSach(isbn);
    thongBao(`${s.ten}\nTác giả: ${s.tacGia}\nThể loại: ${s.theLoai}\nISBN: ${s.isbn}\nCòn lại: ${s.conLai}/${s.soLuong}\n\n${s.moTa || "Chưa có mô tả."}`);
    $("anhChiTiet").innerHTML = biaSach(s);
    $("anhChiTiet").classList.remove("an");
  });
}

function dangKyMuon(isbn) {
  return thucHien(async () => {
    nghiepVu.dangKyMuon(isbn);
    await taiDuLieu();
    veTraCuu();
    thongBao("Đăng ký thành công. Vui lòng đến quầy để thủ thư lập phiếu mượn.");
  });
}

$("tuKhoa").oninput = veTraCuu;
$("nutTimSach").onclick = veTraCuu;
$("tuKhoa").onkeydown = e => { if (e.key === "Enter") veTraCuu(); };

// 5. QUẢN LÝ SÁCH (SCRUM 3)
let tabSach = "tatCa";
let isbnDangSua = null;
let anhDangChon;
let dangDocAnh = false, phienDocAnh = 0;

function veAnhXemTruoc() {
  const cu = isbnDangSua ? timSachTheoISBN(isbnDangSua) : null;
  const anh = anhDangChon === undefined ? cu?.hinhAnh : anhDangChon;
  $("sAnhXemTruoc").innerHTML = (anh || cu) ? biaSach({ isbn: cu?.isbn, ten: cu?.ten || $("sTen").value, hinhAnh: anh }) : "";
  $("sBoAnh").classList.toggle("an", !anh);
}

$("sAnh").onchange = function () {
  const file = this.files[0], phien = ++phienDocAnh;
  dangDocAnh = false;
  $("loiSach").textContent = "";
  if (!file) return;
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 1024 * 1024) {
    this.value = "";
    $("loiSach").textContent = "Chọn ảnh JPG, PNG hoặc WebP tối đa 1 MB.";
    return;
  }
  dangDocAnh = true;
  const reader = new FileReader();
  reader.onload = () => {
    if (phien !== phienDocAnh) return;
    anhDangChon = reader.result;
    dangDocAnh = false;
    veAnhXemTruoc();
  };
  reader.onerror = () => {
    if (phien !== phienDocAnh) return;
    dangDocAnh = false;
    $("sAnh").value = "";
    $("loiSach").textContent = "Không đọc được ảnh.";
  };
  reader.readAsDataURL(file);
};

$("sBoAnh").onclick = () => {
  ++phienDocAnh;
  dangDocAnh = false;
  anhDangChon = null;
  $("sAnh").value = "";
  veAnhXemTruoc();
};

function veSach() {
  const dangMuon = db.sach.filter(s => s.conLai < s.soLuong);
  const hetSach = db.sach.filter(s => s.conLai === 0);

  const cacTab = [
    ["tatCa", "Tất cả sách", db.sach],
    ["dangMuon", "Đang cho mượn", dangMuon],
    ["hetSach", "Hết sách", hetSach]
  ];
  $("tabSach").innerHTML = cacTab.map(([ma, ten, ds]) =>
    `<button class="${ma === tabSach ? "dang-chon" : ""}" data-lam="chonTabSach" data-ma="${ma}">${ten} (${ds.length})</button>`
  ).join("");

  const danhSach = cacTab.find(t => t[0] === tabSach)[2]
    .filter(s => coChua(s.ten + " " + s.isbn + " " + s.tacGia, $("timSach").value));

  $("bangSach").innerHTML = danhSach.map(s => `<tr>
    <td>${s.isbn}</td><td>${sachHTML(s.ten)}</td><td>${sachHTML(s.tacGia)}</td><td>${s.theLoai}</td>
    <td>${s.soLuong}</td><td>${s.conLai}</td>
    <td><button data-lam="suaSach" data-ma="${s.isbn}">Sửa</button></td>
  </tr>`).join("");
}

function chonTabSach(ma) {
  tabSach = ma;
  veSach();
}

function suaSach(isbn) {
  const s = timSachTheoISBN(isbn);
  xoaFormSach();
  isbnDangSua = isbn;
  $("tieuDeFormSach").textContent = "Sửa thông tin sách";
  $("sIsbn").value = s.isbn;
  $("sIsbn").disabled = true;
  $("sTen").value = s.ten;
  $("sTacGia").value = s.tacGia;
  $("sTheLoai").value = s.theLoai;
  $("sSoLuong").value = s.soLuong;
  $("sMoTa").value = s.moTa || "";
  veAnhXemTruoc();
}

function xoaFormSach() {
  ++phienDocAnh;
  dangDocAnh = false;
  anhDangChon = undefined;
  $("sAnh").value = "";
  $("sAnhXemTruoc").innerHTML = "";
  $("sBoAnh").classList.add("an");
  xoaO(["sIsbn", "sTen", "sTacGia", "sSoLuong", "sMoTa"]);
  $("sTheLoai").selectedIndex = 0;
  isbnDangSua = null;
  $("tieuDeFormSach").textContent = "Thêm sách mới";
  $("sIsbn").disabled = false;
  $("sIsbn").classList.remove("sai");
  $("sSoLuong").classList.remove("sai");
  $("loiSach").textContent = "";
}

$("nutLuuSach").onclick = () => thucHien(async function () {
  const isbn = $("sIsbn").value.trim();
  const ten = $("sTen").value.trim();
  const tacGia = $("sTacGia").value.trim();
  const soLuong = Number($("sSoLuong").value);
  const sachCu = isbnDangSua ? timSachTheoISBN(isbnDangSua) : null;
  const dangChoMuon = sachCu ? sachCu.soLuong - sachCu.conLai : 0;

  let loiIsbn = "", loiSL = "", loiKhac = "";
  if (!/^[0-9-]+$/.test(isbn)) loiIsbn = "ISBN chỉ gồm số và dấu gạch ngang.";
  else if (!sachCu && timSachTheoISBN(isbn)) loiIsbn = "ISBN đã tồn tại.";

  if ($("sSoLuong").value === "" || !Number.isInteger(soLuong)) loiSL = "Số lượng phải là số nguyên.";
  else if (soLuong < 0) loiSL = "Số lượng không được âm.";
  else if (soLuong < dangChoMuon) loiSL = `Đang cho mượn ${dangChoMuon} cuốn, số lượng không được nhỏ hơn.`;

  if (!ten || !tacGia) loiKhac = "Vui lòng nhập tên sách và tác giả.";

  $("sIsbn").classList.toggle("sai", loiIsbn !== "");
  $("sSoLuong").classList.toggle("sai", loiSL !== "");
  $("loiSach").textContent = [loiIsbn, loiSL, loiKhac].join(" ").trim();
  if (loiIsbn || loiSL || loiKhac) return;

  if (dangDocAnh) {
    $("loiSach").textContent = "Đang đọc ảnh, vui lòng thử lại.";
    return;
  }
  const thongTin = { isbn, ten, tacGia, theLoai: $("sTheLoai").value, soLuong, moTa: $("sMoTa").value.trim() };
  if (anhDangChon !== undefined) thongTin.hinhAnh = anhDangChon;
  try {
    nghiepVu.luuSach(isbnDangSua, thongTin);
  } catch (loi) {
    $("loiSach").textContent = loi.message;
    return;
  }
  await taiDuLieu();
  xoaFormSach();
  veSach();
});

$("huySach").onclick = xoaFormSach;
$("timSach").oninput = veSach;

// 6. QUẢN LÝ ĐỘC GIẢ (SCRUM 4)
function trangThaiThe(d) {
  if (d.khoa) return "Đã khóa";
  if (d.hanThe < ngayCach(0)) return "Hết hạn";
  return "Hoạt động";
}

function veDocGia() {
  const mau = { "Hoạt động": "xanh", "Đã khóa": "do", "Hết hạn": "vang" };
  const loc = $("locDocGia").value;
  const danhSach = db.docGia.filter(d =>
    (loc === "" || trangThaiThe(d) === loc) &&
    coChua(d.ma + " " + d.ten + " " + d.sdt, $("timDocGia").value)
  );

  $("bangDocGia").innerHTML = danhSach.map(d => `<tr>
    <td>${d.ma}</td><td>${sachHTML(d.ten)}</td><td>${d.sdt}</td><td>${sachHTML(d.email)}</td><td>${hienNgay(d.hanThe)}</td>
    <td><span class="nhan ${mau[trangThaiThe(d)]}">${trangThaiThe(d)}</span></td>
    <td><button data-lam="suaDocGia" data-ma="${d.ma}">Sửa</button> <button data-lam="doiKhoaThe" data-ma="${d.ma}">${d.khoa ? "Mở khóa" : "Khóa thẻ"}</button></td>
  </tr>`).join("");
}

function doiKhoaThe(ma) {
  const d = timDocGiaTheoMa(ma);
  const cauHoi = d.khoa
    ? `Mở khóa thẻ của ${d.ten} (${ma})?`
    : `Bạn có chắc chắn muốn khóa thẻ của ${d.ten} (${ma})?\nSau khi khóa, độc giả không thể mượn sách cho đến khi được mở lại.`;
  hoiXacNhan(cauHoi, () => thucHien(async () => {
    nghiepVu.khoaThe(ma, !d.khoa);
    await taiDuLieu();
    veDocGia();
  }));
}

let maDangSuaDocGia = null;
function xoaFormDocGia() {
  maDangSuaDocGia = null;
  xoaO(["dTen", "dSdt", "dEmail"]);
  $("tieuDeDocGia").textContent = "Thêm độc giả mới";
  $("nutThemDocGia").textContent = "Thêm";
  $("huyDocGia").classList.add("an");
  $("loiDocGia").textContent = "";
}

function suaDocGia(ma) {
  const d = timDocGiaTheoMa(ma);
  $("themDocGia").open = true;
  maDangSuaDocGia = ma;
  $("dTen").value = d.ten;
  $("dSdt").value = d.sdt;
  $("dEmail").value = d.email;
  $("tieuDeDocGia").textContent = "Sửa thông tin " + ma;
  $("nutThemDocGia").textContent = "Lưu";
  $("huyDocGia").classList.remove("an");
  $("dTen").focus();
}

$("huyDocGia").onclick = xoaFormDocGia;
$("nutThemDocGia").onclick = () => thucHien(async function () {
  let d;
  const sua = maDangSuaDocGia;
  try {
    d = nghiepVu.luuDocGia(sua, {
      ten: $("dTen").value.trim(),
      sdt: $("dSdt").value.trim(),
      email: $("dEmail").value.trim()
    });
  } catch (loi) {
    $("loiDocGia").textContent = loi.message;
    return;
  }
  await taiDuLieu();
  xoaFormDocGia();
  veDocGia();
  thongBao(sua ? "Đã sửa thông tin " + d.ma : "Đã thêm độc giả " + d.ma + ". Có thể lập phiếu mượn ngay.");
});

$("timDocGia").oninput = veDocGia;
$("locDocGia").onchange = veDocGia;

// 7. LẬP PHIẾU MƯỢN (SCRUM 5)
let sachChon = [];
let maDGDangChon = "";

function kiemTraMuon(maDG, dsISBN) {
  const loi = [];
  const d = timDocGiaTheoMa(maDG);
  const trangThai = trangThaiThe(d);
  const tong = demDangMuon(maDG) + dsISBN.length;

  if (trangThai !== "Hoạt động") {
    loi.push("BR03: Thẻ " + trangThai.toLowerCase() + ", không được mượn sách.");
  }

  for (const p of db.phieu) {
    if (p.maDG === maDG && p.hanTra < ngayCach(0) && p.sach.some(s => !s.ngayTra)) {
      loi.push("BR03: Độc giả đang có phiếu quá hạn chưa trả.");
      break;
    }
  }

  if (tong > SO_SACH_TOI_DA) {
    loi.push("BR01: Tổng số sách là " + tong + " cuốn, tối đa " + SO_SACH_TOI_DA + " cuốn.");
  }

  for (const isbn of dsISBN) {
    const s = timSachTheoISBN(isbn);
    if (!s || s.conLai <= 0) {
      loi.push('BR05: Sách "' + (s ? s.ten : isbn) + '" đã hết trên giá.');
    }
  }
  return loi;
}

function taoMaPhieu() {
  const cacSo = db.phieu.map(p => Number(p.ma.split("-")[2]));
  const soMoi = Math.max(0, ...cacSo) + 1;
  return "PM-" + new Date().getFullYear() + "-" + String(soMoi).padStart(4, "0");
}

function veMuon() {
  veChoMuon();
  const maCu = db.docGia.some(d => d.ma === $("mDocGia").value) ? $("mDocGia").value : db.docGia[0].ma;
  $("mDocGia").innerHTML = db.docGia.map(d =>
    `<option value="${d.ma}">${d.ma} - ${sachHTML(d.ten)} (${trangThaiThe(d)})</option>`
  ).join("");
  $("mDocGia").value = maCu;
  $("mSach").innerHTML = db.sach.map(s =>
    `<option value="${s.isbn}">${sachHTML(s.ten)} (còn ${s.conLai})</option>`
  ).join("");
  $("mMaPhieu").value = taoMaPhieu();
  $("mNgayMuon").textContent = hienNgay(ngayCach(0));
  $("mHanTra").textContent = hienNgay(ngayCach(SO_NGAY_MUON));
  chonDocGiaMuon();
}

function veChoMuon() {
  $("bangChoMuon").innerHTML = Object.entries(db.dangKy).flatMap(([ma, ds]) => ds.map(isbn => {
    const d = timDocGiaTheoMa(ma), s = timSachTheoISBN(isbn);
    if (!d || !s) return "";
    return `<tr><td>${ma} — ${sachHTML(d.ten)}</td><td>${sachHTML(s.ten)} (còn ${s.conLai})</td><td>${trangThaiThe(d)}</td><td><button data-lam="chonYeuCau" data-ma="${ma}">Lập phiếu</button> <button data-lam="huyYeuCau" data-ma="${ma}|${isbn}">Hủy</button></td></tr>`;
  })).join("") || '<tr><td colspan="4">Không có yêu cầu đang chờ.</td></tr>';
}

function chonYeuCau(ma) {
  $("mDocGia").value = ma;
  maDGDangChon = "";
  sachChon = [];
  chonDocGiaMuon();
  $("mDocGia").focus();
}

function huyYeuCau(khoa) {
  const [ma, isbn] = khoa.split("|");
  hoiXacNhan("Hủy yêu cầu mượn cuốn sách này?", () => thucHien(async () => {
    nghiepVu.huyYeuCau(ma, isbn);
    await taiDuLieu();
    if (nguoiDung.vaiTro === "thuthu") {
      sachChon = sachChon.filter(v => v !== isbn || ma !== maDGDangChon);
      veChoMuon();
      veBangMuon();
    } else {
      veTraCuu();
    }
    thongBao("Đã hủy yêu cầu mượn.");
  }));
}

function chonDocGiaMuon() {
  const moi = $("mDocGia").value;
  if (moi !== maDGDangChon) {
    sachChon = [...(db.dangKy[moi] || [])];
    maDGDangChon = moi;
  }
  veBangMuon();
}

function veBangMuon() {
  const maDG = $("mDocGia").value;
  const d = timDocGiaTheoMa(maDG);
  const trangThai = trangThaiThe(d);
  const dangMuon = demDangMuon(maDG);
  const tong = dangMuon + sachChon.length;

  $("mThongTinThe").textContent = "Thẻ: " + trangThai + " | Đang mượn: " + dangMuon + " cuốn";

  let htmlBang = "";
  for (let i = 0; i < sachChon.length; i++) {
    const isbn = sachChon[i];
    const s = timSachTheoISBN(isbn);
    const nhan = s.conLai > 0 ? '<span class="nhan xanh">Sẵn có</span>' : '<span class="nhan do">Hết sách</span>';
    htmlBang += "<tr><td>" + (i + 1) + "</td><td>" + sachHTML(s.ten) + "</td><td>" + isbn + "</td><td>" + nhan + "</td>"
      + '<td><button data-lam="boSach" data-ma="' + i + '">Xóa</button></td></tr>';
  }
  $("bangMuon").innerHTML = htmlBang;

  const loi = kiemTraMuon(maDG, sachChon);
  let htmlLoi = "";

  let hetKho = true;
  for (const s of db.sach) {
    if (s.conLai > 0) {
      hetKho = false;
      break;
    }
  }
  if (hetKho) {
    htmlLoi += '<div class="hop-loi">Thông báo: Kho hiện đã hết sách có thể cho mượn.</div>';
  }

  if (trangThai !== "Hoạt động") {
    htmlLoi += '<div class="hop-loi">Thông báo: Thẻ độc giả đang ở trạng thái ' + trangThai + '.</div>';
  }

  if (tong === SO_SACH_TOI_DA) {
    htmlLoi += '<div class="hop-loi">Thông báo: Độc giả đã đủ giới hạn tối đa ' + SO_SACH_TOI_DA + ' cuốn.</div>';
  }

  for (const l of loi) {
    htmlLoi += '<div class="hop-loi">' + sachHTML(l) + "</div>";
  }

  $("mLoi").innerHTML = htmlLoi;
  $("nutTaoPhieu").disabled = loi.length > 0 || sachChon.length === 0;
}

function boSach(viTri) {
  sachChon.splice(viTri, 1);
  veBangMuon();
}

$("mDocGia").onchange = chonDocGiaMuon;

$("nutThemSach").onclick = function () {
  const isbn = $("mSach").value;
  if (sachChon.includes(isbn)) return thongBao("Sách này đã có trong phiếu.");
  sachChon.push(isbn);
  veBangMuon();
};

$("nutTaoPhieu").onclick = () => thucHien(async function () {
  const maDG = $("mDocGia").value;
  if (sachChon.length === 0) return thongBao("Chưa có sách trong phiếu. Hãy chọn sách rồi bấm Thêm.");
  const loi = kiemTraMuon(maDG, sachChon);
  if (loi.length > 0) return thongBao("Không thể lập phiếu:\n" + loi.join("\n"));

  const phieu = nghiepVu.lapPhieu(maDG, [...sachChon]);
  sachChon = [];
  maDGDangChon = "";
  await taiDuLieu();
  veMuon();
  thongBao("Đã tạo phiếu mượn " + phieu.ma);
});

$("nutHuyPhieu").onclick = function () {
  sachChon = [];
  veBangMuon();
};

// 8. TRẢ SÁCH (SCRUM 6)
let phieuDangTra = null;

function veTra() {
  phieuDangTra = null;
  $("tMa").value = "";
  $("tKetQua").innerHTML = "";
  $("tChiTiet").classList.add("an");
}

$("nutTimPhieu").onclick = () => thucHien(async function () {
  await taiDuLieu();
  const ma = $("tMa").value.trim().toUpperCase();
  const ketQua = db.phieu.filter(p =>
    (p.ma === ma || p.maDG === ma) && p.sach.some(s => !s.ngayTra)
  );

  $("tChiTiet").classList.add("an");
  if (ketQua.length === 0) {
    $("tKetQua").textContent = "Không tìm thấy phiếu nào còn sách chưa trả.";
    return;
  }
  $("tKetQua").innerHTML = ketQua.map(p => `<button data-lam="moPhieuTra" data-ma="${p.ma}">${p.ma}</button>`).join("");
  moPhieuTra(ketQua[0].ma);
});

function moPhieuTra(ma) {
  phieuDangTra = db.phieu.find(p => p.ma === ma);
  const p = phieuDangTra;
  const d = timDocGiaTheoMa(p.maDG);
  const tre = soNgayTre(p.hanTra, ngayCach(0));

  $("tTieuDe").textContent = "Chi tiết phiếu mượn " + p.ma;
  const lyDo = lyDoKhongGiaHan(p);
  $("nutGiaHanTra").disabled = !!lyDo;
  $("ghTraGhiChu").textContent = lyDo || (tre > 0 ? "Có thể gia hạn phiếu quá hạn; tiền phạt đã phát sinh vẫn được giữ." : "Áp dụng cho các cuốn chưa trả trong phiếu.");
  $("tThongTin").innerHTML = `<div><small>Độc giả</small><br>${d.ma} - ${sachHTML(d.ten)}<br><small>SĐT: ${d.sdt}</small></div>
    <div><small>Ngày mượn</small><br>${hienNgay(p.ngayMuon)}</div>
    <div><small>Hạn trả</small><br>${hienNgay(p.hanTra)}${p.lichSuGiaHan?.length ? `<br><small>Đã gia hạn ${p.lichSuGiaHan.length} lần</small>` : ""}</div>
    <div><small>Ngày trả thực tế</small><br>${hienNgay(ngayCach(0))}${tre > 0 ? `<br><span class="chu-do">Đã trễ hạn ${tre} ngày</span>` : ""}</div>`;

  let cacDong = "";
  for (const s of p.sach) {
    if (s.ngayTra) continue;
    const sach = timSachTheoISBN(s.isbn);
    const phat = phatChuaTra(p, s);
    cacDong += "<tr>"
      + '<td><input type="checkbox" class="chonTra" value="' + s.isbn + '" checked aria-label="Chọn sách"></td>'
      + "<td>" + s.isbn + "</td>"
      + "<td>" + sachHTML(sach.ten) + "</td>"
      + `<td><span class="nhan ${phat > 0 ? "vang" : "xanh"}">${tre > 0 ? "Trả trễ hạn" : phat > 0 ? "Đã gia hạn – còn phạt" : "Đúng hạn"}</span></td>`
      + "<td>" + tre + " ngày</td>"
      + '<td class="' + (phat > 0 ? "chu-do" : "") + '">' + hienTien(phat) + "</td>"
      + "</tr>";
  }
  $("bangTra").innerHTML = cacDong;

  $("tTinhTrang").selectedIndex = 0;
  $("tChiTiet").classList.remove("an");
  tinhTienPhat();
}

let phieuCanGiaHan = null, hanCuGiaHan = "", mocGiaHanTra = "";
function moGiaHanTra(ma) {
  quyenThuThu();
  taiDuLieu();
  const p = db.phieu.find(p => p.ma === ma);
  const lyDo = lyDoKhongGiaHan(p);
  if (lyDo) return thongBao(lyDo);
  phieuCanGiaHan = ma;
  hanCuGiaHan = p.hanTra;
  mocGiaHanTra = mocGiaHan(p);
  $("ghTraThongTin").textContent = p.ma + " – " + timDocGiaTheoMa(p.maDG).ten
    + "\nHạn trả hiện tại: " + hienNgay(p.hanTra)
    + "\nSố cuốn còn mượn: " + p.sach.filter(s => !s.ngayTra).length
    + (p.hanTra < ngayCach(0) ? "\nPhiếu quá hạn: tính gia hạn từ hôm nay." : "")
    + "\nTiền phạt còn phải thu: " + hienTien(p.sach.filter(s => !s.ngayTra).reduce((t, s) => t + phatChuaTra(p, s), 0)) + " (không bị xóa khi gia hạn).";
  $("ghTraNgayMoi").min = congNgayTra(mocGiaHanTra, 1);
  $("ghTraSoNgay").value = "7";
  capNhatHanTraMoi();
  $("hopGiaHanTra").classList.remove("an");
  $("ghTraSoNgay").focus();
  $("ghTraSoNgay").select();
}

function capNhatHanTraMoi() {
  try {
    $("ghTraNgayMoi").value = congNgayTra(mocGiaHanTra, Number($("ghTraSoNgay").value));
    $("ghTraLoi").textContent = "";
    $("ghTraXacNhan").disabled = false;
  } catch (e) {
    $("ghTraNgayMoi").value = "";
    $("ghTraLoi").textContent = e.message;
    $("ghTraXacNhan").disabled = true;
  }
}

function capNhatNgayThem() {
  const so = (new Date($("ghTraNgayMoi").value + "T00:00:00Z") - new Date(mocGiaHanTra + "T00:00:00Z")) / 86400000;
  if (!Number.isSafeInteger(so) || so < 1) {
    $("ghTraSoNgay").value = "";
    $("ghTraLoi").textContent = "Hạn trả mới phải sau ngày bắt đầu gia hạn.";
    $("ghTraXacNhan").disabled = true;
    return;
  }
  $("ghTraSoNgay").value = String(so);
  $("ghTraLoi").textContent = "";
  $("ghTraXacNhan").disabled = false;
}

function dongGiaHanTra() {
  $("hopGiaHanTra").classList.add("an");
  phieuCanGiaHan = null;
}

$("nutGiaHanTra").onclick = () => { if (phieuDangTra) moGiaHanTra(phieuDangTra.ma); };
$("ghTraSoNgay").oninput = capNhatHanTraMoi;
$("ghTraNgayMoi").oninput = capNhatNgayThem;
$("ghTraNgayMoi").onchange = capNhatNgayThem;
$("ghTraHuy").onclick = dongGiaHanTra;
$("hopGiaHanTra").onkeydown = e => {
  if (e.key === "Escape") {
    e.preventDefault();
    dongGiaHanTra();
  }
};

$("formGiaHanTra").onsubmit = e => {
  e.preventDefault();
  if (!phieuCanGiaHan || $("ghTraXacNhan").disabled) return;
  const ma = phieuCanGiaHan;
  const soNgay = Number($("ghTraSoNgay").value);
  taiDuLieu();
  const p = db.phieu.find(p => p.ma === ma);
  if (!p || p.hanTra !== hanCuGiaHan || mocGiaHan(p) !== mocGiaHanTra) {
    dongGiaHanTra();
    thongBao("Phiếu đã thay đổi. Vui lòng tìm kiếm lại.");
    return;
  }
  try {
    const moi = nghiepVu.giaHanTra(ma, soNgay);
    dongGiaHanTra();
    moPhieuTra(ma);
    thongBao("Đã gia hạn trả sách " + ma + " thêm " + soNgay + " ngày, đến " + hienNgay(moi.hanTra) + ".");
  } catch (err) {
    $("ghTraLoi").textContent = err.message;
  }
};

function layISBNChonTra() {
  return [...document.querySelectorAll(".chonTra:checked")].map(o => o.value);
}

function tinhTienPhat() {
  const tre = soNgayTre(phieuDangTra.hanTra, ngayCach(0));
  const ds = layISBNChonTra();
  const sachChonTra = phieuDangTra.sach.filter(s => !s.ngayTra && ds.includes(s.isbn));
  const soSach = sachChonTra.length;
  const tichLuy = sachChonTra.reduce((t, s) => t + (s.phatTichLuy || 0), 0);
  const tong = sachChonTra.reduce((t, s) => t + phatChuaTra(phieuDangTra, s), 0);

  $("tTienPhat").innerHTML = `<div class="dong-phat"><span>Số ngày trễ hạn hiện tại:</span><span>${tre} ngày</span></div>
    <div class="dong-phat"><span>Đơn giá:</span><span>${hienTien(TIEN_PHAT_NGAY)}/cuốn/ngày</span></div>
    <div class="dong-phat"><span>Số sách trả:</span><span>${soSach} cuốn</span></div>
    ${tichLuy ? `<div class="dong-phat"><span>Phạt trước gia hạn:</span><span>${hienTien(tichLuy)}</span></div>` : ""}
    <div class="dong-phat tong-phat"><b>Tổng tiền phạt:</b><b>${hienTien(tong)}</b></div>${tong > 0 ? '<small class="chu-do">Độc giả cần nộp phạt trước khi hoàn tất trả sách.</small>' : ""}`;
  $("tChonTatCa").checked = soSach === document.querySelectorAll(".chonTra").length;
  $("tDaThu").checked = false;
  $("tDongDaThu").classList.toggle("an", tong === 0);
  return tong;
}

$("tChonTatCa").onchange = function () {
  for (const o of document.querySelectorAll(".chonTra")) o.checked = this.checked;
  tinhTienPhat();
};

$("nutXacNhanTra").onclick = () => thucHien(async function () {
  const dsISBN = layISBNChonTra();
  if (dsISBN.length === 0) return thongBao("Vui lòng chọn ít nhất một cuốn sách.");

  const tong = phieuDangTra.sach
    .filter(s => !s.ngayTra && dsISBN.includes(s.isbn))
    .reduce((t, s) => t + phatChuaTra(phieuDangTra, s), 0);
  if (tong > 0 && !$("tDaThu").checked) return thongBao("Độc giả cần nộp phạt trước khi hoàn tất trả sách.");

  nghiepVu.traSach(phieuDangTra.ma, {
    dsISBN,
    daThu: $("tDaThu").checked,
    tinhTrang: $("tTinhTrang").value
  });
  await taiDuLieu();
  veTra();
  thongBao("Trả sách thành công.");
});

$("nutHuyTra").onclick = veTra;

// 9. LỊCH SỬ MƯỢN / TRẢ (SCRUM 7)
function trangThaiPhieu(p) {
  if (p.sach.some(s => !s.ngayTra)) {
    return p.hanTra < ngayCach(0) ? "Quá hạn" : "Đang mượn";
  }
  return p.sach.some(s => s.phat > 0 || s.ngayTra > p.hanTra) ? "Đã trả - Quá hạn" : "Đã trả đúng hạn";
}

function tienPhatPhieu(p) {
  let tong = 0;
  for (const s of p.sach) {
    tong += s.ngayTra ? s.phat : phatChuaTra(p, s);
  }
  return tong;
}

function veLichSu() {
  const cuaToi = db.phieu.filter(p => nguoiDung.vaiTro === "thuthu" || p.maDG === nguoiDung.maDG);

  let tongSach = 0, dangMuon = 0;
  for (const p of cuaToi) {
    tongSach += p.sach.length;
    dangMuon += p.sach.filter(s => !s.ngayTra).length;
  }
  const quaHan = cuaToi.filter(p => trangThaiPhieu(p) === "Quá hạn").length;
  $("thongKe").innerHTML = `
    <div class="khung">Tổng số sách đã mượn <b>${tongSach}</b></div>
    <div class="khung">Đang mượn <b>${dangMuon} cuốn</b></div>
    <div class="khung ${quaHan > 0 ? "do" : ""}">Phiếu quá hạn chưa trả <b>${quaHan} phiếu</b></div>`;

  const namCu = $("locNam").value;
  const cacNam = [...new Set(cuaToi.map(p => p.ngayMuon.slice(0, 4)))].sort().reverse();
  $("locNam").innerHTML = '<option value="">Tất cả năm</option>' +
    cacNam.map(n => `<option value="${n}">Năm ${n}</option>`).join("");
  $("locNam").value = cacNam.includes(namCu) ? namCu : "";

  const mau = { "Quá hạn": "do", "Đang mượn": "vang", "Đã trả - Quá hạn": "vang", "Đã trả đúng hạn": "xanh" };
  $("bangLichSu").innerHTML = cuaToi.map(p => {
    const tenSach = p.sach.map(s => timSachTheoISBN(s.isbn).ten).join(", ");
    if (!p.ngayMuon.startsWith($("locNam").value)) return "";
    if (!coChua(p.ma + " " + tenSach, $("timLichSu").value)) return "";

    const tt = trangThaiPhieu(p);
    if ($("locTrangThai").value && $("locTrangThai").value !== tt) return "";
    const daTraHet = p.sach.every(s => s.ngayTra);
    const ngayTraCuoi = daTraHet ? p.sach.map(s => s.ngayTra).sort().pop() : null;
    return `<tr class="${tt === "Quá hạn" ? "qua-han" : ""}">
      <td>${p.ma}</td><td>${p.maDG}</td><td>${hienNgay(p.ngayMuon)}</td><td>${hienNgay(p.hanTra)}${p.lichSuGiaHan?.length ? `<br><small>Đã gia hạn ${p.lichSuGiaHan.length} lần</small>` : ""}</td>
      <td>${hienNgay(ngayTraCuoi)}</td><td>${sachHTML(tenSach)}</td><td>${hienTien(tienPhatPhieu(p))}</td>
      <td><span class="nhan ${mau[tt]}">${tt}</span></td></tr>`;
  }).join("");
}

$("timLichSu").oninput = veLichSu;
$("locNam").onchange = veLichSu;
$("locTrangThai").onchange = veLichSu;

// 10. CÁC NÚT ĐƯỢC TẠO BẰNG JS
const hanhDong = {
  chonTheLoai, xemChiTiet, dangKyMuon, chonTabSach, suaSach, doiKhoaThe, boSach, moPhieuTra, suaDocGia, chonYeuCau, huyYeuCau
};

document.addEventListener("click", function (e) {
  const nut = e.target.closest("[data-lam]");
  if (nut) hanhDong[nut.dataset.lam](nut.dataset.ma);
});

$("bangTra").addEventListener("change", tinhTienPhat);

function enterThiBam(idKhung, idNut) {
  $(idKhung).addEventListener("keydown", function (e) {
    if (e.key === "Enter" && e.target.tagName === "INPUT") {
      e.preventDefault();
      $(idNut).click();
    }
  });
}
enterThiBam("formDangNhap", "nutDangNhap");
enterThiBam("formDangKy", "nutDangKy");
enterThiBam("formDocGia", "nutThemDocGia");
enterThiBam("formSach", "nutLuuSach");
enterThiBam("formTimPhieu", "nutTimPhieu");

// 11. KHI MỞ TRANG: điền lại tên đăng nhập đã nhớ
const tenDaNho = docBoNho("tenDaNho");
if (tenDaNho) {
  $("tenDN").value = tenDaNho;
  $("ghiNho").checked = true;
  $("vaiTro").value = docBoNho("vaiTroDaNho") || "docgia";
}
if (!luuDuoc) {
  $("baoLoi").textContent = "Trình duyệt đang chặn lưu dữ liệu; bạn vẫn có thể demo, nhưng thay đổi chỉ tồn tại đến khi đóng hoặc tải lại trang.";
  $("baoLoi").classList.remove("an");
}
