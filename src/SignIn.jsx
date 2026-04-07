import { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "./firebase";
import { Link, useNavigate } from "react-router-dom";

export default function SignIn() {
    const [emailValue, setEmailValue] = useState("");
    const [passwordValue, setPasswordValue] = useState("");
    const [errorMessage, setErrorMessage] = useState("");

    const navigate = useNavigate();

    function handleSubmit(event) {
        event.preventDefault();
        setErrorMessage("");

        if (!emailValue.toLowerCase().endsWith("@uw.edu")) {
            setErrorMessage("Please use a UW email address.");
            return;
        }

        signInWithEmailAndPassword(auth, emailValue, passwordValue)
            .then((userCredential) => {
                console.log("User signed in:", userCredential.user);
                navigate("/");
            })
            .catch((error) => {
                console.log(error);

                if (error.code === "auth/invalid-credential") {
                    setErrorMessage("Incorrect email or password.");
                } else if (error.code === "auth/invalid-email") {
                    setErrorMessage("Invalid email address.");
                } else {
                    setErrorMessage("Unable to sign in. Check your email or password.");
                }
            });
    }

    return (
        <main id="main" className="page">
            <div className="container auth">
                <section className="panel auth-card" aria-label="Sign in">
                    <h1 className="page-title">Sign In</h1>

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
                            Sign In
                        </button>

                        <p className="fine-print">
                            Don&apos;t have an account? <Link to="/sign-up">Create one here</Link>
                        </p>

                        {errorMessage && (
                            <p style={{ color: "red" }}>{errorMessage}</p>
                        )}

                        <p className="fine-print">
                            By signing in, you agree to share only what you're comfortable with.
                        </p>
                    </form>
                </section>
            </div>
        </main>
    );
}