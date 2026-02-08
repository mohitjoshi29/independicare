import React from "react";
import { Button, Image, Modal } from "react-bootstrap";
import styles from "./Confirm.module.css";
import { useTranslation } from "react-i18next";
import CancelIcon from "@mui/icons-material/Cancel";
import deleteImage from "../Assests/Images/delete_image.png";
import Loader from "../Components/LoaderComponent/LoaderComponent";
import { Tooltip, OverlayTrigger } from "react-bootstrap";
export default function Confirm({
  isShowConfirm,
  setIsShowConfirm,
  titleText,
  setTitleText,
  isDeleting,
  setIsDeleting,
  isLoading,
  handleConfirm,
}) {
  const { t } = useTranslation();

  const onHandleClose = () => {
    setIsDeleting(false);
    setIsShowConfirm(false);
    setTitleText("");
  };

  const onHandleConfirm = () => {
    handleConfirm();
  };

  return (
    <>
      <Modal
        show={isShowConfirm}
        onHide={onHandleClose}
        backdrop="static"
        keyboard={false}
      >
        <Modal.Header className="d-flex justify-content-between">
          <p className={styles.alertText}>{t("Alert")}</p>
          {/* <CancelIcon className="closeIconProperty" onClick={onHandleClose} /> */}

          <OverlayTrigger
            placement="top" // You can adjust the position (top, bottom, left, right)
            overlay={<Tooltip id="cancel-tooltip">{t("CLOSE")}</Tooltip>} // Customize your tooltip message
          >
            <CancelIcon className="closeIconProperty" onClick={onHandleClose} />
          </OverlayTrigger>
        </Modal.Header>
        <Modal.Body>
          {isLoading && <Loader />}
          {isDeleting && (
            <div className={styles.deleteClass}>
              <Image src={deleteImage} />
            </div>
          )}
          <p className={styles.titleText}>{titleText}</p>
          <Button
            type="submit"
            className="AddSiteSubmitButton"
            onClick={() => {
              onHandleConfirm();
            }}
          >
            {t("OK")}
          </Button>
        </Modal.Body>
      </Modal>
    </>
  );
}
