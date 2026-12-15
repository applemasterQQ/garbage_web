export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname === "daily-tools-tw.pages.dev") {
      url.protocol = "https:";
      url.host = "garbagetools.com";
      return Response.redirect(url.href, 301);
    }
    return env.ASSETS.fetch(request);
  }
};
