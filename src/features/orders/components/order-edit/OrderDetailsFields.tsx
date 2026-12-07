import { Grid, TextField } from "@mui/material";
import { useFormContext } from "react-hook-form";
import type { Order } from "../../types";
import { isValidPhone } from "../../../../utils/validation";

export type OrderEditFormValues = {
  phoneNumber: string;
};

type Props = {
  order: Order;
};

export default function OrderDetailsFields({ order }: Props) {
  const {
    register,
    formState: { errors },
  } = useFormContext<OrderEditFormValues>();

  return (
    <Grid container spacing={2}>
      <Grid size={{ xs: 12, sm: 4 }}>
        <TextField
          fullWidth
          label="Order number"
          value={order.orderNumber}
          disabled
        />
      </Grid>

      <Grid size={{ xs: 12, sm: 4 }}>
        <TextField
          fullWidth
          label="Table"
          value={order.table.tableNumber}
          disabled
        />
      </Grid>

      <Grid size={{ xs: 12, sm: 4 }}>
        <TextField
          fullWidth
          label="Phone number"
          type="tel"
          placeholder="Optional"
          slotProps={{
            htmlInput: { inputMode: "tel", maxLength: 16 },
          }}
          {...register("phoneNumber", {
            validate: (value) =>
              value.trim() === "" ||
              isValidPhone(value) ||
              "Enter a valid phone number (7-15 digits, optional +)",
          })}
          error={!!errors.phoneNumber}
          helperText={errors.phoneNumber?.message}
        />
      </Grid>
    </Grid>
  );
}
