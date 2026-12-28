import { Routes, Route } from 'react-router-dom';
import PublicLayout from '../components/layout/PublicLayout.jsx';
import ProtectedRoute from './ProtectedRoute.jsx';
import Home from '../pages/public/Home.jsx';
import { Experiences, Destinations, Trips, Stays } from '../pages/public/Listings.jsx';
import DestinationDetail from '../pages/public/DestinationDetail.jsx';
import TripDetail from '../pages/public/TripDetail.jsx';
import StayDetail from '../pages/public/StayDetail.jsx';
import { About, Contact, NotFound } from '../pages/public/Info.jsx';
import Login from '../pages/admin/Login.jsx';
import Dashboard from '../pages/admin/Dashboard.jsx';
import Enquiries from '../pages/admin/Enquiries.jsx';
import Overview from '../pages/admin/Overview.jsx';
import AboutSettings from '../pages/admin/AboutSettings.jsx';
import PaymentSettings from '../pages/admin/PaymentSettings.jsx';
import SlotsManager from '../pages/admin/SlotsManager.jsx';
import { Bookings, Reservations, Tourists } from '../pages/admin/BookingManagement.jsx';
import { CoAdmins, Instructors } from '../pages/admin/StaffManagement.jsx';
import InstructorDashboard from '../pages/instructor/InstructorDashboard.jsx';
import { ManagePlaces, ManageExperiences, ManageTrips, ManageStays, ManageHomeSlides } from '../pages/admin/Manage.jsx';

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
        <Route path="stays/:slug" element={<StayDetail />} />
        <Route path="about" element={<About />} />
        <Route path="contact" element={<Contact />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route path="admin/login" element={<Login />} />
      <Route path="admin" element={<ProtectedRoute roles={['admin', 'coadmin']}><Dashboard /></ProtectedRoute>}>
        <Route index element={<Overview />} />
        <Route path="enquiries" element={<Enquiries />} />
        <Route path="registrations" element={<Bookings />} />
        <Route path="reservations" element={<Reservations />} />
        <Route path="tourists" element={<Tourists />} />
        <Route path="slots" element={<SlotsManager />} />
        <Route path="instructors" element={<Instructors />} />
        <Route path="coadmins" element={<ProtectedRoute roles={['admin']}><CoAdmins /></ProtectedRoute>} />
        <Route path="about" element={<ProtectedRoute roles={['admin']}><AboutSettings /></ProtectedRoute>} />
        <Route path="payment-settings" element={<ProtectedRoute roles={['admin']}><PaymentSettings /></ProtectedRoute>} />
        <Route path="slides" element={<ProtectedRoute roles={['admin']}><ManageHomeSlides /></ProtectedRoute>} />
        <Route path="places" element={<ProtectedRoute roles={['admin']}><ManagePlaces /></ProtectedRoute>} />
        <Route path="experiences" element={<ProtectedRoute roles={['admin']}><ManageExperiences /></ProtectedRoute>} />
        <Route path="trips" element={<ProtectedRoute roles={['admin']}><ManageTrips /></ProtectedRoute>} />
        <Route path="stays" element={<ProtectedRoute roles={['admin']}><ManageStays /></ProtectedRoute>} />
      </Route>
      <Route path="instructor/dashboard" element={<ProtectedRoute roles={['instructor']}><InstructorDashboard /></ProtectedRoute>} />
    </Routes>
  );
}
