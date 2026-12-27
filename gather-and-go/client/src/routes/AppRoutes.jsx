import { Routes, Route } from 'react-router-dom';
import PublicLayout from '../components/layout/PublicLayout.jsx';
import ProtectedRoute from './ProtectedRoute.jsx';
import Home from '../pages/public/Home.jsx';
import { Experiences, Destinations, Trips, Stays } from '../pages/public/Listings.jsx';
import DestinationDetail from '../pages/public/DestinationDetail.jsx';
import TripDetail from '../pages/public/TripDetail.jsx';
import { About, Contact, NotFound } from '../pages/public/Info.jsx';
import Login from '../pages/admin/Login.jsx';
import Dashboard from '../pages/admin/Dashboard.jsx';
import Enquiries from '../pages/admin/Enquiries.jsx';
import AboutSettings from '../pages/admin/AboutSettings.jsx';
import { ManagePlaces, ManageExperiences, ManageTrips, ManageStays } from '../pages/admin/Manage.jsx';

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<Home />} />
        <Route path="experiences" element={<Experiences />} />
        <Route path="destinations" element={<Destinations />} />
        <Route path="destinations/:slug" element={<DestinationDetail />} />
        <Route path="trips" element={<Trips />} />
        <Route path="trips/:slug" element={<TripDetail />} />
        <Route path="stays" element={<Stays />} />
        <Route path="about" element={<About />} />
        <Route path="contact" element={<Contact />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route path="admin/login" element={<Login />} />
      <Route path="admin" element={<ProtectedRoute><Dashboard /></ProtectedRoute>}>
        <Route index element={<Enquiries />} />
        <Route path="about" element={<AboutSettings />} />
        <Route path="places" element={<ManagePlaces />} />
        <Route path="experiences" element={<ManageExperiences />} />
        <Route path="trips" element={<ManageTrips />} />
        <Route path="stays" element={<ManageStays />} />
      </Route>
    </Routes>
  );
}
