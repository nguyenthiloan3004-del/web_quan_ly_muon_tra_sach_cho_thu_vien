const ERR = 'Email hoặc mật khẩu không chính xác';

function checkLogin({ email, password }, users) {
  const cleanEmail = (email || '').trim().toLowerCase();
  const cleanPass = password || '';

  if (!cleanEmail || !cleanPass) {
    return { ok: false, message: ERR };
  }

  const user = users.find((u) => u.email.toLowerCase() === cleanEmail);
  if (!user || !user.active || user.password !== cleanPass) {
    return { ok: false, message: ERR };
  }

  return {
    ok: true,
    role: user.role,
    redirectTo: user.role === 'ThuThu' ? '/admin' : '/catalog',
  };
}

module.exports = { checkLogin };
