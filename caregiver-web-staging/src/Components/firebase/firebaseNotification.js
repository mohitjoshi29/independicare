import React, { useState, useEffect } from "react";
import { fetchRequestPermission } from "./firebase";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import Toast from "react-bootstrap/Toast";
import { getRouteFromNotification } from "./helper";

const FireBaseNotification = () => {
  const { userToken } = useSelector((state) => state.user);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const userType = localStorage.getItem("usertype");
  const [notification, setNotification] = useState({ title: "", body: "" });
  const [status, setStatus] = useState(false);
  const [showNotification, setShowNotification] = useState(false);
  const [notificationAction, setNotificationAction] = useState();

  const handleRedirectCaregiver = (action, type_id) => {
    switch (action) {
      case "added-caregiver":
        navigate("/stackholder-detail", {
          state: { itemId: type_id },
        });
        break;
      case "person-assign":
      case "event":
      case "daily-event":
      case "sent-event":
      case "sent-daily-event":
        navigate(`/assignperson`);
        break;
      default:
        break;
    }
  };

  const handleRedirectStakeholder = (action, id) => {
    switch (action) {
      case "event":
      case "sent-event":
        navigate(`/event`);
        break;
      case "daily-event":
      case "sent-daily-event":
        navigate(`/daily-event`);
        break;
      default:
        break;
    }
  };

  function ToastDisplay() {
    return (
      <Toast
        show={showNotification}
        onClose={() => setShowNotification(false)}
        className="notify_toast_firebase"
      >
        <Toast.Header>
          <img src="holder.js/20x20?text=%20" className="rounded me-2" alt="" />
          <strong className="me-auto">{notification?.title}</strong>
        </Toast.Header>
        <Toast.Body
          onClick={() => {
            userType == "caregiver"
              ? handleRedirectCaregiver(
                  notification.action,
                  notification.type_id
                )
              : handleRedirectStakeholder(
                  notification.action,
                  notification.type_id
                );
            setShowNotification(false);
          }}
        >
          {notification?.body?.split(" ").slice(0, 16).join(" ")}
        </Toast.Body>
      </Toast>
    );
  }

  useEffect(() => {
    if (status == true) {
      toggleShowNotification();
    }
  }, [notification]);

  useEffect(() => {
    fetchRequestPermission();

    navigator.serviceWorker.addEventListener("message", (event) => {
      const { data } = event;
      setNotificationAction(data.data.action);
      setStatus(true);
      setNotification({
        title: data.notification.title,
        body: data.notification.body,
        action: data.data.action,
        type_id: data.data?.type_id,
      });
    });
  }, []);

  const toggleShowNotification = () => {
    setShowNotification(true); // Show the toast
    setTimeout(() => setShowNotification(false), 3000); // Automatically hide the toast after 3 seconds
  };

  return <>{ToastDisplay()}</>;
};

export default FireBaseNotification;
