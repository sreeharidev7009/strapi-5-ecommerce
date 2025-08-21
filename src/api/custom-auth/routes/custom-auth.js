module.exports = {
  routes: [
    {
      method: "POST",
      path: "/auth/register",
      handler: "custom-auth.register",
      config: { auth: false },
    },
    {
      method: "POST",
      path: "/auth/login",
      handler: "custom-auth.login",
      config: { auth: false },
    },
  ],
};
