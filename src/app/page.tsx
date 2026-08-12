"use client";

import { useState, useRef } from "react";
import { authenticateModerator, submitUserEntry, searchUserByPhone } from "./actions";

export default function Home() {
  const [moderatorId, setModeratorId] = useState<string | null>(null);
  const [moderatorName, setModeratorName] = useState<string>("");
  
  // Auth state
  const [authCode, setAuthCode] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");

  // Search state
  const [phoneToSearch, setPhoneToSearch] = useState("");
  const [countryCode, setCountryCode] = useState("+91");
  const [isSearching, setIsSearching] = useState(false);

  // Form state
  const [existingUser, setExistingUser] = useState<any>(null);
  const [showName, setShowName] = useState(false);
  const [showAddress, setShowAddress] = useState(false);
  const [showDob, setShowDob] = useState(false);
  
  // Controlled inputs for update mode
  const [nameVal, setNameVal] = useState("");
  const [addressVal, setAddressVal] = useState("");
  const [dobVal, setDobVal] = useState("");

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
      setModeratorName(result.moderatorName || "Unknown");
    } else {
      setAuthError(result.error || "Failed to login.");
    }
    
    setAuthLoading(false);
  };

  const handleLogout = () => {
    setModeratorId(null);
    setModeratorName("");
    setAuthCode("");
    resetFormState();
  };
  
  const resetFormState = () => {
    setPhoneToSearch("");
    setExistingUser(null);
    setShowName(false);
    setShowAddress(false);
    setShowDob(false);
    setNameVal("");
    setAddressVal("");
    setDobVal("");
    setSubmitMessage({ text: "", type: "" });
  };

  const handleSearch = async () => {
    if (!phoneToSearch) return;
    
    setIsSearching(true);
    setSubmitMessage({ text: "", type: "" });
    
    const fullNumber = countryCode + phoneToSearch;
    const result = await searchUserByPhone(fullNumber);
    
    if (result.success && result.user) {
      setExistingUser(result.user);
      // Populate fields
      setNameVal(result.user.name || "");
      setAddressVal(result.user.address || "");
      setDobVal(result.user.date_of_birth || "");
      // Show fields if they have data
      if (result.user.name) setShowName(true);
      if (result.user.address) setShowAddress(true);
      if (result.user.date_of_birth) setShowDob(true);
      
      setSubmitMessage({ text: "User found. You can update missing details.", type: "success" });
    } else {
      setExistingUser(null);
      setNameVal("");
      setAddressVal("");
      setDobVal("");
      setSubmitMessage({ text: "User not found. You can create a new entry.", type: "error" });
    }
    
    setIsSearching(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!moderatorId || !formRef.current) return;

    setSubmitMessage({ text: "", type: "" });
    setIsSubmitting(true);

    const formData = new FormData(formRef.current);
    formData.append("moderatorId", moderatorId);
    
    // We send the full phone number manually
    formData.append("phoneNumber", countryCode + phoneToSearch);
    
    if (existingUser) {
      formData.append("userId", existingUser.id);
    }

    const result = await submitUserEntry(formData);

    if (result.success) {
      setSubmitMessage({ 
        text: result.mode === 'updated' ? "User details updated!" : "New user entry saved!", 
        type: "success" 
      });
      
      if (result.mode !== 'updated') {
        // Only reset completely if it was a new creation, otherwise they might want to stay on the updated record
        setTimeout(() => resetFormState(), 2000);
      } else {
        setTimeout(() => setSubmitMessage({ text: "", type: "" }), 3000);
      }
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
          <div>
            <h1 className="title" style={{ marginBottom: '0.2rem', textAlign: 'left' }}>Data Entry</h1>
            <span className="label">Welcome, {moderatorName}</span>
          </div>
          <button onClick={handleLogout} className="logout">Logout</button>
        </div>

        {submitMessage.text && (
          <div className={`message ${submitMessage.type}`}>
            {submitMessage.text}
          </div>
        )}

        <div className="form-group">
          <label className="label" htmlFor="phoneSearch">Phone Number *</label>
          <div className="input-group">
            <select 
              className="select" 
              style={{ width: 'auto' }}
              value={countryCode} 
              onChange={(e) => setCountryCode(e.target.value)}
            >
              <option value="+91">+91</option>
              <option value="+1">+1</option>
              <option value="+44">+44</option>
              <option value="+61">+61</option>
            </select>
            <input
              id="phoneSearch"
              type="tel"
              className="input"
              placeholder="9876543210"
              value={phoneToSearch}
              onChange={(e) => setPhoneToSearch(e.target.value)}
              required
            />
            <button 
              type="button" 
              className="button" 
              style={{ width: 'auto', padding: '0 1.5rem' }}
              onClick={handleSearch}
              disabled={isSearching || !phoneToSearch}
            >
              {isSearching ? "..." : "Search"}
            </button>
          </div>
        </div>

        {existingUser && (
          <div style={{ backgroundColor: '#e2f0e6', padding: '1rem', borderRadius: '12px', marginBottom: '1.5rem', border: '1px solid #c8e3cf' }}>
            <div style={{ fontSize: '0.9rem', color: '#3d4a41', fontWeight: 600, display: 'flex', justifyContent: 'space-between' }}>
              <span>Entry ID: ID{existingUser.display_id}</span>
              <span>Added by: {existingUser.moderators?.name || "Unknown"}</span>
            </div>
          </div>
        )}

        <form ref={formRef} onSubmit={handleSubmit}>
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
              <input 
                id="name" 
                name="name" 
                type="text" 
                className="input" 
                placeholder="Enter name" 
                value={nameVal}
                onChange={(e) => setNameVal(e.target.value)}
              />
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
                value={addressVal}
                onChange={(e) => setAddressVal(e.target.value)}
              />
            </div>
          )}

          {showDob && (
            <div className="form-group animate-in">
              <label className="label" htmlFor="dob">Date of Birth</label>
              <input 
                id="dob" 
                name="dob" 
                type="date" 
                className="input" 
                value={dobVal}
                onChange={(e) => setDobVal(e.target.value)}
              />
            </div>
          )}

          <div style={{ marginTop: '2rem' }}>
            <button type="submit" className="button" disabled={isSubmitting || !phoneToSearch}>
              {isSubmitting ? "Saving..." : (existingUser ? "Update Details" : "Submit New Entry")}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
