import { ApiError } from '../utils/ApiError.js';
import { verifyToken } from '../utils/token.js';
import { usersRepository } from '../repositories/users.repository.js';

export function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return next(ApiError.unauthorized('Требуется авторизация'));
  }

  let payload;
  try {
    payload = verifyToken(token);
  } catch (error) {
    return next(ApiError.unauthorized('Сессия недействительна, войдите заново'));
  }

  const user = usersRepository.findById(Number(payload.sub));

  if (!user) {
    return next(ApiError.unauthorized('Пользователь не найден'));
  }

  req.user = user;
  next();
}