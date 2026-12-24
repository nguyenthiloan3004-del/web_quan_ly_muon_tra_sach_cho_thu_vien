// 1. HẰNG SỐ VÀ HÀM DÙNG CHUNG
const SO_SACH_TOI_DA = 5;    // BR01
const TIEN_PHAT_NGAY = 5000; // BR04: đồng / cuốn / ngày
const SO_NGAY_MUON = 14;

// Viết tắt của document.getElementById
function $(id) {
  return document.getElementById(id);
}

// Trả về ngày cách hôm nay n ngày, dạng "2026-12-22"
function ngayCach(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  const thang = String(d.getMonth() + 1).padStart(2, "0");
  const ngay = String(d.getDate()).padStart(2, "0");
  return d.getFullYear() + "-" + thang + "-" + ngay;
}

// "2026-12-22" -> "22/12/2026"
function hienNgay(chuoi) {
  return chuoi ? chuoi.split("-").reverse().join("/") : "-";
}

function hienTien(so) {
  return so.toLocaleString("vi-VN") + "đ";
}

// Số ngày trễ (không trễ thì bằng 0)
function soNgayTre(hanTra, ngayTra) {
  const [y1, m1, d1] = String(hanTra).split("-").map(Number);
  const [y2, m2, d2] = String(ngayTra).split("-").map(Number);
  const msHan = Date.UTC(y1, m1 - 1, d1);
  const msTra = Date.UTC(y2, m2 - 1, d2);
  return Math.max(0, Math.floor((msTra - msHan) / (24 * 60 * 60 * 1000)));
}

// Đổi ký tự đặc biệt để dữ liệu người dùng nhập không chạy như HTML
function sachHTML(chuoi) {
  return String(chuoi).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;").replaceAll(">", "&gt;");
}

// Kiểm tra chuỗi có chứa từ khóa không (không phân biệt hoa thường)
function coChua(chuoi, tuKhoa) {
  return chuoi.toLowerCase().includes(tuKhoa.trim().toLowerCase());
}

// Xóa trắng nhiều ô nhập
function xoaO(dsId) {
  for (const id of dsId) $(id).value = "";
}

// ----- Hộp thông báo -----
let viecKhiDongY = null; // hàm sẽ chạy khi bấm Đồng ý

