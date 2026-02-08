import React, { useEffect, useState } from "react";
import { Button, Form, Modal } from "react-bootstrap";
import { CustomSelectFields } from "../../CustomComponent/CustomInputFields/CustomInputField";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { useForm } from "react-hook-form";
import IndependicareApi from "../../../Helpers/Api";
import { STATUS_MSG } from "../../../Utils/StatusMessage";
import { clearUserState } from "../../../redux/slices/userSlice";
import { STATUS_CODE } from "../../../Utils/StatusCode";
import Toster from "../../../Toster/Toster";
import { useNavigate } from "react-router-dom";
import styles from "../Eventtype/Event.module.css";
import CancelIcon from "@mui/icons-material/Cancel";
import { EVENT_TYPE } from "../../../Utils/Constant";
import Loader from "../../LoaderComponent/LoaderComponent";
import { Tooltip, OverlayTrigger } from "react-bootstrap";
export const levelOption = Array.from({ length: 50 }, (_, i) => ({
  value: `value${i + 1}`,
  name: (i + 1).toString(),
}));

export default function LevelModal({
  isShowModal,
  setIsShowModal,
  isEdit,
  setIsEdit,
  handelGetData,
}) {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const token = useSelector((state) => state.user.userToken);

  const {
    register,
    handleSubmit,
    reset,
    formState,
    setValue,
    clearErrors,
    formState: { errors },
  } = useForm({
    mode: "onChange",
  });

  const [isLoading, setIsLoading] = useState(false);
  const [selectLevel, setSelectLevel] = useState("");

  const handleAddLevel = (postData) => {
    IndependicareApi.addLevel(postData, token).then((response) => {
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
          Toster(t("ADD_LEVEL_SUCCESSFULLY"), "success");
          handleCloseModal();
          handelGetData();
          reset();
          setIsLoading(false);
        } else if (
          response?.code === STATUS_CODE.VALIDATIONS_ERROR ||
          response?.data?.code === STATUS_CODE.VALIDATIONS_ERROR
        ) {
          Toster(response?.data?.message, "error");
          setIsLoading(false);
          handleCloseModal();
        } else {
          Toster(t(ResponseCode), "error");
          setIsLoading(false);
          handleCloseModal();
        }
      }
    });
  };

  useEffect(() => {
    if (isEdit && isShowModal.id) {
      IndependicareApi.detailLevel(token, isShowModal.id).then((response) => {
        setValue("level", response?.data?.level);
      });
    } else {
      setValue("level", "");
      clearErrors("level", "");
    }
  }, [isEdit, isShowModal.id]);

  const handleUpdateLevel = (postData) => {
    IndependicareApi.updateLevel(postData, token, isShowModal.id).then(
      (response) => {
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
            Toster(t("LEVEL_UPDATE_SUCCESSFULLY"), "success");
            handleCloseModal();
            handelGetData();
            reset();
            setIsLoading(false);
          } else if (
            response?.code === STATUS_CODE.VALIDATIONS_ERROR ||
            response?.data?.code === STATUS_CODE.VALIDATIONS_ERROR
          ) {
            Toster(response?.data?.message, "error");
            setIsLoading(false);
            handleCloseModal();
          } else {
            Toster(t(ResponseCode), "error");
            setIsLoading(false);
            handleCloseModal();
          }
        }
      }
    );
  };

  const onSubmit = (data) => {
    setIsLoading(true);
    const postData = new FormData();
    postData.append("level", data.level);
    isEdit ? handleUpdateLevel(postData) : handleAddLevel(postData);
  };

  const handleCloseModal = () => {
    setIsEdit(false);
    reset();
    setIsShowModal((prev) => ({ ...prev, show: false }));
  };

  return (
    <Modal
      show={isShowModal.show}
      onHide={handleCloseModal}
      backdrop="static"
      keyboard={false}
    >
      {isLoading && <Loader />}
      <Modal.Header className="d-flex justify-content-between">
        <p className={styles.Eventproperty}>{t("LEVEL")}</p>
        {/* <CancelIcon className="closeIconProperty" onClick={handleCloseModal} /> */}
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
          <CustomSelectFields
            PlaceHolder={t("SELECT_LEVEL")}
            RegisterName="level"
            register={register}
            options={levelOption}
            formState={formState}
            label={t("LEVEL")}
            value={selectLevel}
            onChange={(e) => {
              setValue("level", e.target.value.replace(/\s/g, ""), {
                shouldValidate: true,
              });
            }}
          />
          <Button type="submit" className="AddSiteSubmitButton">
            {!isEdit ? t("DONE") : t("UPDATE")}
          </Button>
        </Form>
      </Modal.Body>
    </Modal>
  );
}
