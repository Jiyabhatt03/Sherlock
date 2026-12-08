import { useState } from "react";
import "./LandingPage.css";
export default function LandingPage({
    enterGuest,
    loginSuccess,
    showLogin,
    setShowLogin
}) {

    const [signup, setSignup] = useState(false);

    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const handleAuth = async () => {

        try {

            const url = signup
                ? "http://localhost:8000/signup"
                : "http://localhost:8000/login";

            const body = signup
                ? {
                    username,
                    email,
                    password
                }
                : {
                    email,
                    password
                };

            const response = await fetch(url, {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(body)

            });

            const data = await response.json();

            console.log(data);

            // Login / signup failed
            if (data.success === false) {

                alert(data.message);

                return;

            }

            // Login successful
            loginSuccess(data);

        }

        catch (err) {

            console.error(err);

            alert("Unable to connect to Sherlock.");

        }

    };

    return (

        <div className="landing-page">

            <div className="landing-overlay" />

            <div className="landing-card">

                <div className="landing-logo">

                    <i className="ti ti-spy" />

                </div>

                <h1 className="landing-title">
                    SHERLOCK
                </h1>

                <p className="landing-tagline">
                    Digital Detective Intelligence Platform
                </p>

                <p className="landing-desc">
                    Examine digital evidence, expose scams,
                    inspect suspicious media, and consult Sherlock's
                    AI investigator.
                </p>

                <div className="landing-buttons">

                    <button
                        className="guest-btn"
                        onClick={enterGuest}
                    >
                        <i className="ti ti-user" />
                        Continue as Guest
                    </button>

                    <button
                        className="detective-btn"
                        onClick={() => setShowLogin(true)}
                    >
                        <i className="ti ti-lock-open" />
                        Become a Detective
                    </button>

                </div>

                <div className="landing-features">

                    <div>

                        <i className="ti ti-shield-search" />
                        AI Scam Detection

                    </div>

                    <div>

                        <i className="ti ti-scan" />
                        Sherlock Scan

                    </div>

                    <div>

                        <i className="ti ti-message-chatbot" />
                        Consult Sherlock

                    </div>

                </div>

                <div className="landing-quote">

                    "When you eliminate the impossible, whatever remains,
                    however improbable, must be the truth."

                </div>

            </div>
            {showLogin && (

                <div className="login-overlay">

                    <div className="login-box">

                        <h2>

                            {signup ? "Join Sherlock" : "Welcome Detective"}

                        </h2>

                        <input
                            placeholder="Email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />

                        {signup && (

                            <input
                                placeholder="Username"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                            />

                        )}

                        <input
                            type="password"
                            placeholder="Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />

                        <button onClick={handleAuth}>
                            {signup ? "Create Account" : "Login"}
                        </button>

                        <p>

                            {signup ?

                                "Already have an account?"

                                :

                                "New Detective?"

                            }

                            <span
                                onClick={() => setSignup(!signup)}
                            >

                                {signup ?

                                    " Login"

                                    :

                                    " Create one"

                                }

                            </span>

                        </p>

                        <button
                            className="close-login"
                            onClick={() => setShowLogin(false)}
                        >

                            <i className="ti ti-x" />

                        </button>

                    </div>

                </div>

            )}
        </div>

    );

}