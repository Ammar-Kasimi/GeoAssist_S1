import User from '../models/User.js';

class UserRepository {
  findUser(email) {
    return User.findOne({ email });
  }

  findById(id) {
    return User.findById(id);
  }

  updateById(id, data) {
    return User.findByIdAndUpdate(id, data, {
      new: true,
      runValidators: true,
    });
  }
}

export default new UserRepository();
