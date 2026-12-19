
import { useState, useEffect } from 'react';
import gymData from './gymData';
import { getVisitors } from './visitorData';
import App from './App';

function createSlug(name) {
  return String(name || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function readStorage(key, fallback) {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : fallback;
  } catch {
    return fallback;
  }
}

function OwnerDashboard() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [currentGym, setCurrentGym] = useState(null);
  const [visitors, setVisitors] = useState([]);
  const [editing, setEditing] = useState(false);
  const [previewing, setPreviewing] = useState(false);
  const [form, setForm] = useState({});
  const [uploading, setUploading] = useState(false);

  const updateField = (field, value) => {
    setForm(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // IMAGE UPLOAD
  const uploadImage = (field, file) => {
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image!');
      return;
    }

    const maxSize = 500 * 1024;

    if (file.size > maxSize) {
      alert('Image size must be below 500 KB!');
      return;
    }

    setUploading(true);

    const reader = new FileReader();

    reader.onload = () => {
      updateField(field, reader.result);
      setUploading(false);
    };

    reader.onerror = () => {
      alert('Image upload failed!');
      setUploading(false);
    };

    reader.readAsDataURL(file);
  };

  // OWNER LOGIN
  const login = () => {
    const gyms = readStorage('dreamGyms', []);

    let gym = null;

    if (
      username.trim() === 'athrva' &&
      password === 'athrva123'
    ) {
      gym = {
        id: 'gym001',
        gymName: 'DREAM FITNESS',
        ownerName: 'Athrva',
        slug: 'dream-fitness'
      };
    } else {
      gym = gyms.find(
        item =>
          item.ownerUsername === username.trim() &&
          item.ownerPassword === password
      );
    }

    if (!gym) {
      alert('Wrong Username or Password!');
      return;
    }

    const matchingGym = gymData.find(
      item =>
        item.name?.trim().toLowerCase() ===
        gym.gymName?.trim().toLowerCase()
    );

    const slug =
      gym.slug ||
      matchingGym?.slug ||
      createSlug(gym.gymName || matchingGym?.name);

    const savedCustomizations = readStorage(
      'dreamGymCustomizations',
      {}
    );

    const customization = savedCustomizations[slug] || {};

    const ownerGym = {
      ...(matchingGym || {}),
      ...gym,
      ...customization,
      slug,

      gymName:
        customization.gymName ||
        gym.gymName ||
        matchingGym?.name,

      visitorGymId: matchingGym
        ? String(matchingGym.id)
        : String(gym.id)
    };

    setCurrentGym(ownerGym);

    setVisitors(
      getVisitors(ownerGym.visitorGymId)
    );

    setForm({
      gymName: ownerGym.gymName || '',
      logo: ownerGym.logo || '',
      tagline: ownerGym.tagline || '',
      themeColor: ownerGym.themeColor || '#ed202b',
      phone: ownerGym.phone || '',
      address: ownerGym.address || '',

      monthlyPrice:
        ownerGym.plans?.find(p => p.name === 'Monthly')?.price ?? '',

      quarterlyPrice:
        ownerGym.plans?.find(p => p.name === 'Quarterly')?.price ?? '',

      yearlyPrice:
        ownerGym.plans?.find(p => p.name === 'Yearly')?.price ?? '',

      aboutUs: ownerGym.aboutUs || '',

      facilities: Array.isArray(ownerGym.facilities)
        ? ownerGym.facilities.join(', ')
        : ownerGym.facilities || '',

      heroImage: ownerGym.heroImage || ''
    });
  };

  // CHECK DELETED GYM
  useEffect(() => {
    if (!currentGym || String(currentGym.id) === 'gym001') {
      return;
    }

    const checkGym = () => {
      const savedGyms = readStorage('dreamGyms', []);

      const exists = savedGyms.some(
        gym => String(gym.id) === String(currentGym.id)
      );

      if (!exists) {
        alert('This Gym Account has been deleted!');
        logout();
      }
    };

    window.addEventListener('focus', checkGym);
    window.addEventListener('storage', checkGym);

    return () => {
      window.removeEventListener('focus', checkGym);
      window.removeEventListener('storage', checkGym);
    };
  }, [currentGym]);

  // REFRESH VISITORS
  const refreshVisitors = () => {
    if (currentGym) {
      setVisitors(
        getVisitors(
          currentGym.visitorGymId || String(currentGym.id)
        )
      );
    }
  };

  // OPEN EDITOR
  const openEditor = () => {
    setPreviewing(false);
    setEditing(true);
  };

  // LIVE PREVIEW DATA
  const previewGym = currentGym
    ? {
        ...currentGym,

        gymName: form.gymName,
        name: form.gymName,
        logo: form.logo,
        tagline: form.tagline,
        themeColor: form.themeColor,
        phone: form.phone,
        address: form.address,
        aboutUs: form.aboutUs,
        heroImage: form.heroImage,

        facilities: String(form.facilities || '')
          .split(',')
          .map(item => item.trim())
          .filter(Boolean),

        plans: [
          { name: 'Monthly', price: form.monthlyPrice },
          { name: 'Quarterly', price: form.quarterlyPrice },
          { name: 'Yearly', price: form.yearlyPrice }
        ]
      }
    : null;

  // SAVE WEBSITE
  const saveWebsite = () => {
    if (!form.gymName.trim()) {
      alert('Please enter Gym Name!');
      return;
    }

    const slug =
      currentGym.slug ||
      createSlug(currentGym.gymName || currentGym.name);

    const customization = {
      gymName: form.gymName.trim(),
      name: form.gymName.trim(),
      logo: form.logo,
      tagline: form.tagline,
      themeColor: form.themeColor,
      phone: form.phone,
      address: form.address,

      plans: [
        { name: 'Monthly', price: form.monthlyPrice },
        { name: 'Quarterly', price: form.quarterlyPrice },
        { name: 'Yearly', price: form.yearlyPrice }
      ],

      aboutUs: form.aboutUs,

      facilities: form.facilities
        .split(',')
        .map(item => item.trim())
        .filter(Boolean),

      heroImage: form.heroImage
    };

    try {
      const allCustomizations = readStorage(
        'dreamGymCustomizations',
        {}
      );

      allCustomizations[slug] = customization;

      localStorage.setItem(
        'dreamGymCustomizations',
        JSON.stringify(allCustomizations)
      );

      // Update gym account without duplicating image data
      if (String(currentGym.id) !== 'gym001') {
        const gyms = readStorage('dreamGyms', []);

        const updatedGyms = gyms.map(gym =>
          String(gym.id) === String(currentGym.id)
            ? {
                ...gym,
                gymName: customization.gymName,
                name: customization.name,
                tagline: customization.tagline,
                themeColor: customization.themeColor,
                phone: customization.phone,
                address: customization.address,
                plans: customization.plans,
                aboutUs: customization.aboutUs,
                facilities: customization.facilities,
                slug
              }
            : gym
        );

        localStorage.setItem(
          'dreamGyms',
          JSON.stringify(updatedGyms)
        );
      }

      setCurrentGym(prev => ({
        ...prev,
        ...customization,
        slug
      }));

      setEditing(false);
      setPreviewing(false);

      alert('Your Website Updated Successfully!');
    } catch (error) {
      console.error(error);
      alert(
        'Storage is full! Please use smaller images and try again.'
      );
    }
  };

  // LOGOUT
  const logout = () => {
    setCurrentGym(null);
    setUsername('');
    setPassword('');
    setVisitors([]);
    setEditing(false);
    setPreviewing(false);
  };

  // LOGIN SCREEN
  if (!currentGym) {
    return (
      <div style={styles.page}>
        <div style={styles.card}>
          <h1 style={styles.red}>GYM OWNER LOGIN</h1>

          <input
            style={styles.input}
            placeholder="Username"
            value={username}
            onChange={e => setUsername(e.target.value)}
          />

          <input
            style={styles.input}
            type="password"
            placeholder="Password"
            value={password}
            onChange={e => setPassword(e.target.value)}
          />

          <button style={styles.button} onClick={login}>
            LOGIN
          </button>
        </div>
      </div>
    );
  }

  // LIVE WEBSITE PREVIEW
  if (editing && previewing) {
    return (
      <div style={styles.previewPage}>
        <div style={styles.previewHeader}>
          <div>
            <h2 style={styles.red}>LIVE WEBSITE PREVIEW</h2>
            <p style={{ margin: 0 }}>
              Previewing your unsaved changes
            </p>
          </div>

          <button
            style={styles.button}
            onClick={() => setPreviewing(false)}
          >
            ← BACK TO EDITOR
          </button>
        </div>

        <div style={styles.previewWebsite}>
          <App gym={previewGym} preview />
        </div>
      </div>
    );
  }

  // WEBSITE EDITOR
  if (editing) {
    return (
      <div style={styles.page}>
        <h1 style={styles.red}>EDIT MY WEBSITE</h1>
        <p>Customize your own Gym Website</p>

        <div style={styles.card}>
          <h2>Basic Information</h2>

          <label>Gym Name</label>
          <input
            style={styles.input}
            value={form.gymName}
            onChange={e => updateField('gymName', e.target.value)}
          />

          <h3>Gym Logo</h3>

          {form.logo && (
            <div style={styles.imagePreview}>
              <img
                src={form.logo}
                alt="Gym Logo"
                style={styles.logoPreview}
              />
              <button
                style={styles.removeButton}
                onClick={() => updateField('logo', '')}
              >
                REMOVE LOGO
              </button>
            </div>
          )}

          <label>Upload Gym Logo</label>
          <input
            type="file"
            accept="image/*"
            style={styles.fileInput}
            onChange={e => {
              uploadImage('logo', e.target.files?.[0]);
              e.target.value = '';
            }}
          />

          <p style={styles.hint}>Maximum image size: 500 KB</p>

          <label>Or Enter Logo URL</label>
          <input
            style={styles.input}
            placeholder="https://example.com/logo.png"
            value={form.logo.startsWith('data:') ? '' : form.logo}
            onChange={e => updateField('logo', e.target.value)}
          />

          <label>Tagline</label>
          <input
            style={styles.input}
            value={form.tagline}
            onChange={e => updateField('tagline', e.target.value)}
          />

          <label>Theme Color</label>
          <input
            type="color"
            style={styles.colorInput}
            value={form.themeColor}
            onChange={e => updateField('themeColor', e.target.value)}
          />

          <h2>Contact Information</h2>

          <label>Phone Number</label>
          <input
            style={styles.input}
            value={form.phone}
            onChange={e => updateField('phone', e.target.value)}
          />

          <label>Gym Address</label>
          <textarea
            style={styles.textarea}
            value={form.address}
            onChange={e => updateField('address', e.target.value)}
          />

          <h2>Membership Prices</h2>

          <label>Monthly Price (₹)</label>
          <input
            type="number"
            style={styles.input}
            value={form.monthlyPrice}
            onChange={e => updateField('monthlyPrice', e.target.value)}
          />

          <label>Quarterly Price (₹)</label>
          <input
            type="number"
            style={styles.input}
            value={form.quarterlyPrice}
            onChange={e => updateField('quarterlyPrice', e.target.value)}
          />

          <label>Yearly Price (₹)</label>
          <input
            type="number"
            style={styles.input}
            value={form.yearlyPrice}
            onChange={e => updateField('yearlyPrice', e.target.value)}
          />

          <h2>About Our Gym</h2>

          <textarea
            style={styles.textarea}
            placeholder="Write about your gym..."
            value={form.aboutUs}
            onChange={e => updateField('aboutUs', e.target.value)}
          />

          <h2>Gym Facilities</h2>

          <textarea
            style={styles.textarea}
            placeholder="Cardio, Weight Training, Personal Training"
            value={form.facilities}
            onChange={e => updateField('facilities', e.target.value)}
          />

          <h2>Hero Website Image</h2>

          {form.heroImage && (
            <div style={styles.imagePreview}>
              <img
                src={form.heroImage}
                alt="Hero Preview"
                style={styles.heroPreview}
              />
              <button
                style={styles.removeButton}
                onClick={() => updateField('heroImage', '')}
              >
                REMOVE HERO IMAGE
              </button>
            </div>
          )}

          <label>Upload Hero Image</label>
          <input
            type="file"
            accept="image/*"
            style={styles.fileInput}
            onChange={e => {
              uploadImage('heroImage', e.target.files?.[0]);
              e.target.value = '';
            }}
          />

          <p style={styles.hint}>Maximum image size: 500 KB</p>

          <label>Or Enter Hero Image URL</label>
          <input
            style={styles.input}
            placeholder="https://example.com/hero.jpg"
            value={form.heroImage.startsWith('data:') ? '' : form.heroImage}
            onChange={e => updateField('heroImage', e.target.value)}
          />

          {uploading && <p>Uploading Image...</p>}

          <button
            style={styles.previewButton}
            onClick={() => setPreviewing(true)}
          >
            LIVE WEBSITE PREVIEW
          </button>

          <button
            style={styles.button}
            onClick={saveWebsite}
            disabled={uploading}
          >
            SAVE CHANGES
          </button>

          <button
            style={styles.secondaryButton}
            onClick={() => setEditing(false)}
          >
            CANCEL
          </button>
        </div>
      </div>
    );
  }

  // OWNER DASHBOARD
  return (
    <div style={styles.page}>
      <h1 style={styles.red}>
        {currentGym.gymName || currentGym.name}
      </h1>

      <h2>
        Welcome, {currentGym.ownerName || 'Gym Owner'}!
      </h2>

      <div style={styles.card}>
        <h2>WEBSITE MANAGEMENT</h2>

        <button style={styles.button} onClick={openEditor}>
          EDIT MY WEBSITE
        </button>

        <button
          style={styles.secondaryButton}
          onClick={() => window.open('/' + currentGym.slug, '_blank')}
        >
          VIEW MY WEBSITE
        </button>
      </div>

      <h2>Visitor Enquiries ({visitors.length})</h2>

      <button style={styles.button} onClick={refreshVisitors}>
        REFRESH VISITORS
      </button>

      {visitors.length === 0 ? (
        <p>No Visitor Enquiries Yet.</p>
      ) : (
        visitors.map(visitor => (
          <div key={visitor.id} style={styles.card}>
            <h3>{visitor.name}</h3>
            <p>Mobile: {visitor.phone}</p>
            <p>Fitness Goal: {visitor.goal}</p>
            <p>Date: {visitor.date}</p>
          </div>
        ))
      )}

      <button style={styles.button} onClick={logout}>
        LOGOUT
      </button>
    </div>
  );
}

const styles = {
  page: {
    background: '#080808',
    color: 'white',
    minHeight: '100vh',
    padding: '30px',
    fontFamily: 'Arial'
  },

  card: {
    background: '#222',
    padding: '20px',
    margin: '20px 0',
    borderRadius: '10px',
    maxWidth: '650px'
  },

  red: {
    color: '#ed202b'
  },

  input: {
    display: 'block',
    padding: '12px',
    margin: '12px 0 20px',
    width: '100%',
    maxWidth: '500px',
    boxSizing: 'border-box'
  },

  textarea: {
    display: 'block',
    padding: '12px',
    margin: '12px 0 20px',
    width: '100%',
    maxWidth: '500px',
    minHeight: '100px',
    boxSizing: 'border-box'
  },

  colorInput: {
    display: 'block',
    width: '100px',
    height: '45px',
    margin: '12px 0 20px'
  },

  fileInput: {
    display: 'block',
    padding: '12px',
    margin: '12px 0',
    background: '#333',
    color: 'white',
    width: '100%',
    maxWidth: '500px',
    boxSizing: 'border-box'
  },

  imagePreview: {
    margin: '15px 0',
    padding: '15px',
    background: '#151515',
    borderRadius: '10px',
    maxWidth: '500px'
  },

  logoPreview: {
    display: 'block',
    maxWidth: '180px',
    maxHeight: '150px',
    objectFit: 'contain',
    marginBottom: '15px'
  },

  heroPreview: {
    display: 'block',
    width: '100%',
    maxHeight: '220px',
    objectFit: 'cover',
    borderRadius: '8px',
    marginBottom: '15px'
  },

  removeButton: {
    background: '#555',
    color: 'white',
    border: 'none',
    padding: '10px 15px',
    cursor: 'pointer'
  },

  hint: {
    color: '#aaa',
    fontSize: '12px'
  },

  button: {
    background: '#ed202b',
    color: 'white',
    border: 'none',
    padding: '12px 22px',
    margin: '10px 10px 10px 0',
    cursor: 'pointer'
  },

  previewButton: {
    display: 'block',
    background: '#1677ff',
    color: 'white',
    border: 'none',
    padding: '14px 22px',
    margin: '20px 0',
    cursor: 'pointer',
    fontWeight: 'bold'
  },

  secondaryButton: {
    background: '#444',
    color: 'white',
    border: 'none',
    padding: '12px 22px',
    margin: '10px 10px 10px 0',
    cursor: 'pointer'
  },

  previewPage: {
    background: '#080808',
    minHeight: '100vh',
    color: 'white'
  },

  previewHeader: {
    background: '#171717',
    padding: '15px 25px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '15px',
    flexWrap: 'wrap',
    position: 'sticky',
    top: 0,
    zIndex: 1000,
    borderBottom: '2px solid #ed202b'
  },

  previewWebsite: {
    background: '#080808',
    minHeight: '100vh'
  }
};

export default OwnerDashboard;
