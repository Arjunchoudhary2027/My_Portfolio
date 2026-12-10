import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import PublicLayout from '../layouts/PublicLayout';
import ProtectedRoute from './ProtectedRoute';
import { PageSkeleton } from '../components/ui/Skeleton';
import Home from '../pages/Home';
import ResourceManager from '../components/admin/ResourceManager';
import SingletonForm from '../components/admin/SingletonForm';
import { RESOURCES, PROFILE_FIELDS, RESUME_FIELDS, SEO_FIELDS, SETTINGS_FIELDS } from '../data/adminResources';

// Heavy or rarely visited pages are code-split
const ProjectsPage = lazy(() => import('../pages/ProjectsPage'));
const ProjectDetail = lazy(() => import('../pages/ProjectDetail'));
const BlogPage = lazy(() => import('../pages/BlogPage'));
const BlogPost = lazy(() => import('../pages/BlogPost'));
const NotFound = lazy(() => import('../pages/NotFound'));
const AdminLayout = lazy(() => import('../layouts/AdminLayout'));
const Login = lazy(() => import('../pages/admin/Login'));
const Dashboard = lazy(() => import('../pages/admin/Dashboard'));
const Analytics = lazy(() => import('../pages/admin/Analytics'));
const Messages = lazy(() => import('../pages/admin/Messages'));
const Subscribers = lazy(() => import('../pages/admin/Subscribers'));
const Account = lazy(() => import('../pages/admin/Account'));

export default function AppRoutes() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<Home />} />
          <Route path="projects" element={<ProjectsPage />} />
          <Route path="projects/:slug" element={<ProjectDetail />} />
          <Route path="blog" element={<BlogPage />} />
          <Route path="blog/:slug" element={<BlogPost />} />
          <Route path="*" element={<NotFound />} />
        </Route>

        <Route path="admin/login" element={<Login />} />
        <Route path="admin" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
          <Route index element={<Dashboard />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="profile" element={<SingletonForm key="profile" resource="profile" title="Profile" description="Everything shown in the hero, about and contact sections." fields={PROFILE_FIELDS} />} />
          <Route path="resume" element={<SingletonForm key="resume" resource="profile" title="Resume" description="Upload the PDF visitors can preview and download." fields={RESUME_FIELDS} />} />
          <Route path="seo" element={<ProtectedRoute roles={['admin']}><SingletonForm key="seo" resource="settings" title="SEO settings" description="Titles, descriptions and sharing images." fields={SEO_FIELDS} /></ProtectedRoute>} />
          <Route path="settings" element={<ProtectedRoute roles={['admin']}><SingletonForm key="settings" resource="settings" title="Website settings" description="Theme, visible sections and maintenance mode." fields={SETTINGS_FIELDS} /></ProtectedRoute>} />
          {Object.entries(RESOURCES).map(([key, cfg]) => (
            <Route key={key} path={key} element={<ResourceManager key={key} resource={key} {...cfg} />} />
          ))}
          <Route path="messages" element={<Messages />} />
          <Route path="subscribers" element={<ProtectedRoute roles={['admin']}><Subscribers /></ProtectedRoute>} />
          <Route path="account" element={<Account />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