function thongBao(noiDung) {
  $("anhChiTiet").classList.add("an"); $("anhChiTiet").innerHTML = "";
  viecKhiDongY = null;
  $("noiDungHop").textContent = noiDung;
  $("hopHuy").classList.add("an"); // thông báo thì không cần nút Hủy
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

// 2. KẾT NỐI API BACKEND CỦA NHÓM
// Frontend chỉ giữ bản sao dữ liệu vừa đọc từ API để vẽ giao diện.
function docBoNho(khoa) { try { return localStorage.getItem(khoa); } catch { return null; } }
function ghiBoNho(khoa, giaTri) { try { localStorage.setItem(khoa, giaTri); } catch {} }
let db = { sach: [], docGia: [], phieu: [], dangKy: {} }, nguoiDung = null;
function loiLocal(msg) { throw new Error(msg); }

async function api(method, path, body) {
  let res;
  try {
    res = await fetch('/api/' + path, {
      method, credentials: 'same-origin',
      ...(body === undefined ? {} : { headers: {'Content-Type':'application/json'}, body: JSON.stringify(body) })
    });
  } catch { throw new Error('Không kết nối được backend. Hãy chạy npm start và mở đúng cổng 3000.'); }
  let data;
  try { data = await res.json(); } catch { throw new Error('Backend không trả về JSON. Hãy mở website từ cổng 3000.'); }
  if (!res.ok || data.ok === false) throw new Error(data.message || data.msg || 'Yêu cầu API không thành công.');
  return data;
}

// Backend nhóm chưa có cột ảnh/mô tả và email/hạn thẻ trong API.
// Chỉ các trường bổ sung này được lưu cục bộ; dữ liệu nghiệp vụ vẫn lấy từ server.
// Khóa gồm ID và mã bản ghi để tránh dùng nhầm dữ liệu mẫu khi server khởi động lại.
const KHO_PHU = 'thuVien_BTL_CNPMm_phu_v1';
let boNhoPhu = { sach:{}, docGia:{} }, loiLuuPhu=false;
try { const d=JSON.parse(docBoNho(KHO_PHU)||'null'); if(d?.sach&&d?.docGia)boNhoPhu=d; } catch {}
function khoaSach(b){return b.id+'|'+b.isbn;}
function khoaDocGia(d){return d.id+'|'+d.studentCode;}
function luuPhu(loai,khoa,giaTri){
  boNhoPhu[loai][khoa]=giaTri;
  try { localStorage.setItem(KHO_PHU,JSON.stringify(boNhoPhu)); loiLuuPhu=false; }
  catch { loiLuuPhu=true; /* vẫn hiện trong phiên hiện tại */ }
}
function doiSach(b) {
  const phu=boNhoPhu.sach[khoaSach(b)]||{};
  return { id:b.id, isbn:b.isbn, ten:b.title, tacGia:b.author, theLoai:b.category === 'CNTT' ? 'Công nghệ' : b.category,
    soLuong:b.total, conLai:b.available, moTa:b.description??phu.moTa??'', hinhAnh:b.image??phu.hinhAnh??null };
}
function doiDocGia(d) {
  const phu=boNhoPhu.docGia[khoaDocGia(d)]||{};
  return { id:d.id, ma:d.studentCode, ten:d.name, sdt:d.phone || '', email:d.email??phu.email??'',
    hanThe:d.expiryDate??phu.hanThe??'', khoa:d.status === 'BiKhoa' };
}
async function taiDuLieu() {
  const data=await api('GET','bootstrap');
  const reader=nguoiDung?.vaiTro==='docgia';
  const docGia=reader?data.readers.filter(d=>d.studentCode===nguoiDung.maDG):data.readers;
  const phieu=reader?data.loans.phieu.filter(p=>p.maDG===nguoiDung.maDG):data.loans.phieu;
  const dangKy=reader?{[nguoiDung.maDG]:data.reservations?.[nguoiDung.maDG]||[]}:data.reservations||{};
  db = { sach:data.books.map(doiSach), docGia:docGia.map(doiDocGia),phieu,dangKy };
}
function idSach(isbn) { const s=timSachTheoISBN(isbn); if (!s) loiLocal('Không tìm thấy sách.'); return s.id; }
function idDocGia(ma) { const d=timDocGiaTheoMa(ma); if (!d) loiLocal('Không tìm thấy độc giả.'); return d.id; }
function idPhieu(ma) { const p=db.phieu.find(p=>p.ma===ma); if(!p) loiLocal('Không tìm thấy phiếu.'); return p.MaPhieu; }
function maYeuCau() { return globalThis.crypto?.randomUUID?.() || Date.now()+'-'+Math.random().toString(36).slice(2); }
function quyenThuThu(){if(nguoiDung?.vaiTro!=='thuthu')loiLocal('Chỉ thủ thư có quyền thực hiện.');}
function kiemTraChonMuon(ma,ds){
  if(!Array.isArray(ds)||!ds.length||new Set(ds).size!==ds.length)loiLocal('Chọn ít nhất một cuốn, không được trùng sách.');
  const loi=kiemTraMuon(ma,ds);if(loi.length)loiLocal(loi.join('\n'));
}
function maDocGiaMoi(all){
  // Backend tự tạo mã DG từ số độc giả + 101 khi đăng ký; chọn mã DG thấp để tránh trùng.
  const used=new Set(all.map(d=>d.studentCode));
  for(let i=1;i<10000;i++){const ma='DG'+String(i).padStart(3,'0');if(!used.has(ma)&&ma!=='DG'+String(all.length+101).padStart(3,'0'))return ma;}
  loiLocal('Không tạo được mã độc giả.');
}
// Gọi đúng endpoint và cấu trúc JSON của BTL_CNPMm.zip.
const nghiepVu = {
  async dangNhap({ten,matKhau,vaiTro}) {
    const data=await api('POST','login',{email:ten,password:matKhau});
    const vaiTroAPI=data.role==='ThuThu'?'thuthu':'docgia';
    if(vaiTroAPI!==vaiTro)loiLocal('Bạn chọn sai vai trò, hãy đổi ở ô bên dưới.');
    return { ten, vaiTro:vaiTroAPI, hoTen:data.hoTen, maDG:data.maDG };
  },
  async dangKy(b) {
    if(!b.hoTen||!b.ten||!b.matKhau||b.matKhau.length<6)loiLocal('Vui lòng nhập đầy đủ thông tin, mật khẩu ít nhất 6 ký tự.');
    if(b.matKhau!==b.nhapLai)loiLocal('Mật khẩu nhập lại không khớp.');
    const loi=kiemTraLienHe(b.sdt,b.email);if(loi)loiLocal(loi);
    const data=await api('POST','register',b);
    if(data.reader)luuPhu('docGia',khoaDocGia(data.reader),{email:b.email,hanThe:ngayCach(365)});
    return data;
  },
  async xemSach(isbn) {
    const data=await api('GET','books?q='+encodeURIComponent(isbn));
    const book=data.find(b=>b.isbn===isbn);if(!book)loiLocal('Không tìm thấy sách.');
    return doiSach(book);
  },
  async dangKyMuon(isbn) {
    if(nguoiDung?.vaiTro!=='docgia')loiLocal('Chỉ độc giả có quyền đăng ký mượn.');
    await taiDuLieu();
    const ma=nguoiDung.maDG,ds=db.dangKy[ma]||[];
    kiemTraChonMuon(ma,[...ds,isbn]);
    return api('POST','reservations',{maDG:ma,isbn});
  },
  huyYeuCau(maDG,isbn) {
    if(!nguoiDung||(nguoiDung.vaiTro!=='thuthu'&&nguoiDung.maDG!==maDG))loiLocal('Không có quyền hủy yêu cầu.');
    return api('DELETE','reservations',{maDG,isbn});
  },
  async luuSach(ma,b) {
    quyenThuThu();
    const cu=ma?timSachTheoISBN(ma):null;
    if(!/^[0-9-]+$/.test(b.isbn)||!b.ten||!b.tacGia||!Number.isInteger(b.soLuong)||b.soLuong<(ma?0:1))loiLocal('Thông tin sách không hợp lệ. Sách mới cần số lượng tối thiểu 1.');
    const body={isbn:b.isbn,title:b.ten,author:b.tacGia,category:b.theLoai,total:b.soLuong};
    const result=await api(ma?'PUT':'POST','books'+(ma?'/'+idSach(ma):''),body);
    luuPhu('sach',khoaSach(result.book),{moTa:b.moTa||'',hinhAnh:b.hinhAnh===undefined?(cu?.hinhAnh||null):b.hinhAnh});
    return doiSach(result.book);
  },
  async luuDocGia(ma,b) {
    quyenThuThu();
    if(!b.ten)loiLocal('Vui lòng nhập họ tên.');
    const loi=kiemTraLienHe(b.sdt,b.email);if(loi)loiLocal(loi);
    const cu=ma?timDocGiaTheoMa(ma):null;
    const body={name:b.ten,phone:b.sdt};
    if(!ma)body.studentCode=maDocGiaMoi(await api('GET','readers'));
    const data=await api(ma?'PUT':'POST','readers'+(ma?'/'+idDocGia(ma):''),body);
    luuPhu('docGia',khoaDocGia(data.reader),{email:b.email,hanThe:cu?cu.hanThe:ngayCach(365)});
    return doiDocGia(data.reader);
  },
  khoaThe(ma,khoa) { quyenThuThu();return api('PATCH','readers/'+idDocGia(ma)+'/status',{status:khoa?'BiKhoa':'HoatDong'}); },
  async lapPhieu(ma,ds) {
    quyenThuThu();await taiDuLieu();kiemTraChonMuon(ma,ds);
    const data=await api('POST','loans',{requestId:maYeuCau(),MaDG:idDocGia(ma),danhSachMaSach:ds.map(idSach),NgayMuon:ngayCach(0)});
    return {ma:'PM-'+data.phieu.MaPhieu};
  },
  async giaHanTra(ma,soNgay) {
    quyenThuThu();await taiDuLieu();const p=db.phieu.find(p=>p.ma===ma);const lyDo=lyDoKhongGiaHan(p);if(lyDo)loiLocal(lyDo);
    congNgayTra(mocGiaHan(p),soNgay);
    return api('POST','loans/extend',{MaPhieu:idPhieu(ma),soNgay});
  },
  async traSach(ma,{dsISBN,daThu,tinhTrang}) {
    quyenThuThu();await taiDuLieu();
    const p=db.phieu.find(p=>p.ma===ma);
    if(!p||!dsISBN.length||new Set(dsISBN).size!==dsISBN.length)loiLocal('Vui lòng chọn sách hợp lệ.');
    if(!['Nguyên vẹn','Hư hỏng / mất'].includes(tinhTrang))loiLocal('Tình trạng sách không hợp lệ.');
    const chon=dsISBN.map(isbn=>p.sach.find(s=>s.isbn===isbn&&!s.ngayTra));
    if(chon.some(s=>!s))loiLocal('Có sách không thuộc phiếu hoặc đã trả.');
    if(chon.reduce((t,s)=>t+phatChuaTra(p,s),0)>0&&!daThu)loiLocal('Độc giả cần nộp phạt trước khi trả sách.');
    // Backend chỉ nhận một MaSach mỗi lần. Gửi lần lượt, không giả định là transaction.
    let daTra=0;
    try{
      for(const isbn of dsISBN){
        const id=idSach(isbn);
        await api('POST','loans/return',{requestId:maYeuCau(),MaPhieu:p.MaPhieu,MaSach:id,NgayTraThucTe:ngayCach(0),TinhTrangTra:tinhTrang==='Nguyên vẹn'?'BinhThuong':'HuHongMat'});
        daTra++;
        if(tinhTrang!=='Nguyên vẹn'){
          // Backend hiện cộng tồn kho cả khi hư hỏng/mất. Dùng API cập nhật sách có sẵn để giảm tổng và tồn.
          const books=await api('GET','books?q='+encodeURIComponent(isbn));
          const b=books.find(x=>x.id===id);if(!b)loiLocal('Không tìm thấy sách để điều chỉnh tồn.');
          await api('PUT','books/'+id,{isbn:b.isbn,title:b.title,author:b.author,category:b.category,total:b.total-1});
        }
      }
    }catch(e){
      try {await taiDuLieu();}catch{}
      loiLocal('Đã ghi nhận '+daTra+'/'+dsISBN.length+' lượt trả trên backend. Vui lòng kiểm tra phiếu và tồn kho trước khi thử lại. '+e.message);
    }
    return {ok:true};
  }
};
function congNgayTra(moc, soNgay) {
  if (!Number.isSafeInteger(soNgay) || soNgay < 1) loiLocal("Số ngày gia hạn phải là số nguyên dương.");
  const ngay = new Date(moc + "T00:00:00Z");
  ngay.setUTCDate(ngay.getUTCDate() + soNgay);
  if (!Number.isFinite(ngay.getTime()) || ngay.getUTCFullYear() > 9999) loiLocal("Hạn trả mới không hợp lệ.");
  return ngay.toISOString().slice(0, 10);
}

function mocGiaHan(p) { return p.hanTra > ngayCach(0) ? p.hanTra : ngayCach(0); }
function phatChuaTra(p, s) { return (s.phatTichLuy || 0) + soNgayTre(p.hanTra, ngayCach(0)) * TIEN_PHAT_NGAY; }
function lyDoKhongGiaHan(p) {
  if (!p || !p.sach.some(s => !s.ngayTra)) return "Phiếu không còn sách đang mượn.";
  const d = timDocGiaTheoMa(p.maDG);
  if (!d || d.khoa || (d.hanThe && d.hanThe < ngayCach(0))) return "Thẻ độc giả phải đang hoạt động.";
  return "";
}

// Chống bấm lặp khi đang thực hiện thao tác.
let dangXuLy = false;
async function thucHien(viec) {
  if (dangXuLy) return;
  dangXuLy = true;
  try { await viec(); } catch (loi) { thongBao(loi.message); }
  finally { dangXuLy = false; }
}

function timSachTheoISBN(isbn) { return db.sach.find(s => s.isbn === isbn); }
function timDocGiaTheoMa(ma) { return db.docGia.find(d => d.ma === ma); }

// Đếm số cuốn độc giả đang giữ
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
    const data = await nghiepVu.dangNhap({
      ten: $("tenDN").value.trim(), matKhau: $("matKhau").value, vaiTro: $("vaiTro").value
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
  for (const nut of document.querySelectorAll("#menu button"))
    nut.classList.toggle("an", !nut.dataset.quyen.includes(tk.vaiTro));
  chuyenTrang("traCuu");
});

$("quenMatKhau").onclick = function () {
  thongBao("Vui lòng liên hệ thủ thư để được cấp lại mật khẩu.");
};

// Chuyển qua lại giữa form đăng nhập và form đăng ký
function hienFormDangKy(hien) {
  $("formDangKy").classList.toggle("an", !hien);
  $("formDangNhap").classList.toggle("an", hien);
  $("loiDangKy").classList.add("an");
  $("loiDangNhap").classList.add("an");
}

$("moDangKy").onclick = function () { hienFormDangKy(true); };
$("moDangNhap").onclick = function () { hienFormDangKy(false); };

// Trả về câu báo lỗi, hoặc chuỗi rỗng nếu hợp lệ
function kiemTraLienHe(sdt, email) {
  if (!/^0[0-9]{9}$/.test(sdt)) return "Số điện thoại phải có 10 số và bắt đầu bằng 0.";
  if (!/^[^ @]+@[^ @]+[.][^ @]+$/.test(email)) return "Email không hợp lệ.";
  return "";
}

$("nutDangKy").onclick = () => thucHien(async function () {
  const ten = $("kTenDN").value.trim();
  let data;
  try {
    data = await nghiepVu.dangKy({
      hoTen: $("kHoTen").value.trim(), sdt: $("kSdt").value.trim(), email: $("kEmail").value.trim(),
      ten, matKhau: $("kMatKhau").value, nhapLai: $("kNhapLai").value
    });
  } catch (loi) {
    $("loiDangKy").textContent = loi.message;
    $("loiDangKy").classList.remove("an");
    return;
  }
  thongBao("Đăng ký thành công. Mã thẻ của bạn là " + data.maDG + (loiLuuPhu ? "\nHạn thẻ chỉ hiển thị trong phiên này do không lưu được bộ nhớ trình duyệt." : ""));
  xoaO(["kHoTen", "kSdt", "kEmail", "kTenDN", "kMatKhau", "kNhapLai"]);
  hienFormDangKy(false); $("tenDN").value = ten; $("vaiTro").value = "docgia";
});

$("nutDangXuat").onclick = () => thucHien(async function () {
  // Backend không có API logout/session; đăng xuất ở frontend.
  nguoiDung = null;
  db = { sach:[], docGia:[], phieu:[], dangKy:{} };
  phieuDangTra = null; sachChon = []; maDGDangChon = ""; xoaFormSach(); xoaFormDocGia();
  $("trangChinh").classList.add("an"); $("trangDangNhap").classList.remove("an");
});

// Mỗi trang có một hàm vẽ riêng
const hamVe = {
  traCuu: veTraCuu, sach: veSach, docGia: veDocGia,
  muon: veMuon, tra: veTra, lichSu: veLichSu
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
  nut.onclick = () => thucHien(async () => { await taiDuLieu(); chuyenTrang(nut.dataset.trang); });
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
    "978-0132350884": "clean-code.jpg",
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
  $("yeuCauCuaToi").innerHTML = "<h3>Yêu cầu mượn của tôi</h3>" + cuaToi.map(isbn =>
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
    let nutDangKy = nguoiDung.vaiTro === "docgia"
      ? `<button class="nut-chinh" data-lam="dangKyMuon" data-ma="${s.isbn}">Đăng ký mượn</button>`
      : "";
    return `<div class="the-sach">${biaSach(s)}<div class="thong-tin-sach"><h3>${sachHTML(s.ten)}</h3><p>${sachHTML(s.tacGia)}</p><p>Thể loại: ${sachHTML(s.theLoai)} ${nhan}</p><button data-lam="xemChiTiet" data-ma="${s.isbn}">Xem chi tiết</button> ${nutDangKy}</div></div>`;
  }).join("");
  $("khongCoKetQua").classList.toggle("an", ketQua.length > 0);
}

