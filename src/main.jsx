import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import {
  BrowserRouter,
  Routes,
  Route,
  useParams
} from 'react-router-dom';

import './index.css';

import App from './App.jsx';
import Admin from './Admin.jsx';
import OwnerDashboard from './OwnerDashboard.jsx';
import gymData from './gymData';

function createSlug(name) {
  return String(name || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

// Safely read saved data
function getSavedData(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || '{}');
  } catch {
    return {};
  }
}

// GET GYM WEBSITE WITH OWNER CUSTOMIZATION
function getGymWebsite(slug) {
  const savedGyms = getSavedData('dreamGyms');
  const customizations = getSavedData('dreamGymCustomizations');

  const adminGym = Array.isArray(savedGyms)
    ? savedGyms.find(
        gym => (gym.slug || createSlug(gym.gymName || gym.name)) === slug
      )
    : null;

  const staticGym = gymData.find(
    gym => gym.slug === slug
  );

  const selectedGym = adminGym || staticGym;

  if (!selectedGym) {
    return null;
  }

  // Owner's saved website settings
  const customization = customizations[slug] || {};

  // Combine original gym data and owner's customization
  const currentGym = {
    ...selectedGym,
    ...customization,

    id: selectedGym.id,
    slug,

    name:
      customization.gymName ||
      selectedGym.name ||
      selectedGym.gymName,

    gymName:
      customization.gymName ||
      selectedGym.gymName ||
      selectedGym.name,

    tagline:
      customization.tagline ||
      selectedGym.tagline ||
      'BUILD YOUR BEST VERSION',

    logo:
      customization.logo ||
      selectedGym.logo ||
      selectedGym.logoUrl ||
      '',

    themeColor:
      customization.themeColor ||
      selectedGym.themeColor ||
      '#ed202b',

    phone:
      customization.phone ||
      selectedGym.phone ||
      '',

    address:
      customization.address ||
      selectedGym.address ||
      '',

    aboutUs:
      customization.aboutUs ??
      selectedGym.aboutUs ??
      '',

    facilities:
      customization.facilities ??
      selectedGym.facilities ??
      '',

    heroImage:
      customization.heroImage ||
      selectedGym.heroImage ||
      '',

    plans:
      customization.plans ||
      selectedGym.plans ||
      []
  };

  return {
    gym: currentGym,
    isAdminGym: Boolean(adminGym),
    paymentStatus: adminGym?.paymentStatus || 'Pending',
    websiteStatus: adminGym?.websiteStatus || 'Unpublished'
  };
}

function NotFound() {
  return (
    <div style={{
      background: '#080808',
      color: 'white',
      minHeight: '100vh',
      display: 'grid',
      placeItems: 'center'
    }}>
      <h1>Gym Not Found!</h1>
    </div>
  );
}

// CLIENT DEMO WEBSITE — VIEW ONLY
function GymDemo() {
  const { slug } = useParams();
  const result = getGymWebsite(slug);

  if (!result) {
    return <NotFound />;
  }

  return (
    <>
      <div style={{
        background: '#6d28d9',
        color: '#fff',
        padding: '12px 16px',
        textAlign: 'center',
        fontWeight: 700,
        position: 'relative',
        zIndex: 9999
      }}>
        DEMO PREVIEW — VIEW ONLY
      </div>
      <App gym={result.gym} />
    </>
  );
}

// FINAL GYM WEBSITE
function GymWebsite() {
  const { slug } = useParams();
  const result = getGymWebsite(slug);

  if (!result) {
    return <NotFound />;
  }

  // Admin-created websites can go live only after payment and publishing.
  // Built-in static gymData websites keep their existing behaviour.
  if (
    result.isAdminGym &&
    (result.paymentStatus !== 'Paid' || result.websiteStatus !== 'Published')
  ) {
    return (
      <div style={{
        background: '#080808',
        color: 'white',
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        padding: '24px',
        textAlign: 'center'
      }}>
        <div>
          <h1>Website Not Published Yet</h1>
          <p>This gym website is currently available as a demo preview only.</p>
          <a
            href={`/${slug}/demo`}
            style={{
              display: 'inline-block',
              marginTop: '12px',
              padding: '12px 20px',
              background: '#6d28d9',
              color: '#fff',
              textDecoration: 'none',
              borderRadius: '6px',
              fontWeight: 700
            }}
          >
            VIEW DEMO WEBSITE
          </a>
        </div>
      </div>
    );
  }

  console.log('DYNAMIC GYM:', result.gym);
  return <App gym={result.gym} />;
}

// MAIN DREAM FITNESS WEBSITE
function HomePage() {
  const result = getGymWebsite('dream-fitness');
  return <App gym={result?.gym || gymData[0]} />;
}

// MAIN ROUTING
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={<HomePage />}
        />

        <Route
          path="/admin"
          element={<Admin />}
        />

        <Route
          path="/owner"
          element={<OwnerDashboard />}
        />

        {/* Keep this route ABOVE /:slug */}
        <Route
          path="/:slug/demo"
          element={<GymDemo />}
        />

        <Route
          path="/:slug"
          element={<GymWebsite />}
        />
      </Routes>
    </BrowserRouter>
  </StrictMode>
);
