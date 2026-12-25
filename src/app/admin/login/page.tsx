import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Giriş" };

export default async function LoginPage() {
  if (await getSessionUser()) redirect("/admin");
  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-ink lg:block">
        <span aria-hidden="true" className="heat-floor absolute -right-1/4 -bottom-1/3 h-full w-full" />
        <div className="relative flex h-full flex-col justify-between p-12 text-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/biwool-beyaz.svg" alt="Biwool" width={208} height={60} />
          <p className="max-w-sm font-display text-3xl leading-tight font-semibold">Sayfalarınızı, yazılarınızı ve taleplerinizi tek yerden yönetin.</p>
        </div>
      </div>
      <div className="flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-sm">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/biwool-siyah.svg" alt="Biwool" width={156} height={45} className="lg:hidden" />
          <h1 className="mt-6 text-2xl font-semibold lg:mt-0">Yönetim paneli</h1>
          <p className="mt-2 text-sm text-neutral-500">Devam etmek için giriş yapın.</p>
          <div className="mt-8">
            <LoginForm />
          </div>
        </div>
      </div>
    </main>
  );
}