function chonTheLoai(loai) { theLoaiChon = loai; veTraCuu(); }
function xemChiTiet(isbn) {
  return thucHien(async () => {
    const s = await nghiepVu.xemSach(isbn);
    thongBao(`${s.ten}\nTác giả: ${s.tacGia}\nThể loại: ${sachHTML(s.theLoai)}\nISBN: ${s.isbn}\nCòn lại: ${s.conLai}/${s.soLuong}\n\n${s.moTa || "Chưa có mô tả."}`);
    $("anhChiTiet").innerHTML = biaSach(s); $("anhChiTiet").classList.remove("an");
  });
}
function dangKyMuon(isbn) {
  return thucHien(async () => {
    await nghiepVu.dangKyMuon(isbn);
    await taiDuLieu(); veTraCuu();
    thongBao("Đăng ký thành công. Vui lòng đến quầy để thủ thư lập phiếu mượn.");
  });
}
$("tuKhoa").oninput = veTraCuu; $("nutTimSach").onclick = veTraCuu;
$("tuKhoa").onkeydown = e => { if (e.key === "Enter") veTraCuu(); };

// 5. QUẢN LÝ SÁCH (SCRUM 3)
let tabSach = "tatCa", isbnDangSua = null, anhDangChon, dangDocAnh = false, phienDocAnh = 0;
function veAnhXemTruoc() {
  const cu = isbnDangSua ? timSachTheoISBN(isbnDangSua) : null;
  const anh = anhDangChon === undefined ? cu?.hinhAnh : anhDangChon;
  $("sAnhXemTruoc").innerHTML = (anh || cu) ? biaSach({ isbn: cu?.isbn, ten: cu?.ten || $("sTen").value, hinhAnh: anh }) : "";
  $("sBoAnh").classList.toggle("an", !anh);
}
$("sAnh").onchange = function () {
  const file = this.files[0], phien = ++phienDocAnh;
  dangDocAnh = false; $("loiSach").textContent = "";
  if (!file) return;
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 1024 * 1024) {
    this.value = ""; $("loiSach").textContent = "Chọn ảnh JPG, PNG hoặc WebP tối đa 1 MB."; return;
  }
  dangDocAnh = true;
  const reader = new FileReader();
  reader.onload = () => { if (phien === phienDocAnh) { anhDangChon = reader.result; dangDocAnh = false; veAnhXemTruoc(); } };
  reader.onerror = () => { if (phien === phienDocAnh) { dangDocAnh = false; $("sAnh").value = ""; $("loiSach").textContent = "Không đọc được ảnh."; } };
  reader.readAsDataURL(file);
};
$("sBoAnh").onclick = () => { ++phienDocAnh; dangDocAnh = false; anhDangChon = null; $("sAnh").value = ""; veAnhXemTruoc(); };

