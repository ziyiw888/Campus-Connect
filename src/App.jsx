import { Routes, Route } from 'react-router-dom';
import NavBar from './NavBar';
import Footer from './Footer';
import Homepage from './Homepage';
import Browse from './Browse';
import Post from './Post';
import Messages from './Messages';
import MyPosts from './MyPosts';
import FindFriends from './FindFriends';
import Friends from './Friends';
import SignIn from './SignIn';
import React, { useState, useEffect } from 'react';
import { auth } from './firebase';
import { onAuthStateChanged } from 'firebase/auth';
import SignUp from './SignUp';
import { getDatabase, ref, push as firebasePush, onValue, update, set as firebaseSet} from 'firebase/database';
import ProfileSetup from './ProfileSetup';

export default function App() {
  const [ALL_POSTS, setAllPosts] = useState([]);
  const [myPostsArray, setMyPostsArray] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const db = getDatabase();
    const allPostsRef = ref(db, 'allPosts');

    const unsubscribe = onValue(allPostsRef, (snapshot) => {
      const allPostsObj = snapshot.val();

      if (!allPostsObj) {
        setAllPosts([]);
        return;
      }

      const keyArray = Object.keys(allPostsObj);
      const allPostsArray = keyArray.map((keyString) => {
        const postObj = allPostsObj[keyString];
        return {
          ...postObj, firebaseKey: keyString
        };
      });

      setAllPosts(allPostsArray);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!currentUser) {
      setMyPostsArray([]);
      return;
    }

    const db = getDatabase();
    const myPostsRef = ref(db, `users/${currentUser.uid}/posts`);

    const unsubscribe = onValue(myPostsRef, (snapshot) => {
      const postsObj = snapshot.val();

      if (!postsObj) {
        setMyPostsArray([]);
        return;
      }

      const keyArray = Object.keys(postsObj);
      const postsArray = keyArray.map((keyString) => {
        const postObj = postsObj[keyString];
        return {
          ...postObj,
          firebaseKey: keyString
        };
      });

      setMyPostsArray(postsArray);
    });

    return () => unsubscribe();
  }, [currentUser]);

  const addPost = (course, title, date, desc, active, contact, role, availability) => {
    if (!currentUser) {
      alert('Please sign in before posting.');
      return;
    }

    const newPostObj = {
      role: role,
      title: title,
      course: course,
      date: date,
      desc: desc,
      active: active,
      contact: contact,
      availability: availability,
      userId: currentUser.uid,
      userEmail: currentUser.email || ''
    };

    const db = getDatabase();
    const allPostsRef = ref(db, 'allPosts');
    const myPostsRef = ref(db, `users/${currentUser.uid}/posts`);

    console.log('Submitting post:', newPostObj);

    const newRef = firebasePush(allPostsRef, newPostObj);
    const generatedKey = newRef.key;
    const myPostRef = ref(db, `users/${currentUser.uid}/posts/${generatedKey}`);
    firebaseSet(myPostRef, newPostObj);
  };

  const deletePostFunc = (key) => {
  if (currentUser == null) {
    return;
  }
  setMyPostsArray((post) =>
    post.map((each) =>
      each.firebaseKey == key ? { ...each, active: false } : each
    )
  );
  setAllPosts((prev) =>
  prev.map((each) => (each.firebaseKey === key ? { ...each, active: false } : each))
);
  const db = getDatabase();
  const postRef = ref(db, `allPosts/${key}/active`);
  firebaseSet(postRef, false);
  const myPostRef = ref(db, `users/${currentUser.uid}/posts/${key}/active`);
  firebaseSet(myPostRef, false);
};

  return (
    <div className="page-home app-shell">
      <NavBar currentUser={currentUser} />
      <main className="app-main">
        <Routes>
          <Route path="/" element={<Homepage posts={ALL_POSTS} />} />
          <Route path="/browse" element={<Browse posts={ALL_POSTS} />} />
          <Route path="/post" element={<Post addPostFunction={addPost} />} />
          <Route path="/messages" element={<Messages currentUser={currentUser} />} />
          <Route
            path="/my-posts"
            element={<MyPosts deletePostFunc={deletePostFunc} myPostsArray={myPostsArray} />}
          />
          <Route path="/discover" element={<FindFriends currentUser={currentUser} />} />
          <Route path="/friends" element={<Friends currentUser={currentUser} />} />
          <Route path="/sign-in" element={<SignIn />} />
          <Route path="/sign-up" element={<SignUp />} />
          <Route path="/profile-setup" element={<ProfileSetup currentUser={currentUser} />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}