import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Footer from "./Footer";
import { useDispatch, useSelector } from "react-redux";
import {
  addtocartAction,
  totalQuantityAction,
  updateItemQuantity,
} from "../features/addtocartSlice";
import { ProductDetails } from "./productDetails";
import { LoaderCircle } from "lucide-react";
import { startLoading, stopLoading } from "../features/loadingSlice";
import ProgressiveImage from "./ProgressiveImage";
import instance from "../utils/axios";
import Header from "./Header/Header";
import { toast } from "react-toastify";

const ProductPage = () => {
  const { id } = useParams();
  const [value, setValue] = useState(1);
  const dispatch = useDispatch();
  const [product, setProduct] = useState({});
  const cartItems = useSelector((state) => state.addtocart.items);
  const isLoading = useSelector((state) => state.loading.isLoading);

  useEffect(() => {
    async function getProduct() {
      try {
        setProduct(null);
        dispatch(startLoading());
        const {
          data: { data },
        } = await instance.get(`/products/${id}`);
        setProduct(data);
      } catch (error) {
        console.error(error);
      } finally {
        dispatch(stopLoading());
      }
    }
    getProduct();
  }, [id]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <LoaderCircle className="animate-spin text-nature-green w-10 h-10" />
      </div>
    );
  }

  if (!product) {
    return (
      <>
        <Header />
        <div className="bg-content-background py-20 text-center">
          <p className="font-merriweather text-2xl">Product not found</p>
        </div>
        <Footer />
      </>
    );
  }

  const outOfStock = !(product.stock > 0);

  const handleChange = (e) => {
    setValue(parseInt(e.target.value));
  };

  const handleAddToCart = (e) => {
    e.preventDefault();
    if (!product || !product._id) return;
    if (!Number.isInteger(value) || value < 1) {
      toast.error("Enter a valid quantity");
      return;
    }
    const inCart = cartItems.find((item) => item._id === product._id);
    const cartQuantity = inCart ? Number(inCart.quantity) : 0;
    if (cartQuantity + value > product.stock) {
      toast.error(
        cartQuantity > 0
          ? `Only ${product.stock} available, you already have ${cartQuantity} in your cart`
          : `Only ${product.stock} available`,
      );
      return;
    }
    let alreadyPresent = false;
    if (cartItems) {
      alreadyPresent = cartItems.find((item) => {
        return item._id === product._id;
      });
    }
    if (alreadyPresent) {
      dispatch(updateItemQuantity({ id: product._id, quantity: value }));
      dispatch(totalQuantityAction(value));
      // localStorage.setItem('items', JSON.stringify(updatedCartItems));
    } else {
      const newItem = {
        ...product,
        quantity: value,
      };
      dispatch(addtocartAction(newItem));
      dispatch(totalQuantityAction(value));
    }
    setValue(1);
  };
  return (
    <>
      <Header />
      <div className="bg-content-background">
        <div className="flex m-auto max-w-[1240px] p-5">
          <div className="mt-8">
            <div className="flex flex-col md:flex-row">
              <div>
                <ProgressiveImage
                  lowResSrc={product.small_image_url}
                  highResSrc={product.image_url}
                  alt={`${product.name}`}
                />
              </div>
              <div className="md:pl-10 md:w-1/2">
                {product.sale && product.sale_price && (
                  <span className="mb-3 inline-block rounded bg-secondary-nature px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white">
                    On Sale
                  </span>
                )}
                <h1 className="font-merriweather font-bold text-3xl mb-4">
                  {product.name}
                </h1>
                <div className="mb-3">
                  <h2 className="font-merriweather font-bold text-2xl inline">
                    {product.sale && product.sale_price ? (
                      <span className="flex items-center gap-3">
                        <span className="text-gray-500 line-through text-2xl">
                          ₹{product.price}
                        </span>
                        <span className="text-2xl text-gray-900 font-semibold">
                          ₹{product.sale_price}
                        </span>
                      </span>
                    ) : (
                      <span>₹{product.price}</span>
                    )}
                  </h2>
                  <h3 className="inline"> + Free Shipping</h3>
                </div>

                <p className="mb-4">{product.description}</p>

                <form onSubmit={handleAddToCart}>
                  <div className="mb-5 md:inline">
                    <label htmlFor={`quantity_${product._id}`}></label>
                    <input
                      type="number"
                      id={`quantity_${product._id}`}
                      name="quantity"
                      autoComplete="off"
                      className="w-14 p-2 mr-12"
                      value={value}
                      min={1}
                      max={product.stock}
                      disabled={outOfStock}
                      onChange={handleChange}
                    />
                  </div>
                  <button
                    type="submit"
                    name="add_to_cart"
                    disabled={outOfStock}
                    className="w-64 p-2 rounded-lg bg-secondary-nature text-white inline hover:bg-nature-dark disabled:bg-gray-400 disabled:cursor-not-allowed"
                  >
                    {outOfStock ? "Out of stock" : "Add to Cart"}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
        {product && (
          <ProductDetails
            key={product._id}
            description={product.description}
            productName={product.name}
            productId={product._id}
            productTitle={product.title}
          />
        )}
      </div>
      <Footer />
    </>
  );
};

export default ProductPage;
