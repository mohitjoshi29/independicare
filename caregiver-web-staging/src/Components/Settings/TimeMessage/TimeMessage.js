import React, { useState, useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import Dropdown from "react-bootstrap/Dropdown";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import MoreHorizIcon from "@mui/icons-material/MoreHoriz";
import { useTranslation } from "react-i18next";
import IndependicareApi from "../../../Helpers/Api";
import {
  Row,
  Col,
  Container,
  Table,
  Image,
  Button,
  Modal,
  Form,
} from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";
import CancelIcon from "@mui/icons-material/Cancel";
import CustomSearchField from "../../CustomComponent/CustomSearchField/CustomSearchField";
import styles from "../../../Components/Settings/TimeMessage/Message.module.css";
import edit from "../../../Assests/Images/edit.png";
import { CustomSelectFields } from "../../CustomComponent/CustomInputFields/CustomInputField";
import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { STATUS_CODE } from "../../../Utils/StatusCode";
import { STATUS_MSG } from "../../../Utils/StatusMessage";
import Toster from "../../../Toster/Toster";
import { clearUserState } from "../../../redux/slices/userSlice";
import { useNavigate } from "react-router-dom";
import deleteImage from "../../../Assests/Images/delete_image.png";
import Loader from "../../LoaderComponent/LoaderComponent";
import { ACTIVE_TYPE, MESSAGE_TYPE } from "../../../Utils/Constant";
import { CustomInputFields } from "../../CustomComponent/CustomInputFields/CustomInputField";
import TimeMessageModal from "./TimeMessageModal";
import Confirm from "../../../Common/Confirm";

export const levelOption = Array.from({ length: 50 }, (_, i) => ({
  value: `value${i + 1}`,
  name: (i + 1).toString(),
}));

function TimeMessage() {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [isEdit, setIsEdit] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const token = useSelector((state) => state.user.userToken);
  const [list, setList] = useState([]);
  const [messageTypeId, setMessageTypeID] = useState("");
  const [optionList, setOptionList] = useState();
  const [msgTitle, setMsgTitle] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [titleText, setTitleText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [isShowConfirm, setIsShowConfirm] = useState(false);

  const { reset, formState } = useForm({
    mode: "onChange",
  });

  useEffect(() => {
    let levelOption = [];
    list.map((item) => {
      if (item.is_active == ACTIVE_TYPE.IS_ACTIVE) {
        levelOption.push({ id: item.id, name: item.level });
      }
    });
    setOptionList(levelOption);
  }, [list]);

  const handleCloseModal = () => {
    setShowModal(false);
    setIsEdit(false);
    reset();
  };

  const handleShowModal = () => {
    if (isEdit) {
      setShowModal(true);
    } else {
      setIsEdit(false);
      reset();
      setShowModal(true);
    }
  };
  {
    /*=============Add-message=========*/
  }

  useEffect(() => {
    messageGetData(MESSAGE_TYPE.TIME_MESSAGE);
  }, []);

  const messageGetData = (messageType) => {
    setIsLoading(true);
    IndependicareApi.fetchMessage(token, messageType).then((response) => {
      if (
        response?.data?.code === STATUS_CODE.INVALID_TOKEN ||
        response?.data?.code === STATUS_CODE.INACTIVE_USER
      ) {
        dispatch(clearUserState());
        Toster(t("session expired"), "error");
        navigate("/signin");
      } else {
        setMsgTitle(response?.data?.message_type);
        setIsLoading(false);
      }
    });
  };

  {
    /*=========Delete time message============*/
  }
  const Messagedelete = (messageTypeId) => {
    setIsLoading(true);
    IndependicareApi.deleteMessage(token, messageTypeId).then((response) => {
      setIsLoading(false);
      const ResponseCode = STATUS_MSG[response?.data.code];

      if (response?.code == STATUS_CODE.SUCCESS) {
        Toster(t("TIME_MESSAGE_DELETED_SUCCESSFULLY"), "success");
        // handelGetData();
        messageGetData(MESSAGE_TYPE.TIME_MESSAGE);
        setIsShowConfirm(false);
      } else if (
        response?.code === STATUS_CODE.VALIDATIONS_ERROR ||
        response?.data?.code === STATUS_CODE.VALIDATIONS_ERROR
      ) {
        Toster(response?.code?.message, "error");
      } else {
        Toster(t(ResponseCode), "error");
      }
      setIsShowConfirm(false);
    });
  };

  /*=========Update Time message status ===============*/
  const StatusTimeMessage = (messageTypeId) => {
    setIsLoading(true);
    IndependicareApi.TimeMessageStatus(token, messageTypeId).then(
      (response) => {
        const ResponseCode = STATUS_MSG[response?.data.code];
        setIsLoading(false);
        if (
          response?.data?.code === STATUS_CODE.INVALID_TOKEN ||
          response?.data?.code === STATUS_CODE.INACTIVE_USER
        ) {
          dispatch(clearUserState());
          Toster(t("SESSION_EXPIRED"), "error");
          navigate("/");
          setIsShowConfirm(false);
        } else {
          if (response.code == STATUS_CODE.SUCCESS) {
            Toster(t("TIME_MESAGE_UPDATE_STATUS_SUCCESS"), "success");
            messageGetData(MESSAGE_TYPE.TIME_MESSAGE);
            setIsLoading(false);
            setIsShowConfirm(false);
          } else if (
            response.code == STATUS_CODE.VALIDATIONS_ERROR ||
            response.data.code === STATUS_CODE.VALIDATIONS_ERROR
          ) {
            Toster(response.data.message, "error");
            setIsShowConfirm(false);
          } else {
            Toster(t(ResponseCode), "error");
            setIsShowConfirm(false);
          }
        }
      }
    );
  };

  const handleDeleteShow = () => {
    setTitleText(t("ARE_YOU_SURE_YOU_WANT_TO_DELETE_THIS_TIME_MESSAGE"));
    setIsDeleting(true);
    setIsShowConfirm(true);
  };

  const handleStatusShow = (activeType) => {
    if (activeType === 1) {
      setTitleText(t("ARE_YOU_SURE_YOU_WANT_TO_INACTIVE_THIS_TIME_MESSAGE"));
    } else {
      setTitleText(t("ARE_YOU_SURE_YOU_WANT_TO_ACTIVE_THIS_TIME_MESSAGE"));
    }
    setIsDeleting(false);
    setIsShowConfirm(true);
  };

  const handleConfirm = () => {
    setIsLoading(true);
    isDeleting
      ? Messagedelete(messageTypeId)
      : StatusTimeMessage(messageTypeId);
  };

  const filteredList = msgTitle.filter((item) =>
    item.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      {isLoading && <Loader />}
      <div>
        <Container>
          <Row className="align-items-center">
            <Col className="setSearchInputField">
              <CustomSearchField setSearchQuery={setSearchQuery} />
            </Col>
            <Col>
              <div className="modelButtonPropwerty">
                <Button
                  className="modalTextButton"
                  type="button"
                  onClick={handleShowModal}
                >
                  {t("ADD_NEW")}
                </Button>
              </div>
            </Col>
          </Row>
        </Container>
      </div>
      <div>
        <Container>
          <div className={styles.eventTable}>
            <Table className={styles.customTable} striped>
              <thead className={styles.tableHeadProperty}>
                <tr>
                  <th className={styles.EventalignLeft}>{t("TIME_MESSAGE")}</th>
                  <th className={styles.EventalignLeft}>{t("LEVEL")}</th>
                  <th className={`${styles.eventAction1} ${styles.alignRight}`}>
                    {t("STATUS")}
                  </th>
                  <th className={`${styles.eventAction} ${styles.alignRight}`}>
                    {t("ACTION")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredList &&
                  filteredList.length > 0 &&
                  filteredList.map((item, index) => {
                    return (
                      <tr key={index}>
                        <td className={styles.alignLeft}>{item.title}</td>
                        <td
                          className={`${styles.alignLeft} ${styles.alignMiddleText}`}
                        >
                          {item.level}
                        </td>
                        <td className={styles.alignRight}>
                          {item.is_active == ACTIVE_TYPE.IS_ACTIVE
                            ? "Active"
                            : "Inactive"}
                        </td>
                        <td className={styles.alignRight}>
                          <Dropdown className={styles.setEventDropdown}>
                            <Dropdown.Toggle
                              variant=""
                              id="dropdown-basic"
                              className="custom-dropdown-toggle p-0 border-0"
                            >
                              <MoreHorizIcon />
                            </Dropdown.Toggle>
                            <Dropdown.Menu>
                              <div
                                className="d-flex justify-content-around dropdownTextProperty"
                                onClick={() => {
                                  handleShowModal();
                                  setMessageTypeID(item.id);
                                  setIsEdit(true);
                                }}
                              >
                                <Dropdown.Item>
                                  <span>{t("EDIT")}</span>
                                  <Image src={edit} className="dropdownIcons" />
                                </Dropdown.Item>
                              </div>
                              <div
                                className="d-flex justify-content-around dropdownTextProperty"
                                onClick={() => {
                                  setMessageTypeID(item.id);
                                  handleDeleteShow();
                                }}
                              >
                                <Dropdown.Item>
                                  <span>{t("DELETE")}</span>
                                  <DeleteOutlineIcon className="iconColor" />
                                </Dropdown.Item>
                              </div>
                              <div
                                className="d-flex justify-content-around dropdownTextProperty"
                                onClick={() => {
                                  setMessageTypeID(item.id);
                                  handleStatusShow(item.is_active);
                                }}
                              >
                                <Dropdown.Item>
                                  <span>
                                    {item.is_active == ACTIVE_TYPE.IS_ACTIVE
                                      ? "Inactive"
                                      : "Active"}
                                  </span>
                                </Dropdown.Item>
                              </div>
                            </Dropdown.Menu>
                          </Dropdown>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </Table>
          </div>
        </Container>
        <div className={styles.noRecord}>
          <p>
            {!isLoading && filteredList.length == 0 ? t("NO_RECORD_FOUND") : ""}
          </p>
        </div>
      </div>
      {/*===============Add-and-update-modal ========================*/}
      <TimeMessageModal
        showModal={showModal}
        handleCloseModal={handleCloseModal}
        messageGetData={messageGetData}
        isEdit={isEdit}
        messageTypeId={messageTypeId}
      />

      {/*===============delete-and-status-update-modal ========================*/}
      <Confirm
        isShowConfirm={isShowConfirm}
        setIsShowConfirm={setIsShowConfirm}
        titleText={titleText}
        setTitleText={setTitleText}
        isDeleting={isDeleting}
        setIsDeleting={setIsDeleting}
        isLoading={isLoading}
        handleConfirm={handleConfirm}
      />
    </>
  );
}
export default TimeMessage;
