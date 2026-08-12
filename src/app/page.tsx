"use client";

import { useState, useRef } from "react";
import { authenticateModerator, submitUserEntry } from "./actions";

export default function Home() {
  const [moderatorId, setModeratorId] = useState<string | null>(null);
  
  // Auth state
  const [authCode, setAuthCode] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");

  // Form visibility state
  const [showName, setShowName] = useState(false);
  const [showAddress, setShowAddress] = useState(false);
  const [showDob, setShowDob] = useState(false);

  // Form submission state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState({ text: "", type: "" });
  const formRef = useRef<HTMLFormElement>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthLoading(true);

    const result = await authenticateModerator(authCode);
    
    if (result.success && result.moderatorId) {
      setModeratorId(result.moderatorId);
    } else {
      setAuthError(result.error || "Failed to login.");
    }
    
    setAuthLoading(false);
  };

  const handleLogout = () => {
    setModeratorId(null);
    setAuthCode("");
    setSubmitMessage({ text: "", type: "" });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!moderatorId || !formRef.current) return;

    setSubmitMessage({ text: "", type: "" });
    setIsSubmitting(true);

    const formData = new FormData(formRef.current);
    formData.append("moderatorId", moderatorId);

    const result = await submitUserEntry(formData);

    if (result.success) {
      setSubmitMessage({ text: "User entry saved successfully!", type: "success" });
      formRef.current.reset();
      
      // Optionally hide the extra fields again after a successful submission
      setShowName(false);
      setShowAddress(false);
      setShowDob(false);
      
      // Clear success message after 3 seconds
      setTimeout(() => {
        setSubmitMessage({ text: "", type: "" });
      }, 3000);
    } else {
      setSubmitMessage({ text: result.error || "Failed to save entry.", type: "error" });
    }

    setIsSubmitting(false);
  };

  if (!moderatorId) {
    return (
      <main className="container">
        <div className="card">
          <h1 className="title">Moderator Login</h1>
          {authError && <div className="message error">{authError}</div>}
          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label className="label" htmlFor="authCode">Authentication Code</label>
              <input
                id="authCode"
                type="password"
                className="input"
                value={authCode}
                onChange={(e) => setAuthCode(e.target.value)}
                placeholder="Enter your moderator code"
                required
              />
            </div>
            <button type="submit" className="button" disabled={authLoading}>
              {authLoading ? "Verifying..." : "Login"}
            </button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className="container">
      <div className="card">
        <div className="header">
          <h1 className="title" style={{ marginBottom: 0 }}>Data Entry</h1>
          <button onClick={handleLogout} className="logout">Logout</button>
        </div>

        {submitMessage.text && (
          <div className={`message ${submitMessage.type}`}>
            {submitMessage.text}
          </div>
        )}

        <form ref={formRef} onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="label" htmlFor="phoneNumber">Phone Number *</label>
            <div className="input-group">
              <select className="select" name="countryCode" defaultValue="+91">
                <option value="+91">+91 (IN)</option>
                <option value="+1">+1 (US/CA)</option>
                <option value="+44">+44 (UK)</option>
                <option value="+61">+61 (AU)</option>
                {/* Add more as needed */}
              </select>
              <input
                id="phoneNumber"
                name="phoneNumber"
                type="tel"
                className="input"
                placeholder="9876543210"
                required
              />
            </div>
          </div>

          <div className="actions">
            {!showName && (
              <button type="button" className="button-outline button" onClick={() => setShowName(true)}>
                + Add Name
              </button>
            )}
            {!showAddress && (
              <button type="button" className="button-outline button" onClick={() => setShowAddress(true)}>
                + Add Address
              </button>
            )}
            {!showDob && (
              <button type="button" className="button-outline button" onClick={() => setShowDob(true)}>
                + Add DOB
              </button>
            )}
          </div>

          {showName && (
            <div className="form-group animate-in">
              <label className="label" htmlFor="name">Full Name</label>
              <input id="name" name="name" type="text" className="input" placeholder="Enter name" />
            </div>
          )}

          {showAddress && (
            <div className="form-group animate-in">
              <label className="label" htmlFor="address">Address</label>
              <textarea 
                id="address" 
                name="address" 
                className="input" 
                placeholder="Enter full address"
                rows={3}
              />
            </div>
          )}

          {showDob && (
            <div className="form-group animate-in">
              <label className="label" htmlFor="dob">Date of Birth</label>
              <input id="dob" name="dob" type="date" className="input" />
            </div>
          )}

          <div style={{ marginTop: '2rem' }}>
            <button type="submit" className="button" disabled={isSubmitting}>
              {isSubmitting ? "Saving..." : "Submit Entry"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
