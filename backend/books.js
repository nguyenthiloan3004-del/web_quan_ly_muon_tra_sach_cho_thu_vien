const seed = require('./seed');
let books = seed.sach.map((b,i)=>({id:i+1,isbn:b.isbn,title:b.ten,author:b.tacGia,category:b.theLoai,total:b.soLuong,available:b.conLai,description:b.moTa,image:null}));
let nextId = books.length+1;
function hopLeAnh(img) {
  if (img == null) return true;
  const m = typeof img==='string' && /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(img);
  if(!m)return false;
  const b=Buffer.from(m[2],'base64');
  if(b.length>1024*1024 || b.toString('base64')!==m[2])return false;
  return m[1]==='jpeg'?b.subarray(0,3).equals(Buffer.from([255,216,255])):m[1]==='png'?b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])):b.toString('ascii',0,4)==='RIFF'&&b.toString('ascii',8,12)==='WEBP';
}

function getBooks() {
  return books;
}

function searchBooks(keyword) {
  const q = (keyword || '').trim().toLowerCase();
  if (!q) return books;
  return books.filter(b =>
    b.isbn.toLowerCase().includes(q) ||
    b.title.toLowerCase().includes(q) ||
    b.author.toLowerCase().includes(q) ||
    b.category.toLowerCase().includes(q)
  );
}

function addBook(data) {
  const isbn = (data.isbn || '').trim();
  const title = (data.title || '').trim();
  const author = (data.author || '').trim();
  const category = (data.category || '').trim();
  const total = Number(data.total);
  if (!/^[0-9-]+$/.test(isbn) || !title || !author) {
    return { ok: false, msg: 'Thiếu thông tin sách' };
  }
  if (!Number.isInteger(total) || total < 0) {
    return { ok: false, msg: 'Số lượng phải >= 0' };
  }
  if (books.some(b => b.isbn === isbn)) {
    return { ok: false, msg: 'Trùng mã ISBN' };
  }
  if(!hopLeAnh(data.image))return {ok:false,msg:'Ảnh bìa không hợp lệ hoặc vượt 1 MB'};
  const book = { id: nextId++, isbn, title, author, category, total, available: total, description:String(data.description||''), image:data.image||null };
  books.push(book);
  return { ok: true, msg: 'Thêm sách thành công', book };
}

function updateBook(id, data) {
  const book = books.find(b => b.id === Number(id));
  if (!book) return { ok: false, msg: 'Không tìm thấy sách' };
  const total = Number(data.total);
  if (!Number.isInteger(total) || total < 0) {
    return { ok: false, msg: 'Số lượng không hợp lệ' };
  }
  const borrowed = book.total - book.available;
  if (total < borrowed) {
    return { ok: false, msg: 'Số lượng không được nhỏ hơn số sách đang mượn' };
  }
  const isbn = (data.isbn || book.isbn).trim();
  if (books.some(b => b.id !== book.id && b.isbn === isbn)) {
    return { ok: false, msg: 'Trùng mã ISBN' };
  }
  if(isbn!==book.isbn)return {ok:false,msg:'Không được đổi ISBN.'};
  if(!hopLeAnh(data.image))return {ok:false,msg:'Ảnh bìa không hợp lệ hoặc vượt 1 MB'};
  if(data.description!==undefined)book.description=String(data.description);
  if(data.image!==undefined)book.image=data.image;
  book.isbn = isbn;
  book.title = (data.title || book.title).trim();
  book.author = (data.author || book.author).trim();
  book.category = (data.category || book.category).trim();
  book.total = total;
  book.available = total - borrowed;

  return { ok: true, msg: 'Cập nhật thành công', book };
}

function deleteBook(id) {
  const index = books.findIndex(b => b.id === Number(id));
  if (index === -1) return { ok: false, msg: 'Không tìm thấy sách' };
  const book = books[index];
  if (book.available < book.total) {
    return { ok: false, msg: 'Sách đang được mượn, không thể xóa' };
  }
  books.splice(index, 1);
  return { ok: true, msg: 'Xóa sách thành công' };
}

module.exports = { getBooks, searchBooks, addBook, updateBook, deleteBook };
