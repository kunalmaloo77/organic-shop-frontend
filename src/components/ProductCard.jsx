import React from "react";

const ProductCard = (props) => {
  const isOnSale = Boolean(props.sale && props.sale_price);
  const discount = isOnSale
    ? Math.round((1 - Number(props.sale_price) / Number(props.price)) * 100)
    : 0;
  return (
    <>
      <div className="flex flex-col">
        <div className="relative w-full aspect-[1/1] overflow-hidden">
          <div className="absolute top-2 left-2 z-10 flex flex-col items-start gap-1">
            {isOnSale && (
              <span className="rounded bg-secondary-nature px-2 py-1 text-xs font-semibold uppercase tracking-wide text-white">
                Sale{discount > 0 ? ` -${discount}%` : ""}
              </span>
            )}
            {props.stock <= 0 && (
              <span className="rounded bg-red-600 px-2 py-1 text-xs font-semibold text-white">
                Out of stock
              </span>
            )}
          </div>
          <img
            src={props.small_image_url}
            className="w-full h-full object-contain"
            alt={props.name}
          />
        </div>

        <div className="flex items-center flex-col">
          <p className="opacity-50">{props.title}</p>
          <p className="font-medium text-lg">{props.name}</p>
          <p>✰✰✰✰✰</p>
          <p className="font-medium">
            {isOnSale ? (
              <span className="flex items-center gap-2">
                <span className="text-gray-500 line-through">
                  ₹{props.price}
                </span>
                <span className="text-gray-900 font-semibold">
                  ₹{props.sale_price}
                </span>
              </span>
            ) : (
              <span className="text-gray-900 font-semibold">
                ₹{props.price}
              </span>
            )}
          </p>
        </div>
      </div>
    </>
  );
};

export default ProductCard;
