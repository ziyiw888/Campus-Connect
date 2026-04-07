import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { database } from './firebase';
import { ref, onValue, set, remove, get } from 'firebase/database';

function FriendCard({ friend, friendId }) {
    const navigate = useNavigate();
    const mappedInterests = friend.interests?.map(interest => (
                                <span key={interest} className="badge cc-class-badge">{interest}</span>
                            ));
    return (
        <div className="cc-friend-card">
            <div className="cc-card-photo">
                {friend.photo ? (
                    <img src={friend.photo} alt={"Photo of " + friend.name} />
                ) : (
                    <div className="cc-card-avatar" aria-hidden="true">
                        {friend.name ? friend.name[0].toUpperCase() : '?'}
                    </div>
                )}
            </div>
            <div className="cc-card-info">
                <div className="cc-card-name">{friend.name}
                    {friend.major && <div className="cc-card-major">{friend.major}</div>}
                </div>
                {friend.sharedClasses && (
                    <div className="cc-block">
                        <span className="bi bi-mortarboard" style={{ color: '#a517b5' }} aria-hidden="true"></span>{' '}
                        <span className="cc-block-value">
                            {Array.isArray(friend.sharedClasses) ? friend.sharedClasses.join(', ') : friend.sharedClasses}
                        </span>
                    </div>
                )}
                {friend.gpa && (
                    <div className="cc-block">
                        <span className="bi bi-stars" style={{ color: '#a517b5' }} aria-hidden="true"></span>{' '}
                        <span className="cc-gpa-value">GPA: {friend.gpa}</span>
                    </div>
                )}
                {friend.interests && (
                    <div className="cc-block">
                        <div className="cc-class-tags">
                            {mappedInterests}
                        </div>
                    </div>
                )}
            </div>
            <button className="cc-btn-chat" onClick={() => navigate('/messages', { state: { targetUserId: friendId } })}>
                <span className="bi bi-chat-fill" aria-hidden="true"></span> Message
            </button>
        </div>
    );
}

function RequestCard({ fromUid, request, onAccept, onDecline }) {
    return (
        <div className="cc-friend-card">
            <div className="cc-card-photo">
                {request.fromPhoto ? (
                    <img src={request.fromPhoto} alt={"Photo of " + request.fromName} />
                ) : (
                    <div className="cc-card-avatar" aria-hidden="true">
                        {request.fromName ? request.fromName[0].toUpperCase() : '?'}
                    </div>
                )}
            </div>
            <div className="cc-card-info">
                <div className="cc-card-name">{request.fromName}</div>
                <p className="text-muted" style={{ fontSize: '0.85rem' }}>Wants to connect with you</p>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', padding: '0 1rem 1rem' }}>
                <button className="btn cc-btn-accept" onClick={() => onAccept(fromUid, request)} aria-label="Accept">
                    <span className="bi bi-heart" aria-hidden="true"></span> Accept
                </button>
                <button className="btn cc-btn-reject" onClick={() => onDecline(fromUid)} aria-label="Decline">
                    <span className="bi bi-x" aria-hidden="true"></span> Decline
                </button>
            </div>
        </div>
    );
}

export default function Friends({ currentUser }) {
    const [friends, setFriends] = useState({});
    const [requests, setRequests] = useState({});
    useEffect(() => {
        if (!currentUser) return;
        const friendsRef = ref(database, `friends/${currentUser.uid}`);
        const unsubscribe = onValue(friendsRef, (snapshot) => {
            setFriends(snapshot.val() || {});
        });
        return () => unsubscribe();
    }, [currentUser]);
    useEffect(() => {
        if (!currentUser) return;
        const requestsRef = ref(database, `friendRequests/${currentUser.uid}`);
        const unsubscribe = onValue(requestsRef, (snapshot) => {
            setRequests(snapshot.val() || {});
        });
        return () => unsubscribe();
    }, [currentUser]);

    const handleAccept = async (fromUid, request) => {
        const myUid = currentUser.uid;

        const senderSnap = await get(ref(database, `users/${fromUid}`));
        const senderName = (senderSnap.val() || {}).name || request.fromName;

        const mySnap = await get(ref(database, `users/${myUid}`));
        const myName = (mySnap.val() || {}).name || currentUser.email;

        await set(ref(database, `friends/${myUid}/${fromUid}`), {
            name: senderName,
            photo: request.fromPhoto || '',
            timestamp: Date.now()
        });
        await set(ref(database, `friends/${fromUid}/${myUid}`), {
            name: myName,
            photo: currentUser.photoURL || '',
            timestamp: Date.now()
        });
        await remove(ref(database, `friendRequests/${myUid}/${fromUid}`));
        await remove(ref(database, `sentRequests/${fromUid}/${myUid}`));
    };

    const handleDecline = async (fromUid) => {
        await remove(ref(database, `friendRequests/${currentUser.uid}/${fromUid}`));
    };

    const friendList = Object.entries(friends);
    const requestList = Object.entries(requests);

    const mappedRequest = requestList.map(([fromUid, request]) => (
                                    <RequestCard
                                        key={fromUid}
                                        fromUid={fromUid}
                                        request={request}
                                        onAccept={handleAccept}
                                        onDecline={handleDecline}
                                    />
                                ));

    const mappedFriends = friendList.map(([uid, friend]) => (
                                <FriendCard key={uid} friend={friend} friendId={uid} />
                            ));
    return (
        <main>
            <section>
                <div className="container text-center">
                    {!currentUser && (
                        <p className="text-muted">Please sign in to see your friends.</p>
                    )}

                    
                    {requestList.length > 0 && (
                        <>
                            <h2 className="cc-section-heading">Friend Requests</h2>
                            <p className="section-subheading">{requestList.length} pending</p>
                            <div className="cc-friends-grid">
                                {mappedRequest}
                            </div>
                        </>
                    )}

                    
                    <h2 className="cc-section-heading">Your Connections</h2>
                    <p className="section-subheading">{friendList.length} friends from your classes</p>
                    <div className="cc-friends-grid">
                        {friendList.length > 0 ? (
                            mappedFriends
                        ) : (
                            currentUser && <p className="text-muted">No connections yet. Start discovering</p>
                        )}
                    </div>
                </div>
            </section>
        </main>
    );
}