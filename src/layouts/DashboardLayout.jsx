import { useEffect, useRef, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Navbar from "../components/layout/Navbar";

export default function DashboardLayout() {
  const dialog = useRef(null);
  const trigger = useRef(null);
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    dialog.current.close();
    const desktop = matchMedia("(min-width: 48rem)");
    const close = () => dialog.current?.close();
    desktop.addEventListener("change", close);
    return () => desktop.removeEventListener("change", close);
  }, [pathname]);

  return (
    <div className="flex h-dvh bg-gray-50">
      <a href="#workspace" className="sr-only focus:not-sr-only">Skip to content</a>
      <div className="hidden w-64 shrink-0 bg-white shadow-md md:block"><Navbar /></div>
      <dialog ref={dialog} id="mobile-nav" aria-label="Business navigation"
        onClose={() => { setOpen(false); trigger.current?.focus(); }}
        className="m-0 h-dvh max-h-none w-72 backdrop:bg-black/50">
        <div className="flex h-full flex-col">
          <button className="p-3 text-blue-900" onClick={() => dialog.current.close()}>Close menu</button>
          {open && <div className="min-h-0 flex-1 overflow-auto" onClick={event => {
            if (event.target.closest("a")) dialog.current.close();
          }}><Navbar /></div>}
        </div>
      </dialog>
      <div className="flex min-w-0 flex-1 flex-col">
        <button ref={trigger} aria-expanded={open} aria-controls="mobile-nav" aria-haspopup="dialog"
          className="self-start p-3 font-semibold text-blue-900 md:hidden"
          onClick={() => { setOpen(true); dialog.current.showModal(); }}>Menu</button>
        <main id="workspace" tabIndex={-1} className="flex-1 overflow-auto p-3 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
