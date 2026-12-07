import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useEffect } from "react";
import type { ReactNode } from "react";
import { Controller, useForm } from "react-hook-form";

import {
  useCreateEmployeeMutation,
  useUpdateEmployeeMutation,
} from "../../../api/employees.api";

import type {
  Employee,
  EmployeeFormValues,
  EmployeeMutationPayload,
} from "../type";

import { store } from "../../../app/store";
import { employeesApi } from "../../../api/employees.api";

import ImagePicker from "../../../components/ImagePicker";
import { getApiErrorMessage, notify } from "../../../components/Notifier";
import {
  isValidEmail,
  isValidNid,
  isValidPhone,
} from "../../../utils/validation";

const IMAGE_BASE_URL = "https://bssrms.runasp.net/images/user/";

type Props = {
  open: boolean;
  mode: "create" | "edit";
  employee?: Employee | null;
  onClose: () => void;
};

const getToday = () => {
  const now = new Date();

  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");
};

const toDateInputValue = (value?: string | null) => {
  if (!value) return "";
  return value.slice(0, 10);
};

const dateToIso = (value: string) => {
  const [year, month, day] = value.split("-").map(Number);

  return new Date(Date.UTC(year, month - 1, day)).toISOString();
};

const getDefaultValues = (employee?: Employee | null): EmployeeFormValues => {
  if (!employee) {
    return {
      designation: "",
      joinDate: getToday(),
      email: "",
      phoneNumber: "",
      firstName: "",
      middleName: "",
      lastName: "",
      fatherName: "",
      motherName: "",
      spouseName: "",
      dob: "",
      nid: "",
      genderId: "",
      image: null,
    };
  }

  const user = employee.user;

  return {
    designation: employee.designation ?? "",
    joinDate: toDateInputValue(employee.joinDate),

    email: user.email ?? "",
    phoneNumber: user.phoneNumber ?? "",

    firstName: user.firstName ?? "",
    middleName: user.middleName ?? "",
    lastName: user.lastName ?? "",

    fatherName: user.fatherName ?? "",
    motherName: user.motherName ?? "",
    spouseName: user.spouseName ?? "",

    dob: toDateInputValue(user.dob),
    nid: user.nid ?? "",
    genderId:
      user.genderId === null || user.genderId === undefined
        ? ""
        : user.genderId.toString(),

    image: user.image
      ? {
          fileName: user.image,
          base64: "",
          preview: `${IMAGE_BASE_URL}${user.image}`,
        }
      : null,
  };
};

const dateFieldSlotProps = { inputLabel: { shrink: true } };

