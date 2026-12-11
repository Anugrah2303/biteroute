"use client";

import Link from "next/link";
import Modal from "@/components/ui/Modal";
import { IProduct } from "@/interfaces";
import ProductConfigurator from "./ProductConfigurator";

interface ProductModalProps {
  product: IProduct | null;
  onClose: () => void;
}

export default function ProductModal({ product, onClose }: ProductModalProps) {
  return (
    <Modal open={Boolean(product)} onClose={onClose} title={product?.name}>
      {product && (
        <div className="space-y-4">
          <img src={product.image} alt={product.name} className="h-48 w-full rounded-xl object-cover" />
          {product.description && <p className="text-sm text-stone-600">{product.description}</p>}
          <ProductConfigurator product={product} onAdded={onClose} />
          <Link href={`/product/${product._id}`} onClick={onClose} className="block text-center text-sm font-medium text-brand-600 hover:underline">
            View full details
          </Link>
        </div>
      )}
    </Modal>
  );
}