function veSach() {
  const dangMuon = db.sach.filter(s => s.conLai < s.soLuong);
  const hetSach = db.sach.filter(s => s.conLai === 0);
  const cacTab = [["tatCa", "Tất cả sách", db.sach], ["dangMuon", "Đang cho mượn", dangMuon], ["hetSach", "Hết sách", hetSach]];
  $("tabSach").innerHTML = cacTab.map(([ma, ten, ds]) => `<button class="${ma === tabSach ? "dang-chon" : ""}" data-lam="chonTabSach" data-ma="${ma}">${ten} (${ds.length})</button>`).join("");
  const danhSach = cacTab.find(t => t[0] === tabSach)[2].filter(s => coChua(s.ten + " " + s.isbn + " " + s.tacGia, $("timSach").value));
  $("bangSach").innerHTML = danhSach.map(s => `<tr><td>${s.isbn}</td><td>${sachHTML(s.ten)}</td><td>${sachHTML(s.tacGia)}</td><td>${sachHTML(s.theLoai)}</td><td>${s.soLuong}</td><td>${s.conLai}</td><td><button data-lam="suaSach" data-ma="${s.isbn}">Sửa</button></td></tr>`).join("");
}
function chonTabSach(ma) { tabSach = ma; veSach(); }
function suaSach(isbn) {
  const s = timSachTheoISBN(isbn); xoaFormSach(); isbnDangSua = isbn;
  $("tieuDeFormSach").textContent = "Sửa thông tin sách"; $("sIsbn").value = s.isbn; $("sIsbn").disabled = true;
  $("sTen").value = s.ten; $("sTacGia").value = s.tacGia; $("sTheLoai").value = s.theLoai;
  $("sSoLuong").value = s.soLuong; $("sMoTa").value = s.moTa || ""; veAnhXemTruoc();
}
function xoaFormSach() {
  ++phienDocAnh; dangDocAnh = false; anhDangChon = undefined;
  $("sAnh").value = ""; $("sAnhXemTruoc").innerHTML = ""; $("sBoAnh").classList.add("an");
  xoaO(["sIsbn", "sTen", "sTacGia", "sSoLuong", "sMoTa"]);
  $("sTheLoai").selectedIndex = 0; isbnDangSua = null;
  $("tieuDeFormSach").textContent = "Thêm sách mới"; $("sIsbn").disabled = false;
  $("sIsbn").classList.remove("sai"); $("sSoLuong").classList.remove("sai"); $("loiSach").textContent = "";
}
$("nutLuuSach").onclick = () => thucHien(async function () {
  const isbn = $("sIsbn").value.trim(), ten = $("sTen").value.trim(), tacGia = $("sTacGia").value.trim(), soLuong = Number($("sSoLuong").value);
  const sachCu = isbnDangSua ? timSachTheoISBN(isbnDangSua) : null;
  const dangChoMuon = sachCu ? sachCu.soLuong - sachCu.conLai : 0;
  let loiIsbn = "", loiSL = "", loiKhac = "";
  if (!/^[0-9-]+$/.test(isbn)) loiIsbn = "ISBN chỉ gồm số và dấu gạch ngang."; else if (!sachCu && timSachTheoISBN(isbn)) loiIsbn = "ISBN đã tồn tại.";
  if ($("sSoLuong").value === "" || !Number.isInteger(soLuong)) loiSL = "Số lượng phải là số nguyên.";
  else if (soLuong < 0) loiSL = "Số lượng không được âm.";
  else if (!sachCu && soLuong === 0) loiSL = "Sách mới cần số lượng từ 1 trở lên.";
  else if (soLuong < dangChoMuon) loiSL = `Đang cho mượn ${dangChoMuon} cuốn, số lượng không được nhỏ hơn.`;
  if (!ten || !tacGia) loiKhac = "Vui lòng nhập tên sách và tác giả.";
  $("sIsbn").classList.toggle("sai", loiIsbn !== ""); $("sSoLuong").classList.toggle("sai", loiSL !== "");
  $("loiSach").textContent = [loiIsbn, loiSL, loiKhac].join(" ").trim();
  if (loiIsbn || loiSL || loiKhac) return;
  if (dangDocAnh) { $("loiSach").textContent = "Đang đọc ảnh, vui lòng thử lại."; return; }
  const thongTin = { isbn, ten, tacGia, theLoai: $("sTheLoai").value, soLuong, moTa: $("sMoTa").value.trim() };
  if (anhDangChon !== undefined) thongTin.hinhAnh = anhDangChon;
  try { await nghiepVu.luuSach(isbnDangSua, thongTin); } catch (loi) { $("loiSach").textContent = loi.message; return; }
  await taiDuLieu(); xoaFormSach(); veSach();
  thongBao("Đã lưu thông tin sách qua API. " + (loiLuuPhu ? "Bộ nhớ trình duyệt không lưu được ảnh/mô tả; chỉ hiển thị trong phiên hiện tại." : "Ảnh và mô tả chỉ lưu tại trình duyệt (backend nhóm chưa hỗ trợ)."));
});
$("huySach").onclick = xoaFormSach; $("timSach").oninput = veSach;

