import React, { useState, useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import Dropdown from "react-bootstrap/Dropdown";
import { useTranslation } from "react-i18next";
import IndependicareApi from "../../../Helpers/Api";
import { Button, Modal, Form } from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";
import CancelIcon from "@mui/icons-material/Cancel";
import styles from "../../../Components/Settings/TimeMessage/Message.module.css";
import { CustomSelectFields } from "../../CustomComponent/CustomInputFields/CustomInputField";
import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { STATUS_CODE } from "../../../Utils/StatusCode";
import { STATUS_MSG } from "../../../Utils/StatusMessage";
import Toster from "../../../Toster/Toster";
import { clearUserState } from "../../../redux/slices/userSlice";
import { useNavigate } from "react-router-dom";

import { ACTIVE_TYPE, MESSAGE_TYPE } from "../../../Utils/Constant";
import { CustomInputFields } from "../../CustomComponent/CustomInputFields/CustomInputField";
import { Tooltip, OverlayTrigger } from "react-bootstrap";

export const levelOption = Array.from({ length: 50 }, (_, i) => ({
  value: `value${i + 1}`,
  name: (i + 1).toString(),
}));

function LocationMessageModal({
  handleCloseModal,
  showModal,
  isEdit,
  messageTypeId,
  messageGetData,
}) {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [levelId, setLevelId] = useState();
  const [isLoading, setIsLoading] = useState(false);
  const token = useSelector((state) => state.user.userToken);
  const [list, setList] = useState([]);
  const [optionList, setOptionList] = useState();

  const {
    register,
    handleSubmit,
    reset,
    formState,
    setValue,
    getValues,
    clearErrors,
  } = useForm({
    mode: "onChange",
  });

  const handelGetData = () => {
    setIsLoading(true);
    IndependicareApi.fetchLevel(token).then((response) => {
      if (
        response?.data?.code === STATUS_CODE.INVALID_TOKEN ||
        response?.data?.code === STATUS_CODE.INACTIVE_USER
      ) {
        dispatch(clearUserState());
        Toster(t("session expired"), "error");
        navigate("/signin");
      } else {
        setList(response?.data?.level);
        setIsLoading(false);
      }
    });
  };

  useEffect(() => {
    let levelOption = [];
    list.map((item) => {
      if (item.is_active == ACTIVE_TYPE.IS_ACTIVE) {
        levelOption.push({ id: item.id, name: item.level });
      }
    });
    setOptionList(levelOption);
  }, [list]);

  {
    /*=============Add-message=========*/
  }

  const onChangeHandler = (e) => {
    setLevelId(e.target.value);
  };

  const onSubmit = (data) => {
    const PostData = new FormData();
    PostData.append("message_type", MESSAGE_TYPE.LOCATION_MESSAGE);
    PostData.append("title", data.locationMessage);
    PostData.append("level", data.level);
    setIsLoading(true);
    if (!isEdit) {
      IndependicareApi.timeMessage(PostData, token).then((response) => {
        const ResponseCode = STATUS_MSG[response?.data.code];
        if (
          response?.data?.code === STATUS_CODE.INVALID_TOKEN ||
          response?.data?.code === STATUS_CODE.INACTIVE_USER
        ) {
          dispatch(clearUserState());
          Toster(t("session expired"), "error");
          navigate("/signin");
        } else {
          if (response?.code == STATUS_CODE.SUCCESS) {
            Toster(t("LOCATION_MESSAGE_ADDED_SUCCESSFULLY"), "success");
            handelGetData();
            messageGetData(MESSAGE_TYPE.LOCATION_MESSAGE);
            handleCloseModal();
            setIsLoading(false);
            reset();
          } else if (
            response?.code === STATUS_CODE.VALIDATIONS_ERROR ||
            response?.data?.code === STATUS_CODE.VALIDATIONS_ERROR
          ) {
            // Toster(t("VALIDATIONS_ERROR"), "error");
            Toster(response?.data?.message, "error");
          } else {
            Toster(t(ResponseCode), "error");
            setIsLoading(false);
          }
        }
      });
    } else {
      IndependicareApi.updateTimeMessage(PostData, token, messageTypeId).then(
        (response) => {
          setIsLoading(false);
          const ResponseCode = STATUS_MSG[response?.data.code];
          if (response?.code == STATUS_CODE.SUCCESS) {
            Toster(t("LOCATION_MESSAGE_UPDATE_SUCCESSFULLY"), "success");
            messageGetData(MESSAGE_TYPE.LOCATION_MESSAGE);
            handelGetData();
            handleCloseModal();
            reset();
          } else if (
            response?.code === STATUS_CODE.VALIDATIONS_ERROR ||
            response?.data?.code === STATUS_CODE.VALIDATIONS_ERROR
          ) {
            Toster(response?.data?.message, "error");
          } else {
            Toster(t(ResponseCode), "error");
          }
        }
      );
    }
  };

  useEffect(() => {
    handelGetData();
  }, []);

  useEffect(() => {
    if (isEdit && messageTypeId) {
      IndependicareApi.detailMessage(token, messageTypeId).then((response) => {
        setValue("locationMessage", response?.data[0]?.title);
        setValue("level", response?.data[0]?.level_id);
      });
    } else {
      setValue("locationMessage", "");
      setValue("level", "");
      clearErrors("locationMessage", "");
      clearErrors("level", "");
    }
  }, [isEdit, messageTypeId, showModal]);

  return (
    <>
      {/*=========Add-Message==============*/}

      <Modal
        show={showModal}
        onHide={handleCloseModal}
        backdrop="static"
        keyboard={false}
      >
        <Modal.Header className="d-flex justify-content-between">
          <p className={styles.Eventproperty}>{t("LOCATION_MESSAGE")}</p>
          {/* <CancelIcon
            className="closeIconProperty"
            onClick={handleCloseModal}
          /> */}
          <OverlayTrigger
            placement="top" // You can adjust the position (top, bottom, left, right)
            overlay={<Tooltip id="cancel-tooltip">{t("CLOSE")}</Tooltip>} // Customize your tooltip message
          >
            <CancelIcon
              className="closeIconProperty"
              onClick={handleCloseModal}
            />
          </OverlayTrigger>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSubmit(onSubmit)}>
            <CustomInputFields
              type="text"
              PlaceHolder={t("ENTER_LOCATION_MESSAGE")}
              RegisterName="locationMessage"
              register={register}
              formState={formState}
              label={t("LOCATION_MESSAGE")}
              setValue={setValue}
            />

            <CustomSelectFields
              PlaceHolder={t("SELECT_LEVEL")}
              RegisterName="level"
              register={register}
              options={optionList}
              formState={formState}
              label={t("LEVEL")}
              onChangeHandler={onChangeHandler}
            />
            <Button type="submit" className="AddSiteSubmitButton">
              {isEdit ? t("UPDATE") : t("DONE")}
            </Button>
          </Form>
        </Modal.Body>
      </Modal>
    </>
  );
}
export default LocationMessageModal;
