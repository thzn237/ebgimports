export function exigirAdmin(req, res, next) {
  if (req.session?.admin === true) {
    return next();
  }

  return res.status(401).json({
    erro: "Acesso não autorizado."
  });
}