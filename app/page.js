import Link from "next/link";

export default function HomePage() {
  return (
    <div className="text-center">
      <div className="max-w-md mx-auto bg-white rounded-lg shadow-md p-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">
          Welcome to SaaS Notes
        </h1>
        <p className="text-gray-600 mb-8">
          Manage your notes with ease in our multi-tenant application.
        </p>
        <div className="space-y-4">
          <Link
            href="/login"
            className="w-full bg-primary-600 text-white py-2 px-4 rounded-md hover:bg-primary-700 transition duration-200 block"
          >
            Login
          </Link>
          <Link
            href="/signup"
            className="w-full bg-gray-200 text-gray-800 py-2 px-4 rounded-md hover:bg-gray-300 transition duration-200 block"
          >
            Sign Up
          </Link>
        </div>
      </div>
    </div>
  );
}