// 6. QUẢN LÝ ĐỘC GIẢ (SCRUM 4)
function trangThaiThe(d) {
  if (d.khoa) return "Đã khóa";
  if (d.hanThe && d.hanThe < ngayCach(0)) return "Hết hạn";
  return "Hoạt động";
}
function veDocGia() {
  const mau = { "Hoạt động": "xanh", "Đã khóa": "do", "Hết hạn": "vang" };
  const loc = $("locDocGia").value;
  const danhSach = db.docGia.filter(d => (loc === "" || trangThaiThe(d) === loc) && coChua(d.ma + " " + d.ten + " " + d.sdt, $("timDocGia").value));
  $("bangDocGia").innerHTML = danhSach.map(d => `<tr><td>${d.ma}</td><td>${sachHTML(d.ten)}</td><td>${d.sdt}</td><td>${sachHTML(d.email)}</td><td>${hienNgay(d.hanThe)}</td><td><span class="nhan ${mau[trangThaiThe(d)]}">${trangThaiThe(d)}</span></td><td><button data-lam="suaDocGia" data-ma="${d.ma}">Sửa</button> <button data-lam="doiKhoaThe" data-ma="${d.ma}">${d.khoa ? "Mở khóa" : "Khóa thẻ"}</button></td></tr>`).join("");
}
function doiKhoaThe(ma) {
  const d = timDocGiaTheoMa(ma);
  const cauHoi = d.khoa ? `Mở khóa thẻ của ${d.ten} (${ma})?` : `Bạn có chắc chắn muốn khóa thẻ của ${d.ten} (${ma})?\nSau khi khóa, độc giả không thể mượn sách cho đến khi được mở lại.`;
  hoiXacNhan(cauHoi, () => thucHien(async () => { await nghiepVu.khoaThe(ma, !d.khoa); await taiDuLieu(); veDocGia(); }));
}
let maDangSuaDocGia = null;
function xoaFormDocGia() {
  maDangSuaDocGia = null; xoaO(["dTen", "dSdt", "dEmail"]);
  $("tieuDeDocGia").textContent = "Thêm độc giả mới"; $("nutThemDocGia").textContent = "Thêm";
  $("huyDocGia").classList.add("an"); $("loiDocGia").textContent = "";
}
function suaDocGia(ma) {
  const d = timDocGiaTheoMa(ma); $("themDocGia").open = true; maDangSuaDocGia = ma;
  $("dTen").value = d.ten; $("dSdt").value = d.sdt; $("dEmail").value = d.email;
  $("tieuDeDocGia").textContent = "Sửa thông tin " + ma; $("nutThemDocGia").textContent = "Lưu";
  $("huyDocGia").classList.remove("an"); $("dTen").focus();
}
$("huyDocGia").onclick = xoaFormDocGia;
$("nutThemDocGia").onclick = () => thucHien(async function () {
  let d; const sua = maDangSuaDocGia;
  try { d = await nghiepVu.luuDocGia(sua, { ten: $("dTen").value.trim(), sdt: $("dSdt").value.trim(), email: $("dEmail").value.trim() }); }
  catch (loi) { $("loiDocGia").textContent = loi.message; return; }
  await taiDuLieu(); xoaFormDocGia(); veDocGia();
  thongBao((sua ? "Đã sửa thông tin " + d.ma : "Đã thêm độc giả " + d.ma + ". Có thể lập phiếu mượn ngay.") + (loiLuuPhu ? "\nKhông lưu được email/hạn thẻ vào bộ nhớ trình duyệt; chỉ hiển thị trong phiên hiện tại." : "\nEmail và hạn thẻ lưu tại trình duyệt; backend nhóm chưa hỗ trợ các trường này."));
});
$("timDocGia").oninput = veDocGia; $("locDocGia").onchange = veDocGia;

