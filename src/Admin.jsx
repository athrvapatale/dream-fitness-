
import { useState } from 'react';
import { getVisitors } from './visitorData';

// CREATE PERMANENT WEBSITE URL
function createSlug(name) {
  return String(name || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

// GET EXISTING SLUG WITHOUT CHANGING IT
function getGymSlug(gym) {
  return gym.slug || createSlug(gym.gymName || gym.name);
}

// CLIENT DEMO URL (separate from the final website URL)
function getDemoUrl(gym) {
  return `${window.location.origin}/${getGymSlug(gym)}/demo`;
}

function shareDemoOnWhatsApp(gym) {
  const demoUrl = getDemoUrl(gym);
  const message = `Hello ${gym.ownerName || 'there'}, please view your gym website demo: ${demoUrl}`;
  let phoneNumber = String(gym.phone || '').replace(/\D/g, '');

  // Add India's country code when a 10-digit mobile number is entered.
  if (phoneNumber.length === 10) phoneNumber = `91${phoneNumber}`;

  const whatsappUrl = phoneNumber
    ? `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`
    : `https://wa.me/?text=${encodeURIComponent(message)}`;

  window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
}

async function copyDemoLink(gym) {
  const demoUrl = getDemoUrl(gym);

  try {
    await navigator.clipboard.writeText(demoUrl);
    alert('Demo Link Copied Successfully!');
  } catch {
    window.prompt('Copy this Demo Link:', demoUrl);
  }
}

function Admin() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const [gyms, setGyms] = useState(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem('dreamGyms') || '[]'
      );

      return Array.isArray(saved)
        ? saved.map(gym => ({
            ...gym,
            slug: getGymSlug(gym),
            websitePrice: Number(gym.websitePrice || 0),
            paymentStatus: gym.paymentStatus || 'Pending',
            websiteStatus: gym.websiteStatus || ((gym.paymentStatus || 'Pending') === 'Paid' ? 'Published' : 'Unpublished')
          }))
        : [];
    } catch {
      return [];
    }
  });

  const [gymName, setGymName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [phone, setPhone] = useState('');
  const [ownerUsername, setOwnerUsername] = useState('');
  const [ownerPassword, setOwnerPassword] = useState('');

  const [logo, setLogo] = useState('');
  const [tagline, setTagline] = useState('');
  const [themeColor, setThemeColor] = useState('#ed202b');
  const [monthlyPrice, setMonthlyPrice] = useState('');
  const [quarterlyPrice, setQuarterlyPrice] = useState('');
  const [yearlyPrice, setYearlyPrice] = useState('');
  const [websitePrice, setWebsitePrice] = useState('2999');

  const [editingGymId, setEditingGymId] = useState(null);

  const [editForm, setEditForm] = useState({
    logo: '',
    tagline: '',
    themeColor: '#ed202b',
    monthlyPrice: '',
    quarterlyPrice: '',
    yearlyPrice: '',
    websitePrice: '2999'
  });

  const [visitors] = useState(() => getVisitors('gym001'));

  // ADMIN LOGIN
  function login() {
    if (username === 'admin' && password === '12345') {
      setLoggedIn(true);
    } else {
      alert('Wrong Admin Username or Password!');
    }
  }

  // SAVE GYMS WITHOUT CHANGING EXISTING URLS
  function saveGyms(updatedGyms) {
    const safeGyms = updatedGyms.map(gym => ({
      ...gym,
      slug: getGymSlug(gym)
    }));

    setGyms(safeGyms);

    localStorage.setItem(
      'dreamGyms',
      JSON.stringify(safeGyms)
    );
  }

  // ADD NEW GYM
  function addGym() {
    if (
      !gymName.trim() ||
      !ownerName.trim() ||
      !phone.trim() ||
      !ownerUsername.trim() ||
      !ownerPassword.trim()
    ) {
      alert('Please fill all required fields!');
      return;
    }

    const usernameExists = gyms.some(
      gym =>
        (gym.ownerUsername || '').toLowerCase() ===
        ownerUsername.trim().toLowerCase()
    );

    if (usernameExists) {
      alert('Owner Username already exists!');
      return;
    }

    const slug = createSlug(gymName);

    const slugExists = gyms.some(
      gym => getGymSlug(gym) === slug
    );

    if (!slug || slugExists) {
      alert('Gym name is invalid or already exists!');
      return;
    }

    const prices = [
      monthlyPrice,
      quarterlyPrice,
      yearlyPrice,
      websitePrice
    ];

    if (
      prices.some(
        price =>
          price.trim() === '' ||
          !Number.isFinite(Number(price)) ||
          Number(price) < 0
      )
    ) {
      alert('Please enter valid membership prices!');
      return;
    }

    const newGym = {
      id: Date.now(),
      gymName: gymName.trim(),
      name: gymName.trim(),

      // URL CREATED ONLY ONCE
      slug: slug,

      ownerName: ownerName.trim(),
      phone: phone.trim(),
      ownerUsername: ownerUsername.trim(),
      ownerPassword: ownerPassword.trim(),

      logo: logo.trim(),
      tagline: tagline.trim() || 'BUILD YOUR BEST VERSION',
      themeColor,
      websitePrice: Number(websitePrice),
      paymentStatus: 'Pending',
      websiteStatus: 'Unpublished',
      createdAt: new Date().toLocaleDateString('en-IN'),

      plans: [
        {
          name: 'Monthly',
          price: Number(monthlyPrice)
        },
        {
          name: 'Quarterly',
          price: Number(quarterlyPrice)
        },
        {
          name: 'Yearly',
          price: Number(yearlyPrice)
        }
      ]
    };

    saveGyms([...gyms, newGym]);

    setGymName('');
    setOwnerName('');
    setPhone('');
    setOwnerUsername('');
    setOwnerPassword('');
    setLogo('');
    setTagline('');
    setThemeColor('#ed202b');
    setMonthlyPrice('');
    setQuarterlyPrice('');
    setYearlyPrice('');
    setWebsitePrice('2999');

    alert('New Gym Added Successfully! Website is Unpublished until payment is marked Paid.');
  }

  // EDIT GYM
  function startEdit(gym) {
    setEditingGymId(gym.id);

    setEditForm({
      logo: gym.logo || '',
      tagline: gym.tagline || '',
      themeColor: gym.themeColor || '#ed202b',

      monthlyPrice:
        gym.plans?.find(p => p.name === 'Monthly')?.price ?? '',

      quarterlyPrice:
        gym.plans?.find(p => p.name === 'Quarterly')?.price ?? '',

      yearlyPrice:
        gym.plans?.find(p => p.name === 'Yearly')?.price ?? '',
      websitePrice: String(gym.websitePrice ?? 2999)
    });
  }

  function updateEditField(field, value) {
    setEditForm(previous => ({
      ...previous,
      [field]: value
    }));
  }

  function saveEdit(gym) {
    const prices = [
      editForm.monthlyPrice,
      editForm.quarterlyPrice,
      editForm.yearlyPrice,
      editForm.websitePrice
    ];

    if (
      prices.some(
        price =>
          String(price).trim() === '' ||
          !Number.isFinite(Number(price)) ||
          Number(price) < 0
      )
    ) {
      alert('Please enter valid membership prices!');
      return;
    }

    const updatedGyms = gyms.map(item => {
      if (item.id !== gym.id) return item;

      return {
        ...item,

        // KEEP ORIGINAL PERMANENT URL
        slug: getGymSlug(item),

        logo: editForm.logo.trim(),

        tagline:
          editForm.tagline.trim() ||
          'BUILD YOUR BEST VERSION',

        themeColor: editForm.themeColor,
        websitePrice: Number(editForm.websitePrice),

        plans: [
          {
            name: 'Monthly',
            price: Number(editForm.monthlyPrice)
          },
          {
            name: 'Quarterly',
            price: Number(editForm.quarterlyPrice)
          },
          {
            name: 'Yearly',
            price: Number(editForm.yearlyPrice)
          }
        ]
      };
    });

    saveGyms(updatedGyms);

    setEditingGymId(null);

    alert('Gym Customization Updated Successfully!');
  }

  // DELETE GYM
  function deleteGym(id) {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this gym account?'
    );

    if (!confirmDelete) return;

    const updatedGyms = gyms.filter(
      gym => gym.id !== id
    );

    saveGyms(updatedGyms);

    if (editingGymId === id) {
      setEditingGymId(null);
    }

    alert('Gym Account Deleted Successfully!');
  }

  // UPDATE WEBSITE PAYMENT / PUBLISH STATUS
  function updateGymStatus(id, field, value) {
    const selectedGym = gyms.find(gym => gym.id === id);
    if (!selectedGym) return;

    // A final website cannot be published before payment is confirmed.
    if (
      field === 'websiteStatus' &&
      value === 'Published' &&
      selectedGym.paymentStatus !== 'Paid'
    ) {
      alert('Please mark the payment as Paid before publishing the final website.');
      return;
    }

    const updatedGyms = gyms.map(gym => {
      if (gym.id !== id) return gym;

      // If payment is changed back to Pending, automatically unpublish it.
      if (field === 'paymentStatus' && value === 'Pending') {
        return {
          ...gym,
          paymentStatus: 'Pending',
          websiteStatus: 'Unpublished'
        };
      }

      return { ...gym, [field]: value };
    });

    saveGyms(updatedGyms);
  }

  const totalSales = gyms.reduce((sum, gym) =>
    sum + (gym.paymentStatus === 'Paid' ? Number(gym.websitePrice || 0) : 0), 0
  );
  const paidCount = gyms.filter(gym => gym.paymentStatus === 'Paid').length;
  const pendingCount = gyms.filter(gym => gym.paymentStatus !== 'Paid').length;

  // STYLES
  const styles = {
    page: {
      minHeight: '100vh',
      background: '#080808',
      color: 'white',
      padding: '30px 20px',
      fontFamily: 'Montserrat, sans-serif'
    },

    container: {
      maxWidth: '1000px',
      margin: 'auto'
    },

    heading: {
      color: '#ed202b',
      textAlign: 'center',
      marginBottom: '30px'
    },

    card: {
      background: '#151515',
      padding: '25px',
      borderRadius: '12px',
      marginBottom: '25px',
      border: '1px solid #333'
    },

    input: {
      width: '100%',
      padding: '12px',
      margin: '8px 0',
      boxSizing: 'border-box',
      borderRadius: '6px',
      border: '1px solid #444',
      background: '#080808',
      color: 'white'
    },

    button: {
      padding: '12px 20px',
      background: '#ed202b',
      color: 'white',
      border: 'none',
      borderRadius: '6px',
      cursor: 'pointer',
      fontWeight: 'bold',
      marginTop: '10px',
      marginRight: '8px'
    },

    gymItem: {
      background: '#202020',
      padding: '15px',
      borderRadius: '8px',
      marginTop: '12px'
    },

    label: {
      display: 'block',
      marginTop: '15px',
      color: '#ddd'
    },

    editBox: {
      background: '#101010',
      border: '1px solid #ed202b',
      padding: '18px',
      borderRadius: '8px',
      marginTop: '15px'
    }
  };

  // ADMIN LOGIN PAGE
  if (!loggedIn) {
    return (
      <div style={styles.page}>
        <div style={styles.container}>
          <h1 style={styles.heading}>
            DREAM FITNESS ADMIN LOGIN
          </h1>

          <div style={styles.card}>
            <input
              style={styles.input}
              placeholder="Admin Username"
              value={username}
              onChange={e => setUsername(e.target.value)}
            />

            <input
              style={styles.input}
              type="password"
              placeholder="Admin Password"
              value={password}
              onChange={e => setPassword(e.target.value)}
            />

            <button
              style={styles.button}
              onClick={login}
            >
              LOGIN
            </button>
          </div>
        </div>
      </div>
    );
  }

  // MAIN ADMIN DASHBOARD
  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <h1 style={styles.heading}>
          MAIN ADMIN DASHBOARD
        </h1>

        {/* WEBSITE SALES SUMMARY */}
        <div style={{ ...styles.card, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '15px' }}>
          <div><p style={{ color: '#aaa' }}>TOTAL WEBSITES</p><h2>{gyms.length}</h2></div>
          <div><p style={{ color: '#aaa' }}>PAID WEBSITES</p><h2 style={{ color: '#25D366' }}>{paidCount}</h2></div>
          <div><p style={{ color: '#aaa' }}>PENDING PAYMENTS</p><h2 style={{ color: '#ffb020' }}>{pendingCount}</h2></div>
          <div><p style={{ color: '#aaa' }}>TOTAL SALES</p><h2 style={{ color: '#25D366' }}>₹{totalSales.toLocaleString('en-IN')}</h2></div>
        </div>

        {/* ADD NEW GYM */}
        <div style={styles.card}>
          <h2>ADD NEW GYM</h2>

          <input
            style={styles.input}
            placeholder="Gym Name"
            value={gymName}
            onChange={e => setGymName(e.target.value)}
          />

          <input
            style={styles.input}
            placeholder="Owner Name"
            value={ownerName}
            onChange={e => setOwnerName(e.target.value)}
          />

          <input
            style={styles.input}
            placeholder="Owner Mobile Number"
            value={phone}
            onChange={e => setPhone(e.target.value)}
          />

          <input
            style={styles.input}
            placeholder="Owner Username"
            value={ownerUsername}
            onChange={e => setOwnerUsername(e.target.value)}
          />

          <input
            style={styles.input}
            type="password"
            placeholder="Owner Password"
            value={ownerPassword}
            onChange={e => setOwnerPassword(e.target.value)}
          />

          <hr style={{ borderColor: '#444', margin: '25px 0' }} />

          <h2>GYM CUSTOMIZATION</h2>

          <label style={styles.label}>
            Gym Logo URL (Optional)
          </label>

          <input
            style={styles.input}
            placeholder="Paste Gym Logo Image URL"
            value={logo}
            onChange={e => setLogo(e.target.value)}
          />

          {logo.trim() && (
            <img
              src={logo}
              alt="Gym Logo Preview"
              style={{
                width: '100px',
                height: '100px',
                objectFit: 'contain',
                background: 'white',
                borderRadius: '8px',
                padding: '8px'
              }}
            />
          )}

          <label style={styles.label}>
            Gym Tagline
          </label>

          <input
            style={styles.input}
            placeholder="Example: NO PAIN NO GAIN"
            value={tagline}
            onChange={e => setTagline(e.target.value)}
          />

          <label style={styles.label}>
            Gym Theme Color
          </label>

          <input
            type="color"
            value={themeColor}
            onChange={e => setThemeColor(e.target.value)}
            style={{
              width: '100%',
              height: '50px',
              marginTop: '8px',
              background: '#080808',
              border: '1px solid #444',
              borderRadius: '6px',
              cursor: 'pointer'
            }}
          />

          <hr style={{ borderColor: '#444', margin: '25px 0' }} />

          <h2>MEMBERSHIP PLANS</h2>

          <input
            style={styles.input}
            type="number"
            min="0"
            placeholder="Monthly Price (₹)"
            value={monthlyPrice}
            onChange={e => setMonthlyPrice(e.target.value)}
          />

          <input
            style={styles.input}
            type="number"
            min="0"
            placeholder="Quarterly Price (₹)"
            value={quarterlyPrice}
            onChange={e => setQuarterlyPrice(e.target.value)}
          />

          <input
            style={styles.input}
            type="number"
            min="0"
            placeholder="Yearly Price (₹)"
            value={yearlyPrice}
            onChange={e => setYearlyPrice(e.target.value)}
          />

          <hr style={{ borderColor: '#444', margin: '25px 0' }} />
          <h2>WEBSITE SELLING PRICE</h2>
          <label style={styles.label}>One-Time Website Price (₹)</label>
          <input
            style={styles.input}
            type="number"
            min="0"
            placeholder="Website Selling Price (₹)"
            value={websitePrice}
            onChange={e => setWebsitePrice(e.target.value)}
          />

          <button
            style={styles.button}
            onClick={addGym}
          >
            ADD NEW GYM
          </button>
        </div>

        {/* ALL GYM ACCOUNTS */}
        <div style={styles.card}>
          <h2>ALL GYM ACCOUNTS ({gyms.length})</h2>

          {gyms.length === 0 ? (
            <p>No gyms added yet.</p>
          ) : (
            gyms.map(gym => {
              const gymSlug = getGymSlug(gym);
              const isEditing = editingGymId === gym.id;

              return (
                <div
                  key={gym.id}
                  style={styles.gymItem}
                >
                  {gym.logo && (
                    <img
                      src={gym.logo}
                      alt={`${gym.gymName} Logo`}
                      style={{
                        width: '75px',
                        height: '75px',
                        objectFit: 'contain',
                        background: 'white',
                        borderRadius: '8px',
                        padding: '5px'
                      }}
                    />
                  )}

                  <h3 style={{
                    color: gym.themeColor || '#ed202b'
                  }}>
                    {gym.gymName}
                  </h3>

                  <p>Owner: {gym.ownerName}</p>
                  <p>Phone: {gym.phone}</p>
                  <p>Username: {gym.ownerUsername}</p>

                  <p>
                    Final Website URL: /{gymSlug}
                  </p>

                  <div style={{
                    background: '#101010',
                    border: '1px solid #444',
                    borderRadius: '8px',
                    padding: '12px',
                    marginTop: '12px'
                  }}>
                    <p style={{ marginTop: 0, color: '#25D366', fontWeight: 'bold' }}>
                      CLIENT DEMO LINK (VIEW ONLY)
                    </p>
                    <p style={{ wordBreak: 'break-all' }}>
                      {getDemoUrl(gym)}
                    </p>
                    <button
                      type="button"
                      style={{ ...styles.button, background: '#2457a7' }}
                      onClick={() => copyDemoLink(gym)}
                    >
                      COPY DEMO LINK
                    </button>
                    <button
                      type="button"
                      style={{ ...styles.button, background: '#168447' }}
                      onClick={() => shareDemoOnWhatsApp(gym)}
                    >
                      SHARE DEMO ON WHATSAPP
                    </button>
                    <p style={{ color: '#aaa', fontSize: '12px', marginBottom: 0 }}>
                      Client can view the demo only. Editing is not available.
                    </p>
                  </div>

                  <p>Website Selling Price: ₹{Number(gym.websitePrice || 0).toLocaleString('en-IN')}</p>
                  <p>Payment Status: <strong style={{ color: gym.paymentStatus === 'Paid' ? '#25D366' : '#ffb020' }}>{gym.paymentStatus || 'Pending'}</strong></p>
                  <p>Website Status: <strong style={{ color: gym.websiteStatus === 'Published' ? '#25D366' : '#ffb020' }}>{gym.websiteStatus || 'Unpublished'}</strong></p>
                  <button
                    style={{ ...styles.button, background: gym.paymentStatus === 'Paid' ? '#555' : '#168447' }}
                    onClick={() => updateGymStatus(gym.id, 'paymentStatus', gym.paymentStatus === 'Paid' ? 'Pending' : 'Paid')}
                  >
                    {gym.paymentStatus === 'Paid' ? 'MARK PAYMENT PENDING' : 'MARK PAYMENT PAID'}
                  </button>
                  <button
                    style={{ ...styles.button, background: gym.websiteStatus === 'Published' ? '#555' : '#2457a7' }}
                    onClick={() => updateGymStatus(gym.id, 'websiteStatus', gym.websiteStatus === 'Published' ? 'Unpublished' : 'Published')}
                  >
                    {gym.websiteStatus === 'Published' ? 'UNPUBLISH WEBSITE' : 'PUBLISH WEBSITE'}
                  </button>

                  <p>Tagline: {gym.tagline || 'Not Set'}</p>

                  <p>
                    Monthly: ₹
                    {gym.plans?.find(p => p.name === 'Monthly')?.price ?? 'Not Set'}
                  </p>

                  <p>
                    Quarterly: ₹
                    {gym.plans?.find(p => p.name === 'Quarterly')?.price ?? 'Not Set'}
                  </p>

                  <p>
                    Yearly: ₹
                    {gym.plans?.find(p => p.name === 'Yearly')?.price ?? 'Not Set'}
                  </p>

                  {!isEditing ? (
                    <button
                      style={styles.button}
                      onClick={() => startEdit(gym)}
                    >
                      EDIT GYM
                    </button>
                  ) : (
                    <div style={styles.editBox}>
                      <h3>EDIT {gym.gymName}</h3>

                      <label style={styles.label}>
                        Gym Logo URL
                      </label>

                      <input
                        style={styles.input}
                        placeholder="Paste Gym Logo Image URL"
                        value={editForm.logo}
                        onChange={e =>
                          updateEditField('logo', e.target.value)
                        }
                      />

                      {editForm.logo.trim() && (
                        <img
                          src={editForm.logo}
                          alt="Logo Preview"
                          style={{
                            width: '90px',
                            height: '90px',
                            objectFit: 'contain',
                            background: 'white',
                            padding: '5px',
                            borderRadius: '6px'
                          }}
                        />
                      )}

                      <label style={styles.label}>
                        Gym Tagline
                      </label>

                      <input
                        style={styles.input}
                        placeholder="Enter Gym Tagline"
                        value={editForm.tagline}
                        onChange={e =>
                          updateEditField('tagline', e.target.value)
                        }
                      />

                      <label style={styles.label}>
                        Gym Theme Color
                      </label>

                      <input
                        type="color"
                        value={editForm.themeColor}
                        onChange={e =>
                          updateEditField('themeColor', e.target.value)
                        }
                        style={{
                          width: '100%',
                          height: '50px',
                          marginTop: '8px',
                          background: '#080808',
                          border: '1px solid #444',
                          borderRadius: '6px',
                          cursor: 'pointer'
                        }}
                      />

                      <label style={styles.label}>
                        Monthly Price (₹)
                      </label>

                      <input
                        style={styles.input}
                        type="number"
                        min="0"
                        value={editForm.monthlyPrice}
                        onChange={e =>
                          updateEditField('monthlyPrice', e.target.value)
                        }
                      />

                      <label style={styles.label}>
                        Quarterly Price (₹)
                      </label>

                      <input
                        style={styles.input}
                        type="number"
                        min="0"
                        value={editForm.quarterlyPrice}
                        onChange={e =>
                          updateEditField('quarterlyPrice', e.target.value)
                        }
                      />

                      <label style={styles.label}>
                        Yearly Price (₹)
                      </label>

                      <input
                        style={styles.input}
                        type="number"
                        min="0"
                        value={editForm.yearlyPrice}
                        onChange={e =>
                          updateEditField('yearlyPrice', e.target.value)
                        }
                      />

                      <label style={styles.label}>Website Selling Price (₹)</label>
                      <input
                        style={styles.input}
                        type="number"
                        min="0"
                        value={editForm.websitePrice}
                        onChange={e => updateEditField('websitePrice', e.target.value)}
                      />

                      <button
                        style={styles.button}
                        onClick={() => saveEdit(gym)}
                      >
                        SAVE CHANGES
                      </button>

                      <button
                        style={{
                          ...styles.button,
                          background: '#555'
                        }}
                        onClick={() => setEditingGymId(null)}
                      >
                        CANCEL
                      </button>
                    </div>
                  )}

                  <button
                    style={{
                      ...styles.button,
                      background: '#555'
                    }}
                    onClick={() => deleteGym(gym.id)}
                  >
                    DELETE GYM
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* VISITOR ENQUIRIES */}
        <div style={styles.card}>
          <h2>
            DREAM FITNESS VISITOR ENQUIRIES ({visitors.length})
          </h2>

          {visitors.length === 0 ? (
            <p>No enquiries yet.</p>
          ) : (
            visitors.map(visitor => (
              <div
                key={visitor.id}
                style={styles.gymItem}
              >
                <h3>{visitor.name}</h3>

                <p>Mobile: {visitor.phone}</p>
                <p>Fitness Goal: {visitor.goal}</p>
                <p>Date: {visitor.date}</p>

                <a
                  href={`https://wa.me/${String(visitor.phone).replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  style={{ color: '#25D366' }}
                >
                  Contact on WhatsApp
                </a>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default Admin;
