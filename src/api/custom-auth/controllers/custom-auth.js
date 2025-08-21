module.exports = {
  // REGISTER
  async register(ctx) {
    const { username, email, password, phone } = ctx.request.body;

    if (!username || !email || !password) {
      return ctx.badRequest("Username, email and password are required");
    }

    // Check if user already exists
    const existingUser = await strapi.db
      .query("plugin::users-permissions.user")
      .findOne({ where: { email: email.toLowerCase() } });

    if (existingUser) {
      return ctx.badRequest("Email already registered");
    }

    // Create user
    const user = await strapi
      .plugin("users-permissions")
      .service("user")
      .add({
        username,
        email: email.toLowerCase(),
        password,
        phone,
      });

    // Issue JWT
    const jwt = strapi
      .plugin("users-permissions")
      .service("jwt")
      .issue({ id: user.id });

    // Remove sensitive fields
    delete user.password;
    delete user.resetPasswordToken;
    delete user.confirmationToken;

    ctx.body = { jwt, user };
  },

  // LOGIN
  async login(ctx) {
    const { identifier, password } = ctx.request.body;

    if (!identifier || !password) {
      return ctx.badRequest(
        "Identifier (email, username, or phone) and password are required"
      );
    }

    // Find user by email OR username OR phone
    const user = await strapi.db
      .query("plugin::users-permissions.user")
      .findOne({
        where: {
          $or: [
            { email: identifier.toLowerCase() },
            { username: identifier },
            { phone: identifier },
          ],
        },
      });

    if (!user) {
      return ctx.badRequest("User not found");
    }

    // Validate password
    const validPassword = await strapi
      .plugin("users-permissions")
      .service("user")
      .validatePassword(password, user.password);

    if (!validPassword) {
      return ctx.badRequest("Invalid password");
    }

    // Issue JWT
    const jwt = strapi
      .plugin("users-permissions")
      .service("jwt")
      .issue({ id: user.id });

    // Remove sensitive fields
    delete user.password;
    delete user.resetPasswordToken;
    delete user.confirmationToken;

    ctx.body = { jwt, user };
  },
};
