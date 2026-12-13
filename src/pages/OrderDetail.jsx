import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import Header from "../components/Header/Header";
import Footer from "../components/Footer";
import instance from "../utils/axios";
import { formatDate } from "../utils/utils";

const OrderDetail = () => {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchOrderDetails();
  }, [orderId]);

  const fetchOrderDetails = async () => {
    try {
      const {
        data: {
          data: { order },
        },
      } = await instance.get(`/orders/${orderId}`);
      setOrder(order);
      setLoading(false);
    } catch (error) {
      console.error("Failed to fetch order details:", error);
      setLoading(false);
    }
  };

  const loadScript = (src) => {
    return new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = src;
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleCancelOrder = async () => {
    if (!window.confirm("Are you sure you want to cancel this order?")) return;
    try {
      await instance.patch("/orders/cancel", { id: orderId });
      alert("Order cancelled successfully.");
      navigate("/orders");
    } catch (error) {
      console.error("Failed to cancel order:", error);
      alert(
        error.response?.data?.message ||
          "Failed to cancel order. Please try again.",
      );
    }
  };

  // Function to display Razorpay checkout
  const displayRazorpay = async (razorpayOrderId = order.razorpayOrderId) => {
    try {
      const res = await loadScript(
        "https://checkout.razorpay.com/v1/checkout.js",
      );

      if (!res) {
        alert("Razorpay SDK failed to load. Are you online?");
        return;
      }

      if (!razorpayOrderId) {
        alert("Order not found");
        return;
      }

      const options = {
        key: import.meta.env.VITE_RAZOR_PAY_API_KEY,
        amount: order.amount,
        currency: "INR",
        name: "Organic Store",
        description: "Order Payment",
        order_id: razorpayOrderId,
        handler: async function (response) {
          const verificationRes = await instance.post("/orders/verify-order", {
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_order_id: response.razorpay_order_id,
            razorpay_signature: response.razorpay_signature,
          });

          if (verificationRes.status === 200) {
            window.location.href = "/orders";
          } else {
            alert("Payment verification failed. Please contact support.");
          }
        },
        prefill: {
          name:
            order.billingDetails.firstName +
            " " +
            order.billingDetails.lastName,
          email: order.billingDetails.email,
          contact: order.billingDetails.phone,
        },
        theme: {
          color: "#6a9739",
        },
      };
      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (error) {
      console.log(error);
      if (error.response?.status === 401) {
        alert("Please login to continue");
        window.location.href = "/login";
      } else {
        alert(
          "An error occurred while processing your payment. Please try again.",
        );
      }
    }
  };

  // Cash-on-delivery orders can be paid online any time before delivery
  const payCodOnline = async () => {
    try {
      const { data } = await instance.post(`/orders/${order._id}/pay-online`);
      await displayRazorpay(data.data.razorpayOrderId);
    } catch (error) {
      alert(
        error.response?.data?.message ?? "Could not start payment. Please try again.",
      );
    }
  };

  if (loading) {
    return (
      <div>
        <Header />
        <div className="min-h-screen flex justify-center items-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-secondary-nature"></div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!order) {
    return (
      <div>
        <Header />
        <div className="min-h-[calc(100vh-5rem)] flex flex-col justify-center items-center">
          <h2 className="text-2xl font-merriweather">Order not found</h2>
          <Link to="/" className="mt-4 text-secondary-nature hover:underline">
            Return to Home
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div>
      <Header />
      <div className="bg-content-background">
        <div className="max-w-[1200px] mx-auto pt-20 pb-32 px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
            <div className="border p-4">
              <p className="text-sm text-gray-600">Order Number:</p>
              <p className="font-bold">
                #{order._id.substring(order._id.length - 8)}
              </p>
            </div>
            <div className="border p-4">
              <p className="text-sm text-gray-600">Date:</p>
              <p className="font-bold">
                {formatDate(order.createdAt || new Date())}
              </p>
            </div>
            <div className="border p-4">
              <p className="text-sm text-gray-600">Total:</p>
              <p className="font-bold">₹{order.amount}.00</p>
            </div>
            <div className="border p-4">
              <p className="text-sm text-gray-600">Payment Method:</p>
              <p className="font-bold">
                {order.paymentMethod === "online"
                  ? "Online Payment"
                  : order.status === "PAYMENT_SUCCESS"
                    ? "Cash on Delivery (paid online)"
                    : "Cash on Delivery"}
              </p>
            </div>
            <div className="border p-4">
              <p className="text-sm text-gray-600">Status:</p>
              <p className="font-bold">{order.status}</p>
            </div>
            {(order.status === "CREATED" || order.status === "PENDING") && (
              <button
                className="bg-red-600 py-3 px-6 rounded-md text-white font-medium hover:bg-red-700 transition-colors duration-200"
                onClick={handleCancelOrder}
              >
                CANCEL ORDER
              </button>
            )}
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-merriweather font-semibold mb-4">
              Order Details
            </h2>
            <div className="overflow-x-auto">
              <table className="min-w-full bg-white border">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="py-3 px-4 text-left border-b">Product</th>
                    <th className="py-3 px-4 text-left border-b">Quantity</th>
                    <th className="py-3 px-4 text-right border-b">Price</th>
                    <th className="py-3 px-4 text-right border-b">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {order.items.map((item, index) => (
                    <tr key={index}>
                      <td className="py-3 px-4 border-b">
                        {item.productId.name || `Product #${item.product._id}`}
                      </td>
                      <td className="py-3 px-4 border-b">{item.quantity}</td>
                      <td className="py-3 px-4 text-right border-b">
                        ₹{item.price ?? item.productId.price}.00
                      </td>
                      <td className="py-3 px-4 text-right border-b">
                        ₹{(item.price ?? item.productId.price) * item.quantity}.00
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-gray-50">
                    <td
                      colSpan="3"
                      className="py-3 px-4 text-right border-b font-semibold"
                    >
                      Subtotal:
                    </td>
                    <td className="py-3 px-4 text-right border-b">
                      ₹{order.amount}.00
                    </td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td
                      colSpan="3"
                      className="py-3 px-4 text-right border-b font-semibold"
                    >
                      Total:
                    </td>
                    <td className="py-3 px-4 text-right border-b font-bold">
                      ₹{order.amount}.00
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-xl font-merriweather font-semibold mb-4">
                Billing Address
              </h3>
              <div className="border p-4">
                <p>
                  {order.billingDetails.firstName}{" "}
                  {order.billingDetails.lastName}
                </p>
                <p>{order.billingDetails.address}</p>
                {order.billingDetails.addressOptional && (
                  <p>{order.billingDetails.addressOptional}</p>
                )}
                <p>
                  {order.billingDetails.city}, {order.billingDetails.state}{" "}
                  {order.billingDetails.pincode}
                </p>
                <p>Phone: {order.billingDetails.phone}</p>
                <p>Email: {order.billingDetails.email}</p>
              </div>
            </div>

            {/* Check payment instructions */}
            {order.paymentMethod === "check" && (
              <div>
                <h3 className="text-xl font-merriweather font-semibold mb-4">
                  Payment Instructions
                </h3>
                <div className="border p-4 bg-yellow-50">
                  <p className="mb-2 font-semibold">
                    Please send your check to:
                  </p>
                  <p>Organic Store</p>
                  <p>123 Store Street</p>
                  <p>Store Town, ST 12345</p>
                  <p className="mt-4">
                    Please include your order number in the memo line: #
                    {order._id.substring(order._id.length - 8)}
                  </p>
                </div>
              </div>
            )}

            {/* COD instructions */}
            {order.paymentMethod === "cash" && order.status === "PAYMENT_PENDING" && (
              <div>
                <h3 className="text-xl font-merriweather font-semibold mb-4">
                  Delivery Information
                </h3>
                <div className="border p-4 bg-blue-50">
                  <p>Your order will be delivered within 3-5 business days.</p>
                  <p className="mt-2">
                    Please have the exact amount (₹{order.amount}.00) ready for
                    the delivery person, or pay online now with the button below.
                  </p>
                </div>
              </div>
            )}
          </div>
          {order.paymentMethod === "cash" && order.status === "PAYMENT_PENDING" ? (
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                className="bg-secondary-nature py-3 px-6 rounded-md text-white font-medium hover:bg-nature-dark transition-colors duration-200"
                onClick={payCodOnline}
              >
                PAY ONLINE NOW
              </button>
              <span className="text-sm text-gray-600">
                Skip the cash — pay with UPI, card or netbanking before delivery.
              </span>
            </div>
          ) : order.paymentMethod === "online" && order.status === "CREATED" ? (
            <div className="mt-8">
              <button
                className="bg-secondary-nature py-3 px-6 rounded-md text-white font-medium hover:bg-nature-dark transition-colors duration-200"
                onClick={() => displayRazorpay()}
              >
                PAY NOW
              </button>
            </div>
          ) : (
            <div className="mt-8">
              <Link
                to="/product-category/shop"
                className="bg-secondary-nature py-3 px-6 rounded-md text-white font-medium hover:bg-nature-dark transition-colors duration-200"
              >
                <button>CONTINUE SHOPPING</button>
              </Link>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default OrderDetail;
