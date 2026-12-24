-- SEED.SQL - Đồng bộ dữ liệu mẫu với frontend gốc QuanLyThuVien.
-- SQL Server; dùng nguyên schema.sql của nhóm (chưa thêm cột).
-- Chạy trên cơ sở dữ liệu DEMO trống sau schema.sql. Script không xóa dữ liệu.
-- Tài khoản demo truy cập bằng Email nếu backend SQL xác thực theo schema:
--   thuthu@tlu.edu.vn / 123456 (ThuThu)
--   binhtt@gmail.com / 123456 (DocGia - DG001, Trần Thị Bình)
-- 6 tài khoản độc giả còn lại vô hiệu hóa: chỉ để giữ liên kết email của độc giả.
-- Mật khẩu demo dùng bcrypt thực, không phải chuỗi hash placeholder.
-- Username, tên thủ thư, hạn thẻ, mô tả/ảnh bìa chưa có cột tương ứng trong schema.
-- Hạn thẻ dự kiến từ frontend: DG001 +200, DG002 +150, DG003 +90,
-- DG004 +120, DG005 +60, DG006 -5, DG007 +30 ngày (không thể lưu trong schema hiện tại).
-- DG006 vẫn có TrangThaiThe=HoatDong theo cờ khóa gốc; chưa thể biểu diễn "Hết hạn".
-- MaPhieu giữ phần số của mã gốc (ví dụ 842 -> PM-2026-0842 khi frontend format).

USE QuanLyThuVien;
GO
SET NOCOUNT ON;
SET XACT_ABORT ON;

DECLARE @NgayGoc DATE = CAST(GETDATE() AS DATE);
DECLARE @IdentityPhieuOn BIT = 0;

