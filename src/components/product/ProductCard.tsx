import Link from "next/link";
import { IProduct } from "@/interfaces";
import { formatPrice } from "@/utils/format";

interface ProductCardProps {
  product: IProduct;
  onSelect: (product: IProduct) => void;
}

export default function ProductCard({ product, onSelect }: ProductCardProps) {
  const startingPrice = product.sizes.length > 0 ? Math.min(...product.sizes.map((s) => s.price)) : product.basePrice;

  return (
    <div className="card overflow-hidden transition hover:shadow-md">
      <Link href={`/product/${product._id}`} className="relative block">
        <img src={product.image} alt={product.name} className="h-44 w-full object-cover" />
        <span
          className={`absolute left-3 top-3 flex h-5 w-5 items-center justify-center rounded border-2 bg-white ${
            product.isVeg ? "border-green-600" : "border-red-600"
          }`}
        >
          <span className={`h-2.5 w-2.5 rounded-full ${product.isVeg ? "bg-green-600" : "bg-red-600"}`} />
        </span>
      </Link>
      <div className="p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-brand-600">{product.category?.name}</p>
        <Link href={`/product/${product._id}`} className="mt-1 block truncate font-semibold hover:text-brand-600">
          {product.name}
        </Link>
        <div className="mt-3 flex items-center justify-between">
          <p className="font-bold">
            {product.sizes.length > 0 && <span className="mr-1 text-xs font-normal text-stone-500">from</span>}
            {formatPrice(startingPrice)}
          </p>
          <button
            onClick={() => onSelect(product)}
            disabled={!product.isAvailable}
            className="rounded-lg bg-brand-500 px-3 py-1.5 text-sm font-medium text-white hover:bg-brand-600 disabled:bg-stone-300"
          >
            {product.isAvailable ? "Add" : "Sold out"}
          </button>
        </div>
      </div>
    </div>
  );
}
