import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const path = req.nextUrl.pathname;

    // Allow access to auth pages for unauthenticated users
    if (path.startsWith("/") || path.startsWith("/register")) {
      return NextResponse.next();
    }

    // Redirect to login if not authenticated
    if (!token) {
      return NextResponse.redirect(new URL("/", req.url));
    }

    // Check if user has completed profile
    if (
      !token.hasVendorProfile &&
      !token.hasSupplierProfile &&
      !path.startsWith("/register") &&
      !path.startsWith("/api") &&
      path !== "/"
    ) {
      return NextResponse.redirect(new URL("/register", req.url));
    }

    // Role-based access control

    // Protect supplier routes - only suppliers can access
    if (path.startsWith("/supplier") && token.role !== "SUPPLIER") {
      return NextResponse.redirect(new URL("/", req.url));
    }

    // Protect vendor routes - suppliers should not access vendor-specific pages
    const vendorOnlyRoutes = ["/orders", "/cart", "/checkout", "/profile"];
    const isVendorRoute = vendorOnlyRoutes.some(route => path.startsWith(route));

    if (isVendorRoute && token.role === "SUPPLIER") {
      return NextResponse.redirect(new URL("/supplier/dashboard", req.url));
    }

    // Protect admin routes
    if (path.startsWith("/admin") && token.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/", req.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const path = req.nextUrl.pathname;

        // Public routes
        if (
          path === "/" ||
          path.startsWith("/login") ||
          path.startsWith("/about") ||
          path.startsWith("/terms") ||
          path.startsWith("/privacy") ||
          path.startsWith("/contact") ||
          path.startsWith("/api/auth") ||
          path.startsWith("/_next") ||
          path.startsWith("/favicon")
        ) {
          return true;
        }

        // Protected routes require authentication
        return !!token;
      },
    },
  }
);

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
