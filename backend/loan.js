const MS_PER_DAY = 24 * 60 * 60 * 1000;
const MAX_BORROW_BOOKS = 5;
const LOAN_DAYS = 14;
const FINE_PER_DAY = 5000;

function toUtcDayMs(dateInput) {
  const d = new Date(dateInput);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
}

function formatDateUtc(ms) {
  return new Date(ms).toISOString().slice(0, 10);
}

function lapPhieuMuon({ state, requestId, MaDG, danhSachMaSach, NgayMuon = '2026-12-21' }) {
  if (requestId && state.processedRequests.has(requestId)) {
    return state.processedRequests.get(requestId);
  }

  const lockKey = `borrow:${MaDG}`;
  if (state.activeLocks.has(lockKey)) {
    return { ok: false, code: 'TX_LOCKED', message: 'Phiếu đang được xử lý (NFR04)' };
  }
  state.activeLocks.add(lockKey);

  try {
    const docGia = state.DocGia.find((dg) => dg.MaDG === MaDG);
    if (!docGia) {
      return { ok: false, message: 'Không tìm thấy độc giả' };
    }
    if (docGia.TrangThaiThe !== 'HoatDong') {
      return { ok: false, code: 'BR03', message: 'Thẻ độc giả đang bị khóa (BiKhoa)' };
    }
    if (!Array.isArray(danhSachMaSach) || danhSachMaSach.length === 0) {
      return { ok: false, message: 'Vui lòng chọn ít nhất 1 cuốn sách' };
    }

    const ngayMuonMs = toUtcDayMs(NgayMuon);
    const dangMuonChiTiet = state.ChiTietPhieuMuon.filter((ct) => {
      const phieu = state.PhieuMuon.find((pm) => pm.MaPhieu === ct.MaPhieu);
      return phieu && phieu.MaDG === MaDG && ct.NgayTraThucTe === null;
    });

    const coPhieuQuaHan = dangMuonChiTiet.some((ct) => {
      const phieu = state.PhieuMuon.find((pm) => pm.MaPhieu === ct.MaPhieu);
      return phieu && toUtcDayMs(phieu.HanTra) < ngayMuonMs;
    });
    if (coPhieuQuaHan) {
      return { ok: false, code: 'BR03', message: 'Độc giả đang có sách quá hạn chưa trả' };
    }

    if (dangMuonChiTiet.length + danhSachMaSach.length > MAX_BORROW_BOOKS) {
      return { ok: false, code: 'BR01', message: 'Vượt giới hạn mượn tối đa 5 cuốn' };
    }

    const soLuongYeuCau = new Map();
    for (const maSach of danhSachMaSach) {
      soLuongYeuCau.set(maSach, (soLuongYeuCau.get(maSach) || 0) + 1);
    }

    const sachCanMuon = [];
    for (const [maSach, slCan] of soLuongYeuCau.entries()) {
      const sach = state.Sach.find((s) => s.MaSach === maSach);
      if (!sach) {
        return { ok: false, message: `Không tìm thấy sách MaSach=${maSach}` };
      }
      if (sach.SoLuongTon < slCan) {
        return { ok: false, code: 'BR05', message: `Sách ${sach.TenSach} không đủ tồn kho (còn ${sach.SoLuongTon})` };
      }
      for (let i = 0; i < slCan; i++) sachCanMuon.push(sach);
    }

    const MaPhieu = Math.max(0,...state.PhieuMuon.map(p=>p.MaPhieu))+1;
    const HanTraMs = ngayMuonMs + LOAN_DAYS * MS_PER_DAY;

    const phieuMoi = {
      MaPhieu,
      MaDG,
      NgayMuon: formatDateUtc(ngayMuonMs),
      HanTra: formatDateUtc(HanTraMs),
      TrangThai: 'DangMuon',
    };
    state.PhieuMuon.unshift(phieuMoi);

    for (const sach of sachCanMuon) {
      sach.SoLuongTon -= 1;
      state.ChiTietPhieuMuon.push({
        MaPhieu,
        MaSach: sach.MaSach,
        NgayTraThucTe: null,
        TienPhat: 0,
        PhatTichLuy: 0,
        TinhTrangTra: null,
      });
    }

    const ketQua = { ok: true, phieu: phieuMoi, soLuongDangMuon: dangMuonChiTiet.length + sachCanMuon.length };
    if (requestId) state.processedRequests.set(requestId, ketQua);
    return ketQua;
  } finally {
    state.activeLocks.delete(lockKey);
  }
}

function isValidDateInput(dateInput) {
  if (!dateInput) return false;
  const d = new Date(dateInput);
  return Number.isFinite(d.getTime());
}

function xacNhanTraSach({ state, requestId, MaPhieu, MaSach, NgayTraThucTe, TinhTrangTra = 'BinhThuong' }) {
  if (requestId && state.processedRequests.has(requestId)) {
    return state.processedRequests.get(requestId);
  }

  const phieu = state.PhieuMuon.find((pm) => pm.MaPhieu === MaPhieu);
  const chiTiet = state.ChiTietPhieuMuon.find(
    (ct) => ct.MaPhieu === MaPhieu && ct.MaSach === MaSach
  );
  if (!phieu || !chiTiet) {
    return { ok: false, message: 'Không tìm thấy chi tiết phiếu mượn' };
  }
  if (chiTiet.NgayTraThucTe !== null) {
    return { ok: false, message: 'Cuốn sách này đã được xác nhận trả' };
  }
  if (!isValidDateInput(NgayTraThucTe) || !isValidDateInput(phieu.HanTra)) {
    return { ok: false, message: 'Ngày trả hoặc hạn trả không hợp lệ' };
  }

  const sach = state.Sach.find((s) => s.MaSach === MaSach);
  const ngayTraMs = toUtcDayMs(NgayTraThucTe);
  const hanTraMs = toUtcDayMs(phieu.HanTra);

  const soNgayTre = Math.max(0, Math.round((ngayTraMs - hanTraMs) / MS_PER_DAY));
  const phatKyNay = soNgayTre * FINE_PER_DAY;
  const phatTichLuy = chiTiet.PhatTichLuy || 0;
  const TienPhat = phatKyNay + phatTichLuy;

  chiTiet.NgayTraThucTe = formatDateUtc(ngayTraMs);
  chiTiet.TienPhat = TienPhat;
  chiTiet.PhatTichLuy = 0;
  chiTiet.TinhTrangTra = TinhTrangTra;
  if (sach) sach.SoLuongTon += 1;

  const conSachChuaTra = state.ChiTietPhieuMuon.some(
    (ct) => ct.MaPhieu === MaPhieu && ct.NgayTraThucTe === null
  );
  if (!conSachChuaTra) {
    phieu.TrangThai = 'DaTra';
  }

  const ketQua = {
    ok: true,
    MaPhieu,
    MaSach,
    soNgayTre,
    TienPhat,
    SoLuongTonMoi: sach ? sach.SoLuongTon : null,
    TrangThaiPhieu: phieu.TrangThai,
  };
  if (requestId) state.processedRequests.set(requestId, ketQua);
  return ketQua;
}

module.exports = { lapPhieuMuon, xacNhanTraSach };
