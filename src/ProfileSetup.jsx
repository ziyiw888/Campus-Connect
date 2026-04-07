import { useState } from 'react';
import { ref, set } from 'firebase/database';
import { database } from './firebase';
import { useNavigate } from 'react-router-dom';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const INTEREST_OPTIONS = ['Programming', 'Math', 'Science', 'Design', 'Business', 'Music', 'Gaming'];

export default function ProfileSetup({ currentUser }) {
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [profile, setProfile] = useState({
        name: '',
        major: '',
        year: '',
        classes: '',
        availability: [],
        goals: '',
        interests: [],
        otherInterest: ''
    });

    const update = (field, value) => {
        setProfile((prev) => {
            return { ...prev, [field]: value };
        });
    };

    const toggleCheck = (field, value) => {
        setProfile((prev) => {
            const arr = prev[field];

            if (arr.includes(value)) {
                return { ...prev, [field]: arr.filter((v) => v !== value) };
            }
            return { ...prev, [field]: [...arr, value] };
        });
    };

    const handleFinish = async () => {
        if (!currentUser) return;
        const sharedClasses = profile.classes
            .split(/[\n,]+/)
            .map(c => c.trim())
            .filter(Boolean);
        const interests = [...profile.interests];
        if (profile.otherInterest.trim()) interests.push(profile.otherInterest.trim());

        await set(ref(database, `users/${currentUser.uid}`), {
            name: profile.name,
            major: profile.major,
            year: profile.year,
            sharedClasses,
            availability: profile.availability,
            goals: profile.goals,
            interests,
            email: currentUser.email
        });
        navigate('/');
    };

    const stepLabels = ['Basics', 'Classes', 'Availability', 'Goals', 'Interests'];
    const stepItems = stepLabels.map((label, i) => {
        const isCurrentStep = i + 1 === step;
        const isCompletedStep = i + 1 < step;
        let stepColor = '#888';
        if (isCurrentStep) {
            stepColor = '#a517b5';
        } else if (isCompletedStep) {
            stepColor = '#28a745';
        }

        return (
            <span
                key={label}
                style={{
                    color: stepColor,
                    fontWeight: isCurrentStep ? 'bold' : 'normal'
                }}>
                {isCompletedStep ? '✓ ' : `${i + 1}. `}
                {label}
            </span>
        );
    });

    const dayButtons = DAYS.map((day) => {
        const isSelected = profile.availability.includes(day);

        let buttonClass = 'btn btn-outline-dark';
        if (isSelected) {
            buttonClass = 'btn btn-primary';
        }

        return (
            <button
                key={day}
                type="button"
                className={buttonClass}
                onClick={() => toggleCheck('availability', day)}
                    >
                    { day }
                </button >
        );
});

const interestButtons = INTEREST_OPTIONS.map((interest) => {
    const isSelected = profile.interests.includes(interest);

    let buttonClass = 'btn btn-outline-dark';
    if (isSelected) {
        buttonClass = 'btn btn-primary';
    }

    return (
        <button
            key={interest}
            type="button"
            className={buttonClass}
            onClick={() => toggleCheck('interests', interest)}
        >
            {interest}
        </button >
    );
});

return (
    <main id="main" className="page">
        <div className="container auth">
            <section className="panel auth-card" aria-label="Profile setup">
                <h1 className="page-title">Set Up Your Profile</h1>

                {/* Step indicator */}
                <div className="d-flex justify-content-between mb-4" style={{ fontSize: '0.8rem' }}>
                    {stepItems}
                </div>

                {/* Step 1: Basics */}
                {step === 1 && (
                    <div className="form">
                        <h2>The Basics</h2>
                        <div className="field">
                            <label htmlFor="name">Full Name</label>
                            <input id="name" type="text" value={profile.name} onChange={e => update('name', e.target.value)} placeholder="Jane Smith" required />
                        </div>
                        <div className="field">
                            <label htmlFor="major">Major</label>
                            <input id="major" type="text" value={profile.major} onChange={e => update('major', e.target.value)} placeholder="Informatics" />
                        </div>
                        <div className="field">
                            <label htmlFor="year">Year</label>
                            <input id="year" type="text" value={profile.year} onChange={e => update('year', e.target.value)} placeholder="Sophomore" />
                        </div>
                    </div>
                )}

                {/* Step 2: Classes */}
                {step === 2 && (
                    <div className="form">
                        <h2>Your Classes</h2>
                        <div className="field">
                            <label htmlFor="classes">Classes You're Taking</label>
                            <textarea
                                id="classes"
                                rows={5}
                                value={profile.classes}
                                onChange={e => update('classes', e.target.value)}
                                placeholder="INFO 340, INFO 201, CSE 143"
                                style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc' }}
                            />
                            <small className="text-muted">Separate with commas or new lines</small>
                        </div>
                    </div>
                )}

                {/* Step 3: Availability */}
                {step === 3 && (
                    <div className="form">
                        <h2>Availability</h2>
                        <p className="text-muted">Which days are you free to study?</p>
                        <div className="d-flex flex-wrap gap-2">
                            {dayButtons}
                        </div>
                    </div>
                )}

                {/* Step 4: Goals */}
                {step === 4 && (
                    <div className="form">
                        <h2>Study Goals</h2>
                        <div className="field">
                            <label htmlFor="goals">What are your goals?</label>
                            <textarea
                                id="goals"
                                rows={5}
                                value={profile.goals}
                                onChange={e => update('goals', e.target.value)}
                                placeholder="e.g. I want to improve my GPA, prepare for grad school..."
                                style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc' }}
                            />
                        </div>
                    </div>
                )}

                {/* Step 5: Interests */}
                {step === 5 && (
                    <div className="form">
                        <h2>Interests</h2>
                        <div className="d-flex flex-wrap gap-2 mb-3">
                            {interestButtons}
                        </div>
                        <div className="field">
                            <label htmlFor="other">Other interests</label>
                            <input
                                id="other"
                                type="text"
                                value={profile.otherInterest}
                                onChange={e => update('otherInterest', e.target.value)}
                                placeholder="e.g. Hiking, Photography"
                            />
                        </div>
                    </div>
                )}

                {/* Navigation */}
                <div className="d-flex justify-content-between mt-4">
                    {step > 1 ? (
                        <button className="btn btn-outline-secondary" onClick={() => setStep(s => s - 1)}>Back</button>
                    ) : (
                        <div />
                    )}
                    {step < 5 ? (
                        <button className="btn btn-primary" onClick={() => setStep(s => s + 1)} disabled={step === 1 && !profile.name.trim()}>
                            Next
                        </button>
                    ) : (
                        <button className="btn btn-primary" onClick={handleFinish}>
                            Finish
                        </button>
                    )}
                </div>
            </section>
        </div>
    </main>
);
}
