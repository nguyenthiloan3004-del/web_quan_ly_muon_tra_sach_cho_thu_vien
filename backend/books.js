const seed=require('./seed');
let readers=seed.docGia.map((d,i)=>({id:i+1,studentCode:d.ma,name:d.ten,phone:d.sdt,email:d.email,expiryDate:d.hanThe,status:d.khoa?'BiKhoa':'HoatDong'}));
let nextId=readers.length+1;

function ngayHetHanMoi(){const d=new Date();d.setDate(d.getDate()+365);return d.toLocaleDateString('sv-SE',{timeZone:'Asia/Ho_Chi_Minh'});}
function hopLeEmail(email){return /^[^ @]+@[^ @]+[.][^ @]+$/.test(email);}
function maDocGiaMoi(){return 'DG'+String(Math.max(0,...readers.map(r=>/^DG\d+$/.test(r.studentCode)?Number(r.studentCode.slice(2)):0))+1).padStart(3,'0');}
function hopLeSdt(phone) {
  return phone === '' || /^0[0-9]{9}$/.test(phone);
}

function getReaders() {
  return readers;
}

function addReader(data) {
  const studentCode = (data.studentCode || maDocGiaMoi()).trim();
  const name = (data.name || '').trim();
  const phone = (data.phone || '').trim();
  const email=String(data.email||'').trim();
  if (!studentCode || !name) {
    return { ok: false, msg: 'Thiếu mã SV hoặc họ tên' };
  }
  if (!hopLeSdt(phone)) {
    return { ok: false, msg: 'Số điện thoại không hợp lệ' };
  }
  if(!hopLeEmail(email))return {ok:false,msg:'Email không hợp lệ'};
  if (readers.some(r => r.studentCode === studentCode)) {
    return { ok: false, msg: 'Mã SV đã tồn tại' };
  }
  const reader = { id: nextId++, studentCode, name, phone, email, expiryDate:ngayHetHanMoi(), status: 'HoatDong' };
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
  const email=data.email===undefined?reader.email:String(data.email).trim();
  const name=String(data.name??reader.name).trim();
  if(!name||!hopLeEmail(email))return {ok:false,msg:'Họ tên hoặc email không hợp lệ'};
  reader.name=name;
  reader.phone=phone;
  reader.email=email;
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

module.exports = { maDocGiaMoi, getReaders, addReader, updateReader, setCardStatus };
