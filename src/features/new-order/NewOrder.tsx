import { Stack } from "@mui/material";
import { alpha } from "@mui/material/styles";
import { useGetTablesQuery } from "../../api/tables.api";
import TableSelector from "./components/TableSelector";
import EmptyTableState from "./components/EmptyTableState";
import FoodMenu from "./components/FoodMenu";
import CartButton from "./components/CartButton";
import { useCart } from "./context/cartContext";

const TABLES_PER_PAGE = 50; // fetch all

export default function NewOrderPage() {
  const {
    selectedTableId,
    selectedTable,
    selectTable,
    openCart,
    items,
    addItem,
    decreaseItem,
    totalItems,
    subtotal,
  } = useCart();

  const {
    data: tablesResponse,
    isLoading: tablesLoading,
    error: tablesError,
    refetch,
  } = useGetTablesQuery({
    Page: 1,
    Per_Page: TABLES_PER_PAGE,
  });

  const tables = tablesResponse?.data ?? [];

  return (
    <>
      <Stack spacing={2.5}>
        <Stack
          direction={{ xs: "column", md: "row" }}
          spacing={2.5}
          sx={{
            alignItems: "stretch",
            border: 0.5,
            borderColor: "divider",
            borderRadius: 1.5,
            px: { md: 2, xs: 1.8 },
            py: { md: 2, xs: 1 },
            height: { md: "calc(100vh - 115px)", xs: "calc(100vh - 170px)" },
            boxShadow: (theme) =>
              `inset 0 0 6px 2px ${alpha(theme.palette.text.primary, 0.1)}`,
          }}
        >
          <Stack
            sx={{
              height: { md: "100%" },
              flexShrink: 2,
            }}
          >
            <TableSelector
              tables={tables}
              selectedTableId={selectedTableId}
              isLoading={tablesLoading}
              error={tablesError}
              onSelect={selectTable}
              onRetry={refetch}
            />
          </Stack>

          <Stack
            sx={{
              minWidth: 0,
              flexGrow: 1,
              maxHeight: "100%",
              overflowY: "auto",
            }}
          >
            {selectedTableId ? (
              <FoodMenu
                table={selectedTable}
                totalItems={totalItems}
                subtotal={subtotal}
                cartItems={items}
                onAdd={addItem}
                onDecrease={decreaseItem}
              />
            ) : (
              <EmptyTableState />
            )}
          </Stack>
        </Stack>
      </Stack>

      {selectedTable && (
        <CartButton
          itemCount={totalItems}
          subtotal={subtotal}
          onClick={openCart}
        />
      )}
    </>
  );
}
