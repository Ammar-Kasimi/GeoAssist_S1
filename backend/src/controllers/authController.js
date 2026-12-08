import authService from '../services/authService.js';

class AuthController {
  async login(req, res) {
    const result = await authService.login(req.body.email, req.body.motDePasse);
    res.status(200).json(result);
  }

  async getMe(req, res) {
    const user = await authService.getMe(req.user.id);
    res.status(200).json(user);
  }
}

export default new AuthController();
