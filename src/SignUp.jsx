import { useState } from "react";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { ref, set } from "firebase/database";
import { auth, database } from "./firebase";
import { useNavigate, Link } from "react-router-dom";

export default function SignUp() {
    const [emailValue, setEmailValue] = useState("");
    const [passwordValue, setPasswordValue] = useState("");
    const [errorMessage, setErrorMessage] = useState("");

    const navigate = useNavigate();

    function handleSubmit(event) {
        event.preventDefault();
        setErrorMessage("");

        if (!emailValue.endsWith("@uw.edu")) {
            setErrorMessage("Please use a UW email address.");
            return;
        }

        createUserWithEmailAndPassword(auth, emailValue, passwordValue)
            .then((userCredential) => {
                const user = userCredential.user;

                return set(ref(database, "users/" + user.uid), {
                    email: user.email
                });
            })
            .then(() => {
                navigate("/profile-setup");
            })
            .catch(function (error) {
                console.log(error);

                if (error.code === "auth/email-already-in-use") {
                    setErrorMessage("This email is already registered.");
                }
                else if (error.code === "auth/invalid-email") {
                    setErrorMessage("Invalid email address.");
                }
                else if (error.code === "auth/weak-password") {
                    setErrorMessage("Password must be at least 6 characters.");
                }
                else {
                    setErrorMessage("Unable to create account.");
                }
            });
    }

    return (
        <main id="main" className="page">
            <div className="container auth">
                <section className="panel auth-card" aria-label="Create account">
                    <h1 className="page-title">Create Account</h1>

                    <form className="form" onSubmit={handleSubmit}>
                        <div className="field">
                            <label htmlFor="email">UW Email</label>
                            <input
                                id="email"
                                type="email"
                                placeholder="name@uw.edu"
                                value={emailValue}
                                onChange={(event) => setEmailValue(event.target.value)}
                                required
                            />
                        </div>

                        <div className="field">
                            <label htmlFor="password">Password</label>
                            <input
                                id="password"
                                type="password"
                                value={passwordValue}
                                onChange={(event) => setPasswordValue(event.target.value)}
                                required
                            />
                        </div>

                        <button className="btn btn-primary btn-full" type="submit">
                            Create Account
                        </button>

                        {errorMessage !== "" && (
                            <p style={{ color: "red" }}>{errorMessage}</p>
                        )}

                        <p className="fine-print">
                            Already have an account? <Link to="/sign-in">Sign in here</Link>
                        </p>
                    </form>
                </section>
            </div>
        </main>
    );
}