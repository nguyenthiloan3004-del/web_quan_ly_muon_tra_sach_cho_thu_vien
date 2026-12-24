let books = [
  { id: 1, isbn: '978-0132350884', title: 'Clean Code', author: 'Robert C. Martin', category: 'CNTT', total: 5, available: 3 },
  { id: 2, isbn: '978-0131103627', title: 'C Programming', author: 'Kernighan', category: 'CNTT', total: 3, available: 0 }
];
let nextId = 3;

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
  if (!isbn || !title || !author) {
    return { ok: false, msg: 'Thiếu thông tin sách' };
  }
  if (!Number.isInteger(total) || total < 1) {
    return { ok: false, msg: 'Số lượng phải >= 1' };
  }
  if (books.some(b => b.isbn === isbn)) {
    return { ok: false, msg: 'Trùng mã ISBN' };
  }
  const book = { id: nextId++, isbn, title, author, category, total, available: total };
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
