import Link from "next/link";

export default function FishNotFound() {
  return (
    <main className="grid min-h-svh place-items-center px-4 text-center">
      <div>
        <p className="font-display text-6xl font-bold text-metal">404</p>
        <h1 className="mt-4 font-display text-2xl font-semibold text-silver">This product is not available</h1>
        <p className="mt-2 text-mist">It may have been sold out or renamed.</p>
        <Link href="/products" className="btn btn-primary mt-8 px-6 py-3 text-sm">
          See all products
        </Link>
      </div>
    </main>
  );
}