// 7. LẬP PHIẾU MƯỢN (SCRUM 5)
let sachChon = [], maDGDangChon = "";
function kiemTraMuon(maDG, dsISBN) {
  const loi = [];
  const dg = timDocGiaTheoMa(maDG);
  if (!dg) return ["Vui lòng chọn độc giả hợp lệ."];

  const dangMuon = demDangMuon(maDG), tong = dangMuon + dsISBN.length;
  if (dangMuon >= SO_SACH_TOI_DA) {
    loi.push(`BR01: Vượt hạn mức mượn sách. Độc giả đã mượn ${dangMuon}/${SO_SACH_TOI_DA} cuốn, không được mượn thêm.`);
  } else if (tong > SO_SACH_TOI_DA) {
    loi.push(`BR01: Vượt hạn mức mượn sách. Tổng số sách sẽ là ${tong} cuốn, tối đa ${SO_SACH_TOI_DA} cuốn.`);
  }
  const trangThai = trangThaiThe(dg);
  if (trangThai === "Đã khóa") loi.push("BR03: Thẻ độc giả bị khóa, không được mượn sách.");
  if (trangThai === "Hết hạn") loi.push("BR03: Thẻ độc giả đã hết hạn, không được mượn sách.");

  // Chỉ chặn phiếu đã qua hạn mà vẫn còn sách chưa trả.
  // Sau khi gia hạn hợp lệ, dùng hạn trả mới để kiểm tra.
  const coQuaHan = db.phieu.some(p => p.maDG === maDG && p.hanTra < ngayCach(0) && p.sach.some(s => !s.ngayTra));
  if (coQuaHan) loi.push("BR03: Độc giả có phiếu mượn quá hạn chưa trả hoặc chưa gia hạn. Không được mượn thêm sách.");
  for (const isbn of dsISBN) {
    const s = timSachTheoISBN(isbn);
    if (!s) loi.push(`Không tìm thấy sách có ISBN ${isbn}.`);
    else if (s.conLai <= 0) loi.push(`BR05: Hết sách – "${s.ten}" (số lượng tồn kho bằng 0), không thể mượn.`);
  }
  return loi;
}

// Hiện cảnh báo ngay trên màn hình; khi thực hiện giao dịch lỗi, hiện thêm hộp thoại.
function hienLoiMuon(dsLoi, moHopThoai = false) {
  const noiDung = dsLoi.join("\n");
  $("mLoi").textContent = noiDung;
  if (moHopThoai && noiDung) thongBao(noiDung);
}
function taoMaPhieu() {
  // Backend đánh số PM-1, PM-2...; mã cuối cùng do server xác nhận.
  return "PM-" + (db.phieu.length+1);
}
function veMuon() {
  veChoMuon();
  const maCu = db.docGia.some(d => d.ma === $("mDocGia").value) ? $("mDocGia").value : db.docGia[0].ma;
  $("mDocGia").innerHTML = db.docGia.map(d => `<option value="${d.ma}">${d.ma} - ${sachHTML(d.ten)} (${trangThaiThe(d)})</option>`).join("");
  $("mDocGia").value = maCu;
  $("mSach").innerHTML = db.sach.map(s => `<option value="${s.isbn}">${sachHTML(s.ten)} (còn ${s.conLai})</option>`).join("");
  $("mMaPhieu").value = taoMaPhieu();
  $("mNgayMuon").textContent = hienNgay(ngayCach(0));
  $("mHanTra").textContent = hienNgay(ngayCach(SO_NGAY_MUON));
  chonDocGiaMuon();
}

function veChoMuon() {
  const dsMa = Object.keys(db.dangKy || {});
  const hang = [];
  for (const maDG of dsMa) {
    const dsISBN = db.dangKy[maDG] || [];
    if (dsISBN.length === 0) continue;
    const dg = timDocGiaTheoMa(maDG);
    const tenDG = dg ? `${dg.ma} - ${sachHTML(dg.ten)}` : sachHTML(maDG);
    const ttThe = dg ? trangThaiThe(dg) : "Không rõ";
    const mauThe = ttThe === "Hoạt động" ? "xanh" : (ttThe === "Đã khóa" ? "do" : "vang");
    const dsSach = dsISBN.map(isbn => {
      const s = timSachTheoISBN(isbn);
      return s ? `${sachHTML(s.ten)} (còn ${s.conLai})` : sachHTML(isbn);
    }).join(", ");
    hang.push(`<tr><td>${tenDG}</td><td>${dsSach}</td><td><span class="nhan ${mauThe}">${ttThe}</span></td><td><button class="nut-chinh" data-lam="lapTuYeuCau" data-ma="${maDG}">Lập phiếu</button> <button data-lam="huyYeuCau" data-ma="${maDG}">Hủy</button></td></tr>`);
  }
  $("bangChoMuon").innerHTML = hang.length ? hang.join("") : `<tr><td colspan="4">Không có yêu cầu mượn nào đang chờ xử lý.</td></tr>`;
}

function chonDocGiaMuon() {
  maDGDangChon = $("mDocGia").value;
  const dg = timDocGiaTheoMa(maDGDangChon);
  if (!dg) { $("mThongTinThe").textContent = ""; return; }
  const dangMuon = demDangMuon(dg.ma);
  $("mThongTinThe").textContent = `Trạng thái thẻ: ${trangThaiThe(dg)} | Hạn thẻ: ${hienNgay(dg.hanThe)} | Đang mượn: ${dangMuon}/${SO_SACH_TOI_DA} cuốn`;
  veBangMuon();
}

function veBangMuon() {
  $("bangMuon").innerHTML = sachChon.map((isbn, i) => {
    const s = timSachTheoISBN(isbn);
    const ten = s ? sachHTML(s.ten) : sachHTML(isbn);
    const tt = s && s.conLai > 0 ? "Còn sách" : "Hết sách";
    return `<tr><td>${i + 1}</td><td>${ten}</td><td>${sachHTML(isbn)}</td><td>${tt}</td><td><button type="button" data-lam="xoaSachMuon" data-ma="${isbn}">Xóa</button></td></tr>`;
  }).join("");
  hienLoiMuon(kiemTraMuon($("mDocGia").value, sachChon));
}

