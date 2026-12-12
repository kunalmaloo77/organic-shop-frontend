import { getPrice } from "../../utils/price";
import { useSelector } from "react-redux";
import { useLocation } from "react-router-dom";

import { useMediaQuery } from "react-responsive";
import DesktopHeader from "./DesktopHeader";
import MobileHeader from "./MobileHeader";

function Header(props) {
  const isDesktop = useMediaQuery({
    query: "(min-width : 920px)",
  });
  const cartItem = useSelector((state) => state.addtocart.items);
  // Derive from items so the badge can't drift from the actual cart
  const totalQuantity = cartItem.reduce(
    (acc, item) => acc + (Number(item.quantity) || 0),
    0
  );
  let sum = 0;

  cartItem.map((item) => {
    return (sum += getPrice(item) * item.quantity);
  });

  const location = useLocation();
  const activeRoute = location.pathname;

  // Determine if current route or user is admin
  const authUser = useSelector((state) => state.auth.user);
  const isAdminRoute = activeRoute.startsWith("/admin");
  const isAdminUser = authUser && authUser.role === "admin";
  const isAdmin = Boolean(isAdminRoute || isAdminUser);

  const getActiveClass = (path) =>
    activeRoute === path ? "text-secondary-nature font-bold" : "text-gray-600";

  return (
    <>
      {isDesktop ? (
        <DesktopHeader
          background={props.background}
          getActiveClass={getActiveClass}
          totalQuantity={totalQuantity}
          sum={sum}
          isAdmin={isAdmin}
        />
      ) : (
        <MobileHeader
          background={props.background}
          totalQuantity={totalQuantity}
          sum={sum}
          isAdmin={isAdmin}
        />
      )}
    </>
  );
}

export default Header;
