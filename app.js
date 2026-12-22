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
  const soNgay = (new Date(ngayTra) - new Date(hanTra)) / (24 * 60 * 60 * 1000);
  return Math.max(0, Math.round(soNgay));
}

// Đổi ký tự đặc biệt để dữ liệu người dùng nhập không chạy như HTML
function sachHTML(chuoi) {
  return String(chuoi).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");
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

// 2. DỮ LIỆU (lưu trong localStorage của trình duyệt)
// Ngày trong dữ liệu mẫu tính theo hôm nay để lúc nào chạy cũng có phiếu trễ 4 ngày
const duLieuMau = {
  taiKhoan: [
    { ten: "docgia01", matKhau: "123456", vaiTro: "docgia", maDG: "DG001", hoTen: "Trần Thị Bình" },
    { ten: "thuthu01", matKhau: "123456", vaiTro: "thuthu", hoTen: "Nguyễn Văn A" }
  ],
  sach: [
    { isbn: "978-604-1", ten: "Cơ Sở Dữ Liệu Quan Hệ", tacGia: "Nguyễn Văn Ba", theLoai: "Công nghệ", soLuong: 8, conLai: 6 },
    { isbn: "978-604-2", ten: "Lịch Sử Loài Người", tacGia: "Yuval Noah Harari", theLoai: "Lịch sử", soLuong: 6, conLai: 4 },
    { isbn: "978-604-3", ten: "Clean Code", tacGia: "Robert C. Martin", theLoai: "Công nghệ", soLuong: 3, conLai: 0 },
    { isbn: "978-604-4", ten: "Nhà Giả Kim", tacGia: "Paulo Coelho", theLoai: "Văn học", soLuong: 5, conLai: 2 },
    { isbn: "978-604-5", ten: "Dế Mèn Phiêu Lưu Ký", tacGia: "Tô Hoài", theLoai: "Văn học", soLuong: 5, conLai: 3 },
    { isbn: "978-604-6", ten: "Số Đỏ", tacGia: "Vũ Trọng Phụng", theLoai: "Văn học", soLuong: 2, conLai: 1 }
  ],
  docGia: [
    { ma: "DG001", ten: "Trần Thị Bình", sdt: "0638658472", email: "binh.tt@gmail.com", hanThe: ngayCach(200), khoa: false },
    { ma: "DG002", ten: "Lê Văn Cường", sdt: "0900000002", email: "cuong.lv@gmail.com", hanThe: ngayCach(150), khoa: false },
    { ma: "DG003", ten: "Nguyễn Phương Thảo", sdt: "0900000003", email: "thao.np@gmail.com", hanThe: ngayCach(90), khoa: false },
    { ma: "DG004", ten: "Nguyễn Văn An", sdt: "0900000004", email: "an.nv@gmail.com", hanThe: ngayCach(120), khoa: true },
    { ma: "DG005", ten: "Lê Minh Châu", sdt: "0900000005", email: "chau.lm@gmail.com", hanThe: ngayCach(60), khoa: false },
    { ma: "DG006", ten: "Lê Thùy Trang", sdt: "0386938649", email: "trang.lt@gmail.com", hanThe: ngayCach(-5), khoa: false },
    { ma: "DG007", ten: "Phạm Minh Đức", sdt: "0836492618", email: "duc.pm@gmail.com", hanThe: ngayCach(30), khoa: false }
  ],
  // Mỗi cuốn trong phiếu có ngày trả riêng; ngayTra = null nghĩa là chưa trả
  phieu: [
    { ma: "PM-2026-0842", maDG: "DG001", ngayMuon: ngayCach(-18), hanTra: ngayCach(-4), sach: [
      { isbn: "978-604-3", ngayTra: null, phat: 0 },
      { isbn: "978-604-4", ngayTra: null, phat: 0 },
      { isbn: "978-604-1", ngayTra: null, phat: 0 } ] },
    { ma: "PM-2026-0453", maDG: "DG001", ngayMuon: ngayCach(-50), hanTra: ngayCach(-36), sach: [
      { isbn: "978-604-6", ngayTra: ngayCach(-37), phat: 0 } ] },
    { ma: "PM-2026-0335", maDG: "DG001", ngayMuon: ngayCach(-90), hanTra: ngayCach(-76), sach: [
      { isbn: "978-604-5", ngayTra: ngayCach(-73), phat: 15000 } ] }
  ],
  // Sách độc giả đã đăng ký, chờ thủ thư lập phiếu. Ví dụ: { DG001: ["978-604-2"] }
  dangKy: {}
};

// Một số trình duyệt / khung xem trước chặn localStorage, nên phải dùng try...catch
function docBoNho(khoa) {
  try { return localStorage.getItem(khoa); }
  catch (loi) { return null; }
}

function ghiBoNho(khoa, giaTri) {
  try { localStorage.setItem(khoa, giaTri); }
  catch (loi) { console.log("Trình duyệt chặn localStorage, dữ liệu sẽ mất khi tải lại trang."); }
}

let db = duLieuMau;
try { db = JSON.parse(docBoNho("thuVien")) || duLieuMau; } catch (loi) { /* Dùng dữ liệu mẫu nếu bộ nhớ lỗi. */ }
let nguoiDung = null;

function luu() {
  ghiBoNho("thuVien", JSON.stringify(db));
}

function timSachTheoISBN(isbn) {
  return db.sach.find(s => s.isbn === isbn);
}

function timDocGiaTheoMa(ma) {
  return db.docGia.find(d => d.ma === ma);
}

// Đếm số cuốn độc giả đang giữ
function demDangMuon(maDG) {
  let dem = 0;
  for (const p of db.phieu) {
    if (p.maDG === maDG) dem += p.sach.filter(s => !s.ngayTra).length;
  }
  return dem;
}

// 3. ĐĂNG NHẬP, ĐĂNG KÝ, ĐĂNG XUẤT, CHUYỂN TRANG (SCRUM 1)
$("nutDangNhap").onclick = function () {
  const tk = db.taiKhoan.find(t =>
    t.ten === $("tenDN").value.trim() &&
    t.matKhau === $("matKhau").value);

  let loi = "";
  if (!tk) loi = "Sai mật khẩu hoặc tên đăng nhập";
  else if (tk.vaiTro !== $("vaiTro").value) loi = "Bạn chọn sai vai trò, hãy đổi ở ô bên dưới.";
  $("loiDangNhap").textContent = loi;
  $("loiDangNhap").classList.toggle("an", loi === "");
  if (loi) return;

  // Chỉ ghi nhớ tên đăng nhập, không lưu mật khẩu
  if ($("ghiNho").checked) ghiBoNho("tenDaNho", tk.ten);
  else ghiBoNho("tenDaNho", "");

  nguoiDung = tk;
  $("matKhau").value = "";
  $("trangDangNhap").classList.add("an");
  $("trangChinh").classList.remove("an");
  $("tenNguoiDung").textContent = (tk.vaiTro === "thuthu" ? "Thủ thư: " : "Độc giả: ") + tk.hoTen;

  // Ẩn các mục menu mà vai trò này không được dùng
  for (const nut of document.querySelectorAll("#menu button")) {
    nut.classList.toggle("an", !nut.dataset.quyen.includes(tk.vaiTro));
  }
  chuyenTrang("traCuu");
};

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

$("moDangKy").onclick = function () {
  hienFormDangKy(true);
};

$("moDangNhap").onclick = function () {
  hienFormDangKy(false);
};

// Trả về câu báo lỗi, hoặc chuỗi rỗng nếu hợp lệ
function kiemTraLienHe(sdt, email) {
  if (!/^0[0-9]{9}$/.test(sdt)) return "Số điện thoại phải có 10 số và bắt đầu bằng 0.";
  if (!/^[^ @]+@[^ @]+[.][^ @]+$/.test(email)) return "Email không hợp lệ.";
  return "";
}

// Thêm thẻ độc giả hạn 1 năm, trả về mã thẻ mới
function taoTheDocGia(ten, sdt, email) {
  const soMoi = Math.max(0, ...db.docGia.map(d => Number(d.ma.slice(2)))) + 1;
  const maDG = "DG" + String(soMoi).padStart(3, "0");
  db.docGia.push({ ma: maDG, ten: ten, sdt: sdt, email: email, hanThe: ngayCach(365), khoa: false });
  return maDG;
}

$("nutDangKy").onclick = function () {
  const hoTen = $("kHoTen").value.trim();
  const sdt = $("kSdt").value.trim();
  const email = $("kEmail").value.trim();
  const ten = $("kTenDN").value.trim();
  const matKhau = $("kMatKhau").value;

  let loi = "";
  if (!hoTen || !sdt || !email || !ten || !matKhau) loi = "Vui lòng nhập đầy đủ thông tin.";
  else if (kiemTraLienHe(sdt, email)) loi = kiemTraLienHe(sdt, email);
  else if (db.taiKhoan.some(t => t.ten.toLowerCase() === ten.toLowerCase())) loi = "Tên đăng nhập đã tồn tại.";
  else if (matKhau.length < 6) loi = "Mật khẩu phải có ít nhất 6 ký tự.";
  else if (matKhau !== $("kNhapLai").value) loi = "Mật khẩu nhập lại không khớp.";

  $("loiDangKy").textContent = loi;
  $("loiDangKy").classList.toggle("an", loi === "");
  if (loi) return;

  // Tạo thẻ độc giả mới và tài khoản gắn với thẻ đó
  const maDG = taoTheDocGia(hoTen, sdt, email);
  db.taiKhoan.push({ ten: ten, matKhau: matKhau, vaiTro: "docgia", maDG: maDG, hoTen: hoTen });
  luu();

  thongBao("Đăng ký thành công. Mã thẻ của bạn là " + maDG);
  xoaO(["kHoTen", "kSdt", "kEmail", "kTenDN", "kMatKhau", "kNhapLai"]);
  hienFormDangKy(false);
  $("tenDN").value = ten; // điền sẵn để đăng nhập
  $("vaiTro").value = "docgia";
};

$("nutDangXuat").onclick = function () {
  nguoiDung = null;
  phieuDangTra = null;
  $("trangChinh").classList.add("an");
  $("trangDangNhap").classList.remove("an");
};

// Mỗi trang có một hàm vẽ riêng
const hamVe = {
  traCuu: veTraCuu, sach: veSach, docGia: veDocGia,
  muon: veMuon, tra: veTra, lichSu: veLichSu
};

function chuyenTrang(ten) {
  for (const sec of document.querySelectorAll("main section")) {
    sec.classList.toggle("an", sec.id !== ten);
  }
  for (const nut of document.querySelectorAll("#menu button")) {
    nut.classList.toggle("dang-chon", nut.dataset.trang === ten);
  }
  hamVe[ten]();
}

for (const nut of document.querySelectorAll("#menu button")) {
  nut.onclick = () => chuyenTrang(nut.dataset.trang);
}

// 4. TRA CỨU SÁCH (SCRUM 2)
let theLoaiChon = "Tất cả";

function veTraCuu() {
  const cacLoai = ["Tất cả", "Văn học", "Công nghệ", "Khoa học", "Lịch sử"];
  $("locTheLoai").innerHTML = cacLoai.map(loai =>
    `<button class="${loai === theLoaiChon ? "dang-chon" : ""}" data-lam="chonTheLoai" data-ma="${loai}">${loai}</button>`
  ).join("");

  const ketQua = db.sach.filter(s =>
    (theLoaiChon === "Tất cả" || s.theLoai === theLoaiChon) &&
    coChua(s.ten + " " + s.tacGia + " " + s.theLoai + " " + s.isbn, $("tuKhoa").value));

  $("dsTraCuu").innerHTML = ketQua.map(s => {
    let nhan = `<span class="nhan xanh">Còn ${s.conLai} cuốn</span>`;
    if (s.conLai === 1) nhan = `<span class="nhan vang">Còn 1 cuốn</span>`;
    if (s.conLai === 0) nhan = `<span class="nhan do">Hết sách</span>`;

    // Chỉ độc giả mới có nút đăng ký mượn
    let nutDangKy = "";
    if (nguoiDung.vaiTro === "docgia") {
      nutDangKy = `<button class="nut-chinh" ${s.conLai === 0 ? "disabled" : ""} data-lam="dangKyMuon" data-ma="${s.isbn}">Đăng ký mượn</button>`;
    }
    return `<div class="the-sach">
      <h3>${sachHTML(s.ten)}</h3>
      <p>${sachHTML(s.tacGia)}</p>
      <p>Thể loại: ${s.theLoai} ${nhan}</p>
      <button data-lam="xemChiTiet" data-ma="${s.isbn}">Xem chi tiết</button> ${nutDangKy}
    </div>`;
  }).join("");

  $("khongCoKetQua").classList.toggle("an", ketQua.length > 0);
}

function chonTheLoai(loai) {
  theLoaiChon = loai;
  veTraCuu();
}

function xemChiTiet(isbn) {
  const s = timSachTheoISBN(isbn);
  thongBao(`${s.ten}\nTác giả: ${s.tacGia}\nThể loại: ${s.theLoai}\nISBN: ${s.isbn}\nCòn lại: ${s.conLai}/${s.soLuong}`);
}

function dangKyMuon(isbn) {
  const ma = nguoiDung.maDG;
  const ds = db.dangKy[ma] || [];
  if (ds.includes(isbn)) return thongBao("Bạn đã đăng ký cuốn này rồi.");

  const loi = kiemTraMuon(ma, [...ds, isbn]);
  if (loi.length > 0) return thongBao(loi.join("\n"));

  db.dangKy[ma] = [...ds, isbn];
  luu();
  thongBao("Đăng ký thành công. Vui lòng đến quầy để thủ thư lập phiếu mượn.");
}

$("tuKhoa").oninput = veTraCuu;

// 5. QUẢN LÝ SÁCH (SCRUM 3)
let tabSach = "tatCa";
let isbnDangSua = null; // null = đang thêm mới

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
  $("sIsbn").disabled = true; // không cho đổi mã sách
  $("sTen").value = s.ten;
  $("sTacGia").value = s.tacGia;
  $("sTheLoai").value = s.theLoai;
  $("sSoLuong").value = s.soLuong;
}

