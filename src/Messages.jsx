import React, { useState, useEffect } from 'react';
import { database } from './firebase';
import { ref, onValue, push, get } from 'firebase/database';
import { useLocation } from 'react-router-dom';

function ConversationItem({ active, avatar, name, snippet, onClick }) {
    const className = `chat-item${active ? ' is-selected' : ''}`;

    return (
        <button
            type="button"
            className={className}
            onClick={onClick}
        >
            <div className="chat-avatar" aria-hidden="true">{avatar}</div>
            <div className="chat-info">
                <div className="chat-name">{name}</div>
                <div className="chat-snippet">{snippet || 'No messages yet'}</div>
            </div>
        </button>
    );
}

function MessageBubble({ who, text }) {
    const className = `bubble ${who === 'me' ? 'bubble-me' : 'bubble-other'}`;
    return <p className={className}>{text}</p>;
}

export default function Messages({ currentUser }) {
    const location = useLocation();

    const selectedPost = location.state?.selectedPost || null;
    const targetUserId = location.state?.targetUserId || null;
    const incomingDefaultMessage = location.state?.defaultMessage || '';
    const incomingSuggestedMessages = location.state?.suggestedMessages || [
        "Hi! I'm interested in your project.",
        'Hi! Are you still looking for teammates?',
        "Hi! I'd love to learn more about your project."
    ];

    const [friends, setFriends] = useState({});
    const [targetUserInfo, setTargetUserInfo] = useState(null);
    const [selectedUid, setSelectedUid] = useState(targetUserId);
    const [messages, setMessages] = useState([]);
    const [inputText, setInputText] = useState('');

    useEffect(() => {
        if (!currentUser) {
            return undefined;
        }

        const friendsRef = ref(database, `friends/${currentUser.uid}`);
        const unsubscribe = onValue(friendsRef, (snapshot) => {
            const data = snapshot.val() || {};
            setFriends(data);

            if (!selectedUid && Object.keys(data).length > 0) {
                setSelectedUid(Object.keys(data)[0]);
            }
        });

        return () => unsubscribe();
    }, [currentUser, selectedUid]);

    useEffect(() => {
        if (!targetUserId || !currentUser) {
            return;
        }

        get(ref(database, `users/${targetUserId}`)).then((snapshot) => {
            const data = snapshot.val() || {};
            setTargetUserInfo({
                name: data.name || data.email || 'Unknown',
                photo: data.photo || ''
            });
        });
    }, [targetUserId, currentUser]);

    useEffect(() => {
        if (incomingDefaultMessage) {
            setInputText(incomingDefaultMessage);
        }
    }, [incomingDefaultMessage]);

    useEffect(() => {
        if (!currentUser || !selectedUid) {
            return undefined;
        }

        const conversationId = [currentUser.uid, selectedUid].sort().join('_');
        const messagesRef = ref(database, `messages/${conversationId}`);

        const unsubscribe = onValue(messagesRef, (snapshot) => {
            const data = snapshot.val() || {};
            const messageList = Object.values(data).sort((a, b) => a.timestamp - b.timestamp);
            setMessages(messageList);
        });

        return () => unsubscribe();
    }, [currentUser, selectedUid]);

    const handleSend = async (event) => {
        event.preventDefault();

        if (!inputText.trim() || !currentUser || !selectedUid) {
            return;
        }

        const conversationId = [currentUser.uid, selectedUid].sort().join('_');

        await push(ref(database, `messages/${conversationId}`), {
            senderId: currentUser.uid,
            text: inputText.trim(),
            timestamp: Date.now()
        });

        setInputText('');
    };

    const selectedFriend =
        friends[selectedUid] || (selectedUid === targetUserId ? targetUserInfo : null);

    const friendList = Object.entries(friends);

    let sidebarList = friendList;
    if (targetUserId && targetUserInfo && !friends[targetUserId]) {
        sidebarList = [[targetUserId, targetUserInfo], ...friendList];
    }

    let requestToJoinSection = null;
    if (selectedPost) {
        requestToJoinSection = (
            <section className="card" style={{ marginBottom: '1rem' }}>
                <h2 className="card-title">Request to Join</h2>
                <p><strong>Course:</strong> {selectedPost.course}</p>
                <p><strong>Title:</strong> {selectedPost.title}</p>
                <p><strong>Role:</strong> {selectedPost.role}</p>
                <p><strong>Description:</strong> {selectedPost.desc}</p>
            </section>
        );
    }

    let emptySidebarMessage = null;
    if (sidebarList.length === 0) {
        emptySidebarMessage = (
            <p className="text-muted" style={{ padding: '1rem' }}>
                No friends yet.
            </p>
        );
    }

    const conversationItems = sidebarList.map(([uid, friend]) => {
        return (
            <ConversationItem
                key={uid}
                active={uid === selectedUid}
                avatar={friend.name ? friend.name[0] : '?'}
                name={friend.name}
                snippet={null}
                onClick={() => setSelectedUid(uid)}
            />
        );
    });

    const messageBubbleElements = messages.map((message, index) => {
        return (
            <MessageBubble
                key={index}
                who={message.senderId === currentUser.uid ? 'me' : 'other'}
                text={message.text}
            />
        );
    });

    const quickMessageButtons = incomingSuggestedMessages.map((message, index) => {
        return (
            <button
                key={index}
                type="button"
                className="btn btn-small"
                onClick={() => setInputText(message)}
            >
                {message}
            </button>
        );
    });

    let chatThreadContent = null;

    if (selectedFriend) {
        chatThreadContent = (
            <>
                <header className="chat-head">
                    <h2 className="chat-title">Chat with {selectedFriend.name}</h2>
                </header>

                <div className="bubble-wrap" aria-label="Messages">
                    {messageBubbleElements}
                </div>

                <div style={{ padding: '0 1rem 1rem 1rem' }}>
                    <p className="text-muted" style={{ marginBottom: '0.5rem' }}>
                        Quick messages:
                    </p>

                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                        {quickMessageButtons}
                    </div>
                </div>

                <form className="chat-input" onSubmit={handleSend}>
                    <label className="sr-only" htmlFor="msg">Message</label>
                    <input
                        id="msg"
                        type="text"
                        placeholder="Type a message…"
                        value={inputText}
                        onChange={(event) => setInputText(event.target.value)}
                    />
                    <button className="btn btn-primary btn-small" type="submit">
                        Send
                    </button>
                </form>
            </>
        );
    } else {
        chatThreadContent = (
            <p className="text-muted" style={{ padding: '2rem' }}>
                Select a conversation.
            </p>
        );
    }

    if (!currentUser) {
        return (
            <main id="main" className="page">
                <div className="container">
                    <p className="text-muted">Please sign in to use messages.</p>
                </div>
            </main>
        );
    }

    return (
        <main id="main" className="page">
            <div className="container">
                <header className="page-head">
                    <h1 className="page-title">Messages</h1>
                </header>

                {requestToJoinSection}

                <section className="chat" aria-label="Chat layout">
                    <aside className="chat-list" aria-label="Conversation list">
                        <h2 className="sr-only">Conversations</h2>
                        {emptySidebarMessage}
                        {conversationItems}
                    </aside>

                    <section className="chat-thread" aria-label="Conversation">
                        {chatThreadContent}
                    </section>
                </section>
            </div>
        </main>
    );
}