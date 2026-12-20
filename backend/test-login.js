const { checkLogin } = require('./login');

const sampleUsers = [
  { email: 'thuthu1@tlu.edu.vn', password: '123', role: 'ThuThu', active: true },
  { email: 'sv01@tlu.edu.vn', password: '123', role: 'DocGia', active: true },
];

console.log('1. ThuThu:', checkLogin({ email: 'thuthu1@tlu.edu.vn', password: '123' }, sampleUsers));
console.log('2. DocGia:', checkLogin({ email: 'sv01@tlu.edu.vn', password: '123' }, sampleUsers));
console.log('3. Sai pass:', checkLogin({ email: 'sv01@tlu.edu.vn', password: 'sai' }, sampleUsers));
console.log('4. Bo trong:', checkLogin({ email: '', password: '' }, sampleUsers));``