function xoaFormSach() {
  xoaO(["sIsbn", "sTen", "sTacGia", "sSoLuong"]);
  $("sTheLoai").selectedIndex = 0;
  isbnDangSua = null;
  $("tieuDeFormSach").textContent = "Thêm sách mới";
  $("sIsbn").disabled = false;
  $("sIsbn").classList.remove("sai");
  $("sSoLuong").classList.remove("sai");
  $("loiSach").textContent = "";
}

$("nutLuuSach").onclick = function () {
  const isbn = $("sIsbn").value.trim();
  const ten = $("sTen").value.trim();
  const tacGia = $("sTacGia").value.trim();
  const soLuong = Number($("sSoLuong").value);
  const sachCu = isbnDangSua ? timSachTheoISBN(isbnDangSua) : null;
  const dangChoMuon = sachCu ? sachCu.soLuong - sachCu.conLai : 0;

  // Kiểm tra dữ liệu nhập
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

  const thongTin = { isbn, ten, tacGia, theLoai: $("sTheLoai").value, soLuong, conLai: soLuong - dangChoMuon };
  if (sachCu) Object.assign(sachCu, thongTin); // cập nhật sách cũ
  else db.sach.push(thongTin);                 // thêm sách mới
  luu();
  xoaFormSach();
  veSach();
};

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
    coChua(d.ma + " " + d.ten + " " + d.sdt, $("timDocGia").value));

  $("bangDocGia").innerHTML = danhSach.map(d => `<tr>
    <td>${d.ma}</td><td>${sachHTML(d.ten)}</td><td>${d.sdt}</td><td>${sachHTML(d.email)}</td><td>${hienNgay(d.hanThe)}</td>
    <td><span class="nhan ${mau[trangThaiThe(d)]}">${trangThaiThe(d)}</span></td>
    <td><button data-lam="doiKhoaThe" data-ma="${d.ma}">${d.khoa ? "Mở khóa" : "Khóa thẻ"}</button></td>
  </tr>`).join("");
}

