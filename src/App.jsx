
import { useState } from 'react'
import EnquiryForm from './EnquiryForm'
import './App.css'

function App({ gym, preview = false }) {

  // READ SAVED OWNER CUSTOMIZATION
  function getCustomization() {
    if (preview) return {}

    try {
      const saved = JSON.parse(
        localStorage.getItem('dreamGymCustomizations') || '{}'
      )

      return saved[gym?.slug] || {}
    } catch {
      return {}
    }
  }

  const customization = getCustomization()

  // MERGE GYM DATA
  const currentGym = {
    ...gym,
    ...customization,
    plans: customization.plans || gym?.plans || []
  }

  const gymName =
    currentGym?.gymName ||
    currentGym?.name ||
    'DREAM FITNESS'

  const tagline =
    currentGym?.tagline ||
    'BUILD YOUR BEST VERSION'

  const themeColor =
    currentGym?.themeColor || '#ed202b'

  const logo = currentGym?.logo || ''
  const heroImage = currentGym?.heroImage || ''

  const phone = String(currentGym?.phone || '')
    .replace(/\D/g, '')

  const address = currentGym?.address || ''
  const aboutUs = currentGym?.aboutUs || ''

  const facilities = Array.isArray(currentGym?.facilities)
    ? currentGym.facilities
    : []

  const whatsappUrl = phone
    ? `https://wa.me/${phone}`
    : '#enquiry'

  const plans = Array.isArray(currentGym?.plans)
    ? currentGym.plans
    : []

  function getPlanPrice(planName) {
    const plan = plans.find(item =>
      String(item?.name || '').toLowerCase() ===
      planName.toLowerCase()
    )

    if (!plan) return null

    return plan.price ?? plan.amount ?? null
  }

  const accentStyle = {
    color: themeColor
  }

  const buttonStyle = {
    backgroundColor: themeColor,
    borderColor: themeColor
  }

  const [weight, setWeight] = useState('')
  const [height, setHeight] = useState('')
  const [bmi, setBmi] = useState(null)
  const [category, setCategory] = useState('')

  // BMI CALCULATOR
  function calculateBMI() {
    const w = Number(weight)
    const h = Number(height) / 100

    if (!w || !h || w <= 0 || h <= 0) {
      alert('Please enter valid weight and height')
      return
    }

    const result = (w / (h * h)).toFixed(1)
    setBmi(result)

    if (result < 18.5) setCategory('Underweight')
    else if (result < 25) setCategory('Normal Weight')
    else if (result < 30) setCategory('Overweight')
    else setCategory('Obesity')
  }

  return (
    <div
      className="app"
      style={{ '--gym-accent': themeColor }}
    >

      {/* NAVBAR */}
      <nav className="navbar">

        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px'
        }}>

          {logo && (
            <img
              src={logo}
              alt={`${gymName} Logo`}
              style={{
                width: '55px',
                height: '55px',
                objectFit: 'contain'
              }}
            />
          )}

          <h2 style={accentStyle}>
            {gymName}
          </h2>

        </div>

        <div className="navlinks">
          <a href="#home">Home</a>
          <a href="#features">Features</a>
          <a href="#about">About</a>
          <a href="#bmi">BMI Calculator</a>
          <a href="#plans">Plans</a>
        </div>

        <a
          className="join"
          href="#plans"
          style={buttonStyle}
        >
          JOIN NOW
        </a>

      </nav>

      {/* HERO SECTION */}
      <section className="hero" id="home">

        <div className="heroText">

          <p className="red" style={accentStyle}>
            WELCOME TO {gymName}
          </p>

          <h1 style={{ overflowWrap: 'anywhere' }}>
            {tagline}
          </h1>

          <p className="description">
            {tagline}

            <br />

            Push your limits. Train harder. Become stronger.
            Your transformation starts here.
          </p>

          <a
            className="join big"
            href="#bmi"
            style={buttonStyle}
          >
            START YOUR JOURNEY →
          </a>

        </div>

        <div
          className="heroImage"
          style={heroImage ? {
            backgroundImage: `url("${heroImage}")`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat'
          } : {}}
        >

          {!heroImage && logo && (
            <img
              src={logo}
              alt={`${gymName} Logo`}
              style={{
                width: '140px',
                maxWidth: '80%',
                objectFit: 'contain',
                position: 'relative',
                zIndex: 2
              }}
            />
          )}

          {!heroImage && (
            <div className="circle"></div>
          )}

          <div className="heroLabel">
            {gymName.toUpperCase()}<br />

            <span style={accentStyle}>
              NO LIMITS.
            </span>
          </div>

        </div>

      </section>

      {/* ABOUT OUR GYM */}
      {(aboutUs || facilities.length > 0 || address) && (
        <section className="features" id="about">

          <p className="red" style={accentStyle}>
            ABOUT US
          </p>

          <h2>
            WELCOME TO {gymName}
          </h2>

          {aboutUs && (
            <p className="description">
              {aboutUs}
            </p>
          )}

          {facilities.length > 0 && (
            <>
              <h2 style={accentStyle}>
                OUR FACILITIES
              </h2>

              <div className="cards">

                {facilities.map((facility, index) => (
                  <div className="card" key={index}>
                    <h3 style={accentStyle}>
                      {facility}
                    </h3>
                  </div>
                ))}

              </div>
            </>
          )}

          {address && (
            <p>
              <strong style={accentStyle}>
                Gym Address:
              </strong>{' '}
              {address}
            </p>
          )}

        </section>
      )}

      {/* FEATURES */}
      <section className="features" id="features">

        <p className="red" style={accentStyle}>
          TRAIN SMARTER
        </p>

        <h2>YOUR FITNESS TOOLS</h2>

        <div className="cards">

          <div className="card">
            <h3 style={accentStyle}>
              BMI CALCULATOR
            </h3>

            <p>Calculate your Body Mass Index.</p>

            <a href="#bmi" style={accentStyle}>
              CALCULATE →
            </a>
          </div>

          <div className="card">
            <h3 style={accentStyle}>
              CALORIE TRACKER
            </h3>

            <p>Manage your daily calorie needs.</p>

            <a href="#calories" style={accentStyle}>
              EXPLORE →
            </a>
          </div>

          <div className="card">
            <h3 style={accentStyle}>
              AI DIET PLANNER
            </h3>

            <p>Plan your nutrition and fitness goals.</p>

            <a href="#diet" style={accentStyle}>
              EXPLORE →
            </a>
          </div>

        </div>

      </section>

      {/* BMI CALCULATOR */}
      <section className="features" id="bmi">

        <p className="red" style={accentStyle}>
          KNOW YOUR BODY
        </p>

        <h2>BMI CALCULATOR</h2>

        <div className="bmiBox">

          <label>Weight (KG)</label>

          <input
            type="number"
            placeholder="Enter your weight"
            value={weight}
            onChange={e => setWeight(e.target.value)}
          />

          <label>Height (CM)</label>

          <input
            type="number"
            placeholder="Enter your height"
            value={height}
            onChange={e => setHeight(e.target.value)}
          />

          <button
            className="join big"
            style={buttonStyle}
            onClick={calculateBMI}
          >
            CALCULATE BMI
          </button>

          {bmi !== null && (
            <div className="bmiResult">

              <h3>
                Your BMI: <span>{bmi}</span>
              </h3>

              <p>{category}</p>

              <small>
                BMI is a screening measure, not a complete health diagnosis.
              </small>

            </div>
          )}

        </div>

      </section>

      {/* CALORIE TRACKER */}
      <section className="features" id="calories">

        <p className="red" style={accentStyle}>
          TRACK YOUR HEALTH
        </p>

        <h2>CALORIE TRACKER</h2>

        <div className="bmiBox">

          <label>Age (Years)</label>
          <input type="number" id="age" placeholder="Enter your age" />

          <label>Gender</label>

          <select id="gender">
            <option value="male">Male</option>
            <option value="female">Female</option>
          </select>

          <label>Weight (KG)</label>
          <input type="number" id="calWeight" placeholder="Enter weight" />

          <label>Height (CM)</label>
          <input type="number" id="calHeight" placeholder="Enter height" />

          <label>Activity Level</label>

          <select id="activity">
            <option value="1.2">Low Activity</option>
            <option value="1.375">Light Exercise</option>
            <option value="1.55">Moderate Exercise</option>
            <option value="1.725">Heavy Exercise</option>
          </select>

          <button
            className="join big"
            style={buttonStyle}
            onClick={() => {

              const age = Number(document.getElementById('age').value)
              const weight = Number(document.getElementById('calWeight').value)
              const height = Number(document.getElementById('calHeight').value)
              const gender = document.getElementById('gender').value
              const activity = Number(document.getElementById('activity').value)

              if (
                !age || !weight || !height ||
                age <= 0 || weight <= 0 || height <= 0
              ) {
                alert('Please enter valid details')
                return
              }

              const bmr = gender === 'male'
                ? 10 * weight + 6.25 * height - 5 * age + 5
                : 10 * weight + 6.25 * height - 5 * age - 161

              alert(
                'Your daily maintenance calories: ' +
                Math.round(bmr * activity) + ' kcal'
              )

            }}
          >
            CALCULATE CALORIES
          </button>

        </div>

      </section>

      {/* AI DIET PLANNER */}
      <section className="features" id="diet">

        <p className="red" style={accentStyle}>
          SMART NUTRITION
        </p>

        <h2>AI DIET PLANNER</h2>

        <div className="bmiBox">

          <label>Your Goal</label>

          <select id="dietGoal">
            <option value="Weight Loss">Weight Loss</option>
            <option value="Muscle Gain">Muscle Gain</option>
            <option value="Weight Gain">Weight Gain</option>
            <option value="Maintain Weight">Maintain Weight</option>
          </select>

          <label>Food Preference</label>

          <select id="foodType">
            <option value="Vegetarian">Vegetarian</option>
            <option value="Non-Vegetarian">Non-Vegetarian</option>
          </select>

          <button
            className="join big"
            style={buttonStyle}
            onClick={() => {

              const goal = document.getElementById('dietGoal').value
              const food = document.getElementById('foodType').value

              const dietPlans = {
                'Weight Loss':
                  'Breakfast: Poha + curd | Lunch: Dal + chapati + salad | Dinner: Soup + paneer',

                'Muscle Gain':
                  'Breakfast: Oats + milk + banana | Lunch: Rice + dal + paneer/chicken | Dinner: Chapati + vegetables',

                'Weight Gain':
                  'Breakfast: Banana shake + nuts | Lunch: Rice + dal + chapati | Dinner: Paneer/chicken + curd',

                'Maintain Weight':
                  'Breakfast: Idli + sambar | Lunch: Chapati + dal + vegetables | Dinner: Rice + protein'
              }

              alert(
                goal + ' (' + food + ') Diet Plan:\n\n' +
                dietPlans[goal]
              )

            }}
          >
            GENERATE DIET PLAN
          </button>

        </div>

      </section>

      {/* MEMBERSHIP PLANS */}
      <section className="features" id="plans">

        <p className="red" style={accentStyle}>
          MEMBERSHIP
        </p>

        <h2>CHOOSE YOUR PLAN</h2>

        <div className="cards">

          {['Monthly', 'Quarterly', 'Yearly'].map(planName => {

            const price = getPlanPrice(planName)

            return (
              <div className="card" key={planName}>

                <h3 style={accentStyle}>
                  {planName.toUpperCase()}
                </h3>

                <h2 style={accentStyle}>
                  {price !== null && price !== ''
                    ? `₹${Number(price).toLocaleString('en-IN')}`
                    : 'Contact Gym'}
                </h2>

                <p>
                  {planName === 'Monthly' &&
                    'Flexible monthly membership.'}

                  {planName === 'Quarterly' &&
                    'Three months of progress.'}

                  {planName === 'Yearly' &&
                    'One year of transformation.'}
                </p>

                <a
                  href="#enquiry"
                  style={accentStyle}
                >
                  ENQUIRE →
                </a>

              </div>
            )

          })}

        </div>

      </section>

      {/* ENQUIRY FORM */}
      <section className="features" id="enquiry">

        <p className="red" style={accentStyle}>
          JOIN OUR GYM
        </p>

        <h2>VISITOR ENQUIRY FORM</h2>

        <EnquiryForm gym={currentGym} />

      </section>

      {/* CONTACT */}
      <section className="features contact" id="contact">

        <p className="red" style={accentStyle}>
          LET'S GET STARTED
        </p>

        <h2>
          YOUR FITNESS JOURNEY STARTS NOW.
        </h2>

        {phone && (
          <p>
            Phone: {currentGym.phone}
          </p>
        )}

        {address && (
          <p>
            Address: {address}
          </p>
        )}

        <a
          className="join big"
          href={whatsappUrl}
          target="_blank"
          rel="noreferrer"
          style={buttonStyle}
        >
          CONTACT ON WHATSAPP →
        </a>

      </section>

      {/* FOOTER */}
      <footer>
        © 2026 {gymName}. ALL RIGHTS RESERVED.
      </footer>

    </div>
  )
}

export default App
