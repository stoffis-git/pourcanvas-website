// www.pourcanvas.com -> https://pourcanvas.com (308, path + query kept), as vercel.json did.
export default {
  fetch(request: Request): Response {
    const url = new URL(request.url);
    return Response.redirect(`https://pourcanvas.com${url.pathname}${url.search}`, 308);
  },
};
