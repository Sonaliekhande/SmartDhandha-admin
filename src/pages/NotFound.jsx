import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";

export default function NotFound() {
  const heading = useRef(null);

  useEffect(() => {
    heading.current.focus();
  }, []);

  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 px-6 text-center text-slate-900">
      <div>
        <h1 ref={heading} tabIndex={-1} className="text-3xl font-bold outline-none">
          <span className="mb-4 block text-7xl text-blue-700">404</span>{" "}
          Page not found
        </h1>
        <p className="mt-4 text-slate-600">
          Check the address or use one of the links below.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link tabIndex={0} to="/" className="rounded-lg bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700">
            Go home
          </Link>
          <Link tabIndex={0} to="/login" className="rounded-lg px-5 py-3 font-semibold text-blue-700 underline underline-offset-4 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700">
            Log in
          </Link>
        </div>
      </div>
    </main>
  );
}
