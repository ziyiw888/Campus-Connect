import React, { useState, useEffect } from 'react';
import { database } from './firebase';
import { ref, onValue, set, get } from 'firebase/database';



const STUDENTS = [
    {
        id: 0,
        name: "Amara Johnson",
        age: 20,
        major: "Informatics",
        photo: "/images/christopher-campbell.jpg",
        photoCredit: { photographer: "Christopher Campbell", photographerUrl: "https://unsplash.com/@chrisjoelcampbell", photoUrl: "https://unsplash.com/photos/rDEOVtE7vOs" },
        sharedClasses: ["INFO 340", "INFO 200"],
        gpa: 3.7,
        interests: ["Hiking", "UI/UX", "Design", "Photography"]
    },
    {
        id: 1,
        name: "Ethan Park",
        photo: "https://picsum.photos/seed/student1/400/350",
        sharedClasses: ["INFO 201", "INFO 340", "INFO 330"],
        gpa: 3.5,
        interests: ["Basketball", "Data Science", "Gaming"]
    },
    {
        id: 2,
        name: "Sofia Chen",
        photo: "https://picsum.photos/seed/student2/400/350",
        sharedClasses: ["INFO 340", "INFO 360"],
        gpa: 3.9,
        interests: ["Reading", "Web Dev", "Baking"]
    },
    {
        id: 3,
        name: "Marcus Williams",
        photo: "https://picsum.photos/seed/student3/400/350",
        sharedClasses: ["INFO 200", "INFO 380"],
        gpa: 3.4,
        interests: ["Music Production", "Coding", "Soccer"]
    },
    {
        id: 4,
        name: "Priya Patel",
        photo: "https://picsum.photos/seed/student4/400/350",
        sharedClasses: ["INFO 201", "INFO 340", "INFO 360"],
        gpa: 3.8,
        interests: ["Yoga", "Machine Learning", "Art"]
    },
    {
        id: 5,
        name: "James O'Brien",
        photo: "https://picsum.photos/seed/student5/400/350",
        sharedClasses: ["INFO 330", "INFO 380"],
        gpa: 3.3,
        interests: ["Rock Climbing", "Cybersecurity", "Cooking"]
    },
    {
        id: 6,
        name: "Lina Nakamura",
        photo: "https://picsum.photos/seed/student6/400/350",
        sharedClasses: ["INFO 340", "INFO 200", "INFO 360"],
        gpa: 3.6,
        interests: ["Dance", "UX Research", "Journaling"]
    },
    {
        id: 7,
        name: "David Kim",
        photo: "https://picsum.photos/seed/student7/400/350",
        sharedClasses: ["INFO 201", "INFO 330"],
        gpa: 3.5,
        interests: ["Running", "Cloud Computing", "Chess"]
    }
];


