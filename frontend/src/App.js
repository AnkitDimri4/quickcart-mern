import "./App.css";
import React, { Suspense, lazy, useEffect, useMemo, useState } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { ThemeProvider } from "@mui/material/styles";
import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js/pure"; // without "pure", every visitor of every page loads Stripe
import { toast } from "react-toastify";

import axios from "./axiosIn";
import store from "./store";
import theme from "./theme";
import { loadUser } from "./actions/userAction";
import { clearSaved, loadSaved } from "./actions/savedAction";

import Header from "./component/layout/Header/Header";
import Footer from "./component/layout/Footer/Footer";
import Loader from "./component/layout/Loader/Loader";
import ProtectedRoute from "./component/Route/ProtectedRoute";
import LookAround from "./component/Route/LookAround";

import Home from "./component/Home/Home";
import ProductDetails from "./component/Product/ProductDetails";
import Products from "./component/Product/Products";
import Search from "./component/Product/Search";
import LoginSignUp from "./component/User/LoginSignUp";
import Profile from "./component/User/Profile";
import UpdateProfile from "./component/User/UpdateProfile";
import UpdatePassword from "./component/User/UpdatePassword";
import ForgotPassword from "./component/User/ForgotPassword";
import ResetPassword from "./component/User/ResetPassword";
import Collections from "./component/Collection/Collections";
import CollectionPage from "./component/Collection/CollectionPage";
import Saved from "./component/User/Saved";
import Cart from "./component/Cart/Cart";
import OrderSuccess from "./component/Cart/OrderSuccess";
import OrderDetails from "./component/Order/OrderDetails";
import Contact from "./component/layout/Contact/Contact";
import About from "./component/layout/About/About";
import NotFound from "./component/layout/Not Found/NotFound";

// Checkout and the back office load when they're opened, so the shop itself starts faster
const Shipping = lazy(() => import("./component/Cart/Shipping"));
const ConfirmOrder = lazy(() => import("./component/Cart/ConfirmOrder"));
const Payment = lazy(() => import("./component/Cart/Payment"));
const NoCard = lazy(() => import("./component/Cart/NoCard"));
const Dashboard = lazy(() => import("./component/Admin/Dashboard"));
const ProductList = lazy(() => import("./component/Admin/ProductList"));
const ProductForm = lazy(() => import("./component/Admin/ProductForm"));
const CollectionList = lazy(() => import("./component/Admin/CollectionList"));
const CollectionForm = lazy(() => import("./component/Admin/CollectionForm"));
const OrderList = lazy(() => import("./component/Admin/OrderList"));
const ProcessOrder = lazy(() => import("./component/Admin/ProcessOrder"));
const PeopleList = lazy(() => import("./component/Admin/PeopleList"));
const ReviewList = lazy(() => import("./component/Admin/ReviewList"));
const MyOrders = lazy(() => import("./component/Order/MyOrders"));

function App() {
  const location = useLocation();
  const { isAuthenticated, user } = useSelector((state) => state.user);
  const [stripeApiKey, setStripeApiKey] = useState("");

  useEffect(() => {
    store.dispatch(loadUser());
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  // Without the list, the hearts just stay empty
  useEffect(() => {
    if (isAuthenticated) store.dispatch(loadSaved()).catch(() => {});
    else store.dispatch(clearSaved());
  }, [isAuthenticated]);

  // Only a signed-in customer can pay, and the server only gives them the key
  useEffect(() => {
    if (!isAuthenticated) return;
    axios
      .get("/api/v1/stripeapikey")
      .then(({ data }) => setStripeApiKey(data.stripeApiKey))
      .catch(() => toast.error("Card payment isn't available right now"));
  }, [isAuthenticated]);

  const stripePromise = useMemo(() => (stripeApiKey ? loadStripe(stripeApiKey) : null), [stripeApiKey]);

  return (
    <ThemeProvider theme={theme}>
      <Header />
      <main>
        <Suspense fallback={<Loader />}>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/product/:id" element={<ProductDetails />} />
            <Route path="/products" element={<Products />} />
            <Route path="/products/:keyword" element={<Products />} />
            <Route path="/collections" element={<Collections />} />
            <Route path="/collections/:slug" element={<CollectionPage />} />
            <Route path="/search" element={<Search />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/about" element={<About />} />
            <Route path="/login" element={<LoginSignUp />} />
            <Route path="/password/forgot" element={<ForgotPassword />} />
            <Route path="/password/reset/:token" element={<ResetPassword />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/look-around" element={<LookAround />} />

            {/* Protected Routes */}
            <Route path="/account" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
            <Route path="/saved" element={<ProtectedRoute><Saved /></ProtectedRoute>} />
            <Route path="/me/update" element={<ProtectedRoute><UpdateProfile /></ProtectedRoute>} />
            <Route path="/password/update" element={<ProtectedRoute><UpdatePassword /></ProtectedRoute>} />
            <Route path="/shipping" element={<ProtectedRoute><Shipping /></ProtectedRoute>} />
            <Route path="/order/confirm" element={<ProtectedRoute><ConfirmOrder /></ProtectedRoute>} />
            <Route path="/orders" element={<ProtectedRoute><MyOrders /></ProtectedRoute>} />
            <Route path="/order/:id" element={<ProtectedRoute><OrderDetails /></ProtectedRoute>} />

            <Route
              path="/process/payment"
              element={
                <ProtectedRoute>
                  {user?.demo ? (
                    <NoCard />
                  ) : stripePromise ? (
                    <Elements stripe={stripePromise}>
                      <Payment />
                    </Elements>
                  ) : (
                    <Loader />
                  )}
                </ProtectedRoute>
              }
            />
            <Route path="/success" element={<ProtectedRoute><OrderSuccess /></ProtectedRoute>} />

            {/* Admin Routes */}
            <Route path="/admin/dashboard" element={<ProtectedRoute isAdmin><Dashboard /></ProtectedRoute>} />
            <Route path="/admin/products" element={<ProtectedRoute isAdmin><ProductList /></ProtectedRoute>} />
            <Route path="/admin/product" element={<ProtectedRoute isAdmin><ProductForm /></ProtectedRoute>} />
            <Route path="/admin/product/:id" element={<ProtectedRoute isAdmin><ProductForm /></ProtectedRoute>} />
            <Route path="/admin/collections" element={<ProtectedRoute isAdmin><CollectionList /></ProtectedRoute>} />
            <Route path="/admin/collection" element={<ProtectedRoute isAdmin><CollectionForm /></ProtectedRoute>} />
            <Route path="/admin/collection/:id" element={<ProtectedRoute isAdmin><CollectionForm /></ProtectedRoute>} />
            <Route path="/admin/orders" element={<ProtectedRoute isAdmin><OrderList /></ProtectedRoute>} />
            <Route path="/admin/order/:id" element={<ProtectedRoute isAdmin><ProcessOrder /></ProtectedRoute>} />
            <Route path="/admin/users" element={<ProtectedRoute isAdmin><PeopleList /></ProtectedRoute>} />
            <Route path="/admin/reviews" element={<ProtectedRoute isAdmin><ReviewList /></ProtectedRoute>} />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
    </ThemeProvider>
  );
}

export default App;
