import { Paper, Tab, Tabs } from "@mui/material";
import { alpha } from "@mui/material/styles";

import { ORDER_STATUSES, type OrderStatusValue } from "../types";

type Props = {
  value: OrderStatusValue | "all";
  onChange: (value: OrderStatusValue | "all") => void;
};

export default function OrderStatusTabs({ value, onChange }: Props) {
  return (
    <Paper
      variant="outlined"
      sx={{
        p: 1,
        borderRadius: 0.8,
        overflow: "hidden",
      }}
    >
      <Tabs
        value={value}
        onChange={(_, newValue) => onChange(newValue)}
        variant="scrollable"
        scrollButtons={false}
        sx={(theme) => ({
          minHeight: 44,

          "& .MuiTabs-indicator": {
            display: "none",
          },

          "& .MuiTab-root": {
            minHeight: 40,
            minWidth: "auto",
            px: 2,
            py: 1,
            borderRadius: 3,
            textTransform: "none",
            fontWeight: 500,
          },
          "& .MuiTabs-list": {
            width: "fit-content",
            py: 0.3,
            borderRadius: 3,
            bgcolor: "action.hover",
          },

          "& .MuiTabs-scroller": {
            display: "flex",
            justifyContent: "center",
          },

          "& .MuiTab-root.Mui-selected": {
            color:
              theme.palette.mode === "dark"
                ? "text.primary"
                : "primary.main",
            bgcolor:
              theme.palette.mode === "dark"
                ? "action.selected"
                : "background.paper",
            boxShadow: `0 0 10px 2px ${alpha(
              theme.palette.text.primary,
              0.1,
            )}`,
          },
        })}
      >
        <Tab value="all" label="All Orders" />

        {ORDER_STATUSES.map((status) => (
          <Tab key={status.value} value={status.value} label={status.label} />
        ))}
      </Tabs>
    </Paper>
  );
}