function doiKhoaThe(ma) {
  const d = timDocGiaTheoMa(ma);
  const cauHoi = d.khoa
    ? `Mở khóa thẻ của ${d.ten} (${ma})?`
    :` Bạn có chắc chắn muốn khóa thẻ của ${d.ten} (${ma})?\nSau khi khóa, độc giả không thể mượn sách cho đến khi được mở lại.`;
  hoiXacNhan(cauHoi, function () {
    d.khoa = !d.khoa;
    luu();
    veDocGia();
  });
}

// Thủ thư thêm độc giả tại quầy (chưa có tài khoản đăng nhập)
$("nutThemDocGia").onclick = function () {
  const ten = $("dTen").value.trim();
  const sdt = $("dSdt").value.trim();
  const email = $("dEmail").value.trim();
  const loi = ten ? kiemTraLienHe(sdt, email) : "Vui lòng nhập họ và tên.";
  $("loiDocGia").textContent = loi;
  if (loi) return;

  const maDG = taoTheDocGia(ten, sdt, email);
  luu();
  xoaO(["dTen", "dSdt", "dEmail"]);
  veDocGia();
  thongBao("Đã thêm độc giả " + maDG + ". Có thể lập phiếu mượn ngay.");
};

$("timDocGia").oninput = veDocGia;
$("locDocGia").onchange = veDocGia;