$("mDocGia").onchange = function () {
  chonDocGiaMuon();
};
$("nutThemSach").onclick = function () {
  const isbn = $("mSach").value;
  if (!isbn) return;
  const duKien = [...sachChon, isbn];
  const loi = kiemTraMuon($("mDocGia").value, duKien);
  if (sachChon.includes(isbn)) loi.push("Sách này đã có trong phiếu.");
  // Không thêm sách vào phiếu nháp nếu vi phạm quy tắc mượn.
  if (loi.length) { hienLoiMuon(loi, true); return; }
  sachChon.push(isbn);
  veBangMuon();
};
$("nutHuyPhieu").onclick = function () { sachChon = []; $("mLoi").textContent = ""; veBangMuon(); };
$("nutTaoPhieu").onclick = () => thucHien(async function () {
  try {
    // Kiểm tra lại dữ liệu mới nhất, kể cả phiếu lập từ yêu cầu đăng ký.
    await taiDuLieu();
    const loi = kiemTraMuon($("mDocGia").value, sachChon);
    if (loi.length) { hienLoiMuon(loi, true); return; }
    const p = await nghiepVu.lapPhieu($("mDocGia").value, sachChon);
    await taiDuLieu(); sachChon = []; veMuon();
    thongBao("Đã lập phiếu mượn " + p.ma + ".");
  } catch (loi) { hienLoiMuon([loi.message], true); }
});

// 8. TRẢ SÁCH (SCRUM 6)
let phieuDangTra = null;

function veTra() {
  $("tKetQua").innerHTML = "";
  if (!phieuDangTra) { $("tChiTiet").classList.add("an"); return; }
  const p = db.phieu.find(item => item.ma === phieuDangTra);
  if (!p) { phieuDangTra = null; $("tChiTiet").classList.add("an"); return; }
  phieuDangTra = p.ma;
  const dg = timDocGiaTheoMa(p.maDG);
  $("tChiTiet").classList.remove("an");
  $("tTieuDe").textContent = `Phiếu ${p.ma} - ${dg ? sachHTML(dg.ten) : p.maDG} (${p.maDG})`;
  const ngayTraThucTe = p.sach.map(s => s.ngayTra).filter(Boolean).sort().pop() || "";

$("tThongTin").innerHTML = `
  Ngày mượn: <b>${hienNgay(p.ngayMuon)}</b> |
  Hạn trả: <b>${hienNgay(p.hanTra)}</b> |
  Ngày trả thực tế: <b>${hienNgay(ngayTraThucTe)}</b>
`;

  const lyDoGH = lyDoKhongGiaHan(p);
  $("nutGiaHanTra").disabled = Boolean(lyDoGH);
  $("ghTraGhiChu").textContent = lyDoGH;

  $("bangTra").innerHTML = p.sach.map(s => {
    const b = timSachTheoISBN(s.isbn);
    const ten = b ? sachHTML(b.ten) : sachHTML(s.isbn);
    const daTra = Boolean(s.ngayTra);
    const tre = daTra ? soNgayTre(p.hanTra, s.ngayTra) : soNgayTre(p.hanTra, ngayCach(0));
    const phat = daTra ? (s.phat || 0) : phatChuaTra(p, s);
    return `<tr><td><input type="checkbox" class="chon-tra" value="${s.isbn}" ${daTra ? "disabled" : ""}></td><td>${sachHTML(s.isbn)}</td><td>${ten}</td><td>${daTra ? "Đã trả (" + hienNgay(s.ngayTra) + ")" : "Đang mượn"}</td><td>${tre}</td><td>${hienTien(phat)}</td></tr>`;
  }).join("");
  capNhatTienPhatTra();
}

function capNhatTienPhatTra() {
  if (!phieuDangTra) return;
  const p = db.phieu.find(item => item.ma === phieuDangTra);
  if (!p) return;
  const chon = [...document.querySelectorAll("#bangTra .chon-tra:checked")].map(cb => cb.value);
  let tong = 0;
  for (const isbn of chon) {
    const dong = p.sach.find(s => s.isbn === isbn && !s.ngayTra);
    if (dong) tong += phatChuaTra(p, dong);
  }
  $("tTienPhat").textContent = "Tổng tiền phạt dự kiến: " + hienTien(tong);
  $("tDongDaThu").classList.toggle("an", tong === 0);
  if (tong === 0) $("tDaThu").checked = false;
}

$("nutTimPhieu").onclick = function () {
  const tuKhoa = $("tMa").value.trim().toLowerCase();
  const ds = db.phieu.filter(p => p.ma.toLowerCase().includes(tuKhoa) || p.maDG.toLowerCase().includes(tuKhoa));
  $("tKetQua").innerHTML = ds.map(p => `<button type="button" data-lam="chonPhieuTra" data-ma="${p.ma}">${p.ma} (${p.maDG})</button>`).join("");
  if (ds.length === 1) { phieuDangTra = ds[0].ma; veTra(); }
};
$("tChonTatCa").onchange = function () {
  const checked = this.checked;
  for (const cb of document.querySelectorAll("#bangTra .chon-tra:not(:disabled)")) cb.checked = checked;
  capNhatTienPhatTra();
};
$("bangTra").onchange = capNhatTienPhatTra;
$("nutXacNhanTra").onclick = () => thucHien(async function () {
  if (!phieuDangTra) return;
  const dsISBN = [...document.querySelectorAll("#bangTra .chon-tra:checked")].map(cb => cb.value);
  try { await nghiepVu.traSach(phieuDangTra, { dsISBN, daThu: $("tDaThu").checked, tinhTrang: $("tTinhTrang").value }); } catch(e) { veTra(); throw e; }
  await taiDuLieu(); veTra();
  thongBao("Đã cập nhật trả sách thành công.");
});
$("nutHuyTra").onclick = function () { phieuDangTra = null; veTra(); };

// Gia hạn trả sách
$("nutGiaHanTra").onclick = function () {
  if (!phieuDangTra) return;
  const p = db.phieu.find(item => item.ma === phieuDangTra);
  if (!p) return;
  $("ghTraLoi").textContent = "";
  $("ghTraThongTin").textContent = `Phiếu ${p.ma} - Hạn hiện tại: ${hienNgay(p.hanTra)}`;
  $("ghTraSoNgay").value = 7;
  $("ghTraNgayMoi").value = congNgayTra(mocGiaHan(p), 7);
  $("hopGiaHanTra").classList.remove("an");
};
$("ghTraSoNgay").oninput = function () {
  if (!phieuDangTra) return;
  const p = db.phieu.find(item => item.ma === phieuDangTra);
  const soNgay = Number(this.value);
  if (p && Number.isInteger(soNgay) && soNgay >= 1) $("ghTraNgayMoi").value = congNgayTra(mocGiaHan(p), soNgay);
};
$("ghTraHuy").onclick = function () { $("hopGiaHanTra").classList.add("an"); };
$("formGiaHanTra").onsubmit = (e) => {
  e.preventDefault();
  if (!phieuDangTra) return;
  thucHien(async function () {
    try {
      const soNgay = Number($("ghTraSoNgay").value);
      await nghiepVu.giaHanTra(phieuDangTra, soNgay);
      await taiDuLieu(); $("hopGiaHanTra").classList.add("an"); veTra();
      thongBao("Đã gia hạn trả sách thành công.");
    } catch (loi) { $("ghTraLoi").textContent = loi.message; }
  });
};

