import {
  Avatar,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Stack,
  Typography,
} from "@mui/material";

import { BASE_URL } from "../../../api/baseApi";
import type { User } from "../../../features/auth/type";

type Props = {
  open: boolean;
  profile: User | null;
  onClose: () => void;
};

type ProfileFieldProps = {
  label: string;
  value?: string | null;
};

export default function ProfileDialog({ open, profile, onClose }: Props) {
  const imageUrl = profile?.image
    ? `${BASE_URL}/images/user/${profile.image}`
    : "";

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle sx={{ pb: 2 }}>
        <Typography variant="h6" component="span" sx={{ display: "block" }}>
          Profile
        </Typography>

        <Typography
          variant="body2"
          color="text.secondary"
          component="span"
          sx={{ display: "block", fontWeight: 400 }}
        >
          Your account information.
        </Typography>
      </DialogTitle>

      <DialogContent dividers sx={{ px: 3, py: 3 }}>
        <Stack spacing={2.5}>
          <Stack direction="row" spacing={2} sx={{ alignItems: "center" }}>
            <Avatar
              src={imageUrl}
              alt={profile?.fullName ?? "Profile"}
              sx={{ width: 72, height: 72, fontSize: 28 }}
            >
              {profile?.fullName?.charAt(0) ?? "A"}
            </Avatar>

            <Stack spacing={0.25} sx={{ minWidth: 0 }}>
              <Typography variant="h6" noWrap>
                {profile?.fullName || "Admin"}
              </Typography>

              {profile?.userName && (
                <Typography variant="body2" color="text.secondary" noWrap>
                  @{profile.userName}
                </Typography>
              )}
            </Stack>
          </Stack>

          <Divider flexItem />

          <Stack spacing={1.5}>
            <ProfileField label="Email" value={profile?.email} />
            <ProfileField label="Phone number" value={profile?.phoneNumber} />
            <ProfileField label="Username" value={profile?.userName} />
          </Stack>
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} variant="contained">
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}

function ProfileField({ label, value }: ProfileFieldProps) {
  return (
    <Stack
      direction="row"
      spacing={2}
      sx={{ justifyContent: "space-between", alignItems: "baseline" }}
    >
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>

      <Typography
        variant="body2"
        sx={{
          fontWeight: 500,
          textAlign: "right",
          wordBreak: "break-word",
        }}
      >
        {value || "Not provided"}
      </Typography>
    </Stack>
  );
}
