IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = N'QuanLySachThuVien')
BEGIN
    CREATE DATABASE QuanLySachThuVien;
END
GO

USE QuanLySachThuVien;
GO

-- 1. TaiKhoan (NFR01: lưu mật khẩu dạng mã hóa)
CREATE TABLE dbo.TaiKhoan (
    MaTK INT IDENTITY(1,1) PRIMARY KEY,
    Email NVARCHAR(100) NOT NULL UNIQUE,
    MatKhau NVARCHAR(255) NOT NULL,
    VaiTro NVARCHAR(20) NOT NULL CHECK (VaiTro IN (N'ThuThu', N'DocGia')),
    TrangThai BIT NOT NULL DEFAULT 1
);

-- 2. Sach (BR05: tồn kho >= 0, BR06: ISBN duy nhất)
CREATE TABLE dbo.Sach (
    MaSach INT IDENTITY(1,1) PRIMARY KEY,
    ISBN NVARCHAR(30) NOT NULL UNIQUE,
    TenSach NVARCHAR(200) NOT NULL,
    TacGia NVARCHAR(120) NOT NULL,
    TheLoai NVARCHAR(80) NULL,
    SoLuongTong INT NOT NULL CHECK (SoLuongTong >= 0),
    SoLuongTon INT NOT NULL CHECK (SoLuongTon >= 0),
    CONSTRAINT CK_Sach_TonHopLe CHECK (SoLuongTon <= SoLuongTong)
);

-- 3. DocGia (BR03: trạng thái thẻ)
CREATE TABLE dbo.DocGia (
    MaDG INT IDENTITY(1,1) PRIMARY KEY,
    MaTK INT NULL,
    MaSV NVARCHAR(30) NOT NULL UNIQUE,
    HoTen NVARCHAR(120) NOT NULL,
    SoDienThoai NVARCHAR(20) NULL,
    TrangThaiThe NVARCHAR(20) NOT NULL DEFAULT N'HoatDong'
        CHECK (TrangThaiThe IN (N'HoatDong', N'BiKhoa')),
    CONSTRAINT FK_DocGia_TaiKhoan FOREIGN KEY (MaTK) REFERENCES dbo.TaiKhoan(MaTK)
);

-- 4. PhieuMuon (BR02: hạn trả)
CREATE TABLE dbo.PhieuMuon (
    MaPhieu INT IDENTITY(1,1) PRIMARY KEY,
    MaDG INT NOT NULL,
    NgayMuon DATE NOT NULL DEFAULT CAST(GETDATE() AS DATE),
    HanTra DATE NOT NULL,
    TrangThai NVARCHAR(20) NOT NULL DEFAULT N'DangMuon'
        CHECK (TrangThai IN (N'DangMuon', N'DaTra', N'QuaHan')),
    CONSTRAINT FK_PhieuMuon_DocGia FOREIGN KEY (MaDG) REFERENCES dbo.DocGia(MaDG)
);

-- 5. ChiTietPhieuMuon (BR04: tiền phạt)
CREATE TABLE dbo.ChiTietPhieuMuon (
    MaPhieu INT NOT NULL,
    MaSach INT NOT NULL,
    NgayTraThucTe DATE NULL,
    TienPhat DECIMAL(12,0) NOT NULL DEFAULT 0 CHECK (TienPhat >= 0),
    TinhTrangTra NVARCHAR(100) NULL,
    CONSTRAINT PK_ChiTietPhieuMuon PRIMARY KEY (MaPhieu, MaSach),
    CONSTRAINT FK_CTPM_PhieuMuon FOREIGN KEY (MaPhieu) REFERENCES dbo.PhieuMuon(MaPhieu),
    CONSTRAINT FK_CTPM_Sach FOREIGN KEY (MaSach) REFERENCES dbo.Sach(MaSach)
);
GO
