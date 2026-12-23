const { lapPhieuMuon, xacNhanTraSach } = require('./loan');

const state = {
  DocGia: [
    { MaDG: 1, MaSV: 'SV01', HoTen: 'Nguyen Van A', TrangThaiThe: 'HoatDong' },
    { MaDG: 2, MaSV: 'SV02', HoTen: 'Tran Thi B', TrangThaiThe: 'BiKhoa' },
    { MaDG: 3, MaSV: 'SV03', HoTen: 'Le Van C', TrangThaiThe: 'HoatDong' },
  ],
  Sach: [
    { MaSach: 1, ISBN: '978-1', TenSach: 'Java Co Ban', SoLuongTong: 5, SoLuongTon: 3 },
    { MaSach: 2, ISBN: '978-2', TenSach: 'Het Ton Kho', SoLuongTong: 2, SoLuongTon: 0 },
  ],
  PhieuMuon: [
    { MaPhieu: 10, MaDG: 3, NgayMuon: '2026-02-20', HanTra: '2026-03-06', TrangThai: 'DangMuon' },
  ],
  ChiTietPhieuMuon: [
    { MaPhieu: 10, MaSach: 1, NgayTraThucTe: null, TienPhat: 0, TinhTrangTra: null },
  ],
  processedRequests: new Map(),
  activeLocks: new Set(),
};

console.log('TC11 / BR02:', lapPhieuMuon({ state, requestId: 'r1', MaDG: 1, danhSachMaSach: [1], NgayMuon: '2026-12-21' }));
console.log('BUG-01 double-click:', lapPhieuMuon({ state, requestId: 'r1', MaDG: 1, danhSachMaSach: [1], NgayMuon: '2026-12-21' }));
console.log('TC14 / BR03 khóa thẻ:', lapPhieuMuon({ state, requestId: 'r2', MaDG: 2, danhSachMaSach: [1], NgayMuon: '2026-12-21' }));
console.log('TC16 / BR05 hết sách:', lapPhieuMuon({ state, requestId: 'r3', MaDG: 1, danhSachMaSach: [2], NgayMuon: '2026-12-21' }));
console.log('TC13 / BR01 vượt 5 cuốn:', lapPhieuMuon({ state, requestId: 'r4', MaDG: 1, danhSachMaSach: [1, 1, 1, 1, 1], NgayMuon: '2026-12-21' }));
console.log('TC17 đúng hạn:', xacNhanTraSach({ state, requestId: 'r5', MaPhieu: 10, MaSach: 1, NgayTraThucTe: '2026-03-06' }));
console.log('BUG-02 / TC18 trễ 3 ngày qua tháng:', xacNhanTraSach({ state, requestId: 'r6', MaPhieu: 10, MaSach: 1, NgayTraThucTe: '2026-03-09' }));