// 7. LẬP PHIẾU MƯỢN (SCRUM 5)
let sachChon = []; // danh sách ISBN đang chọn cho phiếu mới
let maDGDangChon = ""; // độc giả đang được lập phiếu

// Trả về mảng các lỗi vi phạm quy tắc (mảng rỗng = hợp lệ)
function kiemTraMuon(maDG, dsISBN) {
  const loi = [];
  const tong = demDangMuon(maDG) + dsISBN.length;
  if (tong > SO_SACH_TOI_DA) {
    loi.push(`BR01: Tổng số sách là ${tong} cuốn, tối đa ${SO_SACH_TOI_DA} cuốn.`);
  }
  const trangThai = trangThaiThe(timDocGiaTheoMa(maDG));
  if (trangThai !== "Hoạt động") {
    loi.push(`BR03: Thẻ ${trangThai.toLowerCase()}, không được mượn sách.`);
  }
  for (const isbn of dsISBN) {
    const s = timSachTheoISBN(isbn);
    if (s.conLai <= 0) loi.push(`BR05: Sách "${s.ten}" đã hết trên giá.`);
  }
  return loi;
}

// Mã mới = số lớn nhất hiện có + 1
function taoMaPhieu() {
  const cacSo = db.phieu.map(p => Number(p.ma.split("-")[2]));
  const soMoi = Math.max(0, ...cacSo) + 1;
  return "PM-" + new Date().getFullYear() + "-" + String(soMoi).padStart(4, "0");
}

