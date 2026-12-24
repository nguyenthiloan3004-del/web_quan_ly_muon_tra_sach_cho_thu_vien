let readers = [
  { id: 1, studentCode: 'A40001', name: 'Nguyễn Văn An', phone: '0901000001', status: 'HoatDong' },
  { id: 2, studentCode: 'A40005', name: 'Đỗ Quỳnh Em', phone: '0901000005', status: 'BiKhoa' }
];
let nextId = 3;

function hopLeSdt(phone) {
  return phone === '' || /^0[0-9]{9}$/.test(phone);
}

function getReaders() {
  return readers;
}

function addReader(data) {
  const studentCode = (data.studentCode || '').trim();
  const name = (data.name || '').trim();
  const phone = (data.phone || '').trim();
  if (!studentCode || !name) {
    return { ok: false, msg: 'Thiếu mã SV hoặc họ tên' };
  }
  if (!hopLeSdt(phone)) {
    return { ok: false, msg: 'Số điện thoại không hợp lệ' };
  }
  if (readers.some(r => r.studentCode === studentCode)) {
    return { ok: false, msg: 'Mã SV đã tồn tại' };
  }
  const reader = { id: nextId++, studentCode, name, phone, status: 'HoatDong' };
  readers.push(reader);
  return { ok: true, msg: 'Thêm độc giả thành công', reader };
}

function updateReader(id, data) {
  const reader = readers.find(r => r.id === Number(id));
  if (!reader) return { ok: false, msg: 'Không tìm thấy độc giả' };
  const phone = data.phone === undefined ? reader.phone : String(data.phone).trim();
  if (!hopLeSdt(phone)) {
    return { ok: false, msg: 'Số điện thoại không hợp lệ' };
  }
  reader.name = (data.name || reader.name).trim();
  reader.phone = phone;
  return { ok: true, msg: 'Cập nhật thành công', reader };
}

function setCardStatus(id, status) {
  const reader = readers.find(r => r.id === Number(id));
  if (!reader) return { ok: false, msg: 'Không tìm thấy độc giả' };
  if (status !== 'HoatDong' && status !== 'BiKhoa') {
    return { ok: false, msg: 'Trạng thái thẻ không hợp lệ' };
  }
  reader.status = status;
  return {
    ok: true,
    msg: status === 'BiKhoa' ? 'Đã khóa thẻ' : 'Đã mở khóa thẻ',
    reader
  };
}

module.exports = { getReaders, addReader, updateReader, setCardStatus };
