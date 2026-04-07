import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function Post(props) {
    const { addPostFunction } = props;
    const navigate = useNavigate();

    const [titleValue, setTitleValue] = useState('');
    const [availabilityValue, setAvailabilityValue] = useState('Anytime');
    const [courseValue, setCourseValue] = useState('INFO 340');
    const [roleValue, setRoleValue] = useState('Any Role');
    const [descValue, setDescValue] = useState('');
    const [contactValue, setContactValue] = useState('uw-email');

    const handleSubmit = (event) => {
        event.preventDefault();

        console.log('Submitting post...');
        console.log({
            titleValue,
            courseValue,
            roleValue,
            availabilityValue,
            descValue,
            contactValue
        });

        if (!titleValue.trim() || !descValue.trim()) {
            alert('Please fill out title and description.');
            return;
        }

        const date = Date.now();

        addPostFunction(
            courseValue,
            titleValue,
            date,
            descValue,
            true,
            contactValue,
            roleValue,
            availabilityValue
        );

        setTitleValue('');
        setCourseValue('INFO 340');
        setRoleValue('Any Role');
        setDescValue('');
        setContactValue('uw-email');
        setAvailabilityValue('Anytime');

        navigate('/browse');
    };

    return (
        <main id="main" className="page">
            <div className="container">
                <header className="page-head">
                    <h1 className="page-title">Post a Listing</h1>
                    <Link to="/my-posts">View My Posts</Link>
                </header>

                <section className="panel" aria-label="Post form">
                    <form onSubmit={handleSubmit} className="form">
                        <div className="form-grid">
                            <div className="field">
                                <label htmlFor="title">Listing Title</label>
                                <input
                                    id="title"
                                    name="title"
                                    type="text"
                                    value={titleValue}
                                    onChange={(event) => setTitleValue(event.target.value)}
                                    placeholder="e.g., INFO 340 — Need Frontend teammate"
                                    required
                                />
                            </div>

                            <div className="field">
                                <label htmlFor="course">Course</label>
                                <select
                                    id="course"
                                    name="course"
                                    value={courseValue}
                                    onChange={(event) => setCourseValue(event.target.value)}
                                    required
                                >
                                    <option value="INFO 340">INFO 340</option>
                                    <option value="CSE 154">CSE 154</option>
                                    <option value="INFO 370">INFO 370</option>
                                    <option value="HCDE 318">HCDE 318</option>
                                </select>
                            </div>

                            <div className="field">
                                <label htmlFor="role">Role Needed</label>
                                <select
                                    id="role"
                                    name="role"
                                    value={roleValue}
                                    onChange={(event) => setRoleValue(event.target.value)}
                                >
                                    <option value="Any Role">Any Role</option>
                                    <option value="Frontend">Frontend</option>
                                    <option value="Backend">Backend</option>
                                    <option value="Designer">Designer</option>
                                    <option value="Data/ML">Data/ML</option>
                                </select>
                            </div>

                            <div className="field">
                                <label htmlFor="availability">Availability</label>
                                <select
                                    id="availability"
                                    name="availability"
                                    value={availabilityValue}
                                    onChange={(event) => setAvailabilityValue(event.target.value)}
                                >
                                    <option value="Anytime">Anytime</option>
                                    <option value="Weekdays">Weekdays</option>
                                    <option value="Weekends">Weekends</option>
                                    <option value="Evenings">Evenings</option>
                                </select>
                            </div>

                            <div className="field field-span">
                                <label htmlFor="desc">Description</label>
                                <textarea
                                    id="desc"
                                    name="desc"
                                    rows="6"
                                    value={descValue}
                                    onChange={(event) => setDescValue(event.target.value)}
                                    placeholder="Describe your project, goals, and what you need from teammates."
                                    required
                                />
                            </div>

                            <fieldset className="field field-span">
                                <legend>Preferred Contact</legend>
                                <div className="choice-row">
                                    <label className="choice">
                                        <input
                                            type="radio"
                                            name="contact"
                                            value="uw-email"
                                            checked={contactValue === 'uw-email'}
                                            onChange={(event) => setContactValue(event.target.value)}
                                        />
                                        UW Email
                                    </label>

                                    <label className="choice">
                                        <input
                                            type="radio"
                                            name="contact"
                                            value="discord"
                                            checked={contactValue === 'discord'}
                                            onChange={(event) => setContactValue(event.target.value)}
                                        />
                                        Discord
                                    </label>
                                </div>
                            </fieldset>
                        </div>

                        <div className="form-actions">
                            <button
                                className="btn btn-outline"
                                type="button"
                                onClick={() => navigate('/browse')}
                            >
                                Cancel
                            </button>
                            <button className="btn btn-primary" type="submit">
                                Submit Listing
                            </button>
                        </div>
                    </form>
                </section>
            </div>
        </main>
    );
}