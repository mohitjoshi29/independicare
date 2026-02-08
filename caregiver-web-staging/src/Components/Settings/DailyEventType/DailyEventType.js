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
} from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";
import CustomSearchField from "../../CustomComponent/CustomSearchField/CustomSearchField";
import styles from "../Eventtype/Event.module.css";
import edit from "../../../Assests/Images/edit.png";
import { useDispatch, useSelector } from "react-redux";
import { STATUS_CODE } from "../../../Utils/StatusCode";
import { STATUS_MSG } from "../../../Utils/StatusMessage";
import Toster from "../../../Toster/Toster";
import { clearUserState } from "../../../redux/slices/userSlice";
import { useNavigate } from "react-router-dom";
import Loader from "../../LoaderComponent/LoaderComponent";
import { ACTIVE_TYPE, EVENT_TYPE } from "../../../Utils/Constant";
import EventModal from "./EventModal";
import Confirm from "../../../Common/Confirm";

function DailyEventType() {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const token = useSelector((state) => state.user.userToken);
  const [list, setList] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isEdit, setIsEdit] = useState(false);
  const [eventId, setEventId] = useState();
  const [isShowModal, setIsShowModal] = useState({ show: false, id: "" });
  const [isShowConfirm, setIsShowConfirm] = useState(false);
  const [titleText, setTitleText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  const handleShowModal = () => {
    setIsShowModal((prev) => ({ ...prev, show: true }));
  };

  useEffect(() => {
    handelGetDailyEvents();
  }, []);

  const handelGetDailyEvents = () => {
    setIsLoading(true);
    IndependicareApi.fetchEvent(token, EVENT_TYPE.DAILY_EVENT).then(
      (response) => {
        if (
          response?.data?.code === STATUS_CODE.INVALID_TOKEN ||
          response?.data?.code === STATUS_CODE.INACTIVE_USER
        ) {
          dispatch(clearUserState());
          Toster(t("session expired"), "error");
          navigate("/signin");
          setIsLoading(false);
        } else if (response?.code == STATUS_CODE.SUCCESS) {
          setList(response?.data?.event_types);
          setIsLoading(false);
        }
      }
    );
  };

  const handleEditEvent = (id) => {
    setIsEdit(true);
    setIsShowModal((prev) => ({ id, show: true }));
  };

  /*=========Delete event type============*/
  const Eventdelete = (eventId) => {
    setIsLoading(true);
    IndependicareApi.deleteEventType(token, eventId).then((response) => {
      setIsLoading(false);
      const ResponseCode = STATUS_MSG[response?.data.code];
      if (response?.code == STATUS_CODE.SUCCESS) {
        Toster(t("DAILY_EVENT_DELETED_SUCCESSFULLY"), "success");
        handelGetDailyEvents();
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

  /*=========Update daily event status ===============*/
  const Statusevent = (eventId) => {
    setIsLoading(true);
    IndependicareApi.Eventstatus(token, eventId).then((response) => {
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
          Toster(t("DAILY_EVENT_TYPE_STATUS"), "success");
          handelGetDailyEvents();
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
    });
  };

  const filteredList = list.filter((item) =>
    item.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDeleteShow = () => {
    setTitleText(t("ARE_YOU_SURE_YOU_WANT_TO_DELETE_THIS_DAILY_EVENT"));
    setIsDeleting(true);
    setIsShowConfirm(true);
  };

  const handleStatusShow = (activeType) => {
    if (activeType === 1) {
      setTitleText(
        t("ARE_YOU_SURE_YOU_WANT_TO_INACTIVE_THIS_DAILY_EVENT_TYPE")
      );
    } else {
      setTitleText(t("ARE_YOU_SURE_YOU_WANT_TO_ACTIVE_THIS_DAILY_EVENT_TYPE"));
    }
    setIsDeleting(false);
    setIsShowConfirm(true);
  };

  const handleConfirm = () => {
    setIsLoading(true);
    isDeleting ? Eventdelete(eventId) : Statusevent(eventId);
  };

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
                  <th className={styles.EventalignLeft}>{t("DAILY_EVENT")}</th>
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
                            <Dropdown.Menu className="custom-dropdown-menu">
                              <div
                                className="d-flex justify-content-around dropdownTextProperty"
                                onClick={() => {
                                  handleEditEvent(item.id);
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
                                  handleDeleteShow();
                                  setEventId(item.id);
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
                                  setEventId(item.id);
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

      {/* Modal for delete and status change daily event type */}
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
      {/* Modal for add and update daily event type */}
      <EventModal
        isShowModal={isShowModal}
        setIsShowModal={setIsShowModal}
        isEdit={isEdit}
        setIsEdit={setIsEdit}
        handelGetDailyEvents={handelGetDailyEvents}
      />
    </>
  );
}
export default DailyEventType;
