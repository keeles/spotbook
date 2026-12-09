import { Form, Link } from "@inertiajs/react";
import AuthCard from "@/auth/auth-card";
import AuthField from "@/auth/auth-field";
import Layout from "@/layout";

export default function Register() {
  return (
    <Layout>
      <AuthCard
        title="Create an account"
        subtitle="Join SpotBook to share spots and meet the homies."
        footer={
          <>
            {"Already have an account? "}
            <Link
              href="/login"
              className="font-medium text-ink underline-offset-4 hover:underline"
            >
              {"Log in"}
            </Link>
          </>
        }
      >
        <Form action="/register" method="post" className="space-y-5">
          {({ errors, processing }) => (
            <>
              <AuthField
                id="name"
                label="Name"
                name="name"
                autoComplete="name"
                placeholder="Your name"
                error={errors.name}
                required
              />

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
                autoComplete="new-password"
                error={errors.password}
                required
              />

              <button
                type="submit"
                disabled={processing}
                className="w-full rounded-full bg-ink px-5 py-3 text-sm font-medium text-white transition hover:bg-ink/90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {processing ? "Creating account..." : "Create account"}
              </button>
            </>
          )}
        </Form>
      </AuthCard>
    </Layout>
  );
}
