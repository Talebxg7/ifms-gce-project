import { loginAction } from '@/app/actions';

export default function LoginPage({ searchParams }) {
  const hasError = searchParams.error === '1';

  return (
    <main className="flex min-h-screen items-center justify-center bg-gce-dark p-8">
      <form
        action={loginAction}
        className="w-full max-w-sm space-y-4 rounded bg-white/10 p-6 text-white"
      >
        <h1 className="text-2xl font-bold">GCE Fleet Login</h1>

        {hasError && (
          <p className="rounded bg-red-600 p-2 text-sm">
            Wrong username or password.
          </p>
        )}

        <input
          name="username"
          required
          placeholder="Username"
          className="w-full rounded p-2 text-black"
        />

        <input
          name="password"
          type="password"
          required
          placeholder="Password"
          className="w-full rounded p-2 text-black"
        />

        <button className="w-full rounded bg-gce p-2 font-semibold">
          Log in
        </button>
      </form>
    </main>
  );
}
