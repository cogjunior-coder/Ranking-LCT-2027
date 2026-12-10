// GET /api/push-key → chave pública para o celular se inscrever nas notificações
const { admin, vapid, json } = require('./_lib');
module.exports = async (req, res) => {
  try { const k = await vapid(admin()); json(res, 200, { publicKey: k.public_key }); }
  catch (e) { json(res, e.status || 500, { error: e.message }); }
};