// Vẽ khi mới mở trang
function veMuon() {
  const maCu = $("mDocGia").value || db.docGia[0].ma;
  $("mDocGia").innerHTML = db.docGia.map(d => `<option value="${d.ma}">${d.ma} - ${sachHTML(d.ten)} (${trangThaiThe(d)})</option>`).join("");
  $("mDocGia").value = maCu;
  $("mSach").innerHTML = db.sach.map(s =>
    `<option value="${s.isbn}">${sachHTML(s.ten)} (còn ${s.conLai})</option>`).join("");
  $("mMaPhieu").value = taoMaPhieu();
  $("mNgayMuon").textContent = hienNgay(ngayCach(0));
  $("mHanTra").textContent = hienNgay(ngayCach(SO_NGAY_MUON));
  chonDocGiaMuon();
}

// Khi đổi độc giả: giữ lại sách thủ thư đã chọn,
// bỏ sách người trước đăng ký, thêm sách người mới đăng ký
function chonDocGiaMuon() {
  const cu = db.dangKy[maDGDangChon] || [];
  maDGDangChon = $("mDocGia").value;
  const moi = db.dangKy[maDGDangChon] || [];
  const giuLai = sachChon.filter(isbn => !cu.includes(isbn) && !moi.includes(isbn));
  sachChon = [...moi, ...giuLai];
  veBangMuon();
}