function StudentCard({ student, status }) {
    const mappedClasses = student.sharedClasses?.map(course => (
        <span key={course} className="badge cc-class-badge">{course}</span>
    ));
    const mappedInterests = student.interests?.map(interest => (
        <span key={interest} className="badge cc-class-badge">{interest}</span>
    ))
    return (
        <div className="cc-card active" data-student-id={student.id}>
            <div className="cc-card-photo">
                {student.photo ? (
                    <img src={student.photo} alt={"Photo of " + (student.name || 'user')} />
                ) : (
                    <div className="cc-card-avatar" aria-hidden="true">
                        {student.name ? student.name[0].toUpperCase() : '?'}
                    </div>
                )}
                <div className="cc-card-name">
                    {student.name || student.email || 'Unknown'}
                    {student.age ? ", " + student.age : ""}
                    <div className="cc-card-major">{student.major || ''}</div>
                </div>
            </div>
            {student.photoCredit && (
                <cite className="cc-photo-credit">Photo by <a href={student.photoCredit.photographerUrl}>{student.photoCredit.photographer}</a> on <a href={student.photoCredit.photoUrl}>Unsplash</a></cite>
            )}
            {status === 'pending' && <span className="badge bg-warning text-dark">Request Sent</span>}
            {status === 'friends' && <span className="badge bg-success">Friends</span>}
            <div className="cc-card-info">
                {student.sharedClasses && (
                    <div className="cc-block">
                        <span className="cc-block-label">Current Classes</span>
                        <div className="cc-class-tags">
                            {mappedClasses}
                        </div>
                    </div>
                )}
                {student.gpa && (
                    <div className="cc-block">
                        <span className="cc-block-label">GPA</span>
                        <span className="cc-block-value">{student.gpa}</span>
                    </div>
                )}
                {student.interests && (
                    <div className="cc-block">
                        <span className="cc-block-label"><span className="bi bi-heart-fill" aria-hidden="true"></span> Interests</span>
                        <div className="cc-class-tags">
                            {mappedInterests}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
export default function FindFriends({ currentUser }) {
    const [students, setStudents] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [sentRequests, setSentRequests] = useState({});
    const [friends, setFriends] = useState({});
    const [statusMessage, setStatusMessage] = useState('');
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const usersRef = ref(database, 'users');
        const unsubscribe = onValue(usersRef, (snapshot) => {
            const data = snapshot.val();

            if (data) {
                const firebaseUsers = Object.entries(data)
                    .filter(([uid]) => {
                        return !currentUser || uid !== currentUser.uid;
                    })
                    .map(([uid, user]) => {
                        return { id: uid, ...user };
                    });
                setStudents([...firebaseUsers, ...STUDENTS]);
            } else {
                setStudents(STUDENTS);
            }
            setIsLoading(false);
        });
        return () => unsubscribe();
    }, [currentUser]);

    useEffect(() => {
        if (!currentUser) {
            return;
        }

        const sentRef = ref(database, `sentRequests/${currentUser.uid}`);
        const unsubSent = onValue(sentRef, (snapshot) => {
            setSentRequests(snapshot.val() || {});
        });

        const friendsRef = ref(database, `friends/${currentUser.uid}`);
        const unsubFriends = onValue(friendsRef, (snapshot) => {
            setFriends(snapshot.val() || {});
        });

        return () => {
            unsubSent();
            unsubFriends();
        };
    }, [currentUser]);

    const getStatus = (student) => {
        if (friends[student.id]) return 'friends';
        if (sentRequests[student.id]) return 'pending';
        return 'none';
    };

    const handleAccept = async (student) => {
        if (!currentUser) {
            return;
        }
        const myUid = currentUser.uid;
        const targetId = student.id;

        const myProfileSnap = await get(ref(database, `users/${myUid}`));
        const myName = (myProfileSnap.val() || {}).name || currentUser.email;

        await set(ref(database, `friendRequests/${targetId}/${myUid}`), {
            fromName: myName,
            fromPhoto: currentUser.photoURL || '',
            timestamp: Date.now()
        });

        await set(ref(database, `sentRequests/${myUid}/${targetId}`), {
            name: student.name,
            photo: student.photo || '',
            timestamp: Date.now()
        });

        setSentRequests((prev) => {
            return {
                ...prev,
                [targetId]: {
                    name: student.name,
                    photo: student.photo || '',
                    timestamp: Date.now()
                }
            };
        });

        setStatusMessage(`Request sent to ${student.name}`);
        setCurrentIndex((prevIndex) => prevIndex + 1);
    };

    const handleReject = () => {
        setStatusMessage('Profile skipped');
        setCurrentIndex((prevIndex) => prevIndex + 1);
    };

    const handleBack = () => {
        setStatusMessage('Returned to previous profile');
        setCurrentIndex((prevIndex) => Math.max(0, prevIndex - 1));
    };

    const filteredStudents = students.filter((student) => {
        return getStatus(student) === 'none';
    });
    const visibleStudent = filteredStudents[currentIndex];

    return (
        <main>
            <section id="discover-view">
                <div className="container text-center">
                    <h2 className="cc-section-heading">Find Friends</h2>
                    <p className="section-subheading">Swipe right to connect, left to pass</p>

                    {isLoading && (
                        <p className="text-muted">Loading profiles...</p>
                    )}

                    {statusMessage && (
                        <p className='section-subheading' aria-live="polite">
                            {statusMessage}
                        </p>
                    )}

                    {!isLoading && currentUser && (
                        <p className="section-subheading">
                            Showing {filteredStudents.length} available profiles
                        </p>
                    )}

                    {!currentUser ? (
                        <p className="text-muted">Please sign in to connect with others.</p>
                    ) : (
                        <>
                            <div className="cc-card-stack">
                                {visibleStudent ? (
                                    <StudentCard
                                        student={visibleStudent}
                                        status={getStatus(visibleStudent)}
                                    />
                                ) : (
                                    <p className="text-muted mt-4">No more profiles to show!</p>
                                )}
                            </div>

                            <div className="cc-actions">
                                <button className="btn cc-btn-reject" onClick={handleReject} title="Pass" aria-label="Pass">
                                    <span className="bi bi-x" aria-hidden="true"></span>
                                </button>
                                <button className="btn cc-btn-back" onClick={handleBack} title="Go Back" aria-label="Go Back">
                                    <span className="bi bi-arrow-counterclockwise" aria-hidden="true"></span>
                                </button>
                                <button
                                    className="btn cc-btn-accept"
                                    onClick={() => visibleStudent && handleAccept(visibleStudent)}
                                    disabled={!visibleStudent || getStatus(visibleStudent) !== 'none'}
                                    title="Connect"
                                    aria-label="Connect"
                                >
                                    <span className="bi bi-heart" aria-hidden="true"></span>
                                </button>
                            </div>
                        </>
                    )}
                </div>
            </section>
        </main>
    );
}
