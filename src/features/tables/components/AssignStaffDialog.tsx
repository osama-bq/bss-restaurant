import {
  Avatar,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  List,
  ListItem,
  ListItemAvatar,
  ListItemButton,
  ListItemText,
  Stack,
  TextField,
  Typography,
  CircularProgress,
} from "@mui/material";
import { useMemo, useState } from "react";
import { BASE_URL } from "../../../api/baseApi";
import type { Employee } from "../../employees/type";
import { getApiErrorMessage, notify } from "../../../components/Notifier";

type EmployeeId = Employee["id"];

type Props = {
  open: boolean;
  employees: Employee[];
  assignedIds: EmployeeId[];
  onClose: () => void;
  onAssign: (employeeId: EmployeeId) => void | Promise<void>;
  onUnassign: (employeeId: EmployeeId) => void | Promise<void>;
  isSubmitting?: boolean;
};

export default function AssignStaffDialog({
  open,
  employees,
  assignedIds,
  onClose,
  onAssign,
  onUnassign,
  isSubmitting = false,
}: Props) {
  const [selected, setSelected] = useState<EmployeeId[]>(assignedIds);
  const [search, setSearch] = useState("");

  const [prevOpen, setPrevOpen] = useState(open);

  if (open !== prevOpen) {
    setPrevOpen(open); // Sync the state
    if (open) {
      setSelected(assignedIds);
      setSearch("");
    }
  }

  const available = useMemo(() => {
    const q = search.trim().toLowerCase();

    return employees.filter(
      (e) =>
        !q ||
        e.user.fullName.toLowerCase().includes(q) ||
        (e.designation ?? "").toLowerCase().includes(q),
    );
  }, [employees, search]);

  const toggle = async (id: EmployeeId) => {
    if (isSubmitting) return;

    const wasAssigned = selected.includes(id);

    setSelected((prev) =>
      wasAssigned ? prev.filter((x) => x !== id) : [...prev, id],
    );

    try {
      if (wasAssigned) {
        await onUnassign(id);
        notify.success("Staff removed successfully.");
      } else {
        await onAssign(id);
        notify.success("Staff assigned successfully.");
      }
    } catch (error) {
      setSelected((prev) =>
        wasAssigned ? [...prev, id] : prev.filter((x) => x !== id),
      );

      notify.error(
        getApiErrorMessage(
          error,
          wasAssigned ? "Failed to remove staff." : "Failed to assign staff.",
        ),
      );
    }
  };

  return (
    <Dialog
      open={open}
      onClose={isSubmitting ? undefined : onClose}
      fullWidth
      maxWidth="xs"
    >
      <DialogTitle sx={{ pb: 2 }}>
        <Typography variant="h6" component="span" sx={{ display: "block" }}>
          Assign staff
        </Typography>

        <Typography
          variant="body2"
          color="text.secondary"
          component="span"
          sx={{ display: "block", fontWeight: 400 }}
        >
          Check an employee to assign them, or uncheck to remove them.
        </Typography>
      </DialogTitle>

      <DialogContent dividers sx={{ p: 0 }}>
        <Stack sx={{ p: 2, pb: 1 }}>
          <TextField
            fullWidth
            size="small"
            placeholder="Search employees"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            disabled={employees.length === 0}
          />
        </Stack>

        {available.length === 0 ? (
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ p: 3, textAlign: "center" }}
          >
            {employees.length === 0
              ? "No employees are available."
              : "No employees match your search."}
          </Typography>
        ) : (
          <>
            {isSubmitting && (
              <CircularProgress
                sx={{
                  position: "absolute",
                  top: "50%",
                  left: "50%",
                  transform: "translate(-50%, -50%)",
                }}
              />
            )}
            <List sx={{ maxHeight: 360, overflowY: "auto", px: 1 }}>
              {available.map((employee) => {
                const isChecked = selected.includes(employee.id);

                return (
                  <ListItem key={employee.id} disablePadding>
                    <ListItemButton
                      onClick={() => toggle(employee.id)}
                      disabled={isSubmitting}
                      sx={{ borderRadius: 1 }}
                    >
                      <Checkbox
                        edge="start"
                        checked={isChecked}
                        disabled={isSubmitting}
                        tabIndex={-1}
                        disableRipple
                        sx={{ mr: 1 }}
                      />

                      <ListItemAvatar>
                        <Avatar
                          src={
                            employee.user.image
                              ? `${BASE_URL}/images/user/${employee.user.image}`
                              : ""
                          }
                          alt={employee.user.fullName}
                        >
                          {employee.user.fullName.charAt(0)}
                        </Avatar>
                      </ListItemAvatar>

                      <ListItemText
                        primary={employee.user.fullName}
                        secondary={employee.designation}
                      />
                    </ListItemButton>
                  </ListItem>
                );
              })}
            </List>
          </>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} disabled={isSubmitting} color="inherit">
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}
