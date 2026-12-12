import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { BareLayout, PublicLayout, ScrollToTop } from './components/layout/Layouts.jsx';
import ProtectedRoute, { GuestOnly } from './components/auth/ProtectedRoute.jsx';
import { PageLoader } from './components/ui/Spinner.jsx';
import Home from './pages/Home.jsx';

// Route-level code splitting keeps the first load small.
const Courses = lazy(() => import('./pages/Courses.jsx'));
const CourseDetails = lazy(() => import('./pages/CourseDetails.jsx'));
const Pricing = lazy(() => import('./pages/Pricing.jsx'));
const Login = lazy(() => import('./pages/Login.jsx'));
const Register = lazy(() => import('./pages/Register.jsx'));
const Dashboard = lazy(() => import('./pages/Dashboard.jsx'));
const Profile = lazy(() => import('./pages/Profile.jsx'));
const Learn = lazy(() => import('./pages/Learn.jsx'));
const NotFound = lazy(() => import('./pages/NotFound.jsx'));
const AdminLayout = lazy(() => import('./components/layout/AdminLayout.jsx'));
const AdminOverview = lazy(() => import('./pages/admin/AdminOverview.jsx'));
const AdminCourses = lazy(() => import('./pages/admin/AdminCourses.jsx'));
const AdminCourseEditor = lazy(() => import('./pages/admin/AdminCourseEditor.jsx'));
const AdminStudents = lazy(() => import('./pages/admin/AdminStudents.jsx'));
const AdminCategories = lazy(() => import('./pages/admin/AdminCategories.jsx'));

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route index element={<Home />} />
            <Route path="courses" element={<Courses />} />
            <Route path="courses/:slug" element={<CourseDetails />} />
            <Route path="pricing" element={<Pricing />} />

            <Route element={<ProtectedRoute />}>
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="profile" element={<Profile />} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Route>

          <Route element={<BareLayout />}>
            <Route path="login" element={<GuestOnly><Login /></GuestOnly>} />
            <Route path="register" element={<GuestOnly><Register /></GuestOnly>} />
            <Route element={<ProtectedRoute />}>
              <Route path="learn/:slug" element={<Learn />} />
            </Route>
          </Route>

          <Route element={<ProtectedRoute roles={['admin']} />}>
            <Route path="admin" element={<AdminLayout />}>
              <Route index element={<AdminOverview />} />
              <Route path="courses" element={<AdminCourses />} />
              <Route path="courses/:id" element={<AdminCourseEditor />} />
              <Route path="students" element={<AdminStudents />} />
              <Route path="categories" element={<AdminCategories />} />
            </Route>
          </Route>
        </Routes>
      </Suspense>
    </>
  );
}
