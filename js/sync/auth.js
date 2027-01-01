// Chỉ hai danh tính giả, không gửi email hoặc nhận thông tin đăng nhập thật.
{
  TT.syncDemo.auth = (clock = Date.now) => {
    let challenge;
    return {
      request(uid) { challenge = {uid,expires:clock()+60000}; },
      login(uid,method,code) {
        if (!['A','B'].includes(uid)) throw Error('Tài khoản không hợp lệ');
        if (method === 'otp') {
          if (challenge?.uid !== uid || clock() >= challenge.expires || code !== '123456')
            throw Error('Mã thử sai hoặc hết hạn');
        } else if (method !== 'google') throw Error('Cách đăng nhập không hợp lệ');
        challenge = null;
        return uid;
      },
      clear() { challenge = null; }
    };
  };
}
