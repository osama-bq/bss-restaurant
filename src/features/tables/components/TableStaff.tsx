import { Add, PersonOutlined } from "@mui/icons-material";
import { Avatar, AvatarGroup, Button, Stack, Typography } from "@mui/material";
import { useState } from "react";
import type { EmployeeTable } from "../types";
import type { Employee } from "../../employees/type";
import { BASE_URL } from "../../../api/baseApi";
import { useGetEmployeesQuery } from "../../../api/employees.api";
import AssignStaffDialog from "./AssignStaffDialog";

import {
  useCreateEmployeeTableRangeMutation,
  useDeleteEmployeeTableMutation,
} from "../../../api/employeeTables.api";

const ALL = 100000; // A large number to fetch all employees

type EmployeeId = Employee["id"];

type Props = {
  tableId: number;
  employees: EmployeeTable[];
};

export default function TableStaff({ tableId, employees }: Props) {
  const [assignOpen, setAssignOpen] = useState(false);

  const { data: response } = useGetEmployeesQuery({
    Page: 1,
    Per_Page: ALL,
  });

  const allEmployees = response?.data ?? [];

  const getEmployeeData = (employeeId: EmployeeId) =>
    allEmployees.find((e) => e.id === employeeId);

  const getImage = (employeeId: EmployeeId) => {
    const image = getEmployeeData(employeeId)?.user.image;
    return image ? `${BASE_URL}/images/user/${image}` : "";
  };

  const [createEmployeeTableRange, createState] =
    useCreateEmployeeTableRangeMutation();

  const [deleteEmployeeTable, deleteState] = useDeleteEmployeeTableMutation();

  const isMutating = createState.isLoading || deleteState.isLoading;

  const handleAssign = async (employeeId: EmployeeId) => {
    await createEmployeeTableRange([{ employeeId, tableId }]).unwrap();
  };

  const handleUnassign = async (employeeId: EmployeeId) => {
    const relation = employees.find(
      (employee) => employee.employeeId === employeeId,
    );

    if (!relation) {
      throw new Error("Failed to find the staff assignment relation.");
    }

    await deleteEmployeeTable(relation.employeeTableId).unwrap();
  };

  return (
    <Stack spacing={1}>
      <Stack
        direction="row"
        sx={{
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Typography variant="overline">Assigned staff</Typography>

        <Button
          size="small"
          startIcon={<Add />}
          onClick={() => setAssignOpen(true)}
        >
          Assign
        </Button>
      </Stack>

      {employees.length === 0 ? (
        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
          <Avatar sx={{ width: 32, height: 32 }}>
            <PersonOutlined fontSize="small" />
          </Avatar>

          <Typography variant="body2" color="text.secondary">
            No staff assigned
          </Typography>
        </Stack>
      ) : (
        <Stack
          direction="row"
          aria-label="View assigned staff"
          sx={{
            alignItems: "center",
            borderRadius: 1,
            width: "100%",
            gap: 1,
            textAlign: "left",
          }}
        >
          <AvatarGroup max={3} total={employees.length}>
            {employees.map((employee) => (
              <Avatar
                key={employee.employeeId}
                src={getImage(employee.employeeId)}
                alt={employee.name}
              >
                {employee.name.charAt(0)}
              </Avatar>
            ))}
          </AvatarGroup>

          <Typography variant="body2">
            {employees.length === 1
              ? employees[0].name
              : `${employees.length} staff assigned`}
          </Typography>
        </Stack>
      )}

      <AssignStaffDialog
        open={assignOpen}
        employees={allEmployees}
        assignedIds={employees.map((e) => e.employeeId)}
        onClose={() => setAssignOpen(false)}
        onAssign={handleAssign}
        onUnassign={handleUnassign}
        isSubmitting={isMutating}
      />
    </Stack>
  );
}