// 9. LỊCH SỬ MƯỢN / TRẢ (SCRUM 7)
function veLichSu() {
  const namTap = new Set(db.phieu.map(p => String(p.ngayMuon || "").slice(0, 4)).filter(Boolean));
  const namCu = $("locNam").value;
  $("locNam").innerHTML = `<option value="">Mọi năm</option>` + [...namTap].sort().reverse().map(n => `<option value="${n}">${n}</option>`).join("");
  if (namCu) $("locNam").value = namCu;

  const tuKhoa = $("timLichSu").value.trim().toLowerCase();
  const namLoc = $("locNam").value;
  const ttLoc = $("locTrangThai").value;

  const dsPhieu = db.phieu.filter(p => {
    if (nguoiDung?.vaiTro === "docgia" && p.maDG !== nguoiDung.maDG) return false;
    if (namLoc && !String(p.ngayMuon || "").startsWith(namLoc)) return false;
    const tenSach = p.sach.map(s => timSachTheoISBN(s.isbn)?.ten || s.isbn).join(" ").toLowerCase();
    if (tuKhoa && !p.ma.toLowerCase().includes(tuKhoa) && !tenSach.includes(tuKhoa)) return false;
    const conMuon = p.sach.some(s => !s.ngayTra);
    const quaHan = conMuon && p.hanTra < ngayCach(0);
    const tongPhat = p.sach.reduce((t, s) => t + (s.phat || 0), 0);
    let tt = "Đã trả đúng hạn";
    if (quaHan) tt = "Quá hạn";
    else if (conMuon) tt = "Đang mượn";
    else if (tongPhat > 0) tt = "Đã trả - Quá hạn";
    return !ttLoc || tt === ttLoc;
  });

  const tongPhieu = dsPhieu.length;
  const dangMuon = dsPhieu.filter(p => p.sach.some(s => !s.ngayTra)).length;
  const tongPhat = dsPhieu.reduce((sum, p) => sum + p.sach.reduce((t, s) => t + (s.phat || 0), 0), 0);
  $("thongKe").innerHTML = `<div>Tổng phiếu: <b>${tongPhieu}</b></div><div>Đang mượn: <b>${dangMuon}</b></div><div>Tổng tiền phạt: <b>${hienTien(tongPhat)}</b></div>`;

  $("bangLichSu").innerHTML = dsPhieu.map(p => {
    const dg = timDocGiaTheoMa(p.maDG);
    const conMuon = p.sach.some(s => !s.ngayTra);
    const quaHan = conMuon && p.hanTra < ngayCach(0);
    const ngayTraCuoi = p.sach.map(s => s.ngayTra).filter(Boolean).sort().pop() || "";
    const dsTen = p.sach.map(s => sachHTML(timSachTheoISBN(s.isbn)?.ten || s.isbn)).join(", ");
    const phat = p.sach.reduce((t, s) => t + (s.phat || 0), 0);
    const tt = quaHan ? "Quá hạn" : (conMuon ? "Đang mượn" : (phat > 0 ? "Đã trả - Quá hạn" : "Đã trả đúng hạn"));
    return `<tr class="${quaHan ? "qua-han" : ""}"><td>${p.ma}</td><td>${dg ? sachHTML(dg.ten) : p.maDG}</td><td>${hienNgay(p.ngayMuon)}</td><td>${hienNgay(p.hanTra)}</td><td>${ngayTraCuoi ? hienNgay(ngayTraCuoi) : "-"}</td><td>${dsTen}</td><td>${hienTien(phat)}</td><td>${tt}</td></tr>`;
  }).join("");
}

$("timLichSu").oninput = veLichSu; $("locNam").onchange = veLichSu; $("locTrangThai").onchange = veLichSu;

// 10. GẮN SỰ KIỆN CHUNG (EVENT DELEGATION) & KHỞI TẠO
document.addEventListener("click", function (e) {
  const nut = e.target.closest("button[data-lam]");
  if (!nut) return;
  const hanhDong = nut.dataset.lam;
  const ma = nut.dataset.ma || "";

  if (hanhDong === "chonTheLoai") return chonTheLoai(ma);
  if (hanhDong === "xemChiTiet") return xemChiTiet(ma);
  if (hanhDong === "dangKyMuon") return dangKyMuon(ma);
  if (hanhDong === "huyYeuCau") {
    if (ma.includes("|")) {
      const [maDG, isbn] = ma.split("|");
      return thucHien(async () => { await nghiepVu.huyYeuCau(maDG, isbn); await taiDuLieu(); veTraCuu(); });
    }
    return thucHien(async () => {
      const ds = [...(db.dangKy[ma] || [])];
      for (const isbn of ds) await nghiepVu.huyYeuCau(ma, isbn);
      await taiDuLieu(); veChoMuon();
    });
  }
  if (hanhDong === "chonTabSach") return chonTabSach(ma);
  if (hanhDong === "suaSach") return suaSach(ma);
  if (hanhDong === "suaDocGia") return suaDocGia(ma);
  if (hanhDong === "doiKhoaThe") return doiKhoaThe(ma);
  if (hanhDong === "xoaSachMuon") { sachChon = sachChon.filter(x => x !== ma); return veBangMuon(); }
  if (hanhDong === "lapTuYeuCau") {
    $("mDocGia").value = ma; chonDocGiaMuon();
    sachChon = [...(db.dangKy[ma] || [])]; return veBangMuon();
  }
  if (hanhDong === "chonPhieuTra") { phieuDangTra = ma; return veTra(); }
});

// Khôi phục tên đăng nhập / vai trò đã nhớ nếu có
const tenDaNho = docBoNho("tenDaNho");
const vaiTroDaNho = docBoNho("vaiTroDaNho");
if (tenDaNho) $("tenDN").value = tenDaNho;
if (vaiTroDaNho) $("vaiTro").value = vaiTroDaNho;
