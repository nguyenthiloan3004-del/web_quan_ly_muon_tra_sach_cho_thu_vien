-- database/seed.sql (SQL Server / T-SQL)
-- Chạy sau database/schema.sql

SET NOCOUNT ON;
BEGIN TRY
    BEGIN TRANSACTION;
    INSERT INTO TaiKhoan (Email, MatKhau, VaiTro, TrangThai) VALUES
        (N'thuthu1@tlu.edu.vn', N'$2b$10$demoHashThuThu01ReplaceInProd', N'ThuThu', 1),
        (N'thuthu2@tlu.edu.vn', N'$2b$10$demoHashThuThu02ReplaceInProd', N'ThuThu', 1),
        (N'sv01@tlu.edu.vn',    N'$2b$10$demoHashSV01ReplaceInProd',    N'DocGia', 1),
        (N'sv02@tlu.edu.vn',    N'$2b$10$demoHashSV02ReplaceInProd',    N'DocGia', 1),
        (N'sv03@tlu.edu.vn',    N'$2b$10$demoHashSV03ReplaceInProd',    N'DocGia', 1),
        (N'sv04@tlu.edu.vn',    N'$2b$10$demoHashSV04ReplaceInProd',    N'DocGia', 1),
        (N'sv05@tlu.edu.vn',    N'$2b$10$demoHashSV05ReplaceInProd',    N'DocGia', 0);
    INSERT INTO DocGia (MaTK, MaSV, HoTen, SoDienThoai, TrangThaiThe) VALUES
        (3, N'SV001', N'Nguyễn Minh Anh', N'0912000001', N'HoatDong'), -- Biên: đang mượn 4/5
        (4, N'SV002', N'Trần Quốc Bảo',   N'0912000002', N'HoatDong'), -- Biên: đang mượn 5/5
        (5, N'SV003', N'Lê Thu Hà',       N'0912000003', N'HoatDong'), -- Có phiếu quá hạn > 3 ngày
        (6, N'SV004', N'Phạm Đức Huy',    N'0912000004', N'HoatDong'), -- Đã trả đúng hạn
        (7, N'SV005', N'Hoàng Ngọc Mai',  N'0912000005', N'BiKhoa');   -- Thẻ bị khóa (BR03)
    INSERT INTO Sach (ISBN, TenSach, TacGia, TheLoai, SoLuongTong, SoLuongTon) VALUES
        (N'978-604-001', N'Nhập môn Công nghệ phần mềm',  N'Ian Sommerville',     N'CNTT',     5, 5),
        (N'978-604-002', N'Lập trình Java căn bản',        N'Phạm Văn Ất',         N'CNTT',     4, 4),
        (N'978-604-003', N'Cơ sở dữ liệu SQL Server',     N'Nguyễn Gia Tuấn Anh', N'CNTT',     6, 6),
        (N'978-604-004', N'Cấu trúc dữ liệu & Giải thuật', N'Lê Minh Hoàng',       N'CNTT',     4, 4),
        (N'978-604-005', N'Hệ điều hành hiện đại',         N'Andrew S. Tanenbaum', N'CNTT',     3, 3),
        (N'978-604-006', N'Mạng máy tính',                N'Behrouz A. Forouzan', N'CNTT',     5, 5),
        (N'978-604-007', N'Clean Code',                   N'Robert C. Martin',    N'CNTT',     3, 0), -- Hết tồn (BR05)
        (N'978-604-008', N'Design Patterns',              N'Erich Gamma',         N'CNTT',     4, 4),
        (N'978-604-009', N'Kinh tế vi mô',                N'N. Gregory Mankiw',   N'Kinh tế',  5, 5),
        (N'978-604-010', N'Kinh tế vĩ mô',                N'Nguyễn Văn Ngọc',     N'Kinh tế',  4, 4),
        (N'978-604-011', N'Quản trị học',                 N'Stephen P. Robbins',  N'Quản trị', 4, 4),
        (N'978-604-012', N'Tư duy phản biện',              N'Nguyễn Anh Tuấn',     N'Kỹ năng',  3, 3),
        (N'978-604-013', N'Giải tích 1',                  N'Nguyễn Đình Trí',     N'Toán học', 6, 6),
        (N'978-604-014', N'Đại số tuyến tính',            N'Ngô Việt Trung',      N'Toán học', 5, 5),
        (N'978-604-015', N'Lịch sử văn minh thế giới',    N'Will Durant',         N'Lịch sử',  3, 3),
        (N'978-604-016', N'Đắc nhân tâm',                 N'Dale Carnegie',       N'Kỹ năng',  4, 4);
    INSERT INTO PhieuMuon (MaDG, NgayMuon, HanTra, TrangThai) VALUES
        (1, '2026-12-15', '2026-12-29', N'DangMuon'), -- SV001: 4 cuốn
        (2, '2026-12-16', '2026-12-30', N'DangMuon'), -- SV002: 5 cuốn
        (3, '2026-11-28', '2026-12-12', N'QuaHan'),   -- SV003: trễ 7 ngày (35.000đ)
        (4, '2026-11-20', '2026-12-04', N'DaTra');    -- SV004: đã trả
    INSERT INTO ChiTietPhieuMuon (MaPhieu, MaSach, NgayTraThucTe, TienPhat, TinhTrangTra) VALUES
        (1, 1, NULL, 0, NULL),
        (1, 2, NULL, 0, NULL),
        (1, 3, NULL, 0, NULL),
        (1, 8, NULL, 0, NULL),
        (2, 1, NULL, 0, NULL),
        (2, 2, NULL, 0, NULL),
        (2, 3, NULL, 0, NULL),
        (2, 4, NULL, 0, NULL),
        (2, 8, NULL, 0, NULL),
        (3, 5, NULL, 0, NULL),
        (4, 6, '2026-12-04', 0, N'Nguyên vẹn');

    UPDATE s
    SET SoLuongTon = CASE
        WHEN s.ISBN = N'978-604-007' THEN 0
        ELSE s.SoLuongTong - ISNULL(dang_muon.SL, 0)
    END
    FROM Sach s
    OUTER APPLY (
        SELECT COUNT(*) AS SL
        FROM ChiTietPhieuMuon ct
        JOIN PhieuMuon pm ON pm.MaPhieu = ct.MaPhieu
        WHERE ct.MaSach = s.MaSach
          AND pm.TrangThai IN (N'DangMuon', N'QuaHan')
    ) dang_muon;

    COMMIT TRANSACTION;
END TRY
BEGIN CATCH
    IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
    THROW;
END CATCH;