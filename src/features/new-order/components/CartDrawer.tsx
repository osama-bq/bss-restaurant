import {
  Add,
  Close,
  Remove,
  Restaurant,
  TableRestaurantOutlined,
} from "@mui/icons-material";
import {
  Avatar,
  Box,
  Button,
  Divider,
  Drawer,
  IconButton,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { BASE_URL } from "../../../api/baseApi";
import { isValidPhone } from "../../../utils/validation";
import { useCart } from "../context/cartContext";

export default function CartDrawer() {
  const {
    selectedTable,
    cartOpen,
    closeCart,
    items,
    subtotal,
    phone,
    setPhone,
    addItem,
    decreaseItem,
    placeOrder,
    isPlacingOrder,
  } = useCart();

  const phoneError =
    phone.trim() !== "" && !isValidPhone(phone)
      ? "Enter a valid phone number (7-15 digits, optional +)"
      : "";

  return (
    <Drawer
      anchor="right"
      open={cartOpen}
      onClose={closeCart}
      slotProps={{
        paper: {
          sx: {
            width: {
              xs: "100%",
              sm: 420,
            },
            maxWidth: "100%",
          },
        },
      }}
    >
      <Stack sx={{ height: "100%" }}>
        <Stack
          direction="row"
          spacing={1.5}
          sx={{
            alignItems: "center",
            justifyContent: "space-between",
            p: 2,
          }}
        >
          <Stack>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              Your Order
            </Typography>

            <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
              <TableRestaurantOutlined fontSize="small" />

              <Typography variant="body2" color="text.secondary">
                {selectedTable == null
                  ? "No Table Selected"
                  : `Table ${selectedTable.tableNumber}`}
              </Typography>
            </Stack>
          </Stack>

          <IconButton onClick={closeCart}>
            <Close />
          </IconButton>
        </Stack>

        <Divider />

        <Box
          sx={{
            flexGrow: 1,
            overflowY: "auto",
            p: 2,
          }}
        >
          <Stack spacing={2}>
            {items.map((item) => (
              <Stack
                key={item.food.id}
                direction="row"
                spacing={1.25}
                sx={{
                  alignItems: "center",
                }}
              >
                <Avatar
                  src={
                    item.food.image
                      ? `${BASE_URL}/images/food/${item.food.image}`
                      : undefined
                  }
                  variant="rounded"
                  sx={{
                    width: 48,
                    height: 48,
                    flexShrink: 0,
                  }}
                >
                  <Restaurant fontSize="small" />
                </Avatar>

                <Stack
                  sx={{
                    minWidth: 0,
                    flexGrow: 1,
                  }}
                >
                  <Typography sx={{ fontWeight: 600 }} noWrap>
                    {item.food.name}
                  </Typography>

                  <Typography variant="caption" color="text.secondary">
                    ৳{item.food.price} each
                  </Typography>
                </Stack>

                <Stack
                  direction="row"
                  spacing={0.25}
                  sx={{
                    alignItems: "center",
                  }}
                >
                  <IconButton
                    size="small"
                    onClick={() => decreaseItem(item.food.id)}
                  >
                    <Remove fontSize="small" />
                  </IconButton>

                  <Typography
                    sx={{
                      minWidth: 20,
                      textAlign: "center",
                    }}
                  >
                    {item.quantity}
                  </Typography>

                  <IconButton size="small" onClick={() => addItem(item.food)}>
                    <Add fontSize="small" />
                  </IconButton>
                </Stack>

                <Typography
                  sx={{
                    fontWeight: 600,
                    minWidth: 64,
                    textAlign: "right",
                  }}
                >
                  ৳{item.food.price * item.quantity}
                </Typography>
              </Stack>
            ))}
          </Stack>
        </Box>

        <Divider />

        <Stack spacing={2} sx={{ p: 2 }}>
          <Stack
            direction="row"
            sx={{
              justifyContent: "space-between",
            }}
          >
            <Typography color="text.secondary">Total</Typography>

            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              ৳{subtotal}
            </Typography>
          </Stack>

          <TextField
            fullWidth
            size="small"
            label="Phone number"
            placeholder="Optional"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            error={!!phoneError}
            helperText={phoneError || "Optional"}
            slotProps={{
              htmlInput: {
                inputMode: "tel",
                maxLength: 16,
              },
            }}
          />

          <Button
            fullWidth
            variant="contained"
            size="large"
            disabled={items.length === 0 || isPlacingOrder || !!phoneError}
            onClick={placeOrder}
          >
            {isPlacingOrder ? "Placing order..." : "Place order"}
          </Button>
        </Stack>
      </Stack>
    </Drawer>
  );
}