export default function EmployeeFormDialog({
  open,
  mode,
  employee,
  onClose,
}: Props) {
  const isEdit = mode === "edit";

  const [createEmployee, createState] = useCreateEmployeeMutation();

  const [updateEmployee, updateState] = useUpdateEmployeeMutation();

  const isSubmitting = createState.isLoading || updateState.isLoading;

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<EmployeeFormValues>({
    defaultValues: getDefaultValues(employee),
  });

  useEffect(() => {
    if (open) {
      reset(getDefaultValues(employee));
    }
  }, [open, employee, reset]);

  const isValid = async (values: EmployeeFormValues) => {
    let valid = true;
    // Handle duplicate email, phone number, or NID errors from the API response
    const result = await store
      .dispatch(
        employeesApi.endpoints.getEmployees.initiate({
          Page: 1,
          Per_Page: 10000, // fetch all
        }),
      )
      .unwrap();

    const employees = result.data;

    // In edit mode the current employee is part of the list, so ignore it
    // when checking for duplicates.
    const otherEmployees = employees.filter(
      (item) => item.id !== employee?.id,
    );

    const email = values.email.trim().toLowerCase();
    const phoneNumber = values.phoneNumber.trim();
    const nid = values.nid.trim();

    const emailExists = otherEmployees.some(
      (item) => item.user?.email?.trim().toLowerCase() === email,
    );

    const phoneExists = otherEmployees.some(
      (item) => item.user?.phoneNumber?.trim() === phoneNumber,
    );

    const nidExists = otherEmployees.some(
      (item) => item.user?.nid?.trim() === nid,
    );

    if (emailExists) {
      setError("email", {
        type: "manual",
        message: "Email already exists",
      });
      valid = false;
    }

    if (phoneExists) {
      setError("phoneNumber", {
        type: "manual",
        message: "Phone number already exists",
      });
      valid = false;
    }

    if (nidExists) {
      setError("nid", {
        type: "manual",
        message: "NID already exists",
      });
      valid = false;
    }

    return valid;
  };

  const onSubmit = async (values: EmployeeFormValues) => {
    if (!(await isValid(values))) return;

    const payload: EmployeeMutationPayload = {
      designation: values.designation.trim(),

      joinDate: dateToIso(values.joinDate),

      email: values.email.trim(),
      phoneNumber: values.phoneNumber.trim(),

      firstName: values.firstName.trim(),
      middleName: values.middleName.trim(),
      lastName: values.lastName.trim(),

      fatherName: values.fatherName.trim(),
      motherName: values.motherName.trim(),
      spouseName: values.spouseName.trim(),

      dob: values.dob ? dateToIso(values.dob) : "",

      nid: values.nid.trim(),
      genderId: Number(values.genderId),
    };

    if (values.image && values.image.base64 !== "") {
      payload.image = values.image.fileName;
      payload.base64 = values.image.base64;
    } else if (values.image === null) {
      payload.image = "";
      payload.base64 = "";
    }

    try {
      if (isEdit && employee) {
        await updateEmployee({
          id: employee.id,
          body: payload,
        }).unwrap();
      } else {
        await createEmployee(payload).unwrap();
      }

      notify.success(
        `Employee ${isEdit ? "updated" : "created"} successfully.`,
      );
      onClose();
    } catch (error) {
      notify.error(
        getApiErrorMessage(
          error,
          `Failed to ${isEdit ? "update" : "create"} employee.`,
        ),
      );
    }
  };

  return (
    <Dialog
      open={open}
      onClose={isSubmitting ? undefined : onClose}
      fullWidth
      maxWidth="md"
    >
      <DialogTitle sx={{ pb: 2 }}>
        <Typography variant="h6" component="span" sx={{ display: "block" }}>
          {isEdit ? "Edit Employee" : "Add Employee"}
        </Typography>

        <Typography
          variant="body2"
          color="text.secondary"
          component="span"
          sx={{ display: "block", fontWeight: 400 }}
        >
          {isEdit
            ? "Update the employee's details below."
            : "Fill in the details to add a new employee."}
        </Typography>
      </DialogTitle>

      <DialogContent dividers sx={{ px: { xs: 2, sm: 3 }, py: 3 }}>
        <Stack
          component="form"
          id="employee-form"
          onSubmit={handleSubmit(onSubmit)}
          divider={<Divider flexItem />}
          spacing={3}
          noValidate
        >
          <FormSection
            title="Profile photo"
            description="Shown across the app next to the employee's name."
          >
            <Grid size={{ xs: 12, sm: 12 }}>
              <Controller
                control={control}
                name="image"
                rules={{
                  validate: (value) =>
                    !isEdit || Boolean(value) || "Image is required.",
                }}
                render={({ field, fieldState }) => (
                  <ImagePicker
                    value={field.value}
                    disabled={isSubmitting}
                    required={isEdit}
                    error={fieldState.error?.message}
                    onChange={field.onChange}
                  />
                )}
              />
            </Grid>
          </FormSection>

          <FormSection
            title="Personal information"
            description="Name, date of birth and gender."
          >
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                error={errors.firstName?.message ? true : false}
                required
                fullWidth
                label="First name"
                {...register("firstName", {
                  required: "First name is required",
                })}
                helperText={errors.firstName?.message}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                fullWidth
                label="Middle name"
                {...register("middleName")}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                required
                fullWidth
                label="Last name"
                {...register("lastName", {
                  required: "Last name is required",
                })}
                error={!!errors.lastName}
                helperText={errors.lastName?.message}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                required
                fullWidth
                label="Date of birth"
                type="date"
                slotProps={dateFieldSlotProps}
                {...register("dob", {
                  required: "Date of birth is required",
                })}
                error={!!errors.dob}
                helperText={errors.dob?.message}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                control={control}
                rules={{ required: "Gender is required" }}
                name="genderId"
                render={({ field, fieldState }) => (
                  <TextField
                    required
                    select
                    fullWidth
                    label="Gender"
                    {...field}
                    error={!!fieldState.error}
                    helperText={fieldState.error?.message}
                  >
                    <MenuItem value={"1"}>Male</MenuItem>
                    <MenuItem value={"2"}>Female</MenuItem>
                    <MenuItem value={"3"}>Other</MenuItem>
                  </TextField>
                )}
              />
            </Grid>
          </FormSection>

          <FormSection
            title="Family"
            description="Optional family information."
          >
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                label="Father's name"
                {...register("fatherName")}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                label="Mother's name"
                {...register("motherName")}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                label="Spouse name"
                {...register("spouseName")}
              />
            </Grid>
          </FormSection>

          <FormSection title="Employment" description="Role and joining date.">
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                required
                fullWidth
                label="Designation"
                {...register("designation", {
                  required: "Designation is required",
                })}
                error={!!errors.designation}
                helperText={errors.designation?.message}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                label="Join date"
                type="date"
                slotProps={dateFieldSlotProps}
                {...register("joinDate", {
                  required: "Join date is required",
                })}
                error={!!errors.joinDate}
                helperText={errors.joinDate?.message}
              />
            </Grid>
          </FormSection>

          <FormSection
            title="Contact & identification"
            description="How to reach the employee and their ID."
          >
            <Grid size={{ xs: 12, sm: 12 }}>
              <TextField
                required
                fullWidth
                label="Email"
                type="email"
                {...register("email", {
                  required: "Email is required",
                  validate: (value) =>
                    isValidEmail(value) || "Enter a valid email address",
                })}
                error={!!errors.email}
                helperText={errors.email?.message}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                required
                fullWidth
                label="Phone number"
                type="tel"
                slotProps={{
                  htmlInput: { inputMode: "tel", maxLength: 16 },
                }}
                {...register("phoneNumber", {
                  required: "Phone number is required",
                  validate: (value) =>
                    isValidPhone(value) ||
                    "Enter a valid phone number (7-15 digits, optional +)",
                })}
                error={!!errors.phoneNumber}
                helperText={errors.phoneNumber?.message}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                required
                fullWidth
                label="NID"
                type="text"
                slotProps={{
                  htmlInput: { inputMode: "numeric", maxLength: 17 },
                }}
                {...register("nid", {
                  required: "NID is required",
                  validate: (value) =>
                    isValidNid(value) || "NID must be 10-17 digits",
                })}
                error={!!errors.nid}
                helperText={errors.nid?.message}
              />
            </Grid>
          </FormSection>
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} disabled={isSubmitting} color="inherit">
          Cancel
        </Button>

        <Button
          type="submit"
          form="employee-form"
          variant="contained"
          disabled={isSubmitting}
          loading={isSubmitting}
          loadingPosition="start"
        >
          {isSubmitting
            ? "Saving..."
            : isEdit
              ? "Save Changes"
              : "Create Employee"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

function FormSection({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <Grid container spacing={{ xs: 2, md: 4 }}>
      <Grid size={{ xs: 12, md: 3 }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
          {title}
        </Typography>

        {description && (
          <Typography variant="body2" color="text.secondary">
            {description}
          </Typography>
        )}
      </Grid>

      <Grid container size={{ xs: 12, md: 9 }} spacing={2}>
        {children}
      </Grid>
    </Grid>
  );
}
