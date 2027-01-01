import { Route, Routes } from "react-router-dom";
import Layout from "./components/common/Layout";
import PublicProfile from "./pages/PublicProfile";
import ComingSoon from "./pages/ComingSoon";
import NotFound from "./pages/NotFound";
import Discovery from "./pages/Discovery";
import Favourites from "./pages/Favourites";
import Profile from "./pages/Profile";
import ListingDetails from "./pages/ListingDetails";
import Dashboard from "./pages/Dashboard";
import Transactions from "./pages/Transactions";
import BundlePlanner from "./pages/BundlePlanner";
import TransactionDetails from "./pages/TransactionDetails";
import Messages from "./pages/Messages";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Discovery />} />
        <Route path="/listings/:id" element={<ListingDetails />} />
        <Route path="/listings/:id/request" element={<ComingSoon title="Request" />} />
        <Route path="/favourites" element={<Favourites />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/users/:id" element={<PublicProfile />} />
        <Route path="/my-listings" element={<ComingSoon title="My listings" />} />
        <Route path="/my-listings/new" element={<ComingSoon title="New listing" />} />
        <Route path="/my-listings/:id/edit" element={<ComingSoon title="Edit listing" />} />
        <Route path="/transactions" element={<Transactions />} />
        <Route path="/transactions/:id" element={<TransactionDetails />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/bundle" element={<BundlePlanner />} />
        <Route path="/messages" element={<Messages />} />
        <Route path="/messages/:conversationId" element={<Messages />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}