BEGIN TRY
    BEGIN TRANSACTION;

    -- Không chèn đè/nhân đôi dữ liệu đã tồn tại.
    IF EXISTS (SELECT 1 FROM dbo.TaiKhoan)
       OR EXISTS (SELECT 1 FROM dbo.DocGia)
       OR EXISTS (SELECT 1 FROM dbo.Sach)
       OR EXISTS (SELECT 1 FROM dbo.PhieuMuon)
       OR EXISTS (SELECT 1 FROM dbo.ChiTietPhieuMuon)
    BEGIN
        THROW 50001, N'Cần dùng database mẫu trống. Không xóa hoặc ghi đè dữ liệu hiện có.', 1;
    END;

    -- 1. Tài khoản: 2 tài khoản đăng nhập mẫu, 6 tài khoản liên kết email bị vô hiệu hóa.
    INSERT INTO dbo.TaiKhoan (Email, MatKhau, VaiTro, TrangThai)
    VALUES
        (N'thuthu@tlu.edu.vn', N'$2a$10$9paIsBrSGP8W/B5Sr89TuudGiy9HUgtPRVI5V.0Ui4jxvj3In89D.', N'ThuThu', 1),
        (N'binhtt@gmail.com', N'$2a$10$WjJW.JynQFUJy0Id7/olku2Swxxw4tjDT/hozyEEYM.xD.2N7/1nW', N'DocGia', 1),
        (N'cuonglv@gmail.com', N'$2a$10$YX0PWfUIPw.xi/Pm0IfHuuGqaJC3pytVGgGiKV50yY0BFQ7Ns/jiG', N'DocGia', 0),
        (N'thaonp@gmail.com', N'$2a$10$F7idTG/9mkSD3LZQlio0Q..pLJKSVvbNdaGTriLPgMD381Z3tKgb.', N'DocGia', 0),
        (N'annv@gmail.com', N'$2a$10$VMoiiTD4ghxg8vDWmP..cOcyJij8SfT08Wba5QcDalJoggWmJG/jy', N'DocGia', 0),
        (N'chaulm@gmail.com', N'$2a$10$1iDJjGlT61B9HT5X9aZhxOAKFX2YhsEQu0kec2/qLsaMvOUs3vwbq', N'DocGia', 0),
        (N'tranglt@gmail.com', N'$2a$10$NHpIuhY6y.gsoLozZG3qOuor6UqXy3Q8PDGmhfcdrtBeOIlr4VWXS', N'DocGia', 0),
        (N'ducpm@gmail.com', N'$2a$10$mz40qg/PBuQe5HzIkVT7n.Mr5gYsUueYBB7DnzXRSQZJgbOvQ7Hsu', N'DocGia', 0);

    -- 2. Độc giả: 7 người theo đúng frontend, liên kết qua email thay vì giả định MaTK.
    DECLARE @DocGiaMau TABLE (
        MaSV NVARCHAR(30) PRIMARY KEY,
        HoTen NVARCHAR(120),
        SoDienThoai NVARCHAR(20),
        Email NVARCHAR(100),
        TrangThaiThe NVARCHAR(20)
    );
    INSERT INTO @DocGiaMau (MaSV, HoTen, SoDienThoai, Email, TrangThaiThe)
    VALUES
        (N'DG001', N'Trần Thị Bình', N'0638658472', N'binhtt@gmail.com', N'HoatDong'),
        (N'DG002', N'Lê Văn Cường', N'0638627664', N'cuonglv@gmail.com', N'HoatDong'),
        (N'DG003', N'Nguyễn Phương Thảo', N'0853862863', N'thaonp@gmail.com', N'HoatDong'),
        (N'DG004', N'Nguyễn Văn An', N'0386489738', N'annv@gmail.com', N'BiKhoa'),
        (N'DG005', N'Lê Minh Châu', N'0863953854', N'chaulm@gmail.com', N'HoatDong'),
        (N'DG006', N'Lê Thùy Trang', N'0386938649', N'tranglt@gmail.com', N'HoatDong'),
        (N'DG007', N'Phạm Minh Đức', N'0836492618', N'ducpm@gmail.com', N'HoatDong');

    INSERT INTO dbo.DocGia (MaTK, MaSV, HoTen, SoDienThoai, TrangThaiThe)
    SELECT tk.MaTK, d.MaSV, d.HoTen, d.SoDienThoai, d.TrangThaiThe
    FROM @DocGiaMau d
    JOIN dbo.TaiKhoan tk ON tk.Email = d.Email;

    -- 3. Sách: 6 đầu sách, giữ nguyên ISBN, tên, tác giả và thể loại của frontend.
    DECLARE @SachMau TABLE (
        ISBN NVARCHAR(30) PRIMARY KEY,
        TenSach NVARCHAR(200),
        TacGia NVARCHAR(120),
        TheLoai NVARCHAR(80),
        SoLuongTong INT,
        TonKyVong INT
    );
    INSERT INTO @SachMau (ISBN, TenSach, TacGia, TheLoai, SoLuongTong, TonKyVong)
    VALUES
        (N'978-604-1', N'Cơ Sở Dữ Liệu Quan Hệ', N'Nguyễn Văn Ba', N'Công nghệ', 8, 6),
        (N'978-604-2', N'Lịch Sử Loài Người', N'Yuval Noah Harari', N'Lịch sử', 6, 4),
        (N'978-604-3', N'Clean Code', N'Robert C. Martin', N'Công nghệ', 3, 0),
        (N'978-604-4', N'Nhà Giả Kim', N'Paulo Coelho', N'Văn học', 5, 2),
        (N'978-604-5', N'Dế Mèn Phiêu Lưu Ký', N'Tô Hoài', N'Văn học', 5, 3),
        (N'978-604-6', N'Số Đỏ', N'Vũ Trọng Phụng', N'Văn học', 2, 1);

    INSERT INTO dbo.Sach (ISBN, TenSach, TacGia, TheLoai, SoLuongTong, SoLuongTon)
    SELECT ISBN, TenSach, TacGia, TheLoai, SoLuongTong, SoLuongTong
    FROM @SachMau;

    -- 4. Phiếu mượn: giữ nguyên phần số của mã phiếu mẫu và ngày tương đối.
    -- NgayMuon/HanTra tính theo ngày chạy, giống hàm ngayCach() của frontend.
    DECLARE @PhieuMau TABLE (
        MaPhieu INT PRIMARY KEY,
        MaSV NVARCHAR(30),
        NgayMuonOffset INT,
        HanTraOffset INT,
        TrangThai NVARCHAR(20)
    );
    INSERT INTO @PhieuMau (MaPhieu, MaSV, NgayMuonOffset, HanTraOffset, TrangThai)
    VALUES
        (842, N'DG001', -18, -4, N'QuaHan'),
        (453, N'DG001', -50, -36, N'DaTra'),
        (335, N'DG001', -90, -76, N'DaTra'),
        (850, N'DG002', -12, 2, N'DangMuon'),
        (849, N'DG003', -5, 9, N'DangMuon'),
        (848, N'DG005', -10, 4, N'DangMuon'),
        (847, N'DG007', -13, 1, N'DangMuon');

    SET IDENTITY_INSERT dbo.PhieuMuon ON;
    SET @IdentityPhieuOn = 1;
    INSERT INTO dbo.PhieuMuon (MaPhieu, MaDG, NgayMuon, HanTra, TrangThai)
    SELECT p.MaPhieu, d.MaDG,
           DATEADD(DAY, p.NgayMuonOffset, @NgayGoc),
           DATEADD(DAY, p.HanTraOffset, @NgayGoc),
           p.TrangThai
    FROM @PhieuMau p
    JOIN dbo.DocGia d ON d.MaSV = p.MaSV;
    SET IDENTITY_INSERT dbo.PhieuMuon OFF;
    SET @IdentityPhieuOn = 0;

    -- 5. Chi tiết: 15 dòng sách; mỗi cuốn có ngày trả và tiền phạt riêng.
    DECLARE @ChiTietMau TABLE (
        MaPhieu INT,
        ISBN NVARCHAR(30),
        NgayTraOffset INT NULL,
        TienPhat DECIMAL(12,0),
        TinhTrangTra NVARCHAR(100) NULL,
        PRIMARY KEY (MaPhieu, ISBN)
    );
    INSERT INTO @ChiTietMau (MaPhieu, ISBN, NgayTraOffset, TienPhat, TinhTrangTra)
    VALUES
        (842, N'978-604-3', NULL, 0, NULL),
        (842, N'978-604-4', NULL, 0, NULL),
        (842, N'978-604-1', NULL, 0, NULL),
        (453, N'978-604-6', -37, 0, N'Nguyên vẹn'),
        (335, N'978-604-5', -73, 15000, N'Nguyên vẹn'),
        (850, N'978-604-1', NULL, 0, NULL),
        (850, N'978-604-2', NULL, 0, NULL),
        (850, N'978-604-3', NULL, 0, NULL),
        (849, N'978-604-2', NULL, 0, NULL),
        (849, N'978-604-4', NULL, 0, NULL),
        (849, N'978-604-5', NULL, 0, NULL),
        (848, N'978-604-3', NULL, 0, NULL),
        (848, N'978-604-4', NULL, 0, NULL),
        (848, N'978-604-6', NULL, 0, NULL),
        (847, N'978-604-5', NULL, 0, NULL);

    INSERT INTO dbo.ChiTietPhieuMuon
        (MaPhieu, MaSach, NgayTraThucTe, TienPhat, TinhTrangTra)
    SELECT p.MaPhieu, s.MaSach,
           CASE WHEN c.NgayTraOffset IS NULL
                THEN NULL
                ELSE DATEADD(DAY, c.NgayTraOffset, @NgayGoc) END,
           c.TienPhat, c.TinhTrangTra
    FROM @ChiTietMau c
    JOIN dbo.PhieuMuon p ON p.MaPhieu = c.MaPhieu
    JOIN dbo.Sach s ON s.ISBN = c.ISBN;

    -- 6. Tính tồn kho từ chi tiết sách chưa trả, không gán cứng sách hết tồn.
    UPDATE s
    SET SoLuongTon = s.SoLuongTong - ISNULL(dang_muon.SL, 0)
    FROM dbo.Sach s
    OUTER APPLY (
        SELECT COUNT(*) AS SL
        FROM dbo.ChiTietPhieuMuon ct
        JOIN dbo.PhieuMuon pm ON pm.MaPhieu = ct.MaPhieu
        WHERE ct.MaSach = s.MaSach
          AND ct.NgayTraThucTe IS NULL
          AND pm.TrangThai IN (N'DangMuon', N'QuaHan')
    ) dang_muon;

    -- 7. Kiểm tra số bản ghi và tồn trước khi COMMIT.
    IF (SELECT COUNT(*) FROM dbo.TaiKhoan) <> 8
       OR (SELECT COUNT(*) FROM dbo.TaiKhoan WHERE TrangThai = 1) <> 2
       OR (SELECT COUNT(*) FROM dbo.DocGia) <> 7
       OR (SELECT COUNT(*) FROM dbo.Sach) <> 6
       OR (SELECT COUNT(*) FROM dbo.PhieuMuon) <> 7
       OR (SELECT COUNT(*) FROM dbo.ChiTietPhieuMuon) <> 15
    BEGIN
        THROW 50002, N'Số bản ghi không khớp dữ liệu mẫu frontend.', 1;
    END;

    IF EXISTS (
        SELECT 1 FROM dbo.Sach s
        JOIN @SachMau m ON m.ISBN = s.ISBN
        WHERE s.SoLuongTon <> m.TonKyVong
    )
    BEGIN
        THROW 50003, N'Tồn kho không khớp dữ liệu mẫu frontend.', 1;
    END;

    COMMIT TRANSACTION;

    -- Kết quả nhanh để đối chiếu trong SSMS.
    SELECT ISBN, TenSach, SoLuongTong, SoLuongTon FROM dbo.Sach ORDER BY ISBN;
    SELECT MaSV, HoTen, SoDienThoai, TrangThaiThe FROM dbo.DocGia ORDER BY MaSV;
    SELECT MaPhieu, MaDG, NgayMuon, HanTra, TrangThai FROM dbo.PhieuMuon ORDER BY MaPhieu;

END TRY
BEGIN CATCH
    IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
    IF @IdentityPhieuOn = 1
    BEGIN
        SET IDENTITY_INSERT dbo.PhieuMuon OFF;
    END;
    THROW;
END CATCH;
