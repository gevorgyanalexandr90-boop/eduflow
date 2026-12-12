import { UserModel } from '../models/userModel.js';
import { AppError } from '../utils/AppError.js';
import { hashPassword, signToken, verifyPassword } from '../utils/security.js';
import { PLANS } from '../config/plans.js';

const session = (user) => ({ token: signToken({ sub: user.id, role: user.role }), user });

export function register(req, res) {
  const { name, email, password, plan } = req.body;
  if (UserModel.emailExists(email)) {
    throw AppError.conflict('An account with this email already exists. Try signing in instead.');
  }
  const user = UserModel.create({ name, email, passwordHash: hashPassword(password), plan: plan || 'free' });
  UserModel.touchLogin(user.id);
  res.status(201).json(session(UserModel.findById(user.id)));
}

export function login(req, res) {
  const { email, password } = req.body;
  const record = UserModel.findByEmailWithHash(email);
  // Same message for unknown email and wrong password, so accounts can't be enumerated.
  if (!record || !verifyPassword(password, record.password_hash)) {
    throw AppError.unauthorized('Incorrect email or password');
  }
  UserModel.touchLogin(record.id);
  res.json(session(UserModel.findById(record.id)));
}

export function me(req, res) {
  res.json({ user: req.user });
}

export function updateProfile(req, res) {
  const user = UserModel.updateProfile(req.user.id, req.body);
  res.json({ user });
}

export function changePassword(req, res) {
  const { currentPassword, newPassword } = req.body;
  const hash = UserModel.getPasswordHash(req.user.id);
  if (!verifyPassword(currentPassword, hash)) {
    throw AppError.badRequest('Your current password is incorrect', { currentPassword: 'Incorrect password' });
  }
  if (currentPassword === newPassword) {
    throw AppError.badRequest('Choose a password you have not used for this account', { newPassword: 'Must differ from the current password' });
  }
  UserModel.updatePassword(req.user.id, hashPassword(newPassword));
  res.json({ message: 'Password updated' });
}

export function changePlan(req, res) {
  const { plan } = req.body;
  const user = UserModel.updatePlan(req.user.id, plan);
  const planInfo = PLANS.find((p) => p.id === plan);
  res.json({ user, message: `You're now on the ${planInfo.name} plan` });
}

export function listPlans(_req, res) {
  res.json({ plans: PLANS });
}