function veBangMuon() {
  const maDG = $("mDocGia").value;
  $("mThongTinThe").textContent =
    `Thẻ: ${trangThaiThe(timDocGiaTheoMa(maDG))} | Đang mượn: ${demDangMuon(maDG)} cuốn`;

  $("bangMuon").innerHTML = sachChon.map((isbn, i) => {
    const s = timSachTheoISBN(isbn);
    const nhan = s.conLai > 0 ? `<span class="nhan xanh">Sẵn có</span>` : `<span class="nhan do">Hết sách</span>`;
    return `<tr><td>${i + 1}</td><td>${sachHTML(s.ten)}</td><td>${isbn}</td><td>${nhan}</td>
      <td><button data-lam="boSach" data-ma="${i}">Xóa</button></td></tr>`;
  }).
  join("");

  const loi = kiemTraMuon(maDG, sachChon);
  $("mLoi").innerHTML = loi.map(l => `<div class="hop-loi">${sachHTML(l)}</div>`).join("");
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

$("nutTaoPhieu").onclick = function () {
  const maDG = $("mDocGia").value;
  if (sachChon.length === 0) return thongBao("Chưa có sách trong phiếu. Hãy chọn sách rồi bấm Thêm.");
  const loi = kiemTraMuon(maDG, sachChon);
  if (loi.length > 0) return thongBao("Không thể lập phiếu:\n" + loi.join("\n"));

  const phieu = {
    ma: taoMaPhieu(), maDG: maDG,
    ngayMuon: ngayCach(0), hanTra: ngayCach(SO_NGAY_MUON),
    sach: sachChon.map(isbn => ({ isbn: isbn, ngayTra: null, phat: 0 }))
  };
  for (const isbn of sachChon) timSachTheoISBN(isbn).conLai--;
  db.phieu.unshift(phieu); // thêm vào đầu danh sách
  delete db.dangKy[maDG];
  sachChon = [];
  luu();
  thongBao("Đã tạo phiếu mượn " + phieu.ma);
  veMuon();
};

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

$("nutTimPhieu").onclick = function () {
  const ma = $("tMa").value.trim().toUpperCase();
  // Chỉ lấy phiếu còn sách chưa trả
  const ketQua = db.phieu.filter(p =>
    (p.ma === ma || p.maDG === ma) && p.sach.some(s => !s.ngayTra));

  $("tChiTiet").classList.add("an");
  if (ketQua.length === 0) {
    $("tKetQua").textContent = "Không tìm thấy phiếu nào còn sách chưa trả.";
    return;
  }
  $("tKetQua").innerHTML = ketQua.map(p => `<button data-lam="moPhieuTra" data-ma="${p.ma}">${p.ma}</button>`).join("");
  moPhieuTra(ketQua[0].ma);
};

function moPhieuTra(ma) {
  phieuDangTra = db.phieu.find(p => p.ma === ma);
  const p = phieuDangTra;
  const d = timDocGiaTheoMa(p.maDG);
  const tre = soNgayTre(p.hanTra, ngayCach(0));

  $("tTieuDe").textContent = "Chi tiết phiếu mượn " + p.ma;
  $("tThongTin").innerHTML = d.ma + " - " + sachHTML(d.ten) + " (SĐT: " + d.sdt + ")<br>"
    + "Ngày mượn: " + hienNgay(p.ngayMuon)
    + " | Hạn trả: " + hienNgay(p.hanTra)
    + " | Ngày trả: " + hienNgay(ngayCach(0))
    + (tre > 0 ? '<br><span class="chu-do">Đã trễ hạn ' + tre + " ngày</span>" : "");

  // Mỗi cuốn chưa trả là một dòng trong bảng
  let cacDong = "";
  for (const s of p.sach) {
    if (s.ngayTra) continue; // cuốn này đã trả rồi thì bỏ qua
    const sach = timSachTheoISBN(s.isbn);
    cacDong += "<tr>"
      + '<td><input type="checkbox" class="chonTra" value="' + s.isbn + '" checked aria-label="Chọn sách"></td>'
      + "<td>" + s.isbn + "</td>"
      + "<td>" + sachHTML(sach.ten) + "</td>"
      + "<td>" + tre + " ngày</td>"
      + "<td>" + hienTien(tre * TIEN_PHAT_NGAY) + "</td>"
      + "</tr>";
  }
  $("bangTra").innerHTML = cacDong;

  $("tTinhTrang").selectedIndex = 0;
  $("tChiTiet").classList.remove("an");
  tinhTienPhat();
}



function layISBNChonTra() {
  return [...document.querySelectorAll(".chonTra:checked")].map(o => o.value);
}

// BR04: tiền phạt = số ngày trễ x 5.000đ x số sách
function tinhTienPhat() {
  const tre = soNgayTre(phieuDangTra.hanTra, ngayCach(0));
  const soSach = layISBNChonTra().length;
  const tong = tre * TIEN_PHAT_NGAY * soSach;

  $("tTienPhat").innerHTML = `Số ngày trễ hạn: ${tre} ngày<br>
    Đơn giá: ${hienTien(TIEN_PHAT_NGAY)}/cuốn/ngày<br>
    Số sách trả: ${soSach} cuốn<br>
    <b>Tổng tiền phạt: ${hienTien(tong)}</b>`;
  $("tChonTatCa").checked = soSach === document.querySelectorAll(".chonTra").length;
  $("tDaThu").checked = false; // số tiền đổi thì phải xác nhận lại
  $("tDongDaThu").classList.toggle("an", tong === 0);
  return tong;
}

$("tChonTatCa").onchange = function () {
  for (const o of document.querySelectorAll(".chonTra")) o.checked = this.checked;
  tinhTienPhat();
};

$("nutXacNhanTra").onclick = function () {
  const dsISBN = layISBNChonTra();
  if (dsISBN.length === 0) return thongBao("Vui lòng chọn ít nhất một cuốn sách.");

  const tre = soNgayTre(phieuDangTra.hanTra, ngayCach(0));
  if (tre > 0 && !$("tDaThu").checked) return thongBao("Độc giả cần nộp phạt trước khi hoàn tất trả sách.");

  const nguyenVen = $("tTinhTrang").value === "Nguyên vẹn";
  for (const s of phieuDangTra.sach) {
    if (!dsISBN.includes(s.isbn) || s.ngayTra) continue;
    s.ngayTra = ngayCach(0);
    s.phat = tre * TIEN_PHAT_NGAY;
    // Sách tốt thì đưa lại lên giá, sách hỏng/mất thì trừ khỏi tổng số
    if (nguyenVen) timSachTheoISBN(s.isbn).conLai++;
    else timSachTheoISBN(s.isbn).soLuong--;
  }
  luu();
  thongBao("Trả sách thành công.");
  veTra();
};

$("nutHuyTra").onclick = veTra;

// 9. LỊCH SỬ MƯỢN / TRẢ (SCRUM 7)
function trangThaiPhieu(p) {
  if (p.sach.some(s => !s.ngayTra)) {
    return p.hanTra < ngayCach(0) ? "Quá hạn" : "Đang mượn";
  }
  return p.sach.some(s => s.ngayTra > p.hanTra) ? "Đã trả - Quá hạn" : "Đã trả đúng hạn";
}

function tienPhatPhieu(p) {
  let tong = 0;
  for (const s of p.sach) {
    // Đã trả: lấy số tiền đã nộp. Chưa trả: tạm tính đến hôm nay
    tong += s.ngayTra ? s.phat : soNgayTre(p.hanTra, ngayCach(0)) * TIEN_PHAT_NGAY;
  }
  return tong;
}

function veLichSu() {
  // Độc giả chỉ xem phiếu của mình, thủ thư xem tất cả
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

  // Tạo danh sách năm từ dữ liệu, giữ lại năm đang chọn
  const namCu = $("locNam").value;
  const cacNam = [...new Set(cuaToi.map(p => p.ngayMuon.slice(0, 4)))].sort().reverse();
  $("locNam").innerHTML = `<option value="">Tất cả năm</option>` +
    cacNam.map(n => `<option value="${n}">Năm ${n}</option>`).join("");
  $("locNam").value = cacNam.includes(namCu) ? namCu : "";

  const mau = { "Quá hạn": "do", "Đang mượn": "vang", "Đã trả - Quá hạn": "vang", "Đã trả đúng hạn": "xanh" };
  $("bangLichSu").innerHTML = cuaToi.map(p => {
    const tenSach = p.sach.map(s => timSachTheoISBN(s.isbn).ten).join(", ");
    if (!p.ngayMuon.startsWith($("locNam").value)) return "";
    if (!coChua(p.ma + " " + tenSach, $("timLichSu").value)) return "";

    const tt = trangThaiPhieu(p);
    const daTraHet = p.sach.every(s => s.ngayTra);
    const ngayTraCuoi = daTraHet ? p.sach.map(s => s.ngayTra).sort().pop() : null;
    return `<tr class="${tt === "Quá hạn" ? "qua-han" : ""}">
      <td>${p.ma}</td><td>${p.maDG}</td><td>${hienNgay(p.ngayMuon)}</td><td>${hienNgay(p.hanTra)}</td>
      <td>${hienNgay(ngayTraCuoi)}</td><td>${sachHTML(tenSach)}</td><td>${hienTien(tienPhatPhieu(p))}</td>
      <td><span class="nhan ${mau[tt]}">${tt}</span></td></tr>`;
  }).join("");
}

$("timLichSu").oninput = veLichSu;
$("locNam").onchange = veLichSu;

// 10. CÁC NÚT ĐƯỢC TẠO BẰNG JS
// Nút có dạng <button data-lam="suaSach" data-ma="978-604-1">
// data-lam: tên hàm cần chạy, data-ma: giá trị truyền vào hàm
const hanhDong = {
  chonTheLoai, xemChiTiet, dangKyMuon, chonTabSach, suaSach, doiKhoaThe, boSach, moPhieuTra
};

document.addEventListener("click", function (e) {
  const nut = e.target.closest("[data-lam]");
  if (nut) hanhDong[nut.dataset.lam](nut.dataset.ma);
});

// Tích chọn sách trả thì tính lại tiền phạt
$("bangTra").addEventListener("change", tinhTienPhat);

// Nhấn Enter trong ô nhập thì coi như bấm nút tương ứng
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
  $("vaiTro").value = db.taiKhoan.find(t => t.ten === tenDaNho)?.vaiTro || "docgia";
}