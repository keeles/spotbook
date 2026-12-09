import { Form, Link } from "@inertiajs/react";
import AuthCard from "@/auth/auth-card";
import AuthField from "@/auth/auth-field";
import Layout from "@/layout";

export default function Login() {
  return (
    <Layout>
      <AuthCard
        title="Welcome back"
        subtitle="Log in to add spots and keep up with the homies."
        footer={
          <>
            {"New here? "}
            <Link
              href="/register"
              className="font-medium text-ink underline-offset-4 hover:underline"
            >
              {"Create an account"}
            </Link>
          </>
        }
      >
        <Form action="/login" method="post" className="space-y-5">
          {({ errors, processing }) => (
            <>
              <AuthField
                id="email"
                label="Email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                error={errors.email}
                required
              />

              <AuthField
                id="password"
                label="Password"
                name="password"
                type="password"
                autoComplete="current-password"
                error={errors.password}
                required
              />

              <label className="flex items-center gap-2 text-sm text-muted">
                <input
                  type="checkbox"
                  name="remember"
                  value="true"
                  className="h-4 w-4 rounded border-ink/30 accent-brand"
                />
                {"Remember me"}
              </label>

              <button
                type="submit"
                disabled={processing}
                className="w-full rounded-full bg-ink px-5 py-3 text-sm font-medium text-white transition hover:bg-ink/90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {processing ? "Logging in..." : "Log in"}
              </button>
            </>
          )}
        </Form>
      </AuthCard>
    </Layout>
  );
}
