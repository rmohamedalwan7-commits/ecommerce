import { useState, createContext }                              from "react";
import { apiUrl, userToken }                                    from "../common/http";

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
    const [cartData, setCartData] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem("cart")) || [];
        } catch {
            return [];
        }
    });

    const [shippingCost, setShippingCost] = useState(20); // قيمة شحن افتراضية

    const saveCart = (data) => {
        setCartData(data);
        localStorage.setItem("cart", JSON.stringify(data));
    };

    const addToCart = (product, size = null) => {
        let updatedCart             = [...cartData];
        const keyMatch              = (item) => item.product_id === product.id && item.size === size;
        const existingItem          = updatedCart.find(keyMatch);

        if (existingItem) {
            updatedCart = updatedCart.map((item) =>
                keyMatch(item) ? { ...item, qty: item.qty + 1 } : item
            );
        } else {
            updatedCart.push({
                id              : `${product.id}-${Date.now()}`,
                product_id      : product.id,
                size,
                title           : product.title,
                price           : parseFloat(product.price) || 0,
                qty             : 1,
                image_url       : product.image_url,
            });
        }
        saveCart(updatedCart);
    };

    const shipping = () => shippingCost;
    const subTotal = () =>
        cartData.reduce((total, item) => total + item.qty * item.price, 0);
    const grandTotal            = () => subTotal() + shipping();
    const updateCartItem        = (itemId, newQty) => {
        saveCart(cartData.map((item) =>
            item.id === itemId ? { ...item, qty: newQty } : item
        ));
    };
    const deleteCartItem = (itemId) => {
        saveCart(cartData.filter((item) => item.id !== itemId));
    };
    const getQty = () =>
        cartData.reduce((qty, item) => qty + parseInt(item.qty), 0);

    const fetchShippingCostByState = async (stateName) => {
        const token = userToken();
        if (!token || !stateName) return;

        try {
            const res = await fetch(`${apiUrl}/get-shipping-front?state=${encodeURIComponent(stateName)}`, {
                method                      : "GET",
                headers                     : {
                    "Content-type"          : "application/json",
                    Accept                  : "application/json",
                    Authorization           : `Bearer ${token}`,
                },
            });

            const result = await res.json();
            if (result.status === 200 && result.data?.shipping_charge !== undefined) {
                setShippingCost(parseFloat(result.data.shipping_charge));
            }
        } catch (err) {
            console.error("فشل جلب تكلفة الشحن:", err);
        }
    };

    return (
        <CartContext.Provider
            value={{
                addToCart,
                cartData,
                grandTotal,
                subTotal,
                shipping,
                updateCartItem,
                deleteCartItem,
                getQty,
                shippingCost,
                fetchShippingCostByState
            }}
        >
            {children}
        </CartContext.Provider>
    );
};