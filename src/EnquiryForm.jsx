
import { useState } from "react";
import { saveVisitor } from "./visitorData";

function EnquiryForm({ gym }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [goal, setGoal] = useState("");
  const [consent, setConsent] = useState(false);
  const [message, setMessage] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!consent) {
      setMessage("Please give consent first.");
      return;
    }

    saveVisitor({
      gymId: gym.id,
      name,
      phone,
      goal
    });

    setName("");
    setPhone("");
    setGoal("");
    setConsent(false);
    setMessage("Enquiry submitted successfully!");

  };

  return (
    <form onSubmit={handleSubmit}>
      <h2>Join {gym.name}</h2>

      <input
        placeholder="Your Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
      />

      <input
        placeholder="Mobile Number"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        type="tel"
        pattern="[0-9]{10}"
        required
      />

      <select
        value={goal}
        onChange={(e) => setGoal(e.target.value)}
        required
      >
        <option value="">Select Fitness Goal</option>
        <option value="Weight Loss">Weight Loss</option>
        <option value="Muscle Gain">Muscle Gain</option>
        <option value="Fitness">General Fitness</option>
      </select>

      <label>
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
        />
        I agree to share my details with this gym.
      </label>

      <button type="submit">Submit Enquiry</button>

      <p>{message}</p>
    </form>
  );
}

export default EnquiryForm;
