//firebase-messaging-sw.js

// Scripts for firebase and firebase messaging
importScripts("https://www.gstatic.com/firebasejs/8.2.0/firebase-app.js");
importScripts("https://www.gstatic.com/firebasejs/8.2.0/firebase-messaging.js");

const getRouteFromNotification = (action) => {
  switch (action) {
    default:
      return;
  }
};

// self.addEventListener("notificationclick", function (event) {
//   const action = event.notification.data.FCM_MSG.data.action;
//   const action2 = event.notification.data.FCM_MSG.data;
//   console.log(action2, "action2");
//   console.log(action, "action type");
//   event.notification.close(); // Android needs explicit close.
//   event.waitUntil(clients.openWindow("/assignperson"));
// });

// self.addEventListener("notificationclick", function (event) {
//   let url = `/notification`;
//   event.notification.close(); // Android needs explicit close.

//   event.waitUntil(clients.openWindow(url));
// });

// Initialize the Firebase app in the service worker by passing the generated config

const firebaseConfig = {
  apiKey: "AIzaSyD7dd-w1f_OsQtpLNgv_-cu7LSTvsbBXuw",
  authDomain: "independicare-dev-mindiii.firebaseapp.com",
  projectId: "independicare-dev-mindiii",
  storageBucket: "independicare-dev-mindiii.appspot.com",
  messagingSenderId: "530777638012",
  appId: "1:530777638012:web:3459f89f70272f3e90b5f9",
  measurementId: "G-P8EFR69N8F",
};

firebase.initializeApp(firebaseConfig);

// Retrieve firebase messaging
const messaging = firebase.messaging();

const getRoutePath = (action, type_id) => {
  switch (action) {
    case "added-caregiver":
      return "/stakeholder";
      break;
    case "person-assign":
      navigate(`/assignperson`);
      break;
    default:
      break;
  }
};

messaging.onBackgroundMessage(function (payload) {
  console.log("Received background message..", payload);

  // Customize notification here
  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
  };
  // const redirectPath = getRoutePath(
  //   payload.data?.action,
  //   payload.data?.type_id
  // );
  // console.log(redirectPath, "redirectPath");
  // localStorage.setItem("redirectPath", redirectPath);
  // const get = localStorage.getItem("redirectPath");
  // console.log(get, "get");

  self.registration.showNotification(notificationTitle, notificationOptions);
});
