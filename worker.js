export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/status") {
      return Response.json({
        company: "Kolpa Holding",
        agent: "Özgür Bey",
        role: "Genel Müdür",
        server: "online",
        apiConfigured: Boolean(env.OPENAI_API_KEY),
        version: "1.0.0"
      }, {
        headers: {
          "Cache-Control": "no-store"
        }
      });
    }

    return env.ASSETS.fetch(request);
  }
};
