import { Link } from "react-router";
import { ROUTES } from "@/config/routes";

export function NotFoundPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 text-center motion-safe:animate-fade-in">
      <title>Page not found · MediFlow</title>

      <p className="text-sm font-semibold text-primary">404</p>
      <h1 className="mt-2 text-2xl font-semibold text-fg">Page not found</h1>
      <p className="mt-2 text-fg-muted">
        The page you are looking for does not exist.
      </p>
      <Link
        to={ROUTES.home}
        className="mt-6 text-sm font-medium text-primary hover:text-primary-hover hover:underline"
      >
        Go to home page
      </Link>
    </main>
  );
}
