import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ProductCard from "./ProductCard";
import instance from "../utils/axios";

export const RelatedProducts = ({ productTitle, productId }) => {
  const [relatedProducts, setRelatedProducts] = useState([]);
  useEffect(() => {
    async function getRelatedProducts() {
      try {
        const {
          data: {
            data: { products },
          },
        } = await instance.get("/products/get-related-products", {
          params: { title: productTitle, id: productId },
        });
        setRelatedProducts(products);
      } catch (error) {
        console.error("Error fetching related products:", error);
        setRelatedProducts([]); // Optionally set to an empty array in case of failure
      }
    }
    if (productTitle && productId) {
      getRelatedProducts();
    }
  }, [productTitle, productId]);
  return (
    <div>
      <div className="pt-10">
        <h1 className="text-4xl font-merriweather font-semibold mb-3">
          Related Products
        </h1>
        <div className="grid md:grid-cols-3 lg:grid-cols-4 justify-center">
          {relatedProducts.map((product) => {
            return (
              <React.Fragment key={product._id}>
                <Link to={`/product/${product._id}`}>
                  <div className="p-2.5">
                    <ProductCard
                      title={product.title}
                      name={product.name}
                      price={product.price}
                      sale={product.sale}
                      sale_price={product.sale_price}
                      small_image_url={product.small_image_url}
                    />
                  </div>
                </Link>
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
};
