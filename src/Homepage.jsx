import { Link } from "react-router-dom";
import React, { useState } from 'react';
import DisplayedPost from './DisplayedPost.jsx';

const COURSE_OPTIONS = ["All Courses", "INFO 340", "CSE 154", "INFO 370", "INFO 441", "HCDE 318"];
const ROLE_OPTIONS = ["Any Role", "Frontend", "Backend", "Designer", "Data/ML"];
const AVAIL_OPTIONS = ["Anytime", "Weekdays", "Weekends", "Evenings"];

const FEATURES = [
    {
        title: "Search & Filter",
        text: "Find teammates by course, skills, availability, and project needs with powerful filters.",
        icon: "bi-search",
        iconClass: "feature-icon",
    },
    {
        title: "Post & Manage",
        text: "Create detailed listings describing your project needs or showcase your skills to join teams.",
        icon: "bi-pencil-square",
        iconClass: "feature-icon feature-icon-gold",
    },
    {
        title: "Contact Safely",
        text: "Connect through UW email or Discord. Control what information you share with potential teammates.",
        icon: "bi-shield-check",
        iconClass: "feature-icon feature-icon-lav",
    },
];

function FeatureCard({ title, text, icon, iconClass }) {
    return (
        <article className="feature" role="listitem">
            <div className={iconClass}>
                <span className={`bi ${icon}`} style={{ fontSize: "1.4rem" }}></span>
            </div>
            <h2 className="feature-title">{title}</h2>
            <p className="feature-text">{text}</p>
        </article>
    );
}

export default function Homepage(props) {
    const [courseFilter, setCourseFilter] = useState("All Courses");
    const [roleFilter, setRoleFilter] = useState("Any Role");
    const [availFilter, setAvailFilter] = useState("Anytime");
    const [filteredPosts, setFilteredPosts] = useState([]);
    const [hasSearched, setHasSearched] = useState(false);

    const handleCourseChange = (event) => {
        setCourseFilter(event.target.value);
    };

    const handleRoleChange = (event) => {
        setRoleFilter(event.target.value);
    };

    const handleAvailChange = (event) => {
        setAvailFilter(event.target.value);
    };

    const handleSubmit = (event) => {
        event.preventDefault();

        let filtered = props.posts;

        if (courseFilter !== "All Courses") {
            filtered = filtered.filter((post) => {
                return post.course === courseFilter;
            });
        }

        if (roleFilter !== "Any Role") {
            filtered = filtered.filter((post) => {
                return post.role === roleFilter;
            });
        }

        if (availFilter !== "Anytime") {
            filtered = filtered.filter((post) => {
                return post.availability === availFilter;
            });
        }

        setFilteredPosts(filtered);
        setHasSearched(true);
    };

    const handleClearFilters = () => {
        setCourseFilter('All Courses');
        setRoleFilter('Any Role');
        setAvailFilter('Anytime');
        setFilteredPosts([]);
        setHasSearched(false);
    };

    const featureCardElements = FEATURES.map((feature) => {
        return (
            <FeatureCard
                key={feature.title}
                title={feature.title}
                text={feature.text}
                icon={feature.icon}
                iconClass={feature.iconClass}
            />
        );
    });

    let matchingListingsSection = null;

    if (hasSearched) {
        matchingListingsSection = (
            <section className="page">
                <div className="container">
                    <header className="page-head">
                        <h2 className="page-title">Matching Listings</h2>
                    </header>
                    {filteredPosts.length > 0 ? (
                        <DisplayedPost posts={filteredPosts} />
                    ) : (
                        <article className="card card-empty">
                            <h3 className="card-title">No matches found</h3>
                            <p className="card-text">Try different filters and search again.</p>
                        </article>
                    )}
                </div>
            </section>
        );
    }

    const courseOptions = COURSE_OPTIONS.map((course) => {
        return (
            <option key={course} value={course}>
                {course}
            </option>
        );
    });

    const roleOptions = ROLE_OPTIONS.map((role) => {
        return (
            <option key={role} value={role}>
                {role}
            </option>
        );
    });

    const availOptions = AVAIL_OPTIONS.map((availability) => {
        return (
            <option key={availability} value={availability}>
                {availability}
            </option>
        );
    });

    return (
        <main id="main">
            <section className="hero">
                <div className="container hero-inner">
                    <h1 className="hero-title">Find Project Teammates Faster</h1>
                    <p className="hero-subtitle">
                        Match by course, skills, time, and goals. Connect with UW students who share your project vision.
                    </p>

                    <div className="hero-cta">
                        <Link className="btn btn-primary" to="/browse">Browse Listings</Link>
                        <Link className="btn btn-outline" to="/post">Post a Listing</Link>
                    </div>

                    <section className="filter-card" aria-label="Search filters">
                        <form onSubmit={handleSubmit} className="filter-form" action="#" method="get">
                            <div className="field">
                                <label htmlFor="course">Course</label>
                                <select
                                    value={courseFilter}
                                    onChange={handleCourseChange}
                                    id="course"
                                    name="course"
                                >
                                    {courseOptions}
                                </select>
                            </div>

                            <div className="field">
                                <label htmlFor="role">Role</label>
                                <select
                                    value={roleFilter}
                                    onChange={handleRoleChange}
                                    id="role"
                                    name="role"
                                >
                                    {roleOptions}
                                </select>
                            </div>

                            <div className="field">
                                <label htmlFor="availability">Availability</label>
                                <select
                                    value={availFilter}
                                    onChange={handleAvailChange}
                                    id="availability"
                                    name="availability"
                                >
                                    {availOptions}
                                </select>
                            </div>

                            <div className="field field-button">
                                <span className="sr-only">Search</span>
                                <button className="btn btn-search" type="submit" aria-label="Search listings">
                                    <span className="bi bi-search" aria-hidden="true"></span>
                                    Search
                                </button>
                            </div>

                            <div className="field field-button">
                                <span className="sr-only">Clear filters</span>
                                <button
                                    type="button"
                                    className="btn btn-outline"
                                    onClick={handleClearFilters}
                                >
                                    Clear Filters
                                </button>
                            </div>
                        </form>
                    </section>
                </div>
            </section>

            {matchingListingsSection}

            <section className="features">
                <div className="container">
                    <div className="feature-grid" role="list">
                        {featureCardElements}
                    </div>
                </div>
            </section>

            <section className="cta">
                <div className="container cta-inner">
                    <h2 className="cta-title">Ready to Find Your Perfect Team?</h2>
                    <p className="cta-text">
                        Join hundreds of UW students already using CampusConnect to form successful project teams.
                    </p>
                    <Link className="btn btn-primary" to="/browse">Get Started</Link>
                </div>
            </section>
        </main>
    );
}